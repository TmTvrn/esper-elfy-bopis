// A row of parking stalls: painted lines, partly filled with cars.

import { car } from './car.js';

/**
 * Stalls line up along `along` ("x" or "z") from `origin` (x, z). Each stall runs `depth_dir`
 * (+1 or -1) along the other axis.
 */
export function parkingRow(ctx, o) {
  const { b, rng } = ctx;
  const { stall_width: w = 2.7, stall_depth: depth = 5.5, fill = 0.6, count } = o;
  const alongX = o.along === 'x';
  const [ox, oz] = o.origin;
  const far = depth * o.depth_dir;
  for (let i = 0; i <= count; i++) {
    const s = i * w;
    if (alongX) b.box(ox + s - 0.06, 0.005, oz, ox + s + 0.06, 0.012, oz + far, 'paint');
    else b.box(ox, 0.005, oz + s - 0.06, ox + far, 0.012, oz + s + 0.06, 'paint');
  }
  for (let i = 0; i < count; i++) {
    if (rng.next() >= fill) continue;
    const s = w * (i + 0.5);
    const d = far * 0.5 + rng.range(-0.3, 0.3);
    if (alongX) car(ctx, ox + s, oz + d, false);
    else car(ctx, ox + d, oz + s, true);
  }
}
