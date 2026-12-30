import { PROJECTS } from '../../data/projects';
import { placeOnWheel, WheelPose } from '../layout/projects';
import { clamp01, mix, smooth } from '../math';
import { PALETTE } from '../palette';
import { pictureForProject, PicturePoints } from '../pictures';
import { placePictureDot, PicturePose } from '../pictures/place-picture-dot';
import { Dot, Formation, FrameState, Random3, Viewport } from '../scene-types';

/** Narrower than the card, so the picture keeps a margin. */
const PICTURE_WIDTH = 186;
/** How far dots leave their path halfway through a change of picture. */
const SCATTER = 70;

/** Projects page: the picture on the middle card, which turns into the next one as the wheel moves. */
export class ProjectWheel implements Formation {
  private fromPicture!: PicturePoints;
  private toPicture!: PicturePoints;
  private readonly fromPose: PicturePose = { x: 0, y: 0, width: 0, rotation: 0 };
  private readonly toPose: PicturePose = { x: 0, y: 0, width: 0, rotation: 0 };
  private readonly wheelPose: WheelPose = { x: 0, y: 0, scale: 1, rotation: 0 };
  private readonly target: Dot = { x: 0, y: 0, colour: PALETTE.coral, size: 0 };
  /** 0 shows the first picture, 1 the second. */
  private progress = 0;
  private scatter = 0;

  update({ projectPosition, viewport }: FrameState): void {
    // The last project is only ever the second picture of a pair.
    const from = Math.min(PROJECTS.length - 2, Math.floor(projectPosition));
    this.fromPicture = pictureForProject(from);
    this.toPicture = pictureForProject(from + 1);
    this.updatePose(this.fromPose, from - projectPosition, viewport);
    this.updatePose(this.toPose, from + 1 - projectPosition, viewport);
    // The change is over a little before the wheel stops, at either end.
    this.progress = smooth(clamp01((projectPosition - from - 0.1) / 0.8));
    this.scatter = Math.sin(this.progress * Math.PI) * SCATTER;
  }

  place(index: number, random: Random3, _frame: FrameState, out: Dot): void {
    if (this.progress >= 1) {
      placePictureDot(this.toPicture, this.toPose, index, random, out);
      return;
    }
    placePictureDot(this.fromPicture, this.fromPose, index, random, out);
    if (this.progress > 0) this.moveToNextPicture(index, random, out);
  }

  private moveToNextPicture(index: number, random: Random3, out: Dot): void {
    const { target, scatter } = this;
    placePictureDot(this.toPicture, this.toPose, index, random, target);
    // Each dot sets off at its own moment.
    const amount = smooth(clamp01(this.progress * 1.5 - random[2] * 0.5));
    out.x = mix(out.x, target.x, amount) + (random[0] - 0.5) * scatter;
    out.y = mix(out.y, target.y, amount) + (random[1] - 0.5) * scatter;
    out.size = mix(out.size, target.size, amount);
    if (amount > 0.5) out.colour = target.colour;
  }

  private updatePose(pose: PicturePose, distance: number, viewport: Viewport): void {
    placeOnWheel(distance, viewport, this.wheelPose);
    pose.x = this.wheelPose.x;
    pose.y = this.wheelPose.y;
    pose.width = PICTURE_WIDTH * this.wheelPose.scale;
    pose.rotation = this.wheelPose.rotation;
  }
}
