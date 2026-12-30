import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import { PROJECTS } from '../data/projects';
import { placeProjectCard, projectCardNameOpacity, projectTextOpacity } from '../scene/layout';
import { FrameState } from '../scene/scene-types';
import { SceneService } from '../scene/scene.service';
import { AnimatedHeading } from '../shared/animated-heading';
import { focusOnArrival } from '../shared/focus-on-arrival';
import { PortfolioStore } from '../state/portfolio-store';
import { applyPlacement, createPlacement, hideElement } from './projects-and-skills-placement';

const CARD_WIDTH = 230;
const CARD_HEIGHT = 170;

/** The turning wheel of project cards. The dots draw the picture on the middle card. */
@Component({
  selector: 'app-projects',
  imports: [AnimatedHeading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (project of projects; track project.slug) {
      <button #card class="card" type="button" (click)="selectCard($index)">
        <span #cardName>{{ project.name }}</span>
      </button>
    }
    <div class="focused page-content">
      <div #text aria-live="polite">
        <app-animated-heading class="name" [text]="focused().name" [level]="2" />
        <p>{{ focused().summary }}</p>
      </div>
      <button #details class="capsule more" type="button" (click)="openFocused()">
        More details
      </button>
    </div>
  `,
  styleUrl: './projects.css',
})
export class ProjectsPage {
  private readonly store = inject(PortfolioStore);
  private readonly scene = inject(SceneService);

  private readonly cards = viewChildren<ElementRef<HTMLElement>>('card');
  private readonly cardNames = viewChildren<ElementRef<HTMLElement>>('cardName');
  private readonly text = viewChild.required<ElementRef<HTMLElement>>('text');
  private readonly detailsButton = viewChild.required<ElementRef<HTMLElement>>('details');

  protected readonly projects = PROJECTS;
  protected readonly focused = computed(() => PROJECTS[this.store.focusedProject()]);

  private readonly placement = createPlacement();
  private wasCurrent = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => destroyRef.onDestroy(this.scene.onFrame((frame) => this.draw(frame))));
    // Keyboard users come back to the button that opened the details page.
    focusOnArrival(
      'projects',
      (previous) => previous === 'details',
      () => this.detailsButton().nativeElement,
    );
  }

  /** The middle card opens its project, any other card turns the wheel. */
  protected selectCard(index: number): void {
    if (index === this.store.focusedProject()) this.store.openProject(index);
    else this.store.showProject(index);
  }

  protected openFocused(): void {
    this.store.openProject(this.store.focusedProject());
  }

  private draw(frame: FrameState): void {
    const isCurrent = frame.page === 'projects';
    if (isCurrent) {
      this.placeCards(frame);
      this.text().nativeElement.style.opacity = `${projectTextOpacity(frame)}`;
    } else if (this.wasCurrent) {
      for (const card of this.cards()) hideElement(card.nativeElement);
    }
    this.wasCurrent = isCurrent;
  }

  private placeCards(frame: FrameState): void {
    const names = this.cardNames();
    this.cards().forEach((card, index) => {
      placeProjectCard(index, frame, this.placement);
      applyPlacement(card.nativeElement, this.placement, CARD_WIDTH, CARD_HEIGHT);
      names[index].nativeElement.style.opacity = `${projectCardNameOpacity(index, frame)}`;
    });
  }
}
