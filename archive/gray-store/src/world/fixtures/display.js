// A big centerpiece: a dark plinth with a near-white shape that tapers as it rises. A local landmark.

import { rectFrom } from '../../core/rect.js';

const PLINTH = 0.5;

export function display(ctx, o) {
  const { b } = ctx;
  const { x0, z0, x1, z1 } = rectFrom(o.from, o.to);
  const { height = 3.5, tiers = 3, tone = 'display' } = o;
  b.box(x0, 0, z0, x1, PLINTH, z1, 'fixture_base');
  const rise = (height - PLINTH) / tiers;
  for (let tier = 0; tier < tiers; tier++) {
    const inset = 0.15 + (Math.min(x1 - x0, z1 - z0) / 2 - 0.3) * (tier / tiers);
    b.box(x0 + inset, PLINTH + rise * tier, z0 + inset, x1 - inset, PLINTH + rise * (tier + 1), z1 - inset, tone);
  }
  b.solid(x0, 0, z0, x1, height, z1);
}
