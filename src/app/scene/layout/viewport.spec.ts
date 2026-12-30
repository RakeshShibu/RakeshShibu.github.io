import { measureViewport } from './viewport';

describe('measureViewport', () => {
  it('fits the 560 unit content box to the height of a wide screen', () => {
    const viewport = measureViewport(1440, 800);
    expect(viewport.small).toBe(false);
    expect(viewport.scale).toBeCloseTo(800 / 560);
    expect(viewport.width).toBeCloseTo(1008);
    expect(viewport.height).toBeCloseTo(560);
    expect(viewport.offsetY).toBeCloseTo(0);
    expect(viewport.textScale).toBe(1.25);
  });

  it('keeps 680 units of width on a tall window and centres the content box', () => {
    const viewport = measureViewport(680, 1000);
    expect(viewport.scale).toBe(1);
    expect(viewport.offsetY).toBe(220);
    expect(viewport.textScale).toBe(1);
  });

  it('uses the phone stage up to 560 CSS pixels', () => {
    const viewport = measureViewport(390, 780);
    expect(viewport.small).toBe(true);
    expect(viewport.scale).toBeCloseTo(390 / 356);
    expect(viewport.offsetY).toBeCloseTo((780 / (390 / 356) - 660) / 2);
    expect(viewport.textScale).toBe(1);
    expect(measureViewport(560, 900).small).toBe(true);
    expect(measureViewport(561, 900).small).toBe(false);
  });
});
