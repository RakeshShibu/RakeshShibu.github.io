import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PROJECTS } from '../data/projects';
import { SKILLS } from '../data/skills';
import { PortfolioStore } from '../state/portfolio-store';
import { SceneNavigation } from './scene-navigation.directive';

@Component({
  imports: [SceneNavigation],
  template: '<main appSceneNavigation><input /></main>',
})
class TestScreen {}

describe('SceneNavigation', () => {
  let fixture: ComponentFixture<TestScreen>;
  let store: PortfolioStore;
  let screen: HTMLElement;

  const wheel = (deltaY: number, options: WheelEventInit = {}): WheelEvent => {
    const event = new WheelEvent('wheel', { deltaY, cancelable: true, bubbles: true, ...options });
    screen.dispatchEvent(event);
    return event;
  };

  const touch = (type: string, ...points: readonly (readonly [number, number])[]): void => {
    const touches = points.map(([clientX, clientY]) => ({ clientX, clientY }));
    screen.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { touches }));
  };

  const swipe = (up: number, left = 0): void => {
    touch('touchstart', [200, 400]);
    touch('touchmove', [200 - left, 400 - up]);
    touch('touchend');
  };

  const press = (
    key: string,
    options: KeyboardEventInit = {},
    target: EventTarget = document,
  ): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', {
      key,
      cancelable: true,
      bubbles: true,
      ...options,
    });
    target.dispatchEvent(event);
    return event;
  };

  /** Opens a page and waits until it accepts the wheel. */
  const openAndWait = (page: 'home' | 'projects' | 'skills' | 'contact'): void => {
    store.openTab(page);
    vi.advanceTimersByTime(900);
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(TestScreen);
    store = TestBed.inject(PortfolioStore);
    screen = fixture.nativeElement.querySelector('main');
    await fixture.whenStable();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    fixture.destroy();
  });

  describe('wheel', () => {
    it('opens the next page after 140 pixels, not before', () => {
      openAndWait('home');
      wheel(100);
      expect(store.page()).toBe('home');
      wheel(50);
      expect(store.page()).toBe('experience');
    });

    it('starts counting again when the direction changes', () => {
      openAndWait('contact');
      wheel(-130);
      wheel(20);
      wheel(-130);
      expect(store.page()).toBe('contact');
    });

    it('ignores the wheel while a page is opening', () => {
      store.openTab('home');
      vi.advanceTimersByTime(700);
      wheel(500);
      expect(store.page()).toBe('home');
    });

    it('moves at most half a project at a time and rests on a whole one', () => {
      openAndWait('projects');
      wheel(1000);
      expect(store.motion.projectTarget).toBe(0.5);
      vi.advanceTimersByTime(230);
      expect(store.motion.projectTarget).toBe(1);
    });

    it('moves one skill for 75 pixels', () => {
      openAndWait('skills');
      wheel(75);
      expect(store.motion.skillTarget).toBe(1);
    });

    it('reads lines as pixels', () => {
      openAndWait('skills');
      wheel(3, { deltaMode: WheelEvent.DOM_DELTA_LINE });
      expect(store.motion.skillTarget).toBeCloseTo(1.32);
    });

    it('waits a moment at the end of a list before it leaves the page', () => {
      openAndWait('skills');
      wheel(75 * SKILLS.length);
      wheel(300);
      expect(store.page()).toBe('skills');
      vi.advanceTimersByTime(210);
      wheel(300);
      expect(store.page()).toBe('skills');
      vi.advanceTimersByTime(310);
      wheel(300);
      expect(store.page()).toBe('contact');
    });

    it('comes back to the last item of the previous page', () => {
      openAndWait('contact');
      wheel(-150);
      expect(store.page()).toBe('skills');
      expect(store.target).toBe(SKILLS.length);

      openAndWait('skills');
      wheel(-150);
      expect(store.page()).toBe('projects');
      expect(store.target).toBe(PROJECTS.length - 1);
    });

    it('does not carry a resting list over to a page opened in the meantime', () => {
      openAndWait('projects');
      wheel(100);
      store.openTab('projects');
      vi.advanceTimersByTime(500);
      expect(store.motion.projectTarget).toBe(0);
    });

    it('moves between projects on the details page after 90 pixels', () => {
      store.openProject(3);
      vi.advanceTimersByTime(900);
      wheel(80);
      expect(store.projectIndex()).toBe(3);
      wheel(20);
      expect(store.projectIndex()).toBe(4);
    });

    it('leaves pinch zoom to the browser', () => {
      openAndWait('home');
      expect(wheel(500, { ctrlKey: true }).defaultPrevented).toBe(false);
      expect(store.page()).toBe('home');
      expect(wheel(10).defaultPrevented).toBe(true);
    });
  });

  describe('swipe', () => {
    it('opens the next and the previous page', () => {
      swipe(60);
      expect(store.page()).toBe('experience');
      swipe(-60);
      expect(store.page()).toBe('home');
    });

    it('works sideways too', () => {
      swipe(5, 60);
      expect(store.page()).toBe('experience');
    });

    it('ignores short slips', () => {
      store.openTab('projects');
      swipe(39);
      expect(store.motion.projectTarget).toBe(0);
    });

    it('moves at least one item, and more for a long swipe', () => {
      store.openTab('projects');
      swipe(45);
      expect(store.motion.projectTarget).toBe(1);
      swipe(130 * 3);
      expect(store.motion.projectTarget).toBe(4);
      swipe(-45);
      expect(store.motion.projectTarget).toBe(3);
    });

    it('leaves the list only from its end', () => {
      store.openTab('projects');
      store.showProject(PROJECTS.length - 1);
      swipe(60);
      expect(store.page()).toBe('skills');
    });

    it('comes back to the last item of the previous page', () => {
      store.openTab('skills');
      swipe(-60);
      expect(store.page()).toBe('projects');
      expect(store.target).toBe(PROJECTS.length - 1);
    });

    it('ignores two fingers', () => {
      touch('touchstart', [100, 100], [200, 200]);
      touch('touchmove', [100, 20], [200, 300]);
      touch('touchend');
      expect(store.page()).toBe('home');
    });
  });

  describe('keyboard', () => {
    it.each(['ArrowDown', 'ArrowRight', 'PageDown'])('moves forward with %s', (key) => {
      expect(press(key).defaultPrevented).toBe(true);
      expect(store.page()).toBe('experience');
    });

    it.each(['ArrowUp', 'ArrowLeft', 'PageUp'])('moves back with %s', (key) => {
      store.openTab('contact');
      press(key);
      expect(store.page()).toBe('skills');
    });

    it('closes a project with Escape and returns to it on the wheel', () => {
      store.openProject(5);
      press('Escape');
      expect(store.page()).toBe('projects');
      expect(store.focusedProject()).toBe(5);
    });

    it('leaves browser shortcuts alone', () => {
      expect(press('ArrowLeft', { altKey: true }).defaultPrevented).toBe(false);
      press('ArrowRight', { metaKey: true });
      press('ArrowRight', { ctrlKey: true });
      expect(store.page()).toBe('home');
    });

    it('leaves typing alone', () => {
      const field = fixture.nativeElement.querySelector('input');
      expect(press('ArrowRight', {}, field).defaultPrevented).toBe(false);
      expect(store.page()).toBe('home');
    });

    it('stops listening when the screen goes away', () => {
      fixture.destroy();
      press('ArrowDown');
      expect(store.page()).toBe('home');
    });
  });

  it('rests on an item when a swipe is interrupted', () => {
    store.openTab('projects');
    touch('touchstart', [200, 400]);
    touch('touchmove', [200, 220]);
    touch('touchstart', [200, 220], [300, 300]);
    expect(store.target).toBe(1);

    touch('touchstart', [200, 400]);
    touch('touchmove', [200, 220]);
    touch('touchcancel');
    expect(store.target).toBe(2);
  });
});
