// Where the light of the lagoon comes from. Only the lead changes this. A piece that makes a lamp puts its bulb at one of these places.
export const LIGHT = {
  // the ripple window in the ceiling: the main light, with moving water in it
  dome: {at: [0.22, 3.25, -3.95], radius: 1.35, color: '#a8f4ec', power: 15, caustic: 0.7},
  // what bounces around the room
  fill: {above: '#9fd6e6', below: '#5d7fa8', power: 2.6},
  lamps: [
    {at: [0.25, 2.55, -3.7], color: '#ffd9a0', power: 1.5, size: 0.06}, // bulb over the table
    {at: [-2.2, 0.33, -2.68], color: '#ffb050', power: 0.55, size: 0.07}, // round lamp of the stage, middle
    {at: [-3.25, 0.33, -2.8], color: '#ffb050', power: 0.4, size: 0.07}, // left
    {at: [-1.45, 0.33, -2.95], color: '#ffb050', power: 0.4, size: 0.07}, // right
    {at: [-4.4, 1.75, -7.0], color: '#ffb050', power: 1.1, size: 0.08}, // lantern left of SNIFFLE
    {at: [-4.0, 1.75, -9.1], color: '#ffb050', power: 1.1, size: 0.08}, // lantern right of SNIFFLE
    {at: [-2.6, 2.45, -2.9], color: '#ffc061', power: 0.9, size: 0.12}, // star lamps, left branch
    {at: [2.6, 2.4, -3.4], color: '#ffc061', power: 0.9, size: 0.12}, // star lamps, right branch
    {at: [5.2, 2.15, -6.9], color: '#ffc061', power: 1.4, size: 0.08}, // over the mirrors
    {at: [0.3, 2.2, -8.2], color: '#ffe0b0', power: 1.6, size: 0.3}, // soft light on the shelves
  ],
}
