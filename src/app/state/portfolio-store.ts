import { Injectable, signal } from '@angular/core';
import { PROJECTS } from '../data/projects';
import { SKILLS } from '../data/skills';
import { flowStepAt } from '../scene/layout/skills';
import { clamp01, smooth } from '../scene/math';
import { Page } from '../scene/scene-types';

type TabPage = Exclude<Page, 'details'>;

/** Pages in the order of the tabs. */
const TAB_ORDER: readonly TabPage[] = ['home', 'experience', 'projects', 'skills', 'contact'];

const LAST_PROJECT = PROJECTS.length - 1;
const LAST_SKILL = SKILLS.length - 1;
/** The request flow is one more stop, after the last skill. */
const FLOW_STOP = SKILLS.length;
const FLOW_SECONDS = 9;

/**
 * How far past a stop the wheel may rest before it moves on to the next one.
 * Skills are lighter to scroll, so they forgive a little more.
 */
const PROJECT_SLACK = 0.15;
const SKILL_SLACK = 0.4;

/** Single source of truth for where the visitor is. */
@Injectable({ providedIn: 'root' })
export class PortfolioStore {
  readonly page = signal<Page>('home');
  /** Project shown on the details page. */
  readonly projectIndex = signal(0);
  /** Project and skill nearest to the middle right now. Skill 19 is the request flow. */
  readonly focusedProject = signal(0);
  readonly focusedSkill = signal(0);
  /** 0 to 4: the five captions of the request flow. */
  readonly flowStep = signal(0);
  readonly hoveredLink = signal(-1);

  /** Read and eased every frame, so these are plain numbers and not signals. */
  readonly motion = {
    projectTarget: 0,
    projectPosition: 0,
    skillTarget: 0,
    skillPosition: 0,
    flowTime: 0,
  };

  /**
   * When a page was last opened, on the performance.now() clock.
   * It also changes when the current tab is clicked again, which `page` cannot show.
   */
  openedAt = 0;

  /** The last stop of the current page: 0 when the page has nothing to scroll through. */
  get lastStop(): number {
    switch (this.page()) {
      case 'projects':
        return LAST_PROJECT;
      case 'skills':
        return FLOW_STOP;
      default:
        return 0;
    }
  }

  /** Where the current page is heading. It rests on whole numbers, one for each stop. */
  get target(): number {
    switch (this.page()) {
      case 'projects':
        return this.motion.projectTarget;
      case 'skills':
        return this.motion.skillTarget;
      default:
        return 0;
    }
  }

  /** A tab: opens at the start of that page, or at its end for a visitor who is going back. */
  openTab(page: TabPage, from: 'start' | 'end' = 'start'): void {
    if (page === 'projects') this.jumpToProject(from === 'end' ? LAST_PROJECT : 0);
    if (page === 'skills') this.jumpToSkill(from === 'end' ? FLOW_STOP : 0);
    this.open(page);
  }

  openProject(index: number): void {
    this.projectIndex.set(clampStop(index, LAST_PROJECT));
    this.open('details');
  }

  /** Back to the wheel, at the project that was open. */
  closeProject(): void {
    this.jumpToProject(this.projectIndex());
    this.open('projects');
  }

  /** The address bar changed: Back, Forward, a reload or a shared link. */
  openAddress(page: Page, projectIndex: number): void {
    if (page === 'details') {
      this.jumpToProject(projectIndex);
      this.openProject(projectIndex);
    } else if (page === 'projects' && this.page() === 'details') {
      this.closeProject();
    } else {
      this.openTab(page);
    }
  }

  showProject(index: number): void {
    this.motion.projectTarget = clampStop(index, LAST_PROJECT);
  }

  showSkill(index: number): void {
    this.motion.skillTarget = clampStop(index, FLOW_STOP);
  }

