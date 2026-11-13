// Shelving: gondolas (double-sided runs that form the aisles), end caps and wall shelving.
// Sizes and gray values come from the layout's "shelving" settings.

import { Frame } from '../frame.js';
import { hangPegs, stockShelf } from '../stocking.js';
import { hangingSign } from './signs.js';

/**
 * One side of one bay: shelves with stock, or one low shelf and rows of peg hooks.
 * `bBack` is the back panel; `out` (+1 or -1) points from it toward the shopper.
 */
function baySide(ctx, f, { a0, run, bBack, out, depth, height, value, profile, peg, shelfValue }) {
  const { rng, cfg } = ctx;
  const levels = profile.levels.filter((y) => y < height - 0.2);
  const used = peg ? levels.slice(0, 1) : levels;
  used.forEach((y, i) => {
    const maxH = (used[i + 1] ?? (peg ? cfg.peg_rows[0] - 0.35 : height)) - y - 0.04;
    f.box(a0, y - 0.03, bBack, a0 + run, y, bBack + out * depth, shelfValue);
    stockShelf(f, rng, { a0, run, y, bFront: bBack + out * depth, into: -out, depth, maxH, value, profile });
  });
  if (peg) {
    for (const y of cfg.peg_rows) {
      if (y > height - 0.05) continue;
      hangPegs(f, rng, { a0, run, y, bBack, out, hookLength: depth - 0.08, value, profile, rodValue: shelfValue });
    }
  }
}

/** Shelving with a back panel on `b = 0`, facing +b. Used for wall runs and end caps. */
function singleSided(ctx, f, { length, depth, height, value, profile, pegs = true, header = false, tone = 'fixture_shelf' }) {
  const { rng, cfg } = ctx;
  const bays = Math.max(1, Math.round(length / cfg.bay));
  const bay = length / bays;
  f.box(0, 0, 0, length, height, 0.04, 'fixture_back');
  f.box(0, 0, 0, length, 0.12, depth, tone);
  for (let i = 0; i <= bays; i++) {
    const a = Math.min(i * bay, length - 0.03);
    f.box(a, 0, 0, a + 0.03, height, depth, 'fixture_back');
  }
  for (let i = 0; i < bays; i++) {
    const peg = pegs && rng.next() < profile.peg;
    baySide(ctx, f, { a0: i * bay + 0.03, run: bay - 0.03, bBack: 0.04, out: 1, depth: depth - 0.04, height, value, profile, peg, shelfValue: tone });
  }
  if (header) f.box(0, height, 0, length, height + cfg.header_height, 0.06, 'sign');
}

/**
 * A gondola: a double-sided run of bays with an end cap on each end and overstock on top.
 * It fills x..x+depth by z..z+length (axis "z"), or x..x+length by z..z+depth (axis "x").
 */
export function gondola(ctx, o) {
  const { b, rng, cfg } = ctx;
  const { x, z, axis = 'z', bays = cfg.bays, height = cfg.height, value, profile, top_stock = height >= 1.9 } = o;
  const D = cfg.depth;
  const L = bays * cfg.bay;
  const f = axis === 'x' ? Frame.along(b, x, z, '+x') : Frame.along(b, x + D, z, '+z');
  const spine = 0.04;
  const shelfDepth = D / 2 - spine;

  f.box(0, 0, 0, L, 0.12, D, 'fixture_shelf');
  f.box(0, 0, D / 2 - spine, L, height, D / 2 + spine, 'fixture_back');
  for (let i = 0; i <= bays; i++) {
    const a = Math.min(i * cfg.bay, L - 0.03);
    f.box(a, 0, 0, a + 0.03, height, D, 'fixture_back');
  }
  for (let i = 0; i < bays; i++) {
    const peg = rng.next() < (o.peg ?? profile.peg);
    const side = { a0: i * cfg.bay + 0.03, run: cfg.bay - 0.03, depth: shelfDepth, height, value, profile, peg, shelfValue: 'fixture_shelf' };
    baySide(ctx, f, { ...side, bBack: D / 2 - spine, out: -1 });
    baySide(ctx, f, { ...side, bBack: D / 2 + spine, out: 1 });
  }
  f.box(0, height, 0, L, height + 0.03, D, 'fixture_shelf');
  if (top_stock) {
    // Overstock cartons: bigger and darker than the stock below, so the sales shelves stay the focus.
    stockShelf(f, rng, { a0: 0, run: L, y: height + 0.03, bFront: 0, into: 1, depth: D, maxH: 0.42, value: value - 0.14, profile: ctx.profiles.overstock });
  }

  // End caps: featured stock, a shade lighter than the aisle, under a bright header.
  const cap = { length: D, depth: cfg.endcap_depth, height: Math.min(cfg.endcap_height, height), value: value + 0.05, profile, pegs: false, header: true, tone: 'fixture_base' };
  singleSided(ctx, f.turned(0, 0, 'left'), cap);
  singleSided(ctx, f.turned(L, D, 'right'), cap);
  f.solid(-cfg.endcap_depth, 0, 0, L + cfg.endcap_depth, height + cfg.header_height, D);

  const reach = cfg.endcap_depth + 0.6;
  return axis === 'x'
    ? [x - reach, z - cfg.aisle / 2, x + L + reach, z + D + cfg.aisle / 2]
    : [x - cfg.aisle / 2, z - reach, x + D + cfg.aisle / 2, z + L + reach];
}

/** Several gondolas side by side with aisles between them, plus a hanging sign over the front end. */
export function gondolaRow(ctx, o) {
  const { cfg } = ctx;
  const { count = 1, pitch = cfg.depth + cfg.aisle, axis = 'z' } = o;
  let bounds = null;
  for (let i = 0; i < count; i++) {
    const at = axis === 'x' ? { z: o.z + i * pitch } : { x: o.x + i * pitch };
    const profile = o.profiles?.[i] ? ctx.profiles[o.profiles[i]] : o.profile;
    bounds = union(bounds, gondola(ctx, { ...o, ...at, profile }));
  }
  if (o.sign !== false && axis === 'z') {
    const width = (count - 1) * pitch + cfg.depth;
    const length = (o.bays ?? cfg.bays) * cfg.bay;
    const z = o.sign === 'back' ? o.z + length + cfg.endcap_depth - 0.1 : o.z - cfg.endcap_depth + 0.1;
    hangingSign(ctx, { at: [o.x + width / 2, z], width: Math.max(width, 1.2), facing: o.sign === 'back' ? '+z' : '-z', y: [3.1, 3.8] });
  }
  return bounds;
}

/** Shelving against a wall. `from` is the low corner of the wall line; `facing` is the way it faces. */
export function wallRun(ctx, o) {
  const { b, rng, cfg } = ctx;
  const { from, length, facing, height = cfg.wall_height, depth = cfg.wall_depth, value, profile, top_stock = height >= 2.2 } = o;
  const f = Frame.facing(b, from[0], from[1], length, facing);
  singleSided(ctx, f, { length, depth, height, value, profile });
  f.box(0, height, 0, length, height + 0.03, depth, 'fixture_shelf');
  if (top_stock) {
    stockShelf(f, rng, { a0: 0, run: length, y: height + 0.03, bFront: depth, into: -1, depth: depth - 0.05, maxH: 0.42, value: value - 0.14, profile: ctx.profiles.overstock });
  }
  f.solid(0, 0, 0, length, height + 0.45, depth);
}

export function union(a, c) {
  if (!a) return c;
  if (!c) return a;
  return [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])];
}
