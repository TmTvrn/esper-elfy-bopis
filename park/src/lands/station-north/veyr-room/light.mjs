// Twilight arrival court lighting for Scene 42 — Guest Lot · VEYR Scouts Lane.
export const LIGHT = {
  park: 0.24,
  behind: '#362c5c',
  // Cool twilight sky dome contrasting with warm amber canopy lamps & cyan hover-pad underglow
  dome: {at: [-1.0, 6.2, -1.5], radius: 4.5, color: '#a8a4e8', power: 1.25},
  beams: [],
  fill: {above: '#9e98d8', below: '#4e4268', power: 0.82},
  glint: {color: '#ffe4b4', power: 2.4},
  halo: {power: 0.14, size: 0.52, tint: [0.35, 0.35]},
  front: {from: [0.35, 0.45, 0.8], color: '#ffe8cc', power: 1.1},
  lamps: [
    {at: [0.3, 3.6, -0.4], color: '#ffc978', power: 1.05, size: 0.35},   // Central overhead canopy lamp
    {at: [-2.4, 3.6, 1.4], color: '#ffc978', power: 0.9, size: 0.35},    // Left overhead canopy lamp
    {at: [2.2, 3.6, -2.2], color: '#ffc978', power: 0.9, size: 0.35},    // Right overhead canopy lamp
    {at: [0.3, 0.45, -0.3], color: '#64ecff', power: 0.72, size: 0.38},  // Hero Mint Scout hover-pad underglow
    {at: [2.0, 0.45, -1.6], color: '#64ecff', power: 0.62, size: 0.35},  // Coral Scout hover-pad underglow
    {at: [-1.9, 0.45, 0.8], color: '#64ecff', power: 0.62, size: 0.35},  // Buttercup Scout hover-pad underglow
    {at: [1.4, 1.35, 1.6], color: '#ffcf88', power: 0.55, size: 0.25},   // Foreground lane bollards
  ],
}
export const LENS = {wear: [0, 0], air: [0.0018, 0.0007, 0.024, 0.0008], sat: 1.08, expose: 1.15, dusk: 0.12, shade: [0.98, 0.97, 1.02]}
export const KEY = {storeys: [0], key: 32}
