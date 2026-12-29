// Purple sail roof with golden ribs and curled brass tips, dark teal fluted columns, folded-paper lanterns, banners and illuminated DOCK sign.
import {Set3, T, block, turned, tube, ball, slab, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sheet, fringe, gem} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BRASS, BRIGHT_GOLD, DARK_TEAL, ENAMEL_NAVY, LAMP_SOFT, LAMP_WARM, OLD_GOLD, SAIL_PLUM, SAIL_PURPLE, STONE_DARK, TEAL_WOOD, VELVET_RED} from './looks.mjs'
import {paperLantern, scrollCurl, smileEmblem} from './parts.mjs'

export const ready = true
const {sin, cos, abs, max} = Math

const COL_X = [3, 7, 11, 15, 19]
const COL_Z = -7.0

export function build() {
  const s = new Set3('canopy')
  COL_X.forEach((x, i) => {
    column(s, x, COL_Z, i)
    sailBay(s, x, COL_Z, i)
    paperLantern(s, [x + 0.62, 3.08, COL_Z + 1.68], i < 3 ? 0.92 : 0.78)
    s.add('brass', tube([[x + 0.62, 3.88, COL_Z + 1.68], [x + 0.62, 3.55, COL_Z + 1.68]], 0.024, {n: 6}), {smooth: 40, ...BRASS})
    if (i < 4) banner(s, x, COL_Z, i)
  })
  dockSign(s)
  return {group: s.finish()}
}

function column(s, x, z, index) {
  // Stepped stone & brass base plinth with damp/barnacle wear at the foot
  s.add('stone', turned([
    [0.48, 0.02], [0.48, 0.16], [0.43, 0.22], [0.39, 0.34], [0.34, 0.42],
  ], 12), {at: [x, 0.04, z], smooth: 35, ...STONE_DARK})
  s.add('moss', turned([[0.49, 0.02], [0.485, 0.18], [0.43, 0.23]], 12), {
    at: [x, 0.04, z], smooth: 35, a: '#2a5a4e', b: '#122c28', c: '#6e7e6e', k: [0.35, 0, 0, 0],
  })
  s.add('brass', turned([
    [0.41, 0.34], [0.43, 0.39], [0.36, 0.46], [0.32, 0.49],
  ], 14), {at: [x, 0.04, z], smooth: 45, ...OLD_GOLD})

  // Dark teal painted timber shaft
  s.add('paintedWood', turned([
    [0.31, 0.48], [0.295, 1.8], [0.305, 3.18],
  ], 14), {at: [x, 0.04, z], smooth: 45, ...TEAL_WOOD, along: 'y'})

  // Subtle vertical brass/teal fluting ribs around the shaft
  const flutes = index < 3 ? 8 : 6
  for (let k = 0; k < flutes; k++) {
    const a = (k / flutes) * TAU + PI / 8
    const fx = x + 0.305 * cos(a), fz = z + 0.305 * sin(a)
    s.add('paintedWood', tube([[fx, 0.54, fz], [fx, 3.14, fz]], 0.018, {n: 5, straight: true}), {smooth: 35, ...DARK_TEAL})
  }

  // Glowing diamond amber sconce inlaid on the waterside (+z) and quay-side (-z) faces
  for (const d of [1, -1]) {
    s.add('brass', gem(0.11, 0.22, 0.22, 4).scale(1, 1, 0.32), {at: [x, 2.74, z + d * 0.315], ...BRIGHT_GOLD})
    s.add('lamp', gem(0.07, 0.15, 0.15, 4).scale(1, 1, 0.35), {at: [x, 2.74, z + d * 0.335], ...LAMP_WARM})
  }

  // Ornate gilded capital collar under the sail ribs
  s.add('brass', turned([
    [0.31, 3.16], [0.38, 3.24], [0.42, 3.38], [0.48, 3.5], [0.45, 3.6], [0.34, 3.64],
  ], 14), {at: [x, 0.04, z], smooth: 45, ...BRIGHT_GOLD})
}

