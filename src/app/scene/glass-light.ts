import { TAU } from './math';

/** A see-through panel above the canvas, in scene units, counted from the top left of the content box. */
export interface Glass {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radius: number;
}

/** Calls `light` for every dot that can shine. */
export type LightSource = (light: (x: number, y: number, colour: string) => void) => void;

/** How far the light of one dot reaches, in scene units. */
const REACH = 32;
/** Each dot is a wide faint light with a small brighter one in it, like a dot seen through frost. */
const LIGHTS = [
  { reach: REACH, brightness: 0.05 },
  { reach: 8, brightness: 0.3 },
];
/** From this many dots on they share the light, so a dense picture does not hide the text. */
const FULL_LIGHT = 90;
/** The edge of the glass catches this much more light. */
const EDGE = { width: 1.5, boost: 4 };
/** New glass lights up while it opens. In seconds. */
const FADE_IN = 0.35;
const SPRITE_SIZE = 64;

/**
 * The dots behind the glass become soft light. It is painted here and not left to a CSS blur, so
 * it glows more than a blur would and looks the same where a browser cannot blur.
 */
export class GlassLight {
  private panels: readonly Glass[] = [];
  private readonly strengths: number[] = [];
  private readonly sprites = new Map<string, HTMLCanvasElement>();

  /** Panels keep their place in the list; one that is added starts dark. */
  setPanels(panels: readonly Glass[]): void {
    this.panels = panels;
    this.strengths.length = Math.min(this.strengths.length, panels.length);
  }

  paint(context: CanvasRenderingContext2D, delta: number, source: LightSource): void {
    this.panels.forEach((panel, index) => {
      const strength = Math.min(1, (this.strengths[index] ?? 0) + delta / FADE_IN);
      this.strengths[index] = strength;
      this.paintPanel(context, panel, strength, source);
    });
  }

  private paintPanel(
    context: CanvasRenderingContext2D,
    { x, y, width, height, radius }: Glass,
    strength: number,
    source: LightSource,
  ): void {
    const lights: { x: number; y: number; colour: string }[] = [];
    source((dotX, dotY, colour) => {
      const near =
        dotX > x - REACH &&
        dotX < x + width + REACH &&
        dotY > y - REACH &&
        dotY < y + height + REACH;
      if (near) lights.push({ x: dotX, y: dotY, colour });
    });
    const share = strength * Math.min(1, FULL_LIGHT / lights.length);
    const shine = (boost: number): void => {
      context.globalCompositeOperation = 'lighter';
      for (const { reach, brightness } of LIGHTS) {
        context.globalAlpha = Math.min(1, share * brightness * boost);
        for (const light of lights) {
          const sprite = this.sprite(light.colour);
          context.drawImage(sprite, light.x - reach, light.y - reach, reach * 2, reach * 2);
        }
      }
    };

    context.save();
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.clip();
    // Takes the sharp dots away before their light is painted.
    context.globalCompositeOperation = 'destination-out';
    context.globalAlpha = strength;
    context.fillStyle = '#000';
    context.fillRect(x, y, width, height);
    shine(1);

    const inset = EDGE.width;
    context.beginPath();
    context.rect(x, y, width, height);
    context.roundRect(
      x + inset,
      y + inset,
      width - inset * 2,
      height - inset * 2,
      Math.max(0, radius - inset),
    );
    context.clip('evenodd');
    shine(EDGE.boost);
    context.restore();
  }

  /** A soft round light, drawn once per colour. */
  private sprite(colour: string): HTMLCanvasElement {
    let sprite = this.sprites.get(colour);
    if (!sprite) {
      sprite = document.createElement('canvas');
      sprite.width = sprite.height = SPRITE_SIZE;
      const middle = SPRITE_SIZE / 2;
      const context = sprite.getContext('2d')!;
      // The shape first, then the colour: works for every way a colour can be written.
      const fade = context.createRadialGradient(middle, middle, 0, middle, middle, middle);
      fade.addColorStop(0, '#000');
      fade.addColorStop(1, 'transparent');
      context.fillStyle = fade;
      context.arc(middle, middle, middle, 0, TAU);
      context.fill();
      context.globalCompositeOperation = 'source-in';
      context.fillStyle = colour;
      context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
      this.sprites.set(colour, sprite);
    }
    return sprite;
  }
}
