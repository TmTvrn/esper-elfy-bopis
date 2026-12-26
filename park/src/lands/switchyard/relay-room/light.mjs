// Dark industrial workshop lighting for Relay Works: neon cyan/pink edges, warm key light on robot hands, bright booth & ceiling lamps.
export const LIGHT = {
  park: 0.22,
  behind: '#242038',
  dome: {at: [-2.2, 4.2, -3.6], radius: 6.0, color: '#ffe0a4', power: 1.65},
  fill: {above: '#98a2dc', below: '#726688', power: 1.25},
  glint: {color: '#ffeaa8', power: 1.55},
  halo: {power: 0.16, size: 0.44, tint: [0.38, 0.35]},
  front: {from: [0.25, 0.65, 0.85], color: '#fff0dc', power: 1.55},
  lamps: [
    {at: [-2.1, 3.05, -3.5], color: '#ffe074', power: 1.65, size: 0.5},
    {at: [-0.8, 3.9, -2.5], color: '#ffba52', power: 1.45, size: 0.45},
    {at: [-4.0, 2.6, -5.2], color: '#ff70c8', power: 1.25, size: 0.45},
    {at: [-1.0, 2.4, -5.6], color: '#48fff4', power: 1.25, size: 0.45},
    {at: [-1.6, 1.4, -1.8], color: '#ffe8cc', power: 1.45, size: 0.45},
    {at: [-2.2, 1.8, -4.4], color: '#ffd8a4', power: 1.25, size: 0.45},
  ],
}
export const LENS = {wear: [0, 0], air: [0.0018, 0.0006, 0.022, 0.0006], sat: 1.08, expose: 1.28, dusk: 0.04, shade: [1.0, 0.99, 1.03]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [0], key: 48}
