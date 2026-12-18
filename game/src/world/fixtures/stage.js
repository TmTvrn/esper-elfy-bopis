// A raised stage with a backdrop and a band standing on it.

import { rectFrom } from '../../core/rect.js';

export function stage(ctx, { from, to, height = 0.8, band = 3 }) {
  const { b } = ctx;
  const { x0, z0, x1, z1 } = rectFrom(from, to);
  b.box(x0, 0, z0, x1, height, z1, 'fixture_base');
  b.box(x0, height, z1 - 0.2, x1, height + 3.4, z1, 'fixture_back');
  const gap = (x1 - x0) / band;
  const z = (z0 + z1) / 2;
  for (let i = 0; i < band; i++) {
    const x = x0 + gap * (i + 0.5);
    b.box(x - 0.45, height, z - 0.4, x + 0.45, height + 1.5, z + 0.4, 'display'); // body
    b.box(x - 0.55, height + 1.5, z - 0.5, x + 0.55, height + 2.4, z + 0.5, 'display'); // big head
  }
  b.solid(x0, 0, z0, x1, height + 3.4, z1);
}
