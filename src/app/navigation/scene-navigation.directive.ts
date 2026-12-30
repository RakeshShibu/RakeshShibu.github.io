import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';
import { PortfolioStore } from '../state/portfolio-store';
import { navigateByKey } from './keyboard-navigation';
import { SwipeNavigation } from './swipe-navigation';
import { WheelNavigation } from './wheel-navigation';

/** Moves through the site with the wheel, a finger or the keyboard. Goes on the element that fills the screen. */
@Directive({ selector: '[appSceneNavigation]' })
export class SceneNavigation {
  private readonly store = inject(PortfolioStore);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => destroyRef.onDestroy(this.listen()));
  }

  /**
   * Plain listeners, because the wheel one must be able to cancel scrolling
   * and the touch ones must promise that they never do.
   */
  private listen(): () => void {
    const wheel = new WheelNavigation(this.store);
    const swipe = new SwipeNavigation(this.store);
    const listeners = new AbortController();
    const { signal } = listeners;
    const passive = { passive: true, signal };

    this.element.addEventListener('wheel', (event) => wheel.handle(event), {
      passive: false,
      signal,
    });
    this.element.addEventListener('touchstart', (event) => swipe.start(event), passive);
    this.element.addEventListener('touchmove', (event) => swipe.move(event), passive);
    this.element.addEventListener('touchend', () => swipe.end(), passive);
    this.element.addEventListener('touchcancel', () => swipe.cancel(), passive);
    document.addEventListener('keydown', (event) => navigateByKey(event, this.store), { signal });

    return () => {
      listeners.abort();
      wheel.stop();
    };
  }
}
