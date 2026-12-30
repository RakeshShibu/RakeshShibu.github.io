import { TestBed } from '@angular/core/testing';
import { PortfolioStore } from '../state/portfolio-store';
import { FrameState } from './scene-types';
import { SceneService } from './scene.service';

/** Stand-ins for the browser parts jsdom does not have. */
function fakeBrowser() {
  const waiting = new Map<number, FrameRequestCallback>();
  const browser = {
    waiting,
    reducedMotion: false,
    observing: false,
    now: 0,
    resize: () => {},
    runFrame(seconds: number): void {
      browser.now += seconds * 1000;
      const callbacks = [...waiting.values()];
      waiting.clear();
      callbacks.forEach((callback) => callback(browser.now));
    },
  };
  let lastRequest = 0;

  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    waiting.set(++lastRequest, callback);
    return lastRequest;
  });
  vi.stubGlobal('cancelAnimationFrame', (request: number) => waiting.delete(request));
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return browser.reducedMotion;
    },
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        browser.resize = callback;
      }
      observe(): void {
        browser.observing = true;
      }
      disconnect(): void {
        browser.observing = false;
      }
    },
  );
  vi.spyOn(performance, 'now').mockImplementation(() => browser.now);
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  });
  return browser;
}

function fakeCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const context = new Proxy(
    { createLinearGradient: () => ({ addColorStop: () => {} }) } as Record<string, unknown>,
    { get: (target, name) => target[String(name)] ?? (() => {}) },
  );
  canvas.getContext = (() => context) as unknown as HTMLCanvasElement['getContext'];
  return canvas;
}

function fakeHost(width: number, height: number): HTMLElement {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  return host;
}

describe('SceneService', () => {
  let browser: ReturnType<typeof fakeBrowser>;
  let scene: SceneService;
  let store: PortfolioStore;
  let frames: FrameState[];
  let detach: () => void;

  const attach = (host: HTMLElement): void => {
    detach = scene.attach(fakeCanvas(), host);
  };

  beforeEach(() => {
    browser = fakeBrowser();
    scene = TestBed.inject(SceneService);
    store = TestBed.inject(PortfolioStore);
    frames = [];
    scene.onFrame((frame) => frames.push({ ...frame }));
  });

  afterEach(() => {
    detach();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('has no viewport until the canvas is attached, and none after it is removed', () => {
    expect(scene.viewport()).toBeNull();
    attach(fakeHost(1440, 800));
    expect(scene.viewport()?.width).toBeCloseTo(1008);

    detach();
    expect(scene.viewport()).toBeNull();
    expect(browser.waiting.size).toBe(0);
    expect(browser.observing).toBe(false);
  });

  it('measures again when the host changes size and ignores a hidden host', () => {
    const host = fakeHost(1440, 800);
    attach(host);
    Object.defineProperty(host, 'clientWidth', { configurable: true, value: 390 });
    browser.resize();
    expect(scene.viewport()?.small).toBe(true);
    Object.defineProperty(host, 'clientWidth', { configurable: true, value: 0 });
    browser.resize();
    expect(scene.viewport()?.small).toBe(true);
  });

  it('counts time, never more than 0.05 seconds a frame', () => {
    attach(fakeHost(1440, 800));
    browser.runFrame(0.02);
    browser.runFrame(3);
    expect(frames.map((frame) => frame.delta)).toEqual([0.02, 0.05]);
    expect(frames[1].time).toBeCloseTo(0.07);
    expect(frames[1].age).toBeCloseTo(0.07);
  });

  it('starts the age again when a page is opened, also when it is the same one', () => {
    attach(fakeHost(1440, 800));
    browser.runFrame(0.05);
    browser.runFrame(0.05);
    store.openTab('contact');
    browser.runFrame(0.02);
    browser.runFrame(0.02);
    store.openTab('contact');
    browser.runFrame(0.02);
    expect(frames.slice(2).map((frame) => frame.page)).toEqual(['contact', 'contact', 'contact']);
    expect(frames.slice(2).map((frame) => frame.age)).toEqual([0.02, 0.04, 0.02]);
  });

  it('shows a finished, still page with reduced motion', () => {
    browser.reducedMotion = true;
    attach(fakeHost(1440, 800));
    browser.runFrame(0.05);
    expect(frames[0].time).toBe(0);
    expect(frames[0].age).toBeGreaterThan(2);
  });

  it('pauses while the browser tab is hidden', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    attach(fakeHost(1440, 800));
    expect(browser.waiting.size).toBe(0);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(browser.waiting.size).toBe(1);
  });

  it('stops calling a callback that was removed', () => {
    const callback = vi.fn();
    const remove = scene.onFrame(callback);
    attach(fakeHost(1440, 800));
    browser.runFrame(0.02);
    remove();
    browser.runFrame(0.02);
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
