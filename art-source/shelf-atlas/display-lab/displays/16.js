// Display 16: Science and hobby working display. A demo workbench hutch with one chemistry set open on the bench,
// labelled bottles and test tubes, stock under the bench, kits on the shelves above, a tall cabinet set on the floor
// to the left and a stacked floor display of Ecolab boxes to the right.
export const title = 'Science and hobby working display'
export const note = 'demo bench: open set on a counter, bottles and tubes, shelves of kits, floor cabinet and stack'

const D = '07-construction/'
const IMG = {
  ecoFront: [D + '08-01.webp', [62, 72, 643, 476]],        // Ecolab box front (handle and black backdrop cut off)
  ecoBook: [D + '08-05.webp', [55, 58, 282, 200]],          // Ecolab project book
  ecoPackets: [                                             // Ecolab test packets
    [D + '08-05.webp', [401, 57, 92, 151]], [D + '08-05.webp', [513, 57, 92, 149]], [D + '08-05.webp', [626, 57, 92, 151]],
    [D + '08-05.webp', [456, 225, 90, 151]], [D + '08-05.webp', [564, 225, 91, 151]]],
  ecoTubes: [[D + '08-05.webp', [64, 340, 34, 142]], [D + '08-05.webp', [116, 340, 34, 142]], [D + '08-05.webp', [170, 340, 32, 142]],
    [D + '08-05.webp', [228, 340, 32, 142]], [D + '08-05.webp', [285, 340, 32, 142]]],
  tinLid: [D + '10-09.webp', [418, 222, 370, 285]],         // closed blue Gilbert tin, lid face
  tinTray: [D + '10-01.webp', [274, 124, 422, 432]],        // open Gilbert tin: bottles and tube tray half
  tinLidIn: [D + '10-01.webp', [700, 126, 450, 428]],       // open Gilbert tin: booklet half, propped upright
  gilbertPkts: [[D + '10-01.webp', [732, 386, 148, 108]], [D + '10-01.webp', [840, 382, 156, 92]]],
  gilbertBook: [D + '10-03.webp', [45, 100, 805, 990]],     // Gilbert Chemistry Outfit manual
  bottles: [[D + '10-02.webp', [212, 418, 168, 285]], [D + '10-02.webp', [405, 395, 180, 268]], [D + '10-02.webp', [566, 366, 184, 262]],
    [D + '10-02.webp', [716, 346, 184, 254]], [D + '10-02.webp', [868, 322, 180, 240]], [D + '10-02.webp', [6, 468, 166, 258]]],
  litmus: [[D + '33-05.webp', [640, 108, 156, 488]], [D + '33-05.webp', [880, 106, 210, 486]]],
  racks: [[D + '33-13.webp', [92, 42, 611, 1112]], [D + '33-15.webp', [103, 45, 603, 1116]], [D + '33-11.webp', [97, 41, 604, 1117]]],
  cabinet: [D + '34-01.webp', [300, 206, 306, 528]],        // Gilbert wooden cabinet, labelled door
  chemcraft: [D + '37-01.webp', [10, 8, 280, 196]],         // Chemcraft No. 1 lid
  chemBook: [D + '37-05.webp', [8, 6, 180, 288]],           // Chemcraft booklet
  lotts: [D + '07-01.webp', [243, 42, 365, 208]],           // Lott's Chemistry No. 2 lid (upper part, clear of the props)
  juneero: [D + '21-01.webp', [486, 104, 256, 150]],        // Juneero tin, front panel
}
const C = { wood: '#a9875f', woodDark: '#7d6247', frame: '#8b7a66', panel: '#d2c6b0', metal: '#77716a', lip: '#5f564c', plinth: '#9b8f7f' }

