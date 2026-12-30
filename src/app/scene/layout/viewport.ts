import { Viewport } from '../scene-types';

/** Phones: 560 CSS pixels wide or less. */
const PHONE_MAX_WIDTH = 560;

/** The smallest stage, in scene units, that must fit on the screen. The height is that of the content box. */
const PHONE_STAGE = { width: 356, height: 660 };
const WIDE_STAGE = { width: 680, height: 560 };

/** Stage width at which the homepage name starts to grow, and how far it may grow. */
const TEXT_GROWTH_START = 760;
const MAX_TEXT_SCALE = 1.25;

/** Turns the size of the screen, in CSS pixels, into the stage every position is measured on. */
export function measureViewport(cssWidth: number, cssHeight: number): Viewport {
  const small = cssWidth <= PHONE_MAX_WIDTH;
  const stage = small ? PHONE_STAGE : WIDE_STAGE;
  const scale = Math.min(cssWidth / stage.width, cssHeight / stage.height);
  const width = cssWidth / scale;
  const height = cssHeight / scale;

  return {
    width,
    height,
    scale,
    offsetY: (height - stage.height) / 2,
    small,
    textScale: small ? 1 : Math.max(1, Math.min(MAX_TEXT_SCALE, width / TEXT_GROWTH_START)),
  };
}
