import { PALETTE } from '../palette';
import { Dot, Random3 } from '../scene-types';
import { PicturePoints } from './picture-points';

/** Where a picture sits on the stage: its centre, width and turn in radians. */
export interface PicturePose {
  x: number;
  y: number;
  width: number;
  rotation: number;
}

/** Particles the picture does not need wait unseen near its centre, ready for the next move. */
export function placePictureDot(
  picture: PicturePoints,
  pose: PicturePose,
  index: number,
  random: Random3,
  out: Dot,
): void {
  if (index >= picture.points.length) {
    out.x = pose.x + (random[0] - 0.5) * pose.width;
    out.y = pose.y + (random[1] - 0.5) * pose.width * 0.6;
    out.colour = PALETTE.coral;
    out.size = 0;
    return;
  }
  const point = picture.points[index];
  const cosine = Math.cos(pose.rotation);
  const sine = Math.sin(pose.rotation);
  out.x = pose.x + (point.x * cosine - point.y * sine) * pose.width;
  out.y = pose.y + (point.x * sine + point.y * cosine) * pose.width;
  out.colour = point.colour;
  // Neighbouring dots just touch.
  out.size = pose.width * picture.spacing * 0.5;
}
