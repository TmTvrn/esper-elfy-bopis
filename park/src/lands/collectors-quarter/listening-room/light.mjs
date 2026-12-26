// Indoor golden hour lighting for Listening Room: warm honey light from the mushroom-rib ceiling, pink/turquoise fountain glow, soft haze.
export const LIGHT = {
  park: 0.24,
  behind: '#3c243a',
  dome: {at: [-0.4, 3.85, -3.2], radius: 5.5, color: '#ffd484', power: 1.65},
  fill: {above: '#f4ba68', below: '#8c4c58', power: 1.15},
  glint: {color: '#88fff6', power: 1.55},
  halo: {power: 0.16, size: 0.48, tint: [0.38, 0.35]},
  front: {from: [-0.3, 0.72, 0.8], color: '#ffebd0', power: 1.35},
  lamps: [
    {at: [-0.52, 2.05, -2.88], color: '#58fff4', power: 1.4, size: 0.55},
    {at: [-0.52, 3.45, -2.88], color: '#ffca68', power: 1.5, size: 0.55},
    {at: [2.0, 2.3, -8.2], color: '#ffd06e', power: 1.45, size: 0.55},
    {at: [2.4, 2.8, -8.8], color: '#ff8ec8', power: 1.1, size: 0.45},
    {at: [1.9, 1.8, -2.0], color: '#c4ff62', power: 0.9, size: 0.4},
    {at: [3.2, 3.1, -4.5], color: '#ffc462', power: 1.25, size: 0.45},
    {at: [-2.4, 2.6, -4.2], color: '#ffaa54', power: 1.0, size: 0.4},
  ],
}
export const LENS = {wear: [0, 0], air: [0.0022, 0.0007, 0.026, 0.0007], sat: 1.08, expose: 1.22, dusk: 0.04, shade: [1.02, 0.99, 0.96]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [1], key: 44}
