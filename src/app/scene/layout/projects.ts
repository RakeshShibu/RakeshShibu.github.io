import { clamp01 } from '../math';
import { FrameState, Placement, Viewport } from '../scene-types';

const ENTRANCE_SECONDS = 1.2;
/** A card further away than this waits here, already faded out. */
const FARTHEST_CARD = 1.9;

export type WheelPose = Pick<Placement, 'x' | 'y' | 'scale' | 'rotation'>;

/** A place on the project wheel. `distance` is counted in cards: 0 is the middle, negative is to the left. */
export function placeOnWheel(distance: number, viewport: Viewport, out: WheelPose): void {
  const { width, small } = viewport;
  const angle = distance * 0.85;
  const radius = Math.min(width * (small ? 0.52 : 0.42), 400);
  out.x = width / 2 + Math.sin(angle) * radius;
  out.y = 178 + (1 - Math.cos(angle)) * 46;
  out.scale = (small ? 0.86 : 1) * (0.45 + 0.55 * Math.cos(angle));
  out.rotation = distance * 0.09;
}

/** The centre of project card `index`. Card size is 230 by 170 units. Opacity 0 means the card must not be clickable. */
export function placeProjectCard(index: number, frame: FrameState, out: Placement): void {
  const distance = index - frame.projectPosition;
  const nearDistance = Math.max(-FARTHEST_CARD, Math.min(FARTHEST_CARD, distance));
  placeOnWheel(nearDistance, frame.viewport, out);

  const visibleRange = frame.viewport.small ? 1.8 : 2.2;
  const wheelOpacity = frame.page === 'projects' ? clamp01(visibleRange - Math.abs(distance)) : 0;
  const isHidden = wheelOpacity <= 0.03;
  out.opacity = isHidden ? 0 : wheelOpacity * entranceOpacity(frame);
  out.zIndex = Math.abs(distance) < 0.5 ? 1 : 0;
}

/** Cards wait for the first particles to arrive before they fade in. */
function entranceOpacity(frame: FrameState): number {
  const progress = frame.reducedMotion ? 1 : Math.min(1, frame.age / ENTRANCE_SECONDS);
  return clamp01(progress * 2 - 0.6);
}

/** 0 to 1: how much of the card's name shows (hidden on the middle card, which shows the picture). */
export function projectCardNameOpacity(index: number, frame: FrameState): number {
  return clamp01(Math.abs(index - frame.projectPosition) * 2.4 - 0.9);
}

/** 0 to 1: opacity of the project text while the wheel moves between two projects. */
export function projectTextOpacity(frame: FrameState): number {
  const distance = Math.abs(frame.projectPosition - Math.round(frame.projectPosition));
  return clamp01((0.5 - distance) * 3.4);
}
