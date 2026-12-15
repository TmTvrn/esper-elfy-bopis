// Display 04: Japanese soft-vinyl bag and header stand.
// A freestanding two-sided-look stand: pegged slatwall of header bags and header cards,
// three stepped carton shelves below, a catalog pocket rack on the left, a 2x2 capsule-machine bank on the right.
import { POOLS } from '../lab/items.js'
export const title = 'Soft vinyl bag and header stand'
export const note = 'Japanese toy-shop stand: pegged header bags and cards over stepped carton shelves, catalog rack, capsule machines'

const P = '03-sofubi/'
// Crops (source pixels). See crops/04.json for why.
const C = {
  xx10: [P + '003.webp', [205, 68, 460, 228]],   // XX-10 carton front face (hand cut off at left)
  xx10b: [P + '004.webp', [210, 294, 325, 88]],  // XX-10 carton long side band
  zz5: [P + '006.webp', [180, 70, 375, 210]],    // ZZ-5 carton lid
  zz5b: [P + '006.webp', [168, 290, 382, 70]],   // ZZ-5 carton side band
  aqua: [P + '010.webp', [20, 70, 690, 336]],    // Aquaman header bag (header + bag body)
  cmd: [P + '019.webp', [0, 0, 180, 226]],       // Command Machine header card with blister window
  leaf: [P + '007.webp', [100, 0, 350, 250]],    // ZZ-5 campaign leaflet, open
  pam: [P + '018.webp', [0, 0, 180, 124]],       // Henshin Cyborg pamphlet
  news: [P + '020.webp', [2, 2, 176, 251]],      // Gashapon News dealer sheet
  sd: [P + '036.webp', [0, 0, 180, 248]],        // SD Club magazine
  panel: [P + '026.webp', [55, 20, 75, 170]],    // capsule machine blue star panel
  kit: [P + '026.webp', [73, 190, 48, 50]],      // small boxed kit shown on the machine
  bull: [P + '029.webp', [120, 72, 232, 210]],   // Bullmark logo (clean commercial title card)
}
const WOOD = '#b8925f', WOOD_D = '#8a6a44', DECK = '#5e544a', SLAT = '#e0d3bb', SLAT_G = '#b9ab92', METAL = '#a8a49c', CREAM = '#efe6d2'