export function build(api) {
  // long rails are laid as two halves so no single part is wider than the bay check allows
  const long = (o) => { for (const sgn of [-1, 1]) api.box({ ...o, x: o.x + sgn * o.w / 4, w: o.w / 2 }) }
  const P = (ref, o) => api.pack({ img: ref[0], crop: ref[1], ...o })
  const K = (ref, o) => api.card({ img: ref[0], crop: ref[1], ...o })
  const ticket = (text, x, y, z, w = 0.22) => api.label({ text, x, y, z, w, h: 0.035, bg: '#f6f1e4', fg: '#2a2622' })

  // ---------- Hutch: bench with open stock shelves below and a riser of shelves above ----------
  const X0 = -1.7, X1 = 1.7, ZB = -0.62, ZF = 0.12, TOP = 0.92
  const ups = [-1.7, -0.567, 0.567, 1.7]
  api.shadow({ x: 0, z: -0.22, w: 3.7, d: 1.05, strength: 0.6 })
  api.box({ x: 0, y: 0, z: ZB - 0.01, w: 3.44, h: 2.3, d: 0.02, color: C.panel })               // back panel
  long({ x: 0, y: 0, z: ZF - 0.03, w: 3.4, h: 0.1, d: 0.02, color: C.woodDark })             // kick plate
  for (const x of ups) {
    api.box({ x, y: 0, z: (ZB + ZF) / 2 - 0.02, w: 0.04, h: TOP - 0.05, d: ZF - ZB - 0.04, color: C.frame })   // bench legs / dividers
    api.box({ x, y: TOP, z: ZB + 0.17, w: 0.04, h: 1.0, d: 0.32, color: C.frame })                           // riser uprights
  }
  long({ x: 0, y: TOP - 0.05, z: (ZB + ZF) / 2 + 0.02, w: 3.5, h: 0.05, d: ZF - ZB + 0.06, color: C.wood })   // bench top
  long({ x: 0, y: TOP - 0.12, z: ZF + 0.035, w: 3.5, h: 0.07, d: 0.02, color: C.woodDark })                 // bench apron
  // under-bench shelves
  for (const y of [0.1, 0.48]) {
    long({ x: 0, y, z: (ZB + ZF) / 2 - 0.03, w: 3.4, h: 0.025, d: ZF - ZB - 0.06, color: C.wood })
    long({ x: 0, y: y + 0.025, z: ZF - 0.04, w: 3.4, h: 0.035, d: 0.012, color: C.lip })
  }
  // riser shelves above the bench: side bays at 1.22 and 1.56, centre bay only at 1.56 (open set stands below)
  const riser = (x, y, w) => {
    api.box({ x, y, z: ZB + 0.16, w, h: 0.022, d: 0.32, color: C.wood })
    api.box({ x, y: y + 0.022, z: ZB + 0.315, w, h: 0.035, d: 0.012, color: C.lip })
  }
  riser(-1.1335, 1.22, 1.093); riser(1.1335, 1.22, 1.093); riser(0, 1.56, 3.4)
  api.box({ x: 0, y: 1.98, z: ZB + 0.16, w: 3.44, h: 0.03, d: 0.34, color: C.woodDark })          // riser cap
  api.box({ x: 0, y: 2.01, z: ZB + 0.31, w: 3.44, h: 0.24, d: 0.03, color: C.woodDark })          // header board
  api.label({ text: 'CHEMISTRY SETS  .  LAB KITS  .  DEMO BENCH', x: 0, y: 2.04, z: ZB + 0.33, w: 3.0, h: 0.17, bg: '#2f4a3a', fg: '#f2ead2', bold: true })

  // ---------- Under-bench stock (fronts face out, two deep) ----------
  const bays = [-1.1335, 0, 1.1335]
  const row = (ref, cx, y, n, w, d, side, deep = 2, gap = 0.02) => {
    const span = n * w + (n - 1) * gap
    for (let k = 0; k < deep; k++) for (let i = 0; i < n; i++)
      P(ref, { x: cx - span / 2 + w / 2 + i * (w + gap), y, z: ZF - 0.07 - d / 2 - k * (d + 0.01), w, d, side })
    api.shadow({ x: cx, y: y + 0.001, z: ZF - 0.07 - deep * (d + 0.01) / 2, w: span + 0.04, d: deep * (d + 0.01), strength: 0.45 })
  }
  const BASE = 0.125, MID = 0.505
  row(IMG.ecoFront, bays[0], BASE, 3, 0.33, 0.12, '#3f8a45')               // Ecolab 33 x 24 x 12 cm
  row(IMG.tinLid, bays[0], MID, 3, 0.3, 0.07, '#1d2a55')                    // Gilbert tin upright, lid out
  row(IMG.chemcraft, bays[1], BASE, 3, 0.32, 0.09, '#b0884e')              // Chemcraft lids
  row(IMG.lotts, bays[1], MID, 3, 0.33, 0.1, '#6d8a4c')                    // Lott's No. 2
  // Juneero tins stacked two high
  for (const lv of [0, 1]) row(IMG.juneero, bays[2], BASE + lv * 0.155, 4, 0.24, 0.13, '#2e5a66', 1)
  row(IMG.ecoFront, bays[2], MID, 3, 0.33, 0.12, '#3f8a45')
  ticket("ECOLAB  Spear's  $24.99", bays[0], BASE + 0.025, ZF - 0.027)
  ticket('GILBERT NO.2 TIN  $18.50', bays[0], MID + 0.025, ZF - 0.027)
  ticket('CHEMCRAFT NO.1  $12.00', bays[1], BASE + 0.025, ZF - 0.027)
  ticket("LOTT'S CHEMISTRY 2  $16.00", bays[1], MID + 0.025, ZF - 0.027, 0.26)
  ticket('JUNEERO NO.1  $9.95', bays[2], BASE + 0.025, ZF - 0.027)
  ticket("ECOLAB  Spear's  $24.99", bays[2], MID + 0.025, ZF - 0.027)

  // ---------- Bench, side bays: labelled bottles in rows (small boxes) ----------
  for (const cx of [bays[0], bays[2]]) {
    const n = 9, w = 0.075, gap = 0.035, span = n * w + (n - 1) * gap
    for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) {
      const b = IMG.bottles[(i + r * 2 + (cx > 0 ? 3 : 0)) % IMG.bottles.length]
      P(b, { x: cx - span / 2 + w / 2 + i * (w + gap), y: TOP, z: ZF - 0.1 - r * 0.14, w, d: 0.065, side: '#8a4e16' })
    }
    api.shadow({ x: cx, y: TOP + 0.001, z: ZF - 0.24, w: span + 0.05, d: 0.42, strength: 0.4 })
    // riser shelf 1.22: ChemLab 4 storage racks standing
    for (let i = 0; i < 5; i++) P(IMG.racks[(i + (cx > 0 ? 1 : 0)) % 3], { x: cx - 0.44 + i * 0.22, y: 1.242, z: ZB + 0.16, w: 0.17, d: 0.07, side: '#e6da98' })
    api.shadow({ x: cx, y: 1.243, z: ZB + 0.16, w: 1.05, d: 0.12, strength: 0.35 })
    ticket('CHEMLAB 4 RACKS  $3.50 ea', cx, 1.242, ZB + 0.323, 0.26)
  }
  ticket('GILBERT CHEMICALS  $0.79 ea', bays[0], TOP - 0.11, ZF + 0.047, 0.28)
  ticket('GILBERT CHEMICALS  $0.79 ea', bays[2], TOP - 0.11, ZF + 0.047, 0.28)

  // ---------- Riser shelf 1.56: manuals and books face out across all three bays ----------
  const books = [[IMG.gilbertBook, 0.2, '#d9b937'], [IMG.chemBook, 0.16, '#d0607a'], [IMG.ecoBook, 0.3, '#f0ece2']]
  let bx = -1.62
  for (let i = 0; bx < 1.55; i++) {
    const [ref, w, side] = books[i % 3]
    if (bx + w > 1.66) break
    P(ref, { x: bx + w / 2, y: 1.582, z: ZB + 0.12, w, d: 0.025, rx: -8, side })
    P(ref, { x: bx + w / 2, y: 1.582, z: ZB + 0.22, w, d: 0.025, rx: -8, side })
    bx += w + 0.045
  }
  api.shadow({ x: 0, y: 1.583, z: ZB + 0.17, w: 3.3, d: 0.2, strength: 0.35 })
  ticket('MANUALS AND PROJECT BOOKS  from $2.25', 0, 1.582, ZB + 0.323, 0.42)

  // ---------- Centre: the open demo set ----------
  // Gilbert tin open: tray half lies flat, the other half is propped upright behind it
  const ox = -0.14, tw = 0.56
  api.box({ x: ox, y: TOP, z: ZB + 0.36, w: tw + 0.03, h: 0.012, d: tw * 1.02 + 0.03, color: '#1d2a55' })
  P(IMG.tinTray, { x: ox, y: TOP + 0.012, z: ZB + 0.36, w: tw, face: 'top', hh: 0.045, side: '#1d2a55' })
  P(IMG.tinLidIn, { x: ox, y: TOP + 0.03, z: ZB + 0.06, w: tw, d: 0.025, rx: -6, side: '#1d2a55' })
  api.box({ x: ox, y: TOP, z: ZB + 0.06, w: tw + 0.03, h: 0.03, d: 0.05, color: '#22305e' })     // hinge edge
  api.shadow({ x: ox, y: TOP + 0.001, z: ZB + 0.33, w: tw + 0.12, d: 0.7, strength: 0.55 })
  // wooden tube tray in front: litmus vials, Ecolab tubes
  const tz = ZF - 0.035
  api.box({ x: ox, y: TOP, z: tz, w: 0.5, h: 0.03, d: 0.1, color: C.woodDark })
  api.box({ x: ox, y: TOP + 0.08, z: tz - 0.03, w: 0.5, h: 0.012, d: 0.025, color: '#e0c64a' })  // yellow tube holder bar
  for (let i = 0; i < 11; i++) {
    const lit = i % 3 === 0
    const ref = lit ? IMG.litmus[(i / 3) % 2] : IMG.ecoTubes[i % 5]
    P(ref, { x: ox - 0.22 + i * 0.044, y: TOP + 0.03, z: tz, w: lit ? 0.032 : 0.024, d: lit ? 0.032 : 0.024, side: lit ? '#e6eef0' : '#dfe4e6' })
  }
  // Ecolab packets and Gilbert test paper envelopes, standing at the right of the open set
  IMG.ecoPackets.forEach((ref, i) => P(ref, { x: 0.24 + i * 0.065, y: TOP, z: ZB + 0.38 - (i % 2) * 0.05, w: 0.085, d: 0.012, rx: -6, side: '#e8e0cc' }))
  IMG.gilbertPkts.forEach((ref, i) => P(ref, { x: 0.27 + i * 0.13, y: TOP, z: ZF - 0.08, w: 0.11, d: 0.006, rx: -20, side: '#d24a36' }))
  // labelled bottles behind the tray, and a Chemcraft box with a lid card leaning on the back panel
  for (let i = 0; i < 4; i++) P(IMG.bottles[i], { x: 0.2 + i * 0.085, y: TOP, z: ZB + 0.13, w: 0.07, d: 0.06, side: '#8a4e16' })
  // Chemcraft lid poster on the back panel at eye level, on a small ledge
  api.box({ x: 0.33, y: 1.17, z: ZB + 0.025, w: 0.4, h: 0.015, d: 0.05, color: C.woodDark })
  K(IMG.chemcraft, { x: 0.33, y: 1.185, z: ZB + 0.03, w: 0.38, rx: -6 })
  // die-cut 'lab demo' card of the Ecolab box on a stem, standing on the bench
  api.box({ x: 0.52, y: TOP, z: -0.08, w: 0.1, h: 0.012, d: 0.08, color: C.metal })
  api.box({ x: 0.52, y: TOP + 0.012, z: -0.08, w: 0.012, h: 0.3, d: 0.012, color: C.metal })
  K(IMG.ecoFront, { x: 0.52, y: TOP + 0.3, z: -0.07, w: 0.26, bill: 18 })
  api.label({ text: 'TRY IT  .  DEMO SET  .  ASK A HELPER', x: -0.14, y: TOP - 0.11, z: ZF + 0.047, w: 0.5, h: 0.04, bg: '#2f4a3a', fg: '#f2ead2', bold: true })
  ticket('GILBERT NO.2 OPEN  see tins below', 0.42, TOP - 0.11, ZF + 0.047, 0.34)

  // ---------- Left: tall Gilbert cabinet set standing on a plinth ----------
  const cx = -2.42, cz = -0.25
  api.shadow({ x: cx, z: cz, w: 0.8, d: 0.62, strength: 0.6 })
  api.box({ x: cx, y: 0, z: cz, w: 0.66, h: 0.22, d: 0.5, color: C.plinth })
  api.box({ x: cx, y: 0.22, z: cz, w: 0.68, h: 0.02, d: 0.52, color: C.woodDark })
  P(IMG.cabinet, { x: cx, y: 0.24, z: cz, w: 0.52, d: 0.3, side: '#7a5a3e' })                     // 0.52 x 0.9 m
  api.box({ x: cx, y: 0.24 + 0.52 * (528 / 306), z: cz, w: 0.18, h: 0.04, d: 0.03, color: C.metal })  // carry handle
  api.shadow({ x: cx, y: 0.241, z: cz, w: 0.58, d: 0.36, strength: 0.5 })
  for (let i = 0; i < 3; i++) P(IMG.tinLid, { x: cx - 0.2 + i * 0.2, y: 0.24, z: cz + 0.21, w: 0.18, d: 0.05, rx: -8, side: '#1d2a55' })
  api.label({ text: 'GILBERT CHEMISTRY CABINET  $34.00', x: cx, y: 0.1, z: cz + 0.255, w: 0.56, h: 0.045 })

  // ---------- Right: floor stack of Ecolab boxes on a low plinth, booklet card on top ----------
  const sx = 2.38, sz = -0.15
  api.shadow({ x: sx, z: sz, w: 0.95, d: 0.7, strength: 0.6 })
  api.box({ x: sx, y: 0, z: sz, w: 0.86, h: 0.14, d: 0.6, color: C.plinth })
  const ew = 0.4, eh = ew * (476 / 643)
  for (let lv = 0; lv < 3; lv++) for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++)
    P(IMG.ecoFront, { x: sx - 0.205 + i * 0.41, y: 0.14 + lv * eh, z: sz + 0.14 - k * 0.15, w: ew, d: 0.13, side: '#3f8a45' })
  api.shadow({ x: sx, y: 0.14 + 3 * eh + 0.001, z: sz + 0.07, w: 0.82, d: 0.3, strength: 0.35 })
  K(IMG.chemBook, { x: sx, y: 0.14 + 3 * eh, z: sz + 0.07, w: 0.2, bill: 20 })
  api.label({ text: 'ECOLAB  5 environmental tests  $24.99', x: sx, y: 0.05, z: sz + 0.305, w: 0.8, h: 0.05 })

  // ---------- Hanging product card over the floor stack ----------
  api.box({ x: 2.38, y: 2.36, z: -0.1, w: 0.008, h: 0.64, d: 0.008, color: C.metal })
  K(IMG.lotts, { x: 2.38, y: 2.06, z: -0.1, w: 0.52, bill: 15 })

  // ---------- Overhead sign hung from the ceiling grid ----------
  for (const x of [-1.2, 1.2]) api.box({ x, y: 2.72, z: -0.1, w: 0.012, h: 0.28, d: 0.012, color: C.metal })
  api.box({ x: 0, y: 2.38, z: -0.1, w: 2.9, h: 0.36, d: 0.03, color: '#2f4a3a' })
  api.label({ text: 'SCIENCE AND HOBBY  .  TRY THE DEMO BENCH', x: 0, y: 2.42, z: -0.08, w: 2.7, h: 0.28, bg: '#2f4a3a', fg: '#f4ecd4', bold: true })
}
