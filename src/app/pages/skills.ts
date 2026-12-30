import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { REQUEST_FLOW } from '../data/request-flow';
import { Skill } from '../data/models';
import { SKILLS } from '../data/skills';
import { flowAmount, placeSkillLogo, skillTextOpacity } from '../scene/layout';
import { clamp01 } from '../scene/math';
import { FrameState } from '../scene/scene-types';
import { SceneService } from '../scene/scene.service';
import { AnimatedHeading } from '../shared/animated-heading';
import { PortfolioStore } from '../state/portfolio-store';
import { applyPlacement, createPlacement, hideElement } from './projects-and-skills-placement';

const LOGO_SIZE = 150;

/** Skills pass by one at a time. The last stop follows one click through the whole stack. */
@Component({
  selector: 'app-skills',
  imports: [AnimatedHeading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (skill of skills; track skill.name) {
      <!-- Pointer shortcut only: the arrow keys reach every skill. -->
      <img
        #logo
        class="logo"
        [src]="skill.logo"
        alt=""
        draggable="false"
        width="150"
        height="150"
        (click)="store.showSkill($index)"
      />
    }
    @for (group of flowGroups; track group.label) {
      <div #flowGroup class="flow-group" role="group" [attr.aria-label]="group.label">
        <p class="flow-label" aria-hidden="true">{{ group.label }}</p>
        <div class="tools">
          @for (tool of group.tools; track tool.name) {
            <button
              #button
              type="button"
              class="tool"
              [attr.aria-label]="tool.name"
              (pointerenter)="pointedTool.set(tool)"
              (pointerleave)="pointedTool.set(null)"
              (focus)="pointedTool.set(tool)"
              (blur)="pointedTool.set(null)"
              (click)="button.focus(); pointedTool.set(tool)"
            >
              <img [src]="tool.logo" alt="" draggable="false" width="32" height="32" />
            </button>
          }
        </div>
      </div>
    }
    <div #text class="text page-content" [class.in-flow]="inFlow()" aria-live="polite">
      <app-animated-heading class="name" [text]="heading()" [level]="2" />
      <p class="description">
        @if (inFlow() && pointedTool(); as tool) {
          <strong>{{ tool.name }}:</strong> {{ tool.description }}
        } @else {
          {{ description() }}
        }
      </p>
    </div>
  `,
  styleUrl: './skills.css',
})
export class SkillsPage {
  protected readonly store = inject(PortfolioStore);
  private readonly scene = inject(SceneService);

  private readonly logos = viewChildren<ElementRef<HTMLElement>>('logo');
  private readonly groups = viewChildren<ElementRef<HTMLElement>>('flowGroup');
  private readonly text = viewChild.required<ElementRef<HTMLElement>>('text');

  protected readonly skills = SKILLS;
  protected readonly flowGroups = REQUEST_FLOW.labels.map((label, stop) => ({
    label,
    tools: REQUEST_FLOW.toolIndexes[stop].map((index) => SKILLS[index]),
  }));
  /** The small logo under the pointer or in keyboard focus. Its use replaces the caption. */
  protected readonly pointedTool = signal<Skill | null>(null);
  /** The stop after the last skill. */
  protected readonly inFlow = computed(() => this.store.focusedSkill() === SKILLS.length);
  protected readonly heading = computed(() =>
    this.inFlow() ? REQUEST_FLOW.heading : SKILLS[this.store.focusedSkill()].name,
  );
  protected readonly description = computed(() =>
    this.inFlow()
      ? REQUEST_FLOW.captions[this.store.flowStep()]
      : SKILLS[this.store.focusedSkill()].description,
  );

  private readonly placement = createPlacement();
  private wasCurrent = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => destroyRef.onDestroy(this.scene.onFrame((frame) => this.draw(frame))));
  }

  private draw(frame: FrameState): void {
    const isCurrent = frame.page === 'skills';
    if (isCurrent) {
      this.placeLogos(frame);
      this.showText(frame);
    } else if (this.wasCurrent) {
      this.hideMovingParts();
    }
    this.wasCurrent = isCurrent;
  }

  private placeLogos(frame: FrameState): void {
    this.logos().forEach((logo, index) => {
      placeSkillLogo(index, frame, this.placement);
      applyPlacement(logo.nativeElement, this.placement, LOGO_SIZE, LOGO_SIZE);
    });
  }

  private showText(frame: FrameState): void {
    const flow = flowAmount(frame);
    this.text().nativeElement.style.opacity = `${skillTextOpacity(frame)}`;
    this.showGroups(clamp01(flow * 3 - 2));
  }

  private hideMovingParts(): void {
    for (const logo of this.logos()) hideElement(logo.nativeElement);
    // The page fades its own text out from here.
    this.text().nativeElement.style.opacity = '';
    this.showGroups(0);
  }

  private showGroups(opacity: number): void {
    for (const { nativeElement } of this.groups()) {
      nativeElement.style.opacity = `${opacity}`;
      // Hidden logos must not take clicks or keyboard focus.
      nativeElement.style.visibility = opacity > 0 ? 'visible' : 'hidden';
    }
  }
}
