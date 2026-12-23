// Play tubes: posts on a grid with crawl tubes at several heights, alternating direction.

import { rectFrom } from '../../core/rect.js';

function steps(from, to, grid) {
  if (!Number.isFinite(grid) || grid <= 0) throw new Error(`Invalid play_tubes grid step "${grid}"`);
  const list = [];
  for (let v = from; v <= to + 0.01; v += grid) list.push(v);
  return list;
}

export function playTubes(ctx, { from, to, levels = [1.4, 2.8, 4.2], grid = 2.3, tone = 'tube' }) {
  const { b } = ctx;
  const { x0, z0, x1, z1 } = rectFrom(from, to);
  const xs = steps(x0, x1, grid);
  const zs = steps(z0, z1, grid);
  if (!levels.length || !xs.length || !zs.length) return;
  const top = levels[levels.length - 1] + 1;
  for (const x of xs) {
    for (const z of zs) {
      b.box(x - 0.1, 0, z - 0.1, x + 0.1, top, z + 0.1, 'fixture_back');
      b.solid(x - 0.1, 0, z - 0.1, x + 0.1, top, z + 0.1);
    }
  }
  levels.forEach((y, level) => {
    if (level % 2 === 0) {
      for (const z of zs) b.box(xs[0], y, z - 0.45, xs[xs.length - 1], y + 0.9, z + 0.45, tone);
    } else {
      for (const x of xs) b.box(x - 0.45, y, zs[0], x + 0.45, y + 0.9, zs[zs.length - 1], tone);
    }
    // Junction cubes where tubes meet the posts, on alternating posts.
    xs.forEach((x, i) => zs.forEach((z, j) => {
      if ((i + j + level) % 2 === 0) b.box(x - 0.6, y - 0.1, z - 0.6, x + 0.6, y + 1.0, z + 0.6, 'display');
    }));
  });
}
