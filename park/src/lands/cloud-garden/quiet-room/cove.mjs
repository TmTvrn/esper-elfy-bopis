// Architectural shell, lavender flagstone floor with brass inlay curves, arched gallery windows, cushioned window bench, layered cloud canopy, and aquamarine pebble stream.
import {Set3, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {
  CLOUD_CREAM, FLOOR_LAVENDER, GOLD_BRASS, LAMP_MOON, LAMP_OPAL, LAMP_PINK,
  MIRROR_GLASS, MOSS_DEEP, MOSS_LIGHT, MOSS_MID, OPAL_CYAN, OPAL_PINK,
  SILK_LILAC, SILK_MINT, SILK_PEACH, STREAM_GLASS, VELVET_PLUM, VELVET_ROSE,
  WALL_MIST, WOOD_PLUM,
} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('cove')
  floorAndInlays(s)
  galleryWallsAndWindows(s)
  pebbleStreamAndMossBanks(s)
  cloudCanopy(s)
  return {group: s.finish()}
}

function floorAndInlays(s) {
  // Polished pale lavender-slate floor spanning the entire cove + runway gallery
  const m = frameAt(7.5, 0, 0, 0, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('stone', block(15.5, 0.24, 15.5, 0.02).translate(0, -0.12, 0), {...FLOOR_LAVENDER})
  // Concentric brass inlay arcs & walkway runner borders
  for (const r of [2.6, 4.4, 6.2]) {
    put('brass', ring(r, 0.022, {n: 36, m: 4}).rotateX(PI / 2).translate(0, 0.01, -0.5), {...GOLD_BRASS})
  }
  for (const rx of [-3.4, 3.4]) {
    put('brass', block(0.04, 0.012, 13.5, 0.004).translate(rx, 0.008, 0), {...GOLD_BRASS})
  }
}

function galleryWallsAndWindows(s) {
  // Back arched twilight-glass gallery wall (d = 13.2) with brass mullions & cushioned window seat
  const bm = frameAt(13.2, 0, 0, 0, 1)
  const putB = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(bm), opt)
  // Lower wainscot wall + top cornice beam
  putB('stone', block(14.6, 1.15, 0.45, 0.03).translate(0, 0.58, 0), {...WALL_MIST})
  putB('stone', block(14.6, 1.25, 0.45, 0.03).translate(0, 4.7, 0), {...WALL_MIST})
  putB('wood', block(14.6, 0.14, 0.52, 0.02).translate(0, 1.18, 0.04), {...WOOD_PLUM})
  putB('brass', block(14.6, 0.06, 0.56, 0.01).translate(0, 1.26, 0.06), {...GOLD_BRASS})

  // Three tall arched twilight windows across the back gallery
  for (const wx of [-4.1, 0, 4.1]) {
    // Glowing twilight sky glass pane
    putB('lamp', block(2.9, 2.95, 0.1, 0.01).translate(wx, 2.68, 0.04), {...LAMP_OPAL, k: [0.42, 0.08, 0, 0]})
    // Brass arched mullion surround & crescent tracery
    putB('brass', ring(1.42, 0.065, {n: 20, m: 6}).translate(wx, 3.1, -0.06), {smooth: 45, ...GOLD_BRASS})
    putB('brass', block(0.065, 2.95, 0.1, 0.01).translate(wx, 2.68, -0.06), {...GOLD_BRASS})
    putB('brass', block(2.85, 0.06, 0.1, 0.01).translate(wx, 2.55, -0.06), {...GOLD_BRASS})
    // Fluted plum-wood pilasters between windows
    putB('wood', block(0.65, 5.1, 0.52, 0.03).translate(wx - 2.05, 2.55, -0.04), {...WOOD_PLUM})
    putB('brass', block(0.74, 0.16, 0.6, 0.02).translate(wx - 2.05, 4.15, -0.04), {...GOLD_BRASS})
  }
  putB('wood', block(0.65, 5.1, 0.52, 0.03).translate(6.15, 2.55, -0.04), {...WOOD_PLUM})

  // Cushioned velvet window bench centered under the middle arch (south glass bench homage!)
  putB('wood', block(4.4, 0.44, 0.92, 0.04).translate(0, 0.22, -0.62), {...WOOD_PLUM})
  putB('brass', block(4.52, 0.05, 0.98, 0.01).translate(0, 0.45, -0.62), {...GOLD_BRASS})
  for (let i = 0; i < 4; i++) {
    const cx = -1.56 + i * 1.04
    putB('cloth', block(0.98, 0.16, 0.82, 0.05).translate(cx, 0.54, -0.62), {smooth: 35, ...(i % 2 ? SILK_MINT : SILK_LILAC)})
    putB('cloth', ball(0.24, 1).scale(1.25, 0.95, 0.52).translate(cx, 0.8, -0.34), {smooth: 40, ...[VELVET_ROSE, SILK_PEACH, SILK_MINT, SILK_LILAC][i]})
  }

  // Left & right side cove walls with arched velvet drapery niches
  for (const side of [-1, 1]) {
    const sm = frameAt(7.2, side * 6.8, 0, side * -PI / 2, 1)
    const putS = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(sm), opt)
    putS('stone', block(13.8, 5.2, 0.45, 0.03).translate(0, 2.6, 0), {...WALL_MIST})
    putS('wood', block(13.8, 0.95, 0.5, 0.02).translate(0, 0.48, -0.04), {...WOOD_PLUM})
    putS('brass', block(13.8, 0.06, 0.55, 0.01).translate(0, 0.98, -0.05), {...GOLD_BRASS})
    for (const ax of [-3.6, 0, 3.6]) {
      putS('wood', block(0.46, 4.9, 0.58, 0.03).translate(ax - 1.8, 2.45, -0.08), {...WOOD_PLUM})
      putS('brass', ring(1.25, 0.05, {n: 18, m: 5}).translate(ax, 3.1, -0.22), {smooth: 45, ...GOLD_BRASS})
      // Soft draped lavender tapestry panel + glowing crescent-orb brass wall sconce inside each arch
      putS('velvet', block(2.2, 2.3, 0.08, 0.02).translate(ax, 2.2, -0.22), {...(side < 0 ? VELVET_PLUM : SILK_LILAC)})
      putS('brass', ring(0.24, 0.025, {n: 16, m: 5}).translate(ax, 2.55, -0.3), {smooth: 45, ...GOLD_BRASS})
      putS('lamp', ball(0.11, 1).translate(ax, 2.55, -0.32), {...LAMP_MOON})
    }
  }
}

