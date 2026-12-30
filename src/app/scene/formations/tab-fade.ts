import { clamp01 } from '../math';
import { Viewport } from '../scene-types';

const SMALLEST = 0.55;

/** The tabs sit in a flat oval, measured in scene units from the top of the screen. */
const TABS_CENTRE_Y = 26;
const TABS_HALF_HEIGHT = 26;

/** Size factor for a dot at `x`, `y`: smaller behind the tabs, so their text stays easy to read. */
export function tabFade(x: number, y: number, viewport: Viewport): number {
  const halfWidth = viewport.small ? 178 : 310;
  const distance = Math.hypot(
    (x - viewport.width / 2) / halfWidth,
    (y + viewport.offsetY - TABS_CENTRE_Y) / TABS_HALF_HEIGHT,
  );
  return SMALLEST + (1 - SMALLEST) * clamp01((distance - 0.9) / 0.3);
}
