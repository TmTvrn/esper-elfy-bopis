// Where the light of Arrival Dock comes from: clear joyful morning, sun glitter on the water throwing light up under the purple sail roof.
export const LIGHT = {
  park: 0.3,
  behind: '#6ea8dc',
  dome: {at: [9.0, 6.8, -8.5], radius: 7.0, color: '#fff0c4', power: 1.05},
  fill: {above: '#96ccf4', below: '#3ab8be', power: 1.1},
  glint: {color: '#ffeec2', power: 1.15},
  halo: {power: 0.14, size: 0.48, tint: [0.35, 0.35]},
  front: {from: [-0.5, 0.85, 0.45], color: '#fff2d8', power: 1.05},
  lamps: [
    {at: [3.6, 3.0, -5.3], color: '#ffd068', power: 1.05, size: 0.32},
    {at: [7.6, 3.0, -5.3], color: '#ffd068', power: 0.95, size: 0.32},
    {at: [11.6, 3.0, -5.3], color: '#ffd068', power: 0.85, size: 0.32},
  ],
}
export const LENS = {wear: [0, 0], air: [0.0016, 0.0005, 0.018, 0.0005], sat: 1.06, expose: 1.05, dusk: 0, shade: [1.0, 1.0, 1.02]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [0], key: 60}
