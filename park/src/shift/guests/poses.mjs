// How a guest holds themselves. Each pose says where the two hands are, how the head and back sit and what the feet do,
// measured from the guest's own size so it fits all seven bodies. t is seconds, k a per-guest phase.
const sin = Math.sin,
  abs = Math.abs
/** Where a hand hangs when nothing is asked of it. side: -1 or 1. */
const rest = (B, side, f = 0.05, lift = 0) => [side * Math.max(B.waist + 0.07, B.shoulderX + 0.07), B.sh - 0.07 - B.reach * 0.93 + lift, f]

/** pose(t, B) -> {hands: [[x,y,z] left, right], pitch, yaw, lean, sway, tap, hop, bag} with + z forward, pitch + down. */
export const POSES = {
  stand: (t, B) => ({hands: [rest(B, -1, 0.05, 0.01 * sin(t * 1.7)), rest(B, 1, 0.05, 0.01 * sin(t * 1.7 + 1))]}),
  behind: (t, B) => ({
    hands: [
      [-0.07, B.hip + 0.02, -B.waist - 0.06],
      [0.07, B.hip + 0.02, -B.waist - 0.06],
    ],
    lean: -0.03,
    sway: 0.035 * sin(t * 1.3),
  }),
  wave: (t, B) => ({
    hands: [
      rest(B, -1),
      [B.top + 0.26 + 0.12 * sin(t * 11), B.hy + 0.16 + 0.02 * abs(sin(t * 11)), 0.1],
    ],
    lean: -0.03,
    sway: 0.02 * sin(t * 11),
    hop: 0.03 * abs(sin(t * 5.5)),
  }),
  cross: (t, B) => ({
    hands: [
      [B.waist * 0.62, B.sh - 0.26, B.waist + 0.1],
      [-B.waist * 0.62, B.sh - 0.2, B.waist + 0.12],
    ],
    lean: -0.05,
    pitch: -0.06,
  }),
  hips: (t, B) => ({
    hands: [
      [-B.waist - 0.04, B.hip + 0.12, 0.02],
      [B.waist + 0.04, B.hip + 0.12, 0.02],
    ],
    lean: 0.04,
  }),
  tap: (t, B) => ({...POSES.cross(t, B), tap: abs(sin(t * 7.5))}),
  check: (t, B) => ({
    // looking at a wrist that has no watch on it
    hands: [
      [B.waist * 0.2, B.sh - 0.14, B.waist + 0.22],
      rest(B, 1),
    ],
    pitch: 0.34,
    yaw: -0.2,
    tap: abs(sin(t * 6)) * 0.6,
  }),
  lookout: (t, B) => ({
    hands: [
      rest(B, -1),
      [B.top * 0.5, B.hy + 0.13, B.waist + 0.14],
    ],
    yaw: 0.65 * sin(t * 0.9),
    lean: 0.06,
  }),
  hold: (t, B) => ({
    // the bag in both hands
    hands: [
      [-0.15, B.hip + 0.25, B.waist + 0.24],
      [0.15, B.hip + 0.25, B.waist + 0.24],
    ],
    bag: true,
  }),
  peek: (t, B) => ({
    hands: [
      [-0.17, B.sh - 0.17, B.waist + 0.27],
      [0.17, B.sh - 0.17, B.waist + 0.27],
    ],
    pitch: 0.5,
    lean: 0.12,
    bag: true,
  }),
  hug: (t, B) => ({
    hands: [
      [0.1, B.sh - 0.3, B.waist + 0.13],
      [-0.1, B.sh - 0.34, B.waist + 0.15],
    ],
    pitch: 0.12,
    sway: 0.09 * sin(t * 4),
    hop: 0.02 * abs(sin(t * 8)),
    bag: true,
  }),
  cheer: (t, B) => ({
    hands: [
      [-B.top - 0.18, B.hy + 0.22 + 0.05 * sin(t * 13), 0.08],
      [B.top + 0.18, B.hy + 0.22 + 0.05 * sin(t * 13 + 1.6), 0.08],
    ],
    pitch: -0.2,
    hop: 0.2 * abs(sin(t * 6.4)),
  }),
  cheeks: (t, B) => ({
    hands: [
      [-B.top - 0.01, B.hy - 0.07, 0.2],
      [B.top + 0.01, B.hy - 0.07, 0.2],
    ],
    yaw: 0.16 * sin(t * 9),
    lean: -0.08,
  }),
  droop: (t, B) => ({
    hands: [
      [-B.hem * 0.66, B.hip * 0.78, 0.14],
      [B.hem * 0.66, B.hip * 0.78, 0.14],
    ],
    pitch: 0.42,
    lean: 0.14,
    sway: 0.012 * sin(t * 1.2),
  }),
  shrug: (t, B) => ({
    hands: [
      [-B.hem - 0.16, B.hip + 0.3, 0.16],
      [B.hem + 0.16, B.hip + 0.3, 0.16],
    ],
    pitch: 0.06,
    yaw: 0.1 * sin(t * 2),
  }),
  no: (t, B) => ({
    hands: [
      [-0.19, B.sh - 0.2, B.waist + 0.3],
      [0.19, B.sh - 0.2, B.waist + 0.3],
    ],
    yaw: 0.42 * sin(t * 9),
    lean: -0.07,
  }),
  fist: (t, B) => ({
    hands: [
      [-B.waist - 0.04, B.hip + 0.12, 0.02],
      [B.top + 0.12, B.hy + 0.06 + 0.07 * sin(t * 17), 0.22],
    ],
    lean: 0.13,
    pitch: -0.08,
    hop: 0.05 * abs(sin(t * 8.5)),
  }),
  give: (t, B) => ({
    hands: [
      [-0.07, B.hip + 0.36, B.waist + 0.4],
      [0.07, B.hip + 0.36, B.waist + 0.4],
    ],
    lean: 0.08,
  }),
  walk: (t, B, step) => ({
    hands: [
      rest(B, -1, -0.2 * sin(step), 0.04),
      rest(B, 1, 0.2 * sin(step), 0.04),
    ],
    lean: 0.06,
  }),
  stomp: (t, B, step) => ({
    hands: [
      rest(B, -1, -0.3 * sin(step), 0.03),
      rest(B, 1, 0.3 * sin(step), 0.03),
    ],
    lean: 0.18,
    pitch: 0.16,
  }),
  carry: (t, B, step) => ({
    hands: [
      [-0.15, B.hip + 0.2, B.waist + 0.22],
      [0.15, B.hip + 0.2, B.waist + 0.22],
    ],
    lean: 0.02,
    hop: step ? 0.015 * abs(sin(step)) : 0,
    bag: true,
  }),
}
