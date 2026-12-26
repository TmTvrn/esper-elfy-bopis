// Grand coastal entrance lighting for Tide Court · Under the Keel:
// warm golden lantern pools, aquamarine spring-water under-bounce, and sunlit court vista ahead.
export const LIGHT = {
  park: 0.22,
  behind: '#345874',
  dome: {at: [0, 5.2, 6.0], radius: 3.4, color: '#ffe0a4', power: 1.25},
  beams: [
    {from: [-1.8, 5.8, 10.5], to: [0.4, 0.1, 4.5], wide: [0.85, 2.2], deep: 0.85, color: '#fff0c4', power: 0.036},
    {from: [1.8, 5.8, 11.5], to: [-0.4, 0.1, 6.0], wide: [0.85, 2.2], deep: 0.85, color: '#d8fff8', power: 0.03},
  ],
  fill: {above: '#c4dce8', below: '#3e8c92', power: 0.88},
  glint: {color: '#ffebc0', power: 1.65},
  halo: {power: 0.14, size: 0.6, tint: [0.28, 0.42]},
  front: {from: [0.25, 0.65, -0.85], color: '#fff2e2', power: 1.05},
  lamps: [
    // Luminous aquamarine spring channel bounce along the entrance
    {at: [0, 0.55, -2.5], color: '#58ece4', power: 0.85, size: 0.45},
    {at: [0, 0.55, 2.5], color: '#58ece4', power: 0.9, size: 0.45},
    {at: [0, 0.55, 7.2], color: '#58ece4', power: 0.9, size: 0.45},
    // Warm cradle & pillar lanterns flanking both sides
    {at: [-3.3, 2.9, -2.5], color: '#ffd070', power: 1.0, size: 0.42},
    {at: [3.3, 2.9, -2.5], color: '#ffd070', power: 1.0, size: 0.42},
    {at: [-3.3, 2.9, 1.5], color: '#ffd070', power: 1.05, size: 0.42},
    {at: [3.3, 2.9, 1.5], color: '#ffd070', power: 1.05, size: 0.42},
    {at: [-3.3, 2.9, 5.5], color: '#ffd070', power: 1.0, size: 0.42},
    {at: [3.3, 2.9, 5.5], color: '#ffd070', power: 1.0, size: 0.42},
    // Radiant Sixth Lantern figurehead at the soaring prow!
    {at: [0, 4.75, 8.9], color: '#ffe088', power: 1.4, size: 0.55},
  ],
}

export const LENS = {wear: [0, 0], air: [0.0016, 0.0006, 0.024, 0.0006], sat: 1.05, expose: 1.08, dusk: 0, shade: [1.0, 1.0, 1.02]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [0], key: 30}
