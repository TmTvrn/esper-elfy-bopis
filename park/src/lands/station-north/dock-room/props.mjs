// Dockside storytelling props: luggage cart with wheel emblem trunks, sign-in barrel with open book & quill, foreground purple bulb plants, and floating ring with oar.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {cog} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, BULB_PURPLE, DARK_TEAL, ENAMEL_NAVY, EYE_WHITE, HULL_CRIMSON, LAMP_SOFT, LEAF_GREEN, LEATHER_BROWN, LEATHER_PLUM, OLD_GOLD, ROPE_TAN, TEAL_WOOD, VELVET_RED, WOOD_BARREL} from './looks.mjs'
import {flowerCluster} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('props')
  luggageCart(s)
  signInBarrel(s)
  purpleBulbs(s)
  floatingRing(s)
  quayFlowers(s)
  return {group: s.finish()}
}

function luggageCart(s) {
  // Floating/wheeled luggage pallet on the left quay with dark-teal wheel-emblem trunk & stacked suitcases
  const pos = [0.65, 0.08, -5.55]
  const yaw = 0.56
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), V(1.04, 1.04, 1.04))
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  // Pallet deck with brass rim & 4 small brass wheels
  put('brass', block(1.38, 0.1, 0.88, 0.03).translate(0, 0.17, 0), {smooth: 35, ...OLD_GOLD})
  put('wood', block(1.28, 0.07, 0.78, 0.02).translate(0, 0.21, 0), {smooth: 30, ...WOOD_BARREL})
  for (const sx of [-0.52, 0.52]) {
    for (const sz of [-0.32, 0.32]) {
      put('brass', turned([[0.1, 0], [0.1, 0.06], [0, 0.065]], 12).rotateX(PI / 2).translate(sx, 0.1, sz), {smooth: 45, ...BRASS})
      put('lamp', ball(0.032, 1).translate(sx * 1.18, 0.17, sz * 1.25), {...LAMP_SOFT})
    }
  }

  // Main dark-teal steamer trunk with brass corner brackets, leather straps, travel stickers & central wheel emblem
  put('paintedWood', block(1.18, 0.74, 0.68, 0.04).translate(0, 0.62, 0), {smooth: 35, ...DARK_TEAL})
  // Brass frame edges & leather straps
  for (const sx of [-0.57, 0.57]) {
    put('brass', block(0.06, 0.76, 0.7, 0.015).translate(sx, 0.62, 0), {smooth: 30, ...BRASS})
  }
  for (const sx of [-0.28, 0.28]) {
    put('wood', block(0.08, 0.76, 0.71, 0.015).translate(sx, 0.62, 0), {smooth: 35, ...LEATHER_BROWN})
    put('brass', block(0.11, 0.12, 0.04, 0.01).translate(sx, 0.72, 0.35), {smooth: 30, ...BRIGHT_GOLD})
  }
  // Golden Wonder Wheel emblem on the front face
  put('brass', cog(0.21, {teeth: 8, deep: 0.04, rim: 0.72, hub: 0.28, spokes: 6, tooth: 0.14}).translate(0, 0.61, 0.34), {smooth: 40, ...BRIGHT_GOLD})
  // Colorful travel stickers on trunk front
  put('enamel', block(0.18, 0.12, 0.015, 0.005).rotateZ(0.12).translate(-0.42, 0.56, 0.345), {a: '#e85838', b: '#8a2810', c: '#ffd068', rough: 0.35})
  put('enamel', block(0.15, 0.14, 0.015, 0.005).rotateZ(-0.15).translate(0.42, 0.54, 0.345), {a: '#38a8d8', b: '#185478', c: '#98e8ff', rough: 0.35})

  // Stacked plum leather suitcase & small brown valise on top
  put('wood', block(0.62, 0.32, 0.42, 0.04).rotateY(-0.08).translate(0.12, 1.15, -0.02), {smooth: 40, ...LEATHER_PLUM})
  put('brass', tube([[-0.08, 1.31, 0], [-0.05, 1.4, 0], [0.08, 1.4, 0], [0.11, 1.31, 0]], 0.018, {n: 6}).translate(0.12, 0, -0.02), {smooth: 45, ...BRIGHT_GOLD})
  put('wood', block(0.38, 0.2, 0.32, 0.03).rotateY(0.14).translate(-0.38, 1.09, 0.04), {smooth: 40, ...LEATHER_BROWN})
  // Extra brown suitcase stack resting right behind the cart
  put('wood', block(0.48, 0.46, 0.38, 0.035).rotateY(0.25).translate(0.82, 0.31, -0.18), {smooth: 40, ...LEATHER_BROWN})
  put('wood', block(0.42, 0.28, 0.32, 0.03).rotateY(-0.12).translate(0.8, 0.68, -0.18), {smooth: 40, ...LEATHER_BROWN})
}

