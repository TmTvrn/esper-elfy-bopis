// Shelving against a wall.

import { Frame } from '../frame.js';
import { stockShelf } from '../stocking/stock-shelf.js';
import { singleSidedRun } from './shelf-bay.js';

/** `from` is the low corner of the wall line (x, z); `facing` is the way the shelves face. */
export function wallRun(ctx, o) {
  const { b, rng, cfg } = ctx;
  const { from, length, facing, height = cfg.wall_height, depth = cfg.wall_depth, value, profile, top_stock: topStock = height >= 2.2 } = o;
  const f = Frame.facing(b, from[0], from[1], length, facing);
  singleSidedRun(ctx, f, { length, depth, height, value, profile });
  f.box(0, height, 0, length, height + 0.03, depth, 'fixture_shelf');
  if (topStock) {
    stockShelf(f, rng, {
      a0: 0,
      run: length,
      y: height + 0.03,
      bFront: depth,
      into: -1,
      depth: depth - 0.05,
      maxH: 0.42,
      value: value - 0.14,
      profile: ctx.profiles.overstock,
    });
  }
  f.solid(0, 0, 0, length, height + 0.45, depth);
}
