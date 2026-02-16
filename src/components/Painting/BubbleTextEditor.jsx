import { X } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function BubbleTextEditor({ layer, onClose, onSave }) {
  const [text, setText] = useState(layer.bubbleText?.text || '');
  const [fontSize, setFontSize] = useState(layer.bubbleText?.fontSize || 16);
  const [bubbleWidth, setBubbleWidth] = useState(layer.bubbleText?.width || 200);
  const [bubbleHeight, setBubbleHeight] = useState(layer.bubbleText?.height || 100);
  const [x, setX] = useState(layer.bubbleText?.x || 670);
  const [y, setY] = useState(layer.bubbleText?.y || 0);

  const handleSave = () => {
    onSave({
      text,
      fontSize,
      width: bubbleWidth,
      height: bubbleHeight,
      x,
      y
    });
  };

useEffect(() => {
    console.log("Loaded layer for BubbleTextEditor:", layer);
    setX(layer.bubbleText?.x || 0);
    setY(layer.bubbleText?.y || 0);
}, [layer.bubbleText?.x, layer.bubbleText?.y]);

  return (
    <div className="inset-0 z-[60]">
      <div className="bg-gray-900 rounded-lg p-6 max-w-md w-full border border-gray-700 text-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Bubble Text Editor</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-800 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Text Content */}
          <div>
            <label className="block text-sm font-medium mb-2">Text Content</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onBlur={handleSave}
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-white resize-none h-24"
              placeholder="Enter bubble text..."
            />
          </div>

          {/* Font Size */}
          <div>
            <label className="block text-sm font-medium mb-2">Font Size: {fontSize}px</label>
            <input
              type="range"
              min="8"
              max="92"
              value={fontSize}
              onChange={(e) => setFontSize(parseInt(e.target.value))}
              onMouseUp={handleSave}
              className="w-full"
            />
          </div>

          {/* Bubble Width */}
          <div>
            <label className="block text-sm font-medium mb-2">Bubble Width: {bubbleWidth}px</label>
            <input
              type="range"
              min="50"
              max="700"
              value={bubbleWidth}
              onChange={(e) => setBubbleWidth(parseInt(e.target.value))}
              onMouseUp={handleSave}
              className="w-full"
            />
          </div>

          {/* Bubble Height */}
          <div>
            <label className="block text-sm font-medium mb-2">Bubble Height: {bubbleHeight}px</label>
            <input
              type="range"
              min="30"
              max="500"
              value={bubbleHeight}
              onChange={(e) => setBubbleHeight(parseInt(e.target.value))}
              onMouseUp={handleSave}
              className="w-full"
            />
          </div>

          {/* Position X */}
          <div>
            <label className="block text-sm font-medium mb-2">Position X: {x}px</label>
            <input
              type="range"
              min="0"
              max="1920"
              disabled
              value={x}
              className="w-full"
            />
          </div>

          {/* Position Y */}
          <div>
            <label className="block text-sm font-medium mb-2">Position Y: {y}px</label>
            <input
              type="range"
              min="0"
              max="1020"
              disabled
              value={y}
              className="w-full"
            />
          </div>

          {/* Preview 
          <div className="mt-4 p-4 bg-gray-800 rounded border border-gray-700">
            <p className="text-xs text-gray-400 mb-2">Preview:</p>
            <div className="relative bg-white rounded" style={{ height: `${bubbleHeight}px`, width: `${bubbleWidth}px` }}>
              <div
                className="absolute flex items-center justify-center p-2 text-black text-center break-words"
                style={{
                  width: '100%',
                  height: '100%',
                  fontSize: `${fontSize}px`,
                  overflow: 'hidden'
                }}
              >
                {text || 'Text preview...'}
              </div>
            </div>
          </div>*/}

          {/* Buttons */}
          <div className="flex gap-2 pt-2">
            <button
              onClick={handleSave}
              className="flex-1 p-2 bg-red-600 hover:bg-red-700 rounded transition-colors font-medium"
            >
              Save Bubble
            </button>
            <button
              onClick={onClose}
              className="flex-1 p-2 bg-gray-800 hover:bg-gray-700 rounded transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
