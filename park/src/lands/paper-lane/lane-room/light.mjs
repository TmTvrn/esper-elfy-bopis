// Where the light of Paper Lane comes from: warm hanging star lanterns, glowing print-shop windows, and soft indigo Attic vault bounce.
export const LIGHT = {
  park: 0.12,
  behind: '#1c1b3a',
  // warm golden pool over the hero brass roller archway & main storefronts
  dome: {at: [7.5, 5.2, 1.8], radius: 2.2, color: '#ffcf86', power: 3.4},
  beams: [
    {from: [3.2, 5.6, 0.6], to: [3.8, 0.2, 2.4], wide: [0.45, 1.4], deep: 0.4, color: '#ffd996', power: 0.055},
    {from: [9.0, 5.6, 1.4], to: [9.2, 0.2, 2.2], wide: [0.55, 1.8], deep: 0.45, color: '#ffd488', power: 0.07},
    {from: [14.2, 5.4, 1.6], to: [14.4, 0.2, 2.4], wide: [0.45, 1.4], deep: 0.4, color: '#ffca80', power: 0.05},
  ],
  fill: {above: '#5a5898', below: '#8c4e48', power: 1.55}, // cool indigo vault above, warm terracotta lane bounce below
  glint: {color: '#ffdf9e', power: 2.2},
  halo: {power: 0.13, size: 0.62, tint: [0.22, 0.42]},
  front: {from: [-0.8, 0.55, -0.45], color: '#ffe6c6', power: 1.45},
  lamps: [
    // overhead star lantern strings across the lane
    {at: [2.2, 3.85, 1.4], color: '#ffc266', power: 1.65, size: 0.24},
    {at: [5.4, 3.75, 2.1], color: '#ffb454', power: 1.75, size: 0.26},
    {at: [9.2, 3.95, 1.8], color: '#ffd078', power: 2.1, size: 0.3}, // over the brass roller press archway
    {at: [12.6, 3.75, 2.0], color: '#ffba5c', power: 1.65, size: 0.26},
    {at: [15.8, 3.85, 1.8], color: '#ffc870', power: 1.5, size: 0.26},
    // warm print-shop window pools along south side (z ~ +4.8)
    {at: [2.4, 1.85, 4.75], color: '#ffd080', power: 1.35, size: 0.28},
    {at: [6.4, 1.85, 4.75], color: '#ffbe6a', power: 1.45, size: 0.28},
    {at: [10.6, 1.85, 4.75], color: '#ffd284', power: 1.4, size: 0.28},
    {at: [14.6, 1.85, 4.75], color: '#ffc474', power: 1.3, size: 0.28},
    // warm print-shop window pools along north side (z ~ -1.3)
    {at: [2.4, 1.85, -1.2], color: '#ffc878', power: 1.25, size: 0.28},
    {at: [6.8, 1.85, -1.2], color: '#ffd284', power: 1.35, size: 0.28},
    {at: [11.2, 1.85, -1.2], color: '#ffbe6a', power: 1.3, size: 0.28},
    // west gate lantern & far skyline glow
    {at: [-2.2, 3.2, 1.8], color: '#ffc676', power: 1.2, size: 0.3},
    {at: [17.1, 2.6, 1.8], color: '#ffcf82', power: 1.6, size: 0.36},
  ],
}

export const LENS = {
  wear: [0, 0],
  air: [0.0022, 0.0007, 0.028, 0.0007],
  sat: 1.06,
  expose: 1.24,
  dusk: 0,
  shade: [1.0, 0.98, 1.01],
}

/** Paper Lane stands on Level 2 (the Attic). */
export const KEY = {storeys: [2], key: 32}
