// Small things only crew would understand: boards to read, a chalk map of the quick ways, and an arrow that lies.
import {wallSpot, stand} from './spots.mjs'

export const BOARDS = [
  {id: 'map', l: '0', near: [-52, 26.5], title: 'QUICK WAYS', words: 'Somebody has chalked the quick ways. The X marks are doors.'},
  {
    id: 'tide',
    l: '0',
    near: [-43.5, 20],
    title: 'TIDE DOOR STICKS\nhit it like\nyou mean it',
    words: 'Tide door sticks. Hit it like you mean it.',
  },
  {
    id: 'dig',
    l: '0',
    near: [-44, 51.5],
    title: 'WHOEVER PAINTED\nTHE ARROW:\nvery funny',
    words: 'Whoever painted the arrow: very funny. I was in there for ten minutes.',
  },
  {
    id: 'under',
    l: 'B',
    near: [-45, 31],
    title: 'NO GUESTS\nNO WINDOWS\nNO EXCUSES',
    words: 'Down here the only thing to hit is your own record.',
  },
  {
    id: 'lift',
    l: '0',
    near: [-33, 17],
    title: 'HOLD THE LIFT\nwe remember\nwho does not',
    words: 'Hold the lift. We remember who does not.',
  },
]
/** A painted arrow on the crew floor that promises a shortcut into a corner. */
export const ARROW = {l: '0', near: [-61, 24.5]}

export function openDiscoveries(day, lines) {
  const {world} = day,
    boards = [],
    undo = []
  for (const b of BOARDS) {
    const at = wallSpot(world, b.l, b.near, lines, {room: 0.45})
    if (!at) continue
    boards.push({...b, ...at})
    undo.push(stand(world, at.l, at.x, at.z, 0.2))
    day.spots.push({l: at.l, x: at.front[0], z: at.front[1], r: 1.1, verb: 'Read', text: 'the board', use: () => day.say(b.words, 'info')})
  }
  // the arrow points at whatever is closest: yaw faces the open floor, so turn about
  const tip = wallSpot(world, ARROW.l, ARROW.near, lines, {room: 0.45}),
    arrow = tip && {l: tip.l, x: tip.front[0], z: tip.front[1], yaw: tip.yaw + Math.PI}
  return {boards, arrow, close: () => undo.forEach(f => f())}
}
