// Night crystal-cave workshop lighting: vivid pink crystal glow on the left, red/cyan furnace core at the end, crisp white task lamps on the bench, warm bounce over the hex floor.
export const LIGHT = {
  park: 0.2,
  behind: '#281838',
  dome: {at: [-1.4, 3.8, -4.8], radius: 5.8, color: '#ffe4c4', power: 1.4},
  fill: {above: '#be7ae6', below: '#764878', power: 1.1},
  glint: {color: '#a8f4ff', power: 1.65},
  halo: {power: 0.16, size: 0.45, tint: [0.38, 0.42]},
  front: {from: [0.3, 0.72, 0.8], color: '#fff0dc', power: 1.3},
  lamps: [
    {at: [-2.2, 2.5, -2.5], color: '#ff58dc', power: 1.7, size: 0.55},
    {at: [-2.0, 1.8, -2.5], color: '#fff2d8', power: 1.45, size: 0.45},
    {at: [-2.4, 1.8, -4.8], color: '#fff2d8', power: 1.3, size: 0.45},
    {at: [-1.6, 3.4, -8.2], color: '#88f4ff', power: 1.65, size: 0.6},
    {at: [-1.2, 1.5, -8.4], color: '#ff7048', power: 1.25, size: 0.5},
    {at: [-0.2, 1.2, -3.6], color: '#ff88e0', power: 1.1, size: 0.55},
    {at: [0.6, 1.7, -3.2], color: '#ffdfa4', power: 1.25, size: 0.45},
  ],
}
export const LENS = {wear: [0, 0], air: [0.002, 0.0007, 0.022, 0.0007], sat: 1.1, expose: 1.14, dusk: 0.05, shade: [1.0, 0.98, 1.04]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [0], key: 42}
