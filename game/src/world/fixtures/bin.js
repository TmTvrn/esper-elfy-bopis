// Dump bin heaped with loose items.

import { rectFrom } from '../../core/rect.js';

const ITEMS_PER_SQUARE_METER = 60;

export function bin(ctx, o) {
  const { b, rng } = ctx;
  const { x0, z0, x1, z1 } = rectFrom(o.from, o.to);
  b.box(x0, 0, z0, x1, 0.7, z1, 'fixture_base');
  const items = Math.floor((x1 - x0) * (z1 - z0) * ITEMS_PER_SQUARE_METER);
  for (let i = 0; i < items; i++) {
    const half = rng.range(0.05, 0.1);
    const x = rng.range(x0 + 0.1, x1 - 0.1);
    const y = 0.7 + rng.range(0, 0.18);
    const z = rng.range(z0 + 0.1, z1 - 0.1);
    b.product(x - half, y - half, z - half, x + half, y + half, z + half, o.value + rng.range(-0.1, 0.1));
  }
  b.solid(x0, 0, z0, x1, 0.85, z1);
}
