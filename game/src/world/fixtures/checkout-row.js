// Checkout lanes side by side: belt counter, register, lane light and an impulse rack.

const IMPULSE_SHELVES = [0.35, 0.7, 1.05];

export function checkoutRow(ctx, { x, z, count, pitch = 3, value }) {
  for (let i = 0; i < count; i++) lane(ctx, x + i * pitch, z, value);
}

function lane(ctx, x, z, value) {
  const { b } = ctx;
  b.box(x, 0, z, x + 0.9, 0.9, z + 3.4, 'counter');
  b.box(x + 0.1, 0.9, z + 0.3, x + 0.8, 0.93, z + 2.2, 'fixture_back'); // belt
  b.box(x + 0.15, 0.9, z + 2.5, x + 0.75, 1.35, z + 3.1, 'fixture_shelf'); // register
  b.box(x + 0.42, 0.9, z + 3.2, x + 0.48, 2.7, z + 3.26, 'fixture_back'); // light pole
  b.box(x + 0.25, 2.7, z + 3.03, x + 0.65, 3.1, z + 3.43, 'sign'); // lane light
  b.solid(x, 0, z, x + 0.9, 1.35, z + 3.4);
  impulseRack(ctx, x + 0.9, z + 3.6, value);
}

/** Three shelves of small things along the queue. */
function impulseRack(ctx, x, z, value) {
  const { b, rng } = ctx;
  b.box(x, 0, z, x + 0.3, 1.3, z + 1.8, 'fixture_back');
  for (const y of IMPULSE_SHELVES) {
    b.box(x + 0.3, y - 0.03, z, x + 0.5, y, z + 1.8, 'fixture_shelf');
    for (let s = z + 0.03; s < z + 1.7; s += 0.15) {
      if (rng.next() < 0.9) b.product(x + 0.31, y, s, x + 0.49, y + rng.range(0.1, 0.22), s + 0.13, value + rng.range(-0.08, 0.08));
    }
  }
  b.solid(x, 0, z, x + 0.5, 1.3, z + 1.8);
}
