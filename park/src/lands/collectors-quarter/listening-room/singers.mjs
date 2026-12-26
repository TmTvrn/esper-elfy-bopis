// Four small round singing alien creatures perched on the front rim of the Pulse Garden base (green, red, magenta with headphones, amber-brown off-key).
import {Set3, T, V, turned, tube, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {BRASS, BRIGHT_GOLD, ENAMEL_NAVY, EYE_DARK, EYE_WHITE} from './looks.mjs'
import {FOUNTAIN_POS} from './fountain.mjs'

export const ready = true

export function build() {
  const s = new Set3('singers')
  const [fx, , fz] = FOUNTAIN_POS
  const specs = [
    {at: [fx - 0.36, 0.68, fz + 0.58], yaw: 0.25, r: 0.14, look: {a: '#78c828', b: '#34660c', c: '#d8ff72', rough: 0.36}, phones: false, offKey: false},
    {at: [fx - 0.1, 0.69, fz + 0.65], yaw: 0.15, r: 0.15, look: {a: '#d82e36', b: '#620c14', c: '#ff8a88', rough: 0.32}, phones: false, offKey: false},
    {at: [fx + 0.24, 0.7, fz + 0.64], yaw: 0.05, r: 0.155, look: {a: '#c82c86', b: '#580c3c', c: '#ff84cc', rough: 0.72}, phones: true, offKey: false},
    {at: [fx + 0.5, 0.67, fz + 0.48], yaw: -0.2, r: 0.135, look: {a: '#c87228', b: '#5e2e0a', c: '#ffbe68', rough: 0.52}, phones: false, offKey: true},
  ]
  for (const c of specs) singer(s, c)
  return {group: s.finish()}
}

function singer(s, {at, yaw, r, look, phones, offKey}) {
  const m = new T.Matrix4().compose(V(at), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Plump round body + two tiny feet
  put('skin', ball(r, 3).scale(1.06, 0.96, 0.98), {smooth: 60, ...look})
  for (const side of [-1, 1]) {
    put('cloth', ball(r * 0.28, 1).scale(1.1, 0.7, 1.3).translate(side * r * 0.42, -r * 0.85, r * 0.22), {smooth: 45, ...EYE_WHITE})
    // Expressive eyes
    put('eye', ball(r * 0.22, 2).translate(side * r * 0.38, r * 0.22, r * 0.82), {smooth: 55, ...EYE_DARK})
    // Twin antennae (unless wearing headphones)
    if (!phones) {
      put('skin', tube([[side * r * 0.28, r * 0.82, 0], [side * r * 0.45, r * 1.42, 0.04]], r * 0.09, {n: 6}), {smooth: 45, ...look})
      put('skin', ball(r * 0.16, 1).translate(side * r * 0.46, r * 1.48, 0.04), {smooth: 50, ...look})
    }
  }
  // Wide open singing mouth
  put('enamel', ball(r * 0.34, 2).scale(0.85, 1.15, 0.45).translate(0, -r * 0.14, r * 0.84), {smooth: 45, a: '#3a0c1c', b: '#18040c', c: '#882442'})
  // Mini brass & dark-enamel headphones on the magenta singer!
  if (phones) {
    put('brass', ring(r * 1.12, r * 0.09, {n: 18, m: 6, arc: PI}).translate(0, r * 0.1, 0), {smooth: 45, ...BRIGHT_GOLD})
    for (const side of [-1, 1]) {
      put('enamel', turned([[r * 0.34, 0], [r * 0.34, r * 0.16], [r * 0.24, r * 0.22], [0, 0.23 * r]], 12).rotateZ(side * -PI / 2).translate(side * r * 1.02, r * 0.08, 0), {smooth: 45, ...ENAMEL_NAVY})
    }
  }
  // Tiny golden off-key lightning note beside the amber-brown singer!
  if (offKey) {
    put('lamp', tube([[r * 1.1, r * 0.85, 0], [r * 1.45, r * 1.1, 0], [r * 1.25, r * 1.32, 0], [r * 1.65, r * 1.55, 0]], 0.012, {n: 5, straight: true}), {a: '#ffe048', b: '#c08810', c: '#ffffff', k: [1.5, 0, 0, 0]})
  }
}
