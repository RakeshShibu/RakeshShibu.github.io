import { measureViewport } from '../layout/viewport';
import { PALETTE } from '../palette';
import { Dot, FrameState, Random3 } from '../scene-types';
import { ContactPlanets } from './contact-planets';

const LABELS = [
  { width: 188, height: 57 },
  { width: 110, height: 57 },
  { width: 60, height: 57 },
  { width: 52, height: 57 },
];
const DESKTOP = measureViewport(1440, 800);
const PHONE = measureViewport(390, 780);

const frameWith = (changes: Partial<FrameState> = {}): FrameState => ({
  time: 20,
  delta: 1 / 60,
  age: 10,
  reducedMotion: false,
  viewport: DESKTOP,
  page: 'contact',
  projectPosition: 0,
  skillPosition: 0,
  flowTime: 0,
  projectIndex: 0,
  hoveredLink: -1,
  ...changes,
});

function createPlanets(): ContactPlanets {
  const planets = new ContactPlanets();
  planets.setLabels(LABELS);
  return planets;
}

function run(planets: ContactPlanets, frame: FrameState, frames: number): void {
  for (let i = 0; i < frames; i++) planets.update(frame);
}

const positions = (planets: ContactPlanets) =>
  LABELS.map((_, index) => ({ x: planets.position(index).x, y: planets.position(index).y }));

const spread = (index: number): Random3 => [
  (index * 0.754877) % 1,
  (index * 0.56984) % 1,
  (index * 0.438579) % 1,
];

function drawAll(planets: ContactPlanets, frame: FrameState): Dot[] {
  return Array.from({ length: 7200 }, (_, index) => {
    const dot: Dot = { x: 0, y: 0, colour: '', size: 0 };
    planets.place(index, spread(index), frame, dot);
    return dot;
  });
}

describe('ContactPlanets', () => {
  it('starts the links where the prototype does, each pair face to face', () => {
    const planets = createPlanets();
    planets.update(frameWith({ delta: 0 }));
    // Stage 1008 by 560: centre 504, 295; outer orbit 380 by 212; inner orbit 205 * 1.25 by 142.
    const [email, phone, linkedIn, gitHub] = positions(planets);
    expect(email.x).toBeCloseTo(504 + 380 * Math.cos(0.75));
    expect(email.y).toBeCloseTo(295 + 212 * Math.sin(0.75));
    expect(phone.x).toBeCloseTo(504 - 380 * Math.cos(0.75));
    expect(linkedIn.x).toBeCloseTo(504 - 256.25 * Math.sin(0.75));
    expect(linkedIn.y).toBeCloseTo(295 + 142 * Math.cos(0.75));
    expect(gitHub.y).toBeCloseTo(295 - 142 * Math.cos(0.75));
  });

  it('eases to a stop while a link is pointed at and moves on afterwards', () => {
    const planets = createPlanets();
    const hovering = frameWith({ hoveredLink: 2 });
    run(planets, frameWith(), 10);
    const before = positions(planets);
    planets.update(hovering);
    expect(positions(planets)).not.toEqual(before);

    run(planets, hovering, 240);
    const stopped = positions(planets);
    run(planets, hovering, 60);
    positions(planets).forEach(({ x, y }, i) => {
      expect(Math.hypot(x - stopped[i].x, y - stopped[i].y)).toBeLessThan(0.01);
    });

    run(planets, frameWith(), 60);
    expect(Math.abs(positions(planets)[0].x - stopped[0].x)).toBeGreaterThan(5);
  });

  it('turns only the trail of that link gold', () => {
    const planets = createPlanets();
    run(planets, frameWith(), 1);
    expect(drawAll(planets, frameWith()).some((dot) => dot.colour === PALETTE.green)).toBe(true);
    run(planets, frameWith({ hoveredLink: 1 }), 60);
    const colours = drawAll(planets, frameWith()).map((dot) => dot.colour);
    expect(colours).not.toContain(PALETTE.green);
    expect(colours).toContain(PALETTE.blue);
    expect(colours).toContain(PALETTE.violet);
  });

  it('keeps dots off the labels', () => {
    for (const viewport of [DESKTOP, PHONE]) {
      const planets = createPlanets();
      run(planets, frameWith({ viewport }), 30);
      const visible = drawAll(planets, frameWith({ viewport })).filter((dot) => dot.size > 0);
      positions(planets).forEach(({ x, y }, i) => {
        const { width, height } = LABELS[i];
        const onLabel = visible.filter(
          (dot) => Math.abs(dot.x - x) < width / 2 && dot.y > y + 18 && dot.y < y - 16 + height,
        );
        expect(onLabel).toEqual([]);
      });
    }
  });

  it('swings the links on a phone instead of circling, with every label on the screen', () => {
    const planets = createPlanets();
    const frame = frameWith({ viewport: PHONE });
    for (let i = 0; i < 1500; i++) {
      planets.update(frame);
      const [email, phone] = positions(planets);
      expect(email.y).toBeLessThan(150);
      expect(phone.y).toBeGreaterThan(540);
      positions(planets).forEach(({ x }, link) => {
        expect(x - LABELS[link].width / 2).toBeGreaterThan(0);
        expect(x + LABELS[link].width / 2).toBeLessThan(PHONE.width);
      });
    }
  });

  it('stands still with full trails when motion is reduced, and still marks a link', () => {
    const planets = createPlanets();
    const still = frameWith({ reducedMotion: true, age: 0 });
    planets.update(still);
    const before = positions(planets);
    run(planets, still, 60);
    expect(positions(planets)).toEqual(before);
    planets.update({ ...still, hoveredLink: 0 });
    // Dot 24 belongs to the trail of the email link.
    const dot: Dot = { x: 0, y: 0, colour: '', size: 0 };
    planets.place(24, [0.5, 0.5, 0.5], still, dot);
    expect(dot.colour).toBe(PALETTE.gold);
  });
});
