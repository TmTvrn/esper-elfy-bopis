// What the crew boards say. Each prop has a blank panel; this file writes on it: live orders, aisle letters, temperatures.
import {ctx} from '../core/scene-context.mjs'
import {board} from '../style/signage.mjs'
import * as C from '../props/back-of-house.mjs'
import {facing, hangPrints} from '../merchandise/studio-prints.mjs'
const NAVY = '#16283b',
  CREAM = '#fff4da',
  ORANGE = '#ff9a52',
  GO = '#7dff9a',
  AMBER = '#ffc93f',
  CYAN = '#7ef3ff',
  MAG = '#ff5fa8'
const bar = (g, x, y, w, h, c) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, h / 3)
  g.fill()
}
const word = t => (g, W, H, L) => L(g, t, W / 2, H / 2, H * 0.46, W * 0.88, CREAM, NAVY, NAVY)
const list = (title, c, rows) => (g, W, H, L) => {
  bar(g, W * 0.04, H * 0.05, W * 0.92, H * 0.2, c)
  L(g, title, W / 2, H * 0.15, H * 0.11, W * 0.8, NAVY, c, c)
  rows.forEach(([a, b, k], i) => {
    const y = H * (0.37 + i * 0.165)
    L(g, a, W * 0.07, y, H * 0.095, W * 0.4, CREAM, NAVY, NAVY, 'left')
    L(g, b, W * 0.78, y, H * 0.08, W * 0.36, '#b9d4e2', NAVY, NAVY, 'right')
    bar(g, W * 0.84, y - H * 0.045, W * 0.1, H * 0.09, k)
  })
}
const ORDERS = [
  list('Pick', GO, [['4471', 'Loop', AMBER], ['4474', 'Station', GO], ['4475', 'Attic', GO], ['4478', 'Pantry', CYAN]]),
  list('Pack', AMBER, [['4466', '6 items', GO], ['4468', '2 items', GO], ['4469', 'chilled', CYAN], ['4470', 'gift wrap', MAG]]),
  list('Bay', CYAN, [['4452', 'Bay 3', GO], ['4458', 'Bay 5', GO], ['4461', 'Bay 9', AMBER], ['4463', 'on foot', GO]]),
]
const plan = (g, W, H, L) => {
  // tonight's shift: who does what, hour by hour
  L(g, 'Second shift', W * 0.05, H * 0.11, H * 0.09, W * 0.6, '#1b2a3c', '#e8f1f2', '#e8f1f2', 'left')
  for (let r = 0; r < 5; r++) {
    const y = H * (0.25 + r * 0.14)
    bar(g, W * 0.05, y, W * 0.05, W * 0.05, [ORANGE, '#4cb6b0', '#8b6fd6', '#86c95d', '#ff7583'][r])
    let x = 0.14
    for (let k = 0; k < 4; k++) {
      const w = 0.08 + 0.05 * ((r * 3 + k * 5) % 4)
      bar(g, W * x, y, W * w, H * 0.085, ['#4cb6b0', ORANGE, '#8b6fd6', '#c9dde0'][(r + k * 2) % 4])
      x += w + 0.015
    }
  }
}
// Which panel each prop has, and the words by its place in the plan.
const FILL = {
  rackend: (q, n) => [[C.RACKEND_PANEL, 'aisle' + q[2], word('ABCD'['-56.5 -52.8 -48.6 -44.9'.split(' ').indexOf(String(q[2]))] || 'E')]],
  orderboard: () => C.ORDERBOARD_PANELS.map((p, i) => [p, 'orders' + i, ORDERS[i]]),
  colddoor: () => [[C.COLDDOOR_PANEL, 'cold', word('Cold room  4')]],
  dockdoor: () => [[C.DOCK_PANEL, 'grin', word('Grin stage')]],
  quarantine: () => [[C.QUARANTINE_PANEL, 'aside', word('Set aside')]],
  returns: () => C.RETURNS_PANELS.map((p, i) => [p, 'ret' + i, word(['Restock', 'Mend', 'Give'][i])]),
  handoff: () => [[C.HANDOFF_PANEL, 'hand', word('Order ready')]],
  lockers_pick: () => [[C.LOCKERS_PANEL, 'lock', word('Collect here')]],
  chillhold: () => [[C.HOLD_PANEL, 'chill', word('Chilled')]],
  frozenhold: () => [[C.HOLD_PANEL, 'froz', word('Frozen')]],
  timeclock: () => [
    [C.TIMECLOCK_PANEL, 'clock', word('Clock in'), NAVY, 900],
    [
      {x: -0.06, y: 1.45, w: 0.3, h: 0.2, z: -0.062},
      'clockface',
      (g, W, H, L) => {
        L(g, 'Welcome', W / 2, H * 0.34, H * 0.24, W * 0.86, CREAM, '#0d2c3a', '#0d2c3a')
        bar(g, W * 0.06, H * 0.6, W * 0.88, H * 0.28, GO)
        L(g, 'Clock in', W / 2, H * 0.745, H * 0.2, W * 0.8, NAVY, GO, GO)
      },
      '#0d2c3a',
      900,
    ],
  ],
  whiteboard: () => [[C.WHITEBOARD_PANEL, 'shift', plan, '#e8f1f2']],
  vending: () => [[C.VENDING_PANEL, 'vend', word('Crew snacks')]],
}

// The crew machine: four drinks and snacks of Off Shift on each of its four shelves.
function snacks(q, y) {
  const c = Math.cos(q[4] || 0),
    s = Math.sin(q[4] || 0),
    list = []
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const x = -0.38 + i * 0.16,
        z = -0.332
      list.push({
        key: 'snack-' + ['krunkle', 'fizzwell', 'moonpuff', 'brinetwig'][(i + j) % 4],
        w: 0.13,
        h: 0.2,
        on: facing([q[2] + x * c - z * s, y + 0.68 + j * 0.3, q[3] + x * s + z * c], [s, -c]),
      })
    }
  hangPrints('props' + q[1], 'Off Shift', list, {plan: true, lit: true})
}

export function buildBoardLettering(top) {
  for (const q of ctx.P.props || []) {
    const f = FILL[q[0]]
    if (!f) continue
    if (q[0] === 'vending') snacks(q, top(q[1]) + (q[5] || 0))
    const s = Array.isArray(q[6]) ? q[6] : [q[6] ?? 1, q[6] ?? 1, q[6] ?? 1]
    for (const [p, key, draw, bg, px] of f(q))
      board({key, level: q[1], x: q[2], y: top(q[1]) + (q[5] || 0), z: q[3], ang: q[4] || 0, p, s, draw, bg: bg || NAVY, px: px || 200})
  }
}
