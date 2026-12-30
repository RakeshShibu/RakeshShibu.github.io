import { ColourGroups } from './colour-groups';
import { PALETTE } from './palette';

describe('ColourGroups', () => {
  const dotsOf = (groups: ColourGroups, colour: number): number[] =>
    Array.from(groups.order.slice(groups.starts[colour], groups.starts[colour + 1]));

  it('starts with the theme colours in order', () => {
    expect(new ColourGroups(1).colours).toEqual(Object.values(PALETTE));
  });

  it('gives a colour the same number every time', () => {
    const groups = new ColourGroups(1);
    const number = groups.numberOf('#123456');
    expect(number).toBe(6);
    expect(groups.numberOf('#123456')).toBe(number);
    expect(groups.colours).toHaveLength(7);
  });

  it('groups visible dots by colour and keeps their order', () => {
    const groups = new ColourGroups(6);
    const extra = groups.numberOf('#123456');
    const colours = Uint8Array.from([extra, 0, extra, 0, 3, extra]);
    const visible = Uint8Array.from([1, 1, 0, 1, 1, 1]);

    groups.sort(colours, visible);
    expect(dotsOf(groups, 0)).toEqual([1, 3]);
    expect(dotsOf(groups, 1)).toEqual([]);
    expect(dotsOf(groups, 3)).toEqual([4]);
    expect(dotsOf(groups, extra)).toEqual([0, 5]);

    groups.sort(colours, visible.fill(0));
    expect(groups.starts.at(-1)).toBe(0);
  });
});
