import { clamp01, mix, TAU } from '../math';
import { PALETTE } from '../palette';
import { Dot, Formation, FrameState, Random3 } from '../scene-types';
import { tabFade } from './tab-fade';

const ARMS = 3;
/** Phones have less room, so the remaining particles stay hidden. */
const PHONE_PARTICLES = 4200;

/** Homepage: a slowly turning galaxy with a clear oval in the middle, where the name sits. */
export class GalaxyEye implements Formation {
  private centreX = 0;
  private centreY = 0;
  /** Half the width and height of the clear oval. */
  private eyeWidth = 0;
  private eyeHeight = 0;
  /** How far the arms reach. */
  private outerWidth = 0;
  private outerHeight = 0;

  update({ viewport }: FrameState): void {
    const { width, height, small, textScale } = viewport;
    this.centreX = width / 2;
    this.centreY = small ? 336 : 288;
    this.eyeWidth = (small ? 158 : 222) * textScale;
    this.eyeHeight = (small ? 122 : 98) * textScale;
    this.outerWidth = width * (small ? 0.85 : 0.72);
    this.outerHeight = height * 0.7;
  }

  place(index: number, random: Random3, frame: FrameState, out: Dot): void {
    const { viewport, time } = frame;
    if (viewport.small && index >= PHONE_PARTICLES) {
      out.x = random[0] * viewport.width;
      out.y = random[1] * viewport.height - viewport.offsetY;
      out.colour = PALETTE.coral;
      out.size = 0;
      return;
    }

    // One particle in seven draws the bright rim, the others the arms.
    const isRim = index % 7 === 0;
    // 0 at the rim of the eye, 1 at the end of the arms.
    const distance = isRim ? random[0] * 0.12 : Math.pow(random[0], 0.9);
    const turn = isRim
      ? random[1]
      : (index % ARMS) / ARMS + (random[1] - 0.5) * (0.06 + random[2] * random[2] * 0.22);
    const angle = turn * TAU + distance * 6 - time * 0.16;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    const ripple = Math.sin(distance * 13 - time * 1.7) * 0.03 + Math.sin(cosine * 4 + time) * 0.02;

    out.x = this.centreX + cosine * mix(this.eyeWidth * 1.07, this.outerWidth, distance);
    out.y =
      this.centreY +
      sine * mix(this.eyeHeight * 1.12, this.outerHeight, distance) -
      ripple * viewport.height * clamp01(distance * 4);
    out.colour = colourAt(distance, index, random[2]);
    // Larger at the front (the lower half) and far out, which gives the disc some depth.
    const size = (1 + distance * 0.45 + sine * 0.25) * (1 + random[1] * 0.3);
    out.size = size * this.fadeNearName(out.x, out.y) * tabFade(out.x, out.y, viewport);
  }

  /** Dots shrink to nothing before they reach the name. */
  private fadeNearName(x: number, y: number): number {
    const distance = Math.hypot(
      (x - this.centreX) / this.eyeWidth,
      (y - this.centreY) / this.eyeHeight,
    );
    return clamp01((distance - 0.88) / 0.16);
  }
}

/** Warm near the eye, cool at the ends, with uneven borders and a few green and white stars. */
function colourAt(distance: number, index: number, random: number): string {
  if (distance < 0.07 + random * 0.1) return index % 8 ? PALETTE.coral : PALETTE.gold;
  if (distance < 0.2 + random * 0.1) return PALETTE.gold;
  if (index % 17 === 0) return PALETTE.green;
  if (index % 11 === 0) return PALETTE.white;
  return distance + random * 0.2 < 0.62 ? PALETTE.violet : PALETTE.blue;
}
