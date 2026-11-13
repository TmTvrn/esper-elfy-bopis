// Display table with a raised second tier in the middle.

import { rectFrom } from '../../core/rect.js';
import { stockTop } from './stock-top.js';

const INSET = 0.35;

export function table(ctx, o) {
  const { b } = ctx;
  const { x0, z0, x1, z1 } = rectFrom(o.from, o.to);
  b.box(x0, 0, z0, x1, 0.78, z1, 'fixture_base');
  stockTop(ctx, x0, z0, x1, z0 + INSET, 0.78, 0.3, o.value, o.profile);
  stockTop(ctx, x0, z1 - INSET, x1, z1, 0.78, 0.3, o.value, o.profile);
  b.box(x0 + INSET, 0.78, z0 + INSET, x1 - INSET, 1.15, z1 - INSET, 'fixture_base');
  stockTop(ctx, x0 + INSET, z0 + INSET, x1 - INSET, z1 - INSET, 1.15, 0.3, o.value + 0.05, o.profile);
  b.solid(x0, 0, z0, x1, 1.15, z1);
}
