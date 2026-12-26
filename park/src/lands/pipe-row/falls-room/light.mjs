// Where the light of Goo Falls comes from. Only the lead changes this. A piece that makes a lamp puts its bulb at one of these places.
const AMBER = '#ffb648',
  GOO = '#a8ff30'
export const LIGHT = {
  // no window here: the dome is the glow of the goo behind the monster, thrown over the left half of the hall
  dome: {at: [-5.4, 4.7, -7.2], radius: 1.1, color: '#9ae830', power: 5},
  halo: {power: 0.12, size: 1.1, tint: [0.28, 0.45]},
  beams: [
    {from: [2.14, 3.4, -3.9], to: [2.0, 0.6, -3.9], wide: [0.28, 1.0], color: '#ffb45a', power: 0.06},
    {from: [1.84, 3.6, -6.4], to: [1.8, 0.8, -6.4], wide: [0.22, 0.9], color: '#ffb45a', power: 0.05},
  ],
  park: 0.4, // little of the park's own even light, so that the lamps of the room draw the shapes
  fill: {above: '#465a80', below: '#5c5636', power: 2.7},
  front: {from: [0.25, 0.35, 1], color: '#ffc49c', power: 2.2},
  glint: {color: '#ffc880', power: 2.0}, // long warm lights that only metal sees: all the copper lives from it
  lamps: [
    {at: [2.14, 3.4, -3.9], color: AMBER, power: 6.4, size: 0.12}, // 0 the large yellow lamp, front
    {at: [1.84, 3.66, -6.4], color: AMBER, power: 3.5, size: 0.1}, // 1 second
    {at: [1.68, 3.44, -8.9], color: AMBER, power: 2.7, size: 0.1}, // 2 third
    {at: [1.53, 3.55, -11.4], color: AMBER, power: 2.4, size: 0.1}, // 3 fourth
    {at: [-1.11, 5.12, -8.3], color: AMBER, power: 2.4, size: 0.1}, // 4 over the walkway, behind the hand
    {at: [-1.2, 4.1, -11.05], color: AMBER, power: 2.4, size: 0.1}, // 5 over the walkway, farther
    {at: [-1.6, 3.7, -15.2], color: AMBER, power: 2.4, size: 0.12}, // 6 in the gate at the end
    {at: [-3.6, 0.42, -5.15], color: AMBER, power: 0.74, size: 0.12}, // 7 port lamp of the tank, near
    {at: [-2.96, 0.26, -2.82], color: AMBER, power: 0.43, size: 0.12}, // 8 port lamp in the foot under Geyser
    {at: [-3.75, 1.75, -4.1], color: GOO, power: 1.1, size: 0.4}, // 9 goo light of the near tank windows, on Geyser and the grating
    {at: [-3.4, 1.6, -7.2], color: GOO, power: 0.9, size: 0.4}, // 10 goo light of the far windows
    {at: [-3.9, 2.9, -11.2], color: GOO, power: 2.6, size: 0.5}, // 11 the curtain
    {at: [3.42, 2.08, -4.2], color: '#ffd2b0', power: 1.7, size: 0.2}, // 12 inside the cabinet, on the explorers
    {at: [-2.2, 3.5, -3.2], color: '#ffe0b0', power: 3.4, size: 0.4}, // 13 warm light from below on claws and hand, as if thrown back by the wet grating
    {at: [2.95, 1.95, -4.75], color: '#ffa878', power: 2.9, size: 0.4}, // 14 the cabinet, on wave and scout
    {at: [1.0, 1.2, -4.2], color: '#8a4cff', power: 0.9, size: 0.3}, // 15 violet from the oil film, inside the wave
  ],
}
/** How the lens looks at this room: no drawn edges, clear and slightly damp air, shade that stays neutral instead of turning blue. */
export const LENS = {wear: [0, 0], air: [0.0015, 0.0006, 0.011, 0.0004], sat: 1.0, expose: 2.05, snap: 0.3, dusk: 0, shade: [0.98, 0.97, 1.03]}
/** How light the park keeps this hall (render/light.mjs, 80 is as painted). Only its own floor: the Loop walks past above. */
export const KEY = {storeys: [1], key: 22}
