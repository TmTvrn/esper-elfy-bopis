// Lighting and lens for Opal Atelier — balanced, warm jeweler's shop lighting
// with crisp niche spotlights and controlled bloom so gold lettering and gems read sharply.
export const LIGHT = {
  park: 0.14,
  behind: '#26142e',
  dome: {at: [1.5, 2.95, -0.2], radius: 2.8, color: '#ffd8a4', power: 1.20},
  beams: [
    {from: [1.2, 3.3, -1.6], to: [1.9, 0.82, -1.5], wide: [0.4, 0.85], deep: 0.6, color: '#ffe8b8', power: 0.03},
    {from: [1.4, 3.3, -0.2], to: [1.9, 0.82, -0.2], wide: [0.5, 1.0], deep: 0.6, color: '#ffecc4', power: 0.035},
    {from: [1.3, 3.3, 1.0], to: [1.9, 0.82, 0.9], wide: [0.4, 0.85], deep: 0.6, color: '#ffe0b0', power: 0.03},
  ],
  fill: {above: '#ffd8b0', below: '#4c2240', power: 0.82},
  glint: {color: '#fff0c8', power: 1.45},
  halo: {power: 0.06, size: 0.42, tint: [0.3, 0.2]},
  front: {from: [-1, 0.45, -0.1], color: '#fff2e2', power: 1.05},
  lamps: [
    // Five crisp niche spotlights above the velvet necklace busts
    {at: [2.32, 2.08, -1.74], color: '#ffd894', power: 0.85, size: 0.16},
    {at: [2.32, 2.08, -1.00], color: '#ffd894', power: 0.85, size: 0.16},
    {at: [2.32, 2.08, -0.26], color: '#ffdc9c', power: 0.90, size: 0.16},
    {at: [2.32, 2.08, 0.48], color: '#ffd894', power: 0.85, size: 0.16},
    {at: [2.32, 2.08, 1.22], color: '#ffd894', power: 0.85, size: 0.16},
    // Focused jeweler's spotlights on tree, Virelight tray, and right displays
    {at: [1.55, 1.75, -0.22], color: '#ffecb8', power: 0.95, size: 0.26},
    {at: [1.55, 1.85, -1.92], color: '#ffd8a4', power: 0.95, size: 0.26},
    {at: [1.55, 1.75, 0.85], color: '#ffe4b4', power: 0.95, size: 0.28},
  ],
}
export const LENS = {wear: [0, 0], air: [0.001, 0.0005, 0.02, 0.0005], sat: 1.08, expose: 1.04, dusk: 0, shade: [1.01, 0.99, 1.0]}
export const KEY = {storeys: [2], key: 26}
