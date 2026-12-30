import { SKILLS } from '../../data/skills';
import { waitingLogoGaps } from '../layout/skills';
import { measureViewport } from '../layout/viewport';
import { PALETTE } from '../palette';
import { Dot, FrameState, Random3 } from '../scene-types';
import { SkillSpiral } from './skill-spiral';

const frameAt = (skillPosition: number, flowTime = 0): FrameState => ({
  time: 20,
  delta: 0,
  age: 10,
  reducedMotion: false,
  viewport: measureViewport(1440, 800),
  page: 'skills',
  projectPosition: 0,
  skillPosition,
  flowTime,
  projectIndex: 0,
  hoveredLink: -1,
});

/** The same evenly spread values in every run, so a failure can be repeated. */
const spread = (index: number): Random3 => [
  (index * 0.754877) % 1,
  (index * 0.56984) % 1,
  (index * 0.438579) % 1,
];

function drawAll(frame: FrameState): Dot[] {
  const spiral = new SkillSpiral();
  spiral.update(frame);
  return Array.from({ length: 7200 }, (_, index) => {
    const dot: Dot = { x: 0, y: 0, colour: '', size: 0 };
    spiral.place(index, spread(index), frame, dot);
    return dot;
  });
}

describe('SkillSpiral', () => {
  it('wears the colours of the current skill', () => {
    const colours = new Set(drawAll(frameAt(8)).map((dot) => dot.colour));
    expect(colours).toEqual(new Set([SKILLS[8].colour, SKILLS[8].accent, '#ffffff']));
  });

  it('changes colour from the middle outwards between two skills', () => {
    const { width } = frameAt(3).viewport;
    const dots = drawAll(frameAt(3.5)).filter((dot) => dot.size > 0.05);
    const averageReach = (colour: string): number => {
      const own = dots.filter((dot) => dot.colour === colour);
      return (
        own.reduce((sum, { x, y }) => sum + Math.hypot(x - width / 2, y - 297), 0) / own.length
      );
    };
    expect(averageReach(SKILLS[4].colour)).toBeLessThan(averageReach(SKILLS[3].colour));
  });

  it('keeps the text and the waiting logos clear', () => {
    const frame = frameAt(8);
    const gaps = waitingLogoGaps(frame);
    for (const { x, y, size } of drawAll(frame)) {
      if (size === 0) continue;
      expect(Math.hypot((x - frame.viewport.width / 2) / 196, (y - 297) / 142)).toBeGreaterThan(
        0.99,
      );
      for (const gap of gaps) expect(Math.hypot(x - gap.x, y - gap.y)).toBeGreaterThan(gap.radius);
    }
  });

  it('sends the request above and the answer below the middle line', () => {
    const pulseHeight = (flowTime: number): number => {
      const pulse = drawAll(frameAt(19, flowTime)).filter((dot) => dot.colour === PALETTE.gold);
      expect(pulse).toHaveLength(840);
      return pulse.reduce((sum, dot) => sum + dot.y, 0) / pulse.length;
    };
    expect(pulseHeight(0.11)).toBeCloseTo(167, 0);
    expect(pulseHeight(0.75)).toBeCloseTo(201, 0);
  });

  it('leaves the logos, labels and captions of the flow free of dots', () => {
    const { width } = frameAt(19).viewport;
    for (const { x, y, size } of drawAll(frameAt(19)).slice(4200)) {
      if (size > 0) expect(Math.abs(x - width / 2) < 250 && Math.abs(y - 310) < 120).toBe(false);
    }
  });
});
