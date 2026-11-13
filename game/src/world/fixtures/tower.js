// Stepped display with products on every step.

import { rectFrom } from '../../core/rect.js';
import { stockTop } from './stock-top.js';

const STEP_RISE = 0.45;
const STEP_INSET = 0.25;

export function tower(ctx, o) {
  const { b } = ctx;
  const { x0, z0, x1, z1 } = rectFrom(o.from, o.to);
  const steps = o.steps ?? 3;
  for (let step = 0; step < steps; step++) {
    const inset = STEP_INSET * step;
    const top = STEP_RISE * (step + 1);
    const value = o.value + 0.04 * step;
    const last = step === steps - 1;
    b.box(x0 + inset, 0, z0 + inset, x1 - inset, top, z1 - inset, 'fixture_base');
    stockTop(ctx, x0 + inset, z0 + inset, x1 - inset, last ? z1 - inset : z0 + inset + STEP_INSET, top, 0.35, value, o.profile);
    if (!last) stockTop(ctx, x0 + inset, z1 - inset - STEP_INSET, x1 - inset, z1 - inset, top, 0.35, value, o.profile);
  }
  b.solid(x0, 0, z0, x1, STEP_RISE * steps, z1);
}
