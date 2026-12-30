import { ContactOrbits, measureContactOrbits, OrbitSize } from '../layout/contact-orbits';
import { clamp01, TAU } from '../math';
import { PALETTE } from '../palette';
import { Dot, Formation, FrameState, Random3 } from '../scene-types';
import { tabFade } from './tab-fade';

interface LabelSize {
  readonly width: number;
  readonly height: number;
}

/** One contact link on its orbit. Changed in place every frame. */
interface Planet {
  readonly trailColour: string;
  angle: number;
  orbit: OrbitSize;
  x: number;
  y: number;
  /** 0 to 1: how far the trail has turned gold because the link is being pointed at. */
  highlight: number;
  /** The label below the icon, where no dots are drawn. */
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const DOT_COUNT = { small: 3600, large: 5400 } as const;
/** The 32 unit icon is the first thing in a link, so its middle is 16 units below the link's top. */
const ICON_HALF = 16;
const LABEL_TOP = 18;
const NO_LABEL: LabelSize = { width: 0, height: 0 };

/** Contact page: a sun behind the heading and four links that circle it, each pulling a trail of dots. */
export class ContactPlanets implements Formation {
  private orbits!: ContactOrbits;
  private labels: readonly LabelSize[] = [];
  private orbitAngle = 0.75;
  /** 1 while the orbits turn, eases to 0 while a link is pointed at. */
  private orbitSpeed = 1;
  /** 0 to 1: the trails grow to full length in the first two seconds. */
  private trailGrowth = 0;
  private readonly planets: readonly Planet[] = [
    createPlanet(PALETTE.coral),
    createPlanet(PALETTE.green),
    createPlanet(PALETTE.blue),
    createPlanet(PALETTE.violet),
  ];

  /** Full size of each contact link (icon and label together), in scene units and link order. */
  setLabels(sizes: readonly LabelSize[]): void {
    this.labels = sizes;
  }

  /**
   * Anchor of link `index` for the current frame, in scene units from the top left of the content box.
   * `x` is the horizontal centre of the whole link. `y` is the middle of its 32 unit icon, not of the
   * link: put the link's top left corner at (x - width / 2, y - 16).
   */
  position(index: number): { x: number; y: number } {
    return this.planets[index];
  }

  update(frame: FrameState): void {
    const { delta, reducedMotion, hoveredLink } = frame;
    this.orbits = measureContactOrbits(frame.viewport);
    this.trailGrowth = reducedMotion ? 1 : clamp01(frame.age / 2);
    const targetSpeed = hoveredLink < 0 ? 1 : 0;
    this.orbitSpeed += (targetSpeed - this.orbitSpeed) * Math.min(1, delta * 5);
    if (!reducedMotion) this.orbitAngle += delta * this.orbitSpeed * 0.13;

    const highlightStep = reducedMotion ? 1 : Math.min(1, delta * 7);
    this.planets.forEach((planet, index) => {
      const target = hoveredLink === index ? 1 : 0;
      planet.highlight += (target - planet.highlight) * highlightStep;
      this.movePlanet(planet, index, frame.viewport.small);
    });
  }

  place(index: number, random: Random3, frame: FrameState, out: Dot): void {
    const { viewport } = frame;
    if (index >= (viewport.small ? DOT_COUNT.small : DOT_COUNT.large)) {
      // Spare dots wait unseen all over the screen, ready for the next page.
      out.x = random[0] * viewport.width;
      out.y = random[1] * viewport.height - viewport.offsetY;
      out.colour = PALETTE.coral;
      out.size = 0;
      return;
    }
    if (index % 5 < 2) this.placeInSun(random, frame, out);
    else this.placeInTrail(this.planets[index % 4], random, frame.time, out);

    for (const planet of this.planets) {
      const aside = Math.max(planet.left - out.x, 0, out.x - planet.right);
      const above = Math.max(planet.top - out.y, 0, out.y - planet.bottom);
      out.size *= clamp01((Math.hypot(aside, above) - 4) / 8);
    }
    out.size *= tabFade(out.x, out.y, viewport);
  }

  private movePlanet(planet: Planet, index: number, small: boolean): void {
    const { centreX, centreY, inner, outer } = this.orbits;
    // Email and phone share the outer orbit, LinkedIn and GitHub the inner one, each pair face to face.
    const onInnerOrbit = index > 1;
    const oppositeSide = (index % 2) * Math.PI;
    planet.orbit = onInnerOrbit ? inner : outer;
    planet.angle = this.pairAngle(onInnerOrbit, small) + oppositeSide;
    planet.x = centreX + planet.orbit.radiusX * Math.cos(planet.angle);
    planet.y = centreY + planet.orbit.radiusY * Math.sin(planet.angle);

    const label = this.labels[index] ?? NO_LABEL;
    planet.left = planet.x - label.width / 2;
    planet.right = planet.x + label.width / 2;
    planet.top = planet.y + LABEL_TOP;
    planet.bottom = planet.y - ICON_HALF + label.height;
  }

  private pairAngle(onInnerOrbit: boolean, small: boolean): number {
    // A phone is too narrow for full circles: links swing a little above and below the sun instead.
    if (small) return (onInnerOrbit ? -2.2 : -1.57) + Math.sin(this.orbitAngle * 3) * 0.22;
    return this.orbitAngle + (onInnerOrbit ? Math.PI / 2 : 0);
  }

  private placeInSun(random: Random3, { time, viewport }: FrameState, out: Dot): void {
    const { centreX, centreY, sunRadiusX, sunRadiusY } = this.orbits;
    const angle = random[0] * TAU;
    const height = Math.pow(random[1], 1.8);
    // Nine flames that slowly wander round the rim and breathe.
    const flame =
      Math.pow(Math.sin(angle * 9 + time * 0.12), 4) * (0.75 + 0.25 * Math.sin(time + angle * 4));
    const reach = viewport.small ? 0.08 + 0.14 * flame : 0.16 + 0.4 * flame;
    const distance = 1 + height * reach;
    out.x = centreX + Math.cos(angle) * sunRadiusX * distance;
    out.y = centreY + Math.sin(angle) * sunRadiusY * distance;
    out.colour = height < 0.3 ? PALETTE.gold : PALETTE.coral;
    out.size = 1.6 - height * 0.9;
  }

  private placeInTrail(planet: Planet, random: Random3, time: number, out: Dot): void {
    const { centreX, centreY } = this.orbits;
    const { highlight, orbit } = planet;
    // 0 at the link, 1 at the end of its trail.
    const along = Math.pow(random[0], 1.6);
    const angle = planet.angle - 0.16 - along * 2.98 * this.trailGrowth;
    const spread = (random[1] - 0.5) * (3 + 9 * (1 - along) * random[2]);
    // Pulses of light run along the trail of the link being pointed at.
    const glow = highlight * Math.pow(0.5 + 0.5 * Math.sin(along * 22 + time * 6), 3);
    out.x = centreX + Math.cos(angle) * (orbit.radiusX + spread);
    out.y = centreY + Math.sin(angle) * (orbit.radiusY + spread);
    out.colour = highlight > 0.4 ? PALETTE.gold : planet.trailColour;
    out.size = 0.5 + (1 - along) * (0.6 + random[2] * 0.6) + highlight * 0.4 + glow;
  }
}

function createPlanet(trailColour: string): Planet {
  return {
    trailColour,
    angle: 0,
    orbit: { radiusX: 0, radiusY: 0 },
    x: 0,
    y: 0,
    highlight: 0,
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  };
}
