import { measureViewport } from '../layout/viewport';
import { tabFade } from './tab-fade';

describe('tabFade', () => {
  const viewport = measureViewport(680, 1000);
  const tabsY = 26 - viewport.offsetY;

  it('makes dots behind the tabs smaller', () => {
    expect(tabFade(340, tabsY, viewport)).toBeCloseTo(0.55);
  });

  it('leaves dots below the tabs alone', () => {
    expect(tabFade(340, tabsY + 40, viewport)).toBe(1);
  });

  it('changes size gradually at the edge', () => {
    const edge = tabFade(340, tabsY + 26 * 1.05, viewport);
    expect(edge).toBeCloseTo(0.775);
  });
});
