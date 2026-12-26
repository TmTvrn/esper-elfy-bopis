// Where the light of the theatre comes from. Only the lead changes this. A piece that makes a lamp puts its bulb at one of these places.
export const LIGHT = {
  // the spotlight over the star
  dome: {at: [-1, 7, -9.6], radius: 0.7, color: '#ffd79a', power: 14},
  beams: [{from: [0.25, 6.3, -10.9], to: [0.25, 1.0, -10.9], wide: [0.4, 2.7], deep: 0.3, color: '#ffb070', power: 0.27}],
  fill: {above: '#7a5a5c', below: '#8a6450', power: 2.5},
  glint: {color: '#ffd29a', power: 2.6},
  halo: {power: 0.13, size: 0.75, tint: [0.18, 0.42]},
  front: {from: [-0.3, 0.35, 1], color: '#ffc48a', power: 2.5},
  lamps: [
    {at: [-3.23, 6.22, -9.3], color: '#ffb24e', power: 1.3, size: 0.09}, // lantern left
    {at: [3.57, 5.9, -9.3], color: '#ffb24e', power: 1.3, size: 0.09}, // lantern right
    {at: [-3.52, 0.83, -9.45], color: '#ffb868', power: 1.5, size: 0.12}, // footlights, left to right
    {at: [-2.25, 0.83, -9.45], color: '#ffb868', power: 1.5, size: 0.12},
    {at: [-0.58, 0.84, -9.45], color: '#ffb868', power: 1.5, size: 0.12},
    {at: [1.36, 0.86, -9.45], color: '#ffb868', power: 1.5, size: 0.12},
    {at: [4.65, 0.88, -9.45], color: '#ffb868', power: 1.5, size: 0.12},
    {at: [1.37, 2.59, -10.3], color: '#ffbc70', power: 1.3, size: 0.1}, // the cane
    {at: [-2.65, 5.83, -9.5], color: '#ffb24e', power: 0.6, size: 0.08}, // large bulbs on the rails
    {at: [3.11, 5.84, -9.5], color: '#ffb24e', power: 0.6, size: 0.08},
    {at: [-10.02, 3.75, -12.4], color: '#ffb24e', power: 0.9, size: 0.08}, // in the wings
    {at: [-8.17, 3.35, -12.4], color: '#ffb24e', power: 0.9, size: 0.08},
    {at: [-5.1, 1.15, -7.4], color: '#ffb24e', power: 0.5, size: 0.12}, // the golden hand
    {at: [-1, 6.2, -1.6], color: '#ffc890', power: 3.2, size: 0.5}, // the brass sun over the seats
    {at: [-7, 5.7, -7.5], color: '#ffd9b4', power: 2.2, size: 0.5}, // a soft one for the faces of the guardian
    {at: [4.6, 4.6, -7.4], color: '#ffd0a0', power: 1.4, size: 0.5}, // and one for the eyes on the right
  ],
}
/** How the lens looks at this room: no drawn edges, because the materials wear by themselves, and shade that stays red instead of turning to the blue of the night. */
export const LENS = {wear: [0, 0], air: [0.002, 0.0008, 0.03, 0.0008], sat: 1, expose: 1.5, dusk: 0, shade: [1, 0.99, 0.98]}
/** How light the park keeps this hall (render/light.mjs, 80 is as painted). It is two storeys high. */
export const KEY = {storeys: [1, 2], key: 24}
