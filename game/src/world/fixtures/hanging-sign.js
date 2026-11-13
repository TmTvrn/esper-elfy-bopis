// A bright board hung from the ceiling that marks a department from far away.

/** The board spans `width` across the way it faces. */
export function hangingSign(ctx, { at, width = 4, facing = '-z', y = [4.3, 5.1], tone = 'sign' }) {
  const { b, ceiling } = ctx;
  const [x, z] = at;
  const half = width / 2;
  const alongX = facing === '+z' || facing === '-z';
  const [x0, x1, z0, z1] = alongX ? [x - half, x + half, z - 0.05, z + 0.05] : [x - 0.05, x + 0.05, z - half, z + half];
  b.box(x0, y[0], z0, x1, y[1], z1, tone);
  for (const t of [0.15, 0.85]) {
    const hx = alongX ? x0 + width * t : x;
    const hz = alongX ? z : z0 + width * t;
    b.box(hx - 0.02, y[1], hz - 0.02, hx + 0.02, ceiling, hz + 0.02, 'fixture_back');
  }
}
