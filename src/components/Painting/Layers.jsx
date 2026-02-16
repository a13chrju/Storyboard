import { Plus, Trash2, Eye, EyeOff, ArrowUp, ArrowDown, Lock, LockOpen, MessageCircle } from 'lucide-react';
import { useState, memo } from 'react';
import BubbleTextEditor from './BubbleTextEditor';

function Layers({ onSave, addLayer, activeLayerId, layers, setActiveLayerId, toggleLayerVisibility,
   toggleLayerLock, moveLayer, deleteLayer, onClose, updateLayerBubbleText, editingBubbleLayerId, setEditingBubbleLayerId }) {

  return (
    <div className="w-80 bg-neutral-800 border-l border-neutral-700 p-4 flex flex-col h-full text-white">
      <h3 className="mb-4 font-bold">Layers</h3>

      <div className="space-y-2 mb-4">
        <button
          onClick={() => addLayer('above')}
          disabled={activeLayerId === null}
          className="w-full p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-700 disabled:cursor-not-allowed rounded transition-colors flex items-center justify-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Layer Above
        </button>
        <button
          onClick={() => addLayer('below')}
          disabled={activeLayerId === null}
          className="w-full p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-700 disabled:cursor-not-allowed rounded transition-colors flex items-center justify-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Layer Below
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {[...layers].reverse().map((layer) => (
          <div
            key={layer.id}
            onClick={() => !layer.locked && setActiveLayerId(layer.id)}
            className={`p-2 rounded border-2 transition-all ${
              activeLayerId === layer.id
                ? 'border-blue-500 bg-neutral-700'
                : 'border-transparent bg-neutral-700/50 hover:bg-neutral-700'
            }`}
          >
            <div className="flex gap-3">
              {/* --- THUMBNAIL BOX --- */}
              <div className="relative w-16 h-12 bg-white rounded overflow-hidden flex-shrink-0 border border-neutral-600 checkerboard">
                {layer.thumbnail ? (
                  <img 
                    src={layer.thumbnail} 
                    alt={layer.name} 
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-700/20" />
                )}
              </div>

              {/* --- LAYER INFO & CONTROLS --- */}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium truncate">{layer.name}</span>
                  <div className="flex gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleLayerVisibility(layer.id); }}
                      className="p-1 hover:bg-neutral-600 rounded text-neutral-400 hover:text-white"
                    >
                      {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleLayerLock(layer.id); }}
                      className="p-1 hover:bg-neutral-600 rounded text-neutral-400 hover:text-white"
                    >
                      {layer.locked ? <Lock className="w-3.5 h-3.5" /> : <LockOpen className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {!layer.locked ? (
                  <div className="flex gap-1 mt-1">
                    {/*<button
                      onClick={(e) => { e.stopPropagation(); setEditingBubbleLayerId(layer.id); }}
                      className="flex-1 p-1 bg-amber-600 hover:bg-amber-500 rounded"
                      title="Add/Edit bubble text"
                    >
                      <MessageCircle className="w-3 h-3 mx-auto" />
                    </button>*/}
                    <button
                      onClick={(e) => { e.stopPropagation(); moveLayer(layer.id, 'up'); }}
                      className="flex-1 p-1 bg-neutral-700 hover:bg-neutral-600 rounded"
                    >
                      <ArrowUp className="w-3 h-3 mx-auto" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); moveLayer(layer.id, 'down'); }}
                      className="flex-1 p-1 bg-neutral-700 hover:bg-neutral-600 rounded"
                    >
                      <ArrowDown className="w-3 h-3 mx-auto" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteLayer(layer.id); }}
                      className="flex-1 p-1 bg-red-900/50 hover:bg-red-600 rounded"
                    >
                      <Trash2 className="w-3 h-3 mx-auto text-red-400 hover:text-white" />
                    </button>
                  </div>
                ) : (
                  <div className="text-[10px] text-gray-500 italic mt-1 uppercase tracking-wider">Locked</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-4 mt-auto space-y-2">
        <button onClick={onSave} className="w-full p-2 bg-neutral-700 hover:bg-neutral-600 rounded text-sm transition-colors border border-neutral-600">
          Save Frame
        </button>
        <button onClick={onClose} className="w-full p-2 bg-neutral-700 hover:bg-neutral-600 rounded text-sm transition-colors">
          Close Editor
        </button>
      </div>


      <style jsx>{`
        .checkerboard {
          background-image: linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%);
          background-size: 8px 8px;
          background-position: 0 0, 0 4px, 4px -4px, -4px 0px;
        }
      `}</style>
    </div>
  );
}

export default memo(Layers);