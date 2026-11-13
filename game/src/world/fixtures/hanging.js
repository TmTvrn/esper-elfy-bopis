// Something big hung overhead on wires, like a display that floats above the shelves.

export function hanging(ctx, { from, to, y, tone = 'display' }) {
  const { b, ceiling } = ctx;
  b.box(from[0], y[0], from[1], to[0], y[1], to[1], tone);
  for (const hx of [from[0] + 0.1, to[0] - 0.1]) {
    for (const hz of [from[1] + 0.1, to[1] - 0.1]) {
      b.box(hx - 0.015, y[1], hz - 0.015, hx + 0.015, ceiling, hz + 0.015, 'fixture_back');
    }
  }
}
