// Everything between the rooms: floors, ceilings, walls, lift towers, gates, rails, lamps, seats, bins, signs and people.
// It reads the plan (layout.json, written by plan.py) and places kit parts. Nothing here is modelled and no place is
// decided here: to move a bench, move it in plan.py.
import {ctx} from '../core/scene-context.mjs'
import {place, finishProps} from '../core/prop-kit.mjs'
import {pave} from '../style/floors-and-ceilings.mjs'
import {gate, edge} from '../style/walls.mjs'
import {sign, maps, finishSigns} from '../style/signage.mjs'
import {hungFigures} from '../style/hanging-shop-signs.mjs'
import {dropLamps} from './freight-crossing.mjs'
import {crowd, group} from '../people/travellers.mjs'
import {walkers} from '../people/walking-crowds.mjs'
import {every} from '../core/clock.mjs'
import '../props/furniture-station.mjs'
import '../props/furniture-upper-floors.mjs'
import '../props/guest-amenities.mjs'
import '../props/stamp-posts.mjs'
import '../props/seedling-pots.mjs'
import {tryIt} from '../props/try-it-stands.mjs'
import {wayline} from './brass-line-on-ramp.mjs'
import {spill} from './greenery.mjs'
import '../props/back-of-house.mjs'
import '../people/figure-stands.mjs'
import {ceiling, tick} from '../style/floors/ceilings.mjs'
import {border, route, stream, court} from '../style/floors/inlays.mjs'
import {medallion} from '../style/floors/medallions.mjs'
import {wall} from '../style/walls/bays.mjs'
import {core} from '../style/walls/cores.mjs'
import {finishWalls} from '../style/walls/stamping.mjs'

// Floor finish stands 8 cm above the slab everywhere, level with the room floors.
const FLOOR = 0.08
const top = l => ctx.P.levels[l] + FLOOR
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])

// A rail follows a path in lengths of about 2 m. Its face looks to the right of the way the path runs.
function rail({land, level, path, closed = false}) {
  const pts = closed ? [...path, path[0]] : path
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1],
      [x1, z1] = pts[i],
      L = len(pts[i - 1], pts[i]),
      n = Math.max(1, Math.round(L / 2)),
      s = L / n / 2
    // A model's front looks south at 0, so walking west (front on the right is north) turns it half round.
    const a = Math.atan2(z1 - z0, x1 - x0)
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n
      place('rail_' + land, level, x0 + (x1 - x0) * t, top(level), z0 + (z1 - z0) * t, a, [s, 1, 1])
    }
  }
  if (!closed) {
    const [x0, z0] = pts.at(-2),
      [x1, z1] = pts.at(-1)
    place('railpost_' + land, level, x1, top(level), z1, Math.atan2(z1 - z0, x1 - x0))
  }
}

/** gallery() hangs the portraits of the Hall of Friends; it comes at its place between the lands and the hung figures. */
export function buildStreets({gallery}) {
  const P = ctx.P

  ctx.plan = true
  for (const q of P.lands) {
    if (q.floor !== false)
      pave({tone: q.tone, land: q.land, level: q.level, y: P.levels[q.level] + (q.y ?? FLOOR - 0.002), outline: q.outline, holes: q.holes})
    if (q.ceil)
      ceiling({
        land: q.land,
        level: q.level,
        y: q.ceil.y,
        drop: q.ceil.drop,
        outline: q.ceil.outline || q.outline,
        holes: q.ceil.holes || q.holes,
      })
  }
  for (const q of P.borders || []) border({...q, y: top(q.level)})
  for (const q of P.routes || []) route({...q, y: top(q.level)})
  wayline()
  tryIt()
  for (const q of P.streams || []) stream({...q, y: top(q.level)})
  for (const q of P.medals || []) medallion({...q, y: top(q.level)})
  for (const q of P.courts || []) court({...q, y: top(q.level) + (q.y || 0)})
  for (const q of P.walls || []) wall({...q, y: top(q.level) - 0.03 + (q.y || 0)})
  gallery()
  hungFigures()
  dropLamps()
  for (const q of P.cores || []) core({...q, y: top(q.level) - 0.03})
  for (const q of P.gates || []) gate({...q, y: top(q.level) - 0.03})
  for (const q of P.edges || []) edge({...q, y: top(q.level)})
  for (const q of P.rails || []) rail(q)
  for (const [name, l, x, z, a = 0, y = 0, s = 1] of P.props || []) place(name, l, x, top(l) + y, z, a, s)
  spill(P.props || [], top)
  // People stand on the kit's own instancing, so they go in before it closes.
  for (const [l, x, z, a, kind, seed] of P.groups || []) group(l, top(l), x, z, a, kind, seed)
  for (const {level, spots, seed, y} of P.crowds || []) crowd(level, top(level) + (y || 0), spots, seed)
  finishProps()
  for (const l of ['0', '1', '2', 'B']) maps(l)
  for (const q of P.signs || []) sign({...q, y: top(q.level) + q.y})
  for (const q of P.gates || []) if (q.names) sign({...q, kind: 'gate', y: top(q.level) - 0.03})
  finishSigns()
  finishWalls()
  for (const q of P.walks || []) walkers({...q, y: top(q.level)})
  every(t => tick(t))
  ctx.plan = false
}
