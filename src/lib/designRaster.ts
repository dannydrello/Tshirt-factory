import { DesignElement } from '../types';

// Matches ShirtCanvas.tsx's SVG viewBox / reference coordinate space, since DesignElement
// x/y are percentages of the container and width/height are px sized against this reference.
const REFERENCE_SIZE = 400;

const loadRasterImage = (src: string): Promise<HTMLImageElement> => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error(`Could not load design image: ${src}`));
  img.src = src;
});

/**
 * Draws a view's design elements onto an offscreen canvas, preserving each element's own
 * position/rotation/opacity exactly as shown in the flat editor, and returns a transparent
 * PNG data URL. Elements whose artwork fails to load are skipped rather than failing the whole
 * composite. Returns null if there are no visible elements to draw.
 */
export async function rasterizeDesignElements(elements: DesignElement[], outputSize = REFERENCE_SIZE): Promise<string | null> {
  const visible = elements.filter((el) => !el.isHidden).sort((a, b) => a.zIndex - b.zIndex);
  if (visible.length === 0) return null;

  const canvas = document.createElement('canvas');
  canvas.width = outputSize;
  canvas.height = outputSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const scale = outputSize / REFERENCE_SIZE;

  for (const el of visible) {
    const w = el.width * scale;
    const h = el.height * scale;
    const centerX = (el.x / 100) * outputSize + w / 2;
    const centerY = (el.y / 100) * outputSize + h / 2;

    ctx.save();
    ctx.globalAlpha = el.opacity;
    ctx.translate(centerX, centerY);
    ctx.rotate((el.rotation * Math.PI) / 180);

    if (el.type === 'text') {
      const fontSize = (el.fontSize || 20) * scale;
      const weight = el.fontWeight === 'bold' ? 'bold ' : '';
      const style = el.fontStyle === 'italic' ? 'italic ' : '';
      ctx.font = `${style}${weight}${fontSize}px ${el.fontFamily || 'sans-serif'}`;
      ctx.fillStyle = el.color || '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(el.content, 0, 0);
      if (el.textDecoration === 'underline') {
        const textWidth = ctx.measureText(el.content).width;
        ctx.strokeStyle = el.color || '#FFFFFF';
        ctx.lineWidth = Math.max(1, fontSize * 0.06);
        ctx.beginPath();
        ctx.moveTo(-textWidth / 2, fontSize * 0.35);
        ctx.lineTo(textWidth / 2, fontSize * 0.35);
        ctx.stroke();
      }
    } else {
      try {
        const img = await loadRasterImage(el.content);
        const imgAspect = img.width / img.height;
        const boxAspect = w / h;
        let drawW = w;
        let drawH = h;
        if (imgAspect > boxAspect) {
          drawH = w / imgAspect;
        } else {
          drawW = h * imgAspect;
        }
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      } catch (error) {
        console.error(error);
      }
    }

    ctx.restore();
  }

  return canvas.toDataURL('image/png');
}
