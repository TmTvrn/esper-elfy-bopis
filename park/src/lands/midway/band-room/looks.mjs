// The colors every piece of the bandstand shares, so that all brass is one brass. Use: s.add('brass', shape, {at: […], ...GOLD}).
export const GOLD = {a: '#dc9c4c', b: '#3e1e0e', c: '#8a5832', wear: 0.35} // brass
export const RICH = {a: '#e8a53e', b: '#4a240c', c: '#96602e', wear: 0.3} // brass, polished: hats, eyes, trim
export const OLD_GOLD = {a: '#96622f', b: '#2e1a0e', c: '#5a402a', wear: 0.4} // brass, gears on the back wall, pipes
export const COPPER = {a: '#b56a3c', b: '#3a180c', c: '#6e4630', wear: 0.4} // brass, pegs and drum rims
export const IRON = {a: '#4a4044', b: '#1c1518', c: '#6a3a20', wear: 0.4} // steel
export const VELVET = {a: '#7a1448', b: '#1c0312', c: '#e8508c', k: [1]} // velvet, curtains of the stage
export const CAPE = {a: '#a01238', b: '#30040f', c: '#ff5a6c', k: [0.8]} // velvet, the cape and hat of the maestro
export const NIGHT = {a: '#2a1030', b: '#0c0410', c: '#6a3a68', k: [0.7]} // velvet, the back cloth
export const PLUM = {a: '#3e1c38', b: '#170a16', c: '#6e4250', wear: 0.35} // wood, timber of the house
export const DECK = {a: '#3a1c34', b: '#140912', c: '#5e3a40', wear: 0.25} // wood, the boards
export const LILAC = {a: '#6a4470', b: '#2a1632', wear: 0.35} // enamel, posts and frames of the house
export const OAK = {a: '#8a5030', b: '#381a10', c: '#aa7450', wear: 0.4} // wood, the easel and the drum stand
export const TEAL = {a: '#1f6a6c', b: '#0c2a30', wear: 0.4, rough: 0.2} // enamel
export const RED = {a: '#c02c34', b: '#4a0c12', wear: 0.35, rough: 0.16} // enamel
export const NAVY = {a: '#263468', b: '#0c1230', wear: 0.35, rough: 0.18} // enamel
export const ORCHID = {a: '#7a5a80', b: '#30203a', wear: 0.4, rough: 0.22} // enamel
export const BONE = {a: '#f0dcc0', b: '#a87c54', c: '#fff4e0', k: [0.2, 0.25]} // ivory, gloves and keys
export const BLACK = {a: '#0c080c', b: '#050305', wear: 0.2, rough: 0.25} // enamel
export const BULB = {a: '#ffb23c', c: '#ffe9b0', k: [1.4]} // lamp
export const FRINGE = {a: '#c08a34', b: '#4a2808', c: '#ffd880'} // cloth, gold threads
export const JEWEL = {pink: ['#ff4f9c', '#5c0838', '#ff5aa8'], yellow: ['#ffcf48', '#7a3c04', '#ffb030'], aqua: ['#54e0d0', '#064a4c', '#30d8c8'], blue: ['#5a9cff', '#0c1c6c', '#3a80ff'], violet: ['#9c94ff', '#1c1464', '#6a70ff'], red: ['#ff5a50', '#5c0a0a', '#ff4438']}
/** A cut gem in one of the colors above. lit: how strongly it shines from within. */
export const gemLook = (c, lit = 0.6) => ({a: JEWEL[c][0], b: JEWEL[c][1], c: JEWEL[c][2], k: [lit, 1, 1]})
