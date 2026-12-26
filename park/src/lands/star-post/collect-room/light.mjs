// Lighting and lens for Star Post · Collect (Your Orders Counter): warm
// golden Star Post chandelier glow paired with crisp mint-cyan pneumatic
// chute & backlit order-board illumination on teal, brass, and cream terrazzo.
export const LIGHT = {
  park: 0.12,
  behind: '#14192d',
  dome: {at: [-1.2, 4.0, 0.0], radius: 4.8, color: '#ffe6c2', power: 1.20},
  beams: [
    {from: [0.0, 4.1, 0.0], to: [0.0, 0.2, 0.0], wide: [0.55, 1.7], deep: 1.3, color: '#ffe8b8', power: 0.032},
    {from: [-2.4, 3.8, -2.2], to: [-2.4, 0.2, -2.2], wide: [0.35, 1.1], deep: 1.0, color: '#a8f8ff', power: 0.025},
    {from: [-2.4, 3.8, 2.2], to: [-2.4, 0.2, 2.2], wide: [0.35, 1.1], deep: 1.0, color: '#a8f8ff', power: 0.025},
  ],
  fill: {above: '#fff0dc', below: '#323a54', power: 0.86},
  glint: {color: '#fff6de', power: 1.70},
  halo: {power: 0.075, size: 0.42, tint: [0.24, 0.36]},
  front: {from: [-1.0, 0.55, 0.0], color: '#fff4e6', power: 1.05},
  lamps: [
    // Warm Star Post pendant chandeliers over waiting lounge & counter
    {at: [-2.4, 3.55, 0.0], color: '#ffe0a4', power: 1.30, size: 0.42},
    {at: [0.35, 3.45, -2.0], color: '#ffe2aa', power: 1.15, size: 0.36},
    {at: [0.35, 3.45, 2.0], color: '#ffe2aa', power: 1.15, size: 0.36},
    // Backlit COLLECT & YOUR ORDERS status board accent
    {at: [0.0, 2.95, 0.0], color: '#8ef6ff', power: 0.95, size: 0.34},
    // Warm fill on alien pickup clerk & counter gifts
    {at: [0.25, 1.85, 0.15], color: '#ffebd0', power: 1.05, size: 0.30},
    // Cool mint glow from self-scan totems
    {at: [-2.4, 1.35, -2.2], color: '#68f2ff', power: 0.72, size: 0.24},
    {at: [-2.4, 1.35, 2.2], color: '#68f2ff', power: 0.72, size: 0.24},
  ],
}
export const LENS = {wear: [0, 0], air: [0.0008, 0.0004, 0.015, 0.0004], sat: 1.07, expose: 1.03, dusk: 0, shade: [1.00, 1.00, 1.01]}
export const KEY = {storeys: [0], key: 44}
