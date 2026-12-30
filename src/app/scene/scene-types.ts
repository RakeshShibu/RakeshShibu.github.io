/** The scene is plain TypeScript: it knows nothing about Angular. */
export type Page = 'home' | 'experience' | 'projects' | 'skills' | 'contact' | 'details';

/** All positions are in scene units. The stage is scaled so its content box is 560 (or 660 on phones) units high. */
export interface Viewport {
  readonly width: number;
  readonly height: number;
  /** CSS pixels per scene unit. */
  readonly scale: number;
  /** Units between the top of the screen and the top of the content box. */
  readonly offsetY: number;
  /** True on phones (560 CSS pixels wide or less). */
  readonly small: boolean;
  /** Extra size for the homepage name and the contact heading, 1 to 1.25. */
  readonly textScale: number;
}

/** Everything a formation or a page needs to draw one frame. */
export interface FrameState {
  readonly time: number;
  readonly delta: number;
  /** Seconds since the current page was opened. */
  readonly age: number;
  readonly reducedMotion: boolean;
  readonly viewport: Viewport;
  readonly page: Page;
  /** Eased position on the project wheel, 0 to 14. */
  readonly projectPosition: number;
  /** Eased position in the skills list. 0 to 18 are skills, 19 is the request flow. */
  readonly skillPosition: number;
  /** Loops 0 to 1 every 9 seconds while the request flow is showing, else 0. */
  readonly flowTime: number;
  /** Project shown on the details page. */
  readonly projectIndex: number;
  /** Contact link being pointed at, or -1. */
  readonly hoveredLink: number;
}

export interface Dot {
  x: number;
  y: number;
  colour: string;
  size: number;
}

export type Random3 = readonly [number, number, number];

/** A shape made of particles. */
export interface Formation {
  /** Called once per frame before any dot. */
  update?(frame: FrameState): void;
  /** Writes the place, colour and size of particle `index` into `out` (reused, never allocate per dot). */
  place(index: number, random: Random3, frame: FrameState, out: Dot): void;
}

/** Where a DOM element that moves with the scene should sit. */
export interface Placement {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
  zIndex: number;
}
