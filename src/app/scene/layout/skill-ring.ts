import { Viewport } from '../scene-types';

/** The calm oval in the middle of the skills page: logo, name and description sit inside it. */
export interface SkillRing {
  readonly centreX: number;
  readonly centreY: number;
  /** Height at which the current logo rests, above the text. */
  readonly logoY: number;
  readonly radiusX: number;
  readonly radiusY: number;
  /** Where the spiral arms end: past every corner of the screen. */
  readonly outerRadiusX: number;
  readonly outerRadiusY: number;
}

const OUTER_REACH = 1.46;

export function measureSkillRing({ width, height, offsetY, small }: Viewport): SkillRing {
  const centreY = small ? 340 : 297;
  const radiusX = small ? 150 : 196;
  const furthestEdge = Math.max(centreY + offsetY, height - offsetY - centreY);
  return {
    centreX: width / 2,
    centreY,
    logoY: centreY - (small ? 72 : 68),
    radiusX,
    radiusY: small ? 146 : 142,
    outerRadiusX: Math.max(radiusX + 60, (width / 2) * OUTER_REACH),
    outerRadiusY: furthestEdge * OUTER_REACH,
  };
}
