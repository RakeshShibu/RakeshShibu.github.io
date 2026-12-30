import { TAU } from './math';
import { PALETTE } from './palette';
import { Pointer } from './pointer';
import { Viewport } from './scene-types';

const STAR_COUNT = 170;
/** How far the nearest stars drift when the pointer crosses the whole screen, in scene units. */
const PARALLAX = 10;

const SHOOTING_STAR_EVERY = 6.5;
const SHOOTING_STAR_LASTS = 1.1;
const TAIL = { x: 90, y: -43 };

interface Star {
  /** Place on the screen, 0 to 1. */
  readonly x: number;
  readonly y: number;
  /** Near stars are bigger, brighter and drift more. 0 to 1. */
  readonly nearness: number;
  readonly twinkleOffset: number;
}

/** The night sky behind the particles. */
export class Starfield {
  private readonly stars: readonly Star[] = Array.from({ length: STAR_COUNT }, () => ({
    x: Math.random(),
    y: Math.random(),
    nearness: Math.random(),
    twinkleOffset: Math.random() * 40,
  }));

  paint(
    context: CanvasRenderingContext2D,
    viewport: Viewport,
    time: number,
    pointer: Pointer,
  ): void {
    const { width, height, offsetY } = viewport;
    const driftX = pointer.active ? (pointer.x / width - 0.5) * PARALLAX : 0;
    const driftY = pointer.active ? (pointer.y / height - 0.5) * PARALLAX : 0;

    context.fillStyle = PALETTE.white;
    for (const star of this.stars) {
      const twinkle = 0.6 + 0.4 * Math.sin(time * 1.6 + star.twinkleOffset);
      context.globalAlpha = (0.25 + star.nearness * 0.5) * twinkle;
      context.beginPath();
      context.arc(
        star.x * width - driftX * star.nearness,
        star.y * height - offsetY - driftY * star.nearness,
        0.5 + star.nearness * 0.9,
        0,
        TAU,
      );
      context.fill();
    }
    context.globalAlpha = 1;
  }

  /** Crosses the top of the sky every few seconds, on a slightly different path each time. */
  paintShootingStar(context: CanvasRenderingContext2D, viewport: Viewport, time: number): void {
    const progress = (time % SHOOTING_STAR_EVERY) / SHOOTING_STAR_LASTS;
    if (progress >= 1) return;

    const { width, height, offsetY } = viewport;
    const flight = Math.floor(time / SHOOTING_STAR_EVERY);
    const x = width * (0.95 - ((flight * 0.37) % 0.5) - progress * 0.42);
    const y = height * (0.06 + ((flight * 0.13) % 0.2) + progress * 0.2) - offsetY;

    const trail = context.createLinearGradient(x, y, x + TAIL.x, y + TAIL.y);
    trail.addColorStop(0, PALETTE.white);
    trail.addColorStop(1, 'transparent');
    context.globalAlpha = Math.sin(progress * Math.PI);
    context.strokeStyle = trail;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + TAIL.x, y + TAIL.y);
    context.stroke();
    context.globalAlpha = 1;
  }
}
