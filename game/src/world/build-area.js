// Builds one area from the layout: its plain boxes, its fixtures, and its named floor zone.

import { unionRect } from '../core/rect.js';

const FLOOR_PATCH = [0.005, 0.008]; // just above the base floor, just below the walkways

export function buildArea(ctx, area) {
  const { b } = ctx;
  b.area = area.name;
  for (const box of area.boxes ?? []) addBox(b, box);
  // Set pieces are made of simple shapes that nobody bumps into; `solids` are what bodies stop at.
  for (const s of area.shapes ?? []) b.shape(s.shape, s.at, s.size, s.value ?? 'display', { rotate: s.rotate, alpha: s.alpha });
  for (const [x0, z0, x1, z1, height = 3] of area.solids ?? []) b.solid(x0, 0, z0, x1, height, z1);

  // Every fixture gets the area's product value and profile unless it sets its own.
  const profile = ctx.profiles[area.profile ?? 'mixed'];
  const value = area.product_value ?? 0.75;
  let bounds = area.zone ?? null;
  for (const spec of area.fixtures ?? []) {
    const build = ctx.fixtures.get(spec.type);
    const taken = build(ctx, { value, ...spec, profile: spec.profile ? ctx.profiles[spec.profile] : profile });
    if (!area.zone) bounds = unionRect(bounds, taken);
  }
  if (!bounds) return;
  b.zone(area.name, area.kind, bounds);
  if (area.floor !== undefined) b.box(bounds[0], FLOOR_PATCH[0], bounds[1], bounds[2], FLOOR_PATCH[1], bounds[3], area.floor);
}

/** A plain box from the layout. See-through and ceiling-layer boxes are drawn on their own. */
function addBox(b, { name, from, to, value, collide = true, alpha = 1, layer }) {
  if (alpha < 1 || layer === 'ceiling') b.special(name, from, to, value, { alpha, ceiling: layer === 'ceiling' });
  else b.box(...from, ...to, value);
  if (collide) b.solid(...from, ...to);
}
