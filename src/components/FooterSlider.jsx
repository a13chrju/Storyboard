import { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Download } from 'lucide-react';

export default function FooterSlider({ frames, onReorder, onFrameClick, currentFrameId, onFrameDropped, title }) {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const scrollContainerRef = useRef(null);

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target);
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

    onReorder(newFrames);
    
    if (onFrameDropped) {
      onFrameDropped(newFrames[dropIndex].id);
    }
    
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#0f0f0f] border-t border-gray-800 z-40"  style={{ marginLeft: '40px', marginRight: '350px' }}>
      {/* Top Controls Bar */}
      {title && (<div className="absolute top-[-3rem] right-0 left-0 w-full text-center z-40">{title}</div>)}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800 display-none" style={{ display: 'none' }}>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-gray-800 rounded transition-colors">
            <ChevronLeft className="w-4 h-4 text-gray-400" />
          </button>
          <button className="p-2 hover:bg-gray-800 rounded transition-colors">
            <Play className="w-4 h-4 text-white" />
          </button>
          <span className="text-sm text-gray-400">00:00:01.23</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="text-xs text-gray-400 hover:text-white transition-colors">
            PDF
          </button>
          <button className="flex items-center gap-1 px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded text-xs text-white transition-colors">
            <Download className="w-3 h-3" />
            Export
          </button>
        </div>
      </div>

      {/* Timeline Frames */}
      <div className="relative flex items-center">
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 z-10 p-2 bg-gray-900/90 hover:bg-gray-800 rounded-r transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>

        <div
          ref={scrollContainerRef}
          className="flex gap-2 px-12 py-3 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900"
          style={{ scrollbarWidth: 'thin' }}
        >
          {frames.map((frame, index) => (
            <div
              key={`${frame.id}-${index}`}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              onClick={() => onFrameClick(frame.id)}
              className={`
                relative flex-shrink-0 w-24 h-16 rounded overflow-hidden cursor-pointer bg-white
                transition-all duration-200
                ${draggedIndex === index ? 'opacity-40 scale-95' : 'opacity-100'}
                ${dragOverIndex === index ? 'ring-2 ring-red-600' : ''}
                ${currentFrameId === frame.id ? 'ring-2 ring-white' : 'ring-1 ring-gray-700'}
                hover:ring-2 hover:ring-red-600
              `}
            >
              {/* Red Badge */}
              <div className="absolute top-1 left-1 bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded z-10">
                #{index + 1}
              </div>

              {/* Frame Image */}
              <img
                src={
                  frame?.image_path
                    ? (String(frame.image_path).startsWith('data:') || String(frame.image_path).startsWith('http'))
                      ? frame.image_path
                      : `http://localhost:3000/uploads/${frame.image_path}`
                    : "/placeholder.png"
                }
                alt={frame.title}
                className="w-full h-full object-cover"
                draggable={false}
              />

              {/* Frame Title Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-1">
                <p className="text-[9px] text-white truncate">{frame.title}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => scroll('right')}
          className="absolute right-0 z-10 p-2 bg-gray-900/90 hover:bg-gray-800 rounded-l transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
}
