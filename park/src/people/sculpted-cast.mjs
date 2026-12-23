// Cabinet 13 and reviewed sculpts from display-lab/floor/cabinet-casts.js.
// Static imports keep the offline page to the figures on display. These are small copies: park/cast-bake.py makes them
// from the originals listed in park/cast/sources.txt.
import {Box3, Vector3} from 'three'
import {GLTFLoader} from '../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import mab_milktooth from '../../assets/cast/mab_milktooth.glb?url&inline'
import seam_stalker from '../../assets/cast/seam_stalker.glb?url&inline'
import madam_lining from '../../assets/cast/madam_lining.glb?url&inline'
import frill_gulper from '../../assets/cast/frill_gulper.glb?url&inline'
import apron_ghoul from '../../assets/cast/apron_ghoul.glb?url&inline'
import maw_maiden from '../../assets/cast/maw_maiden.glb?url&inline'
import ribcage_brute from '../../assets/cast/ribcage_brute.glb?url&inline'
import jellykeep from '../../assets/cast/jellykeep.glb?url&inline'
import dame_clast from '../../assets/cast/dame_clast.glb?url&inline'

import jelly_gardener from '../../assets/cast/jelly_gardener.glb?url&inline'
import spout_tortoise from '../../assets/cast/spout_tortoise.glb?url&inline'

const models = {
  jelly_gardener,
  spout_tortoise,
  mab_milktooth,
  seam_stalker,
  madam_lining,
  frill_gulper,
  apron_ghoul,
  maw_maiden,
  ribcage_brute,
  jellykeep,
  dame_clast,
}

const loader = new GLTFLoader(),
  cache = new Map(),
  pending = []
export const castReady = () => Promise.all(pending)

// One decode per sculpt. Share geometry and maps across the stage and shelf.
// Size to the narrowest of the three clearances without distorting the figure.
export function placeCast(parent, id, ...pose) {
  return placeModel(parent, id, models[id], ...pose)
}

// Scenery, such as the two gamepads, loads in the same pass as the cast.
export function placeModel(parent, id, source, base, [w, h, d], yaw = 0, mirror = false, turn = 0) {
  if (!cache.has(id)) cache.set(id, loader.loadAsync(source))
  pending.push(
    cache.get(id).then(({scene}) => {
      const model = scene.clone()
      model.rotation.y = turn
      const bounds = new Box3().setFromObject(model, true)
      const size = bounds.getSize(new Vector3()),
        centre = bounds.getCenter(new Vector3())
      const scale = Math.min(w / size.x, h / size.y, d / size.z)
      if (!(scale > 0 && Number.isFinite(scale))) throw Error('Invalid model bounds for ' + id)
      model.scale.set(scale, scale, mirror ? -scale : scale)
      model.rotation.y = yaw + turn
      centre.y = bounds.min.y
      model.position.copy(base).sub(centre.multiply(model.scale).applyAxisAngle(new Vector3(0, 1, 0), yaw))
      parent.add(model)
    }),
  )
}
