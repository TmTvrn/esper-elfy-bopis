// A pallet stacked with identical cases.

import { rectFrom } from '../../core/rect.js';

const CASE = { x: 0.4, y: 0.3, z: 0.3 };

export function pallet(ctx, o) {
  const { b, rng } = ctx;
  const { x0, z0, x1, z1 } = rectFrom(o.from, o.to);
  const layers = rng.int(3, 5);
  b.box(x0, 0, z0, x1, 0.15, z1, 'fixture_back');
  for (let layer = 0; layer < layers; layer++) {
    const y = 0.15 + CASE.y * layer;
    for (let x = x0 + 0.02; x + CASE.x <= x1; x += CASE.x) {
      for (let z = z0 + 0.02; z + CASE.z <= z1; z += CASE.z) {
        b.product(x, y, z, x + CASE.x - 0.01, y + CASE.y - 0.01, z + CASE.z - 0.01, o.value);
      }
    }
  }
  b.solid(x0, 0, z0, x1, 0.15 + CASE.y * layers, z1);
}
