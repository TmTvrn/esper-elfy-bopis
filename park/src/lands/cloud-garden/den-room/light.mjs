// Where the light of Pellune's den comes from.
export const LIGHT = {
  park: 0.12, // little of the park's soft light: the den lives from its lanterns
  behind: '#4a2a58',
  // the warm glow that comes down through the cloth
  dome: {at: [0.6, 4.3, -4.4], radius: 1.8, color: '#ffb676', power: 2.2},
  beams: [],
  fill: {above: '#b890d0', below: '#8a5c88', power: 0.9},
  glint: {color: '#ffe0b0', power: 2.0},
  halo: {power: 0.12, size: 0.6, tint: [0.3, 0.4]},
  front: {from: [-0.2, 0.5, 1], color: '#ffe4cc', power: 1.1},
  lamps: [
    {at: [-2.2, 2.9, -4.25], color: '#ffc070', power: 1.0, size: 0.3}, // the great lanterns
    {at: [3.05, 2.8, -4.25], color: '#ffc070', power: 1.0, size: 0.3},
    {at: [0.7, 2.6, -5.5], color: '#ffc880', power: 0.8, size: 0.2},
    {at: [0.7, 1.1, -4.0], color: '#ffb860', power: 0.35, size: 0.2}, // the golden bell on the dais
    {at: [-6.0, 2.6, -6.0], color: '#ffc070', power: 0.8, size: 0.2},
    {at: [4.5, 2.6, -8.5], color: '#ffc070', power: 0.8, size: 0.2},
    {at: [-1.6, 2.4, -8.6], color: '#ffb868', power: 0.7, size: 0.2},
    {at: [-4.6, 2.9, -2.0], color: '#ffc070', power: 0.6, size: 0.2},
  ],
}
export const LENS = {wear: [0, 0], air: [0.002, 0.0008, 0.03, 0.0008], sat: 1.05, expose: 1.12, dusk: 0, shade: [1, 0.98, 1]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [2], key: 24}
