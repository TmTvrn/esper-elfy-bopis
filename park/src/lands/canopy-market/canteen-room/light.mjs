// Lighting rig for Sky Canteen & Melt House: warm appetizing food-court pendants,
// sunlit canopy clerestory beams, under-hood kitchen glow, and cool display bounce.
export const LIGHT = {
  park: 0.16,
  behind: '#2a1e44',
  dome: {at: [2.6, 4.3, 0.5], radius: 2.2, color: '#ffd490', power: 1.15},
  beams: [
    {from: [4.2, 4.8, -3.2], to: [1.6, 0.1, -1.6], wide: [0.55, 1.35], deep: 0.6, color: '#ffe8b4', power: 0.032},
    {from: [4.6, 4.8, 0.4], to: [1.8, 0.1, 1.2], wide: [0.65, 1.55], deep: 0.65, color: '#ffe8b4', power: 0.034},
    {from: [4.2, 4.8, 3.8], to: [1.6, 0.1, 3.4], wide: [0.55, 1.35], deep: 0.6, color: '#ffe8b4', power: 0.03},
  ],
  fill: {above: '#c8dce8', below: '#8c5a50', power: 0.82},
  glint: {color: '#ffebc2', power: 1.55},
  halo: {power: 0.11, size: 0.55, tint: [0.32, 0.38]},
  front: {from: [1.0, 0.62, -0.32], color: '#fff2e4', power: 1.08},
  lamps: [
    // Under-hood kitchen & Dripburger counter lamps
    {at: [-1.1, 2.15, 0.6], color: '#ffd078', power: 0.95, size: 0.35},
    {at: [-1.1, 2.15, 2.0], color: '#ffd078', power: 1.0, size: 0.35},
    {at: [-1.1, 2.15, 3.4], color: '#ffd078', power: 0.95, size: 0.35},
    // Melt House & Jelly Milk showcase warm-pastel lamps
    {at: [0.2, 2.35, -1.4], color: '#ffca88', power: 1.05, size: 0.38},
    {at: [0.2, 2.35, -3.3], color: '#ffb8dc', power: 0.9, size: 0.36},
    // Brioche pendant lanterns over queue & dining edge
    {at: [2.6, 3.4, -2.2], color: '#ffc86e', power: 1.1, size: 0.45},
    {at: [2.6, 3.4, 1.2], color: '#ffc86e', power: 1.15, size: 0.45},
    {at: [2.6, 3.4, 4.2], color: '#ffc86e', power: 1.0, size: 0.42},
    {at: [5.4, 3.3, 0.2], color: '#ffd68c', power: 1.05, size: 0.48},
  ],
}

export const LENS = {wear: [0, 0], air: [0.0018, 0.0007, 0.025, 0.0007], sat: 1.04, expose: 1.08, dusk: 0, shade: [1.01, 0.99, 1.02]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [1], key: 28}