function pebbleStreamAndMossBanks(s) {
  // Winding glowing aquamarine pebble stream curving from foreground-left across mid-cove to mid-right!
  const pts = [
    spot(3.2, -4.4, 0.02),
    spot(4.1, -2.5, 0.02),
    spot(4.9, -0.8, 0.02),
    spot(4.6, 0.9, 0.02),
    spot(3.9, 2.6, 0.02),
    spot(4.3, 4.5, 0.02),
  ]
  // Translucent water ribbon + shimmering stepping-pebble bridge
  s.add('water', tube(pts, 0.48, {n: 10, seg: 28}).scale(1, 0.14, 1), {smooth: 45, ...STREAM_GLASS})
  for (let i = 0; i < 16; i++) {
    const t = i / 15
    const idx = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1)))
    const f = t * (pts.length - 1) - idx
    const px = pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * f
    const pz = pts[idx][2] + (pts[idx + 1][2] - pts[idx][2]) * f
    const side = i % 2 ? 0.48 : -0.48
    // Smooth opal river pebbles along both banks
    s.add('stone', ball(0.14 + (i % 3) * 0.04, 1).scale(1.3, 0.45, 1.0), {at: [px + side * 0.4, 0.05, pz + side * 0.6], smooth: 40, ...(i % 2 ? OPAL_CYAN : FLOOR_LAVENDER)})
  }
  // Three sculptural curved lavender stepping-stones bridging the stream right in the walking lane!
  for (const [sd, sr] of [[4.65, -0.5], [4.75, 0.05], [4.65, 0.6]]) {
    s.add('stone', turned([[0.36, 0], [0.38, 0.07], [0.32, 0.1], [0, 0.11]], 10), {at: spot(sd, sr, 0.0), smooth: 35, ...FLOOR_LAVENDER})
  }

  // Velvety layered moss islands framing the stream & sleep pods
  const mossPools = [
    [3.8, -3.5, 1.8, 1.4],
    [9.4, -3.9, 2.2, 1.8],
    [10.2, 3.6, 2.1, 1.7],
    [3.6, 3.8, 1.6, 1.3],
    [8.2, -1.2, 1.7, 1.3],
  ]
  for (let i = 0; i < mossPools.length; i++) {
    const [d, r, rx, rz] = mossPools[i]
    const at = spot(d, r, 0)
    s.add('moss', ball(1, 2).scale(rx, 0.16, rz), {at, smooth: 45, ...(i % 2 ? MOSS_MID : MOSS_DEEP)})
    s.add('moss', ball(1, 1).scale(rx * 0.65, 0.22, rz * 0.65), {at: [at[0] + 0.15, 0.02, at[2] - 0.1], smooth: 45, ...MOSS_LIGHT})
    // Tiny glowing alien moon-blossoms dotting each moss cushion
    for (let j = 0; j < 4; j++) {
      const a = (j / 4) * TAU + i
      const fp = [at[0] + cos(a) * rx * 0.55, 0.16, at[2] + sin(a) * rz * 0.55]
      s.add('lamp', ball(0.065, 1).scale(1.2, 0.5, 1.2), {at: fp, ...(j % 2 ? LAMP_PINK : LAMP_MOON)})
    }
  }
}