function sailBay(s, x, z, index) {
  // Stretched scalloped purple sail canopy: 4 vaulted quadrants rising to a peaked central spine
  const wx = 2.04, wz = 2.72
  const roofPt = (u, v) => {
    // u in [-1, 1] along x, v in [-1, 1] along z
    const r = Math.hypot(u, v)
    const edge = max(abs(u), abs(v))
    const corner = abs(u * v)
    // Concave tensioned sail profile: high peak at center, sweeping down to scalloped eaves
    const sag = 0.24 * sin(edge * PI) * (1 - 0.35 * corner)
    const scallop = 0.14 * (1 - corner) * edge * edge
    const y = 5.06 - 1.18 * (edge ** 1.15) - 0.22 * corner + scallop - sag * 0.35
    const px = x + u * wx * (1 + 0.06 * corner)
    const pz = z + v * wz * (1 + 0.05 * corner)
    return [px, y, pz]
  }

  // Build 4 quadrant cloth sheets with slight seam ridge & double-sided rendering
  const near = index < 3
  const nu = near ? 10 : 6, nv = near ? 10 : 6
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const g = sheet((a, b) => roofPt(sx * a, sz * b), nu, nv)
      s.add('cloth', g, {side: 'both', smooth: 55, ...(sx * sz > 0 ? SAIL_PURPLE : SAIL_PLUM)})
    }
  }

  // Golden brass diagonal & cardinal ribs from peak to eaves
  const dirs = [
    [-1, -1], [1, -1], [1, 1], [-1, 1], // 4 corners (thicker)
    [0, -1], [0, 1], [-1, 0], [1, 0],   // 4 mid-edges
  ]
  dirs.forEach(([dx, dz], di) => {
    const corner = di < 4
    const pts = []
    for (let k = 0; k <= 8; k++) {
      const t = k / 8
      pts.push(roofPt(dx * t, dz * t))
    }
    s.add('brass', tube(pts, corner ? 0.056 : 0.038, {n: 6}), {smooth: 45, ...BRIGHT_GOLD})
    // Curled brass volute scroll at each waterside & corner eave tip!
    if (corner) {
      const tip = pts[pts.length - 1]
      const yaw = Math.atan2(dx, dz)
      scrollCurl(s, [tip[0] + dx * 0.12, tip[1] + 0.12, tip[2] + dz * 0.12], 0.24, {turn: [0, yaw, 0], wire: 0.034})
      // Hanging gilded finial drop under each corner
      s.add('brass', turned([[0, -0.26], [0.065, -0.14], [0.045, -0.04], [0, 0]], 8), {at: [tip[0], tip[1] - 0.02, tip[2]], smooth: 40, ...BRIGHT_GOLD})
    }
  })

  // Continuous scalloped brass eave border around all 4 sides
  const eaveSides = [
    t => roofPt(-1 + 2 * t, 1),
    t => roofPt(1, 1 - 2 * t),
    t => roofPt(1 - 2 * t, -1),
    t => roofPt(-1, -1 + 2 * t),
  ]
  for (const fn of eaveSides) {
    const pts = Array.from({length: 11}, (_, k) => fn(k / 10))
    s.add('brass', tube(pts, 0.052, {n: 6}), {smooth: 45, ...BRIGHT_GOLD})
  }

  // Ornate central peak crown & curled brass crest finial
  s.add('brass', turned([
    [0.24, 0], [0.28, 0.08], [0.16, 0.2], [0.1, 0.34], [0.14, 0.44], [0, 0.56],
  ], 10), {at: [x, 5.02, z], smooth: 45, ...BRIGHT_GOLD})
  scrollCurl(s, [x, 5.38, z + 0.1], 0.26, {turn: [0, 0.35, 0], wire: 0.036, turns: 1.05})
}

