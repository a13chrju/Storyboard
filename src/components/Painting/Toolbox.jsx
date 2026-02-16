import React, { useState, useRef, useEffect, memo } from 'react';
import { X, Plus, Trash2, Eye, EyeOff, ArrowUp, ArrowDown, Pencil, Eraser, Lock, LockOpen, MessageCircle} from 'lucide-react';
import BubbleTextEditor from './BubbleTextEditor';

function Toolbox({ tool, setTool, brushSize, setBrushSize, clearLayer,
     activeLayerId, layers, brushColor, setBrushColor, editingBubbleLayerId, setEditingBubbleLayerId, updateLayerBubbleText }) {

    const editingLayer = editingBubbleLayerId ? layers.find(l => l.id === editingBubbleLayerId) : null;

  return (
    <>
        <div className="absolute top-4 left-4 bg-neutral-800 border-r border-neutral-700 rounded-lg p-4 space-y-4 z-10">
            <div className="space-y-2 flex gap-2">
            <button
                onClick={() => setTool('brush')}
                className={`p-2 rounded flex items-center gap-2 transition-colors ${
                tool === 'brush' ? 'bg-blue-600' : 'bg-neutral-700 hover:bg-neutral-600'
                }`}
            >
                <Pencil className="w-5 h-5" />
            </button>
            <button
                onClick={() => setTool('eraser')}
                className={`p-2 rounded flex mb-2 items-center gap-2 transition-colors ${
                tool === 'eraser' ? 'bg-blue-600' : 'bg-neutral-700 hover:bg-neutral-600'
                }`}
            >
                <Eraser className="w-5 h-5" />
                
            </button>

            {/*<button
                onClick={() => setTool('bubble')}
                className={`w-full p-2 rounded flex items-center gap-2 transition-colors ${
                tool === 'bubble' ? 'bg-blue-600' : 'bg-neutral-700 hover:bg-neutral-600'
                }`}
            >
                <MessageCircle className="w-5 h-5" />
                <span>Bubble</span>
            </button>*/}
            </div>


            {
                tool !== 'bubble' && (
            <div className="space-y-2 flex  flex-col items-start">
                        <label className="text-sm text-neutral-400">Brush Size</label>
                        <input
                            type="range"
                            min="1"
                            max="50"
                            value={brushSize}
                            onChange={(e) => setBrushSize(Number(e.target.value))}
                            className="w-[145px]"
                        />
                        <div className="text-center text-sm">{brushSize}px</div>
                        </div>
                )
            }      

            {tool === 'brush' && (
            <div className="space-y-2">
                <label className="text-sm text-neutral-400">Color</label>
                <input
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
                className="w-full h-10 rounded cursor-pointer"
                />
            </div>
            )}

                {
                tool !== 'bubble' && (
             <div className="space-y-2 flex gap-2">
                <div className="w-5 h-5 bg-black" onClick={() => setBrushColor("black")}>
                </div>
                 <div className="w-5 h-5 bg-white" onClick={() => setBrushColor("white")}>
                </div>
            </div>
                )
            }   



            {tool !== 'bubble' && activeLayerId && layers.find(l => l.id === activeLayerId)?.type === 'canvas' && (
            <button
                onClick={() => clearLayer(activeLayerId)}
                className="w-full p-2 bg-neutral-700 hover:bg-neutral-600 rounded transition-colors text-sm"
            >
                Clear Layer
            </button>
            )}

            {tool == 'bubble' && editingLayer && (
                <BubbleTextEditor
                layer={editingLayer}
                onClose={() => setEditingBubbleLayerId(null)}
                onSave={(bubbleData) => {
                    updateLayerBubbleText(editingLayer.id, bubbleData);
                }}
                />
            )}
        </div>
    </>
  )
}

export default memo(Toolbox)