// Evening club lighting for Game Night: bright turquoise neon arch, warm golden pools over the tables & dice towers, rich violet depth.
export const LIGHT = {
  park: 0.26,
  behind: '#341852',
  dome: {at: [0, 4.2, -5.2], radius: 5.5, color: '#ffd894', power: 1.65},
  fill: {above: '#c87cf0', below: '#8a5878', power: 1.25},
  glint: {color: '#a0fff6', power: 1.65},
  halo: {power: 0.16, size: 0.48, tint: [0.35, 0.45]},
  front: {from: [-0.2, 0.65, 0.85], color: '#ffeed8', power: 1.55},
  lamps: [
    {at: [0.0, 3.4, -3.2], color: '#58fff4', power: 1.35, size: 0.5},
    {at: [-0.4, 2.95, -7.2], color: '#ffd274', power: 1.85, size: 0.6},
    {at: [-2.1, 2.1, -1.8], color: '#ffbe68', power: 1.45, size: 0.45},
    {at: [-0.8, 1.35, -2.0], color: '#ffd8a4', power: 1.35, size: 0.45},
    {at: [2.1, 2.1, -1.8], color: '#ffcf82', power: 1.35, size: 0.45},
    {at: [1.1, 2.5, -4.6], color: '#ffd884', power: 1.25, size: 0.4},
    {at: [-2.6, 2.2, -7.2], color: '#ffb874', power: 1.15, size: 0.4},
    {at: [-3.9, 2.9, -2.4], color: '#ffc262', power: 1.0, size: 0.35},
    {at: [3.9, 2.4, -3.2], color: '#ffc262', power: 1.0, size: 0.35},
  ],
}
export const LENS = {wear: [0, 0], air: [0.0018, 0.0006, 0.024, 0.0006], sat: 1.08, expose: 1.32, dusk: 0.04, shade: [1.0, 0.98, 1.03]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [0], key: 46}
