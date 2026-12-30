import {
  AddLayer,
  fillBox,
  fillCircle,
  fillPath,
  fillPolygon,
  strokeCircle,
  strokePath,
} from './drawing-tools';

/** Trip management. */
export function drawTruck(layer: AddLayer): void {
  const wheels = [56, 236];
  layer('coral', (canvas) => fillBox(canvas, 8, 34, 170, 104, 8));
  layer('blue', (canvas) => fillPath(canvas, 'M186 62H238Q246 62 251 69L284 108V138H186Z'));
  layer('white', (canvas) => fillPolygon(canvas, [206, 74], [234, 74], [258, 104], [206, 104]));
  layer('erase', (canvas) => wheels.forEach((x) => fillCircle(canvas, x, 142, 28)));
  layer('gold', (canvas) => wheels.forEach((x) => strokeCircle(canvas, x, 144, 15, 12)));
  layer('white', (canvas) => fillBox(canvas, 4, 180, 290, 6, 3));
}

/** Vehicle management. */
export function drawCar(layer: AddLayer): void {
  const wheels = [74, 226];
  layer('gold', (canvas) =>
    fillPath(
      canvas,
      'M10 134V104Q12 92 30 89L66 84Q92 42 112 40H178Q200 42 232 82L272 90Q290 95 290 112V134Z',
    ),
  );
  layer('blue', (canvas) => {
    fillPolygon(canvas, [88, 82], [114, 53], [140, 53], [140, 82]);
    fillPolygon(canvas, [152, 82], [152, 53], [176, 53], [207, 82]);
  });
  layer('erase', (canvas) => wheels.forEach((x) => fillCircle(canvas, x, 136, 31)));
  layer('violet', (canvas) => wheels.forEach((x) => strokeCircle(canvas, x, 138, 18, 14)));
}

/** Vendor management. */
export function drawShop(layer: AddLayer): void {
  layer('green', (canvas) => canvas.fillRect(44, 88, 212, 94));
  layer('gold', (canvas) => fillBox(canvas, 62, 106, 82, 46, 4));
  layer('blue', (canvas) => fillBox(canvas, 176, 106, 52, 76, 4));

  const stripes = 6;
  const topWidth = 32.7;
  const bottomWidth = 40.7;
  for (let stripe = 0; stripe < stripes; stripe++) {
    const top = 52 + stripe * topWidth;
    const bottom = 28 + stripe * bottomWidth;
    layer(stripe % 2 ? 'white' : 'coral', (canvas) => {
      fillPolygon(
        canvas,
        [top, 20],
        [top + topWidth, 20],
        [bottom + bottomWidth, 72],
        [bottom, 72],
      );
      fillCircle(canvas, bottom + 20.3, 72, 20);
    });
  }
}

/** Client management. */
export function drawPaidBill(layer: AddLayer): void {
  layer('white', (canvas) =>
    fillPath(
      canvas,
      'M74 8H212V182L200 168 189 182 177 168 166 182 154 168 143 182 131 168 120 182 108 168 97 182 85 168 74 182Z',
    ),
  );
  layer('gold', (canvas) => fillBox(canvas, 92, 28, 56, 17, 3));
  layer('blue', (canvas) => {
    fillBox(canvas, 92, 64, 66, 10, 3);
    fillBox(canvas, 92, 86, 66, 10, 3);
    fillBox(canvas, 92, 108, 48, 10, 3);
  });
  layer('green', (canvas) => fillCircle(canvas, 212, 136, 40));
  layer('erase', (canvas) => strokePath(canvas, 'M193 137 207 151 233 121', 11));
}

/** Driver management. */
export function drawDriver(layer: AddLayer): void {
  layer('blue', (canvas) => fillPath(canvas, 'M64 196C64 128 108 116 150 116S236 128 236 196Z'));
  layer('gold', (canvas) => {
    fillCircle(canvas, 150, 72, 38);
    fillBox(canvas, 136, 96, 28, 28, 8);
  });
  layer('coral', (canvas) => {
    fillPath(canvas, 'M110 62C108 14 192 14 190 62Z');
    fillBox(canvas, 104, 55, 104, 13, 6);
  });
  layer('white', (canvas) => {
    strokeCircle(canvas, 150, 162, 34, 11);
    strokePath(canvas, 'M118 158H182M150 162V192', 9);
  });
}

/** Branch management. */
export function drawBranchPin(layer: AddLayer): void {
  layer('green', (canvas) => fillPath(canvas, 'M20 168A130 26 0 1 0 280 168A130 26 0 1 0 20 168Z'));
  layer('coral', (canvas) =>
    fillPath(canvas, 'M150 172C126 130 92 104 92 64A58 58 0 0 1 208 64C208 104 174 130 150 172Z'),
  );
  layer('white', (canvas) => {
    fillPolygon(canvas, [118, 58], [150, 32], [182, 58]);
    canvas.fillRect(126, 58, 48, 34);
  });
  layer('gold', (canvas) => canvas.fillRect(142, 70, 16, 22));
}
