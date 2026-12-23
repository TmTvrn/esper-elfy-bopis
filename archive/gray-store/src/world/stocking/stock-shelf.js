// Putting products on a shelf. A product profile (layout profiles file) sets how a department's
// stock looks: package sizes, shelf spacing, how much hangs on hooks, how full it is.

/**
 * Fill one shelf with facings. Each facing is one product, drawn as a single block as deep as the
 * row of identical packages behind it. `bFront` is the shelf's front edge; `into` (+1 or -1) points
 * from the front edge to the back of the shelf.
 */
export function stockShelf(f, rng, { a0, run, y, bFront, into, depth, maxH, value, profile }) {
  const end = a0 + run - 0.02;
  let at = a0 + 0.02;
  while (true) {
    const w = rng.range(profile.w[0], profile.w[1]);
    if (!Number.isFinite(w) || w <= 0 || at + w > end) break;
    if (rng.next() >= profile.gap) {
      const h = Math.min(rng.range(profile.h[0], profile.h[1]), maxH);
      const d = Math.min(rng.range(profile.d[0], profile.d[1]), depth);
      if (Number.isFinite(d) && d > 0) {
        const fits = Math.max(1, Math.floor(depth / d));
        const count = rng.next() < profile.full ? fits : rng.int(1, fits);
        const v = value + rng.range(-profile.jitter, profile.jitter);
        f.product(at + 0.01, y, bFront + into * 0.01, at + w - 0.01, y + h, bFront + into * d * count, v);
      }
    }
    at += w;
  }
}
