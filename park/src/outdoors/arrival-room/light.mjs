// Where the light of the front entrance comes from: a low golden sun on the left, violet shade, warm lanterns.
export const LIGHT = {
  park: 0.1,
  dome: {at: [-46, 34, 14], radius: 26, color: '#ffb468', power: 22, sun: true},
  fill: {above: '#b088b8', below: '#b0684c', power: 0.9},
  glint: {color: '#ffd8a0', power: 1.1},
  halo: {power: 0.17, size: 3.2, tint: [0.3, 0.4]},
  front: {from: [-0.5, 0.5, 0.7], color: '#ffcc98', power: 1.15},
  lamps: [
    {at: [-12.9, 2.2, -16.6], color: '#ffac50', power: 3.2, size: 0.4},
    {at: [8.3, 2.2, -17], color: '#ffac50', power: 3.2, size: 0.4},
    {at: [-1.2, 3.6, -20.4], color: '#ff9cc8', power: 2.6, size: 0.6},
    {at: [-8.2, 1.6, -19.4], color: '#ffac50', power: 2.4, size: 0.3},
    {at: [4.2, 1.6, -19.4], color: '#ffac50', power: 2.4, size: 0.3},
    {at: [2.98, 3.6, -13.2], color: '#ffac50', power: 1.6, size: 0.2},
    {at: [9.97, 3.0, -11.6], color: '#ffa070', power: 2.2, size: 0.5},
    {at: [-13.4, 3.3, -13.2], color: '#ffac50', power: 1.8, size: 0.2},
    {at: [-2, 1.4, -26], color: '#4ce8e0', power: 4, size: 0.8},
  ],
}
export const LENS = {wear: [0, 0], air: [0.0035, 0.0012, 0.05, 0.0012], sat: 1.04, expose: 1.02, dusk: 0, shade: [1, 0.98, 1.04]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [0], key: 60}
