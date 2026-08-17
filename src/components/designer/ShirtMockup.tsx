import React, { useEffect, useRef, useState } from 'react';
import { DesignElement, ShirtView } from '../../types';
import { MOCKUP_PHOTOS, MockupRect } from '../../data/shirtMockupPhotos';
import { DesignElementLayer } from './DesignElementLayer';
import { ImageOff } from 'lucide-react';

export interface ShirtMockupHandle {
  /** Returns the current composited mockup as a PNG data URL, or null if nothing has been drawn yet. */
  exportImage: () => string | null;
}

export interface ShirtMockupProps {
  /** Transparent-background PNG data URL of the customer's artwork (e.g. a rasterized design composite). */
  designDataUrl: string | null;
  /** ColorOption.id (e.g. "black", "navy") — looked up in MOCKUP_PHOTOS for a real photo. */
  colorId: string;
  /** Hex used only when no calibrated photo exists for colorId/view, to tint the placeholder block. */
  fallbackHex: string;
  view: ShirtView;
  /** Same element data driving the flat editor — lets the logo be dragged/resized on this preview too. */
  elements: DesignElement[];
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void;
  onDeleteElement?: (id: string) => void;
  ref?: React.Ref<ShirtMockupHandle>;
}

const FALLBACK_ZONE: MockupRect = { x: 0.28, y: 0.24, w: 0.44, h: 0.34 };
const MAX_DEVICE_PIXEL_RATIO = 2;

