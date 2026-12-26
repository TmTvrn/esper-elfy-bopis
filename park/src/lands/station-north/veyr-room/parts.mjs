// Camera-frame placement helpers for Scene 42 (artVeyr view, Level 0).
import {T} from '../../../style/pbr/kit.mjs'

// artVeyr camera in room-local coords (world [-29.5, 1.7, -27.8] - ORIGIN [-33, 0, -32])
const EYE = [3.5, 1.7, 4.2]
const LOOK = [0.5, 1.2, 0.1]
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
