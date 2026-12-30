import { officePicture, PicturePoints } from '../pictures';
import { placePictureDot, PicturePose } from '../pictures/place-picture-dot';
import { Dot, Formation, FrameState, Random3 } from '../scene-types';

/** Experience page: the office building beside the text, or above it on phones. */
export class Office implements Formation {
  private picture!: PicturePoints;
  private readonly pose: PicturePose = { x: 0, y: 0, width: 0, rotation: 0 };

  update({ viewport }: FrameState): void {
    const { width, small } = viewport;
    this.picture = officePicture();
    this.pose.x = small ? width / 2 : width * 0.25;
    this.pose.y = small ? 140 : 285;
    this.pose.width = small ? 176 : Math.min(width * 0.4, 350);
  }

  place(index: number, random: Random3, _frame: FrameState, out: Dot): void {
    placePictureDot(this.picture, this.pose, index, random, out);
  }
}
