// The parts of a day, in the order they are called. Each is made once per day by createSomethingPart(kit).
// A part may have {name, begin(day), fixed(day, dt), frame(day, eye, dt, now), event(e, day), action(id, day), end(day)}; leave out what it does not need.
// action() returns true when the part has dealt with a key or button; then nobody else gets it.
import {createTrainingPart} from '../training/index.mjs'
import {createDrivePart} from '../drive/part.mjs'
import {createWaysPart} from '../ways/part.mjs'
import {createCrashPart} from '../crash/index.mjs'
import {createGuestsPart} from '../guests/index.mjs'
import {createCrewLifePart} from '../crew-life/index.mjs'
import {createPlayPart} from '../play/index.mjs'
import {createSpreePart} from '../spree/index.mjs'
import {createSoundPart} from '../sound/index.mjs'
import {createWristPart} from '../wrist/index.mjs'

const MAKERS = [
  createTrainingPart,
  createDrivePart,
  createWaysPart,
  createCrashPart,
  createGuestsPart,
  createCrewLifePart,
  createPlayPart,
  createSpreePart,
  createSoundPart,
  createWristPart,
]

/** One part that breaks must not stop the day: it is named once in the console and left out from then on. */
export function createParts(kit) {
  const list = [],
    out = new Set()
  kit.parts = {}
  const guard = (part, what, args) => {
    if (out.has(part) || !part[what]) return
    try {
      return part[what](...args)
    } catch (error) {
      out.add(part)
      console.error(`The ${part.name} part stopped in ${what}:`, error)
    }
  }
  for (const make of MAKERS) {
    const part = make(kit)
    if (!part) continue
    list.push(part)
    kit.parts[part.name] = part
  }
  const all =
    what =>
    (...args) => {
      for (const p of list) guard(p, what, args)
    }
  return {
    list,
    begin: all('begin'),
    fixed: all('fixed'),
    frame: all('frame'),
    event: all('event'),
    end: all('end'),
    action: (...args) => list.some(p => guard(p, 'action', args)),
  }
}
