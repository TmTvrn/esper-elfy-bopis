// Single source of truth for the Wonder Wheel building shell and camera eye heights (M36).
// Coordinate handedness contract (right-handed Y-up):
//   +X = East (viewer's left when facing +Z into the store)
//   -X = West (viewer's right when facing +Z; crew wing sits at x < -30)
//   +Z = North (deeper into the store from the z = 0 front glass)
//   +Y = Up (storeys sit at 0, STEP = 5.4, 2*STEP = 10.8)

export const FLOOR_HALF_X = 30
export const FLOOR_DEPTH_Z = 46
export const STAFF_WALL_X = -30
export const ATRIUM = Object.freeze({ minX: -10.8, maxX: 10.8, minZ: 6, maxZ: 26 })
export const ATRIUM_CLEAR = Object.freeze({ minX: -10.88, maxX: 10.88, minZ: 5.92, maxZ: 26.08 })
export const STAFF_OPENINGS = Object.freeze([[3, 6.4], [39, 42.4]])

export const EYE = Object.freeze({
  standing: 1.65,
  cart: 0.95,
  bayShot: 1.53,
})
