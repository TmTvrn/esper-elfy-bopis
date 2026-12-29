// High summer sunlit outdoor lighting for The Beach: crisp warm sun, blue sky bounce, water shimmer.
export const LIGHT = {
  park: 0.34,
  behind: '#6aaee4',
  dome: {at: [10, 8.5, 8], radius: 9.0, color: '#fff4d4', power: 1.25},
  fill: {above: '#8cc8f8', below: '#d4b488', power: 1.15},
  glint: {color: '#fff2cc', power: 1.2},
  halo: {power: 0.14, size: 0.45, tint: [0.35, 0.35]},
  front: {from: [-0.45, 0.88, -0.35], color: '#fff4de', power: 1.25},
  lamps: [
    {at: [5.2, 1.3, 4.8], color: '#ffd068', power: 0.85, size: 0.3},
    {at: [7.8, 2.2, 2.2], color: '#ff96a8', power: 0.8, size: 0.3},
  ],
}
export const LENS = {wear: [0, 0], air: [0.0014, 0.0005, 0.016, 0.0005], sat: 1.06, expose: 1.06, dusk: 0, shade: [1.0, 1.0, 1.02]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [0], key: 64}
