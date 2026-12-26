// Where the light of Pulse Arcade comes from: rich dark-violet nocturnal fairground with warm marquee bulbs & vibrant screen glow.
export const LIGHT = {
  park: 0.18,
  behind: '#140822',
  mirror: {metal: 0.88, rest: 0.28},
  dome: {at: [-4.5, 4.8, -1.6], radius: 1.5, color: '#ff9ed4', power: 0.85},
  fill: {above: '#6e3f98', below: '#3d1d58', power: 1.85},
  glint: {color: '#ffe0a8', power: 2.4},
  halo: {power: 0.15, size: 0.58, tint: [0.24, 0.44]},
  front: {from: [0.35, 0.55, 0.72], color: '#ffe4c4', power: 1.75},
  lamps: [
    {at: [-1.5, 1.9, -2.3], color: '#ffc070', power: 0.98, size: 0.16}, // foreground wishbone arch & photo kiosk warm bulbs
    {at: [-2.1, 3.3, -2.8], color: '#68f0ff', power: 0.55, size: 0.15}, // arch apex cyan star glow
    {at: [-3.1, 1.4, -1.5], color: '#ff6ec8', power: 0.88, size: 0.20}, // Comet Toss front & side art
    {at: [-4.2, 1.4, -1.5], color: '#4ad8ff', power: 0.90, size: 0.20}, // Tide Hop blue cabinet & guests
    {at: [-5.3, 1.4, -1.5], color: '#ffd858', power: 0.82, size: 0.20}, // Gear Loop gold cabinet & teal hat guest
    {at: [-4.4, 2.9, -2.0], color: '#ff96d4', power: 0.78, size: 0.24}, // rainbow neon cables & Pulse Arcade sign
    {at: [-2.7, 1.35, 0.95], color: '#ffc060', power: 1.05, size: 0.18}, // Moon Hoops counter lantern & balls
    {at: [-3.2, 2.55, 1.05], color: '#ffd488', power: 0.95, size: 0.20}, // Moon Hoops sign & hanging plush prizes
    {at: [-2.8, 1.50, 1.65], color: '#78f042', power: 0.52, size: 0.15}, // glowing green monster mouths
    {at: [-5.0, 1.05, 0.55], color: '#ffc880', power: 0.88, size: 0.18}, // carved oak bench & golden ticket ribbon
    {at: [-10.4, 2.5, -1.2], color: '#ffc470', power: 0.78, size: 0.20}, // High-Score Wall & street lamp
    {at: [-4.6, 1.8, -5.6], color: '#ffc060', power: 1.15, size: 0.26}, // right background Midway golden stage
  ],
}
export const LENS = {wear: [0, 0], air: [0.0022, 0.0008, 0.03, 0.0008], sat: 1.12, expose: 1.22, dusk: 0, shade: [1, 0.99, 0.99]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [1], key: 24}
