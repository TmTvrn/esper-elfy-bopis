// How each kind of thing takes a knock, as one table. A new prop only needs a line here, or none: what is not named stands firm.
// how:  tips    goes over in one piece, and what stands on it flies off
//       slides  skids away upright and turns
//       bursts  comes apart into everything it is made of
//       bounces light and springy, goes far
//       floats  cut loose, it drifts up to the ceiling
//       swings  hangs overhead and swings when something big goes down below
// Then its mass in kilograms, the speed in m/s that brings it down, its height, width and depth in meters.

export const PROPS = {
  bin: ['tips', 40, 3.6, 1.2, 1.55, 0.66],
  bin1: ['tips', 14, 2.6, 1, 0.62, 0.62],
  bench: ['slides', 45, 4.4, 0.9, 2.1, 0.72],
  perch: ['tips', 12, 2.4, 0.8, 0.62, 0.62],
  lamp: ['tips', 45, 5.2, 2.6, 0.5, 0.5],
  planter: ['slides', 80, 5.2, 1.1, 1.7, 0.75],
  tree: ['tips', 140, 7.2, 3.2, 1.5, 1.5],
  stall: ['tips', 220, 7.2, 2.6, 2.9, 1.6],
  tray: ['tips', 25, 3, 1.3, 1.6, 0.7],
  clock: ['tips', 60, 5.4, 2.8, 0.6, 0.6],
  map: ['tips', 45, 4.4, 2, 1.7, 0.35],
  post: ['tips', 18, 3, 2.2, 0.5, 0.5],
  safety: ['tips', 24, 3.6, 1.6, 0.9, 0.35],
  aed: ['tips', 16, 3.2, 1.6, 0.5, 0.3],
  queue: ['tips', 14, 2.4, 1.1, 1.5, 0.35],
  plinth: ['tips', 70, 5, 1.6, 1, 1],
  case: ['tips', 60, 5, 1.7, 1.1, 0.8],
  dome: ['tips', 30, 4, 1.7, 0.65, 0.65],
  stamp: ['tips', 26, 3.4, 1.3, 0.55, 0.5],
  seedling: ['tips', 9, 2, 0.9, 0.55, 0.55],
  brushbloom: ['tips', 26, 3.4, 1.7, 0.8, 0.8],
  dicebush: ['tips', 26, 3.4, 1.7, 0.8, 0.8],
  pompalm: ['tips', 26, 3.4, 1.9, 0.8, 0.8],
  try: ['tips', 34, 4, 1.3, 1.2, 0.6],
  fig: ['tips', 32, 3.8, 1.5, 0.7, 0.7],
  fig_big: ['tips', 150, 6.4, 2.6, 1.5, 1.3],
  balloon: ['floats', 1, 0, 1, 0.8, 0.8],
  barrow: ['tips', 60, 4.6, 1.6, 1.6, 0.9],
  totestack: ['bursts', 14, 2.6, 1.2, 0.6, 0.45],
  basketstack: ['bursts', 8, 2, 0.9, 0.5, 0.4],
  cartonstack: ['bursts', 12, 2, 1.2, 0.8, 0.6],
  parcels: ['bursts', 8, 2, 0.6, 0.7, 0.5],
  pallet: ['bursts', 90, 4.8, 1.4, 1.2, 1],
  rollcage: ['slides', 38, 2.8, 1.8, 0.8, 0.7],
  pickcart: ['slides', 30, 2.4, 1.1, 0.6, 1],
  gcart: ['slides', 24, 2.4, 1.1, 0.6, 1],
  cleancart: ['slides', 30, 2.8, 1.3, 0.6, 1.1],
  restock: ['slides', 40, 3, 1.4, 0.8, 1],
  mopset: ['tips', 6, 1.8, 1.4, 0.45, 0.45],
  wetsign: ['bounces', 2, 0.8, 0.7, 0.35, 0.4],
  stepladder: ['tips', 9, 2.2, 1.6, 0.6, 0.8],
  noticeboard: ['tips', 18, 3.4, 1.9, 1.3, 0.4],
  mirror: ['tips', 14, 3, 1.8, 0.7, 0.35],
  lotsign: ['tips', 30, 4.4, 2.4, 0.8, 0.3],
  charger: ['tips', 60, 6, 1.7, 0.5, 0.4],
  songstone: ['slides', 50, 4, 0.8, 0.54, 0.54],
  shrub: ['slides', 30, 3.6, 0.9, 0.8, 0.8],
  crewtable: ['tips', 30, 4, 0.8, 1.6, 0.8],
  costumerail: ['tips', 22, 3, 1.7, 1.5, 0.5],
  sofa: ['slides', 60, 5, 0.8, 1.8, 0.8],
  radiorack: ['tips', 24, 3.6, 1.6, 0.7, 0.4],
  partsbins: ['tips', 40, 4.4, 1.6, 1, 0.5],
  ticket: ['tips', 20, 3, 1.4, 0.5, 0.5],
  bale: ['slides', 120, 5.6, 0.9, 1, 0.8],
  binbag: ['bounces', 4, 1.2, 0.6, 0.5, 0.5],
  smell: ['tips', 10, 2.4, 1.4, 0.4, 0.4],
}

/** Families of displays the plan calls items, by their kind, and by kind and tag where one of them is special. */
export const DISPLAYS = {
  table: ['tips', 38, 4.4],
  playtable: ['tips', 70, 5.2],
  playpen: ['slides', 60, 5],
  kiosk: ['tips', 45, 4.8],
  easel: ['tips', 8, 2.2],
  stool: ['tips', 7, 2],
  carts: ['slides', 60, 4],
  baskets: ['bursts', 14, 2.6],
  basket: ['tips', 18, 3],
  sign: ['tips', 12, 2.6],
  dice: ['tips', 110, 6],
  camp: ['tips', 80, 5.6],
  cart: ['tips', 110, 5.8],
  vitrine: ['tips', 160, 6.6],
  worklight: ['tips', 16, 3],
  seat: ['slides', 70, 5],
  barrel: ['tips', 50, 4.4],
  letters: ['tips', 160, 6.4],
  plinths: ['tips', 90, 5.4],
  plinth: ['tips', 90, 5.4],
  games: ['tips', 180, 6.8],
  photo: ['tips', 90, 5.8],
  weaver: ['tips', 110, 6],
  falls: ['tips', 90, 5.6],
  dune: ['bursts', 90, 5.4],
  float: ['slides', 200, 6.8],
  chair: ['slides', 40, 4.4],
  cube: ['bounces', 160, 6.4],
  desk: ['tips', 110, 6.4],
  cabinet: ['tips', 90, 5.8],
  returns: ['tips', 80, 6],
  play: ['slides', 160, 6.6],
  house: ['tips', 90, 5.8],
  machine: ['tips', 180, 6.8],
}

/** Shelf runs by the last letter of their name: against a wall, an island, an end piece. Mass is for each meter. */
export const SHELVES = {W: ['tips', 55, 6.2], I: ['tips', 42, 5.2], E: ['tips', 38, 4.8]}
/** Shelves that are not one of the runs above: the market's, the storerooms', and the high racks of stock control. */
export const RACKS = {pantry: ['tips', 50, 5.6], shelf: ['tips', 50, 5.8], rack: ['tips', 60, 5.8], bulk: ['tips', 120, 7.4]}
/** Shelves fall in sections about this long, so a hit takes a bite and not the wall. */
export const SECTION = 2.1
