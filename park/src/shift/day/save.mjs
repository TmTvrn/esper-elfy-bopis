// What stays between two days: the week, best scores, the day that was left in the middle, and a drawer for each part
// that wants to keep something. Works without a page: without localStorage it simply forgets when the program ends.
//
// Every write leaves the one before it beside it, under BEFORE. A note that cannot be read is put aside under DAMAGED,
// never written over, and the one before it takes its place.
import {WEEK} from './day-plan.mjs'
import {newWeek} from './week.mjs'

const KEY = 'park.day',
  BEFORE = KEY + '.before',
  DAMAGED = KEY + '.damaged',
  VERSION = 1

const shelf = () => {
  try {
    return globalThis.localStorage || null
  } catch {
    return null // storage may be shut off for this page
  }
}
const thing = v => !!v && typeof v === 'object' && !Array.isArray(v)

/** The note, if it is whole: readable, of this version, and with a week in it the game can go on with. */
function read(text) {
  try {
    const kept = JSON.parse(text),
      {week} = kept
    if (kept.version !== VERSION || !thing(week)) return null
    if (week.day !== undefined && !(Number.isInteger(week.day) && WEEK[week.day])) return null
    for (const k of ['keys', 'tools', 'gifts', 'scores']) if (week[k] !== undefined && !Array.isArray(week[k])) return null
    for (const v of [week.crew, kept.parts, kept.best]) if (v !== undefined && !thing(v)) return null
    return {...kept, week: {...newWeek(), ...week}, parts: kept.parts || {}, best: kept.best || {}}
  } catch {
    return null
  }
}

/** @param storage anything with getItem and setItem */
export function openSave(storage = shelf()) {
  const get = key => {
    try {
      return storage?.getItem(key) ?? null
    } catch {
      return null
    }
  }
  const put = (key, text) => {
    try {
      storage?.setItem(key, text)
      return true
    } catch {
      return false // full or not allowed: the game goes on, it just is not kept
    }
  }
  const text = get(KEY)
  let kept = text === null ? null : read(text)
  if (text !== null && !kept) {
    put(DAMAGED, text)
    kept = read(get(BEFORE))
    if (kept) put(KEY, JSON.stringify(kept))
  }
  kept ??= {version: VERSION, week: newWeek(), parts: {}, best: {}}
  const write = () => {
    const was = get(KEY),
      now = JSON.stringify(kept)
    if (was === now) return
    if (was !== null && read(was)) put(BEFORE, was)
    // With no room for two, the newest is worth more than the one before.
    if (!put(KEY, now) && put(BEFORE, '')) put(KEY, now)
  }
  return {
    get week() {
      return kept.week
    },
    /** A new week, or a day further: the day that was left is over with it. */
    set week(week) {
      if (week.number !== kept.week.number || week.day !== kept.week.day) delete kept.today
      kept.week = week
      write()
    },
    /** The day that was left in the middle, as day/keep.mjs wrote it, or null. */
    get today() {
      return kept.today || null
    },
    set today(today) {
      if (!today && !kept.today) return
      if (today) kept.today = today
      else delete kept.today
      write()
    },
    /** Best score by weekday id. */
    get best() {
      return kept.best
    },
    /** Keeps `score` if it is the best for that weekday. Returns {old, better}. */
    keepBest(id, score) {
      const old = kept.best[id],
        better = old == null || score > old
      if (better) {
        kept.best[id] = score
        write()
      }
      return {old, better}
    },
    get: key => kept.parts[key],
    set(key, value) {
      kept.parts[key] = value
      write()
    },
    /** Monday again, first day of a new week. What the parts keep and what you earned stay yours. */
    restart() {
      this.week = newWeek(kept.week)
    },
  }
}
