import { ColourGroups } from './colour-groups';
import { clamp01, mix, smooth, TAU } from './math';
import { PALETTE } from './palette';
import { Pointer } from './pointer';
import { Dot, Formation, FrameState, Page, Random3, Viewport } from './scene-types';

export const PARTICLE_COUNT = 7200;

/** Seconds a change of page takes. */
const MORPH_SECONDS = 1.2;
/** How far dots stray from the straight line while they change shape. */
const MORPH_SPREAD = 60;

const PUSH_RADIUS = 24;
/** Spring speeds: dots jump away from the pointer and drift back slowly. */
const PUSH_SPEED = 14;
const RETURN_SPEED = 4.5;

const SMALLEST_VISIBLE = 0.05;
/** Room outside the screen where a dot still counts as visible, so its halo does not pop. */
const EDGE = 12;

/** One dot in so many throws light on the glass. */
const LIGHT_EVERY = 4;

const HALO_SIZE = 5.5;
const HALO_ALPHA = 0.1;

/** Shapes that fill the screen are cheaper for the canvas in short paths. */
const DOTS_PER_PATH = 80;

const fillsTheScreen = (page: Page): boolean =>
  page === 'home' || page === 'skills' || page === 'contact';

/** Only some dots glow: all of them would be slow and would wash out the colours. */
function hasHalo(page: Page, dot: number, placeInGroup: number): boolean {
  if (page === 'contact') return dot % 7 === 0;
  if (fillsTheScreen(page)) return Math.floor(dot / 3) % 4 === 0;
  return placeInGroup % 4 === 0;
}

