// The week around the days: which day it is, write-ups, who likes you, what you earned, and the seconds saved for Friday.
import {CREW, EARNED, PLAN, WEEK} from './day-plan.mjs'

export const STEPS = ['', 'Verbal warning', 'Written warning', 'Final warning', 'Let go']

/** A fresh Monday. `was` is the week before it: keys, tools and friends carry over. `saved` are seconds earned for a spree not yet run. */
export function newWeek(was) {
  return {
    number: (was?.number || 0) + 1,
    day: 0,
    writeUps: 0,
    spree: 0,
    saved: was?.saved || 0,
    keys: was?.keys || [],
    tools: was?.tools || [],
    gifts: was?.gifts || [],
    crew: was?.crew || Object.fromEntries(CREW.map(c => [c.id, c.boss ? 0.45 : 0.55])),
    scores: [],
  }
}

/** The write-ups after a day: a bad day or a big crash adds one, a good day takes one off. */
export function writeUpsAfter(was, {score, incidents, relaxed}) {
  if (relaxed) return {now: was, step: 0, why: ''}
  const {under, over, last} = PLAN.writeUp
  if (score < under || incidents) {
    const now = Math.min(last, was + 1)
    return {now, step: now, why: incidents ? 'An incident on the floor' : `A Smile Score of ${score}`}
  }
  return {now: score > over ? Math.max(0, was - 1) : was, step: 0, why: ''}
}

/** The week after a day. Being let go ends the week, not the game: rehired on Monday. */
export function weekAfter(week, summary) {
  const got = EARNED[summary.weekday],
    add = (list, kind) => (got?.kind === kind && !list.includes(got.id) ? [...list, got.id] : list),
    next = {
      ...week,
      day: week.day + 1,
      writeUps: summary.writeUps,
      spree: +(week.spree + summary.spree).toFixed(1),
      keys: add(week.keys, 'key'),
      tools: add(week.tools, 'tool'),
      gifts: [...week.gifts, ...summary.gifts],
      crew: summary.moods,
      scores: [...week.scores, summary.score],
    }
  if (summary.letGo) return newWeek(next)
  if (next.day >= WEEK.length) return newWeek({...next, saved: next.spree})
  return next
}
