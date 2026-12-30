import { ParticleEngine, PARTICLE_COUNT } from './engine';
import { measureViewport } from './layout/viewport';
import { PALETTE } from './palette';
import { Pointer } from './pointer';
import { Formation, FrameState, Page } from './scene-types';

const viewport = measureViewport(1440, 800);

function frameFor(page: Page, changes: Partial<FrameState> = {}): FrameState {
  return {
    time: 0,
    delta: 0.05,
    age: 0,
    reducedMotion: false,
    viewport,
    page,
    projectPosition: 0,
    skillPosition: 0,
    flowTime: 0,
    projectIndex: 0,
    hoveredLink: -1,
    ...changes,
  };
}

/** Every dot in one spot. */
function pointAt(x: number, y: number, size = 1): Formation {
  return {
    place: (_index, _random, _frame, out) => {
      out.x = x;
      out.y = y;
      out.size = size;
      out.colour = PALETTE.green;
    },
  };
}

/** Records the circles instead of drawing them. */
function recordingCanvas() {
  const circles: { x: number; y: number; radius: number; colour: string; alpha: number }[] = [];
  const context = {
    fillStyle: '',
    globalAlpha: 1,
    globalCompositeOperation: '',
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    fill: vi.fn(),
    arc(x: number, y: number, radius: number) {
      circles.push({ x, y, radius, colour: this.fillStyle, alpha: this.globalAlpha });
    },
  };
  return { circles, context: context as unknown as CanvasRenderingContext2D };
}

function paintedDots(engine: ParticleEngine, page: Page) {
  const { circles, context } = recordingCanvas();
  engine.paint(context, page);
  return {
    dots: circles.filter((circle) => circle.alpha === 1),
    halos: circles.filter((circle) => circle.alpha < 1),
  };
}

describe('ParticleEngine', () => {
  const pointer = new Pointer(() => viewport);

  beforeEach(() => {
    pointer.active = false;
  });

  it('travels to a new shape and arrives after 1.2 seconds', () => {
    const engine = new ParticleEngine();
    engine.scatter(viewport);
    const shape = pointAt(500, 200);

    engine.move(shape, frameFor('home'), pointer);
    const halfway = paintedDots(engine, 'home').dots;
    expect(halfway.some((dot) => Math.abs(dot.x - 500) > 100)).toBe(true);
    expect(halfway[0].colour).toBe(PALETTE.coral);

    for (let step = 0; step < 24; step++) engine.move(shape, frameFor('home'), pointer);
    const { dots } = paintedDots(engine, 'home');
    expect(dots).toHaveLength(PARTICLE_COUNT);
    expect(dots.every((dot) => dot.x === 500 && dot.y === 200)).toBe(true);
    expect(dots[0].colour).toBe(PALETTE.green);
  });

  it('is in place at once with reduced motion', () => {
    const engine = new ParticleEngine();
    engine.scatter(viewport);
    engine.move(pointAt(500, 200), frameFor('home', { reducedMotion: true }), pointer);
    expect(paintedDots(engine, 'home').dots.every((dot) => dot.x === 500)).toBe(true);
  });

  it('pushes dots away from the pointer and lets them come back', () => {
    const engine = new ParticleEngine();
    const still = frameFor('home', { reducedMotion: true });
    Object.assign(pointer, { active: true, x: 490, y: 200 });
    for (let step = 0; step < 40; step++) engine.move(pointAt(500, 200), still, pointer);
    const pushed = paintedDots(engine, 'home').dots[0].x - 500;
    expect(pushed).toBeGreaterThan(12);
    expect(pushed).toBeLessThan(17);

    pointer.active = false;
    for (let step = 0; step < 80; step++) engine.move(pointAt(500, 200), still, pointer);
    expect(paintedDots(engine, 'home').dots[0].x).toBeCloseTo(500, 1);
  });

  it('skips tiny dots everywhere and dots off the screen on pages that fill it', () => {
    const engine = new ParticleEngine();
    const still = (page: Page) => frameFor(page, { reducedMotion: true });
    engine.move(pointAt(500, 200, 0.05), still('projects'), pointer);
    expect(paintedDots(engine, 'projects').dots).toHaveLength(0);
    engine.move(pointAt(-13, 200), still('home'), pointer);
    expect(paintedDots(engine, 'home').dots).toHaveLength(0);
  });

  it.each([
    ['contact', Math.ceil(PARTICLE_COUNT / 7)],
    ['home', PARTICLE_COUNT / 4],
    ['projects', PARTICLE_COUNT / 4],
  ] as const)('gives some dots a halo on the %s page', (page, count) => {
    const engine = new ParticleEngine();
    engine.move(pointAt(500, 200), frameFor(page, { reducedMotion: true }), pointer);
    const { halos } = paintedDots(engine, page);
    expect(halos).toHaveLength(count);
    expect(halos[0].radius).toBeCloseTo(5.5);
  });
});
