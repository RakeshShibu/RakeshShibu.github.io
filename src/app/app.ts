import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { SceneNavigation } from './navigation/scene-navigation.directive';
import { ContactPage } from './pages/contact';
import { ExperiencePage } from './pages/experience';
import { HomePage } from './pages/home';
import { ProjectDetailsPage } from './pages/project-details';
import { ProjectsPage } from './pages/projects';
import { SkillsPage } from './pages/skills';
import { SceneService } from './scene/scene.service';
import { ChatBubble } from './shared/chat-bubble';
import { PageFrame } from './shared/page-frame.directive';
import { Tabs } from './shared/tabs';

/**
 * The shell: one screen that never scrolls. Everything inside the stage is laid out in scene units
 * and the stage is scaled to the window, so text, cards and dots always line up.
 */
@Component({
  selector: 'app-root',
  imports: [
    ChatBubble,
    ContactPage,
    ExperiencePage,
    HomePage,
    PageFrame,
    ProjectDetailsPage,
    ProjectsPage,
    SceneNavigation,
    SkillsPage,
    Tabs,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main #screen class="screen" appSceneNavigation>
      <div
        class="stage"
        [style.--stage-scale]="viewport()?.scale"
        [style.--stage-width.px]="viewport()?.width"
        [style.--stage-height.px]="viewport()?.height"
        [style.--stage-offset.px]="viewport()?.offsetY"
        [style.--text-scale]="viewport()?.textScale"
      >
        <div class="nebula nebula-violet"></div>
        <div class="nebula nebula-blue"></div>
        <canvas #canvas role="img" aria-label="Glowing dots that form a picture for each page">
        </canvas>
        <app-tabs />
        <div class="content">
          <app-home appPage="home" />
          <app-experience appPage="experience" />
          <app-projects appPage="projects" />
          <app-skills appPage="skills" />
          <app-contact appPage="contact" />
          <app-project-details appPage="details" />
        </div>
        <app-chat-bubble />
      </div>
    </main>
  `,
  styles: `
    .screen {
      position: fixed;
      inset: 0;
      overflow: hidden;
      overflow: clip;
      background: var(--color-space);
      touch-action: pinch-zoom;
    }

    /*
     * The scene sets these variables once it has measured the window. Until then CSS works out the
     * same values, so the prerendered page has its final size at once.
     * tan(atan2(a, b)) is a / b for two lengths, as a plain number.
     */
    .stage {
      --content-height: 560px;
      --stage-scale: min(tan(atan2(100vw, 680px)), tan(atan2(100dvh, 560px)));
      --stage-width: calc(100vw / var(--stage-scale));
      --stage-height: calc(100dvh / var(--stage-scale));
      --stage-offset: calc((var(--stage-height) - var(--content-height)) / 2);
      --text-scale: clamp(1, tan(atan2(var(--stage-width), 760px)), 1.25);

      position: absolute;
      top: 0;
      left: 0;
      width: var(--stage-width);
      height: var(--stage-height);
      font-size: 16px;
      transform: scale(var(--stage-scale));
      transform-origin: 0 0;
    }

    .content {
      position: absolute;
      top: var(--stage-offset);
      left: 0;
      right: 0;
      height: var(--content-height);
    }

    /* Above cards and logos, below text. */
    canvas {
      position: absolute;
      z-index: 2;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .nebula {
      position: absolute;
      width: 70%;
      aspect-ratio: 1;
      border-radius: 50%;
      animation: drift 19s ease-in-out infinite alternate;
    }

    .nebula-violet {
      top: -34%;
      left: -22%;
      background: radial-gradient(closest-side, var(--color-nebula-violet), transparent);
    }

    .nebula-blue {
      top: 22%;
      right: -24%;
      background: radial-gradient(closest-side, var(--color-nebula-blue), transparent);
      animation-duration: 25s;
      animation-direction: alternate-reverse;
    }

    @keyframes drift {
      to {
        transform: translate(16%, 12%) scale(1.18);
      }
    }

    @media (max-width: 560px) {
      .stage {
        --content-height: 660px;
        --stage-scale: min(tan(atan2(100vw, 356px)), tan(atan2(100dvh, 660px)));
        --text-scale: 1;

        font-size: 15px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .nebula {
        animation: none;
      }
    }
  `,
})
export class App {
  private readonly scene = inject(SceneService);
  private readonly screen = viewChild.required<ElementRef<HTMLElement>>('screen');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  protected readonly viewport = this.scene.viewport;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const stopScene = this.scene.attach(this.canvas().nativeElement, this.screen().nativeElement);
      destroyRef.onDestroy(stopScene);
    });
  }
}
