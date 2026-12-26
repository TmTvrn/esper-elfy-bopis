// Lighting and lens for Receiving Dock — SweepVolt Station: warm industrial
// overhead dock work-lamps contrasting with crisp electric-cyan SweepVolt
// scrubber & charging cradle glow on concrete, brushed steel, and brass.
export const LIGHT = {
  park: 0.14,
  behind: '#161b26',
  dome: {at: [0.0, 3.6, -1.0], radius: 4.5, color: '#ffdfba', power: 1.15},
  beams: [
    {from: [-1.2, 3.4, 0.1], to: [-1.2, 0.1, 0.1], wide: [0.45, 1.4], deep: 1.1, color: '#9cf4ff', power: 0.032},
    {from: [1.4, 3.4, 0.1], to: [1.4, 0.1, 0.1], wide: [0.50, 1.5], deep: 1.1, color: '#ffe0a8', power: 0.035},
  ],
  fill: {above: '#d8e4f4', below: '#3a3430', power: 0.82},
  glint: {color: '#fff4dc', power: 1.75},
  halo: {power: 0.075, size: 0.40, tint: [0.22, 0.34]},
  front: {from: [0.7, 0.5, -0.6], color: '#fff2e2', power: 1.05},
  lamps: [
    // Warm overhead caged dock work-lamp above SweepVolt bay
    {at: [-1.25, 3.05, -0.25], color: '#ffd998', power: 1.35, size: 0.38},
    // Warm overhead caged dock work-lamp above brass utility sink & pegboard
    {at: [1.55, 3.05, -0.25], color: '#ffdba0', power: 1.35, size: 0.38},
    // Electric-cyan glow from SweepVolt SV-42 charging cradle & scrubber core
    {at: [-1.55, 0.95, 0.15], color: '#5cecff', power: 1.15, size: 0.32},
    // Overhead SWEEPVOLT backlit badge accent
    {at: [0.25, 2.75, 0.45], color: '#8af0ff', power: 0.85, size: 0.30},
    // Warm task light over brass sink & tiled backsplash
    {at: [1.05, 1.95, 0.35], color: '#ffe8be', power: 0.90, size: 0.28},
    // Warm industrial wall sconce over west-wall alien cargo crates
    {at: [-2.65, 2.35, -1.65], color: '#ffd498', power: 0.95, size: 0.30},
  ],
}
export const LENS = {wear: [0, 0], air: [0.0008, 0.0004, 0.015, 0.0004], sat: 1.06, expose: 1.03, dusk: 0, shade: [1.00, 1.00, 1.01]}
export const KEY = {storeys: [0], key: 41}
