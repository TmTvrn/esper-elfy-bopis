// The finished Fossil Dig, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {T, mergeGeometries} from '../../../style/pbr/kit.mjs'
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as canopy from './canopy.mjs'
import * as westwall from './westwall.mjs'
import * as eastrock from './eastrock.mjs'
import * as skeleton from './skeleton.mjs'
import * as skull from './skull.mjs'
import * as forgotten from './forgotten.mjs'
import * as table from './table.mjs'
import * as tray from './tray.mjs'
import * as tools from './tools.mjs'
import * as counter from './counter.mjs'
import * as usher from './usher.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-9.6, 0.08, -60]
export const PIECES = {shell, canopy, westwall, eastrock, skeleton, skull, forgotten, table, tray, tools, counter, usher}
const room = finishedRoom({name: 'Fossil Dig', origin: ORIGIN, shade: [-10.4, -0.1, -10.2, 5.8, 5.6, 0.6], eye: [-0.4, 1.9, -1.6], pieces: PIECES, light: LIGHT})
export const {warm, light} = room
/** The room. Everything of one material that stands still becomes one mesh across all pieces, which saves a third of the draws. apart: leave the pieces whole. */
export function build(only, apart) {
  const group = room.build(only)
  if (apart) return group
  const heap = new Map()
  for (const piece of group.children.slice())
    for (const m of piece.children.slice()) {
      const g = m.geometry
      if (!m.isMesh || m.isInstancedMesh || m.userData.moving || g?.index || !g?.attributes.rim3 || m.children.length || m.position.lengthSq() || !m.name.startsWith(piece.name)) continue
      const key = m.material.uuid + Object.keys(g.attributes).sort()
      if (!heap.has(key)) heap.set(key, [])
      heap.get(key).push(m)
    }
  const all = new T.Group()
  all.name = 'joined'
  for (const list of heap.values()) {
    if (list.length < 2) continue
    const m = new T.Mesh(mergeGeometries(list.map(q => q.geometry)), list[0].material)
    m.name = 'joined ' + list[0].name
    for (const q of list) (q.removeFromParent(), q.geometry.dispose())
    all.add(m)
  }
  group.add(all)
  return group
}

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
// Only the old Fossil Dig itself is named. Products (packs), guests, bins, safety post, clock, signs and the neighbors are not.
export const STAYS = /packs|goods|people|guest_|crew_|sighing|signs|walkers|bin|water|safety|clock|aed/
const OLD = /fit:details0|^:details0|fit:props0>skin 02-01/
const SHELVES = /^:fit0>(box|post|stone|shelf)/
export const CLEAR = [
  {box: [-10, -0.05, -10.1, 5.7, 5.5, 3.1], only: OLD, not: STAYS},
  {box: [-8.5, 4.7, -10.1, 5.7, 5.7, 3.1], only: /folded canopy/},
  {box: [-8.5, 5.2, -10.1, 5.7, 5.6, 3.1], only: /^:lid0>box/}, // the flat old lid under the stone slab
  {box: [-7.8, 4.7, -5.5, 2.3, 5.4, -5.1], only: /^:props0>box/}, // the old spot rail
  {box: [-10.4, 3.6, -10.1, -8.3, 5.7, -0.4], only: /lid_base|pendant_dig/},
  {box: [-3.7, -0.1, -4.2, 0.9, 2.8, -2.7], only: SHELVES, not: STAYS}, // the fixture under the products of the dig table
  {box: [-3.7, 1.4, -4.2, 0.9, 2.6, -2.7], only: /^:props0>(box|post|stone)/}, // jars, brush and magnifier
  {box: [-5.7, -0.1, -10, 5.2, 3.3, -8.9], only: SHELVES, not: STAYS},
  {box: [3.4, -0.3, -6.5, 5.3, 1.6, -3.35], only: /^:(props0|cave0)>(stone|box)/}, // loose old rocks where the outcrop stands now
  {box: [-10, -0.2, -10.1, 5.7, 5.7, 3.1], only: /Fossil dust/}, // the painted light: the room has beams of its own
  {box: [-10, -0.1, -8.2, -7.6, 2, -5.6], only: /host usher/},
  {box: [2, -0.1, -7.7, 3.6, 3, -4.7], only: /fig_the_forgotten/}, // forgotten.mjs leaves something to say hello to
]
export const INSIDE = [-10.1, 0, -10, 5.7, 5, 2.6]
