import { describe, expect, it, vi } from 'vitest';
import { GlassLight, LightSource } from './glass-light';

const PANEL = { x: 100, y: 100, width: 200, height: 100, radius: 16 };

function fakeContext() {
  const alphas: number[] = [];
  const context = {
    globalAlpha: 1,
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    fillRect: vi.fn(),
    roundRect: vi.fn(),
    clip: vi.fn(),
    // Every dot is drawn as a wide and a small light, inside the glass and again on its edge.
    drawImage: () => alphas.push(context.globalAlpha),
  };
  return { alphas, context: context as unknown as CanvasRenderingContext2D };
}

function lightWithSprites(): GlassLight {
  HTMLCanvasElement.prototype.getContext = (() => ({
    createRadialGradient: () => ({ addColorStop: () => undefined }),
    arc: () => undefined,
    fill: () => undefined,
    fillRect: () => undefined,
  })) as unknown as HTMLCanvasElement['getContext'];
  return new GlassLight();
}

const dots =
  (...places: [number, number][]): LightSource =>
  (light) =>
    places.forEach(([x, y]) => light(x, y, '#fff'));

describe('GlassLight', () => {
  it('is lit only by dots near the glass', () => {
    const { alphas, context } = fakeContext();
    const light = lightWithSprites();
    light.setPanels([PANEL]);
    light.paint(context, 1, dots([150, 150], [80, 150], [10, 150], [150, 400]));
    expect(alphas).toHaveLength(2 * 4);
  });

  it('gives many dots less light each', () => {
    const { alphas, context } = fakeContext();
    const light = lightWithSprites();
    light.setPanels([PANEL]);
    light.paint(
      context,
      1,
      dots(...Array.from({ length: 500 }, (): [number, number] => [150, 150])),
    );
    expect(alphas[0]).toBeCloseTo(0.05 * (90 / 500));
  });

  it('starts dark for new glass and leaves the other glass lit', () => {
    const { alphas, context } = fakeContext();
    const light = lightWithSprites();
    light.setPanels([PANEL]);
    light.paint(context, 1, dots([150, 150]));
    light.setPanels([PANEL, PANEL]);
    light.paint(context, 0.035, dots([150, 150]));
    expect(alphas[4]).toBeCloseTo(0.05);
    expect(alphas[8]).toBeCloseTo(0.005);
  });

  it('paints nothing without glass', () => {
    const { alphas, context } = fakeContext();
    lightWithSprites().paint(context, 1, dots([150, 150]));
    expect(alphas).toHaveLength(0);
  });
});
