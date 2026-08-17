// Real photographed shirt mockups — a separate photo per color per view (front/back), each
// sourced independently, so framing/background/scale differ photo to photo. `crop` (fraction of
// the full image) isolates just the garment from its background/props. `zone` (fraction of that
// cropped region) is where the print sits on that specific photo. Both were calibrated by eye
// against the actual images and verified with real screenshots.

export interface MockupRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MockupViewCalibration {
  src: string;
  crop: MockupRect;
  zone: MockupRect;
}

export interface MockupPhotoCalibration {
  front: MockupViewCalibration;
  back: MockupViewCalibration;
}

// Vite asset imports — resolves/fingerprints like the rest of the catalog imagery in mockData.ts.
const BLACK_FRONT = new URL('../../store/black3D.jpg', import.meta.url).href;
const NAVY_FRONT = new URL('../../store/blue3D.jpg', import.meta.url).href;
const GREEN_FRONT = new URL('../../store/green3D.jpg', import.meta.url).href;
const ORANGE_FRONT = new URL('../../store/orange3D.jpg', import.meta.url).href;
const PURPLE_FRONT = new URL('../../store/purple3D.jpg', import.meta.url).href;
const RED_FRONT = new URL('../../store/red3D.jpg', import.meta.url).href;
const WHITE_FRONT = new URL('../../store/white3D.jpg', import.meta.url).href;
const YELLOW_FRONT = new URL('../../store/yellow3D.jpg', import.meta.url).href;
const PINK_FRONT = new URL('../../store/pink3D.jpg', import.meta.url).href;
const GREY_FRONT = new URL('../../store/ash3D.jpg', import.meta.url).href;

const BLACK_BACK = new URL('../../store/blackback3D.png', import.meta.url).href;
const NAVY_BACK = new URL('../../store/blueback3D.png', import.meta.url).href;
const GREEN_BACK = new URL('../../store/greenback3D.png', import.meta.url).href;
const ORANGE_BACK = new URL('../../store/orangeback3D.png', import.meta.url).href;
const PURPLE_BACK = new URL('../../store/purpleback3D.png', import.meta.url).href;
const RED_BACK = new URL('../../store/redback3D.png', import.meta.url).href;
const WHITE_BACK = new URL('../../store/whiteback3D.png', import.meta.url).href;
const YELLOW_BACK = new URL('../../store/yellowback3D.png', import.meta.url).href;
const PINK_BACK = new URL('../../store/pinkback3D.png', import.meta.url).href;
const GREY_BACK = new URL('../../store/ashback3D.png', import.meta.url).href;

// Keyed by ColorOption.id (see data/mockData.ts COLORS).
export const MOCKUP_PHOTOS: Record<string, MockupPhotoCalibration> = {
  black: {
    front: { src: BLACK_FRONT, crop: { x: 0.03, y: 0.04, w: 0.44, h: 0.96 }, zone: { x: 0.30, y: 0.26, w: 0.40, h: 0.30 } },
    back: { src: BLACK_BACK, crop: { x: 0.08, y: 0.0, w: 0.78, h: 0.95 }, zone: { x: 0.28, y: 0.24, w: 0.44, h: 0.32 } },
  },
  navy: {
    front: { src: NAVY_FRONT, crop: { x: 0.0, y: 0.05, w: 0.48, h: 0.90 }, zone: { x: 0.28, y: 0.22, w: 0.44, h: 0.34 } },
    back: { src: NAVY_BACK, crop: { x: 0.03, y: 0.02, w: 0.85, h: 0.95 }, zone: { x: 0.26, y: 0.22, w: 0.46, h: 0.34 } },
  },
  green: {
    front: { src: GREEN_FRONT, crop: { x: 0.03, y: 0.15, w: 0.44, h: 0.75 }, zone: { x: 0.30, y: 0.30, w: 0.38, h: 0.28 } },
    back: { src: GREEN_BACK, crop: { x: 0.10, y: 0.02, w: 0.78, h: 0.90 }, zone: { x: 0.28, y: 0.26, w: 0.42, h: 0.30 } },
  },
  orange: {
    front: { src: ORANGE_FRONT, crop: { x: 0.02, y: 0.12, w: 0.46, h: 0.80 }, zone: { x: 0.28, y: 0.30, w: 0.42, h: 0.30 } },
    back: { src: ORANGE_BACK, crop: { x: 0.05, y: 0.03, w: 0.90, h: 0.90 }, zone: { x: 0.28, y: 0.22, w: 0.44, h: 0.34 } },
  },
  purple: {
    front: { src: PURPLE_FRONT, crop: { x: 0.0, y: 0.0, w: 0.48, h: 1.0 }, zone: { x: 0.26, y: 0.20, w: 0.46, h: 0.38 } },
    back: { src: PURPLE_BACK, crop: { x: 0.02, y: 0.02, w: 0.96, h: 0.96 }, zone: { x: 0.26, y: 0.20, w: 0.46, h: 0.36 } },
  },
  red: {
    front: { src: RED_FRONT, crop: { x: 0.0, y: 0.0, w: 0.48, h: 1.0 }, zone: { x: 0.26, y: 0.18, w: 0.46, h: 0.36 } },
    back: { src: RED_BACK, crop: { x: 0.05, y: 0.05, w: 0.90, h: 0.90 }, zone: { x: 0.26, y: 0.20, w: 0.46, h: 0.36 } },
  },
  white: {
    front: { src: WHITE_FRONT, crop: { x: 0.02, y: 0.08, w: 0.46, h: 0.85 }, zone: { x: 0.28, y: 0.24, w: 0.42, h: 0.32 } },
    back: { src: WHITE_BACK, crop: { x: 0.08, y: 0.05, w: 0.84, h: 0.85 }, zone: { x: 0.28, y: 0.24, w: 0.42, h: 0.32 } },
  },
  yellow: {
    front: { src: YELLOW_FRONT, crop: { x: 0.0, y: 0.0, w: 0.48, h: 1.0 }, zone: { x: 0.26, y: 0.20, w: 0.46, h: 0.38 } },
    back: { src: YELLOW_BACK, crop: { x: 0.03, y: 0.03, w: 0.94, h: 0.94 }, zone: { x: 0.26, y: 0.20, w: 0.46, h: 0.36 } },
  },
  pink: {
    front: { src: PINK_FRONT, crop: { x: 0.02, y: 0.0, w: 0.46, h: 1.0 }, zone: { x: 0.26, y: 0.18, w: 0.46, h: 0.36 } },
    back: { src: PINK_BACK, crop: { x: 0.02, y: 0.02, w: 0.96, h: 0.96 }, zone: { x: 0.26, y: 0.20, w: 0.46, h: 0.36 } },
  },
  grey: {
    front: { src: GREY_FRONT, crop: { x: 0.02, y: 0.05, w: 0.46, h: 0.88 }, zone: { x: 0.28, y: 0.22, w: 0.42, h: 0.32 } },
    back: { src: GREY_BACK, crop: { x: 0.05, y: 0.05, w: 0.90, h: 0.85 }, zone: { x: 0.28, y: 0.22, w: 0.42, h: 0.32 } },
  },
};
