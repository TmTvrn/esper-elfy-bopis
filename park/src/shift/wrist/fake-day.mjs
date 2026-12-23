// A day that never happens: what day.view() could say, for the lab and for judging pictures. Same shape as day/view.mjs.
const line = (key, name, land, landName, level, shelf, o = {}) => ({
  key,
  name,
  land,
  landName,
  level,
  shelf,
  qty: 1,
  got: 0,
  size: 'S',
  temp: 'ambient',
  believed: 6,
  now: false,
  state: 'open',
  ...o,
})
const order = (no, guest, tote, promised, left, lines, o = {}) => ({
  no,
  guest,
  code: 'KLO',
  state: 'carted',
  tote,
  flash: false,
  promised,
  left,
  melt: null,
  pay: 4,
  lines,
  car: null,
  near: null,
  ...o,
})
/** mood: 'calm' for a quiet morning, 'rush' for the worst quarter of an hour. */
export function fakeView(mood = 'calm') {
  const orders = [
      order(12, 'Oolo', 0, '10:15', 134, [
        line('stock/pebble', 'Pebble Rattle', 'pipe', 'Pipe Row', '0', 'B 3', {qty: 2, got: 1, now: true, believed: 4}),
        line('stock/comet', 'Comet Kite', 'orchard', 'Orchard Trail', '2', 'C 1', {size: 'M'}),
        line('stock/gloop', 'Gloop Lamp', 'midway', 'The Midway', '1', 'A 5', {got: 1, state: 'got'}),
      ]),
      order(
        14,
        'Miri & Pock',
        1,
        '10:40',
        290,
        [
          line('stock/frost', 'Frost Pops', 'market', 'Canopy Market', '1', 'D 2', {temp: 'frozen', got: 1, state: 'got'}),
          line('stock/tower', 'Tilting Tower', 'dig', 'The Diggings', '0', 'A 2', {size: 'L', believed: 1}),
        ],
        {melt: 0.15},
      ),
    ],
    offers = [
      order(
        17,
        'Tavvo',
        -1,
        '11:05',
        420,
        [
          line('stock/wheel', 'Wind-up Wheel', 'clock', 'Clockwork Garden', '1', 'B 1'),
          line('stock/ink', 'Ink Dragonlet', 'paper', 'Paper Lane', '2', 'A 4', {size: 'M'}),
        ],
        {state: 'offered', pay: 5},
      ),
      order(18, 'Sib', -1, '10:02', 178, [line('stock/star', 'Star Lantern', 'star', 'Star Post', '0', 'A 1')], {
        state: 'offered',
        flash: true,
        pay: 8,
      }),
    ],
    v = {
      clock: '9:40',
      phase: {id: 'morning', name: 'Morning', at: 0.45},
      sun: 0.27,
      week: {day: 1, name: 'Monday', relaxed: false},
      orders,
      offers,
      cart: {
        held: true,
        l: '0',
        x: 0,
        z: 0,
        place: 'Pipe Row',
        fill: 0.4,
        weight: 0.3,
        damage: {front: 0.1, left: 0, right: 0.5, wheel: 0.3},
      },
      ping: {ready: 1, until: 0, line: null},
      drive: {vehicle: 'cart', speed: 4, top: 9, charge: 0, boost: 0, line: false, drift: 0},
      smile: 78,
      writeUps: 0,
      sorries: 3,
      crew: [
        {id: 'ferro', name: 'Ferro', role: 'Runner', here: true, doing: 'Out at bay C'},
        {id: 'ona', name: 'Ona', role: 'Packing', here: true, doing: 'At the bench'},
        {id: 'bix', name: 'Bix', role: 'Stock control', here: true, doing: 'Looking for a lid'},
        {id: 'prell', name: 'Prell', role: 'Manager', here: true, doing: 'Watching you'},
        {id: 'dov', name: 'Dov', role: 'Runner', here: false, doing: 'Called in sick'},
      ],
      messages: [
        {
          from: 'Prell, manager',
          text: 'I timed the fountain. It is slower than last week. Think about that.',
          t: 40,
          reply: [{id: 'yes', label: 'Yes, Prell'}, {id: 'no', label: 'The fountain?'}],
        },
        {from: 'Ona, packing', text: 'Bench is clear. Bring me something square for once.', t: 20},
      ],
      spree: 12,
      prompt: {verb: 'Take', text: 'Pebble Rattle'},
    }
  if (mood !== 'rush') return v
  Object.assign(orders[0], {left: 38, lines: orders[0].lines.map(l => ({...l, got: l.qty, state: 'got'})), near: 14})
  Object.assign(orders[1], {left: 88, melt: 0.8})
  orders[1].lines[1].now = true
  orders.push(
    order(15, 'Quill', 2, '15:20', 21, [line('stock/moon', 'Moon Puzzle', 'cloud', 'Cloud Garden', '2', 'B 6', {now: true})], {
      flash: true,
      pay: 9,
    }),
    order(16, 'Bao Bao', 3, '15:32', 160, [
      line('stock/orbit', 'Orbit Ball', 'yard', 'The Switchyard', '0', 'C 4', {got: 1, state: 'got'}),
      line('stock/tide', 'Tide Boat', 'tide', 'Tide Court', '0', 'A 2'),
    ]),
    order(9, 'Hesper', -1, '15:05', -12, [], {state: 'staged', car: {bay: 'C', since: 96, left: 54, who: 'you', mood: 2}}),
    order(10, 'Little Onk', -1, '15:10', 40, [], {state: 'staged', car: {bay: 'A', since: 20, left: 130, who: 'runner', mood: 0}}),
    order(11, 'Vell', -1, '15:15', 70, [], {state: 'packed', near: 22}),
  )
  return Object.assign(v, {
    clock: '15:12',
    phase: {id: 'rush', name: 'Rush', at: 0.5},
    sun: 0.73,
    smile: 41,
    drive: {...v.drive, speed: 9, charge: 0.72, line: true, drift: 0.4},
    ping: {ready: 0.35, until: 0, line: null},
  })
}
