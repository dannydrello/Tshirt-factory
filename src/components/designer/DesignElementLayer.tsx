import React, { useRef, useState } from 'react';
import { DesignElement } from '../../types';
import { Trash2 } from 'lucide-react';

export interface DesignElementLayerProps {
  elements: DesignElement[];
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void;
  onDeleteElement?: (id: string) => void;
  /**
   * Maps the shared reference space (x/y as 0-100% of a 400-unit canvas, width/height in the
   * same 400-unit scale — see ShirtCanvas/designRaster.ts) onto this layer's container: origin
   * is the CSS-pixel position of reference (0,0), scale is CSS pixels per reference unit.
   * ShirtCanvas uses origin (0,0) with scale = containerWidth/400 (the reference canvas fills
   * the whole container). ShirtMockup uses the calibrated print zone's fitted rect instead,
   * since there the same reference composite is scaled/centered into a smaller area.
   */
  originX: number;
  originY: number;
  scale: number;
  /**
   * Whether this layer should render each element's actual image/text (ShirtCanvas: yes, it's
   * the only thing drawing them). ShirtMockup already renders the shaded, composited artwork
   * onto its canvas underneath, so there this layer only needs to supply the invisible hit-box,
   * selection outline, and handles — showing the flat content too would sit on top of and hide
   * the photorealistic version.
   */
  showContent?: boolean;
}

/**
 * The draggable/resizable/selectable overlay for design elements — shared by the flat editor
 * (ShirtCanvas) and the photo-realistic preview (ShirtMockup) so editing behaves identically in
 * both places and edits made in either one update the same underlying element state.
 */
export const DesignElementLayer: React.FC<DesignElementLayerProps> = ({
  elements,
  selectedElementId,
  onSelectElement,
  onUpdateElement,
  onDeleteElement,
  originX,
  originY,
  scale,
  showContent = true,
}) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizingId, setResizingId] = useState<string | null>(null);
  const resizeStartRef = useRef({ clientX: 0, width: 0, height: 0, fontSize: 0 });
  const layerRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = (e: React.PointerEvent, el: DesignElement) => {
    e.stopPropagation();
    if (el.isLocked || el.isHidden) return;
    onSelectElement(el.id);
    setDraggingId(el.id);
    e.currentTarget.setPointerCapture(e.pointerId);

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleResizePointerDown = (e: React.PointerEvent, el: DesignElement) => {
    e.stopPropagation();
    if (el.isLocked || el.isHidden) return;
    setResizingId(el.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeStartRef.current = { clientX: e.clientX, width: el.width, height: el.height, fontSize: el.fontSize || 0 };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (resizingId) {
      // Corner-handle drag: horizontal distance from the drag's start drives a uniform scale
      // factor, so images/clipart resize without distorting and text grows/shrinks with it.
      const { clientX, width, height, fontSize } = resizeStartRef.current;
      const scaleFactor = Math.max(0.2, Math.min(4, 1 + (e.clientX - clientX) / (100 * scale)));
      const updates: Partial<DesignElement> = {
        width: Math.max(20, Math.min(360, width * scaleFactor)),
        height: Math.max(20, Math.min(360, height * scaleFactor)),
      };
      if (fontSize) updates.fontSize = Math.max(8, Math.min(160, fontSize * scaleFactor));
      onUpdateElement(resizingId, updates);
      return;
    }

    if (!draggingId || !layerRef.current) return;
    const containerRect = layerRef.current.getBoundingClientRect();

    let newX = ((e.clientX - containerRect.left - dragOffset.x - originX) / (scale * 400)) * 100;
    let newY = ((e.clientY - containerRect.top - dragOffset.y - originY) / (scale * 400)) * 100;

    newX = Math.max(5, Math.min(80, newX));
    newY = Math.max(5, Math.min(80, newY));

    onUpdateElement(draggingId, { x: newX, y: newY });
  };

  const handlePointerUp = () => {
    setDraggingId(null);
    setResizingId(null);
  };

  return (
    <div
      ref={layerRef}
      onClick={() => onSelectElement(null)}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="absolute inset-0 touch-none"
    >
      {elements
        .filter((el) => !el.isHidden)
        .sort((a, b) => a.zIndex - b.zIndex)
        .map((el) => {
          const isSelected = selectedElementId === el.id;
          const left = originX + (el.x / 100) * (scale * 400);
          const top = originY + (el.y / 100) * (scale * 400);

          return (
            <div
              key={el.id}
              onClick={(e) => {
                e.stopPropagation();
                onSelectElement(el.id);
              }}
              onPointerDown={(e) => handlePointerDown(e, el)}
              style={{
                left: `${left}px`,
                top: `${top}px`,
                width: `${el.width * scale}px`,
                height: `${el.height * scale}px`,
                transform: `rotate(${el.rotation}deg)`,
                opacity: el.opacity,
              }}
              className={`absolute pointer-events-auto cursor-move flex items-center justify-center transition-all ${
                isSelected ? 'outline-2 outline-dashed outline-yellow-400 bg-yellow-400/10' : ''
              }`}
            >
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

              {isSelected && !el.isLocked && (
                <div
                  onPointerDown={(e) => handleResizePointerDown(e, el)}
                  title="Drag to resize"
                  className="absolute -bottom-2.5 -right-2.5 z-30 w-5 h-5 bg-yellow-400 hover:bg-yellow-300 rounded-full border-2 border-zinc-950 shadow-lg cursor-nwse-resize touch-none"
                />
              )}

              {showContent && (el.type === 'text' ? (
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
                <img src={el.content} alt="" className="w-full h-full object-contain pointer-events-none" />
              ))}
            </div>
          );
        })}
    </div>
  );
};
