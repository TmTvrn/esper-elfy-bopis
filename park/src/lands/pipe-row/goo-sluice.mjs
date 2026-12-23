// The Goo Sluice dressing, S3 (x -40..-28, z 18..42): builds each piece in order. Local coordinates are plan (-34, +18).
// Product numbers in the pieces are the studio product list.
import {ctx} from '../../core/scene-context.mjs'
import {gloxnor} from './gloxnor-island.mjs'
import {gooKit} from './goo-materials.mjs'
import {buildNightsilkChannel} from './goo-nightsilk-channel.mjs'
import {buildGooFiguresAndTank} from './goo-figures-and-tank.mjs'
import {buildAsphaltJellyCorner} from './asphalt-jelly-corner.mjs'
import {buildGooDrips} from './goo-drips.mjs'
import {buildGooNight} from './goo-night.mjs'
import {buildGooProductDisplays} from './goo-product-displays.mjs'

export function buildGooSluice() {
  const {put, group} = ctx
  const G = group('goo0')
  gloxnor(G)
  const {env, std, gooM, chromeM, pinkM, greenM, sph, cyl, cube, dome, M, ooze, glint, CHROME} = gooKit({G, put})
  const {cx} = buildNightsilkChannel({put, M, cube, chromeM, G, cyl, gooM})
  buildGooFiguresAndTank({put, std, M, cyl, pinkM, G, sph, glint, CHROME, env, ooze, chromeM, greenM})
  buildAsphaltJellyCorner({group, env, M, sph, put, cube, G})
  buildGooDrips({group, std, M, cyl, sph, put, gooM, cube})
  buildGooNight({group, cx, put})
  buildGooProductDisplays({group, put, G, env, std, cube, gooM, sph, chromeM, ooze, M, glint, CHROME, dome})
}
