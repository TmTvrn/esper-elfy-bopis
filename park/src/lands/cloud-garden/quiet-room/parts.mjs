// Camera-frame placement helpers for Scene 33 (artCalm view on Level 2).
import {T} from '../../../style/pbr/kit.mjs'

// artCalm camera in room-local coords (world [-20.01, 13.5, 9.42] - ORIGIN [-26, 12.08, 6.5])
const EYE = [5.99, 1.42, 2.92]
const LOOK = [1.0, 1.8, 0.1]
const fx = LOOK[0] - EYE[0]
const fz = LOOK[2] - EYE[2]
const fl = Math.hypot(fx, fz)
const F = [fx / fl, 0, fz / fl] // forward unit vector in XZ
const R = [-F[2], 0, F[0]]      // right unit vector in XZ
export const CAM_YAW = Math.atan2(F[0], F[2])

export function spot(d, r, y = 0) {
  return [EYE[0] + F[0] * d + R[0] * r, y, EYE[2] + F[2] * d + R[2] * r]
}

export function frameAt(d, r, y = 0, yaw = 0, sc = 1) {
  const [x, yy, z] = spot(d, r, y)
  const m = new T.Matrix4()
  m.compose(
    new T.Vector3(x, yy, z),
    new T.Quaternion().setFromEuler(new T.Euler(0, CAM_YAW + yaw, 0)),
    new T.Vector3(sc, sc, sc),
  )
  return m
}
