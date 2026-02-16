import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Plus, Trash2, Eye, EyeOff, ArrowUp, ArrowDown, Pencil, Eraser, Lock, LockOpen} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import Toolbox from './Painting/Toolbox';
import Layers from './Painting/Layers';
import BubbleOverlay from './Painting/BubbleOverlay';
import FooterSlider from './FooterSlider';
import Header from './Header';
import Sidebar from './SideBar';

// Throttle helper for mouse events
const throttle = (fn, delay) => {
  let lastCall = 0;
  let timeoutId = null;
  return (...args) => {
    const now = Date.now();
    const remaining = delay - (now - lastCall);
    
    clearTimeout(timeoutId);
    if (remaining <= 0) {
      lastCall = now;
      fn(...args);
    } else {
      timeoutId = setTimeout(() => {
        lastCall = Date.now();
        fn(...args);
      }, remaining);
    }
  };
};

export default function LayerEditor({ frame: propFrame, onClose, onSave, frames: propFrames, onReorder, onFrameDropped, addNewFrame }) {
  const { frameId } = useParams();
  const navigate = useNavigate();
  const isBackendMode = () => {
    const plan = (localStorage.getItem('subscriptionPlan') || 'free').toLowerCase();
    const hasToken = Boolean(localStorage.getItem('jwtToken'));
    return hasToken && (plan === 'pro' || plan === 'studio');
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
    const guestFrames = JSON.parse(localStorage.getItem('frames_guest') || '[]');
    const legacy = JSON.parse(localStorage.getItem('frames') || '[]');

    const selected = [scoped, guestFrames, legacy]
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

  // If we are in route mode (frameId exists), we need to load data ourselves
  const [localFrames, setLocalFrames] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(!propFrame);
  const [isSaveNotificationVisible, setIsSaveNotificationVisible] = useState(false);
  const notificationTimeoutRef = useRef(null);

  // Determine which frames list to use
  const frames = propFrames || localFrames;

  // Determine which frame to edit
  //let frame = propFrame || frames.find(f => f.id.toString() === frameId);


  const [frame, setFrame] = useState(null);
  useEffect(() => {
    const loadFrames = async () => {
      if (Array.isArray(propFrames) && propFrames.length > 0) {
        const selected = propFrames.find(f => String(f?.id) === String(frameId));
        setFrame(selected || propFrame || propFrames[0] || null);
        setIsLoadingData(false);
        return;
      }

      if (!isBackendMode()) {
        const storedFrames = readFramesFromLocal();
        setLocalFrames(storedFrames);
        setFrame(storedFrames.find(f => String(f?.id) === String(frameId)) || storedFrames[0] || null);
        setIsLoadingData(false);
        return;
      }

      try {
        const results = await fetch('http://localhost:3000/getFrames', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
          }
        });

        const data = await results.json();
        const fetchedFrames = Array.isArray(data) ? data : [];
        setLocalFrames(fetchedFrames);
        setFrame(fetchedFrames.find(f => String(f?.id) === String(frameId)) || fetchedFrames[0] || null);
      } catch (error) {
        console.error('Failed to fetch frames:', error);
      } finally {
        setIsLoadingData(false);
      }
    };

    loadFrames();
  }, [frameId, propFrames, propFrame]);

  // Default handlers if not provided via props
  const handleClose = onClose || (() => navigate('/gallery'));
  
  const handleSaveInternal = onSave || ((updatedFrame) => {
    const updatedFrames = frames.map(f => f.id === updatedFrame.id ? updatedFrame : f);
    setLocalFrames(updatedFrames);
    if (!isBackendMode()) {
      persistFramesToLocal(updatedFrames);
    }
  });

  const handleReorderInternal = onReorder || ((newFrames) => {
    setLocalFrames(newFrames);
    if (!isBackendMode()) {
      persistFramesToLocal(newFrames);
    }
  });

  const handleAddNewFrameInternal = addNewFrame || (() => {
     const newFrame = {
      id: Date.now(),
      title: 'Untitled Frame',
      imageUrl: null,
      layers: [],
      offset: { x: 0, y: 0 },
      scale: 1
    };
    const updated = [...frames, newFrame];
    setLocalFrames(updated);
    persistFramesToLocal(updated);
  });


  const [currentFrame, setCurrentFrame] = useState(frame);
  const [isLoadingFrame, setIsLoadingFrame] = useState(false);
  
  // Update currentFrame when the frame resolved from ID changes (e.g. after data load)
  useEffect(() => {
      setCurrentFrame(frame);

      const fetchLayers = async () => {
        console.log("Fetching layers for frame:", frame.id);
        
        // Reset strokes/refs for the new frame before fetching
        canvasRefs.current = {};
        layerStrokes.current = {};

        try {
          if (!isBackendMode()) {
            let newLayers = Array.isArray(frame.layers) && frame.layers.length > 0
              ? frame.layers
              : [
                  {
                    id: Date.now(),
                    name: 'Base Image',
                    type: 'image',
                    visible: true,
                    imageUrl: frame.image_path || frame.imageUrl,
                    locked: true,
                    frameId: frame.id,
                  },
                  {
                    id: Date.now() + 1,
                    name: 'Paint Over',
                    type: 'canvas',
                    visible: true,
                    locked: false,
                    frameId: frame.id,
                  }
                ];

            newLayers.forEach(layer => {
              if (layer.type === 'canvas' && layer.strokes) {
                try {
                  layerStrokes.current[layer.id] = typeof layer.strokes === 'string'
                    ? JSON.parse(layer.strokes)
                    : layer.strokes;
                } catch {
                  layerStrokes.current[layer.id] = [];
                }
              }
            });

            setLayers(newLayers);
            setActiveLayerId(newLayers.length > 0 ? newLayers[newLayers.length - 1].id : null);
            return;
          }

          // Note: Your backend snippet for GET /getLayers uses req.body, which is non-standard.
          // This implementation assumes the backend is adjusted to use a query parameter like `?frameId=...`
          // Your backend should read it via `req.query.frameId`.
          const response = await fetch(`http://localhost:3000/getLayers?id=${frame.id}`);
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const fetchedLayers = await response.json();
console.log(fetchedLayers, "layers fetched from backend for frame", frame.id);
          let newLayers;
          if (fetchedLayers && fetchedLayers.length > 0) {
            newLayers = fetchedLayers;
          } else {
            // If no layers exist for this frame, create default ones.
            console.log("No layers found for frame, creating default layers.");
            newLayers = [
              {
                id: Date.now(),
                name: 'Base Image',
                type: 'image',
                visible: true,
                imageUrl: frame.image_path,
                locked: true,
                frameId: frame.id,
              },
              {
                id: Date.now() + 1,
                name: 'Paint Over',
                type: 'canvas',
                visible: true,
                locked: false,
                frameId: frame.id,
              }
            ];
          }

          // Ensure image layers show thumbnail immediately on load.
          newLayers = newLayers.map(layer => {
            if (layer.type !== 'image') return layer;
            const rawImagePath = layer.imageUrl || layer.image_path || '';
            const imageSrc = rawImagePath && (rawImagePath.startsWith('http') || rawImagePath.startsWith('data:'))
              ? rawImagePath
              : `http://localhost:3000/uploads/${rawImagePath}`;
            return { ...layer, thumbnail: imageSrc };
          });

          // Populate layerStrokes from the fetched layers
          newLayers.forEach(layer => {
            if (layer.type === 'canvas' && layer.strokes) {
              try {
                layerStrokes.current[layer.id] = typeof layer.strokes === 'string' 
                  ? JSON.parse(layer.strokes) 
                  : layer.strokes;
              } catch (e) {
                console.error("Error parsing strokes for layer", layer.id, e);
                layerStrokes.current[layer.id] = [];
              }
            }
          });

          setLayers(newLayers);
          setActiveLayerId(newLayers.length > 0 ? newLayers[newLayers.length - 1].id : null);
        } catch (error) {
          console.error("Failed to fetch layers:", error);
          // Handle error, maybe show a message to the user
        } finally {
          setIsLoadingFrame(false);
        }
      };

      if (frame) fetchLayers();
  }, [frame]);

  const [layers, setLayers] = useState([]);

  const [tool, setTool] = useState('brush');
  const [brushSize, setBrushSize] = useState(10);
  const [brushColor, setBrushColor] = useState('#000000ff');
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeLayerId, setActiveLayerId] = useState(null);
  const canvasRefs = useRef({});
  const containerRef = useRef(null);
  const layerStrokes = useRef({}); // persistent strokes per layer (for redraw)
  const canvasSizeRef = useRef(null);

    // Zoom + Pan
  const [scale, setScale] = useState(0.7);
  const [offset, setOffset] = useState({ x: 210, y: 130 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 110, y: 0 });

  // Bubble Transform
  const [transformingBubbleLayerId, setTransformingBubbleLayerId] = useState(null);
  const [transformHandle, setTransformHandle] = useState(null);
  const transformStart = useRef({ x: 0, y: 0, startBubble: null });


  const [editingBubbleLayerId, setEditingBubbleLayerId] = useState(null);
  const drawRAFRef = useRef(null);
  const pendingDrawRef = useRef(null);
  const brushPreviewRef = useRef(null);
  const brushPreviewPointRef = useRef({ x: 0, y: 0, visible: false });
  const isBrushResizingRef = useRef(false);
  const brushResizeStartRef = useRef({ x: 0, size: 10, accumulatedDx: 0 });
  const brushResizeAnchorRef = useRef({ x: 0, y: 0 });
  const BRUSH_RESIZE_SENSITIVITY = 0.25;
  
  // Debounced thumbnail update
  const updateThumbnailDebounced = useCallback((layerId) => {
    if (!pendingDrawRef.current) {
      pendingDrawRef.current = layerId;
      setTimeout(() => {
        if (pendingDrawRef.current) {
          updateThumbnail(pendingDrawRef.current);
          pendingDrawRef.current = null;
        }
      }, 300);
    }
  }, []);
