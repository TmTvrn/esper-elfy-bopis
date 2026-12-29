// Finished Skyway Launch Gates room (artSkywayLaunch), one file per modular PBR set piece.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as floor from './floor.mjs'
import * as shell from './shell.mjs'
import * as gates from './gates.mjs'
import * as track from './track.mjs'
import * as dragon from './dragon.mjs'
import * as skiff from './skiff.mjs'
import * as rings from './rings.mjs'
import * as cast from './cast.mjs'
import * as shelves from './shelves.mjs'
import * as pit from './pit.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [30.4, 0.08, -41.51]
export const PIECES = {floor, shell, gates, track, dragon, skiff, rings, cast, shelves, pit}
export const {build, warm, light} = finishedRoom({
  name: 'Skyway Launch',
  origin: ORIGIN,
  shade: [-11, -0.2, -17, 7, 6.0, 2],
  eye: [0, 1.14, 0],
  pieces: PIECES,
  light: LIGHT,
})

// What the park takes away here, in the room's own frame, and where the camera stands for this room's lens.
export const CLEAR = [
  {box: [-13, -0.4, -20, 9, 0.2, 3], only: /pave_yard|slab0>floor|Floors · wear/},
  {box: [-14, 2.8, -22, 10, 8.0, 3], only: /lid0|lid_base|Switchyard · deck underside|artSkyway|:details0>|:shell0>|:lid0>|artToys3|landLoop/},
  {box: [-12, -0.3, -20, 8, 7.2, 3], only: /artSkyway|try_skyway|try skyway|Skyway · lap mural/},
  {box: [-7, -0.2, -18, 7, 7.0, 2.5], only: /artVehicles|artLogos|try_skiff|try skiff|Skiff Works/},
  {box: [-14, -0.4, -22, 10, 7.5, 3], only: /bin1_yard|pendant_yard|podium_yard|map_yard|bench_yard|bin_yard|water_yard|safety_yard|stamp_yard|stamparm_yard|fig_big_.*_yard|signs_|Signs · printed backs|fit0|walls_yard|North · wall linings|landNorth:signs0|:props0>/},
]
export const INSIDE = [-10, -0.3, -17, 7, 5.8, 2]
