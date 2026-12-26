// Hero Brass-and-Teal Pickup Counter, Glass Pneumatic Parcel Chutes delivering
// glowing star-wrapped gift bags, and Backlit COLLECT & YOUR ORDERS Status Boards.
import {Set3, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'

export const ready = true

export function build() {
  const s = new Set3('counter')

  // ── 1. HERO BRASS-AND-TEAL PICKUP COUNTER (x = 0.0, z = -3.2 .. +3.2, top y = 1.06) ──
  // Illuminated recessed toe-kick strip
  s.add('steel', block(0.84, 0.11, 6.26, 0.012), {at: [0.06, 0.055, 0], a: '#162834', b: '#0a141c'})
  s.add('lamp', block(0.04, 0.035, 6.18, 0.006), {at: [-0.36, 0.06, 0], a: '#7ef6ff'})
  // Main deep-teal enamel counter body with fluted brass vertical ribs across front face (-x)
  s.add('enamel', block(0.88, 0.88, 6.32, 0.025), {at: [0.04, 0.55, 0], a: '#185462', b: '#0c2c38', wear: 0.12})
  for (let i = -9; i <= 9; i++) {
    s.add('brass', block(0.035, 0.78, 0.035, 0.008), {at: [-0.41, 0.55, i * 0.32], a: '#e2b24a', b: '#7c5214'})
  }
  // Upper & lower horizontal brass counter moldings
  s.add('brass', block(0.94, 0.05, 6.40, 0.010), {at: [0.04, 0.14, 0], a: '#e6b84c', b: '#7c5214'})
  s.add('brass', block(0.94, 0.05, 6.40, 0.010), {at: [0.04, 0.96, 0], a: '#e6b84c', b: '#7c5214'})
  // Warm cream marble/ceramic pickup countertop slab (top y = 1.06)
  s.add('ceramic', block(1.04, 0.085, 6.48, 0.020), {at: [0.0, 1.02, 0], a: '#f4ecdc', b: '#b8aa94', wear: 0.08})

  // Accessible low step-down counter ledge at center-left (z = -0.88, y = 0.70) with mini star plate & bell
  s.add('brass', block(0.42, 0.065, 1.02, 0.016), {at: [-0.58, 0.68, -0.88], a: '#e6b84c', b: '#7c5214'})
  s.add('velvet', block(0.36, 0.025, 0.94, 0.008), {at: [-0.58, 0.72, -0.88], a: '#3a2456', b: '#1e1030'})
  for (const sz of [-0.40, 0.40]) {
    s.add('steel', tube([[-0.72, 0.65, -0.88 + sz], [-0.42, 0.42, -0.88 + sz]], 0.022, {n: 6, steps: 4}), {a: '#384654'})
  }
  s.add('lamp', star(0.068, 0.026, 0.014, 5), {at: [-0.58, 0.74, -1.18], turn: [PI / 2, 0, 0], a: '#ffe48a'})
  s.add('brass', turned([[0.055, 0], [0.048, 0.045], [0.015, 0.068]], 10), {at: [-0.58, 0.73, -0.58], a: '#f0c458', smooth: 45})

  // Classic brass service call bell on a teal tile + ribbon spool rack on right end of counter (z = +2.35)
  s.add('enamel', block(0.22, 0.02, 0.22, 0.005), {at: [-0.22, 1.07, 1.08], a: '#1e6e7c'})
  s.add('brass', turned([[0.082, 0], [0.072, 0.055], [0.028, 0.082], [0.012, 0.095]], 14), {
    at: [-0.22, 1.08, 1.08], a: '#f4ca5c', b: '#885c16', smooth: 45,
  })
  // Brass ribbon-spool rack with 5 colorful gift-wrap spools (z = +2.45)
  for (const rz of [-0.34, 0.34]) {
    s.add('brass', block(0.10, 0.38, 0.032, 0.008), {at: [0.05, 1.25, 2.45 + rz], a: '#e6b84c', b: '#7c5214'})
  }
  s.add('steel', turned([[0.014, 0], [0.014, 0.72]], 6), {at: [0.05, 1.34, 2.10], turn: [PI / 2, 0, 0], a: '#8c98a8'})
  const spoolCols = ['#ff5e8a', '#ffd048', '#38d8c8', '#8a68f0', '#ff8c42']
  for (let i = 0; i < 5; i++) {
    s.add('cloth', turned([[0.072, -0.04], [0.072, 0.04]], 12), {
      at: [0.05, 1.34, 2.19 + i * 0.13], turn: [PI / 2, 0, 0], a: '#ffffff', tint: spoolCols[i], smooth: 45,
    })
  }

  // ── 2. THREE GLASS PNEUMATIC PARCEL CHUTES WITH GLOWING STAR-WRAPPED GIFT BAGS ──
  // Symmetrically framed clear of the COLLECT & YOUR ORDERS overhead boards!
  const chuteZ = [-1.72, 1.52, 2.95]
  const bagCols = ['#ff6490', '#3ee0d2', '#ffca4a']
  for (let c = 0; c < chuteZ.length; c++) {
    const cz = chuteZ[c]
    const pts = [
      [1.55, 4.35, cz], [1.45, 3.25, cz], [0.95, 2.45, cz], [0.42, 1.95, cz], [0.35, 1.35, cz],
    ]
    s.add('glass', tube(pts, 0.21, {n: 14, steps: 20}), {a: '#c8f8ff', b: '#4aa8c0', smooth: 45})
    for (const [rx, ry] of [[1.48, 3.55], [0.98, 2.48], [0.38, 1.65]]) {
      s.add('brass', ring(0.235, 0.024, {n: 16, m: 6}), {at: [rx, ry, cz], turn: [PI / 2, 0, 0], a: '#e6b84c', smooth: 45})
      s.add('lamp', ring(0.222, 0.012, {n: 16, m: 4}), {at: [rx, ry + 0.03, cz], turn: [PI / 2, 0, 0], a: '#7ef8ff'})
    }
    s.add('brass', turned([[0.29, 0], [0.23, 0.14], [0.27, 0.30]], 14), {
      at: [0.35, 1.06, cz], a: '#e2b24a', b: '#7c5214', smooth: 45,
    })
    // Glowing star-wrapped gift bag visibly mid-descent inside the transparent glass tube!
    const bagY = 2.08 + (c % 2) * 0.42
    const bagX = c % 2 === 0 ? 0.56 : 1.05
    s.add('lamp', block(0.22, 0.26, 0.20, 0.025), {
      at: [bagX, bagY, cz], turn: [0, 0.35, 0.18], a: '#ffffff', tint: bagCols[c],
    })
    s.add('brass', star(0.060, 0.024, 0.014, 5), {
      at: [bagX - 0.12, bagY, cz], turn: [0, -PI / 2, 0], a: '#fff0a8',
    })
  }

  // ── 3. CRISP BACKLIT "COLLECT" & "YOUR ORDERS" OVERHEAD STATUS BOARDS (facing -x toward camera) ──
  for (const sz of [-1.25, 1.25]) {
    s.add('brass', turned([[0.020, 0], [0.020, 1.05]], 6), {at: [-0.15, 3.35, sz], a: '#e6b84c'})
  }
  s.add('enamel', block(0.18, 0.66, 2.86, 0.024), {at: [-0.15, 3.05, 0], a: '#16283e', b: '#0a1424'})
  s.add('brass', block(0.22, 0.06, 2.94, 0.012), {at: [-0.15, 3.39, 0], a: '#f0c458', b: '#825614'})
  s.add('brass', block(0.22, 0.06, 2.94, 0.012), {at: [-0.15, 2.71, 0], a: '#f0c458', b: '#825614'})
  s.add('lamp', block(0.05, 0.62, 2.80, 0.008), {at: [-0.08, 3.05, 0], a: '#68f2ff'})
  const collectTxt = lettering('COLLECT', 0.28, 0.036, {track: 0.04})
  s.add('lamp', collectTxt.geo, {at: [-0.25, 3.05, 0], turn: [0, -PI / 2, 0], a: '#ffe484'})
  for (const sz of [-1.12, 1.12]) {
    s.add('lamp', star(0.13, 0.045, 0.022, 4), {at: [-0.25, 3.05, sz], turn: [0, -PI / 2, 0], a: '#7ef8ff'})
  }

  // Twin backlit "YOUR ORDERS" status boards flanking left & right (x = 0.05, y = 2.76, z = ±2.55)
  for (const side of [-1, 1]) {
    const bz = side * 2.55
    s.add('brass', turned([[0.018, 0], [0.018, 1.15]], 6), {at: [0.05, 3.25, bz], a: '#e6b84c'})
    s.add('enamel', block(0.14, 0.98, 1.72, 0.022), {at: [0.05, 2.76, bz], a: '#152238', b: '#0a1220'})
    s.add('brass', block(0.17, 0.045, 1.78, 0.010), {at: [0.05, 3.26, bz], a: '#e6b84c'})
    s.add('brass', block(0.17, 0.045, 1.78, 0.010), {at: [0.05, 2.26, bz], a: '#e6b84c'})
    for (const ez of [-0.87, 0.87]) {
      s.add('brass', block(0.17, 1.02, 0.045, 0.010), {at: [0.05, 2.76, bz + ez], a: '#e6b84c'})
    }
    const ordersTxt = lettering('YOUR ORDERS', 0.115, 0.022, {track: 0.018})
    s.add('lamp', ordersTxt.geo, {at: [-0.03, 3.07, bz], turn: [0, -PI / 2, 0], a: '#8af6ff'})
    // Four glowing order status rows with segmented order-number blocks + READY / PACKING badges
    for (let r = 0; r < 4; r++) {
      const ry = 2.86 - r * 0.155
      const readyNow = r < 3
      // Three crisp segmented order-number digit blocks (left side of board)
      for (let d = 0; d < 3; d++) {
        s.add('lamp', block(0.02, 0.072, 0.11, 0.006), {at: [-0.03, ry, bz - 0.62 + d * 0.15], a: '#fff0c8'})
      }
      // Glowing READY (mint) or PACKING (amber) status pill (right side of board)
      s.add('lamp', block(0.02, 0.075, 0.56, 0.010), {
        at: [-0.03, ry, bz + 0.34], a: readyNow ? '#58f8c4' : '#ffbe54',
      })
    }
  }

  return {group: s.finish(), tick: () => {}}
}
