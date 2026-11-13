// Freestanding displays in open floor: tables, pallets, dump bins, stepped towers and big centerpieces.
// Each fills the rectangle from `from` to `to` (x, z).

import { Frame } from '../frame.js';
import { stockShelf } from '../stocking.js';

function rect(o) {
  return {
    x0: Math.min(o.from[0], o.to[0]), z0: Math.min(o.from[1], o.to[1]),
    x1: Math.max(o.from[0], o.to[0]), z1: Math.max(o.from[1], o.to[1]),
  };
}

/** Stock the top of a flat surface, front edge on the low-z side. */
function stockTop(ctx, x0, z0, x1, z1, y, maxH, value, profile) {
  if (x1 - x0 < 0.3 || z1 - z0 < 0.15) return;
  const f = Frame.along(ctx.b, x0, z0, '+x');
  stockShelf(f, ctx.rng, { a0: 0, run: x1 - x0, y, bFront: 0, into: 1, depth: z1 - z0, maxH, value, profile });
}

/** Display table with a raised second tier in the middle. */
export function table(ctx, o) {
  const { b } = ctx;
  const { x0, z0, x1, z1 } = rect(o);
  const inset = 0.35;
  b.box(x0, 0, z0, x1, 0.78, z1, 'fixture_base');
  stockTop(ctx, x0, z0, x1, z0 + inset, 0.78, 0.3, o.value, o.profile);
  stockTop(ctx, x0, z1 - inset, x1, z1, 0.78, 0.3, o.value, o.profile);
  b.box(x0 + inset, 0.78, z0 + inset, x1 - inset, 1.15, z1 - inset, 'fixture_base');
  stockTop(ctx, x0 + inset, z0 + inset, x1 - inset, z1 - inset, 1.15, 0.3, o.value + 0.05, o.profile);
  b.solid(x0, 0, z0, x1, 1.15, z1);
}

/** A pallet stacked with identical cases. */
export function pallet(ctx, o) {
  const { b, rng } = ctx;
  const { x0, z0, x1, z1 } = rect(o);
  const size = { x: 0.4, y: 0.3, z: 0.3 };
  const layers = rng.int(3, 5);
  b.box(x0, 0, z0, x1, 0.15, z1, 'fixture_back');
  for (let layer = 0; layer < layers; layer++) {
    const y = 0.15 + size.y * layer;
    for (let x = x0 + 0.02; x + size.x <= x1; x += size.x) {
      for (let z = z0 + 0.02; z + size.z <= z1; z += size.z) {
        b.product(x, y, z, x + size.x - 0.01, y + size.y - 0.01, z + size.z - 0.01, o.value);
      }
    }
  }
  b.solid(x0, 0, z0, x1, 0.15 + size.y * layers, z1);
}

/** Dump bin heaped with loose items. */
export function bin(ctx, o) {
  const { b, rng } = ctx;
  const { x0, z0, x1, z1 } = rect(o);
  b.box(x0, 0, z0, x1, 0.7, z1, 'fixture_base');
  const items = Math.floor((x1 - x0) * (z1 - z0) * 60);
  for (let i = 0; i < items; i++) {
    const half = rng.range(0.05, 0.1);
    const x = rng.range(x0 + 0.1, x1 - 0.1);
    const y = 0.7 + rng.range(0, 0.18);
    const z = rng.range(z0 + 0.1, z1 - 0.1);
    b.product(x - half, y - half, z - half, x + half, y + half, z + half, o.value + rng.range(-0.1, 0.1));
  }
  b.solid(x0, 0, z0, x1, 0.85, z1);
}

/** Stepped display with products on every step. */
export function tower(ctx, o) {
  const { b } = ctx;
  const { x0, z0, x1, z1 } = rect(o);
  const steps = o.steps ?? 3;
  for (let step = 0; step < steps; step++) {
    const inset = 0.25 * step;
    const top = 0.45 * (step + 1);
    b.box(x0 + inset, 0, z0 + inset, x1 - inset, top, z1 - inset, 'fixture_base');
    const last = step === steps - 1;
    stockTop(ctx, x0 + inset, z0 + inset, x1 - inset, last ? z1 - inset : z0 + inset + 0.25, top, 0.35, o.value + 0.04 * step, o.profile);
    if (!last) stockTop(ctx, x0 + inset, z1 - inset - 0.25, x1 - inset, z1 - inset, top, 0.35, o.value + 0.04 * step, o.profile);
  }
  b.solid(x0, 0, z0, x1, 0.45 * steps, z1);
}

/** A big centerpiece: a dark plinth with a near-white shape that tapers as it rises. A local landmark. */
export function display(ctx, o) {
  const { b } = ctx;
  const { x0, z0, x1, z1 } = rect(o);
  const { height = 3.5, tiers = 3, tone = 'display' } = o;
  b.box(x0, 0, z0, x1, 0.5, z1, 'fixture_base');
  const rise = (height - 0.5) / tiers;
  for (let tier = 0; tier < tiers; tier++) {
    const inset = 0.15 + (Math.min(x1 - x0, z1 - z0) / 2 - 0.3) * (tier / tiers);
    b.box(x0 + inset, 0.5 + rise * tier, z0 + inset, x1 - inset, 0.5 + rise * (tier + 1), z1 - inset, tone);
  }
  b.solid(x0, 0, z0, x1, height, z1);
}
