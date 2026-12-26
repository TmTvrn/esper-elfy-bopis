// The colors every piece of the Crystal Choir shares. Use: s.add('brass', shape, {at: […], ...GOLD}).
export const GOLD = {a: '#d8a45c', b: '#3c1f14', c: '#7c5a52', wear: 0.35} // brass
export const RICH = {a: '#eab968', b: '#4a2812', c: '#96643a', wear: 0.3} // brass, polished
export const OLD_GOLD = {a: '#9a7044', b: '#2c1a18', c: '#5a4648', wear: 0.4} // brass, bands and things in the shade
export const MARBLE = {a: '#d8c8d8', b: '#84708e', c: '#f4e8f0', wear: 0.35} // stone, columns and frames
export const LILAC = {a: '#94809e', b: '#4c3c5c', c: '#c0acc4', wear: 0.35} // stone, the walls
export const DUSK = {a: '#5a4868', b: '#241a34', c: '#8a749a', wear: 0.3} // stone, panels in the walls
export const ROCK = {a: '#5a5064', b: '#221c2c', c: '#8a7c94', wear: 0.4} // stone, grown rock
export const OAK = {a: '#8a5a3c', b: '#38201a', c: '#b0805c', wear: 0.4} // wood
export const WALNUT = {a: '#5e3a2c', b: '#28160f', c: '#8a6048', wear: 0.4} // wood
export const PLUM = {a: '#4a1a54', b: '#180620', c: '#a868c0', k: [0.8]} // velvet
export const WINE = {a: '#6e1230', b: '#1c040e', c: '#d05070', k: [0.9]} // velvet, the curtain
export const OCHER = {a: '#c8882c', b: '#5a3208', c: '#ffd070', k: [0.8]} // velvet, the awnings
export const JADE = {a: '#4f8a78', b: '#1c4038', c: '#94c8b0', wear: 0.35} // stone, the bust
export const BLACK = {a: '#0e0a12', b: '#050308', wear: 0.2, rough: 0.25} // enamel
export const BULB = {a: '#ffbe58', c: '#fff0c8', k: [1.4]} // lamp
export const FRINGE = {a: '#d09a3c', b: '#5a3208', c: '#ffe090'} // cloth, gold threads
/** The four voices of the choir, and the clear one that splits the light. */
export const VOICE = {
  rose: ['#e8306c', '#560828', '#ffb0cc'], sea: ['#22a880', '#063c30', '#b0ffe0'], violet: ['#6a30e8', '#1c0660', '#cca8ff'], amber: ['#f09000', '#6a2c00', '#ffe07a'],
  clear: ['#dcd4ff', '#6a70c0', '#ffffff'], geode: ['#8038d8', '#260a5c', '#d89cff'], blush: ['#f4a8dc', '#74387c', '#ffe0f4'], ice: ['#8ad4ff', '#1c4c9c', '#e4f8ff'],
}
/** A cut crystal in one of these colors. lit: how strongly it shines from within. */
export const cry = (c, lit = 0.6) => ({a: VOICE[c][0], b: VOICE[c][1], c: VOICE[c][2], k: [lit, 1, 1]})
