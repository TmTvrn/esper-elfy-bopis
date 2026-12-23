// Understone tunnel: the walk-through rock mouth into the hidden workshop, level 0, on the seam between Fossil Dig and
// Understone (the 3.0 m opening at x -4, z 57 to 60). The clear lane stays z 57.0..60.0 from x -7 to -1 with at least
// 2.54 m of headroom; everything a guest can touch sits outside it. Coordinates: x, height, north (plan metres). Group
// 'cave0' by day, 'night0' for the lamps. Products 422-423 informed the form of the entrance only.
import {ctx} from '../../core/scene-context.mjs'
import {createCaveKit} from './understone-kit.mjs'
import {buildJambAndRoof, buildEmblem, buildOuterStrata, buildNightLamps} from './understone-mouth.mjs'
import {buildGeode} from './understone-geode.mjs'
import {buildNorthCliff, buildExitBend} from './understone-cliff.mjs'
import {buildWorkshopBench} from './understone-workshop-bench.mjs'

export function buildUnderstoneTunnel() {
  ctx.group('cave0')
  const cave = createCaveKit()
  buildJambAndRoof(cave)
  buildGeode(cave)
  buildNorthCliff(cave)
  buildWorkshopBench(cave)
  buildExitBend(cave)
  cave.flush()
  buildEmblem(cave)
  buildOuterStrata(cave)
  buildNightLamps(cave)
}
