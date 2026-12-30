import { PALETTE } from './palette';

/**
 * Sorts dots by colour, so the canvas changes its fill once per colour instead of once per dot.
 * Every list is reused, nothing is allocated while the scene is running.
 */
export class ColourGroups {
  /** Colours seen so far, in painting order. The theme comes first, skill colours join when they appear. */
  readonly colours: string[] = [];
  /** Dot numbers, sorted by colour. Group `c` runs from `starts[c]` up to `starts[c + 1]`. */
  readonly order: Uint16Array;
  readonly starts: number[] = [0];

  private readonly numbers = new Map<string, number>();
  private readonly next: number[] = [];

  constructor(dotCount: number) {
    this.order = new Uint16Array(dotCount);
    Object.values(PALETTE).forEach((colour) => this.numberOf(colour));
  }

  numberOf(colour: string): number {
    let number = this.numbers.get(colour);
    if (number === undefined) {
      number = this.colours.length;
      this.numbers.set(colour, number);
      this.colours.push(colour);
      this.starts.push(0);
      this.next.push(0);
    }
    return number;
  }

  /** Dots with `visible[dot] === 0` are left out. Within a colour, dots keep their order. */
  sort(colourOfDot: Uint8Array, visible: Uint8Array): void {
    const { order, starts, next } = this;
    next.fill(0);
    for (let dot = 0; dot < visible.length; dot++) {
      if (visible[dot]) next[colourOfDot[dot]]++;
    }

    let start = 0;
    for (let colour = 0; colour < next.length; colour++) {
      starts[colour] = start;
      start += next[colour];
      next[colour] = starts[colour];
    }
    starts[next.length] = start;

    for (let dot = 0; dot < visible.length; dot++) {
      if (visible[dot]) order[next[colourOfDot[dot]]++] = dot;
    }
  }
}
