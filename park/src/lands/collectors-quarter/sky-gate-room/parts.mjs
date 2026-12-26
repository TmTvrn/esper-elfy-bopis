// Camera-aligned coordinate helpers for Sky Gate (loopGate: look=[5.5, 3.3, 7.5], horiz fwd = normalize([5.5, 0, 7.5])).
import {T} from '../../../style/pbr/kit.mjs'

const len = Math.hypot(5.5, 7.5)
export const FX = 5.5 / len
export const FZ = 7.5 / len
// Right vector in XZ plane: cross(fwd, up) = (-FZ, 0, FX)
export const RX = -FZ
export const RZ = FX
export const CAM_YAW = Math.atan2(-FX, -FZ)

/** Point at distance d forward from camera, r right of center, y above terrace floor. */
export function spot(d, r, y) {
  return [d * FX + r * RX, y, d * FZ + r * RZ]
}

/** Transform matrix at spot(d, r, y) facing toward camera (+ yawOff), optional uniform scale. */
export function frameAt(d, r, y, yawOff = 0, scale = 1) {
  const [x, py, z] = spot(d, r, y)
  const m = new T.Matrix4().makeTranslation(x, py, z)
  m.multiply(new T.Matrix4().makeRotationY(CAM_YAW + yawOff))
  if (scale !== 1) m.multiply(new T.Matrix4().makeScale(scale, scale, scale))
  return m
}
