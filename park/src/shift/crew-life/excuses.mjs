// Excuses put together from the tables, and what each is worth. Plain: the same rng gives the same three.
import {EXCUSE, REACTION} from './lines-office.mjs'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const pick = (list, rng) => list[Math.floor(rng.next() * list.length)]

export function makeExcuse(rng) {
  const open = pick(EXCUSE.open, rng),
    cause = pick(EXCUSE.cause, rng),
    close = pick(EXCUSE.close, rng)
  return {
    text: `${open.text} ${cause.text}, ${close.text}`,
    delta: Math.round(clamp(1 + open.w + cause.w + close.w, 0.45, 1.75) * 100) / 100,
  }
}

/** Three to choose from, never all of a kind: one that helps, one that hardly matters, one that hurts. */
export function threeExcuses(rng) {
  const want = [d => d < 0.82, d => d >= 0.82 && d <= 1.12, d => d > 1.12],
    out = want.map(fits => {
      for (let i = 0; i < 200; i++) {
        const e = makeExcuse(rng)
        if (fits(e.delta)) return e
      }
      return makeExcuse(rng)
    })
  // shuffled, so the good one has to be read for
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export const reactionTo = (delta, rng) => {
  const r = REACTION.find(r => delta <= r.max)
  return {mood: r.mood, line: pick(r.lines, rng)}
}
