import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LayerEditor from './LayerEditor';
import Header from './Header';
import Sidebar from './SideBar';
import { useLocation } from 'react-router-dom';

export default function Editor({ editor = false }) {
  const navigate = useNavigate();
  const location = useLocation();

  const showGallery = location.pathname === "/gallery"; 

  const [frames, setFrames] = useState([]);
  const [highlightedFrameId, setHighlightedFrameId] = useState(null);
  const [expandedFrames, setExpandedFrames] = useState({});
  const [newFrameIds, setNewFrameIds] = useState(new Set());
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(showGallery ? 'gallery' : 'ai'); // 'storyboard' or 'ai'

  useEffect(() => {
    // Load full frame objects from localStorage
    const storedFrames = JSON.parse(localStorage.getItem("frames") || "[]");

    console.log(storedFrames.length + " frames loaded from localStorage");

    // No need to transform — they are already full objects
    // const normalized = storedFrames.map((x) => (x.imageUrl ? x : { ...x, imageUrl: x }));

    setFrames(
      storedFrames.filter((item, index, self) => 
        index === self.findIndex((t) => t.id === item.id)
      )
    );
  }, []);

  useEffect(() => {
    // Update currentPage based on URL
    if (location.pathname === '/gallery') { 
      setCurrentPage('gallery');
    } else if (location.pathname === '/ai') {
      setCurrentPage('ai');
    }
  }, [location.pathname]);

  const [selectedFrame, setSelectedFrame] = useState(null);
  const [editingTitleId, setEditingTitleId] = useState(null);

  const handleFrameDropped = (frameId) => {
    setHighlightedFrameId(frameId);
    setTimeout(() => setHighlightedFrameId(null), 1500);
  };

  const handleReorderFrames = (newFrames) => {
    setFrames(newFrames);
  };

  const addNewFrame = () => {
    const newFrame = {
      id: Date.now(),
      title: 'Untitled Frame',
      imageUrl: null,   // Will be generated when editing
      layers: [],
      offset: { x: 0, y: 0 },
      scale: 1
    };

    const updated = [...frames, newFrame];
    setFrames(updated);
    setNewFrameIds(prev => new Set([...prev, newFrame.id]));
    localStorage.setItem("frames", JSON.stringify(updated));
    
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

    console.log("Updating frame title:", updated);

    setFrames(updated);
    if (selectedFrame?.id === id) { setSelectedFrame(prev => ({ ...prev, title: newTitle })); }
    // localStorage.setItem("frames", JSON.stringify(updated));
    // setEditingTitleId(null);
  };

  const openEditor = (frame) => {
    setSelectedFrame(frame);
  };

  const deleteFrame = (frame) => {
    const updated = frames.filter(f => f.id !== frame.id);
    setFrames(updated);
    localStorage.setItem("frames", JSON.stringify(updated));
  }

  const toggleFrameExpanded = (frameId) => {
    setExpandedFrames(prev => ({
      ...prev,
      [frameId]: !prev[frameId]
    }));
  }

  console.log(frames);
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
    dragPreview.textContent = `Frame #${index + 1} - ${frames[index].title || 'Untitled'}`;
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

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedIndex === null) return;

    const newFrames = [...frames];
    const [draggedFrame] = newFrames.splice(draggedIndex, 1);
    newFrames.splice(dropIndex, 0, draggedFrame);

    setFrames(newFrames);
    localStorage.setItem("frames", JSON.stringify(newFrames));
    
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
    setFrames(frames.map(frame => 
      frame.id === frameId ? { ...frame, ...updatedData } : frame
    ));
  };


  return (
    <div className="min-h-screen min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <Header />

      {/* Grid */}
      <div className="flex gap-2 max-w-[2000px]s mx-auto">
        <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      </div>

      {/* Editor Modal */}

        <LayerEditor
          onClose={() => setSelectedFrame(null)}
          onSave={(updatedFrame) => {
            console.log("Saving frame:", updatedFrame);
            const updated = frames.map(f =>
              f.id === updatedFrame.id ? updatedFrame : f
            );
            setFrames(updated);
            localStorage.setItem("frames", JSON.stringify(updated));
            setSelectedFrame(null);
          }}
          frames={frames}
          onReorder={handleReorderFrames}
          onFrameDropped={handleFrameDropped}
        />
    
    </div>
  );
}