  /** One step forward (1) or back (-1), moving to the next or previous page at either end. */
  step(direction: 1 | -1): void {
    if (this.page() === 'details') {
      const index = this.projectIndex() + direction;
      if (index >= 0 && index <= LAST_PROJECT) this.openProject(index);
      return;
    }
    const stop = Math.round(this.target) + direction;
    if (this.lastStop > 0 && stop >= 0 && stop <= this.lastStop) this.moveTo(stop);
    else this.openNeighbour(direction);
  }

  /**
   * The next (1) tab at its first stop, or the previous (-1) one at its last stop, so going back
   * retraces the way forward. Nothing happens past the first and the last tab.
   */
  openNeighbour(direction: 1 | -1): void {
    const current = TAB_ORDER.findIndex((page) => page === this.page());
    const neighbour = TAB_ORDER[current + direction];
    if (current >= 0 && neighbour) this.openTab(neighbour, direction > 0 ? 'start' : 'end');
  }

  /** Follows a wheel or a finger, so it may stop between two items until `settle` is called. */
  moveTo(position: number): void {
    if (this.page() === 'projects') this.showProject(position);
    if (this.page() === 'skills') this.showSkill(position);
  }

  /** After the wheel stops: rest on a whole item, in the direction the visitor was going. */
  settle(direction: 1 | -1): void {
    const slack = this.page() === 'projects' ? PROJECT_SLACK : SKILL_SLACK;
    this.moveTo(direction > 0 ? Math.ceil(this.target - slack) : Math.floor(this.target + slack));
  }

  /** Called by the scene once per frame, before drawing. Eases positions and updates the focused signals. */
  tick(delta: number, reducedMotion: boolean): void {
    const { motion } = this;
    motion.projectPosition = ease(
      motion.projectPosition,
      motion.projectTarget,
      delta,
      reducedMotion,
    );
    motion.skillPosition = ease(motion.skillPosition, motion.skillTarget, delta, reducedMotion);
    this.updateFlow(delta, reducedMotion);
    this.updateFocus();
  }

  private open(page: Page): void {
    this.hoveredLink.set(-1);
    this.openedAt = performance.now();
    this.page.set(page);
  }

  /** Moves without easing, so a page never opens while still travelling. */
  private jumpToProject(index: number): void {
    this.showProject(index);
    this.motion.projectPosition = this.motion.projectTarget;
    this.updateFocus();
  }

  private jumpToSkill(index: number): void {
    this.showSkill(index);
    this.motion.skillPosition = this.motion.skillTarget;
    this.updateFocus();
  }

  private updateFlow(delta: number, reducedMotion: boolean): void {
    const running = this.page() === 'skills' && flowAmountAt(this.motion.skillPosition) > 0.95;
    this.motion.flowTime =
      running && !reducedMotion ? (this.motion.flowTime + delta / FLOW_SECONDS) % 1 : 0;
    this.flowStep.set(flowStepAt(this.motion.flowTime));
  }

  private updateFocus(): void {
    const { projectPosition, skillPosition } = this.motion;
    this.focusedProject.set(Math.round(projectPosition));
    // The last skill stays in focus until the flow is more than half formed.
    this.focusedSkill.set(
      flowAmountAt(skillPosition) > 0.5
        ? FLOW_STOP
        : Math.min(LAST_SKILL, Math.round(skillPosition)),
    );
  }
}

function clampStop(value: number, last: number): number {
  return Math.max(0, Math.min(last, value));
}

/** 0 on the last skill, 1 when the request flow has formed. */
function flowAmountAt(skillPosition: number): number {
  return smooth(clamp01((skillPosition - LAST_SKILL - 0.15) / 0.8));
}

/** Fast when far away, slow when near, but never so slow that it takes forever to arrive. */
function ease(position: number, target: number, delta: number, reducedMotion: boolean): number {
  const distance = target - position;
  const length = Math.abs(distance);
  if (reducedMotion || length < 0.002) return target;
  return (
    position + Math.sign(distance) * Math.min(length, Math.max(length * delta * 5, delta * 0.05))
  );
}
