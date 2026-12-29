// Camera-aligned coordinate helpers for artWorkshop (at [0, 1.62, 0] looking toward [-1.6, 0.92, -5.9]).
import {T, V} from '../../../style/pbr/kit.mjs'

export const FH = [-0.2617, 0, -0.9651]
export const RH = [0.9651, 0, -0.2617]
export const CAM_YAW = Math.atan2(-FH[0], -FH[2])

/** Place a point at `d` meters ahead of camera, `r` meters to the right (- left, + right), and `y` height. */
export const spot = (d, r, y = 0) => [
  d * FH[0] + r * RH[0],
  y,
  d * FH[2] + r * RH[2],
]

/** Matrix positioned at spot(d, r, y) facing camera + extra yaw twist. */
export const frameAt = (d, r, y = 0, yawOff = 0, scale = 1) =>
  new T.Matrix4().compose(
    V(spot(d, r, y)),
    new T.Quaternion().setFromEuler(new T.Euler(0, CAM_YAW + yawOff, 0)),
    V(scale, scale, scale),
  )
