import { Viewport } from './scene-types';

/** Follows the mouse or finger over the scene, in scene units measured from the content box. */
export class Pointer {
  active = false;
  x = 0;
  y = 0;

  private readonly follow = (event: PointerEvent): void => {
    const viewport = this.viewport();
    if (!viewport) return;
    this.x = event.clientX / viewport.scale;
    this.y = event.clientY / viewport.scale - viewport.offsetY;
    this.active = true;
  };

  private readonly release = (): void => {
    this.active = false;
  };

  /** A lifted finger is gone, a mouse is still there after a click. */
  private readonly lift = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') this.release();
  };

  constructor(private readonly viewport: () => Viewport | null) {}

  /** Starts listening; returns a function that stops. */
  attach(host: HTMLElement): () => void {
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true };
    host.addEventListener('pointermove', this.follow, options);
    host.addEventListener('pointerdown', this.follow, options);
    host.addEventListener('pointerup', this.lift, options);
    host.addEventListener('pointerleave', this.release, options);
    host.addEventListener('pointercancel', this.release, options);

    return () => {
      listeners.abort();
      this.release();
    };
  }
}
