// Builds one area from the layout: its plain boxes, its fixtures, and its named floor zone.

import { unionRect } from '../core/rect.js';

const FLOOR_PATCH = [0.005, 0.008]; // just above the base floor, just below the walkways

function resolveProfile(profiles, name) {
  const found = profiles?.[name];
  if (!found) throw new Error(`Unknown stock profile "${name}"`);
  return found;
}

export function buildArea(ctx, area) {
  const { b } = ctx;
  b.area = area.name;
  for (const box of area.boxes ?? []) addBox(b, box);

  // Every fixture gets the area's product value and profile unless it sets its own.
  const profile = area.profile != null
    ? resolveProfile(ctx.profiles, area.profile)
    : ctx.profiles?.mixed;
  const value = area.product_value ?? 0.75;
  let bounds = area.zone ?? null;
  for (const spec of area.fixtures ?? []) {
    const build = ctx.fixtures.get(spec.type);
    const specProfile = spec.profile != null
      ? resolveProfile(ctx.profiles, spec.profile)
      : profile;
    const taken = build(ctx, { value, ...spec, profile: specProfile });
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
