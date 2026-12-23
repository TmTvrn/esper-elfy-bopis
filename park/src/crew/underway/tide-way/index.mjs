// Pressure gallery of the crew level (Tide Way), west of the Orchard Row gate. Plan metres, height from level B.
import {ctx} from '../../../core/scene-context.mjs'
import {createTideWayKit} from './kit.mjs'
import {buildTideVault} from './vault.mjs'
import {buildTideFloor} from './floor.mjs'
import {buildTideBays} from './bays.mjs'
import {buildTideTugAndCrew} from './crew.mjs'
import {buildTideSurfaces} from './surfaces.mjs'

export function buildTideWayGallery() {
  const gallery = createTideWayKit()
  buildTideVault(gallery)
  buildTideFloor(gallery)
  buildTideBays(gallery)
  buildTideTugAndCrew(gallery)
  gallery.flush()
  buildTideSurfaces()
  ctx.group('shellB')
}
