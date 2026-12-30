type Box = readonly [x: number, y: number, width: number, height: number];

/** jsdom has no canvas. This stand-in only knows filled boxes, and fills a polygon as the box around it. */
export function installFakeCanvas(): void {
  const fake = (element: HTMLCanvasElement) => {
    let boxes: Box[] = [];
    let corners: [x: number, y: number][] = [];
    let scale = 1;
    const addBox = (x: number, y: number, width: number, height: number): void => {
      boxes.push([x * scale, y * scale, width * scale, height * scale]);
    };
    const fillPolygonBox = (): void => {
      if (!corners.length) return;
      const left = Math.min(...corners.map(([x]) => x));
      const top = Math.min(...corners.map(([, y]) => y));
      const right = Math.max(...corners.map(([x]) => x));
      const bottom = Math.max(...corners.map(([, y]) => y));
      addBox(left, top, right - left, bottom - top);
    };
    const ignore = (): void => undefined;
    return {
      scale: (amount: number) => (scale = amount),
      clearRect: () => (boxes = []),
      fillRect: addBox,
      roundRect: addBox,
      beginPath: () => (corners = []),
      closePath: ignore,
      lineTo: (x: number, y: number) => corners.push([x, y]),
      arc: ignore,
      fill: fillPolygonBox,
      stroke: ignore,
      fillText: ignore,
      getImageData: () => ({ data: paint(boxes, element.width, element.height) }),
    };
  };
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement) {
    return fake(this);
  } as unknown as HTMLCanvasElement['getContext'];
  globalThis.Path2D ??= class {} as unknown as typeof Path2D;
}

function paint(boxes: readonly Box[], width: number, height: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(width * height * 4);
  for (const [left, top, boxWidth, boxHeight] of boxes) {
    for (let y = Math.round(top); y < Math.min(height, top + boxHeight); y++) {
      for (let x = Math.round(left); x < Math.min(width, left + boxWidth); x++) {
        data[(y * width + x) * 4 + 3] = 255;
      }
    }
  }
  return data;
}
