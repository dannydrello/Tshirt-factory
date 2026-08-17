// Real photographed shirt mockups, one image per color with front+back shown side by side.
// Each photo was sourced independently, so framing/background/scale differ photo to photo —
// `crop` (fraction of the full image) isolates just the front or back garment, and `zone`
// (fraction of that cropped region) is where the print sits on that specific photo. Both were
// calibrated by eye against the actual images and verified with real screenshots.

export interface MockupRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MockupViewCalibration {
  crop: MockupRect;
  zone: MockupRect;
}

export interface MockupPhotoCalibration {
  src: string;
  front: MockupViewCalibration;
  back: MockupViewCalibration;
}

// Vite asset imports — resolves/fingerprints like the rest of the catalog imagery in mockData.ts.
const BLACK = new URL('../../store/black3D.jpg', import.meta.url).href;
const NAVY = new URL('../../store/blue3D.jpg', import.meta.url).href;
const GREEN = new URL('../../store/green3D.jpg', import.meta.url).href;
const ORANGE = new URL('../../store/orange3D.jpg', import.meta.url).href;
const PURPLE = new URL('../../store/purple3D.jpg', import.meta.url).href;
const RED = new URL('../../store/red3D.jpg', import.meta.url).href;
const WHITE = new URL('../../store/white3D.jpg', import.meta.url).href;
const YELLOW = new URL('../../store/yellow3D.jpg', import.meta.url).href;
const PINK = new URL('../../store/pink3D.jpg', import.meta.url).href;
const GREY = new URL('../../store/ash3D.jpg', import.meta.url).href;

// Keyed by ColorOption.id (see data/mockData.ts COLORS).
export const MOCKUP_PHOTOS: Record<string, MockupPhotoCalibration> = {
  black: {
    src: BLACK,
    front: { crop: { x: 0.03, y: 0.04, w: 0.44, h: 0.96 }, zone: { x: 0.30, y: 0.26, w: 0.40, h: 0.30 } },
    back: { crop: { x: 0.53, y: 0.04, w: 0.44, h: 0.96 }, zone: { x: 0.30, y: 0.26, w: 0.40, h: 0.30 } },
  },
  navy: {
    src: NAVY,
    front: { crop: { x: 0.0, y: 0.05, w: 0.48, h: 0.90 }, zone: { x: 0.28, y: 0.22, w: 0.44, h: 0.34 } },
    back: { crop: { x: 0.50, y: 0.05, w: 0.48, h: 0.90 }, zone: { x: 0.28, y: 0.22, w: 0.44, h: 0.34 } },
  },
  green: {
    src: GREEN,
    front: { crop: { x: 0.03, y: 0.15, w: 0.44, h: 0.75 }, zone: { x: 0.30, y: 0.30, w: 0.38, h: 0.28 } },
    back: { crop: { x: 0.50, y: 0.15, w: 0.44, h: 0.75 }, zone: { x: 0.30, y: 0.30, w: 0.38, h: 0.28 } },
  },
  orange: {
    src: ORANGE,
    front: { crop: { x: 0.02, y: 0.12, w: 0.46, h: 0.80 }, zone: { x: 0.28, y: 0.30, w: 0.42, h: 0.30 } },
    back: { crop: { x: 0.52, y: 0.12, w: 0.46, h: 0.80 }, zone: { x: 0.28, y: 0.30, w: 0.42, h: 0.30 } },
  },
  purple: {
    src: PURPLE,
    front: { crop: { x: 0.0, y: 0.0, w: 0.48, h: 1.0 }, zone: { x: 0.26, y: 0.20, w: 0.46, h: 0.38 } },
    back: { crop: { x: 0.50, y: 0.0, w: 0.48, h: 1.0 }, zone: { x: 0.26, y: 0.20, w: 0.46, h: 0.38 } },
  },
  red: {
    src: RED,
    front: { crop: { x: 0.0, y: 0.0, w: 0.48, h: 1.0 }, zone: { x: 0.26, y: 0.18, w: 0.46, h: 0.36 } },
    back: { crop: { x: 0.50, y: 0.0, w: 0.48, h: 1.0 }, zone: { x: 0.26, y: 0.18, w: 0.46, h: 0.36 } },
  },
  white: {
    src: WHITE,
    front: { crop: { x: 0.02, y: 0.08, w: 0.46, h: 0.85 }, zone: { x: 0.28, y: 0.24, w: 0.42, h: 0.32 } },
    back: { crop: { x: 0.52, y: 0.08, w: 0.46, h: 0.85 }, zone: { x: 0.28, y: 0.24, w: 0.42, h: 0.32 } },
  },
  yellow: {
    src: YELLOW,
    front: { crop: { x: 0.0, y: 0.0, w: 0.48, h: 1.0 }, zone: { x: 0.26, y: 0.20, w: 0.46, h: 0.38 } },
    back: { crop: { x: 0.50, y: 0.0, w: 0.48, h: 1.0 }, zone: { x: 0.26, y: 0.20, w: 0.46, h: 0.38 } },
  },
  pink: {
    src: PINK,
    front: { crop: { x: 0.02, y: 0.0, w: 0.46, h: 1.0 }, zone: { x: 0.26, y: 0.18, w: 0.46, h: 0.36 } },
    back: { crop: { x: 0.52, y: 0.0, w: 0.46, h: 1.0 }, zone: { x: 0.26, y: 0.18, w: 0.46, h: 0.36 } },
  },
  grey: {
    src: GREY,
    front: { crop: { x: 0.02, y: 0.05, w: 0.46, h: 0.88 }, zone: { x: 0.28, y: 0.22, w: 0.42, h: 0.32 } },
    back: { crop: { x: 0.52, y: 0.05, w: 0.46, h: 0.88 }, zone: { x: 0.28, y: 0.22, w: 0.42, h: 0.32 } },
  },
};
