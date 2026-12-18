// A gondola: a double-sided run of shelving bays with an end cap on each end and overstock on top.
// Rows of gondolas form the aisles.

import { Frame } from '../frame.js';
import { stockShelf } from '../stocking/stock-shelf.js';
import { shelfBay, singleSidedRun } from './shelf-bay.js';

const SPINE = 0.04; // half the thickness of the back panel between the two sides

/**
 * Fills x..x+depth by z..z+length (axis "z"), or x..x+length by z..z+depth (axis "x").
 * Returns the floor rectangle it takes up, including half an aisle around it.
 */
export function gondola(ctx, o) {
  const { b, rng, cfg } = ctx;
  const { x, z, axis = 'z', bays = cfg.bays, height = cfg.height, value, profile, top_stock: topStock = height >= 1.9 } = o;
  const D = cfg.depth;
  const L = bays * cfg.bay;
  const f = axis === 'x' ? Frame.along(b, x, z, '+x') : Frame.along(b, x + D, z, '+z');

  f.box(0, 0, 0, L, 0.12, D, 'fixture_shelf');
  f.box(0, 0, D / 2 - SPINE, L, height, D / 2 + SPINE, 'fixture_back');
  for (let i = 0; i <= bays; i++) {
    const a = Math.min(i * cfg.bay, L - 0.03);
    f.box(a, 0, 0, a + 0.03, height, D, 'fixture_back');
  }
  for (let i = 0; i < bays; i++) {
    const peg = rng.next() < (o.peg ?? profile.peg);
    const side = {
      a0: i * cfg.bay + 0.03,
      run: cfg.bay - 0.03,
      depth: D / 2 - SPINE,
      height,
      value,
      profile,
      peg,
      shelfGray: 'fixture_shelf',
    };
    shelfBay(ctx, f, { ...side, bBack: D / 2 - SPINE, out: -1 });
    shelfBay(ctx, f, { ...side, bBack: D / 2 + SPINE, out: 1 });
  }
  f.box(0, height, 0, L, height + 0.03, D, 'fixture_shelf');
  if (topStock) {
    // Overstock cartons: bigger and darker than the stock below, so the sales shelves stay the focus.
    stockShelf(f, rng, {
      a0: 0,
      run: L,
      y: height + 0.03,
      bFront: 0,
      into: 1,
      depth: D,
      maxH: 0.42,
      value: value - 0.14,
      profile: ctx.profiles.overstock,
    });
  }

  // End caps: featured stock, a shade lighter than the aisle, under a bright header.
  const cap = {
    length: D,
    depth: cfg.endcap_depth,
    height: Math.min(cfg.endcap_height, height),
    value: value + 0.05,
    profile,
    pegs: false,
    header: true,
    gray: 'fixture_base',
  };
  singleSidedRun(ctx, f.turned(0, 0, 'left'), cap);
  singleSidedRun(ctx, f.turned(L, D, 'right'), cap);
  f.solid(-cfg.endcap_depth, 0, 0, L + cfg.endcap_depth, height + cfg.header_height, D);

  const reach = cfg.endcap_depth + 0.6;
  return axis === 'x'
    ? [x - reach, z - cfg.aisle / 2, x + L + reach, z + D + cfg.aisle / 2]
    : [x - cfg.aisle / 2, z - reach, x + D + cfg.aisle / 2, z + L + reach];
}
