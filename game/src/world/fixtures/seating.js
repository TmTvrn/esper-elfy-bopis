// Cafeteria tables in a grid, four stools each.

const STOOLS = [[-0.5, 0.28], [1.05, 0.28], [0.28, -0.5], [0.28, 1.05]];

export function seating(ctx, { from, cols, rows, pitch = [2.8, 2.6] }) {
  const { b } = ctx;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const x = from[0] + c * pitch[0];
      const z = from[1] + r * pitch[1];
      b.box(x, 0.7, z, x + 0.9, 0.76, z + 0.9, 'furniture');
      b.box(x + 0.4, 0, z + 0.4, x + 0.5, 0.7, z + 0.5, 'fixture_back');
      for (const [sx, sz] of STOOLS) b.box(x + sx, 0, z + sz, x + sx + 0.35, 0.45, z + sz + 0.35, 'furniture');
      b.solid(x, 0, z, x + 0.9, 0.76, z + 0.9);
    }
  }
}
