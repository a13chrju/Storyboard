import { useState } from 'react';
import { Film, Plus, Trash2, Trash, Edit3, Check, Brush } from 'lucide-react';

export function StoryboardFrame({
  frame,
  allFrames,
  onUpdate,
  openEditor,
  deleteFrame,
  highlightedFrameId,
  cardLayout,
  index,
  showEditOnboarding = false,
  dismissEditOnboarding = () => {},
}) {
  const [editingField, setEditingField] = useState(null);

  const persistActors = async (actors) => {
    const plan = (localStorage.getItem('subscriptionPlan') || 'free').toLowerCase();
    if (!localStorage.getItem('jwtToken') || (plan !== 'pro' && plan !== 'studio')) return;

    try {
      const response = await fetch('http://localhost:3000/updateFrameActors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('jwtToken') || ''}`,
        },
        body: JSON.stringify({ id: frame.id, actors }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update actors for frame ${frame.id}`);
      }
    } catch (error) {
      console.error('Failed to save actor/dialogue changes:', error);
    }
  };

  const getFrameImageSrc = () => {
    if (!frame?.image_path) return '/placeholder.png';
    if (String(frame.image_path).startsWith('data:image/')) return frame.image_path;
    return `http://localhost:3000/uploads/${frame.image_path}`;
  };

  const commitActors = (actors) => {
    onUpdate({ actors });
    persistActors(actors);
  };

  // Get all unique actor names from all frames
  const getAllActorNames = () => {
    const names = new Set();
    allFrames.forEach(f => {
      f.actors && f.actors.forEach(actor => {
        const actorName = (actor?.name || '').trim();
        if (actorName) {
          names.add(actorName);
        }
      });
    });
    return Array.from(names).sort();
  };

  const addActor = () => {
    const newActors = [
    ...(frame.actors || []), 
    { id: Date.now().toString(), name: '', dialogue: '' }
    ];
    commitActors(newActors);
    setEditingField(`actor-name-${newActors[newActors.length - 1].id}`);
  };

  const updateActor = (id, field, value) => {
    const newActors = (frame.actors || []).map(actor => 
      actor.id === id ? { ...actor, [field]: value } : actor
    );
    onUpdate({ actors: newActors });
  };

  const removeActor = (id) => {
    const newActors = (frame.actors || []).filter(actor => actor.id !== id);
    commitActors(newActors);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col min-h-[240px] h-full">
      <div className="relative flex-shrink-0">
        <img 
          src={getFrameImageSrc()}
          alt={`Frame #${frame.title}`}
          className="w-full h-auto"
        />

        {highlightedFrameId === frame.id && (
          <div className="absolute bottom-0 inset-0 flex items-center justify-center z-20">
              <div className="bg-green-500/20 rounded-full p-4 backdrop-blur-sm">
              <Check className="w-16 h-16 text-green-400 check-icon" strokeWidth={3} />
              </div>
          </div>
          )}
        <div className="absolute opacity-15 group-hover:opacity-100 top-3 left-3 bg-gray-800 text-white px-3 py-1 rounded-full text-sm font-medium">
          #{frame.id}
        </div>

            {/* Action Buttons */}
            <div className={`absolute top-3 right-3 flex gap-2 z-100 transition-opacity ${showEditOnboarding ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
              <button
                  onClick={() => openEditor(frame)}
                  className="p-2 bg-blue-600/80 backdrop-blur-sm hover:bg-blue-500 hover:cursor-pointer rounded-lg transition-colors"
              >
                  <Brush className="w-4 h-4 text-white" />
              </button>
              <button
                  onClick={() => deleteFrame(frame)}
                  className="p-2 bg-red-600/80 backdrop-blur-sm hover:bg-red-500 z-100 hover:cursor-pointer rounded-lg transition-colors"
              >
                  <Trash className="w-4 h-4 text-white" />
              </button>
            </div>

            {showEditOnboarding && (
              <div className="absolute top-14 right-3 z-[120] w-64 rounded-lg border border-blue-400/50 bg-slate-900/95 p-3 text-left text-white shadow-xl">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-blue-300">
                  Step 2/3
                </div>
                <div className="mt-1 text-sm font-semibold">Edit This Frame</div>
                <div className="mt-1 text-xs leading-relaxed text-slate-200">
                  Click the brush icon to paint layers on this frame and set up your shot.
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      dismissEditOnboarding();
                    }}
                    className="rounded border border-slate-600 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-800"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* japanese dialogue */}
            <div className={`absolute inset-0 p-4 flex flex-col justify-end ${cardLayout === 'japanese' ? '' : 'hidden'}`}>
            {/* Actors & Dialogue */}
        <div className="">
          {frame.actors && frame.actors.map((actor) => (
            <div key={actor.id} className="bg-bleech opacity-90 rounded">
              <div className="flex items-center gap-2">
                
                  <div
                    className="flex-1 px-2 py-1 text-sm font-semibold cursor-pointer hover:bg-gray-50 rounded  text-black"
                  >
                    {actor.name || <span className="text-gray-400">Actor name</span>}
                  </div>
                
              
                           
                <div
                  className="w-full px-2 py-1 text-sm italic cursor-pointer hover:bg-gray-50 rounded min-h-[30px]  text-black"
                >
                  {actor.dialogue ? `"${actor.dialogue}"` : <span className="text-gray-400 not-italic">Dialogue...</span>}
                </div>
              
              </div>
            </div>
          ))}
        
        </div>
            </div>
      </div>
      
      <div className={`p-4 bg-amber-50 flex-1 flex flex-col information-section ${cardLayout === 'japanese' ? 'hidden' : ''}`}>
        {/* Shot Details */}
        <div className="flex items-center gap-2 mb-3">
          <Film className="w-4 h-4 text-amber-900 flex-shrink-0" />
          {editingField === 'shotType' ? (
            <input
              type="text"
              value={frame.shotType}
              onChange={(e) => onUpdate({ shotType: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && setEditingField(null)}
              onBlur={() => setEditingField(null)}
              placeholder="Opening Shot"
              className="flex-1 px-2 text-black py-1 text-sm border border-amber-200 rounded bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              autoFocus
            />
          ) : (
            <div
              onClick={() => setEditingField('shotType')}
              className="flex-1 text-black px-2 py-1 text-sm cursor-pointer hover:bg-amber-100 rounded"
            >
              {frame.shotType || <span className="text-gray-400">Title</span>}
            </div>
          )}

        </div>

        {/* Actors & Dialogue */}
        <div className="space-y-2 flex-1">
          {frame.actors && frame.actors.map((actor) => (
            <div key={actor.id} className="bg-bleech p-2">
              <div className="flex items-center gap-2">
                {editingField === `actor-name-${actor.id}` ? (
                  <input
                    type="text"
                    value={actor.name || ''}
                    onChange={(e) => updateActor(actor.id, 'name', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        persistActors(frame.actors || []);
                        setEditingField(null);
                      }
                    }}
                    onBlur={() => {
                      persistActors(frame.actors || []);
                      setEditingField(null);
                    }}
                    placeholder="Actor name (e.g., HERO)"
                    list={`actors-${frame.id}`}
                    className="flex-1 text-black px-2 py-1 text-sm font-semibold border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    autoFocus
                  />
                ) : (
                  <div
                    onClick={() => setEditingField(`actor-name-${actor.id}`)}
                    className="flex-1 px-2 py-1 text-sm font-semibold cursor-pointer hover:bg-gray-50 rounded  text-black"
                  >
                    {actor.name || <span className="text-gray-400">Actor name</span>}
                  </div>
                )}
                <span />
                              {editingField === `actor-dialogue-${actor.id}` ? (
                <textarea
                  value={actor.dialogue || ''}
                  onChange={(e) => updateActor(actor.id, 'dialogue', e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      persistActors(frame.actors || []);
                      setEditingField(null);
                    }
                  }}
                  onBlur={() => {
                    persistActors(frame.actors || []);
                    setEditingField(null);
                  }}
                  placeholder="Dialogue..."
                  rows={2}
                  className="w-full px-2 py-1 text-sm italic border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400  text-black"
                  autoFocus
                />
              ) : (
                <div
                  onClick={() => setEditingField(`actor-dialogue-${actor.id}`)}
                  className="w-full px-2 py-1 text-sm italic cursor-pointer hover:bg-gray-50 rounded min-h-[30px]  text-black"
                >
                  {actor.dialogue ? `"${actor.dialogue}"` : <span className="text-gray-400 not-italic">Dialogue...</span>}
                </div>
              )}
                
                <datalist id={`actors-${frame.id}`}>
                  {getAllActorNames().map(name => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
                <button
                  onClick={() => removeActor(actor.id)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          
          <div className="flex gap-2">
            <button
              onClick={addActor}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border-2 border-dashed border-amber-300 rounded text-sm text-amber-700 hover:bg-amber-100 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Actor
            </button>
            {getAllActorNames().length > 0 && (
              <select
                className="flex-1 px-2 py-2 border border-amber-300 rounded text-sm text-amber-900 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                onChange={(e) => {
                  if (e.target.value) {
                    const newActors = [
                      ...(frame.actors || []),
                      { id: Date.now().toString(), name: e.target.value, dialogue: '' }
                    ];
                    commitActors(newActors);
                    setEditingField(`actor-dialogue-${newActors[newActors.length - 1].id}`);
                    e.target.value = "";
                  }
                }}
                value=""
              >
                <option value="" disabled>Add Existing...</option>
                {getAllActorNames().map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Additional Notes */}
        <div className="mt-3 pt-3 border-t border-amber-200">
          {editingField === 'notes' ? (
            <textarea
              value={frame.notes}
              onChange={(e) => onUpdate({ notes: e.target.value })}
              onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); setEditingField(null); } }}
              onBlur={() => setEditingField(null)}
              placeholder="Additional notes..."
              rows={2}
              className="w-full text-black px-2 py-1 text-xs border border-amber-200 rounded bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              autoFocus
            />
          ) : (
            <div
              onClick={() => setEditingField('notes')}
              className="w-full px-2 py-1 text-xs cursor-pointer hover:bg-amber-100 rounded min-h-[30px] text-black"
            >
              {frame.notes || <span className="text-gray-400">Additional notes...</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
