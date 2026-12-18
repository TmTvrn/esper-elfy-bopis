// Something big hung overhead on wires, like a display that floats above the shelves.

import { rectFrom } from '../../core/rect.js';

export function hanging(ctx, { from, to, y, tone = 'display' }) {
  const { b, ceiling } = ctx;
  const { x0, z0, x1, z1 } = rectFrom(from, to);
  const y0 = Math.min(y[0], y[1]);
  const y1 = Math.max(y[0], y[1]);
  b.box(x0, y0, z0, x1, y1, z1, tone);
  for (const hx of [x0 + 0.1, x1 - 0.1]) {
    for (const hz of [z0 + 0.1, z1 - 0.1]) {
      b.box(hx - 0.015, y1, hz - 0.015, hx + 0.015, ceiling, hz + 0.015, 'fixture_back');
    }
  }
}
