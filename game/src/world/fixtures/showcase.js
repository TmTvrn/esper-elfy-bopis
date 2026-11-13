// A glass display case on a plinth with a lit scene inside and an optional sign board on top.
// Used for the big set pieces: aquarium, cavern, theater, terrarium.

import { rectFrom } from '../../core/rect.js';

export function showcase(ctx, o) {
  const { b } = ctx;
  const { x0, z0, x1, z1 } = rectFrom(o.from, o.to);
  const { base = 1, glass = 2.6, header = 0.8, name = 'Showcase' } = o;
  const top = base + glass;
  b.box(x0, 0, z0, x1, base, z1, 'fixture_base');
  // The scene inside: a low mound and a taller piece, both bright.
  b.box(x0 + 0.5, base, z0 + 0.5, x1 - 0.5, base + glass * 0.25, z1 - 0.5, 'display');
  b.box((x0 + x1) / 2 - 0.6, base, (z0 + z1) / 2 - 0.5, (x0 + x1) / 2 + 0.6, base + glass * 0.7, (z0 + z1) / 2 + 0.5, 'display');
  b.special(`${name} glass`, [x0 + 0.1, base, z0 + 0.1], [x1 - 0.1, top, z1 - 0.1], 'glass', { alpha: 0.3 });
  if (header > 0) b.box(x0, top, z0, x1, top + header, z1, 'sign');
  b.solid(x0, 0, z0, x1, top + header, z1);
}
