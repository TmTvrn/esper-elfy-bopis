// A dark safety band with warm studs along the track side of each station platform (the rail station draws its own).
import {ctx} from '../core/scene-context.mjs'

const AMBER = '#ffb845'

export function buildPlatformEdges({put}) {
  // 0. TRAIN PLATFORM EDGES. The three station pads are tan and so are the car roofs and flanks, and nothing marks the
  //    0.35 m step between pad and car, least of all at night. A dark safety band runs the whole track-side edge, with warm studs along it
  //    (lit, so the edge still reads in the dark). Pads and cars are untouched; the band sits 0.04 m proud of the pad inside its footprint.
  for (const [k, [x0, x1, z0, z1]] of Object.entries(ctx.D.platforms)) {
    if (k === 'RAIL') continue // park/rail.mjs
    const y = ctx.D.stops[k][2],
      alongX = k !== 'RAIL',
      len = alongX ? x1 - x0 : z1 - z0
    const edge = alongX ? z1 - 0.17 : x1 - 0.17,
      mid = alongX ? (x0 + x1) / 2 : (z0 + z1) / 2
    put('box', alongX ? mid : edge, y + 0.02, alongX ? edge : mid, alongX ? len : 0.34, 0.04, alongX ? 0.34 : len, '#292950')
    for (let u = -len / 2 + 0.7; u < len / 2 - 0.3; u += 1.4)
      put('box', alongX ? mid + u : edge, y + 0.05, alongX ? edge : mid + u, 0.16, 0.03, 0.16, AMBER, 0, 0, 0, true)
  }
}
