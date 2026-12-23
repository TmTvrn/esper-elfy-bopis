// A two-level bike rack against a wall: bikes on the floor and a second row overhead.

import { Frame } from '../frame.js';

const DEPTH = 1.9;
const DECK = 1.5;

export function bikeRack(ctx, { from, length, facing, value }) {
  const { b, rng } = ctx;
  const f = Frame.facing(b, from[0], from[1], length, facing);
  f.box(0, 0, 0, length, 2.9, 0.05, 'fixture_back');
  f.box(0, DECK, 0, length, DECK + 0.06, DEPTH, 'fixture_shelf');
  for (let a = 0; a <= length; a += 2.4) f.box(a - 0.04, 0, DEPTH - 0.08, a + 0.04, DECK, DEPTH, 'fixture_back');
  for (const y of [0, DECK + 0.06]) {
    for (let a = 0.3; a < length - 0.2; a += 0.5) {
      const size = rng.range(0.75, 1.05);
      const v = value + rng.range(-0.1, 0.1);
      f.product(a, y + size * 0.35, 0.15, a + 0.1, y + size, 0.15 + size * 1.6, v); // frame
      f.product(a - 0.02, y, 0.15, a + 0.12, y + size * 0.62, 0.15 + size * 0.62, 'tire'); // rear wheel
      f.product(a - 0.02, y, 0.15 + size * 0.98, a + 0.12, y + size * 0.62, 0.15 + size * 1.6, 'tire'); // front wheel
    }
  }
  f.solid(0, 0, 0, length, 2.9, DEPTH);
}
