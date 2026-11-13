// Parking rows: painted stall lines, partly filled with boxy cars.

/**
 * Stalls line up along `along` ("x" or "z") from `origin` (x, z). Each stall runs `depth_dir`
 * (+1 or -1) along the other axis.
 */
export function parkingRow(ctx, d) {
  const { b, rng } = ctx;
  const { stall_width: w = 2.7, stall_depth: depth = 5.5, fill = 0.6, count } = d;
  const alongX = d.along === 'x';
  const [ox, oz] = d.origin;
  const far = depth * d.depth_dir;
  for (let i = 0; i <= count; i++) {
    const s = i * w;
    if (alongX) b.box(ox + s - 0.06, 0.005, oz, ox + s + 0.06, 0.012, oz + far, 'paint');
    else b.box(ox, 0.005, oz + s - 0.06, ox + far, 0.012, oz + s + 0.06, 'paint');
  }
  for (let i = 0; i < count; i++) {
    if (rng.next() >= fill) continue;
    const s = w * (i + 0.5);
    const d2 = far * 0.5 + rng.range(-0.3, 0.3);
    if (alongX) car(ctx, ox + s, oz + d2, false);
    else car(ctx, ox + d2, oz + s, true);
  }
}

function car(ctx, cx, cz, longX) {
  const { b, rng } = ctx;
  const cars = b.palette.cars;
  const value = rng.pick(cars);
  const length = rng.range(4.2, 4.9);
  const width = 1.8;
  const [hx, hz] = longX ? [length / 2, width / 2] : [width / 2, length / 2];
  const shift = rng.range(-0.3, 0.3);
  const [cabX, cabZ] = longX ? [cx + shift, cz] : [cx, cz + shift];
  const [chx, chz] = longX ? [length / 4, width / 2 - 0.075] : [width / 2 - 0.075, length / 4];
  b.box(cx - hx, 0.3, cz - hz, cx + hx, 1.05, cz + hz, value);
  b.box(cabX - chx, 1.05, cabZ - chz, cabX + chx, 1.6, cabZ + chz, value - 0.07);
  const [wx, wz] = longX ? [length * 0.33, width / 2] : [width / 2, length * 0.33];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.box(cx + wx * sx - 0.3, 0, cz + wz * sz - 0.3, cx + wx * sx + 0.3, 0.6, cz + wz * sz + 0.3, 'tire');
    }
  }
  b.solid(cx - hx, 0, cz - hz, cx + hx, 1.6, cz + hz);
}
