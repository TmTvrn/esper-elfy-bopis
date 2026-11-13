// One-off pieces that make areas recognizable: checkout lanes, bike racks, cafeteria seating,
// the band's stage, play tubes, and plain repeated boxes.

import { Frame } from '../frame.js';

/** The same box repeated in a line: lockers, arcade cabinets, beds, sign posts. */
export function row(ctx, { from, size, step, count, value, collide = true }) {
  const { b } = ctx;
  for (let i = 0; i < count; i++) {
    const x = from[0] + step[0] * i;
    const z = from[2] + step[1] * i;
    b.box(x, from[1], z, x + size[0], from[1] + size[1], z + size[2], value);
    if (collide) b.solid(x, from[1], z, x + size[0], from[1] + size[1], z + size[2]);
  }
}

/** Checkout lanes side by side: belt counter, register, numbered light and an impulse rack. */
export function checkoutRow(ctx, { x, z, count, pitch = 3, value, profile }) {
  const { b, rng } = ctx;
  for (let i = 0; i < count; i++) {
    const x0 = x + i * pitch;
    b.box(x0, 0, z, x0 + 0.9, 0.9, z + 3.4, 'counter');
    b.box(x0 + 0.1, 0.9, z + 0.3, x0 + 0.8, 0.93, z + 2.2, 'fixture_back'); // belt
    b.box(x0 + 0.15, 0.9, z + 2.5, x0 + 0.75, 1.35, z + 3.1, 'fixture_shelf'); // register
    b.box(x0 + 0.42, 0.9, z + 3.2, x0 + 0.48, 2.7, z + 3.26, 'fixture_back'); // light pole
    b.box(x0 + 0.25, 2.7, z + 3.03, x0 + 0.65, 3.1, z + 3.43, 'sign'); // lane light
    b.solid(x0, 0, z, x0 + 0.9, 1.35, z + 3.4);
    // Impulse rack along the queue: three shelves of small things.
    const rx = x0 + 0.9;
    b.box(rx, 0, z + 3.6, rx + 0.3, 1.3, z + 5.4, 'fixture_back');
    for (const y of [0.35, 0.7, 1.05]) {
      b.box(rx + 0.3, y - 0.03, z + 3.6, rx + 0.5, y, z + 5.4, 'fixture_shelf');
      for (let s = z + 3.63; s < z + 5.3; s += 0.15) {
        if (rng.next() < 0.9) b.product(rx + 0.31, y, s, rx + 0.49, y + rng.range(0.1, 0.22), s + 0.13, value + rng.range(-0.08, 0.08));
      }
    }
    b.solid(rx, 0, z + 3.6, rx + 0.5, 1.3, z + 5.4);
  }
}

/** A two-level bike rack against a wall: bikes on the floor and a second row overhead. */
export function bikeRack(ctx, { from, length, facing, value }) {
  const { b, rng } = ctx;
  const f = Frame.facing(b, from[0], from[1], length, facing);
  const depth = 1.9;
  f.box(0, 0, 0, length, 2.9, 0.05, 'fixture_back');
  f.box(0, 1.5, 0, length, 1.56, depth, 'fixture_shelf');
  for (let a = 0; a <= length; a += 2.4) f.box(a - 0.04, 0, depth - 0.08, a + 0.04, 1.5, depth, 'fixture_back');
  for (const y of [0, 1.56]) {
    for (let a = 0.3; a < length - 0.2; a += 0.5) {
      const size = rng.range(0.75, 1.05);
      const v = value + rng.range(-0.1, 0.1);
      f.product(a, y + size * 0.35, 0.15, a + 0.1, y + size, 0.15 + size * 1.6, v); // frame
      f.product(a - 0.02, y, 0.15, a + 0.12, y + size * 0.62, 0.15 + size * 0.62, 0.2); // rear wheel
      f.product(a - 0.02, y, 0.15 + size * 0.98, a + 0.12, y + size * 0.62, 0.15 + size * 1.6, 0.2); // front wheel
    }
  }
  f.solid(0, 0, 0, length, 2.9, depth);
}

/** Cafeteria tables in a grid, four stools each. */
export function seating(ctx, { from, cols, rows, pitch = [2.8, 2.6] }) {
  const { b } = ctx;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const x = from[0] + c * pitch[0];
      const z = from[1] + r * pitch[1];
      b.box(x, 0.7, z, x + 0.9, 0.76, z + 0.9, 'furniture');
      b.box(x + 0.4, 0, z + 0.4, x + 0.5, 0.7, z + 0.5, 'fixture_back');
      for (const [sx, sz] of [[-0.5, 0.28], [1.05, 0.28], [0.28, -0.5], [0.28, 1.05]]) {
        b.box(x + sx, 0, z + sz, x + sx + 0.35, 0.45, z + sz + 0.35, 'furniture');
      }
      b.solid(x, 0, z, x + 0.9, 0.76, z + 0.9);
    }
  }
}

/** A raised stage with a backdrop and a band standing on it. */
export function stage(ctx, { from, to, height = 0.8, band = 3 }) {
  const { b } = ctx;
  const [x0, z0] = from;
  const [x1, z1] = to;
  b.box(x0, 0, z0, x1, height, z1, 'fixture_base');
  b.box(x0, height, z1 - 0.2, x1, height + 3.4, z1, 'fixture_back');
  const gap = (x1 - x0) / band;
  for (let i = 0; i < band; i++) {
    const x = x0 + gap * (i + 0.5);
    const z = (z0 + z1) / 2;
    b.box(x - 0.45, height, z - 0.4, x + 0.45, height + 1.5, z + 0.4, 'display'); // body
    b.box(x - 0.55, height + 1.5, z - 0.5, x + 0.55, height + 2.4, z + 0.5, 'display'); // big head
  }
  b.solid(x0, 0, z0, x1, height + 3.4, z1);
}

/** Play tubes: posts on a grid with crawl tubes at several heights, alternating direction. */
export function playTubes(ctx, { from, to, levels = [1.4, 2.8, 4.2], grid = 2.3, tone = 'tube' }) {
  const { b } = ctx;
  const [x0, z0] = from;
  const [x1, z1] = to;
  const xs = [];
  const zs = [];
  for (let x = x0; x <= x1 + 0.01; x += grid) xs.push(x);
  for (let z = z0; z <= z1 + 0.01; z += grid) zs.push(z);
  const top = levels[levels.length - 1] + 1;
  for (const x of xs) {
    for (const z of zs) {
      b.box(x - 0.1, 0, z - 0.1, x + 0.1, top, z + 0.1, 'fixture_back');
      b.solid(x - 0.1, 0, z - 0.1, x + 0.1, top, z + 0.1);
    }
  }
  levels.forEach((y, level) => {
    if (level % 2 === 0) {
      for (const z of zs) b.box(xs[0], y, z - 0.45, xs[xs.length - 1], y + 0.9, z + 0.45, tone);
    } else {
      for (const x of xs) b.box(x - 0.45, y, zs[0], x + 0.45, y + 0.9, zs[zs.length - 1], tone);
    }
    // Junction cubes where tubes meet the posts.
    for (const x of xs) for (const z of zs) if ((xs.indexOf(x) + zs.indexOf(z) + level) % 2 === 0) b.box(x - 0.6, y - 0.1, z - 0.6, x + 0.6, y + 1.0, z + 0.6, 'display');
  });
}
