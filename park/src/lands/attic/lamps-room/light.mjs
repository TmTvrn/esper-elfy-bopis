// Lighting and lens for Attic Great Lamps & Shop Portals — cozy twilight attic
// glow lit by the Sleeping Moon Lamp, Open Blossom Lamp, Opal Portal crystal
// drops, Orchard fruit lanterns, and warm wood/brass reflections.
export const LIGHT = {
  park: 0.12,
  behind: '#18112b',
  dome: {at: [0, 4.6, 1.0], radius: 4.2, color: '#ffd49c', power: 1.15},
  beams: [
    {from: [-2.25, 4.5, 1.0], to: [-2.1, 0.3, 2.2], wide: [0.45, 1.3], deep: 1.2, color: '#ffe4a8', power: 0.032},
    {from: [2.25, 4.5, 0.9], to: [2.1, 0.3, 2.2], wide: [0.45, 1.3], deep: 1.2, color: '#ffd0a4', power: 0.032},
    {from: [0.0, 4.7, -1.6], to: [0.0, 0.4, -1.2], wide: [0.65, 1.7], deep: 1.2, color: '#d8f0ff', power: 0.035},
  ],
  fill: {above: '#ffd8b0', below: '#462848', power: 0.82},
  glint: {color: '#fff0c8', power: 1.65},
  halo: {power: 0.07, size: 0.42, tint: [0.32, 0.25]},
  front: {from: [0, 0.55, 1], color: '#fff0e2', power: 1.02},
  lamps: [
    // Sleeping Moon Great Lamp (left-center overhead)
    {at: [-2.25, 3.25, 1.10], color: '#ffdf98', power: 1.20, size: 0.40},
    // Open Blossom Great Lamp (right-center overhead)
    {at: [2.25, 3.30, 0.95], color: '#ffba82', power: 1.25, size: 0.42},
    // Opal Atelier portal apex sunburst & threshold glow
    {at: [0.0, 4.15, -1.55], color: '#c4f0ff', power: 1.15, size: 0.40},
    {at: [0.0, 1.75, -2.20], color: '#ffe0b4', power: 0.85, size: 0.35},
    // High Orchard living-wood portal fruit lamps (right)
    {at: [4.35, 3.05, -0.15], color: '#ffc478', power: 0.95, size: 0.34},
    // Paper-Lantern alcove portal (left)
    {at: [-4.35, 3.05, -0.15], color: '#ffd894', power: 0.95, size: 0.34},
    // Warm foreground accents on Folder's Table & Nap Drawer chest
    {at: [-2.1, 1.45, 2.45], color: '#ffe4b4', power: 0.72, size: 0.24},
    {at: [2.15, 1.45, 2.40], color: '#ffd8b8', power: 0.72, size: 0.24},
  ],
}
export const LENS = {wear: [0, 0], air: [0.001, 0.0005, 0.02, 0.0005], sat: 1.08, expose: 1.02, dusk: 0, shade: [1.01, 0.99, 1.01]}
export const KEY = {storeys: [2], key: 26}
