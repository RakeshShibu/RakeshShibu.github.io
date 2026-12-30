import {
  drawContentPage,
  drawControls,
  drawLetters,
  drawSignIn,
  drawSpeechBubbles,
  drawStageTree,
  drawUserAccess,
} from './admin-pictures';
import { Picture } from './drawing-tools';
import { drawDancer, drawOffice, drawParcel } from './other-pictures';
import { PicturePoints } from './picture-points';
import { samplePicture } from './sample-picture';
import {
  drawBranchPin,
  drawCar,
  drawDriver,
  drawPaidBill,
  drawShop,
  drawTruck,
} from './transport-pictures';

export type { PicturePoints } from './picture-points';

/** In the same order as PROJECTS. */
const PROJECT_PICTURES: readonly Picture[] = [
  drawTruck,
  drawCar,
  drawShop,
  drawPaidBill,
  drawDriver,
  drawBranchPin,
  drawStageTree,
  drawUserAccess,
  drawLetters,
  drawSpeechBubbles,
  drawContentPage,
  drawControls,
  drawSignIn,
  drawDancer,
  drawParcel,
];

/** Sampling takes a few milliseconds, so each picture is sampled once, when it is first shown. */
const sampled = new Map<Picture, PicturePoints>();

export function pictureForProject(index: number): PicturePoints {
  return pointsOf(PROJECT_PICTURES[index]);
}

export function officePicture(): PicturePoints {
  return pointsOf(drawOffice);
}

function pointsOf(picture: Picture): PicturePoints {
  let points = sampled.get(picture);
  if (!points) {
    points = samplePicture(picture);
    sampled.set(picture, points);
  }
  return points;
}
