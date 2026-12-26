// Where the light of the Fossil Dig comes from. Only the lead changes this. A piece that makes a lamp puts its bulb at one of these places.
export const LIGHT = {
  // the sun behind the thin place of the tent, upper left
  dome: {at: [-3.5, 5.15, -2.7], radius: 1.15, color: '#ffdca8', power: 30},
  beams: [ // they fall behind the spine, so that no bone is veiled
    {from: [-4.5, 5.35, -3.2], to: [-9.6, 2.9, -7.4], wide: [0.12, 0.6], color: '#ffc070', power: 0.6, near: 3},
    {from: [-4.1, 5.35, -3.3], to: [-8.0, 2.4, -7.8], wide: [0.1, 0.45], color: '#ffc070', power: 0.75, near: 3},
    {from: [-3.6, 5.35, -3.4], to: [-6.2, 1.9, -8.2], wide: [0.16, 0.85], color: '#ffbc6a', power: 0.62, near: 3},
    {from: [-3.1, 5.35, -3.4], to: [-4.2, 2.0, -8.4], wide: [0.08, 0.4], color: '#ffc070', power: 0.5, near: 3},
    {from: [1.6, 5.3, -8.6], to: [0.4, 0.6, -6.2], wide: [0.2, 0.9], color: '#ffc27a', power: 0.32, near: 6},
  ],
  glint: {color: '#ffe0a8', power: 1.1}, // a window for brass and steel to mirror
  fill: {above: '#a08ca8', below: '#c89478', power: 3.0},
  front: {from: [-0.35, 0.45, 1], color: '#ffe0c4', power: 3.3},
  lamps: [
    {at: [-8.95, 3.82, -4.85], color: '#ffb24e', power: 3.2, size: 0.1}, // bell lamps on the west beam, near to far
    {at: [-8.95, 3.82, -6.6], color: '#ffb24e', power: 3.2, size: 0.1},
    {at: [-8.95, 3.82, -8.4], color: '#ffb24e', power: 3.2, size: 0.1},
    {at: [-8.95, 3.82, -2.6], color: '#ffb24e', power: 2.6, size: 0.1}, // the fourth, left of the picture
    {at: [0.5, 3.6, -3.6], color: '#ffb24e', power: 1.5, size: 0.08}, // caged bulb on the neck
    {at: [-7.12, 3.38, -9.96], color: '#ffc06a', power: 0.8, size: 0.1}, // hoods on the gantry
    {at: [2.32, 3.38, -9.96], color: '#ffc06a', power: 0.8, size: 0.1},
    {at: [2.62, 2.32, -9.25], color: '#ffb24e', power: 0.6, size: 0.07}, // round lantern on the counter
    {at: [-1.3, 2.7, -0.9], color: '#ffdcb0', power: 2.4, size: 0.6}, // a soft one for the dig tray
    {at: [2.72, 1.9, -6.2], color: '#ffd8a0', power: 5, size: 0.13}, // the caged bulb inside the slide
    {at: [2.3, 3.2, -4.6], color: '#ffcc98', power: 3.4, size: 0.5}, // a soft one for the slide and the east rocks
    {at: [-7.6, 2.4, -5.4], color: '#ffa860', power: 2.8, size: 0.5}, // and one for the west wall
    {at: [0.6, 2.6, -9.2], color: '#7a9cff', power: 1.6, size: 0.5}, // cool light from the works behind
    {at: [-3.4, 2.6, -8.6], color: '#7a9cff', power: 1.4, size: 0.5},
    {at: [-3.4, 4.3, -4.2], color: '#ffbc70', power: 4.2, size: 0.7}, // the sun on the inside of the tent, left
    {at: [1.6, 4.4, -7.4], color: '#ff9a5a', power: 2.2, size: 0.7}, // and right, toward the back
  ],
}
/** How the lens looks at this room: no drawn edges, because the materials wear by themselves, warm shade, a little haze. */
export const LENS = {wear: [0, 0], air: [0.004, 0.0012, 0.03, 0.0008], sat: 0.96, expose: 1.8, dusk: 0, snap: 0.22, shade: [1, 0.98, 1.02]}
/** How light the park keeps this room (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [1], key: 24}
