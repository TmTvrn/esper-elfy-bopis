// Where the light of the Crystal Choir comes from.
export const LIGHT = {
  park: 0.12, // little of the park's soft light: the room lives from its geode and its lamps
  behind: '#3a2a58',
  // the geode, a violet window in the ceiling
  dome: {at: [-0.5, 5.2, -3.5], radius: 1.8, color: '#e0b4ff', power: 1.7},
  beams: [],
  fill: {above: '#a88cc8', below: '#8c6c90', power: 0.8},
  glint: {color: '#ffe4c0', power: 2.2},
  halo: {power: 0.12, size: 0.6, tint: [0.3, 0.4]},
  front: {from: [-0.3, 0.4, 1], color: '#fff0dc', power: 1.15},
  lamps: [
    {at: [-4.2, 2.5, -4.6], color: '#ffc070', power: 0.6, size: 0.15}, // under the awnings
    {at: [-2.4, 1.5, -6.5], color: '#6a8cff', power: 0.8, size: 0.4}, // the gate
    {at: [-3.4, 3.3, -6.0], color: '#ffd8a0', power: 0.5, size: 0.4}, // the ring of prisms
    {at: [-1.9, 2.6, -10.2], color: '#ffb860', power: 0.8, size: 0.2}, // the alcove
    {at: [1.4, 2.4, -9.6], color: '#d8a0ff', power: 0.6, size: 0.3}, // the case at the back
    {at: [3.9, 3.2, -7.6], color: '#ffc880', power: 0.6, size: 0.2}, // the columns
    {at: [3.2, 2.3, -5.6], color: '#ffc070', power: 0.5, size: 0.15}, // over the shelves
    {at: [3.2, 2.3, -2.8], color: '#ffc070', power: 0.5, size: 0.15},
    {at: [-0.2, 3.6, -3.4], color: '#e8c0ff', power: 0.8, size: 0.5}, // what falls from the geode
  ],
}
export const LENS = {wear: [0, 0], air: [0.002, 0.0008, 0.03, 0.0008], sat: 1.05, expose: 1.12, dusk: 0, shade: [1, 0.98, 1]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [2], key: 24}
