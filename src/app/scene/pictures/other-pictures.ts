import { AddLayer, fillBox, fillCircle, fillPath, fillPolygon, strokePath } from './drawing-tools';

/** Dance website: a dancer inside a browser window. */
export function drawDancer(layer: AddLayer): void {
  layer('violet', (canvas) => fillBox(canvas, 6, 6, 288, 188, 12));
  layer('erase', (canvas) => fillBox(canvas, 17, 30, 266, 153, 6));
  layer('gold', (canvas) => fillCircle(canvas, 157, 61, 12));
  layer('coral', (canvas) => {
    const body = 'M153 82 146 116';
    const arms = 'M152 82C180 78 196 66 218 48M152 82C126 82 108 72 88 54';
    const legs = 'M150 122C184 122 214 122 258 138M144 122C114 126 82 140 42 134';
    strokePath(canvas, body, 16);
    strokePath(canvas, arms, 8);
    strokePath(canvas, legs, 12);
  });
  layer('blue', (canvas) =>
    fillPath(canvas, 'M140 104H158Q178 122 190 138 146 152 104 138 128 122 140 104Z'),
  );
}

/** Product catalog. */
export function drawParcel(layer: AddLayer): void {
  layer('gold', (canvas) => fillPolygon(canvas, [150, 4], [256, 48], [150, 92], [44, 48]));
  layer('coral', (canvas) => fillPolygon(canvas, [42, 56], [146, 99], [146, 196], [42, 152]));
  layer('blue', (canvas) => fillPolygon(canvas, [258, 56], [154, 99], [154, 196], [258, 152]));
  layer('white', (canvas) =>
    fillPolygon(canvas, [108, 22], [126, 14], [232, 58], [232, 94], [214, 102], [214, 66]),
  );
  layer('green', (canvas) => fillPolygon(canvas, [58, 118], [104, 137], [104, 162], [58, 143]));
}

/** The company building on the Experience page. */
export function drawOffice(layer: AddLayer): void {
  layer('violet', (canvas) => fillBox(canvas, 62, 8, 112, 184, 8));
  layer('blue', (canvas) => fillBox(canvas, 174, 72, 72, 120, 6));
  layer('gold', (canvas) => {
    for (const x of [78, 108, 138]) {
      for (const y of [24, 58, 92]) fillBox(canvas, x, y, 20, 20, 3);
    }
    for (const x of [188, 214]) {
      for (const y of [88, 122]) fillBox(canvas, x, y, 18, 20, 3);
    }
  });
  layer('coral', (canvas) => fillBox(canvas, 103, 138, 32, 54, 4));
  layer('white', (canvas) => fillBox(canvas, 30, 186, 240, 10, 4));
}
