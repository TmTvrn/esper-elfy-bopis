// Shared camera-aligned placement frame for Ember Peak.
// Camera sits at [0, 1.62, 0] looking along Fh = (-0.864, 0, -0.503).
// Right on screen is R = (+0.503, 0, -0.864).
export const FX = -0.86442
export const FZ = -0.50277
export const RX = 0.50277
export const RZ = -0.86442

// Convert (right, y, forward) in camera-aligned meters to room-local [x, y, z].
export const pt = (r, y, d) => [FX * d + RX * r, y, FZ * d + RZ * r]

// Yaw angle that aligns a local object's +X with screen-right and +Z with toward-camera (-Fh).
export const FACE_YAW = Math.atan2(-FX, -FZ) // ~2.091 rad (~120 deg)