function signInBarrel(s) {
  // Wooden stave barrel beside the dock worker with open sign-in book, brass bell/inkwell and crimson quill
  const bx = 3.58, bz = -5.28
  s.add('wood', turned([
    [0.32, 0], [0.36, 0.24], [0.37, 0.46], [0.35, 0.7], [0.33, 0.84], [0, 0.85],
  ], 14), {at: [bx, 0.06, bz], smooth: 35, ...WOOD_BARREL, along: 'y'})
  // Brass barrel hoops
  for (const hy of [0.16, 0.66, 0.8]) {
    s.add('brass', turned([[0.375, hy], [0.375, hy + 0.045]], 14), {at: [bx, 0.06, bz], smooth: 40, ...BRASS})
  }
  // Small red crest shield on front of barrel
  s.add('cloth', block(0.22, 0.28, 0.03, 0.01), {at: [bx + 0.16, 0.5, bz + 0.34], turn: [0, 0.42, 0], ...VELVET_RED})
  // Open cream sign-in book resting on top
  s.add('wood', block(0.56, 0.04, 0.42, 0.01), {at: [bx, 0.92, bz], turn: [0.06, 0.48, 0], ...LEATHER_BROWN})
  for (const side of [-1, 1]) {
    s.add('paper', block(0.25, 0.035, 0.38, 0.008), {
      at: [bx + side * 0.12 * cos(0.48), 0.955, bz - side * 0.12 * sin(0.48)],
      turn: [0.06, 0.48, -side * 0.12],
      a: '#faf0d6', b: '#b8a47c', c: '#ffffff', rough: 0.78,
    })
  }
  // Brass inkwell/bell & tall crimson quill feather
  s.add('brass', turned([[0.075, 0], [0.065, 0.09], [0.04, 0.15], [0, 0.17]], 10), {at: [bx - 0.18, 0.92, bz - 0.12], smooth: 45, ...BRIGHT_GOLD})
  s.add('cloth', tube([
    [bx + 0.24, 0.93, bz - 0.06],
    [bx + 0.32, 1.15, bz - 0.12],
    [bx + 0.44, 1.38, bz - 0.16],
  ], t => 0.012 + 0.045 * sin(t * PI), {n: 6}), {smooth: 45, ...HULL_CRIMSON})
}

function purpleBulbs(s) {
  // Foreground velvety purple ribbed alien bulb plants with dew drops and waxy green sprouting leaves (bottom-left of frame)
  const bulbs = [
    [1.08, 0.14, -2.18, 0.39],
    [1.76, 0.08, -2.02, 0.34],
  ]
  for (const [x, y, z, r] of bulbs) {
    s.add('velvet', ball(r, 3).scale(1.05, 0.96, 1.05), {at: [x, y, z], smooth: 60, ...BULB_PURPLE})
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU
      const pts = Array.from({length: 7}, (_, k) => {
        const th = -0.35 + (k / 6) * 1.45
        const rr = r * 1.02 * cos(th)
        return [x + rr * cos(a), y + r * 0.96 * sin(th), z + rr * sin(a)]
      })
      s.add('velvet', tube(pts, 0.03, {n: 5}), {smooth: 50, ...BULB_PURPLE})
    }
    for (let d = 0; d < 5; d++) {
      const a = 0.5 + d * 0.65
      s.add('glass', ball(0.02, 1), {
        at: [x + r * 0.95 * cos(a), y + r * (0.25 + 0.25 * (d % 2)), z + r * 0.95 * sin(a)],
        smooth: 50, a: '#e6f8ff', b: '#88c8d8', c: '#ffffff', k: [0.4, 0, 0, 0],
      })
    }
    for (let l = 0; l < 5; l++) {
      const a = (l / 5) * TAU + 0.35
      const pts = [
        [x, y + r * 0.84, z],
        [x + 0.26 * cos(a), y + r * 1.24, z + 0.26 * sin(a)],
        [x + 0.52 * cos(a), y + r * 1.06, z + 0.52 * sin(a)],
      ]
      s.add('leaf', tube(pts, t => 0.085 * sin(t * PI) + 0.014, {n: 6}), {smooth: 50, ...LEAF_GREEN})
    }
  }
}

function floatingRing(s) {
  // Floating striped turquoise-and-cream buoy ring with a wooden oar resting across it (lower-right water, u ~ 0.87, v ~ 0.77)
  const rx = 9.45, ry = 0.08, rz = 1.05
  s.add('cloth', ring(0.58, 0.19, {n: 22, m: 12}).rotateX(PI / 2), {
    at: [rx, ry, rz], smooth: 55, a: '#2a8c96', b: '#144c56', c: '#66c8ce', rough: 0.58,
  })
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.35
    s.add('cloth', turned([[0.2, -0.1], [0.205, 0], [0.2, 0.1]], 10).rotateZ(PI / 2).rotateY(a), {
      at: [rx + 0.58 * cos(a), ry, rz + 0.58 * sin(a)], smooth: 45, ...ROPE_TAN,
    })
  }
  const om = new T.Matrix4().compose(V(rx, ry + 0.2, rz), new T.Quaternion().setFromEuler(new T.Euler(0.05, 0.32, 0.06)), V(1, 1, 1))
  s.add('wood', tube([[-1.08, 0, 0], [0.98, 0, 0]], 0.032, {n: 8, straight: true}).applyMatrix4(om), {smooth: 45, ...WOOD_BARREL, along: 'x'})
  s.add('wood', block(0.54, 0.032, 0.18, 0.01).translate(-1.14, 0, 0).applyMatrix4(om), {smooth: 35, ...WOOD_BARREL, along: 'x'})
}

function quayFlowers(s) {
  // Lush dockside pink alien flowerbeds along the left terrace curb
  const spots = [
    [-0.2, 0.65, -9.8, 0.6], [1.4, 0.62, -10.1, 0.65], [3.2, 0.58, -10.2, 0.55],
    [5.2, 0.55, -10.2, 0.5], [7.5, 0.55, -10.2, 0.5], [1.9, 0.12, -8.5, 0.45],
  ]
  spots.forEach(([x, y, z, r], i) => flowerCluster(s, [x, y, z], r, i + 1))
}