function banner(s, x, z, index) {
  // Hanging cloth banner between columns with gold crossbar, fringe and smiling emblem
  const bx = x + 0.85, topY = 3.06, botY = 1.88, w = 0.64
  s.add('brass', tube([[x + 0.26, topY, z], [x + 1.32, topY, z]], 0.028, {n: 6, straight: true}), {smooth: 40, ...BRIGHT_GOLD})
  s.add('brass', ball(0.048, 1), {at: [x + 1.34, topY, z], smooth: 45, ...BRIGHT_GOLD})
  const col = index % 2 === 0 ? VELVET_RED : {a: '#1e5298', b: '#0d2654', c: '#4882d4', rough: 0.68, wear: 0.2}
  // Notched banner cloth
  const outline = [
    [-w / 2, 0], [w / 2, 0], [w / 2, -(topY - botY)],
    [0, -(topY - botY) + 0.22], [-w / 2, -(topY - botY)],
  ]
  s.add('cloth', slab(outline, 0.03, 0.008), {at: [bx, topY, z - 0.015], ...col})
  // Gold border trim & smiling emblem
  s.add('brass', tube([
    [bx - w / 2, topY, z + 0.018], [bx - w / 2, botY, z + 0.018],
    [bx, botY + 0.22, z + 0.018], [bx + w / 2, botY, z + 0.018], [bx + w / 2, topY, z + 0.018],
  ], 0.016, {n: 5, straight: true}), {smooth: 35, ...BRIGHT_GOLD})
  smileEmblem(s, [bx, (topY + botY) / 2 + 0.08, z + 0.02], 0.19)
  // Gold tassel at bottom notch
  s.add('brass', turned([[0, -0.14], [0.035, -0.05], [0.02, 0]], 6), {at: [bx, botY + 0.2, z], smooth: 35, ...BRIGHT_GOLD})
}

function dockSign(s) {
  // Prominent illuminated "DOCK" sign hanging over the quay/boat at [11.0, 3.05, -4.0], yaw +0.36
  const pos = [10.4, 3.12, -4.4]
  const yaw = -0.32
  const m = new T.Matrix4().compose(
    new T.Vector3(...pos),
    new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)),
    new T.Vector3(1, 1, 1),
  )
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  const W = 3.55, H = 0.96
  // Heavy beveled brass outer frame
  put('brass', block(W + 0.22, H + 0.2, 0.16, 0.035), {smooth: 30, ...BRIGHT_GOLD})
  // Recessed dark navy enamel plaque
  put('enamel', block(W, H, 0.2, 0.02), {smooth: 25, ...ENAMEL_NAVY})
  // Hanging brass bracket struts up to canopy eave
  for (const sx of [-1.25, 1.25]) {
    put('brass', tube([[sx, H / 2 + 0.08, 0], [sx, H / 2 + 0.56, -0.08], [sx, H / 2 + 0.72, -0.75]], 0.04, {n: 6}), {smooth: 45, ...BRASS})
  }
  // 3D cut ivory/cream "DOCK" letters on both faces (+z towards camera/water and -z towards quay)
  const {geo: word} = lettering('DOCK', 0.48, 0.055, {thick: 0.21, thin: 0.1, gap: 0.12})
  put('ivory', word.clone().translate(-0.34, -0.24, 0.095), {a: '#fff6dc', b: '#c4ae82', c: '#ffffff', rough: 0.32})
  put('ivory', word.clone().rotateY(PI).translate(0.34, -0.24, -0.095), {a: '#fff6dc', b: '#c4ae82', c: '#ffffff', rough: 0.32})

  // Smiling brass emblem on the right side of the sign (both faces)
  const badgePos = new T.Vector3(1.18, 0.0, 0.105).applyMatrix4(m).toArray()
  smileEmblem(s, badgePos, 0.24, {turn: [0, yaw, 0]})

  // Warm glowing marquee bulbs around the brass frame perimeter
  const bulbs = []
  for (let i = 0; i <= 8; i++) {
    const bx = -W / 2 - 0.04 + (i / 8) * (W + 0.08)
    bulbs.push([bx, H / 2 + 0.04, 0.095], [bx, -H / 2 - 0.04, 0.095])
  }
  for (const by of [-0.18, 0.18]) {
    bulbs.push([-W / 2 - 0.04, by, 0.095], [W / 2 + 0.04, by, 0.095])
  }
  for (const b of bulbs) put('lamp', ball(0.036, 1).translate(...b), {...LAMP_SOFT})
}
