// Where the light of Canopy Dining comes from.
export const LIGHT = {
  park: 0.12,
  behind: '#243a28',
  // the great blossom over the aisle
  dome: {at: [4.4, 3.0, 0.7], radius: 1.6, color: '#ffc070', power: 1.15},
  beams: [[1.2, -1.3, 1.6], [3.4, -2.1, 1.3], [6.6, 0.4, 1.7], [10.5, -1.2, 1.9], [15, 0.8, 2.1], [20.5, -0.8, 2.3], [26, 0.6, 2.4]].map(([x, z, w]) => ({from: [x - 0.9, 3.9, z - 0.9], to: [x + 0.7, 0.1, z + 0.6], wide: [w * 0.22, w * 0.5], deep: 0.5, color: '#ffe8a0', power: 0.035})),
  fill: {above: '#a4c49c', below: '#8c5450', power: 0.75}, // green from the leaves, warm from the tiles
  glint: {color: '#ffe8b0', power: 1.6},
  halo: {power: 0.12, size: 0.6, tint: [0.3, 0.4]},
  front: {from: [-1, 0.7, 0.15], color: '#fff0e4', power: 1.05},
  lamps: [
    {at: [1.5, 2.6, -2.05], color: '#ffb858', power: 0.9, size: 0.25},
    {at: [1.5, 2.6, 2.05], color: '#ffb858', power: 0.9, size: 0.25},
    {at: [5.2, 2.6, -2.05], color: '#ffb858', power: 0.9, size: 0.25},
    {at: [5.2, 2.6, 2.05], color: '#ffb858', power: 0.8, size: 0.25},
    {at: [9.6, 2.7, 0], color: '#ffb858', power: 1.1, size: 0.4},
    {at: [15.5, 2.7, 0], color: '#ffb858', power: 1.2, size: 0.5},
    {at: [22, 2.7, 0], color: '#ffb858', power: 1.2, size: 0.5},
    {at: [29, 2.7, 0], color: '#ffc470', power: 1.2, size: 0.5},
  ],
}
export const LENS = {wear: [0, 0], air: [0.002, 0.0008, 0.03, 0.0008], sat: 1.0, expose: 1.1, dusk: 0, shade: [1, 0.99, 1.02]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [1], key: 24}
