// What the spree leaves behind: your best runs, the crew's scores to beat, and the things that now stand in your room.
// `save` is the day's save: get(key), set(key, value).
import {gift} from '../guests/gifts.mjs'

const KEY = 'spree',
  RUNS = 8,
  ROOM = 48,
  PER_RUN = 6
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

/** The scores the crew swear to. */
export const CREW_SCORES = [
  {who: 'Quill', score: 2150, note: 'Used the staff door. Allegedly.'},
  {who: 'Tikka', score: 1520, note: 'Has never once braked.'},
  {who: 'Moss', score: 1140, note: 'Sweeps with both arms.'},
  {who: 'Orrin', score: 790, note: 'Counted everything on the way round.'},
  {who: 'Pim', score: 510, note: 'Stopped for a snack at the gate.'},
  {who: 'Bell', score: 240, note: 'Brought back one very large pillow.'},
]

const blank = () => ({runs: [], count: 0, room: [], gifts: []})
export const readRecord = save => ({...blank(), ...save.get(KEY)})

/** Yours and the crew's together, best first; `latest` is marked. */
export function board(record, latest) {
  return [...CREW_SCORES, ...record.runs.map(r => ({who: 'You', score: r.score, note: r.when, you: true, latest: r.n === latest}))].sort(
    (a, b) => b.score - a.score,
  )
}
/** Friday's result has already turned the calendar to a fresh Monday, so what happens before that Monday still belongs to Friday. */
function when(week, count) {
  const over = week?.day === 0 && week.number > 1
  return `${over ? 'Friday' : DAYS[week?.day] || 'After hours'}, week ${(week?.number || 1) - over} · run ${count}`
}

/** The few things from a haul that are worth a shelf: the special ones, then the dearest of different kinds. */
export function keepers(haul) {
  const out = [],
    seen = new Set()
  for (const it of [...haul].sort((a, b) => !!b.special - !!a.special || b.value - a.value)) {
    if (seen.has(it.key)) continue
    seen.add(it.key)
    out.push(it)
    if (out.length === PER_RUN) break
  }
  return out
}

/** Files a finished run. Returns {record, n, best: whether it beats every run before, beaten: the crew now passed}. */
export function fileRun(save, summary) {
  const record = readRecord(save),
    n = ++record.count,
    stamp = when(save.week, n),
    before = record.runs[0]?.score || 0
  record.runs = [...record.runs, {n, score: summary.score, when: stamp}].sort((a, b) => b.score - a.score).slice(0, RUNS)
  for (const it of keepers(summary.haul)) {
    // the shelves keep one of each: winning it again only counts up
    const had = !it.special && record.room.find(q => q.kind === 'pack' && q.key === it.key)
    if (had) had.times = (had.times || 1) + 1
    else
      record.room.push({
        id: n + ':' + it.id,
        kind: 'pack',
        key: it.key,
        name: it.name,
        value: it.value,
        special: it.special,
        when: stamp,
        where: it.where || it.from || 'the park',
      })
  }
  // What has not been arranged by hand makes way first.
  while (record.room.length > ROOM) {
    const i = record.room.findIndex(q => q.slot == null && !q.special)
    record.room.splice(i < 0 ? 0 : i, 1)
  }
  save.set(KEY, record)
  return {record, n, best: summary.score > before, beaten: CREW_SCORES.filter(c => c.score <= summary.score && c.score > before)}
}

/** Gifts from guests that are not on a shelf yet move in. */
export function unpackGifts(save) {
  const record = readRecord(save),
    fresh = [...new Set(save.week?.gifts)].filter(id => gift(id) && !record.gifts.includes(id))
  for (const id of fresh) {
    record.gifts.push(id)
    const g = gift(id)
    record.room.push({id: 'gift:' + id, kind: 'gift', key: id, name: g.name, story: g.story, when: when(save.week, record.count)})
  }
  if (fresh.length) save.set(KEY, record)
  return record
}

/** Stands a thing on a shelf place of its own choosing; whatever stood there takes its old one. */
export function moveThing(save, id, slot) {
  const record = readRecord(save),
    item = record.room.find(q => q.id === id),
    other = record.room.find(q => q.slot === slot && q.id !== id)
  if (!item) return record
  if (other) other.slot = item.slot
  item.slot = slot
  item.chosen = true
  save.set(KEY, record)
  return record
}
