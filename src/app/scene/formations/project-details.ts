import { pictureForProject, PicturePoints } from '../pictures';
import { placePictureDot, PicturePose } from '../pictures/place-picture-dot';
import { Dot, Formation, FrameState, Random3 } from '../scene-types';

/** Details page: the picture and the text swap sides from one project to the next. */
export class ProjectDetails implements Formation {
  private picture!: PicturePoints;
  private readonly pose: PicturePose = { x: 0, y: 0, width: 0, rotation: 0 };

  update({ viewport, projectIndex }: FrameState): void {
    const { width, small } = viewport;
    const isPictureOnRight = projectIndex % 2 === 1;
    this.picture = pictureForProject(projectIndex);
    this.pose.x = small ? width / 2 : width * (isPictureOnRight ? 0.75 : 0.25);
    this.pose.y = small ? 142 : 262;
    this.pose.width = small ? 156 : Math.min(width * 0.4, 340);
  }

  place(index: number, random: Random3, _frame: FrameState, out: Dot): void {
    placePictureDot(this.picture, this.pose, index, random, out);
  }
}
