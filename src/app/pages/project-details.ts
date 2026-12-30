import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { PROJECTS } from '../data/projects';
import { logoForTool, TOOL_ROLES } from '../data/tool-roles';
import { AnimatedHeading } from '../shared/animated-heading';
import { focusOnArrival } from '../shared/focus-on-arrival';
import { PortfolioStore } from '../state/portfolio-store';

/** With more tools than this the list gets two columns and drops the roles. */
const MAX_TOOLS_WITH_ROLES = 4;

/** One project in full. The dots draw its picture on the free side of the text. */
@Component({
  selector: 'app-project-details',
  imports: [AnimatedHeading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.text-first]': 'textFirst()' },
  template: `
    <div class="bar page-content">
      <button #back class="capsule" type="button" (click)="store.closeProject()">
        All projects
      </button>
      <span class="count">{{ store.projectIndex() + 1 }} of {{ projectCount }}</span>
      <button class="capsule quiet" type="button" (click)="openNeighbour(-1)">Previous</button>
      <button class="capsule quiet" type="button" (click)="openNeighbour(1)">Next</button>
    </div>
    <div class="text page-content">
      <app-animated-heading class="name" [text]="project().name" [level]="2" />
      @if (project().origin; as origin) {
        <p class="origin role-line">{{ origin }}</p>
      }
      <p class="intro" [class.after-name]="!project().origin">{{ project().intro }}</p>
      @if (project().features.length) {
        <ul class="feature-list">
          @for (feature of project().features; track feature) {
            <li>{{ feature }}</li>
          }
        </ul>
      }
    </div>
    <div class="tools page-content" [class.many]="tools().length > maxToolsWithRoles">
      @for (tool of tools(); track tool.name) {
        <div class="tool">
          <img [src]="tool.logo" alt="" width="26" height="26" />
          <span>
            <b>{{ tool.name }}</b>
            <small>{{ tool.role }}</small>
          </span>
        </div>
      }
    </div>
  `,
  styleUrl: './project-details.css',
})
export class ProjectDetailsPage {
  protected readonly store = inject(PortfolioStore);
  private readonly backButton = viewChild.required<ElementRef<HTMLElement>>('back');

  protected readonly projectCount = PROJECTS.length;
  protected readonly maxToolsWithRoles = MAX_TOOLS_WITH_ROLES;
  protected readonly project = computed(() => PROJECTS[this.store.projectIndex()]);
  /** The picture changes side from one project to the next. */
  protected readonly textFirst = computed(() => this.store.projectIndex() % 2 === 1);
  protected readonly tools = computed(() =>
    this.project().tools.map((name) => ({
      name,
      logo: logoForTool(name),
      role: TOOL_ROLES[name],
    })),
  );

  constructor() {
    focusOnArrival(
      'details',
      () => true,
      () => this.backButton().nativeElement,
    );
  }

  /** The last project is followed by the first one. */
  protected openNeighbour(offset: 1 | -1): void {
    const { length } = PROJECTS;
    this.store.openProject((this.store.projectIndex() + offset + length) % length);
  }
}
