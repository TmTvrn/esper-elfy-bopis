// Where the light of the Fossil Dig comes from. Only the lead changes this. A piece that makes a lamp puts its bulb at one of these places.
export const LIGHT = {
  park: 0.7, // the park's own soft light would wash out the reds
  // the sun behind the thin place of the tent, upper left
  dome: {at: [-4.3, 5.3, -2.85], radius: 1.15, color: '#ffdca0', power: 32},
  beams: [ // they fall behind the spine, so that no bone is veiled
    {from: [-4.9, 5.4, -3.2], to: [-9.6, 2.9, -7.0], wide: [0.2, 0.9], color: '#ffc470', power: 0.6, near: 3},
    {from: [-4.6, 5.4, -3.3], to: [-7.6, 2.4, -7.8], wide: [0.1, 0.42], color: '#ffd080', power: 0.8, near: 3},
    {from: [-4.3, 5.4, -3.4], to: [-5.4, 1.9, -8.2], wide: [0.35, 1.5], color: '#ffc070', power: 0.55, near: 3},
    {from: [-3.8, 5.4, -3.4], to: [-3.6, 2.0, -8.4], wide: [0.08, 0.4], color: '#ffd080', power: 0.6, near: 3},
    {from: [-4.2, 5.45, -2.8], to: [-5.2, 4.0, -5.0], wide: [0.9, 1.7], color: '#ffc060', power: 0.4, near: 3}, // the glow around the hole
    {from: [1.6, 5.3, -8.6], to: [0.4, 0.6, -6.2], wide: [0.2, 0.9], color: '#ffd08a', power: 0.14, near: 6},
  ],
  glint: {color: '#ffe0a8', power: 1.1}, // a window for brass and steel to mirror
  fill: {above: '#8c86a8', below: '#b88c78', power: 2.1},
  halo: {power: 0.36, size: 3.4},
  front: {from: [-0.6, 0.7, 0.62], color: '#ffe4c0', power: 4.8},
  lamps: [
    {at: [-8.95, 3.82, -4.85], color: '#ffb24e', power: 3.2, size: 0.1}, // bell lamps on the west beam, near to far
    {at: [-8.95, 3.82, -6.6], color: '#ffb24e', power: 3.2, size: 0.1},
    {at: [-8.95, 3.82, -8.4], color: '#ffb24e', power: 3.2, size: 0.1},
    {at: [-8.95, 3.82, -2.6], color: '#ffb24e', power: 2.6, size: 0.1}, // the fourth, left of the picture
    {at: [0.5, 3.6, -3.6], color: '#ffb24e', power: 1.5, size: 0.08}, // caged bulb on the neck
    {at: [-7.12, 3.38, -9.96], color: '#ffc06a', power: 0.8, size: 0.1}, // hoods on the gantry
    {at: [2.32, 3.38, -9.96], color: '#ffc06a', power: 0.8, size: 0.1},
    {at: [2.62, 2.32, -9.25], color: '#ffb24e', power: 0.6, size: 0.07}, // round lantern on the counter
    {at: [-1.2, 3.3, -1.2], color: '#ffdcb0', power: 2.0, size: 0.6}, // a soft one for the dig tray
    {at: [2.72, 1.9, -6.2], color: '#ffd8a0', power: 8, size: 0.13}, // the caged bulb inside the slide
    {at: [2.3, 3.2, -4.6], color: '#ffcc98', power: 3.4, size: 0.5}, // a soft one for the slide and the east rocks
    {at: [-7.6, 2.4, -5.4], color: '#ffa860', power: 2.8, size: 0.5}, // and one for the west wall
    {at: [0.6, 2.6, -9.2], color: '#7a9cff', power: 1.6, size: 0.5}, // cool light from the works behind
    {at: [-1.4, 3.3, -8.7], color: '#ffae5c', power: 2.6, size: 0.5}, // warm on the finds rack, from its two small lamps
    {at: [-3.4, 4.3, -4.2], color: '#ffbc70', power: 4.2, size: 0.7}, // the sun on the inside of the tent, left
    {at: [1.6, 4.4, -7.4], color: '#ffcf96', power: 2.2, size: 0.7}, // and right, toward the back
  ],
}
/** How the lens looks at this room: no drawn edges, because the materials wear by themselves, warm shade, a little haze. */
export const LENS = {wear: [0, 0], air: [0.0012, 0.0006, 0.03, 0.0006], sat: 0.96, expose: 1.8, dusk: 0, snap: 0.22, shade: [1, 0.98, 1.02]}
/** How light the park keeps this room (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [1], key: 20}
