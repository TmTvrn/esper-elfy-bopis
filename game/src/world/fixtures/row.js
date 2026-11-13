// The same box repeated in a line: lockers, arcade cabinets, beds, sign posts, stock racks.

/** `from` is [x, y, z]; `size` is [x, y, z]; `step` is the [x, z] move between copies. */
export function row(ctx, { from, size, step, count, value, collide = true }) {
  const { b } = ctx;
  for (let i = 0; i < count; i++) {
    const x = from[0] + step[0] * i;
    const z = from[2] + step[1] * i;
    b.box(x, from[1], z, x + size[0], from[1] + size[1], z + size[2], value);
    if (collide) b.solid(x, from[1], z, x + size[0], from[1] + size[1], z + size[2]);
  }
}
