import { TestBed } from '@angular/core/testing';
import { PROJECTS } from '../data/projects';
import { SKILLS } from '../data/skills';
import { PortfolioStore } from './portfolio-store';

const LAST_PROJECT = PROJECTS.length - 1;
const FLOW_STOP = SKILLS.length;
const FRAME = 1 / 60;

describe('PortfolioStore', () => {
  let store: PortfolioStore;

  const run = (seconds: number, reducedMotion = false): void => {
    for (let time = 0; time < seconds; time += FRAME) store.tick(FRAME, reducedMotion);
  };

  beforeEach(() => {
    store = TestBed.inject(PortfolioStore);
  });

  describe('where a page starts', () => {
    it('opens Projects at the first project, from any other tab', () => {
      store.openTab('projects');
      store.showProject(9);
      run(4);
      store.openTab('contact');
      store.openTab('projects');

      expect(store.focusedProject()).toBe(0);
      expect(store.motion.projectPosition).toBe(0);
      expect(store.motion.projectTarget).toBe(0);
    });

    it('opens Skills at the first skill, even after the request flow', () => {
      store.openTab('skills');
      store.showSkill(FLOW_STOP);
      run(6);
      expect(store.focusedSkill()).toBe(FLOW_STOP);

      store.openTab('home');
      store.openTab('skills');
      expect(store.focusedSkill()).toBe(0);
      expect(store.motion.skillPosition).toBe(0);
    });

    it('starts again when the current tab is clicked', () => {
      store.openTab('projects');
      store.showProject(5);
      run(4);
      store.openTab('projects');
      expect(store.focusedProject()).toBe(0);
    });

    it('starts at the last project when stepping back from Skills', () => {
      store.openTab('projects');
      store.showProject(LAST_PROJECT);
      run(5);
      store.step(1);
      expect(store.page()).toBe('skills');
      store.step(-1);
      expect(store.page()).toBe('projects');
      expect(store.focusedProject()).toBe(LAST_PROJECT);
      expect(store.motion.projectPosition).toBe(LAST_PROJECT);
      expect(store.motion.projectTarget).toBe(LAST_PROJECT);
    });

    it('starts at the request flow when stepping back from Contact', () => {
      store.openTab('contact');
      store.step(-1);
      expect(store.page()).toBe('skills');
      expect(store.focusedSkill()).toBe(FLOW_STOP);
      expect(store.motion.skillPosition).toBe(FLOW_STOP);
    });

    it('goes back through every stop it went forward through', () => {
      const place = (): string => `${store.page()} ${store.target}`;
      const walk = (direction: 1 | -1): string[] => {
        const places = [place()];
        for (;;) {
          store.step(direction);
          if (place() === places.at(-1)) return places;
          places.push(place());
        }
      };
      const forward = walk(1);
      expect(forward).toHaveLength(3 + PROJECTS.length + SKILLS.length + 1);
      expect(walk(-1)).toEqual(forward.reverse());
    });

    it('returns to the open project when its details are closed', () => {
      store.openTab('projects');
      store.openProject(4);
      store.step(1);
      store.closeProject();
      expect(store.page()).toBe('projects');
      expect(store.focusedProject()).toBe(5);
      expect(store.motion.projectTarget).toBe(5);
    });

    it('starts at the first project when the Projects tab is clicked on a details page', () => {
      store.openProject(4);
      store.openTab('projects');
      expect(store.focusedProject()).toBe(0);
    });
  });

  describe('addresses', () => {
    it('opens a shared project, with the wheel waiting behind it', () => {
      store.openAddress('details', 7);
      expect(store.page()).toBe('details');
      expect(store.projectIndex()).toBe(7);
      expect(store.focusedProject()).toBe(7);
    });

    it('treats Back from a project like closing it', () => {
      store.openProject(6);
      store.openAddress('projects', 0);
      expect(store.focusedProject()).toBe(6);
    });

    it('starts at the first project on Back from another page', () => {
      store.openProject(6);
      store.openTab('contact');
      store.openAddress('projects', 0);
      expect(store.focusedProject()).toBe(0);
    });
  });

  describe('steps', () => {
    it('walks through the pages and stops at both ends', () => {
      store.step(-1);
      expect(store.page()).toBe('home');
      store.step(1);
      expect(store.page()).toBe('experience');
      store.step(1);
      expect(store.page()).toBe('projects');
      store.step(1);
      expect(store.page()).toBe('projects');
      expect(store.motion.projectTarget).toBe(1);

      store.openTab('contact');
      store.step(1);
      expect(store.page()).toBe('contact');
    });

    it('stays on the first and last project of the details page', () => {
      store.openProject(0);
      store.step(-1);
      expect(store.projectIndex()).toBe(0);
      store.openProject(LAST_PROJECT);
      store.step(1);
      expect(store.projectIndex()).toBe(LAST_PROJECT);
      expect(store.page()).toBe('details');
    });
  });

  describe('settling', () => {
    it.each([
      [2.1, 1, 2],
      [2.2, 1, 3],
      [2.9, -1, 3],
      [2.8, -1, 2],
    ] as const)('rests projects at %f going %i on %i', (position, direction, stop) => {
      store.openTab('projects');
      store.moveTo(position);
      store.settle(direction);
      expect(store.motion.projectTarget).toBe(stop);
    });

    it.each([
      [2.35, 1, 2],
      [2.5, 1, 3],
      [2.65, -1, 3],
      [2.5, -1, 2],
    ] as const)('rests skills at %f going %i on %i', (position, direction, stop) => {
      store.openTab('skills');
      store.moveTo(position);
      store.settle(direction);
      expect(store.motion.skillTarget).toBe(stop);
    });
  });

  describe('frames', () => {
    it('eases towards the target and arrives exactly', () => {
      store.openTab('projects');
      store.showProject(3);
      store.tick(0.05, false);
      expect(store.motion.projectPosition).toBeCloseTo(0.75);
      run(4);
      expect(store.motion.projectPosition).toBe(3);
    });

    it('jumps when motion is reduced, and keeps the flow still', () => {
      store.openTab('skills');
      store.showSkill(FLOW_STOP);
      store.tick(FRAME, true);
      expect(store.focusedSkill()).toBe(FLOW_STOP);
      run(3, true);
      expect(store.motion.flowTime).toBe(0);
      expect(store.flowStep()).toBe(0);
    });

    it('loops the request flow every nine seconds through all five captions', () => {
      store.openTab('skills');
      store.showSkill(FLOW_STOP);
      store.tick(0, true);
      const steps = new Set<number>();
      for (let second = 0; second < 8.5; second += 0.1) {
        store.tick(0.1, false);
        steps.add(store.flowStep());
      }
      expect([...steps]).toEqual([0, 1, 2, 3, 4]);
      expect(store.motion.flowTime).toBeGreaterThan(0.9);
      store.tick(1, false);
      expect(store.motion.flowTime).toBeLessThan(0.1);
    });

    it('forgets the hovered link when a page opens', () => {
      store.hoveredLink.set(2);
      store.openTab('home');
      expect(store.hoveredLink()).toBe(-1);
    });
  });
});
