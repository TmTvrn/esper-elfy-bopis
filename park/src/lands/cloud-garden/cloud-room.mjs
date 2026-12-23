// The Cloud Room on level 2 (x -40..-26, z 17..36, floor 12.08, ceiling 5.8 m): a layered cloud canopy over a reading pit,
// nap nooks on the west edge, plush and product displays and a pillow fort. Groups are 'cloud2' by day and 'night2' for the
// lamps. Soft palette: every colour stays lighter than in the Crystal Choir. The call order below is the drawing order.
import {ctx} from '../../core/scene-context.mjs'
import {y0, PIT, sewing} from './cloud-room-kit.mjs'
import {canopy, pit, nightPit} from './cloud-room-reading-pit.mjs'
import {pellune, moonCases, babyPanel, nibbin, fuzzy} from './cloud-room-plush.mjs'
import {islandTrim, nooks, nests, pillowFort, softApocalypse} from './cloud-room-nooks.mjs'

export function buildCloudRoom() {
  const {group} = ctx
  group('night2')
  group('cloud2')
  const fabric = sewing()
  canopy(fabric)
  pit(fabric)
  moonCases(fabric)
  islandTrim(fabric)
  pellune(PIT.x, y0(0.44), PIT.z + 1.3, fabric)
  nooks(fabric)
  nests(fabric)
  babyPanel()
  nibbin()
  fuzzy(-37.1, 24.1, fabric)
  pillowFort(fabric)
  softApocalypse()
  fabric.finish()
  group('night2')
  nightPit()
  group('cloud2')
}
