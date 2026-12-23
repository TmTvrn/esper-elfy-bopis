// The Tanglefin, the store's freight carrier (Critter ref 178): a riveted green hull with a spired cabin, a paddle wheel, orange
// eye stalks, pink front tentacles and an alien lookout on top. Three poses share one hull: hovering over the apron, landed in
// the freight basin, and far off to the west. Coordinates are x, height, north (plan metres).
import {pose, flush} from './tanglefin-kit.mjs'
import {hover} from './tanglefin-hover.mjs'
import {water, skiff} from './tanglefin-water.mjs'
import {receiving} from './tanglefin-receiving-yard.mjs'

// ---- pose 3: far off over the western ridge, coming in to the apron -----------------------------
function flight() {
  const yaw = 0.75,
    P = pose('tanglefinFlight', [-150, 46, 62], yaw, -0.07, 0.12)
  skiff(P)
  flush(P)
}

export function buildTanglefin() {
  hover()
  water()
  flight()
  receiving()
}
