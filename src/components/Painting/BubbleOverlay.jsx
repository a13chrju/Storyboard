import { memo } from 'react';

const BubbleHandle = memo(({ position, handle, onMouseDown }) => (
  <div
    onMouseDown={onMouseDown}
    style={{
      position: 'absolute',
      ...position,
      width: '12px',
      height: '12px',
      backgroundColor: '#ff6b6b',
      border: '1px solid white',
      borderRadius: '2px',
      cursor: position.cursor || 'default'
    }}
  />
));

BubbleHandle.displayName = 'BubbleHandle';

const BubbleItem = memo(({ layer, tool, transformingBubbleLayerId, onTransformStart }) => {
  if (!layer.bubbleText || !layer.visible || tool !== 'bubble') {
    return null;
  }

  const isTransforming = transformingBubbleLayerId === layer.id;
  const bubble = layer.bubbleText;

  return (
    <div
      key={`bubble-${layer.id}`}
      className="absolute flex items-center justify-center text-black font-bold text-center break-words"
      style={{
        left: `${bubble.x}px`,
        top: `${bubble.y}px`,
        width: `${bubble.width}px`,
        height: `${bubble.height}px`,
        fontSize: `${bubble.fontSize}px`,
        backgroundColor: 'white',
        borderRadius: '8px',
        border: isTransforming ? '3px solid #ff6b6b' : '2px solid black',
        padding: '8px',
        overflow: 'hidden',
        pointerEvents: tool === 'bubble' ? 'auto' : 'none',
        cursor: tool === 'bubble' ? 'move' : 'default',
        position: 'absolute',
        zIndex: 100,
        WebkitUserSelect: 'none',
        msUserSelect: 'none',
        userSelect: 'none',
      }}
      onMouseDown={(e) => onTransformStart(e, layer.id, 'center')}
    >
      {bubble.text}

      {/* Transform Handles - Only render when transforming */}
      {isTransforming && tool === 'bubble' && (
        <>
          <BubbleHandle
            position={{ top: '-6px', left: '-6px', cursor: 'nwse-resize' }}
            handle="nw"
            onMouseDown={(e) => onTransformStart(e, layer.id, 'nw')}
          />
          <BubbleHandle
            position={{ top: '-6px', right: '-6px', cursor: 'nesw-resize' }}
            handle="ne"
            onMouseDown={(e) => onTransformStart(e, layer.id, 'ne')}
          />
          <BubbleHandle
            position={{ bottom: '-6px', left: '-6px', cursor: 'nesw-resize' }}
            handle="sw"
            onMouseDown={(e) => onTransformStart(e, layer.id, 'sw')}
          />
          <BubbleHandle
            position={{ bottom: '-6px', right: '-6px', cursor: 'nwse-resize' }}
            handle="se"
            onMouseDown={(e) => onTransformStart(e, layer.id, 'se')}
          />

          {/* Side handles */}
          <BubbleHandle
            position={{ top: '-6px', left: '50%', transform: 'translateX(-50%)', cursor: 'ns-resize' }}
            handle="n"
            onMouseDown={(e) => onTransformStart(e, layer.id, 'n')}
          />
          <BubbleHandle
            position={{ bottom: '-6px', left: '50%', transform: 'translateX(-50%)', cursor: 'ns-resize' }}
            handle="s"
            onMouseDown={(e) => onTransformStart(e, layer.id, 's')}
          />
          <BubbleHandle
            position={{ top: '50%', left: '-6px', transform: 'translateY(-50%)', cursor: 'ew-resize' }}
            handle="w"
            onMouseDown={(e) => onTransformStart(e, layer.id, 'w')}
          />
          <BubbleHandle
            position={{ top: '50%', right: '-6px', transform: 'translateY(-50%)', cursor: 'ew-resize' }}
            handle="e"
            onMouseDown={(e) => onTransformStart(e, layer.id, 'e')}
          />
        </>
      )}
    </div>
  );
});

BubbleItem.displayName = 'BubbleItem';

const BubbleOverlay = memo(({ layers, tool, transformingBubbleLayerId, onTransformStart }) => {
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {layers.map((layer) => (
        <BubbleItem
          key={`bubble-overlay-${layer.id}`}
          layer={layer}
          tool={tool}
          transformingBubbleLayerId={transformingBubbleLayerId}
          onTransformStart={onTransformStart}
        />
      ))}
    </div>
  );
});

BubbleOverlay.displayName = 'BubbleOverlay';

export default BubbleOverlay;
