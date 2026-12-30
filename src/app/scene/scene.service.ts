import { inject, Injectable, signal } from '@angular/core';
import { PortfolioStore } from '../state/portfolio-store';
import { ParticleEngine } from './engine';
import { ContactPlanets } from './formations/contact-planets';
import { GalaxyEye } from './formations/galaxy-eye';
import { Office } from './formations/office';
import { ProjectDetails } from './formations/project-details';
import { ProjectWheel } from './formations/project-wheel';
import { SkillSpiral } from './formations/skill-spiral';
import { Glass, GlassLight } from './glass-light';
import { measureViewport } from './layout/viewport';
import { Pointer } from './pointer';
import { Formation, FrameState, Page, Viewport } from './scene-types';
import { Starfield } from './starfield';

/** A slow frame moves the scene by at most this much, so nothing jumps. In seconds. */
const LONGEST_STEP = 0.05;

/** With reduced motion every page opens finished: this age is past all opening effects. */
const SETTLED_AGE = 9;

const MAX_PIXEL_RATIO = 2;
/** Canvas pixels per scene unit: sharp enough on any screen, and still fast on very large ones. */
const MAX_RESOLUTION = 3;

type MutableFrame = { -readonly [Key in keyof FrameState]: FrameState[Key] };
type FrameCallback = (frame: FrameState) => void;

/**
 * Runs the particle scene behind the pages. The app has no zone.js, so the frame loop never
 * triggers change detection by itself; only the signals it writes do.
 */
@Injectable({ providedIn: 'root' })
export class SceneService {
  private readonly store = inject(PortfolioStore);
  private readonly currentViewport = signal<Viewport | null>(null);
  private readonly callbacks = new Set<FrameCallback>();
  private readonly contact = new ContactPlanets();
  private readonly glassLight = new GlassLight();
  private lastOpenedAt = 0;

  /** Null while prerendering and until the canvas is attached. */
  readonly viewport = this.currentViewport.asReadonly();

  /** Starts the scene on this canvas; returns a function that stops it and frees everything. */
  attach(canvas: HTMLCanvasElement, host: HTMLElement): () => void {
    const context = canvas.getContext('2d');
    if (!context) return () => {};

    const formations: Record<Page, Formation> = {
      home: new GalaxyEye(),
      experience: new Office(),
      projects: new ProjectWheel(),
      skills: new SkillSpiral(),
      contact: this.contact,
      details: new ProjectDetails(),
    };
    const engine = new ParticleEngine();
    const starfield = new Starfield();
    const pointer = new Pointer(this.currentViewport);
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

    let frame: MutableFrame | null = null;
    let request = 0;
    let previousTime = 0;
    let attached = true;

    const fit = (): void => {
      // A hidden host has no size; keep the last good one until it is shown again.
      if (!attached || !host.clientWidth || !host.clientHeight) return;
      const viewport = measureViewport(host.clientWidth, host.clientHeight);
      fitCanvas(canvas, context, viewport);
      this.currentViewport.set(viewport);
      if (frame) {
        frame.viewport = viewport;
      } else {
        frame = this.firstFrame(viewport);
        engine.scatter(viewport);
      }
    };

    const draw = (now: number): void => {
      request = requestAnimationFrame(draw);
      const delta = Math.max(0, Math.min(LONGEST_STEP, (now - previousTime) / 1000));
      previousTime = now;
      if (!frame) return;

      if (this.advance(frame, delta, motionPreference.matches)) engine.startMorph();
      const formation = formations[frame.page];
      formation.update?.(frame);
      for (const callback of this.callbacks) callback(frame);
      engine.move(formation, frame, pointer);

      const { viewport, time, page } = frame;
      context.clearRect(0, -viewport.offsetY, viewport.width, viewport.height);
      starfield.paint(context, viewport, time, pointer);
      if (!frame.reducedMotion) starfield.paintShootingStar(context, viewport, time);
      engine.paint(context, page);
      this.glassLight.paint(context, delta, (light) => engine.shine(light));
    };

    const pause = (): void => cancelAnimationFrame(request);
    const run = (): void => {
      pause();
      if (document.hidden) return;
      previousTime = performance.now();
      request = requestAnimationFrame(draw);
    };

    fit();
    const resizeObserver = new ResizeObserver(fit);
    resizeObserver.observe(host);
    void document.fonts.ready.then(fit);
    const stopPointer = pointer.attach(host);
    document.addEventListener('visibilitychange', run);
    run();

    return () => {
      attached = false;
      pause();
      resizeObserver.disconnect();
      stopPointer();
      document.removeEventListener('visibilitychange', run);
      this.currentViewport.set(null);
    };
  }

  /** Runs `callback` every frame after positions are updated and before the canvas is painted. Returns a function that removes it. */
  onFrame(callback: FrameCallback): () => void {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  /** See-through panels above the canvas: the dots behind them light them up. */
  setGlass(panels: readonly Glass[]): void {
    this.glassLight.setPanels(panels);
  }

  /** Contact labels tell the scene where they are (scene units, relative to the content box) so dots stay clear of them. */
  setContactLabels(sizes: readonly { width: number; height: number }[]): void {
    this.contact.setLabels(sizes);
  }

  /** Centre of contact link `index` for the current frame. */
  contactPosition(index: number): { x: number; y: number } {
    return this.contact.position(index);
  }

  private firstFrame(viewport: Viewport): MutableFrame {
    const { projectPosition, skillPosition, flowTime } = this.store.motion;
    return {
      time: 0,
      delta: 0,
      age: 0,
      reducedMotion: false,
      viewport,
      page: this.store.page(),
      projectPosition,
      skillPosition,
      flowTime,
      projectIndex: this.store.projectIndex(),
      hoveredLink: this.store.hoveredLink(),
    };
  }

  /** Moves the reused frame on by one step. Returns true when a page was opened since the last one. */
  private advance(frame: MutableFrame, delta: number, reducedMotion: boolean): boolean {
    const { store } = this;
    const opened = store.openedAt !== this.lastOpenedAt;
    this.lastOpenedAt = store.openedAt;
    store.tick(delta, reducedMotion);

    if (opened) frame.age = 0;
    frame.age = reducedMotion ? SETTLED_AGE : frame.age + delta;
    if (!reducedMotion) frame.time += delta;
    frame.delta = delta;
    frame.reducedMotion = reducedMotion;
    frame.page = store.page();
    frame.projectIndex = store.projectIndex();
    frame.hoveredLink = store.hoveredLink();
    frame.projectPosition = store.motion.projectPosition;
    frame.skillPosition = store.motion.skillPosition;
    frame.flowTime = store.motion.flowTime;
    return opened;
  }
}

/** Sets the drawing size and makes the canvas count in scene units from the top of the content box. */
function fitCanvas(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  viewport: Viewport,
): void {
  const pixelRatio = Math.min(devicePixelRatio || 1, MAX_PIXEL_RATIO);
  const resolution = Math.min(viewport.scale * pixelRatio, MAX_RESOLUTION);
  canvas.width = viewport.width * resolution;
  canvas.height = viewport.height * resolution;
  context.setTransform(resolution, 0, 0, resolution, 0, viewport.offsetY * resolution);
}
