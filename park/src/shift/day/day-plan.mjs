// Every number of a working day, and the five days of the week. Seconds are seconds of play.
// The rules read this and hold no numbers of their own; docs/game-day.md says what they are for.
import {PEOPLE} from '../crew-life/people.mjs'

export const PHASES = [
  {id: 'morning', name: 'Morning', secs: 210, from: 8, to: 11},
  {id: 'midday', name: 'Midday', secs: 150, from: 11, to: 13},
  {id: 'break', name: 'Break', secs: 90, from: 13, to: 13.5},
  {id: 'rush', name: 'Rush', secs: 240, from: 13.5, to: 17},
  {id: 'closing', name: 'Closing', secs: 90, from: 17, to: 18},
]

/** [hour on the clock, hour the sky shows]: the park is lit and sunny at clock-in, golden in the rush, dusky at closing. */
export const SUN = [[7.5, 9], [11, 11.5], [13.5, 14.5], [15.5, 17.2], [17, 18.5], [18, 19.4]]

export const PLAN = {
  // An order on the cuff waits this long for you. After that a colleague takes it, or nobody does.
  offer: {open: 55, flashOpen: 24, most: 3},
  // perOrder: the cuff knows what is on your cart already, so one more is a chance and not a trap.
  // Ready by: a start, plus the way there and back at an easy pace, plus something for every thing on it.
  promise: {base: 44, perMeter: 0.4, perUnit: 7, perOrder: 14, flash: 0.8, least: 66, leastFlash: 56},
  // Guests set off so that they pull in about when the order was promised: this many seconds after it.
  comes: {from: -6, to: 24, near: 40, soon: 16, ahead: 72, each: 14, lastIn: 25}, // ahead: a runner's shelf holds several bags at once, so the codes matter; each: seconds between the first guests of such a morning
  // From pulling in: tapping, cross, leaving, gone.
  car: {tapping: 60, cross: 105, leaving: 130, gone: 150, sorry: 45, onTime: 75, apart: 8}, // apart: the gate lets them in one by one
  free: {wait: 6, tote: 20, lastCall: 28}, // seconds with nothing to do, or with a tote free, before the next one comes; none this far into closing
  sorries: 3,
  breath: 5.2, // seconds between two things that ask something of you, where the rules can choose
  chat: {again: 45, praise: 3, answer: 60}, // seconds between remarks on how you do; good orders in a row for praise; seconds to answer
  runner: {notice: 4, out: 24, back: 14},
  cover: {again: 100, least: 0.68, late: 38}, // someone who likes you takes a car you will not reach
  call: {again: 55, least: 0.45},
  ping: {shows: 4, again: 40, relaxed: 3},
  hands: {scan: 0.55, big: 0.5, pack: 3, bags: 2},
  tote: 80, // liters
  tube: {secs: 8},
  lift: {wait: 6, held: 1.5, shut: 4, again: 90}, // somebody else may be on it; who likes you holds it, who does not lets it close
  loose: 4, // boxes that fit in no tote ride on top
  sizes: {small: 12, big: 60, long: 0.75}, // liters, liters, meters
  weight: {perLiter: 0.16, full: 60}, // toys are mostly air
  warm: {frozen: 130, chilled: 230, packed: 0.3, staged: 0}, // seconds from the shelf to soup
  stock: {extra: 2, ghosts: 0.07, thief: 0.12, shopper: 13}, // ghosts: shelves that are empty although the computer says otherwise
  swapYes: 0.75,
  noticesWrongBag: 0.75,
  // What management thinks. Praise counts for less the higher the score already is, blame for less the lower it is.
  smile: {
    start: 64,
    soft: 60, // below this, blame begins to count for less
    softer: 1.8,
    least: 0.12,
    climb: 58, // praise counts in full this far below 100, and less above
    unfinished: -4,
    handed: 2,
    prompt: 2.5, // on the staging shelf by the time you promised
    flash: 3,
    together: 0.7, // more for each order that was on the cart with it: one more on this trip?
    slow: -2,
    cross: -4,
    wrong: -6.5,
    short: -4.5,
    melted: -4,
    extra: -1.5,
    dented: -0.8, // taken with a sigh
    refused: -2, // or not taken at all
    out: -1,
    mostWrong: -11,
    lost: -7,
    ignored: -2.2,
    idle: -1.6, // saying no with work on your cart is judgment; with an empty cart it is noticed
    gaveBack: -2,
    wrongBag: -4,
    theirs: 0.2,
    waitedForThem: 0.4, // of the cost, when an order the others packed waits too long
    lateBack: -1,
  },
  lateBack: {every: 12, most: 6},
  // Seconds of Friday's spree, on top of its 90: a good week earns about 50.
  pay: {order: 0.25, perUnit: 0.06, flash: 1, perfect: 0.12, together: 0.08, carried: 0.15, goodDay: 2.5, billPerSecond: 120},
  tidy: {things: 3, within: 55, smile: 1.2, patience: 22}, // meters from the bench; seconds they wait for you before the day ends without them
  writeUp: {under: 50, over: 80, last: 4},
  closing: {overtime: 70, least: 45},
}

