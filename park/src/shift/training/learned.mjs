// Which lessons are known, kept on the device. They are given on a Monday; asked for again, they come on any day.
import {LESSONS} from './lessons.mjs'

const LEARNED = 'park.day.lessons',
  AGAIN = 'park.day.lessons.again'
const read = key => {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
const write = (key, value) => {
  try {
    value == null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage is optional: the lessons are then given again next time.
  }
}
/** The ids known when a day begins. */
export function learnedToday(monday) {
  const ids = read(LEARNED)
  return monday || read(AGAIN) ? (Array.isArray(ids) ? ids : []) : LESSONS.map(l => l.id)
}
export function keepLearned(ids) {
  write(LEARNED, ids)
  if (ids.length >= LESSONS.length) write(AGAIN, null)
}
/** Everything is explained once more, from the next day on. */
export function askForTips() {
  write(LEARNED, [])
  write(AGAIN, true)
}
