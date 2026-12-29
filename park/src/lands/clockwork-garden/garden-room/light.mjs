// Warm sunlit-conservatory & golden-hour lighting for Clockwork Garden (Scene 28).
export const LIGHT = {
  park: 0.14,
  behind: '#2a1a2e',
  // Overhead golden-hour conservatory skylight oculus
  dome: {at: [-3.6, 4.55, -1.2], radius: 2.3, color: '#ffda8e', power: 6.8},
  // Angled golden-hour sunbeams streaming from the vaulted glass skylight
  beams: [
    {from: [-4.6, 4.6, 1.4], to: [-6.1, 0.4, 1.6], wide: [0.5, 1.5], deep: 0.45, color: '#ffd47e', power: 0.065}, // Big Tick Pendulum
    {from: [-4.2, 4.6, -1.6], to: [-5.8, 0.4, -1.8], wide: [0.55, 1.6], deep: 0.45, color: '#ffdc92', power: 0.06}, // Wind-Up Stations
    {from: [-3.2, 4.6, -4.6], to: [-3.5, 0.6, -6.8], wide: [0.6, 1.7], deep: 0.45, color: '#ffd482', power: 0.055}, // Glass Movement
    {from: [-2.2, 4.6, -0.4], to: [-3.2, 0.5, -2.0], wide: [0.45, 1.3], deep: 0.4, color: '#ffe09c', power: 0.05}, // Curved Clock Counter
  ],
  fill: {above: '#b48d64', below: '#7e4a42', power: 1.25}, // warm golden skylight above, rose-terrazzo bounce below
  glint: {color: '#ffe09c', power: 2.0},
  halo: {power: 0.068, size: 0.55, tint: [0.22, 0.38]},
  front: {from: [0.65, 0.45, 0.35], color: '#ffdfbc', power: 1.15},
  lamps: [
    {at: [-3.6, 3.85, 1.4], color: '#ffc060', power: 1.8, size: 0.32}, // south-center chandelier
    {at: [-3.6, 3.85, -1.6], color: '#ffc060', power: 2.0, size: 0.35}, // center chandelier
    {at: [-3.6, 3.85, -4.6], color: '#ffc060', power: 1.8, size: 0.32}, // north-center chandelier
    {at: [-6.0, 3.8, 1.6], color: '#ffb44a', power: 1.7, size: 0.25}, // Big Tick crown & escapement
    {at: [-6.1, 1.3, 1.6], color: '#ffb85a', power: 1.2, size: 0.28}, // Big Tick pendulum bob glow
    {at: [-6.8, 2.2, -1.2], color: '#ffb858', power: 1.4, size: 0.28}, // West wind-up stations mid
    {at: [-6.8, 2.4, -4.5], color: '#ffb858', power: 1.4, size: 0.28}, // West cam-flower lifts
    {at: [-3.4, 2.6, -6.8], color: '#ffbe68', power: 2.0, size: 0.35}, // Glass Movement showcase
    {at: [-3.2, 1.25, -2.2], color: '#ffca7e', power: 0.72, size: 0.24}, // Main curved counter & Keeper Tock
    {at: [-1.25, 1.55, -4.4], color: '#64e8cc', power: 1.1, size: 0.22}, // Marble catch bowl mint-crystal accent
    {at: [-5.9, 3.1, 3.2], color: '#ffb448', power: 1.1, size: 0.22}, // Chime Post launcher top
    {at: [-2.15, 1.2, 2.55], color: '#ffc068', power: 0.9, size: 0.22}, // Secondary winding island
    {at: [-0.2, 3.4, 2.8], color: '#ffc074', power: 1.2, size: 0.35}, // South-east entrance lantern
    {at: [-0.2, 3.4, -4.5], color: '#ffc074', power: 1.2, size: 0.35}, // North-east gallery lantern
  ],
}

export const LENS = {wear: [0, 0], air: [0.002, 0.0008, 0.025, 0.0008], sat: 1.06, expose: 0.98, dusk: 0, shade: [1.0, 0.98, 0.96]}
export const KEY = {storeys: [1], key: 24}