// Cache decoded images across renders/instances so switching views or re-rendering
// doesn't refetch/redecode the same photo or artwork repeatedly.
const imageCache = new Map<string, Promise<HTMLImageElement>>();
const loadImage = (src: string): Promise<HTMLImageElement> => {
  let pending = imageCache.get(src);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Could not load image: ${src}`));
      img.src = src;
    });
    imageCache.set(src, pending);
  }
  return pending;
};

const drawPlaceholderShirt = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  // No clearRect here: this runs a second time as a destination-in mask (see composite()), and
  // clearRect always wipes to transparent regardless of globalCompositeOperation — it would
  // erase the tint pass that was just drawn instead of masking it. The caller already clears
  // the canvas once up front.
  // Light neutral base, standing in for a real "grayscale/white shirt photo" — a mid/dark gray
  // here would multiply-tint toward near-black for most garment colors, hiding both the
  // placeholder shape and anything printed on top of it.
  ctx.fillStyle = '#d4d4d8';
  const inset = width * 0.12;
  const radius = width * 0.06;
  ctx.beginPath();
  ctx.roundRect(inset, inset, width - inset * 2, height - inset * 2, radius);
  ctx.fill();
};

export const ShirtMockup: React.FC<ShirtMockupProps> = ({
  designDataUrl,
  colorId,
  fallbackHex,
  view,
  elements,
  selectedElementId,
  onSelectElement,
  onUpdateElement,
  onDeleteElement,
  ref,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const [canvasWidth, setCanvasWidth] = useState(400);
  const [usingPlaceholder, setUsingPlaceholder] = useState(false);

  const photo = MOCKUP_PHOTOS[colorId];
  const viewCalibration = (view === 'front' || view === 'back') ? photo?.[view] : undefined;
  const zone = viewCalibration?.zone ?? FALLBACK_ZONE;

  // Same fit-into-zone math as the canvas draw below, but in CSS pixels, so the interactive
  // overlay lines up exactly with what's rendered. The reference composite is always a 400x400
  // square (see designRaster.ts), so it fits the largest square within the zone, centered.
  const zoneXpx = zone.x * canvasWidth;
  const zoneYpx = zone.y * canvasWidth;
  const zoneWpx = zone.w * canvasWidth;
  const zoneHpx = zone.h * canvasWidth;
  const fitSizePx = Math.min(zoneWpx, zoneHpx);
  const overlayOriginX = zoneXpx + (zoneWpx - fitSizePx) / 2;
  const overlayOriginY = zoneYpx + (zoneHpx - fitSizePx) / 2;
  const overlayScale = fitSizePx / 400;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const updateSize = () => setCanvasWidth(container.getBoundingClientRect().width);
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvasWidth === 0) return;

    let cancelled = false;

    const composite = async () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
      const size = Math.round(canvasWidth * dpr);
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = size;
        canvas.height = size;
      }
      canvas.style.width = `${canvasWidth}px`;
      canvas.style.height = `${canvasWidth}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let baseImage: HTMLImageElement | null = null;
      if (photo && viewCalibration) {
        try {
          baseImage = await loadImage(viewCalibration.src);
          if (cancelled) return;
        } catch {
          if (cancelled) return;
        }
      }
      setUsingPlaceholder(!baseImage);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (baseImage && viewCalibration) {
        // Real photo: draw only the calibrated crop (isolating the front or back garment from
        // the source image) stretched to fill the canvas. The photo already has the right
        // color baked in, so there's no tinting step here at all.
        const crop = viewCalibration.crop;
        ctx.drawImage(
          baseImage,
          crop.x * baseImage.naturalWidth, crop.y * baseImage.naturalHeight,
          crop.w * baseImage.naturalWidth, crop.h * baseImage.naturalHeight,
          0, 0, canvas.width, canvas.height,
        );
      } else {
        // No calibrated photo for this color/view (e.g. sleeves, or a color without a photo
        // yet) — fall back to a tinted placeholder block using the same multiply +
        // destination-in technique as before, so it's still recognizably that color.
        drawPlaceholderShirt(ctx, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = fallbackHex;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'destination-in';
        drawPlaceholderShirt(ctx, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'source-over';
      }

      // Design artwork, multiply-blended and clipped to the print zone so the garment's own
      // shading shows through the ink rather than sitting on top as a flat sticker.
      if (designDataUrl) {
        let designImage: HTMLImageElement | null = null;
        try {
          designImage = await loadImage(designDataUrl);
        } catch {
          designImage = null;
        }
        if (designImage && !cancelled) {
          const zoneX = zone.x * canvas.width;
          const zoneY = zone.y * canvas.height;
          const zoneW = zone.w * canvas.width;
          const zoneH = zone.h * canvas.height;

          const aspect = designImage.width / designImage.height;
          let drawW = zoneW;
          let drawH = drawW / aspect;
          if (drawH > zoneH) {
            drawH = zoneH;
            drawW = drawH * aspect;
          }
          const drawX = zoneX + (zoneW - drawW) / 2;
          const drawY = zoneY + (zoneH - drawH) / 2;

          // Composite the print on an offscreen layer first, rather than straight onto the
          // canvas. True-color print (normal blend) is what makes an opaque DTF/vinyl/screen
          // print with a white underbase actually look like on a real garment — the print's own
          // color always shows, regardless of how dark the fabric under it is. (Multiplying the
          // print straight onto the photo was the original bug: multiply against a black pixel
          // is always black, so any print on a black shirt rendered as a black silhouette no
          // matter what color it actually was.) A subsequent low-opacity multiply shading pass
          // adds back a bit of fabric realism — but per the canvas compositing spec, multiply
          // still paints wherever the destination is transparent (it doesn't stay a no-op), so
          // done directly on the main canvas it would leak a faint rectangle across the whole
          // print zone instead of just the ink. Building it on a separate layer and masking back
          // to the print's own alpha shape (destination-in) before merging keeps the shading
          // confined to the actual letters/artwork.
          const printLayer = document.createElement('canvas');
          printLayer.width = canvas.width;
          printLayer.height = canvas.height;
          const printCtx = printLayer.getContext('2d');
          if (printCtx) {
            printCtx.drawImage(designImage, drawX, drawY, drawW, drawH);

            if (baseImage && viewCalibration) {
              const crop = viewCalibration.crop;
              printCtx.globalCompositeOperation = 'multiply';
              printCtx.globalAlpha = 0.3;
              printCtx.drawImage(
                baseImage,
                crop.x * baseImage.naturalWidth, crop.y * baseImage.naturalHeight,
                crop.w * baseImage.naturalWidth, crop.h * baseImage.naturalHeight,
                0, 0, printLayer.width, printLayer.height,
              );
              printCtx.globalAlpha = 1;
              printCtx.globalCompositeOperation = 'destination-in';
              printCtx.drawImage(designImage, drawX, drawY, drawW, drawH);
              printCtx.globalCompositeOperation = 'source-over';
            }

            ctx.save();
            ctx.beginPath();
            ctx.rect(zoneX, zoneY, zoneW, zoneH);
            ctx.clip();
            ctx.drawImage(printLayer, 0, 0);
            ctx.restore();
          }
        }
      }
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => { composite(); });

    return () => {
      cancelled = true;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [canvasWidth, designDataUrl, colorId, fallbackHex, view]);

  useEffect(() => {
    if (!ref) return;
    const handle: ShirtMockupHandle = {
      exportImage: () => canvasRef.current?.toDataURL('image/png') ?? null,
    };
    if (typeof ref === 'function') {
      ref(handle);
      return () => ref(null);
    }
    ref.current = handle;
    return () => { ref.current = null; };
  }, [ref]);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-square max-w-lg mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl"
    >
      <canvas ref={canvasRef} className="w-full h-full" />
      <DesignElementLayer
        elements={elements}
        selectedElementId={selectedElementId}
        onSelectElement={onSelectElement}
        onUpdateElement={onUpdateElement}
        onDeleteElement={onDeleteElement}
        originX={overlayOriginX}
        originY={overlayOriginY}
        scale={overlayScale}
        showContent={false}
      />
      {usingPlaceholder && (
        <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 bg-zinc-950/80 border border-zinc-800 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase text-yellow-400">
          <ImageOff className="w-3.5 h-3.5 shrink-0" />
          <span>Photo mockup coming soon — showing placeholder</span>
        </div>
      )}
    </div>
  );
};
