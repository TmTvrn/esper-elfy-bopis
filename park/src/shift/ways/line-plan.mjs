// Where the lines go: a few points each, in park meters. The floor between them is found when a day starts, so a line
// bends round whatever really stands there. Brass runs through the lands, painted lanes through the crew side.
const ring = (cx, cz, rx, rz, n = 12) =>
  Array.from({length: n}, (_, i) => [cx + rx * Math.sin((i / n) * 2 * Math.PI), cz + rz * Math.cos((i / n) * 2 * Math.PI)])

export const LINES = [
  // ---- the crew side, Station level
  {id: 'bays', name: 'Bay run', l: '0', kind: 'lane', via: [[-73.3, 2.5], [-73.3, 14], [-73.3, 27.5]]},
  {
    id: 'home',
    name: 'Home run',
    l: '0',
    kind: 'lane',
    via: [[-73.3, 22], [-72.5, 12], [-68, 10.5], [-62.5, 13.6], [-56.8, 16], [-55.8, 23], [-55, 27.5], [-49, 29]],
  },
  {
    id: 'stock',
    name: 'Stock lane',
    l: '0',
    kind: 'lane',
    via: [[-49, 29], [-43, 31], [-43, 39], [-46, 45], [-46, 55], [-40, 55], [-33, 55]],
  },
  {id: 'clock', name: 'Clock loop', l: '0', kind: 'lane', via: [[-49, 29], [-55, 28.3], [-59, 33], [-58, 39.5], [-52, 41], [-46.5, 43]]},
  // ---- the lands, Station level
  {id: 'spring', name: 'Spring ring', l: '0', kind: 'brass', closed: true, via: ring(0, 28, 16.6, 16.6, 14)},
  {
    id: 'tide',
    name: 'Tide Way',
    l: '0',
    kind: 'brass',
    via: [[-37, 10], [-27, 12], [-17, 11], [-6, 9], [7, 10], [12, 16], [20, 17.5], [26, 11], [34, 14]],
  },
  {
    id: 'pipe',
    name: 'Pipe Row',
    l: '0',
    kind: 'brass',
    via: [[-27, 12], [-23.5, 18], [-23, 27], [-24, 37], [-20, 44], [-10, 46], [-4, 45]],
  },
  {id: 'dig', name: 'Diggings', l: '0', kind: 'brass', via: [[-33, 55], [-21, 54], [-9, 54], [-2, 51], [0, 46], [8.4, 45.5]]},
  {
    id: 'east',
    name: 'East Gate',
    l: '0',
    kind: 'brass',
    via: [[34, 14], [38.5, 20], [38, 31], [35, 36], [30, 38], [23, 43.5], [14, 45], [8.4, 45.5]],
  },
  {
    id: 'north',
    name: 'Yard road',
    l: '0',
    kind: 'brass',
    via: [[8.4, 45.5], [13, 46.5], [15, 52], [20, 55], [28, 56], [30, 62], [33, 66], [37, 70]],
  },
  // ---- the Loop
  {id: 'market', name: 'Market door', l: '1', kind: 'brass', via: [[-38, 18], [-30, 20], [-23, 17], [-18, 19], [-14.5, 20]]},
  {id: 'clockdoor', name: 'Clock door', l: '1', kind: 'brass', via: [[-38, 54], [-28, 54], [-16, 53], [-8, 48], [-1, 44.4]]},
  {id: 'collect', name: 'Collect spur', l: '1', kind: 'brass', via: [[1, 44.4], [0, 52], [-3, 59], [-8, 60], [-12, 66]]},
  {
    id: 'midway',
    name: 'Midway run',
    l: '1',
    kind: 'brass',
    via: [[15, 22], [22, 16], [29, 15], [27.5, 25], [28, 37], [24, 44], [16, 45], [11, 40]],
  },
  // ---- the Attic
  {id: 'clouddoor', name: 'Cloud door', l: '2', kind: 'brass', via: [[-38, 13], [-30, 14], [-22, 17], [-16, 23]]},
  {id: 'orchard', name: 'Orchard run', l: '2', kind: 'brass', via: [[15, 22], [21, 18], [26, 18], [30, 13]]},
  // ---- the Underway: a fast ring with no guests
  {
    id: 'undersouth',
    name: 'Under south',
    l: 'B',
    kind: 'lane',
    via: [[-44, 27], [-42, 17], [-33, 14.5], [-12, 14.5], [10, 14.5], [28, 14.5], [36, 17], [36, 30], [36, 41]],
  },
  {id: 'plaza', name: 'Plaza', l: 'B', kind: 'lane', via: [[-44, 27], [-52, 29.5], [-62, 27], [-66, 22], [-56, 21], [-48, 22], [-42, 17]]},
]