// speed times the vehicle's weight decides how hard a hit is; from `knock` they fall over, from `crash` they fly
export const TROUBLE = {
  weight: {foot: 0.6, cart: 1, scooter: 0.9, hoverboard: 0.75, radbug: 1.5},
  knock: 3.6,
  crash: 7.2,
  again: 1.6, // the same thing twice within this many seconds is one accident
  person: {brush: [0, 0], knock: [-4, 15], crash: [-10, 120]}, // smile, bill
  shelf: {brush: [0, 0], knock: [0, 10], crash: [-4, 80]},
  display: {brush: [0, 0], knock: [0, 15], crash: [-3, 60]},
  prop: {brush: [0, 0], knock: [0, 5], crash: [-1, 25]},
  cart: {brush: [0, 0], knock: [0, 5], crash: [-1, 20]},
  wall: {brush: [0, 0], knock: [0, 0], crash: [0, 10]},
  mood: {brush: -0.02, knock: -0.16, crash: -0.4},
  dents: 5.2, // a knock softer than this only rattles: no dent, and nothing comes off the cart
  dent: 0.07, // damage for each unit of force past that
  wheel: 0.3,
  goods: {knock: 0.12, crash: 0.35, fall: 0.5}, // how often a thing on the cart is dented by one; fall: a box that came off
  refuses: 0.35, // how often a guest will not have a dented thing
  falls: 0.35, // how often a loose box comes off in a knock
}

/** The people you work with. Who they are is in crew-life/people.mjs; here is only what the rules need. */
export const CREW = Object.entries(PEOPLE).map(([id, {name, role}]) => ({id, name, role, boss: id === 'brightly'}))

