// Night-race lighting for Skyway, the launch gates: punchy high-contrast blue & orange neon, deep indigo shadows, warm pendant pools.
export const LIGHT = {
  park: 0.07,
  behind: '#140d28',
  dome: {at: [-1.4, 4.2, -5.2], radius: 3.4, color: '#ff9638', power: 0.72},
  fill: {above: '#5a4298', below: '#162854', power: 0.62},
  glint: {color: '#a8dcff', power: 1.75},
  halo: {power: 0.16, size: 0.62, tint: [0.35, 0.5]},
  front: {from: [1.2, 1.9, 1.4], color: '#dce4ff', power: 0.62},
  lamps: [
    {at: [-2.8, 1.2, -2.8], color: '#24c8ff', power: 1.2, size: 0.52},
    {at: [-1.4, 1.3, -3.2], color: '#24c8ff', power: 1.2, size: 0.52},
    {at: [-2.2, 2.5, -5.8], color: '#ff8a28', power: 1.75, size: 0.75},
    {at: [-1.6, 4.1, -6.0], color: '#ff9430', power: 1.25, size: 0.65},
    {at: [-0.1, 4.1, -6.0], color: '#2cd4ff', power: 1.25, size: 0.65},
    {at: [1.8, 4.4, -4.6], color: '#ffb84c', power: 1.25, size: 0.6},
    {at: [3.0, 1.8, -4.8], color: '#ffb850', power: 1.15, size: 0.55},
    {at: [-4.9, 2.1, -4.9], color: '#ffa83c', power: 1.05, size: 0.5},
  ],
}
export const LENS = {wear: [0, 0], air: [0.0035, 0.0018, 0.032, 0.001], sat: 1.15, expose: 0.98, dusk: 0.08, shade: [0.96, 0.96, 1.06]}
export const KEY = {storeys: [0], key: 24}
