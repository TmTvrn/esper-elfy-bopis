// What stays between two days: the week, best scores, and a drawer for each part that wants to keep something.
// Works without a page: without localStorage it simply forgets when the program ends.
import {newWeek} from './week.mjs'

const KEY = 'park.day',
  VERSION = 1

const shelf = () => {
  try {
    return globalThis.localStorage || null
  } catch {
    return null // storage may be shut off for this page
  }
}

/** @param storage anything with getItem and setItem */
export function openSave(storage = shelf()) {
  let kept = null
  try {
    kept = JSON.parse(storage?.getItem(KEY) || 'null')
  } catch {}
  if (kept?.version !== VERSION || !kept.week) kept = {version: VERSION, week: newWeek(), parts: {}, best: {}}
  kept.week = {...newWeek(), ...kept.week}
  const write = () => {
    try {
      storage?.setItem(KEY, JSON.stringify(kept))
    } catch {} // full or not allowed: the game goes on, it just is not kept
  }
  return {
    get week() {
      return kept.week
    },
    set week(week) {
      kept.week = week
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
