// A boxy parked car: body, cab and four wheels.

const WIDTH = 1.8;

/** Centered on (cx, cz). `longX` is true when the car points along x. */
export function car(ctx, cx, cz, longX) {
  const { b, rng, palette } = ctx;
  const gray = rng.pick(palette.list('cars'));
  const length = rng.range(4.2, 4.9);
  const shift = rng.range(-0.3, 0.3);
  const [hx, hz] = longX ? [length / 2, WIDTH / 2] : [WIDTH / 2, length / 2];
  const [cabX, cabZ] = longX ? [cx + shift, cz] : [cx, cz + shift];
  const [chx, chz] = longX ? [length / 4, WIDTH / 2 - 0.075] : [WIDTH / 2 - 0.075, length / 4];
  const [wx, wz] = longX ? [length * 0.33, WIDTH / 2] : [WIDTH / 2, length * 0.33];
  b.box(cx - hx, 0.3, cz - hz, cx + hx, 1.05, cz + hz, gray);
  b.box(cabX - chx, 1.05, cabZ - chz, cabX + chx, 1.6, cabZ + chz, gray - 0.07);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.box(cx + wx * sx - 0.3, 0, cz + wz * sz - 0.3, cx + wx * sx + 0.3, 0.6, cz + wz * sz + 0.3, 'tire');
    }
  }
  b.solid(cx - hx, 0, cz - hz, cx + hx, 1.6, cz + hz);
}
