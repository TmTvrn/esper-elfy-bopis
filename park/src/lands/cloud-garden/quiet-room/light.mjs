// Dreamy pastel-twilight lighting for Cloud Garden Quiet Cove & Dress Runway.
export const LIGHT = {
  park: 0.18,
  behind: '#463464',
  // Soft backlit cloud-canopy skylight dome overhead
  dome: {at: [-0.8, 5.1, -0.5], radius: 2.6, color: '#f2dcff', power: 1.55},
  beams: [],
  fill: {above: '#c8b4e6', below: '#8c749e', power: 0.92},
  glint: {color: '#ffecd0', power: 2.1},
  halo: {power: 0.12, size: 0.55, tint: [0.35, 0.35]},
  front: {from: [0.4, 0.45, 0.8], color: '#fff2e4', power: 1.05},
  lamps: [
    {at: [0.4, 2.3, -0.2], color: '#ffdca8', power: 0.9, size: 0.35},    // Dress Runway canopy glow
    {at: [-1.8, 2.7, -1.6], color: '#ffe4b8', power: 0.85, size: 0.3},   // Central moon reed lamp
    {at: [-4.2, 2.6, -0.2], color: '#ffe4b8', power: 0.75, size: 0.25},  // West moon reed lamp
    {at: [-2.6, 2.4, -3.4], color: '#d8bcff', power: 0.75, size: 0.35},  // Calyx moonstone & pods
    {at: [2.4, 2.1, -1.8], color: '#ffc0e0', power: 0.7, size: 0.25},    // Scent & charm display bar
    {at: [-4.8, 1.8, -3.0], color: '#a8ecff', power: 0.65, size: 0.4},   // Arched gallery skylight wash
    {at: [1.6, 1.1, 1.1], color: '#9cf0f8', power: 0.45, size: 0.35},    // Pebble stream shimmer
  ],
}
export const LENS = {wear: [0, 0], air: [0.0018, 0.0007, 0.024, 0.0008], sat: 1.06, expose: 1.14, dusk: 0, shade: [1, 0.98, 1]}
export const KEY = {storeys: [2], key: 28}
