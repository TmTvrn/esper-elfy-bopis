// Pressure gallery of the crew level (Tide Way), west of the Orchard Row gate. Plan metres, height from level B.
import {ctx} from '../../core/scene-context.mjs'
import {createTideWayKit} from './tide-way-kit.mjs'
import {buildTideVault} from './tide-way-vault.mjs'
import {buildTideFloor} from './tide-way-floor.mjs'
import {buildTideBays} from './tide-way-bays.mjs'
import {buildTideTugAndCrew} from './tide-way-crew.mjs'
import {buildTideSurfaces} from './tide-way-surfaces.mjs'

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
