// When Mr. Brightly takes the microphone: a new phase, an incident, a good run, a late one, and now and then for no reason.
import {ANNOUNCE} from './lines-manager.mjs'

const GAP = 16, // never two close together
  IDLE = 110 // and after this long without one, a friendly reminder
const PHASE = {morning: 'opening', midday: 'midday', break: 'break', rush: 'rush', closing: 'closing'}

export function createPa(talk, rng) {
  const used = new Set()
  let wait = 3,
    idle = 0,
    queued = null,
    streak = 0
  const pick = kind => {
    let pool = ANNOUNCE[kind].filter(t => !used.has(t))
    if (!pool.length) pool = ANNOUNCE[kind]
    const text = pool[Math.floor(rng.next() * pool.length)]
    used.add(text)
    return text
  }
  const want = (kind, after = 0) => {
    queued = {kind, after}
  }
  return {
    event(e) {
      if (e.kind === 'phase' && PHASE[e.id]) want(PHASE[e.id], 1.5)
      else if (e.kind === 'incident') {
        // the ambulance does not wait for the welcome speech to finish
        want('crash', 1.2)
        wait = 0
      }
      else if (e.kind === 'handed') {
        streak = e.onTime ? streak + 1 : 0
        if (streak === 3) want('praise', 1)
      } else if (e.kind === 'lost') want('late', 1)
    },
    fixed(dt) {
      wait -= dt
      idle += dt
      if (queued) queued.after -= dt
      if (wait > 0) return
      const kind = queued && queued.after <= 0 ? queued.kind : idle > IDLE && !queued ? 'quiet' : null
      if (!kind) return
      talk.announce(pick(kind))
      queued = null
      idle = 0
      wait = GAP
    },
  }
}
