// Fresh late-afternoon-after-rain lighting: rich cobalt-blue sky, golden-hour sun key, balanced exposure so warm globe lamps & stained glass glow without blowing out windows.
export const LIGHT = {
  park: 0.3,
  behind: '#488cd8',
  dome: {at: [4.2, 7.5, 5.8], radius: 14, color: '#ffe8c4', power: 1.3},
  fill: {above: '#6eb2f8', below: '#8c786c', power: 1.1},
  glint: {color: '#ffebc0', power: 1.55},
  halo: {power: 0.12, size: 0.38, tint: [0.42, 0.36]},
  front: {from: [-0.45, 0.65, -0.6], color: '#ffe0ae', power: 1.35},
  lamps: [
    {at: [2.2, 4.6, 5.2], color: '#ffe090', power: 1.2, size: 0.55},
    {at: [6.2, 4.2, 4.5], color: '#ffe090', power: 1.3, size: 0.6},
    {at: [4.0, 2.6, 5.4], color: '#ffd088', power: 1.1, size: 0.45},
    {at: [0.8, 1.0, 2.8], color: '#ffc868', power: 1.15, size: 0.38},
    {at: [4.8, 6.2, 6.5], color: '#ffe098', power: 1.15, size: 0.6},
  ],
}
export const LENS = {wear: [0, 0], air: [0.0012, 0.0005, 0.014, 0.0006], sat: 1.14, expose: 0.94, dusk: 0.02, shade: [1.02, 1.0, 1.04]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [1], key: 74}
