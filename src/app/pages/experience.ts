import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AnimatedHeading } from '../shared/animated-heading';
import { PortfolioStore } from '../state/portfolio-store';

@Component({
  selector: 'app-experience',
  imports: [AnimatedHeading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="work page-content">
      <app-animated-heading text="Muoooum Software Private Limited" />
      <p class="role-line">Full stack developer</p>
      <p class="dates">
        <time datetime="2025-11-26">26 Nov 2025</time>
        <span class="line"><span class="sr-only">&ngsp;to&ngsp;</span></span>
        <span>Present</span>
      </p>
      <p>I build business apps here, from the screens to the service and the database.</p>
      <ul class="feature-list">
        <li><b>Transport apps</b> for trips, vehicles, vendors, clients and drivers</li>
        <li><b>Admin apps</b> for users, fonts, languages, content and business profiles</li>
        <li><b>App Builder</b>, where I built the Ideation step</li>
      </ul>
      <button class="capsule" type="button" (click)="store.openTab('projects')">
        See the projects
      </button>
    </div>
  `,
  styles: `
    /* The office picture fills the left half, or the top on phones. */
    .work {
      top: 72px;
      left: 50%;
      width: 46%;
    }

    app-animated-heading {
      font-size: 26.1px;
    }

    .dates {
      display: flex;
      align-items: center;
      gap: 14px;
      margin: 10px 0 12px;
      color: var(--color-ink);
      font-size: 15px;
      white-space: nowrap;
    }

    /* From the first day to today. The gold dot pulses because the job goes on. */
    .line {
      position: relative;
      flex: 1;
      height: 2px;
      background: linear-gradient(90deg, #a985ff, var(--color-gold));
    }

    .line::before,
    .line::after {
      content: '';
      position: absolute;
      top: -4px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }

    .line::before {
      left: -5px;
      background: #a985ff;
    }

    .line::after {
      right: -5px;
      background: var(--color-gold);
      animation: still-here 2s infinite;
    }

    @keyframes still-here {
      from {
        box-shadow: 0 0 0 0 #ffc062aa;
      }

      80%,
      to {
        box-shadow: 0 0 0 11px #ffc06200;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .line::after {
        animation: none;
      }
    }

    @media (max-width: 560px) {
      .work {
        top: 222px;
        left: 5%;
        right: 5%;
        width: auto;
      }

      app-animated-heading {
        font-size: 21.15px;
      }

      .feature-list {
        margin: 10px 0 14px;
      }
    }
  `,
})
export class ExperiencePage {
  protected readonly store = inject(PortfolioStore);
}
