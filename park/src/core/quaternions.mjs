import * as T from 'three'
// A fresh turn about one axis, in radians. Callers may change what they get.
export const turnX = a => new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), a)
export const turnY = a => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a)
export const turnZ = a => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), a)
