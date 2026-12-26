// The colors and the shared places of the Fossil Dig. Use: s.add('brass', shape, {at: […], ...BRASS}). Only the lead changes this.
export const BRASS = {a: '#d99a3e', b: '#3a1a0a', c: '#6a6a48', wear: 0.35} // brass: rims, corners, rivets, buckles
export const GOLD = {a: '#dc9a3a', b: '#3e1e0c', c: '#6a6a48', k: [0, 0.8, 0.7], rough: 0.2, wear: 0.4} // brass: large smooth pieces, polished, with brown clouds between
export const IRON = {a: '#5a5560', b: '#1d1820', c: '#6a3a20', wear: 0.4} // steel: cable clamps, chains, lamp hoods
export const SLIDE = {a: '#a4a8b8', b: '#34343f', c: '#8a5a3c', rough: 0.12, wear: 0.45} // steel: where children slide
export const SHEET = {a: '#ccd0e0', b: '#4c4a5c', c: '#8a5a3c', k: [0, 0.2, 0.92], rough: 0.16, wear: 0.2, coat: 0.5} // brass, the recipe for cast metal: the rolled sheets of the slide, polished by a thousand seats
export const BLUE = {a: '#2c5ea4', b: '#3a2028', c: '#1a3468', wear: 0.15, coat: 0.5, rough: 0.34} // enamel: all beams and curbs
export const HAZARD = {a: '#e6a400', b: '#2c1c1c', c: '#c07c00', wear: 0.4, coat: 0.15, rough: 0.5, gloss: 0.4} // enamel: stripes, helmets
export const TRUSS = {a: '#1f7f8c', b: '#1c2c38', c: '#125a66', wear: 0, coat: 0.4} // enamel: the thin teal truss
export const BONE = {a: '#d0ac80', b: '#6a3c24', c: '#f0d8ac', rough: 0.55} // stone: every bone of the giant, pale
export const MARROW_BONE = {a: '#b8703c', b: '#5a2c18', c: '#e0a468', rough: 0.55} // stone: the hanging ribs, red-brown
// Sculpted bones (recipe 'bone', shapes from style/pbr/sculpt.mjs). k: cracks, veins, long grain, 1 for sculpted shapes
export const OLD_BONE = {
  plain: {a: '#e4c096', b: '#4a2410', c: '#46b8b0', k: [0.7, 0, 0, 1], wear: 0.3},
  veined: {a: '#e4c096', b: '#4a2410', c: '#46b8b0', k: [1, 0.5, 0, 1], wear: 0.3}, // neck and skull, where mineral grew in the cracks
}
export const RIB_BONE = {a: '#b87c48', b: '#3c1808', c: '#e0a468', k: [0.5, 0, 0.8, 1], wear: 0.3} // the forked ribs, red-brown
/** The kit's tubes count uv along and then around; grain along: 'uv' wants it the other way about. */
export const grained = g => {
  const U = g.attributes.uv
  for (let i = 0; i < U.count; i++) U.setXY(i, U.getY(i), U.getX(i))
  return g
}
export const TUSK = {a: '#eec48c', b: '#5a2c10', c: '#58d8cc', k: [0.12, 0, 1, 0], wear: 0, along: 'uv'} // the hanging baskets: long grain
export const MARROW = {a: '#4fd6cf', b: '#174a72', c: '#b6fff2', k: [0.5, 1]} // crystal: the marrow of the giant, teal
export const EYE_GEM = {a: '#a8e84a', b: '#2c6a16', c: '#f4ffb0', k: [0.7, 1, 1], wear: 0} // crystal: what still sits in the eye sockets
export const TOOTH = {a: '#ffecc0', b: '#a87840', c: '#fff0cc', k: [0.4, 0.35, 0.5], rough: 0.32} // ivory
export const AMETHYST = {a: '#c49cff', b: '#6a44c8', c: '#ffe0ff', k: [1.8, 1, 1], wear: 0} // crystal: clusters, smooth: 0
export const PINK_GEM = {a: '#f09ad6', b: '#a04ab0', c: '#ffe6fa', k: [1.6, 1, 1], wear: 0} // crystal
export const ICE_GEM = {a: '#9ae4ff', b: '#3f84d8', c: '#f0ffff', k: [1.7, 1, 1], wear: 0} // crystal
// Six bands of rock from the foot up. Shared by both walls and by the Forgotten.
export const ROCK = {
  red: {a: '#7e2a26', b: '#2c0c16', c: '#dc7c58', k: [0, 3], rough: 0.62, wear: 0.16},
  teal: {a: '#1f8488', b: '#0c3640', c: '#7cd0c4', k: [0, 3], rough: 0.54, wear: 0.16},
  pale: {a: '#83717c', b: '#3a2c3a', c: '#d8c8c4', k: [0, 3], rough: 0.64, wear: 0.16},
  orange: {a: '#bc581e', b: '#561a12', c: '#ffb060', k: [0, 3], rough: 0.6, wear: 0.16},
  plum: {a: '#744270', b: '#2e1638', c: '#bc92b4', k: [0, 3], rough: 0.58, wear: 0.16},
  violet: {a: '#5c4498', b: '#241650', c: '#a08cd0', k: [0, 3], rough: 0.56, wear: 0.16},
} // stone
export const STRATA = {a: '#ffffff', b: '#8a6070', c: '#fff0dc', rough: 0.62, wear: 0.6} // stone: the inner beds of the Forgotten, the color comes from tint
export const CANVAS = {a: '#ac1c30', b: '#4a0a1c', c: '#ff8a48', k: [70, 0, 0.8, 2]} // cloth: the tent. The third number is the sun that comes through
export const CANVAS_DEEP = {a: '#84184a', b: '#34082a', c: '#ff7050', k: [70, 0, 0.7, 1]} // cloth: its back swags
export const CANVAS_SUN = {a: '#c03018', b: '#5a1010', c: '#ffc860', k: [70, 0, 0.8, 2.2]} // cloth: worn thin, where the sun comes through
export const PATCH = {a: '#5a2a78', b: '#2a1238', c: '#8a5ab0', k: [120, 0, 0.35]} // cloth
export const FIXTURE = {a: '#8a4666', b: '#a8713f', c: '#6a3052', k: [0.3], wear: 0.32, coat: 0.5} // paintedWood: shelf unit and counter
export const TIMBER = {a: '#8c5434', b: '#401c10', c: '#c08a5c', wear: 0.35, coat: 0.3} // wood: tray frame, tool handles
export const DARK_WOOD = {a: '#5a3430', b: '#24121a', c: '#8a5a44', wear: 0.3, coat: 0.3} // wood: the rack over the counter
export const PLASTER = {a: '#dccbb0', b: '#80685a', c: '#f6ead4', rough: 0.8} // stone: casts
export const ROVER = {a: '#e8702a', b: '#3a2320', c: '#c0541a', wear: 0.4, coat: 0.6} // enamel: the toy rover
export const BOARD = {a: '#cf9a5a', b: '#7a4a24', c: '#e8cc98', wear: 0.35} // wood: shelf boards, pale
export const LACQUER = {a: '#8c1226', b: '#7a4a2c', c: '#6a0c1e', k: [0.5], wear: 0.3, coat: 0.9} // paintedWood: red handles
export const GOO = [['#ff4f9a', '#d8246c', '#ffd0e4'], ['#20bcec', '#0c78b4', '#d8fbff'], ['#ffc810', '#d07c00', '#fff09a'], ['#9a62f8', '#4420a8', '#ecd8ff']].map(([a, b, c]) => ({a, b, c, k: [3.2, 0.8, 0.4, 0.6]})) // goo: the specimen tubes
export const CURL = {a: '#ffffff', b: '#e8d0ff', c: '#ffffff', k: [1.3, 1, 1], wear: 0} // crystal: what floats in them
export const SNOOZE = {plum: {a: '#8a50c4', b: '#4a2478', c: '#d8b0ff', k: [0.6]}, stripe: {a: '#f0962a', b: '#a04a10', c: '#ffd890', k: [0.6]}} // velvet: the Snoozle
export const LEATHER = {a: '#2c1f2c', b: '#120a12', c: '#6a4438', wear: 0.4, coat: 0.6, rough: 0.35} // vinyl: belts around the spine
export const CASE = {a: '#ffffff', b: '#8a8078', c: '#c4c0c8', wear: 0.24, coat: 0.4, rough: 0.4, gloss: 0.4} // enamel: crates and cases, the color comes from tint
export const HIDE = {a: '#7c4022', b: '#35160c', c: '#c07a48', wear: 0.5, coat: 0.4, rough: 0.45} // vinyl: brown leather of pouches and straps
export const SAND = {a: '#a87c4c', b: '#5c3a20', c: '#c49a64', rough: 0.95, scale: 0.55} // stone
export const FLOOR = {a: '#804c4c', b: '#381c26', c: '#ac7464', rough: 0.22, coat: 1, veil: 0.3, scale: 1.8, wet: true} // stone: burnished slabs
export const FLOOR_B = {a: '#6c4046', b: '#2e1620', c: '#986458', rough: 0.26, coat: 1, veil: 0.3, scale: 1.8, wet: true} // stone: every third slab
export const ROPE = {a: '#c9a36a', b: '#6f4a28', c: '#efd9ab'} // rope
export const BULB = {a: '#ffb23c', c: '#ffedb8', k: [2.6]} // lamp
export const SUN = {a: '#ffb845', c: '#fff0b8', k: [2.4]} // lamp: daylight in the gaps of the tent
export const USHER = {skin: '#a071d8', coat: '#6a42b4', trim: '#eaa345', trousers: '#3c2c68', boots: '#4a3028'}

