// The colors every piece of the vault shares, so that all brass is one brass. Use: s.add('brass', shape, {at: […], ...BRASS}).
export const BRASS = {a: '#e2a044', b: '#3a1a08', c: '#6a6a4a', wear: 0.35, k: [0, 0.8, 0.75], rough: 0.17} // brass: rims, frames, letters' edges
export const OLD_BRASS = {a: '#74502a', b: '#200e06', c: '#5e4a2a', wear: 0.4, k: [0, 0.6, 0.5]} // brass: beams, pipes, backs, kick plates
export const STEEL = {a: '#a9a4b0', b: '#3c3844', c: '#6a4a30', wear: 0.35} // steel: collars, axles, casters
export const LACQUER = {a: '#08603a', b: '#031a10', c: '#054028', wear: 0.16} // enamel: emerald ceiling fields, columns
export const SPIRAL = {a: '#4a8a1e', b: '#173610', c: '#6a9c2a', wear: 0.25} // enamel: the raised spiral arms
export const BOTTLE = {a: '#0e4a2a', b: '#041208', c: '#082c18', wear: 0.2, rough: 0.24, coat: 0.5, gloss: 0.45} // enamel: dark green arches and frames
export const NAVY = {a: '#152a66', b: '#0b0e22', c: '#0e1e4c', wear: 0.25} // enamel: band of the sign, dials
export const WINE = {a: '#541036', b: '#1c050e', c: '#4a102c', wear: 0.2} // enamel: pedestals, counters
export const RED = {a: '#c0202c', b: '#3a0a10', c: '#8c141e', wear: 0.25} // enamel: spokes and small accents
export const NIGHT = {a: '#1c1624', b: '#0e0a14', c: '#130e1a', wear: 0.18} // enamel: inside of the case, top board
export const CREAM = {a: '#fff4dc', b: '#8a6a40', c: '#fffaf0', wear: 0.2} // enamel: faces of the letters
export const PLUM = {a: '#481a46', b: '#14061a', c: '#944c88', k: [1]} // velvet: curtains and banners
export const CRIMSON = {a: '#8c1230', b: '#26040e', c: '#ff6a62', k: [1]} // velvet: the rope and the pads
export const GREEN_STONE = {a: '#26584a', b: '#081814', c: '#5c927a', k: [0.8], rough: 0.16, coat: 0.35, scale: 0.45} // resin: floor, green fields
export const VIOLET_STONE = {a: '#5c2e90', b: '#120820', c: '#9a62c8', k: [0.8], rough: 0.16, coat: 0.35, scale: 0.45} // resin: floor, violet fields
export const MOULD = {a: '#6e4e7a', b: '#2c1e3a', c: '#8c6c98', wear: 0.3} // stone: the giants in the east wall
export const TIMBER = {a: '#5c3018', b: '#241006', c: '#7a4a28', wear: 0.2, rough: 0.42} // wood: dark hearts of the beams, backs, frames
export const BULB = {a: '#ffb23c', c: '#ffe9b0', k: [1.3]} // lamp: warm bulbs and hoods
export const OPAL = {a: '#ffc878', c: '#fff4d8', k: [0.9]} // lamp: the opals in the spiral arms
export const MINT = {a: '#0cb8a4', c: '#a0fff4', k: [1.2, 0, 0, 1]} // lamp: the light grooves of the crown, nothing else
export const CLEAR = {a: '#ffe9cc', b: '#c98a4a', c: '#ffffff', k: [0.05]} // glass: boxes, flasks, bells
/** The colored glass collar of each pipe, and the light of its bay, from left to right. */
export const JEWELS = ['#e0242c', '#12a884', '#7a35d8', '#ffab22', '#e0245c', '#2f5ee8', '#ffc81e']
/** Where the seven stand: the middle of each bay, on the deck at DECK. The hero stands a step forward. */
export const BAYS = [-2.25, -1.16, -0.07, 1.5, 3.07, 4.16, 5.25]
export const DECK = 2.28
/** Vinyl of the cast. Glossy parts: coat 0.9, rough 0.2. Matte parts: coat 0.1, rough 0.6. */
export const CAST = {
  slate: '#2a3346', chalk: '#f2ead8', // Chalkfiend
  honey: '#e0801c', goggle: '#1fb4a8', bone: '#ecdcc0', // Honeyknuckle
  ice: '#7cbfe0', cobalt: '#2f4a9c', lilac: '#8c62d0', // Spiral Reef
  petrol: '#16303a', vermilion: '#d0281e', fang: '#f6e8c8', iris: '#1c9a5c', furnace: '#ff7a1c', // Zippermaw
  lime: '#8cb81c', grape: '#7a34b8', // Thumbsquish
  coral: '#c42a2a', ivory: '#eadcc0', // Coralhammer
  lavender: '#9a62d0', kettle: '#e09a34', // Twinhead Keybot
}
