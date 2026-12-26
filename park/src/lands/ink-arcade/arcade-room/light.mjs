// Lighting, atmosphere, and lens mood for Ink Arcade: cozy dramatic gallery warmth with luminous ink accents.
export const LIGHT = {
  // Warm backlit washi skylight dome centered over the gallery floor & press
  dome: {at: [4.6, 7.6, -4.4], radius: 1.8, color: '#ffdfa8', power: 10.5},
  beams: [
    // Soft golden light shaft over the Grand Brush Spirit & counter
    {from: [5.6, 7.5, -5.4], to: [4.8, 0.8, -5.0], wide: [0.65, 2.4], deep: 0.35, color: '#ffd08a', power: 0.18},
    // Subtle secondary shaft onto the Great Press drums
    {from: [7.0, 7.5, -2.4], to: [6.8, 1.2, -2.4], wide: [0.55, 1.8], deep: 0.3, color: '#ffc27a', power: 0.13},
  ],
  fill: {above: '#5a4e6c', below: '#5c4034', power: 2.2},
  glint: {color: '#ffd89e', power: 2.4},
  halo: {power: 0.11, size: 0.65, tint: [0.22, 0.45]},
  front: {from: [-0.45, 0.32, 0.85], color: '#ffd4a4', power: 2.3},
  behind: '#141022',
  park: 0.65,
  lamps: [
    // Hanging origami lanterns (6 warm amber pools)
    {at: [1.85, 4.15, -0.35], color: '#ffb85c', power: 1.6, size: 0.18},
    {at: [4.45, 4.85, -0.55], color: '#ffb85c', power: 1.5, size: 0.16},
    {at: [1.95, 4.35, -3.75], color: '#ffb85c', power: 1.7, size: 0.18},
    {at: [5.85, 4.3, -2.95], color: '#ffb85c', power: 1.4, size: 0.16},
    {at: [2.15, 4.45, -6.55], color: '#ffbe68', power: 1.8, size: 0.18},
    {at: [6.55, 4.35, -6.85], color: '#ffbe68', power: 1.5, size: 0.16},
    // Counter brass lamps
    {at: [3.2, 1.55, -4.4], color: '#ffc878', power: 1.4, size: 0.12},
    {at: [5.4, 1.55, -4.4], color: '#ffc878', power: 1.4, size: 0.12},
    // West drawing & stencil booth task lamp
    {at: [2.7, 1.5, -1.7], color: '#ffc874', power: 1.4, size: 0.12},
    // East Ink-Block Booth glowing ink vats (indigo, vermilion, gold)
    {at: [7.9, 2.2, -5.2], color: '#ff643c', power: 1.25, size: 0.14},
    {at: [7.9, 2.2, -6.1], color: '#6884ff', power: 1.25, size: 0.14},
    {at: [7.9, 2.2, -7.0], color: '#ffc848', power: 1.25, size: 0.14},
    // Brush Spirit glowing brush tip & companion orb
    {at: [5.5, 3.7, -5.5], color: '#ff8a48', power: 1.7, size: 0.18},
    {at: [2.9, 3.6, -5.9], color: '#ffd066', power: 1.4, size: 0.16},
    // North Paper-Fold Gallery wall wash lights
    {at: [4.55, 5.6, -7.2], color: '#ffdca8', power: 2.0, size: 0.45},
    // Press face accent light (gentle so washi drums show warm grain without clipping)
    {at: [6.4, 3.7, -2.2], color: '#ffd296', power: 1.15, size: 0.38},
  ],
}

export const LENS = {
  wear: [0, 0],
  air: [0.0022, 0.0007, 0.028, 0.0008],
  sat: 1.07,
  expose: 1.36,
  dusk: 0,
  shade: [1.0, 0.98, 0.96],
}

export const KEY = {storeys: [0, 1], key: 28}
