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

  const handleMouseDown = (e: React.MouseEvent, el: DesignElement) => {
    e.stopPropagation();
    if (el.isLocked || el.isHidden) return;
    onSelectElement(el.id);
    setDraggingId(el.id);

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingId || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();

    let newX = ((e.clientX - containerRect.left - dragOffset.x) / containerRect.width) * 100;
    let newY = ((e.clientY - containerRect.top - dragOffset.y) / containerRect.height) * 100;

    // Bounds check
    newX = Math.max(5, Math.min(80, newX));
    newY = Math.max(5, Math.min(80, newY));

    onUpdateElement(draggingId, { x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setDraggingId(null);
  };

  return (
    <div
      ref={containerRef}
      onClick={() => onSelectElement(null)}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="relative w-full aspect-square max-w-lg mx-auto bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center p-6 select-none"
    >
      {/* View Badge */}
      <div className="absolute top-4 left-4 z-20 bg-zinc-950/80 border border-zinc-800 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase text-yellow-400">
        {view === 'front' && 'Front View'}
        {view === 'back' && 'Back View'}
        {view === 'leftSleeve' && 'Left Sleeve View'}
        {view === 'rightSleeve' && 'Right Sleeve View'}
      </div>

      {/* Shirt Silhouette SVG according to view and style */}
      <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-2xl pointer-events-none">
        {/* Dynamic Shirt Vector Rendering */}
        {view === 'front' && (
          <g>
            <path
              d="M 110 80 L 150 45 C 180 65 220 65 250 45 L 290 80 L 355 135 L 310 190 L 275 155 L 275 365 L 125 365 L 125 155 L 90 190 L 45 135 Z"
              fill={color.shirtOverlayColor}
              stroke="#27272a"
              strokeWidth="3"
            />
            {/* Crew Neck collar */}
            <path d="M 150 45 C 180 75 220 75 250 45" fill="none" stroke="#18181b" strokeWidth="5" />
            {/* Shoulder stitches */}
            <line x1="150" y1="45" x2="110" y2="80" stroke="#3f3f46" strokeWidth="1.5" strokeDasharray="3 3" />
            <line x1="250" y1="45" x2="290" y2="80" stroke="#3f3f46" strokeWidth="1.5" strokeDasharray="3 3" />
          </g>
        )}

        {view === 'back' && (
          <g>
            <path
              d="M 110 80 L 150 45 C 180 50 220 50 250 45 L 290 80 L 355 135 L 310 190 L 275 155 L 275 365 L 125 365 L 125 155 L 90 190 L 45 135 Z"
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
              d="M 140 60 L 260 60 L 290 280 L 110 280 Z"
              fill={color.shirtOverlayColor}
              stroke="#27272a"
              strokeWidth="3"
            />
            <line x1="110" y1="280" x2="290" y2="280" stroke="#18181b" strokeWidth="4" />
          </g>
        )}
      </svg>

      {/* Safe Printable Area Boundary Box */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-[52%] h-[60%] border-2 border-dashed border-yellow-400/40 rounded-xl relative flex flex-col justify-between p-2">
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
                onMouseDown={(e) => handleMouseDown(e, el)}
                style={{
                  left: `${el.x}%`,
                  top: `${el.y}%`,
                  width: `${el.width}px`,
                  height: `${el.height}px`,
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
                      fontSize: `${el.fontSize || 20}px`,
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
