// Where the light of the bandstand comes from.
export const LIGHT = {
  park: 0.2, // little of the park's soft light: the stage lives from its lamps
  behind: '#1a0c1c',
  mirror: {metal: 0.8, rest: 0.2},
  // the great ring of keys, seen from below
  dome: {at: [0.5, 4.3, -2.2], radius: 0.9, color: '#ffc890', power: 1.1},
  beams: [
    {from: [-1.62, 4.2, -3.55], to: [-0.2, 0.44, -4.6], wide: [0.1, 0.75], color: '#4ad8cc', power: 0.3},
    {from: [-2.55, 4.15, -3.9], to: [-1.6, 0.44, -4.9], wide: [0.1, 0.7], color: '#ff9a4a', power: 0.26},
    {from: [2.5, 4.2, -3.55], to: [1.3, 0.44, -4.6], wide: [0.1, 0.75], color: '#4ad8cc', power: 0.3},
    {from: [3.35, 4.1, -3.9], to: [2.5, 0.44, -4.9], wide: [0.1, 0.7], color: '#ff9a4a', power: 0.26},
  ],
  fill: {above: '#5a3e66', below: '#7a4a3a', power: 1.3},
  glint: {color: '#ffd29a', power: 1.5},
  halo: {power: 0.13, size: 0.75, tint: [0.18, 0.42]},
  front: {from: [-0.35, 0.5, 1], color: '#ffd0a4', power: 1.0},
  lamps: [
    {at: [-2.9, 0.62, -2.5], color: '#ffa850', power: 0.48, size: 0.1}, // footlights, left to right
    {at: [-1.5, 0.62, -2.5], color: '#ffa850', power: 0.48, size: 0.1},
    {at: [-0.1, 0.62, -2.45], color: '#ffa850', power: 0.48, size: 0.1},
    {at: [1.3, 0.62, -2.45], color: '#ffa850', power: 0.48, size: 0.1},
    {at: [2.7, 0.62, -2.5], color: '#ffa850', power: 0.48, size: 0.1},
    {at: [3.8, 0.62, -2.5], color: '#ffa850', power: 0.36, size: 0.1},
    {at: [-3.32, 4.3, -5.45], color: '#ffb458', power: 0.78, size: 0.1}, // the two globes
    {at: [4.04, 4.5, -5.45], color: '#ffb458', power: 0.78, size: 0.1},
    {at: [-1.6, 3.8, -4.4], color: '#ffc27a', power: 0.60, size: 0.2}, // in front of the board
    {at: [2.2, 3.8, -4.4], color: '#ffc27a', power: 0.60, size: 0.2},
    {at: [-2.6, 1.5, -4.1], color: '#50e8dc', power: 0.48, size: 0.15}, // the crystal fountain
    {at: [3.5, 1.5, -3.8], color: '#ff9a78', power: 0.30, size: 0.15}, // the horn
    {at: [-1.6, 3.2, -4.0], color: '#ffa860', power: 0.48, size: 0.2}, // spots on the players
    {at: [1.9, 3.0, -3.9], color: '#ffb880', power: 0.48, size: 0.2},
    {at: [6.7, 2.0, -5.6], color: '#ffa850', power: 0.42, size: 0.1}, // the stairs
    {at: [-4.3, 2.4, -5.6], color: '#ffa850', power: 0.36, size: 0.1}, // the stage door
  ],
}
export const LENS = {wear: [0, 0], air: [0.002, 0.0008, 0.03, 0.0008], sat: 1, expose: 1.15, dusk: 0, shade: [1, 0.99, 0.98]}
/** How light the park keeps this place (render/light.mjs, 80 is as painted). */
export const KEY = {storeys: [1], key: 24}
