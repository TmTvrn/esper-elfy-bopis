// Deep Glow mineral creatures as display figures: Shardling and Vug.
import {PI, crystal} from './figure-frame.mjs'

// #8 Shardling: crouching amethyst sprite, four bent legs ending in diamond points, an asymmetric backswept prism crest with
// one very tall spike, a pitch-black geode face ringed in honey quartz with two floating fiery diamond eyes.
export function shardling(f) {
  const {B, R, S, L, C, K} = f
  C(0, 0, 0, 0.4, 0.025, '#243a78')
  for (let i = 0; i < 14; i++) {
    const a = (i * PI * 2) / 14
    B(-0.1 + 0.15 * Math.cos(a), 0.03, 0.19 * Math.sin(a), 0.02, 0.008, 0.02, '#ffd45a', true)
  } // golden ripple
  for (const z of [-1, 1]) {
    L([0.05, 0.14, z * 0.1], [-0.08, 0.2, z * 0.2], 0.032, '#7a34c0')
    L([-0.08, 0.2, z * 0.2], [-0.18, 0.05, z * 0.22], 0.028, '#7a34c0')
    K('spire', -0.18, 0.03, z * 0.22, 0.025, 0.06, 0.025, '#e6c6ff', 0, 0, PI)
    L([0.12, 0.14, z * 0.1], [0.2, 0.2, z * 0.2], 0.032, '#7a34c0')
    L([0.2, 0.2, z * 0.2], [0.24, 0.04, z * 0.22], 0.028, '#7a34c0')
    K('spire', 0.24, 0.02, z * 0.22, 0.025, 0.06, 0.025, '#e6c6ff', 0, 0, PI)
  }
  K('stone', 0.02, 0.2, 0, 0.2, 0.12, 0.18, '#8a3fd1')
  K('stone', 0.0, 0.24, 0, 0.13, 0.1, 0.12, '#a45be8')
  const spikes = [
    [0.1, 0, 0.3, 0.07],
    [0.06, 0.1, 0.18, 0.05],
    [0.08, -0.1, 0.22, 0.05],
    [0.0, 0.14, 0.14, 0.045],
    [0.02, -0.15, 0.12, 0.045],
    [0.14, 0.05, 0.46, 0.06],
  ]
  for (const [x, z, h, r] of spikes) crystal(f, x, 0.26, z, h, r, '#8f45d8', '#ff7fe0', 0.3)
  R(-0.2, 0.22, 0, 0.04, 0.1, 0.12, '#0d0818') // black geode cavity
  for (let i = 0; i < 11; i++) {
    const a = (i * PI * 2) / 11
    K('spire', -0.215, 0.22 + 0.1 * Math.sin(a), 0.12 * Math.cos(a), 0.014, 0.04, 0.014, '#e8b43a', 0, 0, PI / 2)
  }
  for (const z of [-1, 1]) K('stone', -0.235, 0.225, z * 0.04, 0.02, 0.026, 0.02, '#ffd23a', 0, 0, 0, true)
}

// #10 Vug: squat boulder of dark speckled granite split by a vertical amethyst vein, iron staples across the seam, two tiny
// lavender eyes and a worried frown on the left half, orange lichen, a ragged navy cloak, chain belt with an iron hook,
// sneezing a jet of violet shards up from the crack.
export function vug(f) {
  const {B, R, S, L, C, K} = f
  const granite = '#4a4c52'
  for (const z of [-1, 1]) {
    C(0, 0.04, z * 0.12, 0.075, 0.12, '#3a3a42')
    B(-0.05, 0.03, z * 0.12, 0.17, 0.06, 0.14, '#2a2a30')
  } // heavy booted legs
  K('box', 0.12, 0.38, 0, 0.05, 0.5, 0.6, '#243060', 0, 0, -0.1) // ragged navy cloak behind
  for (const z of [-1, 1]) {
    K('tri', 0.0, 0.14, z * 0.32, 0.1, 0.3, 0.1, '#243060', 0, 0, PI + z * 0.2)
    K('tri', -0.14, 0.2, z * 0.33, 0.12, 0.28, 0.1, '#243060', 0, 0, PI)
  }
  R(0, 0.38, 0, 0.26, 0.3, 0.28, granite)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.1
    R(-0.2 * Math.cos(a * 0.4), 0.28 + 0.22 * Math.abs(Math.sin(a)), 0.25 * Math.sin(a * 1.3), 0.022, 0.02, 0.022, '#6a6c74')
  }
  B(-0.258, 0.45, 0, 0.025, 0.5, 0.045, '#9c4ee0') // amethyst vein
  for (const y of [0.28, 0.4, 0.52]) B(-0.268, y, 0, 0.012, 0.02, 0.1, '#8a5a3a') // rusty staples
  for (const z of [0.07, 0.15]) S(-0.262, 0.5, z, 0.022, '#cdb0ff', true) // two tiny lavender eyes, left half
  B(-0.262, 0.43, 0.1, 0.012, 0.012, 0.1, '#17121f', false, 0.3) // worried frown
  for (const z of [0.05, 0.12, 0.17]) S(-0.255, 0.56, z, 0.016, '#d9722a')
  for (let i = 0; i < 14; i++) {
    const a = (i * PI * 2) / 14
    S(-0.02 + 0.29 * Math.cos(a) * 0.95, 0.22, 0.3 * Math.sin(a), 0.01, '#7a7a82')
  } // chain belt
  K('spire', -0.27, 0.15, -0.1, 0.014, 0.07, 0.014, '#8a8a92', 0, 0, PI)
  for (const z of [-1, 1]) {
    L([0, 0.34, z * 0.27], [-0.12, 0.3, z * 0.2], 0.04, '#5c5e66')
  } // arms clutching the cloak
  for (let i = 0; i < 7; i++) {
    const t = i / 6
    K(
      'spire',
      -0.2 - 0.02 * t,
      0.7 + 0.28 * t - 0.2 * t * t,
      -0.02 - 0.34 * t,
      0.022 - 0.003 * i,
      0.12,
      0.022 - 0.003 * i,
      '#b46cff',
      0,
      0,
      -0.8 * t + (i % 2 ? 0.2 : -0.2),
      false,
    )
  }
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    S(-0.22, 0.75 + 0.25 * t - 0.15 * t * t + 0.01, -0.04 - 0.38 * t, 0.014, '#ff9fff', true)
  }
}
