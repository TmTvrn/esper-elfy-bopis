// A day kept while it runs, so that closing the page costs a few minutes and not the whole day.
// It is kept at the start of every part of the day but the first. Then nothing is half done: what that part has in store
// is set out right after, by the same code that sets it out in a day nobody left.
import {makeRng} from '../../core/seeded-rng.mjs'
import {MESSAGES} from '../crew-life/lines-messages.mjs'
import {PHASES} from './day-plan.mjs'

/** What a day is made of, by name. A new field that has to outlast a closed page belongs here; the rest is made again. */
export const KEPT = [
  't', 'n', 'no', 'phaseAt', 'phaseFrom', 'atWork', 'askedAt', 'gateAt', 'nextShopper', 'lateAt', 'lateCost', 'lastOffer',
  'orders', 'offers', 'cars', 'cart', 'hand', 'lit', 'chosen', 'fallen', 'guests', 'believed',
  'smile', 'stats', 'bills', 'incidents', 'damage', 'story', 'spree', 'longest', 'fastest', 'streak',
  'crew', 'mood', 'runners', 'messages', 'said', 'heard', 'gifts', 'sorries', 'coverAt', 'callAt', 'remarkAt', 'liftAt', 'pingAt',
] // prettier-ignore

/** The things a day points at but does not own, by a name that is the same tomorrow. */
function landmarks(world) {
  const out = new Map()
  for (const a of world.addresses) {
    out.set('shelf ' + a.key, a)
    if (a.lane) out.set('lane ' + a.key, a.lane)
  }
  for (const b of world.of('bay')) out.set('bay ' + b.tag, b)
  for (const list of Object.values(MESSAGES)) for (const m of list) out.set(`words ${m.from} ${m.text}`, m)
  return out
}

/** Any tangle of plain things as a flat list of rows; things that point at each other still do afterwards. */
export function flatten(root, marks = new Map()) {
  const names = new Map([...marks].map(([name, thing]) => [thing, name])),
    seen = new Map(),
    rows = []
  const put = v => {
    if (v === undefined) return {u: 1}
    if (typeof v === 'number' && !Number.isFinite(v)) return {x: String(v)}
    if (typeof v === 'function') throw Error('a function cannot be kept')
    if (v === null || typeof v !== 'object') return v
    if (names.has(v)) return {m: names.get(v)}
    if (!seen.has(v)) {
      const at = rows.push(null) - 1
      seen.set(v, at)
      rows[at] = Array.isArray(v)
        ? ['a', ...v.map(put)]
        : v instanceof Set
          ? ['s', ...[...v].map(put)]
          : v instanceof Map
            ? ['m', ...[...v].flat().map(put)]
            : ['o', ...Object.entries(v).flatMap(([k, w]) => [k, put(w)])]
    }
    return {r: seen.get(v)}
  }
  put(root)
  return rows
}
export function unfold(rows, marks = new Map()) {
  const made = rows.map(([kind]) => (kind === 'a' ? [] : kind === 's' ? new Set() : kind === 'm' ? new Map() : {}))
  const get = v => {
    if (v === null || typeof v !== 'object') return v
    if ('u' in v) return undefined
    if ('x' in v) return Number(v.x)
    const thing = 'm' in v ? marks.get(v.m) : made[v.r]
    if (!thing) throw Error(`${v.m ?? 'row ' + v.r} is not there any more`)
    return thing
  }
  rows.forEach(([kind, ...list], i) => {
    const to = made[i]
    if (kind === 'a') to.push(...list.map(get))
    else if (kind === 's') for (const v of list) to.add(get(v))
    else
      for (let n = 0; n < list.length; n += 2)
        if (kind === 'm') to.set(get(list[n]), get(list[n + 1]))
        else to[list[n]] = get(list[n + 1])
  })
  return made[0]
}

/** The day as it stands, as plain data. */
export function keepDay(day) {
  const {me} = day,
    state = Object.fromEntries(KEPT.map(k => [k, day[k]]))
  state.stock = [...day.ledger.rows.values()]
  state.walked = me.walked
  // In a lift or on the ramp there is no place to stand: such a day goes on from the clock-in machine.
  state.at = day.ride || me.ramp ? null : {l: me.l, x: me.x, z: me.z, yaw: me.yaw}
  return {
    number: day.week.number,
    weekday: day.weekday,
    seed: day.options.seed,
    phase: day.phase,
    clock: day.clock(),
    rows: flatten(state, landmarks(day.world)),
  }
}

/** The kept day, if there is one and it is a part of this week's day. */
export const keptOf = ({today, week}) => (today && today.number === week.number && today.weekday === week.day ? today : null)

/** Puts a kept day into one that has just been set out. Throws before it changes anything if the two do not fit. */
export function resumeDay(day, kept) {
  const {stock, walked, at, ...state} = unfold(kept.rows, landmarks(day.world)),
    {ledger, me} = day
  if (KEPT.some(k => !(k in state)) || !PHASES[state.phaseAt] || !Array.isArray(stock)) throw Error('a part of the day is missing')
  if (stock.some(r => !ledger.rows.has(r.key))) throw Error('the shelves have changed since')
  if (at && !day.world.levels[at.l] && day.world.levels[at.l] !== 0) throw Error('that floor is gone')
  for (const r of stock) Object.assign(ledger.of(r.key), r)
  const {cart} = day,
    believed = new Map([...day.believed, ...state.believed]) // a shelf that is new since then keeps its own
  Object.assign(day, state, {believed})
  me.walked = walked
  if (at) Object.assign(me, at, {y: day.world.levels[at.l]})
  else day.cart = {...cart, totes: state.cart.totes}
  day.clocked = true
  day.rng = makeRng((kept.seed * 31 + state.n) >>> 0)
  day.driver.reset(me, day.riding)
}
