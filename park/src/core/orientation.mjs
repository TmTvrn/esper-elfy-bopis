import * as T from 'three'
import {V} from './scene-context.mjs'

/** The turn that lays a piece's x along `across` and its y as near to `up` as it can, both [x,height,north]. */
export function orientation(across, up) {
  const x = V(...across).normalize(),
    y = V(...up).normalize(),
    z = new T.Vector3().crossVectors(x, y).normalize()
  y.crossVectors(z, x)
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))
}
