// Where the light of the vault comes from. Only the lead changes this. A piece that makes a lamp puts its bulb at one of these places.
export const LIGHT = {
  park: 0.22, // little of the park's soft light, so that the vault lives from its own lamps
  behind: '#2a1646', // what stands in the mirror beyond the open sides
  mirror: {metal: 0.7, rest: 0.16}, // brass mirrors the room, dark lacquer and stone hardly
  // what the crown and the seven hoods throw on the stars
  dome: {at: [1.5, 4.25, -5.1], radius: 0.9, color: '#ffd79a', power: 4},
  beams: [{from: [1.5, 4.24, -6.56], to: [1.5, 2.4, -6.7], wide: [0.14, 0.85], deep: 0.5, color: '#ffc27a', power: 0.02},
    ...[-2.25, -1.16, -0.07, 3.07, 4.16, 5.25].map(x => ({from: [x, 3.86, -6.44], to: [x, 2.5, -6.62], wide: [0.17, 0.52], deep: 0.6, color: '#ffc27a', power: 0.022}))],
  fill: {above: '#2c6068', below: '#6a3ca0', power: 1.25},
  glint: {color: '#ffe0a0', power: 3.6}, // long bright windows in the brass
  top: 14, // the large lamp in polished brass: gold, not white
  halo: {power: 0.11}, // so many bulbs: each keeps its glow to itself
  front: {from: [-0.3, 0.35, 1], color: '#ffe0c0', power: 1.8, pane: 0.25},
  lamps: [
    {at: [1.5, 3.95, -4.15], color: '#ffdba6', power: 6.8, size: 0.25}, // the faceted lamp of the crown
    ...[-2.25, -1.16, -0.07, 1.5, 3.07, 4.16, 5.25].map((x, i) => ({at: [x, i === 3 ? 4.2 : 3.8, -6.5], color: '#ffdeb0', power: i === 3 ? 2.2 : 3, size: 0.12})), // the hoods
    ...[-0.95, 0.68, 2.32, 3.95].map(x => ({at: [x, 1.25, -2.8], color: '#ffe6c8', power: 2.4, size: 0.55})), // the light strips over the windows, both rows together
    {at: [-3.45, 3.45, -4.1], color: '#ffd08e', power: 1.15, size: 0.1}, // lantern on the west column
    {at: [-3.62, 2.7, -5.16], color: '#ffd08e', power: 1.9, size: 0.08}, // lantern in the bottle arch
    {at: [6.55, 3.75, -3.75], color: '#ffc4a0', power: 2.3, size: 0.12}, // over the giants, violet
    {at: [1.5, 3.02, -6.93], color: '#ff9a34', power: 7, size: 0.3}, // the ring of light in the sun behind the hero
  ],
}
/** How the lens looks at this room: no drawn edges, dark that stays warm. */
export const LENS = {wear: [0, 0], air: [0.0008, 0.0004, 0.03, 0.0004], glow: 0.22, sat: 1.08, expose: 1.22, dusk: 0, shade: [0.98, 0.95, 1.24], light: [1.03, 1.01, 0.95]}
/** How light the park keeps this land (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [1], key: 24}
