// Where the light of the Star Post comes from. Only the lead changes this. A piece that makes a lamp puts its bulb at one of these places.
export const LIGHT = {
  // the sun of the planet machine: the main light
  dome: {at: [2.95, 3.5, 2.97], radius: 0.95, color: '#ffc47c', power: 21},
  fill: {above: '#8f86b4', below: '#b08a86', power: 4.6},
  // the room behind the guest: warm, so that whatever faces the camera is not black
  front: {from: [-0.45, 0.35, -1], color: '#ffd0a4', power: 2.6},
  halo: {power: 0.15},
  // what the hall mirrors where it is open: dusk, not a day sky
  behind: '#2a1f44',
  // long bright windows that only polished metal sees
  glint: {color: '#ffdca8', power: 3.3},
  // the park's own soft light, a little less of it: the room is darker between its lamps
  park: 0.75,
  lamps: [
    {at: [2.95, 3.6, 2.97], color: '#ffb858', power: 4.05, size: 0.85}, // the sun itself
    {at: [1.3, 3.55, 4.2], color: '#58e0d8', power: 0.47, size: 0.4}, // the teal planet, lit from inside
    {at: [5.7, 2.62, 0.6], color: '#ffb450', power: 1.76, size: 0.3}, // lantern left of the green tree
    {at: [5.6, 3.12, 3.3], color: '#ffb450', power: 1.62, size: 0.3}, // lantern right of the violet tree
    {at: [5.25, 3.62, 1], color: '#ffb450', power: 1.62, size: 0.34}, // the large lantern over it
    {at: [9.6, 2.3, 1.2], color: '#ffc060', power: 2.97, size: 0.25}, // light ring under STAR POST
    {at: [11.4, 2.45, 3.1], color: '#ffc060', power: 2.43, size: 0.2}, // under the canopy of the kiosk
    {at: [1.1, 3.3, 9.36], color: '#ff9a44', power: 4.05, size: 0.36}, // wall lantern between the windows
    {at: [5.6, 3.3, 9.36], color: '#ff9a44', power: 4.05, size: 0.36}, // the next one
    {at: [-3.4, 3.3, 9.36], color: '#ff9a44', power: 4.05, size: 0.36}, // and the one on the right
    {at: [-0.45, 2.5, 4.35], color: '#ffb450', power: 0.16, size: 0.3}, // bulbs of sign 3
    {at: [1.95, 2.5, 4.35], color: '#ffb450', power: 0.16, size: 0.3}, // sign 4
    {at: [-5.35, 3.2, 0.75], color: '#ff9a44', power: 5.6, size: 0.36}, // lanterns of the wall beside desk 1
    {at: [-5.35, 3.2, 6.1], color: '#ff9a44', power: 5.6, size: 0.36},
    {at: [-1.2, 2.2, 8.2], color: '#8c7cff', power: 1.76, size: 0.8}, // evening through the windows, right
    {at: [3.4, 2.2, 8.4], color: '#8c7cff', power: 1.76, size: 0.8}, // evening through the windows, middle
  ],
}
/** How the lens looks at this room: no drawn edges, because the materials wear by themselves, warm air, shade that keeps its reds. dress: guests in finer cloth, lit by the sun of the planet machine (its place in the world, how much). */
export const LENS = {wear: [0, 0], air: [0.002, 0.0008, 0.04, 0.001], sat: 1, expose: 1.42, dusk: 0.25, snap: 0.34, glow: 0.3, bright: 1.15, shade: [0.98, 0.97, 1.02], dress: [-26.65, 3.6, -7.21, 1]}
/** How light the park keeps this land (render/light.mjs, 80 is as painted). The workbench picture was tuned at this one. */
export const KEY = {storeys: [1], key: 36}
