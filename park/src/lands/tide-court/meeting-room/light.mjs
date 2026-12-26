// Warm, welcoming Tide Court gathering lighting for Scene 45 — Meeting Star (Ollo's Ring Seat).
export const LIGHT = {
  park: 0.24,
  behind: '#3e3058',
  // Warm sunlit-amber canopy dome above the Meeting Star
  dome: {at: [-0.8, 5.4, 0.2], radius: 3.4, color: '#fff0d4', power: 1.45},
  beams: [],
  fill: {above: '#d8c8ec', below: '#887464', power: 0.88},
  glint: {color: '#ffe8bc', power: 2.2},
  halo: {power: 0.13, size: 0.55, tint: [0.35, 0.35]},
  front: {from: [-0.4, 0.45, 0.8], color: '#fff2de', power: 1.1},
  lamps: [
    {at: [-0.8, 3.8, 0.2], color: '#ffdc98', power: 1.05, size: 0.4},   // Overhead Meeting Star pendant ring
    {at: [-0.8, 2.2, 0.2], color: '#b4fff0', power: 0.65, size: 0.3},   // Ollo dewdrop gem & fountain glow
    {at: [0.6, 2.9, -4.6], color: '#c0ffe0', power: 0.78, size: 0.35},  // FIRST AID portal alcove glow
    {at: [3.8, 2.9, -2.2], color: '#ffd8b0', power: 0.78, size: 0.35},  // CALM ROOM portal alcove glow
    {at: [-3.4, 2.5, 2.6], color: '#ffd488', power: 0.65, size: 0.25},  // Foreground-left lantern post
    {at: [-0.4, 2.5, 4.8], color: '#ffd488', power: 0.65, size: 0.25},  // Foreground-right lantern post
  ],
}
export const LENS = {wear: [0, 0], air: [0.0016, 0.0006, 0.022, 0.0008], sat: 1.07, expose: 1.14, dusk: 0, shade: [1.01, 0.99, 0.97]}
export const KEY = {storeys: [0], key: 34}