export function build(api) {
  void POOLS
  const pk = (k, o) => api.pack({ img: C[k][0], crop: C[k][1], ...o })
  const cd = (k, o) => api.card({ img: C[k][0], crop: C[k][1], ...o })

  // ---------- main stand (x -1.2..1.2, z -0.5..0.3) ----------
  const W = 2.4
  api.shadow({ x: 0, z: -0.1, w: 2.6, d: 1.0, strength: 0.6 })
  api.box({ x: 0, y: 0, z: -0.1, w: W, h: 0.12, d: 0.8, color: DECK })              // base deck / kick
  api.box({ x: 0, y: 0.12, z: -0.1, w: W, h: 0.012, d: 0.8, color: WOOD_D })        // deck top
  // stepped risers: A (front), B, C (back)
  const steps = [
    { top: 0.30, z0: 0.05, z1: 0.30 },
    { top: 0.52, z0: -0.20, z1: 0.05 },
    { top: 0.74, z0: -0.45, z1: -0.20 },
  ]
  for (const s of steps) {
    const zc = (s.z0 + s.z1) / 2, d = s.z1 - s.z0
    api.box({ x: 0, y: 0.12, z: zc, w: W - 0.06, h: s.top - 0.12 - 0.02, d, color: WOOD_D })
    api.box({ x: 0, y: s.top - 0.02, z: zc, w: W - 0.06, h: 0.02, d, color: WOOD })      // shelf board
    api.box({ x: 0, y: s.top - 0.06, z: s.z1 + 0.008, w: W - 0.06, h: 0.07, d: 0.016, color: WOOD }) // lip
    api.shadow({ x: 0, y: s.top + 0.001, z: zc, w: W - 0.1, d: d - 0.02, strength: 0.35 })
  }
  // side returns: full depth below, shallower above
  for (const sx of [-1, 1]) {
    api.box({ x: sx * (W / 2 + 0.015), y: 0, z: -0.1, w: 0.03, h: 0.86, d: 0.82, color: WOOD })
    api.box({ x: sx * (W / 2 + 0.015), y: 0.86, z: -0.32, w: 0.03, h: 1.8, d: 0.38, color: WOOD })
  }
  // slatwall back
  api.box({ x: 0, y: 0.74, z: -0.48, w: W, h: 1.5, d: 0.03, color: SLAT })
  for (let y = 0.80; y < 2.22; y += 0.076) api.box({ x: 0, y, z: -0.462, w: W - 0.02, h: 0.008, d: 0.004, color: SLAT_G })
  // header board
  api.box({ x: 0, y: 2.24, z: -0.47, w: W + 0.06, h: 0.42, d: 0.05, color: WOOD_D })
  api.box({ x: 0, y: 2.27, z: -0.44, w: W - 0.04, h: 0.36, d: 0.01, color: CREAM })
  cd('bull', { x: -0.95, y: 2.275, z: -0.432, w: 0.38, h: 0.34 })
  api.label({ text: 'SOFT VINYL  ·  BAGGED TOYS', x: 0.12, y: 2.43, z: -0.43, w: 1.6, h: 0.16, bg: '#c2412f', fg: '#fff8e8', bold: true })
  api.label({ text: 'Header bags  ·  carded machines  ·  boxed accessories', x: 0.12, y: 2.30, z: -0.43, w: 1.6, h: 0.1, bg: CREAM, fg: '#3a2f25' })

  // ---------- pegged grid ----------
  const peg = (x, y, len = 0.16) => {
    api.box({ x, y, z: -0.465 + len / 2, w: 0.008, h: 0.008, d: len, color: METAL })
    api.label({ text: '¥300', x, y: y - 0.012, z: -0.463 + len + 0.002, w: 0.05, h: 0.03, bg: '#fff6d8', fg: '#b2251c', bold: true })
  }
  // left half: Aquaman header bags, 3 cols x 5 rows, 2 deep
  {
    const w = 0.3, h = w * api.aspect(C.aqua[0], C.aqua[1])
    for (let c = 0; c < 3; c++) for (let r = 0; r < 5; r++) {
      const x = -0.98 + c * 0.36, y = 0.9 + r * 0.2
      peg(x, y + h - 0.02)
      for (let k = 1; k >= 0; k--) cd('aqua', { x, y: y - k * 0.004, z: -0.44 + (1 - k) * 0.03 + 0.02, w })
    }
    api.label({ text: 'Motocicleta Aquaman  bag + header  ¥300', x: -0.62, y: 0.84, z: -0.458, w: 0.9, h: 0.045, bg: '#1f3f7a', fg: '#ffe25a', bold: true })
  }
  // right half: Command Machine header cards, 5 cols x 4 rows, 2 deep
  {
    const w = 0.17, h = w * api.aspect(C.cmd[0], C.cmd[1])
    for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) {
      const x = 0.2 + c * 0.22, y = 0.9 + r * 0.245
      peg(x, y + h - 0.02)
      for (let k = 1; k >= 0; k--) cd('cmd', { x, y: y - k * 0.004, z: -0.44 + (1 - k) * 0.03 + 0.02, w })
    }
    api.label({ text: 'Henshin Cyborg Command Machine  ¥450', x: 0.64, y: 0.84, z: -0.458, w: 0.9, h: 0.045, bg: '#f3d23a', fg: '#2a2724', bold: true })
  }

  // poster strip above the pegs: new-arrival sheets clipped to the slatwall
  ;[['sd', 0.16], ['news', 0.16], ['leaf', 0.3], ['sd', 0.16], ['news', 0.16], ['leaf', 0.3]].reduce((x, [k, w]) => {
    cd(k, { x: x + w / 2, y: 1.94, z: -0.458, w, h: Math.min(0.26, w * api.aspect(C[k][0], C[k][1])) * 1 })
    return x + w + 0.12
  }, -0.98)

  // ---------- stepped carton shelves ----------
  const xxW = 0.2, zzW = 0.2
  // step C (back, top 0.74): single row, XX-10 left, ZZ-5 right
  for (let i = 0; i < 5; i++) pk('xx10', { x: -1.04 + i * 0.215, y: 0.74, z: -0.29, w: xxW, d: 0.08, side: '#232320' })
  for (let i = 0; i < 5; i++) pk('zz5', { x: 0.18 + i * 0.215, y: 0.74, z: -0.27, w: zzW, d: 0.12, side: '#26261f' })
  // step B (top 0.52): two rows deep, stacked 2 high in the front row
  for (let i = 0; i < 5; i++) {
    const x = -1.04 + i * 0.215, x2 = 0.18 + i * 0.215
    pk('xx10', { x, y: 0.52, z: -0.14, w: xxW, d: 0.08, side: '#232320' })
    pk('xx10', { x, y: 0.52, z: -0.04, w: xxW, d: 0.08, side: '#232320' })
    pk('zz5', { x: x2, y: 0.52, z: -0.1, w: zzW, d: 0.12, side: '#26261f' })
    if (i % 2 === 0) pk('zz5', { x: x2 + (api.rand() - 0.5) * 0.01, y: 0.52 + zzW * api.aspect(C.zz5[0], C.zz5[1]) + 0.001, z: -0.1, w: zzW, d: 0.12, side: '#26261f' })
  }
  // step A (front, top 0.30): flat carton stacks, three high, side-band faces
  const bandH = (k, w) => w * api.aspect(C[k][0], C[k][1])
  for (let i = 0; i < 4; i++) {
    const x = -0.98 + i * 0.27, w = 0.25, h = bandH('xx10b', w)
    for (let s = 0; s < 3; s++) pk('xx10b', { x: x + (api.rand() - 0.5) * 0.012, y: 0.30 + s * (h + 0.001), z: 0.16, w, h, d: 0.16, side: '#1f1f1c' })
  }
  for (let i = 0; i < 4; i++) {
    const x = 0.17 + i * 0.27, w = 0.25, h = bandH('zz5b', w) + 0.012
    for (let s = 0; s < 4; s++) pk('zz5b', { x: x + (api.rand() - 0.5) * 0.012, y: 0.30 + s * (h + 0.001), z: 0.16, w, h, d: 0.18, side: '#7ec98c' })
  }
  // shelf tickets on lips
  const tick = (t, x, y, z, bg = '#fff6d8') => api.label({ text: t, x, y, z, w: 0.42, h: 0.04, bg, fg: '#2a2724', bold: true })
  tick('XX-10 liquid shooter  ¥480', -0.6, 0.684, -0.188)
  tick('ZZ-5 battle weapon  ¥550', 0.62, 0.684, -0.188)
  tick('XX-10 boxed  ¥480', -0.6, 0.464, 0.062)
  tick('ZZ-5 boxed  ¥550', 0.62, 0.464, 0.062)
  tick('Popy accessories  2 for ¥900', -0.6, 0.244, 0.312, '#f7e2a8')
  tick('ZZ-5 with leaflet  ¥550', 0.62, 0.244, 0.312, '#f7e2a8')

  // ---------- catalog pocket rack (left) ----------
  api.at({ x: -2.1, z: -0.15 }, () => {
    api.shadow({ x: 0, z: 0, w: 0.8, d: 0.55, strength: 0.55 })
    api.box({ x: 0, y: 0, z: 0, w: 0.66, h: 0.08, d: 0.42, color: DECK })
    api.box({ x: 0, y: 0.08, z: -0.17, w: 0.66, h: 1.82, d: 0.03, color: WOOD })
    for (const sx of [-1, 1]) api.box({ x: sx * 0.33, y: 0.08, z: -0.07, w: 0.02, h: 1.82, d: 0.22, color: WOOD_D })
    api.box({ x: 0, y: 1.9, z: -0.1, w: 0.7, h: 0.18, d: 0.12, color: WOOD_D })
    api.label({ text: 'FREE CATALOGS', x: 0, y: 1.93, z: -0.035, w: 0.6, h: 0.12, bg: '#c2412f', fg: '#fff8e8', bold: true })
    const tiers = [
      [1.48, 'news', 'sd'], [1.10, 'sd', 'news'], [0.72, 'leaf', 'pam'], [0.36, 'pam', 'leaf'],
    ]
    for (const [y, a, b] of tiers) {
      api.box({ x: 0, y: y - 0.02, z: -0.06, w: 0.62, h: 0.02, d: 0.2, color: WOOD })     // pocket floor
      api.box({ x: 0, y: y - 0.02, z: 0.035, w: 0.62, h: 0.09, d: 0.01, color: CREAM })   // pocket front
      for (const [k, x] of [[a, -0.155], [b, 0.155]]) {
        const w = (k === 'leaf') ? 0.28 : (k === 'pam' ? 0.26 : 0.2)
        for (let s = 0; s < 3; s++) cd(k, { x, y: y + s * 0.01, z: -0.1 + s * 0.04, w, rx: -10 })
      }
    }
  })

  // ---------- capsule machine bank (right), 2 x 2 ----------
  api.at({ x: 2.05, z: -0.2 }, () => {
    api.shadow({ x: 0, z: 0, w: 1.2, d: 0.65, strength: 0.6 })
    api.box({ x: 0, y: 0, z: 0, w: 1.06, h: 0.1, d: 0.5, color: DECK })
    for (const mx of [-0.26, 0.26]) for (const my of [0.1, 0.92]) {
      api.box({ x: mx, y: my, z: 0, w: 0.5, h: 0.82, d: 0.46, color: '#2c4a8c' })           // cabinet
      api.box({ x: mx, y: my + 0.42, z: 0.232, w: 0.44, h: 0.34, d: 0.004, color: '#dfe6ea' }) // capsule window back
      api.box({ x: mx, y: my + 0.40, z: 0.25, w: 0.46, h: 0.02, d: 0.04, color: '#c9ccd0' })     // window frame
      api.box({ x: mx, y: my + 0.76, z: 0.25, w: 0.46, h: 0.02, d: 0.04, color: '#c9ccd0' })
      for (let i = 0; i < 14; i++) {                                                         // capsules behind window
        const cx = mx - 0.18 + (i % 5) * 0.09 + (api.rand() - 0.5) * 0.02, cy = my + 0.44 + Math.floor(i / 5) * 0.09
        const col = ['#e04a3a', '#f2c33a', '#4aa0e0', '#7ccf6a', '#f08ac0'][Math.floor(api.rand() * 5)]
        api.box({ x: cx, y: cy, z: 0.248, w: 0.07, h: 0.07, d: 0.025, color: col })
      }
      cd('panel', { x: mx - 0.12, y: my + 0.03, z: 0.232, w: 0.17, h: 0.385 })
      api.box({ x: mx + 0.11, y: my + 0.2, z: 0.24, w: 0.16, h: 0.16, d: 0.03, color: METAL })   // coin mech
      api.box({ x: mx + 0.11, y: my + 0.26, z: 0.265, w: 0.07, h: 0.04, d: 0.03, color: '#d8d2c6' }) // knob
      api.box({ x: mx + 0.11, y: my + 0.05, z: 0.235, w: 0.14, h: 0.1, d: 0.02, color: '#1a1a1a' })  // chute
      api.label({ text: '¥200', x: mx + 0.11, y: my + 0.37, z: 0.258, w: 0.12, h: 0.04, bg: '#fff6d8', fg: '#b2251c', bold: true })
      pk('kit', { x: mx + 0.1, y: my + 0.785, z: 0.17, w: 0.1, d: 0.06, side: '#e8e2d4' })      // sample kit on the sill
      api.box({ x: mx, y: my + 0.78, z: 0.17, w: 0.46, h: 0.005, d: 0.1, color: '#d8d2c6' })
    }
    api.box({ x: 0, y: 1.74, z: -0.05, w: 1.06, h: 0.2, d: 0.36, color: '#203868' })
    api.label({ text: 'CAPSULE TOYS  ¥200', x: 0, y: 1.78, z: 0.135, w: 0.9, h: 0.12, bg: '#f3d23a', fg: '#203868', bold: true })
    // topper: die-cut ZZ-5 lid art on a stem, turns toward the shopper
    api.box({ x: 0, y: 1.94, z: 0.0, w: 0.02, h: 0.14, d: 0.02, color: METAL })
    cd('zz5', { x: 0, y: 2.06, z: 0.0, w: 0.42, bill: 18 })
  })

  // ---------- XX-10 hero standee on a floor plinth, front right ----------
  api.shadow({ x: 1.38, z: 0.62, w: 0.42, d: 0.42, strength: 0.55 })
  api.box({ x: 1.38, y: 0, z: 0.62, w: 0.34, h: 0.42, d: 0.34, color: WOOD_D })
  api.box({ x: 1.38, y: 0.42, z: 0.62, w: 0.36, h: 0.02, d: 0.36, color: WOOD })
  for (let i = 0; i < 2; i++) pk('xx10', { x: 1.38 + (i - 0.5) * 0.002, y: 0.44 + i * 0.104, z: 0.66, w: 0.2, d: 0.08, side: '#232320' })
  api.box({ x: 1.38, y: 0.65, z: 0.56, w: 0.02, h: 0.4, d: 0.02, color: METAL })
  cd('xx10', { x: 1.38, y: 1.05, z: 0.56, w: 0.56, bill: 22 })
  api.label({ text: 'XX-10 liquid shooter  ¥480', x: 1.38, y: 0.3, z: 0.792, w: 0.3, h: 0.05, bg: '#fff6d8', fg: '#b2251c', bold: true })

  // ---------- free-standing POP easel between rack and stand ----------
  api.shadow({ x: -1.5, z: 0.0, w: 0.3, d: 0.3, strength: 0.5 })
  api.box({ x: -1.5, y: 0, z: 0.0, w: 0.26, h: 0.03, d: 0.26, color: DECK })
  api.box({ x: -1.5, y: 0.03, z: 0.0, w: 0.025, h: 0.92, d: 0.025, color: METAL })
  cd('pam', { x: -1.5, y: 0.95, z: 0.03, w: 0.3, bill: 15 })
  api.label({ text: 'Henshin Cyborg  new leaflet', x: -1.5, y: 0.9, z: 0.02, w: 0.26, h: 0.045, bg: '#fff6d8', fg: '#2a2724', bold: true })
}
