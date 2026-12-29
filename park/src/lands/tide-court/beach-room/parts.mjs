// Camera-aligned coordinate helpers for bayBeach (at [0, 2.2, 0] looking toward [12.5, 0.8, 9.5]).
import {T, V} from '../../../style/pbr/kit.mjs'

// Horizontal forward & right unit vectors from bayBeach camera
export const FH = [0.7962, 0, 0.6051]
export const RH = [-0.6051, 0, 0.7962]
// Yaw that makes a +z-facing object look directly back toward the camera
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
