// Lighting for Ember Peak: rich dusk under glass roofs, blazing orange lava glow close up, cool violet/teal beyond.
import {pt} from './frame.mjs'

export const LIGHT = {
  park: 0.06,
  behind: '#181433',
  // Warm volcano caldera & lava dome glow right at the heart of the scene
  dome: {at: pt(-0.15, 2.55, 4.25), radius: 2.6, color: '#ff7d28', power: 1.65},
  beams: [
    {from: pt(-0.15, 3.9, 4.2), to: pt(-0.25, 0.3, 3.8), wide: [0.45, 1.35], deep: 0.7, color: '#ff8a3d', power: 0.05},
    {from: pt(2.4, 3.5, 3.4), to: pt(2.2, 0.4, 3.1), wide: [0.35, 0.9], deep: 0.5, color: '#ffaa4d', power: 0.035},
  ],
  // Cool twilight indigo from above, rich warm lava bounce from below
  fill: {above: '#4c5da6', below: '#d46028', power: 0.72},
  glint: {color: '#ffd28a', power: 1.65},
  halo: {power: 0.22, size: 0.8, tint: [0.50, 0.22]},
  front: {from: [0.65, 0.55, 0.52], color: '#ffdcc2', power: 0.58},
  lamps: [
    // Volcano lava pools & cascading front streams
    {at: pt(-0.85, 0.45, 3.25), color: '#ff6f1a', power: 1.65, size: 0.50},
    {at: pt(-0.30, 0.55, 3.40), color: '#ff7d24', power: 1.45, size: 0.44},
    {at: pt(-0.62, 1.55, 3.55), color: '#ff7d24', power: 1.15, size: 0.40},
    // Volcano crystal crown & smoke core
    {at: pt(-0.12, 3.15, 4.15), color: '#ff9030', power: 1.85, size: 0.72},
    // Clockwork hatch warm brass interior & operator
    {at: pt(0.32, 1.55, 3.25), color: '#ffb84d', power: 1.15, size: 0.35},
    // Campfire corner on the right
    {at: pt(2.45, 0.55, 3.05), color: '#ff7a24', power: 1.65, size: 0.52},
    // Left foreground archway brass lantern
    {at: pt(-1.52, 2.38, 1.95), color: '#ffbe4d', power: 1.25, size: 0.34},
    // Tent hanging camp lanterns
    {at: pt(2.22, 1.82, 2.85), color: '#ffbe55', power: 0.95, size: 0.28},
    // Mid-left plaza lantern & distant warm shop fronts
    {at: pt(-2.25, 1.65, 5.20), color: '#ffb852', power: 1.05, size: 0.38},
    {at: pt(1.50, 2.40, 7.80), color: '#ff9e4a', power: 0.95, size: 0.60},
    {at: pt(-1.80, 2.80, 8.50), color: '#8f6ce0', power: 0.80, size: 0.75},
  ],
}

export const LENS = {
  wear: [0, 0],
  air: [0.0028, 0.0014, 0.055, 0.0018],
  sat: 1.10,
  expose: 1.06,
  dusk: 0.16,
  shade: [1.03, 0.97, 1.06],
}

export const KEY = {storeys: [2], key: 26}
