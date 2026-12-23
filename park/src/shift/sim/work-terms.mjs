// The words and numbers of the work: how a shift is set up, what each kind of job is called and how long it takes, and how far an arm reaches.
export const DEFAULTS = {
  seed: 1,
  length: 720,
  pickFrom: 'mixed', // 'mixed': one line of every order from a public shelf, the rest from stock control. 'shelf' uses reserve as the backup. 'reserve' sends every pick to stock control.
  minReserve: 3, // smallest reserve per product at opening; the schedule averages 1.6, too thin for a shift
  clockIn: true,
  side: -1.1, // the day starts at the clock-in machine, this far to its side
  eye: 1.62, // metres from the floor to the player's eyes
  mode: 'shift', // 'practice' is one order and no clock
  overtime: 110, // seconds the shift may run on for guests who still wait
  patience: 240,
  late: 120, // a guest leaves after `patience` seconds; a handoff within `late` of pulling in is on time
}
export const CREW = ['Moss', 'Tikka', 'Orrin', 'Bell'],
  CREWSIDE = /^(WORK|CREW|BRIEF|HUSH|CAFE|PLAY|PERF)$/
export const GUESTS = [
  'Tavi',
  'Brumm',
  'Quenna',
  'Ozzil',
  'Nuvo',
  'Lirr',
  'Pim',
  'Sorrel',
  'Vekk',
  'Jund',
  'Ambra',
  'Zeph',
  'Orla',
  'Dax',
  'Mirro',
  'Fenn',
  'Uli',
  'Kesh',
  'Wren',
  'Bodo',
  'Issa',
  'Hob',
  'Yarrow',
  'Tock',
]
export const LETTERS = 'ACDEFHJKLMNPRTUVWXY'
export const LEVEL = {0: 'Station', 1: 'Loop', 2: 'Attic', B: 'Underway', G: 'Grin'}
/** Seconds a lift or stair takes. */
export const takes = (world, link, from, to) =>
  (link.kind === 'lift' ? 2.4 : 1.6) + Math.abs(world.levels[to] - world.levels[from]) * (link.kind === 'lift' ? 0.2 : 0.35)
export const CLASS = {ambient: 'Ambient', chilled: 'Chilled', frozen: 'Frozen'}
export const over = o => ['done', 'missed', 'returned'].includes(o.state),
  ORDER = ['frozen', 'chilled', 'ambient']
export const near = (a, l, s, r) => a.l === l && !a.ramp && Math.hypot(a.x - s[0], a.z - s[1]) <= r
// verb and seconds for each word a plan job may use; any other word gets a plain two seconds
export const WORK = {
  fill: ['Fill it', 2.2],
  face: ['Face it up', 2],
  mop: ['Mop', 2.6],
  wind: ['Wind it', 3],
  tray: ['Clear the trays', 1.8],
  hand: ['Hand it over', 1.2],
  till: ['Count the drawer', 2.4],
  count: ['Count', 2.4],
  escort: ['Show the way', 1.6],
  fetch: ['Fetch it', 1.2],
  return: ['Take it back', 1.4],
  dirty: ['Clear it away', 2],
  valve: ['Turn the valve', 2.4],
  call: ['Answer the call', 1.8],
  scan: ['Scan', 0.8],
  bench: ['Sort the bench', 2],
  pick: ['Pick', 1],
}
// Jobs with their own small play. Any other word is a short wait.
export const PLAY = {
  mop: 'strokes',
  wipe: 'strokes',
  wind: 'ring',
  valve: 'ring',
  face: 'nudge',
  fill: 'nudge',
  return: 'sort',
  dirty: 'sort',
  tray: 'sort',
  collect: 'sort',
  till: 'belt',
  pack: 'pack',
}
export const BINS = ['▲ Teal', '● Gold', '■ Coral']
const HAND = 1.35 // metres from the marked place to stand
/** A cart is long: with one you may call the lift from a little further back. */
export const CALL = cart => (cart ? 2.1 : HAND)
/** The same at a shelf: with the cart in front you still reach the product. */
export const ARM = (g, cart) => g.reach || (g.line && cart ? 1.9 : HAND)