export const SKIN = {a: '#a878e0', b: '#7240b4', c: '#f0a0dc', rough: 0.4} // skin: the usher
export const COAT = {a: '#ffffff', b: '#7a6a90', c: '#e8d8ff', k: [220, 0.3], wear: 0.15} // cloth: his clothes, the color comes from tint

/** Joint i (0 tail … 12 neck) of the hanging spine: its middle and its size r. The old bones hang exactly here. */
export const joint = i => ({at: [-6.68 + 0.68 * i, 4.14 + 0.35 * Math.sin(0.31 * i), -4 - 0.68 * Math.sin(0.49 * i)], r: 0.64 + 0.032 * i})
/** A point of the joint's own frame in the room: a along the spine, b up, d toward the back of the room. Times r. */
export const onJoint = (i, a, b, d) => {
  const {at: [x, y, z], r} = joint(i)
  return [x + r * a, y + r * b + 0.11 * a * Math.cos(0.31 * i), z - r * d - 0.28 * a * Math.cos(0.49 * i)]
}
/** A point of the skull in the room: u to its left ear (+x), v up, d back into the head. It looks down at whoever comes in. */
export const onSkull = (u, v, d) => [1.83 + 0.962 * u - 0.055 * v + 0.27 * d, 4.14 + 0.847 * v - 0.06 * u + 0.51 * d, -2.67 + 0.232 * u + 0.526 * v - 0.817 * d]
/** A point of the tilted sand tray: u 0..2.6 to the right and v 0..1.12 up the slope in meters, w out of the sand. */
export const onTray = (u, v, w = 0) => [-2.36 + u, 1.47 + 0.5646 * v + 0.8253 * w, -3.06 - 0.8253 * v + 0.5646 * w]
export const TRAY_TILT = 0.6 // radians. A flat thing on the sand: turn [0.6 - PI/2, 0, 0] for one that faces +z
