import { PALETTE } from '../palette';
import { Dot, FrameState, Random3 } from '../scene-types';
import { GalaxyEye } from './galaxy-eye';

const FRAME: FrameState = {
  time: 0,
  delta: 0,
  age: 2,
  reducedMotion: false,
  viewport: { width: 1000, height: 560, scale: 1, offsetY: 0, small: false, textScale: 1 },
  page: 'home',
  projectPosition: 0,
  skillPosition: 0,
  flowTime: 0,
  projectIndex: 0,
  hoveredLink: -1,
};
const PHONE: FrameState = {
  ...FRAME,
  viewport: { width: 356, height: 660, scale: 1, offsetY: 0, small: true, textScale: 1 },
};

function place(index: number, random: Random3, frame = FRAME): Dot {
  const galaxy = new GalaxyEye();
  const dot: Dot = { x: 0, y: 0, colour: '', size: -1 };
  galaxy.update(frame);
  galaxy.place(index, random, frame, dot);
  return dot;
}

describe('GalaxyEye', () => {
  it('starts the rim just outside the clear oval', () => {
    // Distance 0 and angle 0: x = 500 + 222 * 1.07, y = 288 and no ripple.
    const dot = place(0, [0, 0, 0]);
    expect(dot.x).toBeCloseTo(737.54);
    expect(dot.y).toBeCloseTo(288);
    expect(dot.size).toBeCloseTo(1);
    expect(dot.colour).toBe(PALETTE.gold);
  });

  it('never shows a dot over the name', () => {
    for (let index = 0; index < 2000; index++) {
      const random: Random3 = [(index * 0.618) % 1, (index * 0.414) % 1, (index * 0.732) % 1];
      const { x, y, size } = place(index, random);
      if (Math.hypot((x - 500) / 222, (y - 288) / 98) < 0.88) expect(size).toBe(0);
    }
  });

  it('turns warm to cool from the eye outwards', () => {
    expect(place(1, [0.01, 0.5, 0]).colour).toBe(PALETTE.coral);
    expect(place(1, [0.1, 0.5, 0]).colour).toBe(PALETTE.gold);
    expect(place(1, [0.4, 0.5, 0]).colour).toBe(PALETTE.violet);
    expect(place(1, [0.9, 0.5, 0]).colour).toBe(PALETTE.blue);
    expect(place(17, [0.9, 0.5, 0]).colour).toBe(PALETTE.green);
    expect(place(11, [0.9, 0.5, 0]).colour).toBe(PALETTE.white);
  });

  it('uses fewer particles on phones', () => {
    expect(place(4200, [0.9, 0.5, 0], PHONE).size).toBe(0);
    expect(place(4200, [0.9, 0.5, 0]).size).toBeGreaterThan(0);
  });
});
