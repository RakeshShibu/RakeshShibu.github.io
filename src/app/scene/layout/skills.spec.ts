import { FrameState, Placement } from '../scene-types';
import {
  flowAmount,
  flowStepAt,
  placeSkillLogo,
  skillTextOpacity,
  waitingLogoGaps,
} from './skills';
import { flowPulseAt } from './skill-flow';
import { measureViewport } from './viewport';

/** At this size one scene unit is one CSS pixel, so the stage is 1000 by 560 units. */
const frameWith = (changes: Partial<FrameState>): FrameState => ({
  time: 0,
  delta: 0,
  age: 10,
  reducedMotion: false,
  viewport: measureViewport(1000, 560),
  page: 'skills',
  projectPosition: 0,
  skillPosition: 0,
  flowTime: 0,
  projectIndex: 0,
  hoveredLink: -1,
  ...changes,
});

const place = (index: number, changes: Partial<FrameState> = {}): Placement => {
  const out: Placement = { x: 0, y: 0, scale: 0, rotation: 9, opacity: 0, zIndex: 0 };
  placeSkillLogo(index, frameWith(changes), out);
  return out;
};

describe('skill logos', () => {
  it('rests the current logo above the text', () => {
    expect(place(4, { skillPosition: 4 })).toEqual({
      x: 500,
      y: 229,
      scale: 0.7,
      rotation: 0,
      opacity: 1,
      zIndex: 24,
    });
  });

  it('lines the next two logos up on the ring and hides the rest', () => {
    const next = place(1);
    expect(next.x).toBeCloseTo(696.84, 1);
    expect(next.y).toBeCloseTo(374.75, 1);
    expect(next.scale).toBeCloseTo(0.3407, 3);
    expect(next.opacity).toBe(1);
    expect(next.zIndex).toBe(23);
    expect(place(2).opacity).toBe(1);
    expect(place(3).opacity).toBe(0);
  });

  it('keeps waiting logos inside a phone screen', () => {
    const viewport = measureViewport(390, 780);
    for (const position of [0, 0.3, 0.6, 0.9]) {
      for (const index of [1, 2, 3]) {
        const { x } = place(index, { viewport, skillPosition: position });
        expect(x).toBeGreaterThanOrEqual(26);
        expect(x).toBeLessThanOrEqual(viewport.width - 26);
      }
    }
  });

  it('lets a logo that had its turn grow, fly out and fade', () => {
    const passed = place(0, { skillPosition: 0.5 });
    expect(passed.scale).toBeCloseTo(1.14);
    expect(passed.opacity).toBeCloseTo(0.25);
    expect(passed.x).toBeCloseTo(300.27, 1);
    expect(passed.y).toBeCloseTo(171.65, 1);
    expect(place(0, { skillPosition: 1 }).opacity).toBe(0);
  });

  it('shows logos in the second half of the page change, at once with reduced motion', () => {
    expect(place(0, { age: 0.3 }).opacity).toBe(0);
    expect(place(0, { age: 0.6 }).opacity).toBeCloseTo(0.5);
    expect(place(0, { age: 0, reducedMotion: true }).opacity).toBe(1);
    expect(place(0, { page: 'home' }).opacity).toBe(0);
  });
});

describe('request flow', () => {
  it('starts after the last skill and is complete at the last stop', () => {
    expect(flowAmount(frameWith({ skillPosition: 18.15 }))).toBe(0);
    expect(flowAmount(frameWith({ skillPosition: 18.55 }))).toBeCloseTo(0.5);
    expect(flowAmount(frameWith({ skillPosition: 19 }))).toBe(1);
  });

  it('gives every part of the loop its caption', () => {
    const times = [0, 0.21, 0.22, 0.4, 0.5, 0.63, 0.64, 0.85, 0.86, 0.99];
    expect(times.map(flowStepAt)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it('carries the request from screen to database and back', () => {
    const times = [0, 0.11, 0.3, 0.42, 0.6, 0.75, 0.9];
    const places = [0.18, 0.34, 0.5, 0.66, 0.82, 0.5, 0.18];
    times.forEach((time, i) => expect(flowPulseAt(time)).toBeCloseTo(places[i]));
  });

  it('spreads three logos over the screen and enlarges the one that holds the request', () => {
    const atDatabase = { skillPosition: 19, flowTime: 0.6 };
    const logos = [0, 8, 11].map((index) => place(index, atDatabase));
    expect(logos.map(({ x }) => x)).toEqual([180, 500, 820]);
    expect(logos.map(({ y }) => y)).toEqual([184, 184, 184]);
    expect(logos[0].scale).toBeCloseTo(0.48);
    expect(logos[2].scale).toBeCloseTo(0.552);
    expect(logos.every(({ opacity }) => opacity === 1)).toBe(true);
    expect(place(18, atDatabase).opacity).toBe(0);
  });
});

describe('skill text', () => {
  const opacityAt = (skillPosition: number) => skillTextOpacity(frameWith({ skillPosition }));

  it('hides between two skills and while the flow forms', () => {
    expect(opacityAt(3)).toBe(1);
    expect(opacityAt(3.4)).toBeCloseTo(0.34);
    expect(opacityAt(3.5)).toBe(0);
    expect(opacityAt(18.1)).toBe(1);
    expect(opacityAt(18.55)).toBe(0);
    expect(opacityAt(19)).toBe(1);
  });

  it('is left alone on other pages, where the whole section fades', () => {
    expect(skillTextOpacity(frameWith({ page: 'contact', skillPosition: 3.5 }))).toBe(1);
  });
});

describe('gaps for waiting logos', () => {
  it('follow the waiting logos and their size', () => {
    const gaps = waitingLogoGaps(frameWith({}));
    const logo = place(1);
    expect(gaps).toHaveLength(2);
    expect(gaps[0].x).toBe(logo.x);
    expect(gaps[0].y).toBe(logo.y);
    expect(gaps[0].radius).toBeCloseTo(25.55, 1);
  });

  it('disappear when the request flow forms', () => {
    expect(waitingLogoGaps(frameWith({ skillPosition: 18.5 }))).toEqual([]);
  });
});
