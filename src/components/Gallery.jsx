import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Film, FileDown } from 'lucide-react';
import Header from './Header';
import Sidebar from './SideBar';
import { ConversionPage } from './AI/ConversionPage';
import { StoryboardFrame } from './Gallery/StoryboardFrame';
import { LockedCard } from './Gallery/LockedCard';
import { Link } from 'react-router-dom';
export default function Gallery({ editor  }) {
  const CARDS_PER_PAGE = 10;
  const FREE_PLAN_MAX_CARDS = 5;
  const FREE_VISIBLE_SLOTS = 5;
  const GALLERY_EDIT_ONBOARDING_SEEN_KEY = 'galleryEditOnboardingSeen';
  const navigate = useNavigate();
  const location = useLocation();
  function getGalleryPageStorageKey() {
    try {
      const authUser = JSON.parse(localStorage.getItem('authUser') || 'null');
      const userKey = authUser?.email || authUser?.id || 'guest';
      return `galleryPage_${userKey}`;
    } catch {
      return 'galleryPage_guest';
    }
  }

  const showGallery = location.pathname === "/gallery"; 

  const [frames, setFrames] = useState([]);
  const [highlightedFrameId, setHighlightedFrameId] = useState(null);
  const [expandedFrames, setExpandedFrames] = useState({});
  const [newFrameIds, setNewFrameIds] = useState(new Set());
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const currentPage = location.pathname === '/ai' ? 'ai' : 'gallery';
  const setCurrentPage = () => {};
  const getPageFromQuery = () => {
    const params = new URLSearchParams(location.search);
    const pageFromQuery = params.get('page');
    const rawPage = Number.parseInt(
      localStorage.getItem(getGalleryPageStorageKey()) ?? localStorage.getItem(getGalleryPageStorageKey()) ?? '1',
      10
    );
    return Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  };
  const [currentFramePage, setCurrentFramePage] = useState(() => getPageFromQuery());
  const [isFreePlan, setIsFreePlan] = useState(() => (localStorage.getItem('subscriptionPlan') || 'free') === 'free');
  const [cardLayout, setCardLayout] = useState(() => localStorage.getItem('galleryCardLayout') || 'base');
  const hasAccount = () => Boolean(localStorage.getItem('jwtToken'));
  const isLocalStorageMode = () => {
    const plan = localStorage.getItem('subscriptionPlan') || 'free';
    return plan === 'free' || !hasAccount();
  };

  const getFramesStorageKey = () => {
    try {
      const authUser = JSON.parse(localStorage.getItem('authUser') || 'null');
      const userKey = authUser?.email || authUser?.id || 'guest';
      return `frames_${userKey}`;
    } catch {
      return 'frames_guest';
    }
  };

  const sanitizeLocalFrames = (rawFrames) => {
    if (!Array.isArray(rawFrames)) return [];
    const seen = new Set();
    const base = Date.now();
    return rawFrames.map((frame, idx) => {
      if (!frame || typeof frame !== 'object') return frame;
      let id = frame.id;
      if (id === undefined || id === null || String(id).trim() === '' || seen.has(String(id))) {
        id = `local_${base}_${idx}_${Math.random().toString(36).slice(2, 8)}`;
      }
      seen.add(String(id));
      return id === frame.id ? frame : { ...frame, id };
    });
  };

  const readFramesFromLocal = () => {
    const key = getFramesStorageKey();
    const scoped = JSON.parse(localStorage.getItem(key) || '[]');
    const guest = JSON.parse(localStorage.getItem('frames_guest') || '[]');
    const legacy = JSON.parse(localStorage.getItem('frames') || '[]');

    const selected = [scoped, guest, legacy]
      .filter(list => Array.isArray(list) && list.length > 0)
      .sort((a, b) => b.length - a.length)[0] || [];

    const sanitized = sanitizeLocalFrames(selected);
    if (sanitized.length > 0) {
      localStorage.setItem(key, JSON.stringify(sanitized));
      if (key !== 'frames') {
        localStorage.removeItem('frames');
      }
    }
    return sanitized;
  };

  const persistFramesToLocal = (updatedFrames) => {
    const key = getFramesStorageKey();
    localStorage.setItem(key, JSON.stringify(sanitizeLocalFrames(updatedFrames)));
  };

  const normalizeFramesPayload = (payload) => {
    if (!Array.isArray(payload)) return [];

    return payload.map((frame, idx) => {
      if (typeof frame === 'string') {
        return {
          id: Date.now() + idx,
          title: `Frame ${idx + 1}`,
          image_path: frame,
          orderIndex: idx,
          actors: [],
          notes: '',
          shotType: '',
        };
      }

      const normalizedActors = Array.isArray(frame.actors)
        ? frame.actors.map((actor, idx) => ({
            id: `${actor?.id ?? 'actor'}-${idx}`,
            actorId: actor?.id ?? null,
            name: actor?.name || '',
            dialogue: actor?.dialogue || '',
          }))
        : [];

      return {
        ...frame,
        actors: normalizedActors,
      };
    });
  };

  useEffect(() => {
    const fetchFrames = async () => {
        const plan = localStorage.getItem('subscriptionPlan') || 'free';
        const freeMode = plan === 'free';
        const loggedIn = hasAccount();
        setIsFreePlan(freeMode);
        const existingFrames = readFramesFromLocal();
        if (freeMode || !loggedIn) {
          setFrames(normalizeFramesPayload(existingFrames));
          return;
        } else {
          try {
            const Results = await fetch('http://localhost:3000/getFrames', {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
              }
            });
            
           
            const data = await Results.json();
            const normalizedFrames = normalizeFramesPayload(data || []);
            setFrames(normalizedFrames);
            
          } catch (error) {
            console.error("Failed to fetch frames:", error);
          }
        }
    };

    // 2. Call it
    fetchFrames();

    // No need to transform — they are already full objects
    // const normalized = storedFrames.map((x) => (x.imageUrl ? x : { ...x, imageUrl: x }));


  }, []);

  useEffect(() => {
    const handleAuthStateChanged = async (event) => {
const eventLoggedIn = Boolean(event?.detail?.loggedIn);
      if (!eventLoggedIn) {
        setFrames([]);
        return;
      }

      const plan = localStorage.getItem('subscriptionPlan') || 'free';
      const freeMode = plan === 'free';
      const loggedIn = hasAccount();
      setIsFreePlan(freeMode);

      if (freeMode || !loggedIn) {
        const localFrames = readFramesFromLocal();
        setFrames(normalizeFramesPayload(localFrames));
        return;
      }

      try {
        const Results = await fetch('http://localhost:3000/getFrames', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
          }
        });

        if (!Results.ok) {
          setFrames([]);
          return;
        }

        //localStorage.getItem('subscriptionPlan')

        const data = await Results.json();
        const normalizedFrames = normalizeFramesPayload(data || []);
        setFrames(normalizedFrames);
      } catch (error) {
        console.error("Failed to fetch frames after login:", error);
      }
    };

    window.addEventListener('auth-state-changed', handleAuthStateChanged);
    return () => window.removeEventListener('auth-state-changed', handleAuthStateChanged);
  }, []);

  useEffect(() => {
    const nextPage = getPageFromQuery();
    if (nextPage !== currentFramePage) {
      setCurrentFramePage(nextPage);
    }
  }, [location.search, location.pathname]);

  const sortedFrames = useMemo(() => {
    return [...frames].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  }, [frames]);

  const totalFramePages = Math.max(1, Math.ceil(sortedFrames.length / CARDS_PER_PAGE));

  useEffect(() => {
    if (currentFramePage > totalFramePages) {
      setCurrentFramePage(totalFramePages);
    }
  }, [currentFramePage, totalFramePages]);

  useEffect(() => {
    if (location.pathname !== '/gallery') return;
    const params = new URLSearchParams(location.search);
    if (currentFramePage <= 1) {
      params.delete('page');
    } else {
      params.set('page', String(currentFramePage));
    }

    const nextSearch = params.toString();
    const currentSearch = location.search.startsWith('?')
      ? location.search.slice(1)
      : location.search;

    if (nextSearch !== currentSearch) {
      navigate(
        { pathname: location.pathname, search: nextSearch ? `?${nextSearch}` : '' },
        { replace: true }
      );
    }
  }, [currentFramePage, location.pathname, location.search, navigate]);

  useEffect(() => {
    localStorage.setItem(getGalleryPageStorageKey(), String(currentFramePage));
  }, [currentFramePage]);

  const pageStartIndex = (currentFramePage - 1) * CARDS_PER_PAGE;
  const paginatedFrames = useMemo(() => {
    return sortedFrames.slice(pageStartIndex, pageStartIndex + CARDS_PER_PAGE);
  }, [sortedFrames, pageStartIndex]);

  const layoutFrames = useMemo(() => {
    const withIndex = paginatedFrames.map((frame, idx) => ({
      frame,
      globalIndex: pageStartIndex + idx,
      isPlaceholder: false,
    }));

    if (withIndex.length < CARDS_PER_PAGE) {
      const placeholders = Array.from(
        { length: CARDS_PER_PAGE - withIndex.length },
        (_, idx) => ({
          frame: null,
          globalIndex: pageStartIndex + withIndex.length + idx,
          isPlaceholder: true,
        })
      );
      withIndex.push(...placeholders);
    }

    const ordered = cardLayout === 'japanese' ? [...withIndex].reverse() : withIndex;
    return ordered.map((item, idx) => ({
      ...item,
      slotNumber: item.globalIndex + 1,
      placeholderKey: `placeholder-${currentFramePage}-${idx}`,
    }));
  }, [paginatedFrames, pageStartIndex, cardLayout, currentFramePage]);

  const [selectedFrame, setSelectedFrame] = useState(null);
  const [editingTitleId, setEditingTitleId] = useState(null);
  const [showEditOnboarding, setShowEditOnboarding] = useState(false);

  useEffect(() => {
    localStorage.setItem('galleryCardLayout', cardLayout);
  }, [cardLayout]);

  useEffect(() => {
    if (location.pathname !== '/gallery') return;
    const onboardingSeen = localStorage.getItem(GALLERY_EDIT_ONBOARDING_SEEN_KEY) === 'true';
    if (onboardingSeen) {
      setShowEditOnboarding(false);
      return;
    }

    const hasUnityCapture = Boolean(localStorage.getItem('latest_frame'));
    const isNewUserFrameState = sortedFrames.length === 1;
    setShowEditOnboarding(hasUnityCapture && isNewUserFrameState);
  }, [location.pathname, sortedFrames.length]);

  const dismissEditOnboarding = () => {
    localStorage.setItem(GALLERY_EDIT_ONBOARDING_SEEN_KEY, 'true');
    setShowEditOnboarding(false);
  };

  const handleFrameDropped = (frameId) => {
    setHighlightedFrameId(frameId);
    setTimeout(() => setHighlightedFrameId(null), 1500);
  };

  const handleReorderFrames = (newFrames) => {
    setFrames(newFrames);
  };

  const addNewFrame = () => {
    if (isFreePlan && frames.length >= FREE_PLAN_MAX_CARDS) {
      alert('Free plan is limited to 3 cards.');
      return;
    }

    const newFrame = {
      id: Date.now(),
      title: 'Untitled Frame',
      image_path: null,
      layers: [],
      offset: { x: 0, y: 0 },
      scale: 1,
      orderIndex: frames.length,
      actors: [],
      notes: '',
      shotType: '',
    };

    const updated = [...frames, newFrame];
    setFrames(updated);
    setNewFrameIds(prev => new Set([...prev, newFrame.id]));
    if (isLocalStorageMode()) {
      persistFramesToLocal(updated);
    }
    
    // Remove the new animation after 1s
    setTimeout(() => {
      setNewFrameIds(prev => {
        const updated = new Set(prev);
        updated.delete(newFrame.id);
        return updated;
      });
    }, 1000);
  };

  const updateFrameTitle = (id, newTitle) => {
    const updated = frames.map(f =>
      f.id === id ? { ...f, title: newTitle } : f
    );

    setFrames(updated);
    if (selectedFrame?.id === id) { setSelectedFrame(prev => ({ ...prev, title: newTitle })); }
    // localStorage.setItem("frames", JSON.stringify(updated));
    // setEditingTitleId(null);
  };

  const openEditor = (frame) => {
    dismissEditOnboarding();
    setSelectedFrame(frame);
    navigate('/editor/' + frame.id);
  };

  const deleteFrame = async (frame) => {
    const updated = frames.filter(f => f.id !== frame.id);
    setFrames(updated);
    if (isLocalStorageMode()) {
      persistFramesToLocal(updated);
      return;
    }

    try {
      await fetch('http://localhost:3000/deleteFrame', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
        },
        body: JSON.stringify({ id: frame.id }),
      });
    } catch (error) {
      console.error("Failed to save frame order:", error);
    }

  }

  const toggleFrameExpanded = (frameId) => {
    setExpandedFrames(prev => ({
      ...prev,
      [frameId]: !prev[frameId]
    }));
  }

  let counter = 0;
  let page = 0;
  const addCOunter = () => {
    counter += 1;

    if (counter === 10) {
      counter = 1;
      page += 1;
      return true;
    }
    return false;
  }

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target);
    
    // Create custom drag image
    const dragPreview = document.createElement('div');
    dragPreview.style.cssText = `
      position: absolute;
      top: -9999px;
      left: -9999px;
      width: 200px;
      height: 150px;
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      border: 2px solid #3b82f6;
      border-radius: 12px;
      padding: 12px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 0 20px rgba(59, 130, 246, 0.3);
      font-size: 12px;
      color: #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      pointer-events: none;
      z-index: 1000;
    `;
    dragPreview.textContent = `Frame #${index + 1} - ${sortedFrames[index]?.title || 'Untitled'}`;
    document.body.appendChild(dragPreview);
    e.dataTransfer.setDragImage(dragPreview, 100, 75);
    setTimeout(() => dragPreview.remove(), 0);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = async (e, dropIndex) => {
    e.preventDefault();
    if (draggedIndex === null) return;

    const newFrames = [...sortedFrames];
    const [draggedFrame] = newFrames.splice(draggedIndex, 1);
    newFrames.splice(dropIndex, 0, draggedFrame);

    // 2. CRITICAL: Update the orderIndex property locally based on new position
    const updatedFrames = newFrames.map((frame, i) => ({
      ...frame,
      orderIndex: i // Now frame 0 has orderIndex 0, frame 1 has orderIndex 1, etc.
    }));

    setFrames(updatedFrames);
    if (isLocalStorageMode()) {
      persistFramesToLocal(updatedFrames);
      if (handleFrameDropped) {
        handleFrameDropped(newFrames[dropIndex].id);
      }
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    try {
      await fetch('http://localhost:3000/updateFrameOrder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
        },
        body: JSON.stringify({ sortedFrames: updatedFrames }),
      });
    } catch (error) {
      console.error("Failed to save frame order:", error);
    }
    
    if (handleFrameDropped) {
      handleFrameDropped(newFrames[dropIndex].id);
    }
    
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const updateFrame = (frameId, updatedData) => {
    setFrames(prevFrames => {
      const updatedFrames = prevFrames.map(frame => 
        frame.id === frameId ? { ...frame, ...updatedData } : frame
      );
      if (isLocalStorageMode()) {
        persistFramesToLocal(updatedFrames);
      }
      return updatedFrames;
    });
  };

  const escapeHtml = (value) => String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const getFrameImageSrc = (frame) => {
    if (!frame?.image_path) return '/placeholder.png';
    if (String(frame.image_path).startsWith('data:image/')) return frame.image_path;
    return `http://localhost:3000/uploads/${frame.image_path}`;
  };

  const exportCurrentPageToPdf = () => {
    const pageNumber = currentFramePage;
    const totalPages = totalFramePages;
    const exportableFrames = layoutFrames.filter(({ frame, isPlaceholder }) => !isPlaceholder && Boolean(frame));

    if (exportableFrames.length === 0) {
      alert('No frames on this page to export yet.');
      return;
    }

    const frameCardsHtml = exportableFrames.map(({ frame, slotNumber }) => {
      const actors = Array.isArray(frame?.actors) ? frame.actors : [];
      const actorsHtml = actors.length
        ? actors.map((actor) => `
            <div class="actor-row">
              <div class="actor-name">${escapeHtml(actor?.name || 'Actor')}</div>
              <div class="actor-dialogue">${escapeHtml(actor?.dialogue || '')}</div>
            </div>
          `).join('')
        : '<div class="actor-row"><div class="actor-dialogue">No dialogue</div></div>';

      return `
        <article class="card">
          <div class="frame-no">#${slotNumber}</div>
          <img class="frame-img" src="${escapeHtml(getFrameImageSrc(frame))}" alt="Frame ${slotNumber}" />
          <div class="card-body">
            <div class="shot">${escapeHtml(frame?.shotType || 'Untitled Shot')}</div>
            ${actorsHtml}
          </div>
        </article>
      `;
    }).join('');

    const printWindow = window.open('', '_blank', 'width=1200,height=900');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
      <head>
        <title>Storyboard Page ${pageNumber}</title>
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; font-family: Arial, sans-serif; color: #111; background: #fff; }
          .wrap { padding: 20px; }
          .topbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
          .title { font-size: 16px; font-weight: 700; }
          .page { font-size: 13px; color: #444; }
          .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
          .card { border: 1px solid #d1d5db; border-radius: 8px; overflow: hidden; page-break-inside: avoid; }
          .frame-no { padding: 6px 8px; font-size: 11px; color: #374151; background: #f3f4f6; border-bottom: 1px solid #e5e7eb; }
          .frame-img { width: 100%; height: 210px; object-fit: contain; background: #fff; border: 2px solid black; }
          .card-body { padding: 8px; }
          .shot { font-size: 12px; font-weight: 700; margin-bottom: 6px; }
          .actor-row { border-top: 1px dashed #e5e7eb; padding-top: 6px; margin-top: 6px; }
          .actor-name { font-size: 11px; font-weight: 700; color: #1f2937; }
          .actor-dialogue { font-size: 11px; color: #4b5563; font-style: italic; margin-top: 2px; }
          @media print {
            @page { size: A4 portrait; margin: 10mm; }
            .wrap { padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="topbar">
            <div class="title">Project campng - Storyboard</div>
            <div class="page">Page ${pageNumber}/${totalPages}</div>
          </div>
          <section class="grid">
            ${frameCardsHtml}
          </section>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };


  return (
    <div className="min-h-screen min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <Header addNewFrame={addNewFrame} />

      {/* Grid */}
      <div className="flex gap-2 max-w-[2000px]s mx-auto">
        <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <div className="flex-1 p-8 pt-3">
          {currentPage === 'ai' && <ConversionPage />}
          {currentPage === 'gallery' && (
            <>
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm text-slate-300">
                <Link to="/">Home</Link> &gt; My Project
              </div>
              <div className="flex items-center gap-2">
                <div className="text-xs uppercase tracking-wider text-slate-400">Create PDF</div>
                <div className="hidden flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/50 p-1">
                  <button
                    onClick={() => setCardLayout('base')}
                    className={`px-3 py-1.5 text-xs rounded ${
                      cardLayout === 'base' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    Base
                  </button>
                  <button
                    onClick={() => setCardLayout('japanese')}
                    disabled
                    className={`px-3 py-1.5 text-xs rounded ${
                      cardLayout === 'japanese' ? 'bg-red-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    Present
                  </button>
                </div>
                <button
                  onClick={exportCurrentPageToPdf}
                  className="p-2 rounded-lg border border-slate-700 bg-slate-900/50 text-slate-200 hover:bg-slate-800"
                  title={`Export page ${currentFramePage}/${totalFramePages} to PDF`}
                >
                  <FileDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              className={`grid gap-2 ${
                cardLayout === 'japanese'
                  ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
              }`}
              style={cardLayout === 'japanese' ? { direction: 'rtl' } : undefined}
            >
              
          {!editor && layoutFrames.map(({ frame, globalIndex, isPlaceholder, slotNumber, placeholderKey }) => {
            if (isPlaceholder) {
              const lockedCardMode = !isFreePlan
                ? 'open'
                : slotNumber <= FREE_VISIBLE_SLOTS
                  ? 'free'
                  : 'locked';
              return (
                <div key={placeholderKey} className={`h-full ${cardLayout === 'base'? "min-h-[340px]" : "" }`}>
                  <LockedCard slotNumber={slotNumber} cardLayout={cardLayout} mode={lockedCardMode} />
                </div>
              );
            }

            return (
              <div 
                key={frame.id} 
                draggable
                onDragStart={(e) => handleDragStart(e, globalIndex)}
                onDragOver={(e) => handleDragOver(e, globalIndex)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, globalIndex)}
                onDragEnd={handleDragEnd}
                className={`group cursor-move h-full ${newFrameIds.has(frame.id) ? 'animate-card-pop' : ''} ${
                  draggedIndex === globalIndex ? 'opacity-30 scale-95 blur-sm' : 'opacity-100 scale-100 blur-none'
                } ${
                  dragOverIndex === globalIndex && draggedIndex !== globalIndex ? 'ring-3 ring-blue-500 ring-inset scale-105 shadow-2xl shadow-blue-500/50' : ''
                } transition-all duration-200`}
                style={cardLayout === 'japanese' ? { direction: 'ltr' } : undefined}
              >
                <StoryboardFrame 
                  frame={frame} 
                  index={globalIndex} 
                  allFrames={frames} 
                  onUpdate={(updatedData) => updateFrame(frame.id, updatedData)}
                  openEditor={openEditor}
                  deleteFrame={deleteFrame}
                  highlightedFrameId={highlightedFrameId}
                  isFreePlan={isFreePlan}
                  cardLayout={cardLayout}
                  showEditOnboarding={showEditOnboarding && globalIndex === 0}
                  dismissEditOnboarding={dismissEditOnboarding}
                />
              </div>
            );
          })}
          
        </div>
        <div className="mt-5 flex items-center justify-between text-sm text-slate-300">
          <div>
            Page {currentFramePage} of {totalFramePages}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentFramePage((p) => Math.max(1, p - 1))}
              disabled={currentFramePage === 1}
              className="px-3 py-1 rounded border border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800"
            >
              Prev
            </button>
            {Array.from({ length: totalFramePages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setCurrentFramePage(pageNum)}
                className={`px-3 py-1 rounded border ${
                  pageNum === currentFramePage
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'border-slate-700 hover:bg-slate-800'
                }`}
              >
                {pageNum}
              </button>
            ))}
            <button
              onClick={() => setCurrentFramePage((p) => Math.min(totalFramePages, p + 1))}
              disabled={currentFramePage === totalFramePages}
              className="px-3 py-1 rounded border border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800"
            >
              Next
            </button>
          </div>
          <div></div>
        </div>
        </>
          )}
        </div>
        {currentPage === 'storyboard' && frames.length === 0 && (
          <div className="text-center py-20">
            <Film className="w-16 h-16 mx-auto mb-4 text-gray-700" />
            <h2 className="text-gray-500 mb-4">No frames yet</h2>
            <button
              onClick={addNewFrame}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded transition-colors"
            >
              Create Your First Frame
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
