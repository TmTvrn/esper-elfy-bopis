// The colors every piece of the vault shares, so that all brass is one brass. Use: s.add('brass', shape, {at: […], ...BRASS}).
export const BRASS = {a: '#f4ae3a', b: '#3a200e', c: '#6a6a4a', wear: 0.3, k: [0, 0.45, 0.9], rough: 0.12} // brass: rims, frames, letters' edges
export const OLD_BRASS = {a: '#74491f', b: '#170b05', c: '#5e4a2a', wear: 0.4, k: [0, 0.6, 0.75], rough: 0.18} // brass: beams, pipes, backs, kick plates
export const BRONZE = {a: '#54341a', b: '#120805', c: '#4a3a26', wear: 0.4, k: [0, 0.85, 0.5], rough: 0.22} // brass: the long rails and the foot of the cabinet, darkest of the three
export const STEEL = {a: '#a9a4b0', b: '#3c3844', c: '#6a4a30', wear: 0.35} // steel: collars, axles, casters
export const LACQUER = {a: '#08603a', b: '#031a10', c: '#054028', wear: 0.16} // enamel: emerald ceiling fields, columns
export const SPIRAL = {a: '#4c8c26', b: '#0f2e18', c: '#78b23a', wear: 0.2} // enamel: the raised spiral arms
export const BOTTLE = {a: '#0a4028', b: '#030e07', c: '#062616', wear: 0.2, rough: 0.24, coat: 0.5, gloss: 0.22} // enamel: dark green arches and frames
export const NAVY = {a: '#07325c', b: '#060e1c', c: '#052440', wear: 0.25} // enamel: band of the sign, dials
export const WINE = {a: '#420d2c', b: '#1c050e', c: '#340a20', wear: 0.2} // enamel: pedestals, counters
export const RED = {a: '#94101f', b: '#3a0a10', c: '#640a14', wear: 0.25} // enamel: spokes and small accents
export const NIGHT = {a: '#1c1624', b: '#0e0a14', c: '#130e1a', wear: 0.18} // enamel: inside of the case, top board
export const CREAM = {a: '#ffeec6', b: '#8a6a40', c: '#fff6de', wear: 0.15} // enamel: faces of the letters
export const PLUM = {a: '#480f34', b: '#140414', c: '#8a3c6c', k: [1], wear: 0} // velvet: curtains and banners
export const CRIMSON = {a: '#8c1230', b: '#26040e', c: '#ff6a62', k: [1]} // velvet: the rope and the pads
export const GREEN_STONE = {a: '#173c36', b: '#07140f', c: '#6aa894', k: [0.5, 0.75], rough: 0.06, wear: 0.15, gloss: 0.015, scale: 0.45, calm: 0.0001, veil: 0.6} // resin: floor, green fields
export const VIOLET_STONE = {a: '#4a2484', b: '#120722', c: '#a874d8', k: [0.5, 0.75], rough: 0.06, wear: 0.15, gloss: 0.015, scale: 0.45, calm: 0.0001, veil: 0.6} // resin: floor, violet fields
export const MOULD = {a: '#74585a', b: '#20131a', c: '#93706c', wear: 0.3} // stone: the giants in the east wall
export const TIMBER = {a: '#5c3018', b: '#241006', c: '#7a4a28', wear: 0.2, rough: 0.42} // wood: dark hearts of the beams, backs, frames
export const BULB = {a: '#ffb23c', c: '#ffe9b0', k: [1.3]} // lamp: warm bulbs and hoods
export const OPAL = {a: '#ff9c30', c: '#ffecb8', k: [1.1]} // lamp: the opals in the spiral arms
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
  honey: '#ff9a28', goggle: '#1fb4a8', bone: '#ecdcc0', // Honeyknuckle
  ice: '#7cbfe0', cobalt: '#2f4a9c', lilac: '#8c62d0', // Spiral Reef
  petrol: '#16303a', vermilion: '#b8150d', fang: '#f6e8c8', iris: '#1c9a5c', furnace: '#ff7a1c', // Zippermaw
  lime: '#8cb81c', grape: '#7a34b8', // Thumbsquish
  coral: '#c42a2a', ivory: '#eadcc0', // Coralhammer
  lavender: '#9a62d0', kettle: '#e09a34', // Twinhead Keybot
}
