// The shared pieces of all shelving: one side of one bay, and a single-sided run of bays.

import { hangPegs } from '../stocking/hang-pegs.js';
import { stockShelf } from '../stocking/stock-shelf.js';

/**
 * One side of one bay: shelves with stock, or one low shelf and rows of peg hooks.
 * `bBack` is the back panel; `out` (+1 or -1) points from it toward the shopper.
 */
export function shelfBay(ctx, f, { a0, run, bBack, out, depth, height, value, profile, peg, shelfGray }) {
  const { rng, cfg } = ctx;
  const levels = profile.levels.filter((y) => y < height - 0.2);
  const used = peg ? levels.slice(0, 1) : levels;
  used.forEach((y, i) => {
    const maxH = (used[i + 1] ?? (peg ? cfg.peg_rows[0] - 0.35 : height)) - y - 0.04;
    f.box(a0, y - 0.03, bBack, a0 + run, y, bBack + out * depth, shelfGray);
    stockShelf(f, rng, { a0, run, y, bFront: bBack + out * depth, into: -out, depth, maxH, value, profile });
  });
  if (peg) {
    for (const y of cfg.peg_rows) {
      if (y > height - 0.05) continue;
      hangPegs(f, rng, { a0, run, y, bBack, out, hookLength: depth - 0.08, value, profile, rodGray: shelfGray });
    }
  }
  f.location(a0 + run / 2, bBack + out * (depth + 0.6), peg ? 'pegs' : 'shelves');
}

/** Shelving with a back panel on `b = 0`, facing +b. Used for wall runs and end caps. */
export function singleSidedRun(ctx, f, { length, depth, height, value, profile, pegs = true, header = false, gray = 'fixture_shelf' }) {
  const { rng, cfg } = ctx;
  const bays = Math.max(1, Math.round(length / cfg.bay));
  const bay = length / bays;
  f.box(0, 0, 0, length, height, 0.04, 'fixture_back');
  f.box(0, 0, 0, length, 0.12, depth, gray);
  for (let i = 0; i <= bays; i++) {
    const a = Math.min(i * bay, length - 0.03);
    f.box(a, 0, 0, a + 0.03, height, depth, 'fixture_back');
  }
  for (let i = 0; i < bays; i++) {
    const peg = pegs && rng.next() < profile.peg;
    shelfBay(ctx, f, {
      a0: i * bay + 0.03,
      run: bay - 0.03,
      bBack: 0.04,
      out: 1,
      depth: depth - 0.04,
      height,
      value,
      profile,
      peg,
      shelfGray: gray,
    });
  }
  if (header) f.box(0, height, 0, length, height + cfg.header_height, 0.06, 'sign');
}
