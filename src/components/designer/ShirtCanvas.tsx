import React, { useRef, useState, useEffect } from 'react';
import { ColorOption, DesignElement, ShirtView } from '../../types';
import { Trash2 } from 'lucide-react';

interface ShirtCanvasProps {
  color: ColorOption;
  view: ShirtView;
  elements: DesignElement[];
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void;
  onDeleteElement?: (id: string) => void;
  styleName: string;
}

export const ShirtCanvas: React.FC<ShirtCanvasProps> = ({
  color,
  view,
  elements,
  selectedElementId,
  onSelectElement,
  onUpdateElement,
  onDeleteElement,
  styleName,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [canvasWidth, setCanvasWidth] = useState(400);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const updateSize = () => setCanvasWidth(container.getBoundingClientRect().width);
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Keyboard shortcut to delete selected element
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedElementId || !onDeleteElement) return;
      // Avoid deleting if user is typing in an input or textarea
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        onDeleteElement(selectedElementId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementId, onDeleteElement]);

  const handlePointerDown = (e: React.PointerEvent, el: DesignElement) => {
    e.stopPropagation();
    if (el.isLocked || el.isHidden) return;
    onSelectElement(el.id);
    setDraggingId(el.id);
    e.currentTarget.setPointerCapture(e.pointerId);

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingId || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();

    let newX = ((e.clientX - containerRect.left - dragOffset.x) / containerRect.width) * 100;
    let newY = ((e.clientY - containerRect.top - dragOffset.y) / containerRect.height) * 100;

    // Bounds check
    newX = Math.max(5, Math.min(80, newX));
    newY = Math.max(5, Math.min(80, newY));

    onUpdateElement(draggingId, { x: newX, y: newY });
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  const isSleeveView = view === 'leftSleeve' || view === 'rightSleeve';
  const isLongSleeve = styleName === 'Long Sleeve';
  const isTank = styleName === 'Tank Top';
  const isCrop = styleName === 'Crop Top';
  const scale = canvasWidth / 400;

  const bodyPath = isTank
    ? `M 145 48 C 175 68 225 68 255 48 L 286 92 L 270 130 L 270 ${isCrop ? 285 : 365} L 130 ${isCrop ? 285 : 365} L 130 130 L 114 92 Z`
    : isLongSleeve
      ? `M 110 80 L 150 45 C 180 65 220 65 250 45 L 290 80 L 342 112 L 325 310 L 282 305 L 275 155 L 275 ${isCrop ? 285 : 365} L 125 ${isCrop ? 285 : 365} L 125 155 L 118 305 L 75 310 L 58 112 Z`
      : `M 110 80 L 150 45 C 180 65 220 65 250 45 L 290 80 L 355 135 L 310 190 L 275 155 L 275 ${isCrop ? 285 : 365} L 125 ${isCrop ? 285 : 365} L 125 155 L 90 190 L 45 135 Z`;

  return (
    <div
      ref={containerRef}
      onClick={() => onSelectElement(null)}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative w-full aspect-square max-w-lg mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center select-none touch-none"
    >
      {/* View Badge */}
      <div className="absolute top-4 left-4 z-20 bg-zinc-950/80 border border-zinc-800 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase text-yellow-400">
        {view === 'front' && 'Front View'}
        {view === 'back' && 'Back View'}
        {view === 'leftSleeve' && 'Left Sleeve View'}
        {view === 'rightSleeve' && 'Right Sleeve View'}
      </div>

      {/* Shirt Silhouette SVG according to view and style */}
      <svg viewBox="0 0 400 400" className="w-full h-full p-2 sm:p-4 drop-shadow-2xl pointer-events-none" aria-label={`${styleName} ${view} preview`}>
        {/* Dynamic Shirt Vector Rendering */}
        {view === 'front' && (
          <g>
            <path
              d={bodyPath}
              fill={color.shirtOverlayColor}
              stroke="#27272a"
              strokeWidth="3"
            />
            {styleName === 'V-Neck' ? (
              <path d="M 150 45 L 200 105 L 250 45" fill="none" stroke="#18181b" strokeWidth="6" />
            ) : (
              <path d="M 150 45 C 180 75 220 75 250 45" fill="none" stroke="#18181b" strokeWidth="5" />
            )}
            {styleName === 'Polo' && (
              <g>
                <path d="M 150 45 L 178 83 L 200 65 L 222 83 L 250 45" fill="none" stroke="#18181b" strokeWidth="5" />
                <line x1="200" y1="65" x2="200" y2="125" stroke="#18181b" strokeWidth="5" />
                <circle cx="207" cy="88" r="3" fill="#71717a" />
                <circle cx="207" cy="108" r="3" fill="#71717a" />
              </g>
            )}
            {/* Shoulder stitches */}
            <line x1="150" y1="45" x2="110" y2="80" stroke="#3f3f46" strokeWidth="1.5" strokeDasharray="3 3" />
            <line x1="250" y1="45" x2="290" y2="80" stroke="#3f3f46" strokeWidth="1.5" strokeDasharray="3 3" />
          </g>
        )}

        {view === 'back' && (
          <g>
            <path
              d={bodyPath}
              fill={color.shirtOverlayColor}
              stroke="#27272a"
              strokeWidth="3"
            />
            {/* High back collar seam */}
            <path d="M 150 45 C 180 52 220 52 250 45" fill="none" stroke="#18181b" strokeWidth="4" />
          </g>
        )}

        {(view === 'leftSleeve' || view === 'rightSleeve') && (
          <g>
            {/* Sleeve side profile */}
            <path
              d={isLongSleeve ? 'M 145 45 L 255 45 L 280 345 L 120 345 Z' : 'M 125 75 L 275 75 L 300 245 L 100 245 Z'}
              fill={color.shirtOverlayColor}
              stroke="#27272a"
              strokeWidth="3"
            />
            <line x1={isLongSleeve ? 120 : 100} y1={isLongSleeve ? 345 : 245} x2={isLongSleeve ? 280 : 300} y2={isLongSleeve ? 345 : 245} stroke="#18181b" strokeWidth="4" />
          </g>
        )}
      </svg>

      {/* Safe Printable Area Boundary Box */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className={`${isSleeveView ? 'w-[38%] h-[48%]' : isCrop ? 'w-[48%] h-[42%]' : 'w-[52%] h-[60%]'} border-2 border-dashed border-yellow-400/40 rounded-xl relative flex flex-col justify-between p-2`}>
          <span className="text-[9px] font-bold text-yellow-400/60 uppercase self-center bg-zinc-950/70 px-1.5 rounded">
            Safe Printable Zone (12" x 16")
          </span>
        </div>
      </div>

      {/* Render Editable Design Elements Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {elements
          .filter((el) => !el.isHidden)
          .sort((a, b) => a.zIndex - b.zIndex)
          .map((el) => {
            const isSelected = selectedElementId === el.id;

            return (
              <div
                key={el.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectElement(el.id);
                }}
                onPointerDown={(e) => handlePointerDown(e, el)}
                style={{
                  left: `${el.x}%`,
                  top: `${el.y}%`,
                  width: `${el.width * scale}px`,
                  height: `${el.height * scale}px`,
                  transform: `rotate(${el.rotation}deg)`,
                  opacity: el.opacity,
                }}
                className={`absolute pointer-events-auto cursor-move flex items-center justify-center transition-all ${
                  isSelected ? 'outline-2 outline-dashed outline-yellow-400 bg-yellow-400/10' : ''
                }`}
              >
                {/* Delete button badge when element is selected */}
                {isSelected && onDeleteElement && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteElement(el.id);
                    }}
                    title="Delete Element"
                    className="absolute -top-3 -right-3 z-30 w-6 h-6 bg-red-600 hover:bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg border border-white/20 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}

                {el.type === 'text' ? (
                  <span
                    style={{
                      fontFamily: el.fontFamily || 'sans-serif',
                      fontSize: `${(el.fontSize || 20) * scale}px`,
                      fontWeight: el.fontWeight || 'normal',
                      fontStyle: el.fontStyle || 'normal',
                      textDecoration: el.textDecoration || 'none',
                      color: el.color || '#FFFFFF',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {el.content}
                  </span>
                ) : (
                  <img
                    src={el.content}
                    alt=""
                    className="w-full h-full object-contain pointer-events-none"
                  />
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
};