/*
useEffect(() => {
  // Initialize layerStrokes from frame data
  if (!layers || !layers.layers) return; 
  setActiveLayerId(layers[0]?.id || null); 

}, []);*/

const generateThumbnail = async () => {
  console.log("starting thumbnail generation");
  const rect = canvasSizeRef.current.getBoundingClientRect();
  const temp = document.createElement("canvas");
  temp.width = rect.width;
  temp.height = rect.height;
  const ctx = temp.getContext("2d");

  // 1. Preload all images but DO NOT draw yet
  const imageMap = {}; // layerId → loaded Image()

  try {
    console.log("aaa s", layers);
  const imagePromises = layers.map(layer => {
    if (!layer.visible || layer.visible == 0 || layer.type !== "image") return null;

    return new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        imageMap[layer.id] = img;
        resolve();
      };
      img.onerror = () => {
        console.warn("Failed to load image for thumbnail:", layer.imageUrl);
        resolve();
      };
      img.src = layer.imageUrl && (layer.imageUrl.startsWith("http") || layer.imageUrl.startsWith("data:")) 
        ? layer.imageUrl 
        : `http://localhost:3000/uploads/${layer.imageUrl}`;
    });
  }).filter(Boolean);

  await Promise.all(imagePromises);
console.log("yo");
  // 2. Draw layers IN ORDER
  for (const layer of layers) {
  
    if (!layer.visible) continue;

    if (layer.type === "image") {
      const img = imageMap[layer.id];
      if (img) {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      }
    }

    if (layer.type === "canvas") {
      const canvas = canvasRefs.current[layer.id];
      if (canvas) {
        ctx.drawImage(canvas, 0, 0, rect.width, rect.height);
      }
    }

    // Draw bubbles on thumbnail
    if (layer.bubbleText) {
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.font = `bold ${layer.bubbleText.fontSize}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Draw bubble background
      const x = layer.bubbleText.x;
      const y = layer.bubbleText.y;
      const w = layer.bubbleText.width;
      const h = layer.bubbleText.height;
      
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();
      ctx.stroke();
      
      // Draw bubble text
      ctx.fillStyle = 'black';
      ctx.fillText(layer.bubbleText.text, x + w / 2, y + h / 2, w - 16);
    }
  }
  console.log("starting thumbnail generation 2", temp.toDataURL("image/png"));
  } catch (error) {
    console.error("Error generating thumbnail:", error);
  }
  console.log("starting thumbnail generation 3", temp.toDataURL("image/png"));

  return temp.toDataURL("image/png");
};


  
const handleSave = async () => {
   console.log("updatedFrame1");
   const thumbnail = await generateThumbnail();
  console.log("updatedFrame", thumbnail);
  const updatedFrame = {
    ...currentFrame,
    offset,
    scale,
    imageUrl: thumbnail, // now it's a real base64 string
    layers: layers.map(layer => ({
      id: layer.id,
      type: layer.type,
      visible: layer.visible,
      imageUrl: layer.imageUrl || null,
      strokes: JSON.stringify(layerStrokes && layerStrokes.current[layer.id] || [])
    }))
  };

  console.log(updatedFrame);

  if (!isBackendMode()) {
    const updatedLocalFrame = {
      ...updatedFrame,
      image_path: thumbnail,
      imageUrl: thumbnail
    };
    const updatedFrames = frames.map(f => f.id === updatedLocalFrame.id ? updatedLocalFrame : f);
    setLocalFrames(updatedFrames);
    persistFramesToLocal(updatedFrames);
    setCurrentFrame(updatedLocalFrame);
    handleSaveInternal(updatedLocalFrame);

    setIsSaveNotificationVisible(true);
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }
    notificationTimeoutRef.current = setTimeout(() => {
      setIsSaveNotificationVisible(false);
      notificationTimeoutRef.current = null;
    }, 2000);
    return;
  }

  try {
    const response = await fetch('http://localhost:3000/updateFrame', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
      },
      body: JSON.stringify(updatedFrame),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    console.log("Frame saved successfully to backend");

    setIsSaveNotificationVisible(true);
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }
    notificationTimeoutRef.current = setTimeout(() => {
      setIsSaveNotificationVisible(false);
      notificationTimeoutRef.current = null;
    }, 2000);
  } catch (error) {
    console.error("Error saving frame to backend:", error);
  }

  handleSaveInternal(updatedFrame);
};


const initCanvas = (canvas) => {
  if (!canvas) return;

  const rect = canvasSizeRef.current.getBoundingClientRect();

  const dpr = window.devicePixelRatio || 1;

  // Only initialize if not already initialized
  if (canvas.width !== rect.width * dpr) {
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
  }
};

const lastPointRef = useRef(null);


  const handleFrameChange = (nextFrameOrId) => {
    const nextFrameId = typeof nextFrameOrId === 'object' ? nextFrameOrId?.id : nextFrameOrId;
    const targetFrame = (localFrames || []).find(f => String(f?.id) === String(nextFrameId))
      || (frames || []).find(f => String(f?.id) === String(nextFrameId))
      || (typeof nextFrameOrId === 'object' ? nextFrameOrId : null);
    if (!targetFrame) return;

    // Keep URL in sync in route mode.
    if (frameId) {
      navigate(`/editor/${targetFrame.id}`);
    }

    // Start loading
    setIsLoadingFrame(true);
    
    // Save current frame state before switching
    // Switch to new frame
    setFrame(targetFrame);
    setCurrentFrame(targetFrame);
    
    // Reset layers for the new frame
    const newLayers = targetFrame.layers ? targetFrame.layers : [
      {
        id: 1,
        name: 'Base Image',
        type: 'image',
        visible: true,
        imageUrl: targetFrame.image_path || targetFrame.imageUrl,
        locked: true
      },
      {
        id: 2,
        name: 'Paint Over',
        type: 'canvas',
        visible: true,
        locked: true
      }
    ];
    
    setLayers(newLayers);
    setActiveLayerId(targetFrame.layers && targetFrame.layers.length > 0 ? targetFrame.layers[targetFrame.layers.length - 1].id : null);
    
    // Clear and reset canvas refs for the new frame
    canvasRefs.current = {};
  };

  const addLayer = (position) => {
    const newLayer = {
      id: Date.now(),
      name: `Layer ${layers.length}`,
      type: 'canvas',
      visible: true,
      locked: false
    };

    const activeIndex = layers.findIndex(l => l.id === activeLayerId);
    const insertIndex = position === 'above' ? activeIndex + 1 : activeIndex;

    const newLayers = [...layers];
    newLayers.splice(insertIndex === -1 ? layers.length : insertIndex, 0, newLayer);
    setLayers(newLayers);
    setActiveLayerId(newLayer.id);
  };

  const deleteLayer = (id) => {
    if (layers.find(l => l.id === id)?.locked) return;
    setLayers(layers.filter(l => l.id !== id));
    if (activeLayerId === id) setActiveLayerId(null);
  };

  const toggleLayerVisibility = (id) => {
    setLayers(layers.map(l => l.id === id ? { ...l, visible: !l.visible } : l));
  };

  const toggleLayerLock = (id) => {
    setLayers(layers.map(l => l.id === id ? { ...l, locked: !l.locked } : l));
  };

  const moveLayer = (id, direction) => {
    const index = layers.findIndex(l => l.id === id);
    if (
      (direction === 'up' && index === layers.length - 1) ||
      (direction === 'down' && index === 0)
    ) return;

    const newLayers = [...layers];
    const newIndex = direction === 'up' ? index + 1 : index - 1;
    [newLayers[index], newLayers[newIndex]] = [newLayers[newIndex], newLayers[index]];
    setLayers(newLayers);
  };

  const updateLayerBubbleText = (id, bubbleData) => {
    setLayers(layers.map(l => l.id === id ? { ...l, bubbleText: bubbleData } : l));
  };
// Keep track of the last point to avoid redrawing the whole path
const lastPoint = useRef({ x: 0, y: 0 });
const drawingFrame = useRef(null);

const startDrawing = (e, layerId) => {
  if (e.button === 1) return;
  if (tool !== 'brush' && tool !== 'eraser') return;

  // Shift + left drag: brush resize gesture.
  if (e.button === 0 && e.shiftKey) {
    e.preventDefault();
    isBrushResizingRef.current = true;
    brushResizeStartRef.current = { x: e.clientX, size: brushSize, accumulatedDx: 0 };

    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      brushResizeAnchorRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      brushPreviewPointRef.current = {
        x: brushResizeAnchorRef.current.x,
        y: brushResizeAnchorRef.current.y,
        visible: true
      };
    }

    if (e.currentTarget?.requestPointerLock) {
      e.currentTarget.requestPointerLock();
    }
    return;
  }

  const layer = layers.find(l => l.id === layerId);
  if (!layer || layer.locked || !layer.visible || layer.type !== 'canvas') return;

  const canvas = canvasRefs.current[layerId];
  const ctx = canvas.getContext('2d');
  const rect = canvasSizeRef.current.getBoundingClientRect();

  // Screen → World
  const worldX = (e.clientX - rect.left - offset.x) / scale;
  const worldY = (e.clientY - rect.top - offset.y) / scale;

  // Normalized
  const ratioX = worldX / rect.width;
  const ratioY = worldY / rect.height;

  setIsDrawing(true);
  setActiveLayerId(layerId);
  
  // Store the starting point
  lastPoint.current = { x: worldX, y: worldY };

  if (!layerStrokes.current[layerId]) layerStrokes.current[layerId] = [];
  layerStrokes.current[layerId].push({
    tool,
    color: brushColor,
    size: brushSize,
    points: [{ x: ratioX, y: ratioY }]
  });

  // PRE-SET CONTEXT: Doing this once per stroke saves massive CPU cycles
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = brushSize;
  ctx.strokeStyle = tool === 'brush' ? brushColor : 'rgba(0,0,0,1)';
  ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';

  // Render a dot immediately so click-only strokes are visible without requiring mousemove.
  ctx.beginPath();
  ctx.arc(worldX, worldY, brushSize / 2, 0, Math.PI * 2);
  ctx.fillStyle = tool === 'brush' ? brushColor : 'rgba(0,0,0,1)';
  ctx.fill();

  // Start path for drag continuation.
  ctx.beginPath();
  ctx.moveTo(worldX, worldY);
};

const draw = (e, layerId) => {
  if (!isDrawing) return;

  // Use requestAnimationFrame to sync with the monitor refresh rate
  if (drawingFrame.current) cancelAnimationFrame(drawingFrame.current);

  drawingFrame.current = requestAnimationFrame(() => {
    const canvas = canvasRefs.current[layerId];
    const ctx = canvas.getContext('2d');
    const rect = canvasSizeRef.current.getBoundingClientRect();

    const worldX = (e.clientX - rect.left - offset.x) / scale;
    const worldY = (e.clientY - rect.top - offset.y) / scale;

    const ratioX = worldX / rect.width;
    const ratioY = worldY / rect.height;

    // Save to history
    const strokes = layerStrokes.current[layerId];
    const currentStroke = strokes && strokes[strokes.length - 1];
    if (currentStroke) currentStroke.points.push({ x: ratioX, y: ratioY });

    // DRAW SEGMENT
    // We draw from the last point to the current point
    ctx.beginPath();
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
    ctx.lineTo(worldX, worldY);
    ctx.stroke();

    // Update the "last point" for the next frame
    lastPoint.current = { x: worldX, y: worldY };
  });
};

// Optimized draw - process mouse events immediately without RAF for responsiveness
const drawOptimized = useCallback((e) => {
  if (!isDrawing || activeLayerId === null) return;
  
  draw(e, activeLayerId);
}, [isDrawing, activeLayerId, tool, brushSize, brushColor, scale, offset]);

const updateBrushPreview = useCallback((e) => {
  const previewEl = brushPreviewRef.current;
  const containerEl = containerRef.current;
  if (!previewEl || !containerEl) return;

  if (tool !== 'brush' && tool !== 'eraser') {
    previewEl.style.display = 'none';
    brushPreviewPointRef.current.visible = false;
    return;
  }

  const rect = containerEl.getBoundingClientRect();
  const x = isBrushResizingRef.current ? brushResizeAnchorRef.current.x : (e.clientX - rect.left);
  const y = isBrushResizingRef.current ? brushResizeAnchorRef.current.y : (e.clientY - rect.top);
  const size = Math.max(2, brushSize * scale);

  previewEl.style.display = 'block';
  previewEl.style.width = `${size}px`;
  previewEl.style.height = `${size}px`;
  previewEl.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;

  brushPreviewPointRef.current = { x, y, visible: true };
}, [tool, brushSize, scale]);

const hideBrushPreview = useCallback(() => {
  const previewEl = brushPreviewRef.current;
  if (!previewEl) return;
  previewEl.style.display = 'none';
  brushPreviewPointRef.current.visible = false;
}, []);

const handleCanvasMouseMove = useCallback((e, layerId) => {
  if (isBrushResizingRef.current) {
    const deltaX = document.pointerLockElement
      ? (brushResizeStartRef.current.accumulatedDx += (e.movementX || 0))
      : (e.clientX - brushResizeStartRef.current.x);
    const nextSize = Math.max(1, Math.min(200, Math.round(brushResizeStartRef.current.size + (deltaX * BRUSH_RESIZE_SENSITIVITY))));
    setBrushSize(prev => (prev === nextSize ? prev : nextSize));
    return;
  }

  if (layerId === activeLayerId) {
    drawOptimized(e);
  }
}, [activeLayerId, drawOptimized]);


const updateThumbnail = (layerId) => {
  const canvas = canvasRefs.current[layerId];
  if (!canvas) return;

  // Create a tiny temporary canvas to downscale the image 
  // (Using a 2000px image as a 50px thumbnail is bad for performance)
  const tempCanvas = document.createElement('canvas');
  const ctx = tempCanvas.getContext('2d');
  
  // Set thumbnail size (keeping aspect ratio of your main canvas)
  tempCanvas.width = 150; 
  tempCanvas.height = (canvas.height / canvas.width) * 150;

  // Draw the main canvas onto the tiny one
  ctx.drawImage(canvas, 0, 0, tempCanvas.width, tempCanvas.height);
  
  const dataUrl = tempCanvas.toDataURL('image/png');

  // Update your React state so the Sidebar sees the new thumb
  setLayers(prevLayers => prevLayers.map(layer => 
    layer.id === layerId ? { ...layer, thumbnail: dataUrl } : layer
  ));
};

  const stopDrawing = () => {
    if (isBrushResizingRef.current) {
      isBrushResizingRef.current = false;
      if (document.pointerLockElement && document.exitPointerLock) {
        document.exitPointerLock();
      }
      return;
    }

    if (!isDrawing) return;

  setIsDrawing(false);
  if (drawingFrame.current) {
      cancelAnimationFrame(drawingFrame.current);
      drawingFrame.current = null;
  }
  updateThumbnailDebounced(activeLayerId);
};

  useEffect(() => {
    const previewEl = brushPreviewRef.current;
    if (!previewEl) return;

    if (tool !== 'brush' && tool !== 'eraser') {
      previewEl.style.display = 'none';
      brushPreviewPointRef.current.visible = false;
      return;
    }

    if (brushPreviewPointRef.current.visible) {
      const size = Math.max(2, brushSize * scale);
      previewEl.style.width = `${size}px`;
      previewEl.style.height = `${size}px`;
      previewEl.style.transform = `translate(${brushPreviewPointRef.current.x}px, ${brushPreviewPointRef.current.y}px) translate(-50%, -50%)`;
      previewEl.style.display = 'block';
    }
  }, [tool, brushSize, scale]);

  const clearLayer = (layerId) => {
    const canvas = canvasRefs.current[layerId];
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Also clear stored strokes
      layerStrokes.current[layerId] = [];
    }
  };

  useEffect(() => {
    // Initialize canvas dimensions using devicePixelRatio and redraw
    Object.values(canvasRefs.current).forEach(canvas => {
      if (canvas) initCanvasIfNeeded(canvas);
    });
  }, [layers]);


const MIN_SCALE = 0.25;
const MAX_SCALE = 1;

function zoomAtPoint(mouseX, mouseY, newScale) {
  const clampedScale = Math.min(
    MAX_SCALE,
    Math.max(MIN_SCALE, newScale)
  );

  const scaleRatio = clampedScale / scale;

  setOffset(prev => ({
    x: mouseX - scaleRatio * (mouseX - prev.x),
    y: mouseY - scaleRatio * (mouseY - prev.y),
  }));

  setScale(clampedScale);
}


const handleWheel = (e) => {
  e.preventDefault();

  const rect = containerRef.current.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
  const newScale = scale * zoomFactor;

  zoomAtPoint(mouseX, mouseY, newScale);
};


const startPan = (e) => {
  // Only pan if NOT drawing
  if (/*tool !== 'brush' && tool !== 'eraser'*/ e.button === 1) {
    setIsPanning(true);
    // Use container-relative coordinates so mouse down maps correctly to transform coordinates
    const rect = containerRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    panStart.current = {
      x: clickX - offset.x,
      y: clickY - offset.y
    };
  }
};

const pan = (e) => {
  if (!isPanning) return;

  const rect = containerRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
  const moveX = e.clientX - rect.left;
  const moveY = e.clientY - rect.top;

  setOffset({
    x: moveX - panStart.current.x,
    y: moveY - panStart.current.y
  });
};

// Throttle pan to every animation frame
const panThrottled = useCallback(throttle((e) => {
  pan(e);
}, 16), [isPanning]); // ~60fps

const stopPan = () => {
  setIsPanning(false);
};

// Bubble Transform Handlers
const startBubbleTransform = (e, layerId, handle) => {
  e.stopPropagation();
  if (tool !== 'bubble') return;
  
  const layer = layers.find(l => l.id === layerId);
  if (!layer || !layer.bubbleText) return;
  
  setTransformingBubbleLayerId(layerId);
  setTransformHandle(handle);
  transformStart.current = {
    x: e.clientX,
    y: e.clientY,
    startBubble: { ...layer.bubbleText }
  };
};

const moveBubbleTransform = (e) => {
  if (!transformingBubbleLayerId || !transformHandle || !transformStart.current.startBubble) return;
  
  const layer = layers.find(l => l.id === transformingBubbleLayerId);
  if (!layer || !layer.bubbleText) return;
  
  const deltaX = e.clientX - transformStart.current.x;
  const deltaY = e.clientY - transformStart.current.y;
  const startBubble = transformStart.current.startBubble;
  
  let newBubble = { ...startBubble };
  
  if (transformHandle === 'center') {
    // Move the bubble
    newBubble.x = startBubble.x + deltaX;
    newBubble.y = startBubble.y + deltaY;
  } else if (transformHandle === 'nw') {
    newBubble.x = startBubble.x + deltaX;
    newBubble.y = startBubble.y + deltaY;
    newBubble.width = Math.max(30, startBubble.width - deltaX);
    newBubble.height = Math.max(20, startBubble.height - deltaY);
  } else if (transformHandle === 'ne') {
    newBubble.y = startBubble.y + deltaY;
    newBubble.width = Math.max(30, startBubble.width + deltaX);
    newBubble.height = Math.max(20, startBubble.height - deltaY);
  } else if (transformHandle === 'sw') {
    newBubble.x = startBubble.x + deltaX;
    newBubble.width = Math.max(30, startBubble.width - deltaX);
    newBubble.height = Math.max(20, startBubble.height + deltaY);
  } else if (transformHandle === 'se') {
    newBubble.width = Math.max(30, startBubble.width + deltaX);
    newBubble.height = Math.max(20, startBubble.height + deltaY);
  } else if (transformHandle === 'n') {
    newBubble.y = startBubble.y + deltaY;
    newBubble.height = Math.max(20, startBubble.height - deltaY);
  } else if (transformHandle === 's') {
    newBubble.height = Math.max(20, startBubble.height + deltaY);
  } else if (transformHandle === 'w') {
    newBubble.x = startBubble.x + deltaX;
    newBubble.width = Math.max(30, startBubble.width - deltaX);
  } else if (transformHandle === 'e') {
    newBubble.width = Math.max(30, startBubble.width + deltaX);
  }

   console.log("Moving bubble to:", newBubble);
  
  updateLayerBubbleText(transformingBubbleLayerId, newBubble);
};

const stopBubbleTransform = () => {
  // Save the final bubble position when releasing mouse

  if (transformingBubbleLayerId && transformHandle && transformStart.current.startBubble) {
    const layer = layers.find(l => l.id === transformingBubbleLayerId);
    if (layer && layer.bubbleText) {
      // Bubble is already saved by moveBubbleTransform, but we ensure it's persisted here


  const startBubble = transformStart.current.startBubble;
  

      // updateLayerBubbleText(transformingBubbleLayerId, startBubble);
      console.log("Saved bubble text for layer:", startBubble);
    }
  }
  
  // Keep the bubble selected (don't clear transformingBubbleLayerId yet)
  // This allows the user to click another handle without deselecting
 // setTransformHandle(null);
};

const initCanvasIfNeeded = (canvas) => {
  if (!canvas) return;

  const rect = canvasSizeRef.current.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return; // hidden, skip

  const dpr = window.devicePixelRatio || 1;
  const targetWidth = rect.width * dpr;
  const targetHeight = rect.height * dpr;

  // Only initialize if resolution mismatches
  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    const old = document.createElement("canvas");
    old.width = canvas.width;
    old.height = canvas.height;
    old.getContext("2d").drawImage(canvas, 0, 0);

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    // Restore previous drawing
    ctx.drawImage(old, 0, 0);
    // Redraw strokes saved for this layer (if any)
    const layerId = Object.keys(canvasRefs.current).find(key => canvasRefs.current[key] === canvas);
    if (layerId && layerStrokes.current[layerId]) {
      redrawLayerFromStrokes(canvas, parseInt(layerId, 10));
    }
  }
};
const redrawLayerFromStrokes = (canvas, layerId) => {
  if (!canvas) return;

  const strokes = layerStrokes.current[layerId];
  if (!strokes || strokes.length === 0) return;

  const ctx = canvas.getContext('2d');
  const rect = canvasSizeRef.current.getBoundingClientRect();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  strokes.forEach(stroke => {
    ctx.beginPath();

    const first = stroke.points[0];
    if (!first) return;

    // Convert ratio → world coords
    let worldX = first.x * rect.width;
    let worldY = first.y * rect.height;

    ctx.moveTo(worldX, worldY);

    stroke.points.forEach(pt => {
      worldX = pt.x * rect.width;
      worldY = pt.y * rect.height;
      ctx.lineTo(worldX, worldY);
    });

    ctx.strokeStyle = stroke.tool === 'brush' ? stroke.color : 'rgba(0,0,0,1)';
    ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.lineWidth = stroke.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  });
};

const getLayerThumbnail = (layerId, width = 100, height = 100) => {
  // 1. Create a temporary off-screen canvas
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  
  // 2. Reuse your drawing logic but pass the offscreen canvas
  // Note: We need a version of your redraw function that takes custom dimensions
  redrawToScale(offscreen, layerId, width, height);
  
  return offscreen.toDataURL(); // This returns the Base64 string for your <img> tag
};

const redrawToScale = (canvas, layerId, targetWidth, targetHeight) => {
  const ctx = canvas.getContext('2d');
  const strokes = layerStrokes.current[layerId] || [];

  ctx.clearRect(0, 0, targetWidth, targetHeight);

  strokes.forEach(stroke => {
    ctx.beginPath();
    const first = stroke.points[0];
    if (!first) return;

    // Scale coordinates based on the thumbnail size, not the screen size
    ctx.moveTo(first.x * targetWidth, first.y * targetHeight);

    stroke.points.forEach(pt => {
      ctx.lineTo(pt.x * targetWidth, pt.y * targetHeight);
    });

    ctx.strokeStyle = stroke.tool === 'brush' ? stroke.color : 'rgba(0,0,0,1)';
    ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
    
    // Scale the brush size relative to the thumbnail size!
    // If the main canvas is 1000px and thumb is 100px, brush must be 1/10th size.
    const scaleFactor = targetWidth / canvasSizeRef.current.width; 
    ctx.lineWidth = stroke.size * scaleFactor;
    
    ctx.lineCap = 'round';
    ctx.stroke();
  });
};



// Redraw strokes on window scroll/resize (some browsers may release canvas backing on scroll)
useEffect(() => {
  if (!currentFrame) return;
  
  // Redraw all canvases with loaded strokes
  setTimeout(() => {
    Object.keys(canvasRefs.current).forEach(layerId => {
      const canvas = canvasRefs.current[layerId];
      if (canvas && layerStrokes.current[layerId]) {
        redrawLayerFromStrokes(canvas, parseInt(layerId, 10));
        updateThumbnail(parseInt(layerId, 10));
      }
    });
    
    // Loading complete
    setIsLoadingFrame(false);
  }, 50);
}, [currentFrame]);

useEffect(() => {
  const handleRedraw = () => {
    Object.keys(canvasRefs.current).forEach(key => {
      const canvas = canvasRefs.current[key];
      if (canvas) {
        initCanvasIfNeeded(canvas);
        redrawLayerFromStrokes(canvas, parseInt(key, 10));
      }
    });
  };

  window.addEventListener('scroll', handleRedraw, { passive: true });
  window.addEventListener('resize', handleRedraw);
  const container = containerRef.current;
  if (container) container.addEventListener('scroll', handleRedraw, { passive: true });

  return () => {
    window.removeEventListener('scroll', handleRedraw);
    window.removeEventListener('resize', handleRedraw);
    if (container) container.removeEventListener('scroll', handleRedraw);
  };
}, []);

useEffect(() => {
  const handleKeyDown = (e) => {
    // Ctrl+Z (Windows/Linux) or Cmd+Z (Mac)
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
      console.log("Undo stroke");
      undoStroke();
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, []);

useEffect(() => {
  const handleGlobalMouseUp = () => {
    if (isBrushResizingRef.current) {
      isBrushResizingRef.current = false;
      if (document.pointerLockElement && document.exitPointerLock) {
        document.exitPointerLock();
      }
    }
  };

  document.addEventListener('mouseup', handleGlobalMouseUp);
  return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
}, []);

useEffect(() => {
  if (!transformingBubbleLayerId) return;
  
  const handleMouseMove = (e) => {
    moveBubbleTransform(e);
  };
  
  const handleMouseUp = () => {
    stopBubbleTransform();
  };
  
  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('mouseup', handleMouseUp);
  
  return () => {
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };
}, [transformingBubbleLayerId, transformHandle]);

useEffect(() => {
  return () => {
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
      notificationTimeoutRef.current = null;
    }
  };
}, []);

const undoStroke = () => {
  const layerId = activeLayerId; 
  console.log("Undo stroke on layer:", activeLayerId);
  if (!layerId) return;

  const strokes = layerStrokes.current[layerId];
  if (!strokes || strokes.length === 0) return;

  // Remove last stroke
  strokes.pop();
// aaa
  // Clear canvas
  const canvas = canvasRefs.current[layerId];
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Redraw remaining strokes
  redrawLayerFromStrokes(canvas, layerId);
};

  if (isLoadingData || !currentFrame) {
    return <div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white">Loading...</div>;
  }

  return (
    <>
    <div className="fixed inset-0 bg-neutral-900 z-50 flex flex-col">
      {/* If we are in route mode, we need to render the Header ourselves since Gallery is unmounted */}
      <Header />
      <div id="notification" className={`notification ${isSaveNotificationVisible ? 'visible' : ''}`}>Frame saved!</div>
      <Sidebar>
<div className="flex-1 flex flex-col relative">
    <div className="flex-1 flex relative" style={{ marginTop: frameId ? "0" : "77px"}}>
          {/* Main Canvas Area */}
          <div className="flex-1 items-center justify-center p-8 relative" >
            <button
              onClick={handleClose}
              className="absolute ee top-4 right-4 p-2 bg-neutral-700 hover:bg-neutral-600 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Toolbox */}
            <Toolbox 
              tool={tool}
              setTool={setTool}
              brushSize={brushSize}
              setBrushSize={setBrushSize}
              clearLayer={clearLayer}
              activeLayerId={activeLayerId}
              layers={layers}
              brushColor={brushColor}
              setBrushColor={setBrushColor}
              editingBubbleLayerId={editingBubbleLayerId}
              setEditingBubbleLayerId={setEditingBubbleLayerId}
              updateLayerBubbleText={updateLayerBubbleText}
            />
    <div className='relative'></div>
              {/* Canvas Stack */}
            <div ref={containerRef} className="relative bg-gray-500 rounded-lg overflow-hidden 
              shadow-2xl w-full aspect-video" 
              onWheel={handleWheel} onMouseDown={startPan} onMouseMove={(e) => { updateBrushPreview(e); panThrottled(e); }}
              onMouseUp={() => { stopPan(); stopDrawing(); }} onMouseLeave={() => { stopPan(); hideBrushPreview(); }}
              onClick={() => tool === 'bubble' && setTransformingBubbleLayerId(null)}
              style={{ cursor: isPanning ? "grabbing" : "grab" }} >

              {/* Stable measurement box */} 
              <div ref={canvasSizeRef} className="absolute inset-0 pointer-events-none" />

              {/* Transform wrapper */}
              <div style={{ 
                background: "white", 
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`, 
                transformOrigin: "0 0", width: "100%", 
                height: "100%", 
                position: "relative"
                }}
              >
                {layers.map((layer, index) => (
                  <div
                    key={layer.id}
                    className="absolute inset-0"
                    style={{
                      zIndex: index,
                      display: layer.visible ? 'block' : 'none',
                      pointerEvents: (layer.type === 'canvas' && layer.id !== activeLayerId) || layer.type === 'image' ? 'none' : 'auto'
                    }}
                  >
                    {layer.type === 'image' ? (
                      <img
                        src={
                          layer.imageUrl
                            ? (String(layer.imageUrl).startsWith('data:') || String(layer.imageUrl).startsWith('http'))
                              ? layer.imageUrl
                              : `http://localhost:3000/uploads/${layer.imageUrl}`
                            : "/placeholder.png"
                        }
                        alt={layer.name}
                        className="w-full h-full object-contain"
                        style={{ pointerEvents: 'none' }}
                      />
                    ) : (
                      <canvas
                        ref={el => { canvasRefs.current[layer.id] = el; if (el) initCanvasIfNeeded(el); }}
                        onMouseDown={(e) => startDrawing(e, layer.id)}
                        onMouseMove={(e) => handleCanvasMouseMove(e, layer.id)}
                        onMouseUp={stopDrawing}
                        onMouseLeave={() => { stopDrawing(); hideBrushPreview(); }}
                        className="w-full h-full"
                        style={{ touchAction: 'none', cursor: (tool === 'brush' || tool === 'eraser') ? 'none' : 'crosshair' }}
                      />
                    )}
                    
                    {/* Bubble Text Overlay - moved outside layer positioning */}
                  </div>
                ))}
              </div>

              {/* Optimized Bubble Overlay Component */}
              <BubbleOverlay 
                layers={layers}
                tool={tool}
                transformingBubbleLayerId={transformingBubbleLayerId}
                onTransformStart={startBubbleTransform}
              />

              <div
                ref={brushPreviewRef}
                className="absolute left-0 top-0 pointer-events-none rounded-full border z-40"
                style={{
                  display: 'none',
                  borderWidth: '1.5px',
                  borderColor: tool === 'eraser' ? 'rgba(239, 68, 68, 0.95)' : 'rgba(255,255,255,0.95)',
                  background: tool === 'eraser' ? 'rgba(239,68,68,0.18)' : 'rgba(255,255,255,0.14)',
                  boxShadow: '0 0 0 1px rgba(0,0,0,0.55)',
                  willChange: 'transform, width, height'
                }}
              />

              {/* Loading Overlay */}
              {isLoadingFrame && (
                <div className="absolute inset-0 flex items-center justify-center bg-neutral-950/40 z-50 rounded-lg">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-gray-700 border-t-blue-500 rounded-full animate-spin" />
                    <p className="text-white text-sm font-medium">Loading frame...</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Layer Panel */}
          <Layers 
            addLayer={addLayer}
            activeLayerId={activeLayerId}
            layers={layers}
            setActiveLayerId={setActiveLayerId}
            toggleLayerVisibility={toggleLayerVisibility}
            toggleLayerLock={toggleLayerLock}
            moveLayer={moveLayer}
            deleteLayer={deleteLayer}
            onClose={handleClose}
            onSave={handleSave}
            updateLayerBubbleText={updateLayerBubbleText}
            generateThumbnail={generateThumbnail}
            editingBubbleLayerId={editingBubbleLayerId}
            setEditingBubbleLayerId={setEditingBubbleLayerId}
          />
          </div>

          {/* Footer Slider */}
          <FooterSlider
            frames={frames}
            onReorder={handleReorderInternal}
            onFrameClick={handleFrameChange}
            currentFrameId={currentFrame?.id}
            onFrameDropped={onFrameDropped}
            title={currentFrame ? currentFrame.title : "Untitled Frame"}
          />

</div>
      </Sidebar>
      
      
    </div>
    </>
  );
}
