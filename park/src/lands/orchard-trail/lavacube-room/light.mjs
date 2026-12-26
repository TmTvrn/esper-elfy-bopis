// Dramatic volcanic + Attic Plaza twilight lighting rig for Sector 13 Lava Cube.
export const LIGHT = {
  park: 0.14,
  behind: '#1c1830',
  dome: {at: [0.0, 2.8, 0.0], radius: 2.2, color: '#ff8a34', power: 1.25},
  beams: [
    {from: [3.2, 4.8, 2.2], to: [0.4, 0.1, 0.2], wide: [0.55, 1.5], deep: 0.65, color: '#ffd494', power: 0.03},
    {from: [-1.8, 4.8, -2.4], to: [0.0, 0.2, -0.4], wide: [0.6, 1.4], deep: 0.6, color: '#ff9648', power: 0.028},
  ],
  fill: {above: '#7c88b8', below: '#8c3a1e', power: 0.78},
  glint: {color: '#ffbe68', power: 1.7},
  halo: {power: 0.16, size: 0.62, tint: [0.45, 0.22]},
  front: {from: [0.92, 0.58, 0.28], color: '#ffe4c4', power: 0.96},
  lamps: [
    // Lava Cube molten crater & fissure core glow
    {at: [0.0, 2.18, 0.0], color: '#ff7a20', power: 1.45, size: 0.55},
    {at: [1.05, 1.15, 0.35], color: '#ff6418', power: 1.0, size: 0.38},
    {at: [-0.95, 1.15, -0.35], color: '#ff6418', power: 0.9, size: 0.38},
    // Glowing volcanic crystal clusters & magma path
    {at: [-1.85, 0.85, 1.55], color: '#d462ff', power: 0.85, size: 0.34},
    {at: [1.65, 0.85, -2.0], color: '#4ce8e0', power: 0.8, size: 0.32},
    {at: [2.6, 0.35, -0.6], color: '#ff741c', power: 0.85, size: 0.38},
    // Attic Plaza hanging copper-crater ember lanterns
    {at: [2.4, 3.65, 2.3], color: '#ffc86a', power: 1.05, size: 0.44},
    {at: [-2.2, 3.65, 2.2], color: '#ffc86a', power: 1.0, size: 0.42},
    {at: [2.4, 3.65, -2.5], color: '#ffc86a', power: 1.0, size: 0.42},
    {at: [-2.2, 3.65, -2.5], color: '#ffc86a', power: 0.95, size: 0.42},
  ],
}

export const LENS = {wear: [0, 0], air: [0.0022, 0.0008, 0.032, 0.0008], sat: 1.08, expose: 1.08, dusk: 0.12, shade: [1.02, 0.98, 1.03]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [2], key: 26}
