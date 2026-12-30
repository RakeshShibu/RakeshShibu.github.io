import { Viewport } from '../scene-types';

/** Sizes of the contact page's sun and of the two orbits, all round the same centre. */
export interface ContactOrbits {
  readonly centreX: number;
  readonly centreY: number;
  readonly sunRadiusX: number;
  readonly sunRadiusY: number;
  /** Orbit of the email and the phone number. */
  readonly outer: OrbitSize;
  /** Orbit of LinkedIn and GitHub. */
  readonly inner: OrbitSize;
}

export interface OrbitSize {
  readonly radiusX: number;
  readonly radiusY: number;
}

export function measureContactOrbits({ width, small, textScale }: Viewport): ContactOrbits {
  const centreX = width / 2;
  if (small) {
    return {
      centreX,
      centreY: 345,
      sunRadiusX: 126,
      sunRadiusY: 70,
      outer: { radiusX: 164, radiusY: 220 },
      inner: { radiusX: 148, radiusY: 158 },
    };
  }
  return {
    centreX,
    centreY: 295,
    sunRadiusX: 156 * textScale,
    sunRadiusY: 72 * Math.min(textScale, 1.15),
    // The subtracted part keeps the labels inside the screen.
    outer: { radiusX: Math.min(width / 2 - 106, 380), radiusY: 212 },
    inner: { radiusX: Math.min(width / 2 - 135, 205 * textScale), radiusY: 142 },
  };
}
