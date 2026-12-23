// Carded packages hanging on peg hooks.

const DEFAULT_CARD = { w: [0.1, 0.18], h: [0.14, 0.28] };
const MAX_CARDS_SHOWN = 4;

/**
 * A row of peg hooks. `bBack` is the pegboard; `out` (+1 or -1) points away from it.
 * Each hook shows up to four cards spread along its stocked length.
 */
export function hangPegs(f, rng, { a0, run, y, bBack, out, hookLength, value, profile, rodGray }) {
  const card = profile.card ?? DEFAULT_CARD;
  let at = a0 + 0.12;
  while (at < a0 + run - 0.1) {
    const w = rng.range(card.w[0], card.w[1]);
    const h = rng.range(card.h[0], card.h[1]);
    const thickness = rng.range(0.025, 0.05);
    const most = Math.floor(hookLength / thickness);
    const count = rng.int(Math.floor(most * 0.4), most);
    f.box(at - 0.005, y - 0.005, bBack, at + 0.005, y + 0.005, bBack + out * hookLength, rodGray);
    if (count > 0 && rng.next() >= profile.gap) {
      const v = value + 0.06 + rng.range(-profile.jitter, profile.jitter);
      const cards = Math.min(count, MAX_CARDS_SHOWN);
      const spread = thickness * count;
      for (let i = 0; i < cards; i++) {
        const b = bBack + out * (0.03 + spread - (spread * i) / cards);
        f.product(at - w / 2, y - 0.03 - h, b - out * 0.02, at + w / 2, y - 0.03, b, v);
      }
    }
    at += Math.max(w + 0.05, 0.2);
  }
}