// offers: seconds into the phase when an order comes in; flash: the same, in a hurry;
// theirs: when an order the others picked is on the shelf and its guest is about to come.
// levels: where the lines are; lines: how many; slack: how generous the promise is; cold: chance of something from the pantry.
// notes: [phase, second, who, text, favour?]. A favour is one you may do for them: 'cover' or 'order'.
export const WEEK = [
  {
    id: 'monday',
    name: 'Monday',
    line: 'Full crew',
    first: ['stock/tide-racer', 'stock/geode-gazestone'],
    crew: ['brightly', 'gutter', 'pim', 'pell', 'ottaline', 'desk'],
    runners: ['pim'],
    second: {id: 'pell', phase: 'rush'},
    slack: 1.15,
    levels: {morning: '0', midday: '012', rush: '012', closing: '0'},
    lines: [1, 3],
    cold: 0.12,
    offers: {morning: [3, 50, 98, 112, 162], midday: [14, 26, 84, 120], rush: [6, 22, 78, 98, 132, 164], closing: []},
    flash: {midday: [62], rush: [54, 146]},
    theirs: {morning: [92], midday: [48, 104], rush: [22, 66, 116, 158, 196], closing: [2, 24]},
    notes: [
      ['morning', 1, 'brightly', 'Welcome, star! Your score is on your wrist. It is always on your wrist.'],
      ['morning', 34, 'gutter', 'Shelf signs have a letter and a number. So do the lines on your cuff. That is all of it. Welcome.'],
      ['midday', 38, 'pim', 'Two cars and one of me. Shout if you can spare your legs.'],
      ['midday', 96, 'pell', 'I left my lunch in the Attic. High up. Could you cover the cars a minute?', 'cover'],
      ['rush', 1, 'brightly', 'And here comes the afternoon! I love the afternoon. I watch it from upstairs.'],
      ['rush', 116, 'gutter', 'Cart is full to the lamp. Take one of mine?', 'order'],
      ['closing', 2, 'desk', 'Last ones. Then all four of us go home.'],
    ],
  },
  {
    id: 'tuesday',
    name: 'Tuesday',
    line: 'One runner',
    crew: ['brightly', 'gutter', 'pim', 'ottaline', 'desk'],
    runners: ['pim'],
    slack: 1.05,
    levels: {morning: '01', midday: '012', rush: '012', closing: '01'},
    lines: [1, 3],
    cold: 0.2,
    offers: {morning: [3, 40, 92, 104, 160], midday: [8, 20, 76, 116], rush: [5, 18, 66, 80, 126, 160], closing: []},
    flash: {midday: [50], rush: [44, 140]},
    theirs: {morning: [70, 140], midday: [40, 52, 110], rush: [30, 60, 72, 118, 156, 196], closing: [6]},
    notes: [
      ['morning', 1, 'brightly', 'Pell-Pell has called in happy! That is not a kind of sick. I checked.'],
      ['morning', 60, 'desk', 'Anything cold comes straight to us. Three of us are patient. The slush is not.'],
      ['midday', 30, 'pim', 'My knees want a word with me. Cover the cars a minute?', 'cover'],
      ['rush', 90, 'ottaline', 'Shelf empty? Stock control usually is not. Count the bins.'],
      ['rush', 104, 'gutter', 'One too many for one lamp. Yours?', 'order'],
    ],
  },
  {
    id: 'wednesday',
    name: 'Wednesday',
    line: 'You are the runner',
    crew: ['brightly', 'gutter', 'pell', 'ottaline', 'desk'],
    runners: [],
    running: true,
    slack: 1.8,
    levels: {morning: '0', midday: '0', rush: '01', closing: '0'},
    lines: [1, 2],
    cold: 0,
    offers: {},
    flash: {midday: [40], rush: [24]},
    theirs: {
      morning: [2, 6, 26, 52, 60, 88, 112, 120, 146, 170, 180],
      midday: [2, 8, 58, 64, 72, 96, 104, 128],
      rush: [2, 8, 14, 20, 56, 62, 68, 76, 100, 106, 112, 136, 142, 148, 172, 178],
      closing: [],
    },
    notes: [
      ['morning', 1, 'brightly', 'Pim is off today, so the bags are all yours! The scooter is on the crew side. Exciting!'],
      ['morning', 50, 'desk', 'Two bags at a time. Read the codes. One of us once gave a drum kit to a librarian.'],
      ['rush', 84, 'gutter', 'Stuck behind a parade. It has a second half. Pick one for me?', 'order'],
    ],
  },
  {
    id: 'thursday',
    name: 'Thursday',
    line: 'Short-staffed',
    crew: ['brightly', 'pim', 'desk'],
    runners: ['pim'],
    leaves: {id: 'pim', phase: 'rush', at: 130},
    slack: 1.12,
    levels: {morning: '01', midday: '012', rush: '012', closing: '01'},
    lines: [1, 3],
    cold: 0.18,
    offers: {morning: [2, 30, 62, 110, 122, 168], midday: [6, 18, 60, 100], rush: [4, 14, 50, 84, 96, 158], closing: []},
    flash: {morning: [140], midday: [40], rush: [30, 116]},
    theirs: {morning: [80], midday: [70], rush: [40, 146, 196], closing: []},
    notes: [
      ['morning', 1, 'brightly', 'Just a few of us today. Think of it as an intimate team!'],
      ['midday', 12, 'desk', 'You cannot save them all. We voted. Save the ones who are here.'],
      ['rush', 126, 'pim', 'My ride is here. I am so sorry. I left you my chalk. Bye.'],
      ['closing', 2, 'brightly', 'I have seen worse days! Not many. I keep a list.'],
    ],
  },
  {
    id: 'friday',
    name: 'Friday',
    line: 'Everything, then the spree',
    crew: ['brightly', 'gutter', 'pim', 'pell', 'ottaline', 'desk'],
    runners: ['pim', 'pell'],
    slack: 1.2,
    levels: {morning: '012', midday: '012', rush: '012G', closing: '01'},
    lines: [2, 4],
    cold: 0.2,
    offers: {morning: [2, 26, 58, 96, 108, 160], midday: [5, 16, 56, 90], rush: [3, 12, 40, 72, 84, 126], closing: []},
    flash: {morning: [70], midday: [34, 104], rush: [26, 64, 146]},
    theirs: {morning: [30, 38, 110, 150], midday: [10, 20, 74, 82], rush: [6, 14, 22, 58, 66, 98, 106, 140, 148, 182], closing: [3, 8]},
    notes: [
      ['morning', 1, 'brightly', 'The spree is tonight! Work is first. I made a chart.'],
      ['midday', 60, 'pell', 'A doughnut for a minute off the cars?', 'cover'],
      ['rush', 1, 'gutter', 'Here it comes. Nice knowing you. It goes in the jar.'],
      ['rush', 96, 'gutter', 'Help. One of mine. Please. The lamp is flickering.', 'order'],
      ['closing', 2, 'desk', 'Leave the cart where you can find it. You will want it later.'],
    ],
  },
]

/** When the crew say something of their own, from crew-life/lines-messages.mjs: [phase, second, moment]. */
export const CHATTER = [
  ['morning', 26, 'morning'],
  ['morning', 78, 'nudge'],
  ['midday', 72, 'favor'],
  ['break', 3, 'lunch'],
  ['rush', 48, 'nudge'],
  ['closing', 14, 'closing'],
  ['closing', 36, 'favor'],
]

/** What a finished day brings, by weekday: keys open doors, tools are yours from the next day on. ways/ draws them. */
export const EARNED = [
  {kind: 'key', id: 'crew', name: 'Crew key', text: 'Opens the crew doors in the lands'},
  {kind: 'tool', id: 'scooter', name: 'Hover scooter', text: 'Docks on the crew side'},
  {kind: 'tool', id: 'tube', name: 'Parcel tube', text: 'Sends small things ahead to the bench'},
  {kind: 'key', id: 'under', name: 'Underway key', text: 'Opens the way under the park'},
  {kind: 'tool', id: 'spree', name: 'The spree', text: 'The gates shut, the park is yours'},
]
