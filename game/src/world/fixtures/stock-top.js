// Stocking the flat top of a table, step or platform.

import { Frame } from '../frame.js';
import { stockShelf } from '../stocking/stock-shelf.js';

/** Stock the surface from (x0, z0) to (x1, z1) at height `y`, front edge on the low-z side. */
export function stockTop(ctx, x0, z0, x1, z1, y, maxH, value, profile) {
  if (x1 - x0 < 0.3 || z1 - z0 < 0.15) return;
  const f = Frame.along(ctx.b, x0, z0, '+x');
  stockShelf(f, ctx.rng, { a0: 0, run: x1 - x0, y, bFront: 0, into: 1, depth: z1 - z0, maxH, value, profile });
}
