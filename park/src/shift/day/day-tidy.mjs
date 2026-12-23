// Closing time: a few things guests thought better of lie at the packing bench. Whoever has a minute takes them home, one by one.
// Nobody has to. It pays a little, and it needs what the whole day was about: knowing where a shelf is.
import {near} from '../sim/work-terms.mjs'
import {sizeOf} from './day-orders.mjs'
import {PLAN} from './day-plan.mjs'

/** Some small things from the ground floor, off their shelves since this afternoon. */
export function leaveThings(day) {
  const {rng, ledger, world, signs} = day,
    at = world.of('bench')[0],
    list = world.addresses.filter(
      a =>
        a.l === '0' &&
        a.temp === 'ambient' &&
        sizeOf(a) !== 'L' &&
        ledger.shelf(a.key) > 1 &&
        Math.hypot(a.x - at.x, a.z - at.z) < PLAN.tidy.within,
    )
  while (day.leftovers.length < PLAN.tidy.things && list.length) {
    const [a] = list.splice(rng.int(0, list.length - 1), 1)
    if (ledger.fromShelf(a.key, 1)) day.leftovers.push(a)
  }
  if (!day.leftovers.length) return
  day.tidyAt = day.t
  const tags = day.leftovers.map(a => signs.get(a.key).sign)
  day.hear('gutter', `Left at the bench, going home to ${tags.join(', ')}. Only if you have a minute.`)
}
/** What E does about them here, or null. */
export function tidyHere(day) {
  const {hand, me, leftovers} = day
  if (hand?.leftover)
    return near(me, hand.p.place.l, hand.p.place.stand, 2.2)
      ? {verb: 'Put it back', text: 'where it lives', then: () => bringHome(day)}
      : null
  if (hand || !leftovers.length || !day.world.of('bench').some(b => near(me, b.l, b.stand, 2.2))) return null
  const a = leftovers[0]
  return {verb: 'Take', text: `the one for ${day.signs.get(a.key).sign}`, then: () => pickUp(day, leftovers.shift())}
}
function pickUp(day, a) {
  day.tidyAt = day.t
  day.hand = {type: 'item', key: a.key, n: 1, p: {a, place: a, reserve: false}, scanned: true, right: true, warm: 0, leftover: true}
  day.tell('hand', {key: a.key})
}
function bringHome(day) {
  day.tidyAt = day.t
  day.putBack()
  day.stats.tidied++
  day.smileBy(PLAN.tidy.smile, 'Back where it lives')
}
/** Still at it, or with time to begin. */
export const tidying = day => !!day.hand?.leftover || (day.leftovers.length > 0 && day.t - day.tidyAt < PLAN.tidy.patience)
/** The next step of it, for a relaxed day. */
export function nextTidy(day) {
  const p = day.hand?.leftover && day.hand.p
  if (p) return {text: 'Put it back where it lives', verb: 'Put it back', where: day.signOf(p), at: p.place}
  if (day.phaseId === 'closing' && day.leftovers.length)
    return {text: 'Things to bring home', verb: 'Take', where: 'Packing bench', at: day.closest('bench'), tidy: true}
  return null
}
