// A growing list of boxes packed into one typed array: 7 numbers each
// (center x y z, size x y z, gray value). Cheap to fill, and ready to hand to the renderer.

export const BOX_STRIDE = 7;
const MIN_SIZE = 0.002;

export class BoxBatch {
  constructor(capacity = 1024) {
    const cap = Math.max(1, Number.isFinite(capacity) ? Math.floor(capacity) : 1024);
    this.data = new Float32Array(cap * BOX_STRIDE);
    this.count = 0;
  }

  /** Add the box between two opposite corners. */
  add(x0, y0, z0, x1, y1, z1, gray) {
    if ((this.count + 1) * BOX_STRIDE > this.data.length) {
      const bigger = new Float32Array(this.data.length * 2);
      bigger.set(this.data);
      this.data = bigger;
    }
    const d = this.data;
    const o = this.count++ * BOX_STRIDE;
    d[o] = (x0 + x1) / 2;
    d[o + 1] = (y0 + y1) / 2;
    d[o + 2] = (z0 + z1) / 2;
    d[o + 3] = Math.max(Math.abs(x1 - x0), MIN_SIZE);
    d[o + 4] = Math.max(Math.abs(y1 - y0), MIN_SIZE);
    d[o + 5] = Math.max(Math.abs(z1 - z0), MIN_SIZE);
    d[o + 6] = Number.isFinite(gray) ? Math.min(Math.max(gray, 0), 1) : 0;
  }
}