/** Moves the particles from shape to shape and paints them. */
export class ParticleEngine {
  private readonly randoms: readonly Random3[] = Array.from({ length: PARTICLE_COUNT }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
  ]);

  private readonly x = new Float32Array(PARTICLE_COUNT);
  private readonly y = new Float32Array(PARTICLE_COUNT);
  private readonly size = new Float32Array(PARTICLE_COUNT);
  private readonly colour = new Uint8Array(PARTICLE_COUNT);
  private readonly visible = new Uint8Array(PARTICLE_COUNT);

  /** How far the pointer has pushed each dot off its place. */
  private readonly pushX = new Float32Array(PARTICLE_COUNT);
  private readonly pushY = new Float32Array(PARTICLE_COUNT);

  /** Where every dot was when the current page was opened. */
  private readonly fromX = new Float32Array(PARTICLE_COUNT);
  private readonly fromY = new Float32Array(PARTICLE_COUNT);
  private readonly fromSize = new Float32Array(PARTICLE_COUNT);
  private readonly fromColour = new Uint8Array(PARTICLE_COUNT);

  private readonly groups = new ColourGroups(PARTICLE_COUNT);
  private readonly dot: Dot = { x: 0, y: 0, colour: PALETTE.coral, size: 0 };
  /** 0 when a page opens, 1 when its shape is complete. */
  private morph = 0;

  /** The very first shape: dots all over the screen. */
  scatter(viewport: Viewport): void {
    this.randoms.forEach(([across, down], index) => {
      this.x[index] = across * viewport.width;
      this.y[index] = down * viewport.height - viewport.offsetY;
      this.size[index] = 0.8;
    });
    this.startMorph();
  }

  /** From here on the dots travel from where they are now to the shape they are given. */
  startMorph(): void {
    this.fromX.set(this.x);
    this.fromY.set(this.y);
    this.fromSize.set(this.size);
    this.fromColour.set(this.colour);
    this.morph = 0;
  }

  move(formation: Formation, frame: FrameState, pointer: Pointer): void {
    this.morph = frame.reducedMotion ? 1 : Math.min(1, this.morph + frame.delta / MORPH_SECONDS);

    for (let index = 0; index < PARTICLE_COUNT; index++) {
      formation.place(index, this.randoms[index], frame, this.dot);
      this.colour[index] = this.groups.numberOf(this.dot.colour);
      if (this.morph < 1) this.blendWithPreviousShape(index);
      this.push(index, frame.delta, pointer);

      this.x[index] = this.dot.x + this.pushX[index];
      this.y[index] = this.dot.y + this.pushY[index];
      this.size[index] = this.dot.size;
      this.visible[index] = this.isVisible(frame) ? 1 : 0;
    }
  }

  paint(context: CanvasRenderingContext2D, page: Page): void {
    this.groups.sort(this.colour, this.visible);
    this.paintHalos(context, page);
    this.paintDots(context, fillsTheScreen(page) ? DOTS_PER_PATH : PARTICLE_COUNT);
  }

  /** Hands the dots that shine on the glass to `light`. */
  shine(light: (x: number, y: number, colour: string) => void): void {
    for (let dot = 0; dot < PARTICLE_COUNT; dot += LIGHT_EVERY) {
      if (this.visible[dot]) light(this.x[dot], this.y[dot], this.groups.colours[this.colour[dot]]);
    }
  }

  /** Dots leave at slightly different moments and spread out halfway. */
  private blendWithPreviousShape(index: number): void {
    const { dot } = this;
    const [randomX, randomY, delay] = this.randoms[index];
    const amount = smooth(clamp01(this.morph * 1.5 - delay * 0.5));
    const spread = Math.sin(amount * Math.PI) * MORPH_SPREAD;

    dot.x = mix(this.fromX[index], dot.x, amount) + (randomX - 0.5) * spread;
    dot.y = mix(this.fromY[index], dot.y, amount) + (randomY - 0.5) * spread;
    dot.size = mix(this.fromSize[index], dot.size, amount);
    if (amount < 0.5) this.colour[index] = this.fromColour[index];
  }

  private push(index: number, delta: number, pointer: Pointer): void {
    let targetX = 0;
    let targetY = 0;
    if (pointer.active) {
      const awayX = this.dot.x - pointer.x;
      const awayY = this.dot.y - pointer.y;
      if (Math.abs(awayX) < PUSH_RADIUS && Math.abs(awayY) < PUSH_RADIUS) {
        const distance = Math.hypot(awayX, awayY) || 0.01;
        if (distance < PUSH_RADIUS) {
          const strength =
            ((PUSH_RADIUS - distance) * (0.9 + this.randoms[index][2] * 0.3)) / distance;
          targetX = awayX * strength;
          targetY = awayY * strength;
        }
      }
    }

    const speed = targetX || targetY ? PUSH_SPEED : RETURN_SPEED;
    const amount = Math.min(1, delta * speed);
    this.pushX[index] += (targetX - this.pushX[index]) * amount;
    this.pushY[index] += (targetY - this.pushY[index]) * amount;
  }

  private isVisible({ page, viewport }: FrameState): boolean {
    if (this.dot.size <= SMALLEST_VISIBLE) return false;
    if (!fillsTheScreen(page)) return true;
    const { x, y } = this.dot;
    const top = -viewport.offsetY;
    return (
      x > -EDGE && x < viewport.width + EDGE && y > top - EDGE && y < top + viewport.height + EDGE
    );
  }

  private paintHalos(context: CanvasRenderingContext2D, page: Page): void {
    const { colours, order, starts } = this.groups;
    context.globalCompositeOperation = 'lighter';
    context.globalAlpha = HALO_ALPHA;
    for (let colour = 0; colour < colours.length; colour++) {
      if (starts[colour] === starts[colour + 1]) continue;
      context.fillStyle = colours[colour];
      context.beginPath();
      for (let place = starts[colour]; place < starts[colour + 1]; place++) {
        const dot = order[place];
        if (hasHalo(page, dot, place - starts[colour])) this.addCircle(context, dot, HALO_SIZE);
      }
      context.fill();
    }
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1;
  }

  private paintDots(context: CanvasRenderingContext2D, dotsPerPath: number): void {
    const { colours, order, starts } = this.groups;
    for (let colour = 0; colour < colours.length; colour++) {
      const end = starts[colour + 1];
      if (starts[colour] === end) continue;
      context.fillStyle = colours[colour];
      for (let first = starts[colour]; first < end; first += dotsPerPath) {
        const last = Math.min(end, first + dotsPerPath);
        context.beginPath();
        for (let place = first; place < last; place++) this.addCircle(context, order[place], 1);
        context.fill();
      }
    }
  }

  private addCircle(context: CanvasRenderingContext2D, dot: number, scale: number): void {
    const radius = this.size[dot] * scale;
    context.moveTo(this.x[dot] + radius, this.y[dot]);
    context.arc(this.x[dot], this.y[dot], radius, 0, TAU);
  }
}
