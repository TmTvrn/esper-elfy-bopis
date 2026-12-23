// One name per place, and one list of the things people look for, for the wall boards and the page's map alike.
import {LANDS} from '../core/lands.mjs'

// Downstairs areas that borrow the look of a land upstairs have names of their own.
const OWN = {midway: 'Game Night', paper: 'Ink Arcade', orchard: 'Tumble Yard'}
export const placeName = (key, level) => (String(level) === '0' && OWN[key]) || LANDS[key]?.name || ''
// The staff's wing, west of the guest floors. Guest maps leave it off.
export const WING = -44

export const KINDS = {
  exit: 'Way out',
  lift: 'Lift',
  stair: 'Stairs',
  care: 'Bathrooms',
  help: 'Guest care',
  aid: 'First aid',
  aed: 'Defibrillator',
  meet: 'Meeting star',
  till: 'Checkout',
  returns: 'Returns',
  pram: 'Strollers and chairs',
  quiet: 'Quiet room',
  seat: 'Seats',
  water: 'Water',
  maps: 'Maps',
  stop: 'Train stop',
}

// Found by what each thing is called in the plan, so a moved room takes its sign along.
export function finds(P, D, level) {
  level = String(level)
  const out = [],
    rooms = Object.entries(P.rooms || D.rooms),
    items = (P.items || D.items || []).filter(i => String(i.l) === level && i.b)
  const add = (kind, x, z, apart = 4) => {
    if (x >= WING && !out.some(m => m.kind === kind && Math.hypot(m.x - x, m.z - z) < apart)) out.push({kind, x, z, label: KINDS[kind]})
  }
  const mid = (kind, [x, z, w, d], apart) => add(kind, x + w / 2, z + d / 2, apart)
  if (level === '0') for (const [name, [x, z]] of Object.entries(D.exits?.[0] || {})) if (!/^ST-/.test(name)) add('exit', x, z)
  for (const [id, r] of rooms) {
    if (String(r.level) !== level) continue
    const [x, z, w, d] = r.b
    if (/^REST/.test(id)) mid('quiet', r.b)
    if (id === 'HELP') {
      add('help', x + w * 0.4, z + 1.6, 1)
      add('returns', x + 2, z + 1.6, 1)
      add('pram', x + w - 1.4, z + 1.6, 1)
    } // a row along the front, clear of the name
  }
  for (const i of items) {
    const t = i.tag || ''
    if (t === 'First aid') add('aid', i.b[0] + i.b[2] / 2, i.b[1] + 0.4, 1)
    else if (t === 'Calm') add('quiet', i.b[0] + i.b[2] / 2, i.b[1] + 0.4, 1)
    else if (t === 'Meeting star') mid('meet', i.b)
    else if (i.k === 'counter' && /till|self pay/i.test(t)) mid('till', i.b, 14)
  }
  for (const [n, l, x, z] of P.props || D.props || [])
    if (String(l) === level) {
      const k = n.split('_')[0]
      if (k === 'aed') add('aed', x, z)
      else if (k === 'bench') add('seat', x, z, 30)
    }
  return out
}
