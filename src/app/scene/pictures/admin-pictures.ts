import {
  AddLayer,
  fillBox,
  fillCircle,
  fillLetters,
  fillPath,
  fillPolygon,
  strokePath,
} from './drawing-tools';

/** App Builder. */
export function drawStageTree(layer: AddLayer): void {
  layer('white', (canvas) => strokePath(canvas, 'M150 60V104M46 138V104H254V138M150 104V138', 8));
  layer('gold', (canvas) => fillBox(canvas, 104, 6, 92, 62, 8));
  layer('white', (canvas) => fillBox(canvas, 134, 28, 32, 26, 4));

  const stages = [
    { ink: 'coral', x: 6 },
    { ink: 'green', x: 110 },
    { ink: 'blue', x: 214 },
  ] as const;
  for (const { ink, x } of stages) {
    layer(ink, (canvas) => fillBox(canvas, x, 130, 80, 62, 8));
    layer('erase', (canvas) => {
      fillBox(canvas, x + 14, 146, 52, 9, 3);
      fillBox(canvas, x + 14, 166, 34, 9, 3);
    });
  }
}

/** User management. */
export function drawUserAccess(layer: AddLayer): void {
  layer('gold', (canvas) => fillCircle(canvas, 72, 58, 34));
  layer('violet', (canvas) => fillPath(canvas, 'M6 182C6 122 40 104 72 104S138 122 138 182Z'));

  [true, true, false].forEach((isOn, row) => {
    const y = 20 + row * 58;
    layer(isOn ? 'green' : 'coral', (canvas) => fillBox(canvas, 176, y, 112, 44, 22));
    layer('white', (canvas) => fillCircle(canvas, isOn ? 264 : 200, y + 22, 15));
  });
}

/** Font management. */
export function drawLetters(layer: AddLayer): void {
  layer('violet', (canvas) => fillLetters(canvas, 'Aa', '900 168px sans-serif', 102, 98));
  layer('gold', (canvas) => fillBox(canvas, 222, 30, 74, 8, 4));
  layer('green', (canvas) => fillBox(canvas, 222, 78, 74, 18, 4));
  layer('blue', (canvas) => fillBox(canvas, 222, 134, 74, 30, 4));
}

/** Language management: an English and a Tamil speech bubble. */
export function drawSpeechBubbles(layer: AddLayer): void {
  layer('violet', (canvas) => {
    fillBox(canvas, 6, 8, 166, 104, 16);
    fillPolygon(canvas, [42, 108], [72, 108], [42, 138]);
  });
  layer('erase', (canvas) => fillLetters(canvas, 'A', '900 86px sans-serif', 89, 64));
  // A gap between the two bubbles where they overlap.
  layer('erase', (canvas) => fillBox(canvas, 130, 64, 168, 112, 20));
  layer('blue', (canvas) => {
    fillBox(canvas, 138, 72, 156, 96, 16);
    fillPolygon(canvas, [236, 164], [266, 164], [266, 194]);
  });
  layer('erase', (canvas) =>
    fillLetters(
      canvas,
      'அ',
      '700 84px "Tamil Sangam MN","Nirmala UI","Noto Sans Tamil",sans-serif',
      216,
      122,
    ),
  );
}

/** Content and profiles. */
export function drawContentPage(layer: AddLayer): void {
  layer('violet', (canvas) => fillBox(canvas, 6, 6, 288, 188, 12));
  layer('erase', (canvas) => fillBox(canvas, 18, 38, 264, 144, 6));
  layer('blue', (canvas) => fillBox(canvas, 30, 50, 132, 86, 5));
  layer('gold', (canvas) => fillCircle(canvas, 62, 76, 13));
  layer('green', (canvas) =>
    fillPolygon(canvas, [36, 136], [84, 88], [108, 112], [124, 96], [160, 136]),
  );
  layer('coral', (canvas) => fillBox(canvas, 178, 50, 92, 22, 4));
  layer('white', (canvas) => {
    fillBox(canvas, 178, 86, 92, 11, 4);
    fillBox(canvas, 178, 106, 92, 11, 4);
    fillBox(canvas, 30, 154, 240, 13, 4);
  });
}

/** Shared UI toolkit. */
export function drawControls(layer: AddLayer): void {
  layer('coral', (canvas) => fillBox(canvas, 8, 10, 150, 50, 25));
  layer('white', (canvas) => fillBox(canvas, 46, 29, 74, 12, 5));
  layer('green', (canvas) => fillBox(canvas, 186, 10, 106, 50, 25));
  layer('white', (canvas) => {
    fillCircle(canvas, 266, 35, 18);
    fillBox(canvas, 8, 92, 284, 14, 7);
  });
  layer('gold', (canvas) => fillCircle(canvas, 186, 99, 21));
  layer('violet', (canvas) => {
    fillBox(canvas, 8, 138, 54, 54, 9);
    fillBox(canvas, 82, 138, 210, 54, 9);
  });
  layer('erase', (canvas) => {
    strokePath(canvas, 'M21 166 32 177 50 152', 10);
    fillBox(canvas, 92, 148, 190, 34, 4);
  });
  layer('white', (canvas) => fillBox(canvas, 104, 159, 84, 12, 4));
}

/** Core app. */
export function drawSignIn(layer: AddLayer): void {
  layer('violet', (canvas) => fillBox(canvas, 20, 4, 260, 192, 18));
  layer('erase', (canvas) => fillBox(canvas, 34, 18, 232, 164, 6));
  layer('gold', (canvas) => fillBox(canvas, 126, 48, 48, 36, 6));
  layer('coral', (canvas) => strokePath(canvas, 'M134 47A16 16 0 0 1 166 47', 9));
  layer('blue', (canvas) => fillBox(canvas, 96, 96, 108, 15, 6));
  layer('white', (canvas) => {
    const keysPerRow = 9;
    for (let key = 0; key < keysPerRow; key++) {
      fillBox(canvas, 46 + key * 23, 122, 17, 13, 3);
      fillBox(canvas, 50 + key * 23, 141, 17, 13, 3);
    }
    fillBox(canvas, 88, 160, 124, 13, 4);
  });
}
