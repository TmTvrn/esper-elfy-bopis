// Lighting and lens for Tumble Yard — gentle, even morning light with warm
// peach and mint reflections, glowing ripe-pear lantern, and cozy ceiling lamps.
export const LIGHT = {
  park: 0.16,
  behind: '#4a3a58',
  dome: {at: [0.1, 4.1, 4.4], radius: 3.4, color: '#ffe4b8', power: 1.35},
  beams: [
    {from: [2.2, 4.5, 3.8], to: [1.5, 0.2, 4.8], wide: [0.6, 1.4], deep: 1.0, color: '#fff0cc', power: 0.03},
    {from: [-1.8, 4.5, 4.2], to: [-1.6, 0.2, 5.4], wide: [0.6, 1.4], deep: 1.0, color: '#ffe8c4', power: 0.03},
  ],
  fill: {above: '#ffe8c8', below: '#8ec4a8', power: 0.95},
  glint: {color: '#fff4d4', power: 1.35},
  halo: {power: 0.08, size: 0.55, tint: [0.35, 0.25]},
  front: {from: [0.1, 0.55, -1], color: '#fff6ea', power: 1.15},
  lamps: [
    // Giant glowing ripe-pear rice-paper lantern in upper center
    {at: [0.05, 3.15, 3.9], color: '#ffdf94', power: 1.45, size: 0.45},
    // Left & right glass bell pendant lamps
    {at: [1.95, 3.35, 5.8], color: '#ffe2a4', power: 0.85, size: 0.22},
    {at: [-1.85, 3.35, 5.6], color: '#ffe2a4', power: 0.85, size: 0.22},
    // Warm accent over Mendmoss and climbing wall
    {at: [-2.4, 2.5, 5.2], color: '#ffe0a8', power: 0.95, size: 0.35},
    {at: [2.8, 2.6, 4.2], color: '#ffe6b8', power: 0.90, size: 0.35},
    // Tower top lantern bulbs
    {at: [0.68, 2.02, 4.1], color: '#ffe498', power: 0.55, size: 0.14},
    {at: [-0.58, 2.02, 4.1], color: '#ffe498', power: 0.55, size: 0.14},
  ],
}
export const LENS = {wear: [0, 0], air: [0.001, 0.0005, 0.02, 0.0005], sat: 1.06, expose: 1.06, dusk: 0, shade: [1.01, 1.0, 0.99]}
export const KEY = {storeys: [0], key: 28}