function cloudCanopy(s) {
  // Dreamy airy cream & blush-peach sculpted cloud ceiling billows framing a backlit lavender-gold skylight oculus!
  const puffs = [
    [4.4, -3.9, 4.45, 2.1, 0.72, 1.7],
    [5.0, 3.7, 4.4, 2.2, 0.72, 1.8],
    [7.8, -4.6, 4.55, 2.3, 0.78, 2.0],
    [8.2, 4.5, 4.5, 2.3, 0.78, 2.0],
    [10.8, -3.2, 4.6, 2.2, 0.75, 1.8],
    [11.0, 3.1, 4.6, 2.3, 0.75, 1.9],
    [12.2, 0.0, 4.7, 2.6, 0.7, 1.7],
    [3.8, 0.0, 4.75, 2.4, 0.65, 1.5],
  ]
  for (let i = 0; i < puffs.length; i++) {
    const [d, r, y, sx, sy, sz] = puffs[i]
    s.add('silk', ball(1, 2).scale(sx, sy, sz), {at: spot(d, r, y), smooth: 55, ...(i % 3 === 0 ? SILK_PEACH : CLOUD_CREAM)})
  }
  // Golden brass skylight oculus ring & floating star-orb pendants
  const om = frameAt(7.8, 0, 4.85, 0, 1)
  s.add('brass', ring(2.55, 0.075, {n: 32, m: 6}).rotateX(PI / 2).applyMatrix4(om), {smooth: 45, ...GOLD_BRASS})
  s.add('lamp', turned([[2.45, 0], [2.45, 0.08], [0, 0.12]], 20).applyMatrix4(om), {...LAMP_OPAL, k: [0.65, 0.1, 0, 0]})
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3
    const px = cos(a) * 1.9, pz = sin(a) * 1.9
    const drop = 0.65 + (i % 3) * 0.25
    const pm = frameAt(7.8, 0, 4.85, 0, 1)
    s.add('brass', tube([[px, 0, pz], [px, -drop, pz]], 0.012, {n: 5, straight: true}).applyMatrix4(pm), {...GOLD_BRASS})
    s.add('lamp', ball(0.11, 1).translate(px, -drop - 0.08, pz).applyMatrix4(pm), {smooth: 40, ...(i % 2 ? LAMP_MOON : LAMP_PINK)})
  }
}
