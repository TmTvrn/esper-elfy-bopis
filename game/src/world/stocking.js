// Putting products on shelves and peg hooks. A product profile (layout "profiles") sets how a
// department's stock looks: package sizes, shelf spacing, how much hangs on hooks, how full it is.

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
    if (at + w > end) break;
    if (rng.next() >= profile.gap) {
      const h = Math.min(rng.range(profile.h[0], profile.h[1]), maxH);
      const d = Math.min(rng.range(profile.d[0], profile.d[1]), depth);
      const fits = Math.max(1, Math.floor(depth / d));
      const count = rng.next() < profile.full ? fits : rng.int(1, fits);
      const v = value + rng.range(-profile.jitter, profile.jitter);
      f.product(at + 0.01, y, bFront + into * 0.01, at + w - 0.01, y + h, bFront + into * d * count, v);
    }
    at += w;
  }
}

/**
 * A row of peg hooks with carded packages hanging on them. `bBack` is the pegboard; `out` (+1 or -1)
 * points away from it. Each hook shows up to four cards.
 */
export function hangPegs(f, rng, { a0, run, y, bBack, out, hookLength, value, profile, rodValue }) {
  const card = profile.card ?? { w: [0.1, 0.18], h: [0.14, 0.28] };
  let at = a0 + 0.12;
  while (at < a0 + run - 0.1) {
    const w = rng.range(card.w[0], card.w[1]);
    const h = rng.range(card.h[0], card.h[1]);
    const thickness = rng.range(0.025, 0.05);
    const most = Math.floor(hookLength / thickness);
    const count = rng.int(Math.floor(most * 0.4), most);
    f.box(at - 0.005, y - 0.005, bBack, at + 0.005, y + 0.005, bBack + out * hookLength, rodValue);
    if (count > 0 && rng.next() >= profile.gap) {
      // A few thin cards spread along the stocked part of the hook read as a hanging stack.
      const v = value + 0.06 + rng.range(-profile.jitter, profile.jitter);
      const cards = Math.min(count, 4);
      const spread = thickness * count;
      for (let i = 0; i < cards; i++) {
        const b = bBack + out * (0.03 + spread - (spread * i) / cards);
        f.product(at - w / 2, y - 0.03 - h, b - out * 0.02, at + w / 2, y - 0.03, b, v);
      }
    }
    at += Math.max(w + 0.05, 0.2);
  }
}
