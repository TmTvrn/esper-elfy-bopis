// Waiting Lounge foreground: (1) Two sculpted Self-Scan Totems with glowing
// cyan scanner bays & star halos, (2) Four cozy round tufted-velvet waiting
// stools with brass base rings, and (3) Brass-and-teal lane divider rail.
import {Set3, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'

export const ready = true

export function build() {
  const s = new Set3('lounge')

  // ── 1. TWO SCULPTED SELF-SCAN TOTEMS (left z=-2.35 & right z=+2.35 at x=-2.35) ──
  for (const side of [-1, 1]) {
    const tx = -2.35, tz = side * 2.35, yaw = side * 0.38
    const tLoc = (lx, ly, lz) => [
      tx + Math.cos(yaw) * lx + Math.sin(yaw) * lz,
      ly,
      tz - Math.sin(yaw) * lx + Math.cos(yaw) * lz,
    ]
    // Heavy circular brass & teal base resting cleanly on y = 0
    s.add('brass', turned([[0.34, 0], [0.34, 0.05], [0.26, 0.10]], 14), {at: [tx, 0, tz], a: '#e6b84c', b: '#7c5214', smooth: 45})
    s.add('enamel', turned([[0.22, 0.08], [0.16, 0.72], [0.18, 1.32]], 12), {at: [tx, 0, tz], a: '#185464', b: '#0c2a36', smooth: 45})
    // Tilted dark-glass self-scan touchscreen head facing the arriving guest (-x)
    s.add('enamel', block(0.18, 0.48, 0.46, 0.025), {at: tLoc(-0.06, 1.44, 0), turn: [0, yaw, 0.28], a: '#16243a', b: '#0a1220'})
    s.add('brass', block(0.12, 0.52, 0.50, 0.015), {at: tLoc(-0.02, 1.44, 0), turn: [0, yaw, 0.28], a: '#e6b84c'})
    // Glowing mint-cyan screen UI & barcode scanner recess
    s.add('lamp', block(0.03, 0.34, 0.36, 0.008), {at: tLoc(-0.15, 1.46, 0), turn: [0, yaw, 0.28], a: '#68f2ff'})
    s.add('lamp', block(0.04, 0.06, 0.26, 0.008), {at: tLoc(-0.18, 1.12, 0), turn: [0, yaw, 0], a: '#58f8c4'})
    // Glowing brass & mint star halo crowning the self-scan totem
    s.add('brass', turned([[0.016, 0], [0.016, 0.26]], 6), {at: [tx, 1.66, tz], a: '#e6b84c'})
    s.add('brass', ring(0.16, 0.018, {n: 16, m: 5}), {at: [tx, 1.98, tz], turn: [0, -PI / 2 + yaw, 0], a: '#f0c458', smooth: 45})
    s.add('lamp', star(0.11, 0.04, 0.02, 4), {at: [tx, 1.98, tz], turn: [0, -PI / 2 + yaw, 0], a: '#ffe48a'})
    // Crisp SCAN label plate on front column
    const scanTxt = lettering('SCAN', 0.075, 0.016, {track: 0.02})
    s.add('lamp', scanTxt.geo, {at: tLoc(-0.19, 0.90, 0), turn: [0, -PI / 2 + yaw, 0], a: '#ffe484'})
  }

  // ── 2. FOUR COZY ROUND VELVET WAITING STOOLS (framed cleanly inside the lounge!) ──
  const stools = [
    {x: -2.95, z: -1.78, col: '#d84e7c', dark: '#721e40'}, // berry-rose velvet
    {x: -3.28, z: -1.12, col: '#6448a4', dark: '#301e5a'}, // plum-indigo velvet
    {x: -2.95, z: 1.78, col: '#288a8c', dark: '#104448'},  // star-post teal velvet
    {x: -3.28, z: 1.12, col: '#d89238', dark: '#724614'},  // warm saffron-ochre velvet
  ]
  for (const st of stools) {
    // Brushed-brass plinth base ring touching y = 0
    s.add('brass', turned([[0.27, 0], [0.27, 0.04], [0.24, 0.06]], 16), {at: [st.x, 0, st.z], a: '#e2b24a', b: '#7c5214', smooth: 45})
    // Plush rounded velvet drum cushion (height 0.46 m)
    s.add('velvet', turned([
      [0.25, 0.05], [0.30, 0.14], [0.31, 0.34], [0.28, 0.42], [0.21, 0.46], [0, 0.47],
    ], 18), {at: [st.x, 0, st.z], a: st.col, b: st.dark, smooth: 45})
    // Decorative gold piping ring around the stool waist & top button tuft
    s.add('brass', ring(0.312, 0.012, {n: 20, m: 5}), {at: [st.x, 0.24, st.z], turn: [PI / 2, 0, 0], a: '#f0c458', smooth: 40})
    s.add('brass', ball(0.028, 1), {at: [st.x, 0.47, st.z], a: '#f0c458', smooth: 40})
  }

  // ── 3. BRASS-AND-TEAL LANE DIVIDER RAIL (cleanly behind the Star Medallion, z = 0.0) ──
  const rz = 0.0
  for (const rx of [-1.25, -0.78]) {
    s.add('brass', turned([[0.11, 0], [0.11, 0.03], [0.038, 0.07], [0.028, 0.86], [0.048, 0.90]], 10), {
      at: [rx, 0, rz], a: '#e6b84c', b: '#7c5214', smooth: 45,
    })
    s.add('ceramic', ball(0.048, 1), {at: [rx, 0.95, rz], a: '#fff4dc', smooth: 45})
  }
  s.add('brass', tube([[-1.25, 0.84, rz], [-0.78, 0.84, rz]], 0.022, {n: 8, steps: 4, straight: true}), {a: '#ecc054', smooth: 40})
  s.add('enamel', tube([[-1.25, 0.46, rz], [-0.78, 0.46, rz]], 0.020, {n: 8, steps: 4, straight: true}), {a: '#1e6e7c', smooth: 40})
  s.add('brass', ring(0.13, 0.014, {n: 16, m: 5}), {at: [-1.015, 0.65, rz], a: '#e6b84c', smooth: 40})
  s.add('lamp', star(0.095, 0.034, 0.018, 5), {at: [-1.015, 0.65, rz], a: '#68f2e8'})

  return {group: s.finish(), tick: () => {}}
}
