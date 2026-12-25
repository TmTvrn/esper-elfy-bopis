// Where the light of the lagoon comes from. Only the lead changes this. A piece that makes a lamp puts its bulb at one of these places.
export const LIGHT = {
  // the ripple window in the ceiling: the main light, with moving water in it
  dome: {at: [0.22, 3.25, -3.95], radius: 1.35, color: '#a8f4ec', power: 17, caustic: 0.9},
  // what bounces around the room
  fill: {above: '#c4d6d6', below: '#a9a6b4', power: 4},
  // daylight and lamps of the way outside, from behind the guest
  front: {from: [-0.3, 0.1, 1], color: '#ffe3c4', power: 3.9},
  lamps: [
    {at: [0.28, 2.87, -4.22], color: '#ffd9a0', power: 1.5, size: 0.06}, // bulb over the table
    {at: [-2.2, 0.33, -2.68], color: '#ffb050', power: 0.55, size: 0.07}, // round lamp of the stage, middle
    {at: [-2.89, 0.31, -2.68], color: '#ffb050', power: 0.4, size: 0.07}, // left
    {at: [-1.62, 0.31, -2.79], color: '#ffb050', power: 0.4, size: 0.07}, // right
    {at: [-4.4, 1.75, -7.0], color: '#ffb050', power: 1.1, size: 0.08}, // lantern left of SNIFFLE
    {at: [-4.0, 1.75, -9.1], color: '#ffb050', power: 1.1, size: 0.08}, // lantern right of SNIFFLE
    {at: [-2.28, 2.44, -3.1], color: '#ffc061', power: 0.9, size: 0.12}, // star lamps, left branch
    {at: [2.82, 2.5, -3.4], color: '#ffc061', power: 0.9, size: 0.12}, // star lamps, right branch
    {at: [5.89, 2.52, -7.05], color: '#ffc061', power: 0.75, size: 0.07}, // over the mirrors
    {at: [6.87, 2.52, -7.05], color: '#ffc061', power: 0.75, size: 0.07}, // over the mirrors
    {at: [7.9, 2.52, -7.05], color: '#ffc061', power: 0.75, size: 0.07}, // over the mirrors
    {at: [0.3, 2.2, -8.2], color: '#ffe0b0', power: 1.6, size: 0.3}, // soft light on the shelves
    {at: [-2.55, 0.86, -3.0], color: '#ffb45e', power: 0.35, size: 0.06}, // in the door of the red house
  ],
}
/** How the lens looks at this room: no drawn edges, because the materials wear by themselves, clear air, deeper color. */
export const LENS = {wear: [0, 0], air: [0.002, 0.0008, 0.03, 0.0008], sat: 0.98, expose: 1.2}
/** How light the park keeps this land (render/light.mjs, 80 is as painted). The workbench picture was tuned at this one. */
export const KEY = {storeys: [1], key: 24}
