// Painting tools for floors: drawing on a repeating tile, the reflection map and the night shader.
import {LANDS} from '../../core/lands.mjs'
import * as T from 'three'
import {mix} from '../../core/prop-kit.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {PI, tau} from '../../core/math.mjs'
import {cachedColor} from '../../core/colors.mjs'

export {PI, tau}
export const {sin, cos} = Math
export const TILE = 6,
  PX = 1024,
  SPRING = [0, 28]
export const landOf = k => (LANDS[k] ? k : 'tide')
export {cachedColor as rgb}
export const tone = (c, d) => (d > 0 ? mix(c, '#fff2e0', d) : mix(c, '#120a1e', -d))
// ---------------------------------------------------------------- night and sheen, patched into the standard shaders
export const uNight = {value: 0}

/** Night view. Call whenever the viewer's Night toggle changes, then redraw. */
export function night(on) {
  uNight.value = +on
}
// The colour of the polish on each land's stone: its own light, not the sun's gold.
export const SHEEN = {
  tide: '#8288e8',
  star: '#a48cf0',
  pipe: '#b4a8d0',
  dig: '#d89488',
  yard: '#a4c4e0',
  market: '#ffb098',
  clock: '#e8c088',
  collect: '#b894e8',
  midway: '#9a58f0',
  paper: '#ffb0a8',
  cloud: '#d4b0f0',
  orchard: '#c4dce0',
  crew: '#c4dcf4',
  under: '#bcd8e4',
}
const unit = c => {
  const q = cachedColor(c),
    l = 0.2126 * q.r + 0.7152 * q.g + 0.0722 * q.b
  return new T.Vector3(q.r / l, q.g / l, q.b / l)
}

// sheen: tint of the highlight on stone (metal keeps its own). glow: the emissive map is lamplight and stays lit at
// night. inlay: how much of the whole material counts as an inlay at night.
export function nightly(mat, {sheen = '#b8b0d8', glow = 0, inlay = 0, patch, key = ''} = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, {uNight, uSheen: {value: unit(sheen)}, uGlow: {value: glow}, uInlay: {value: inlay}})
    s.fragmentShader =
      'uniform float uNight,uGlow,uInlay;\nuniform vec3 uSheen;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `{
    const vec3 Y=vec3(0.2126,0.7152,0.0722);
    float metal=smoothstep(0.2,0.55,metalnessFactor);
    vec3 base=diffuseColor.rgb; float bl=max(dot(base,Y),1e-4);
    vec3 diff=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
    diff=mix(diff, base*(dot(diff,Y)/bl)*(1.0-metalnessFactor), 0.7);     // warm lamps may brighten stone, not brown it
    vec3 spec=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
    float sl=dot(spec,Y), cap=0.012+0.2*bl;                              // the sheen stays a small share of a dark stone
    vec3 shine=mix(uSheen*(cap*sl/(cap+sl)), spec, metal);
    vec3 day=diff+shine+totalEmissiveRadiance;
    vec3 deep=max(vec3(0.0),mix(vec3(bl),base,1.45));
    vec3 dark=deep*0.085 + shine*0.12 + reflectedLight.directDiffuse*0.2 + deep*max(metal,uInlay)*0.42 + totalEmissiveRadiance*uGlow*1.5;
    outgoingLight=mix(day,dark,uNight*0.25);                             // the park's own lamps already make the night
   }
   #include <opaque_fragment>`,
      )
    patch?.(s)
  }
  mat.customProgramCacheKey = () => 'night' + key
  mat.userData.rigid = true
  return mat
}
// ---------------------------------------------------------------- reflection map: warm lamps on dark violet
let env

export function envMap() {
  if (env) return env
  const W = 256,
    H = 128,
    data = new Uint16Array(W * H * 4),
    lamps = []
  for (let i = 0; i < 46; i++) {
    const az = randomAt2Offset(i, 1) * tau,
      el = 0.07 + randomAt2Offset(i, 2) ** 1.7 * 1.05,
      c = cachedColor(['#ffd27a', '#ffb24a', '#ffe8b5', '#ffd9a0', '#ff9ec4', '#8fe4f0'][i % 11 === 0 ? 5 : i % 7 === 0 ? 4 : i % 4])
    lamps.push([cos(el) * cos(az), sin(el), cos(el) * sin(az), c, i < 18 ? 0.085 : 0.045, i < 18 ? 16 : 11])
  }
  const zen = cachedColor('#1b1033'),
    hor = cachedColor('#3e2860'),
    low = cachedColor('#24153a')
  for (let y = 0; y < H; y++) {
    const el = ((y + 0.5) / H - 0.5) * PI
    for (let x = 0; x < W; x++) {
      const az = ((x + 0.5) / W - 0.5) * tau,
        d = [cos(el) * cos(az), sin(el), cos(el) * sin(az)]
      const a = el > 0 ? hor : low,
        t = el > 0 ? Math.min(1, el / 0.9) : Math.min(1, -el / 0.3),
        b = el > 0 ? zen : low
      const p = [a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t]
      for (const [lx, ly, lz, c, r, k] of lamps) {
        const q = 2 - 2 * (d[0] * lx + d[1] * ly + d[2] * lz)
        if (q > r * r * 6) continue
        const f = k * Math.exp(-q / (r * r))
        p[0] += c.r * f
        p[1] += c.g * f
        p[2] += c.b * f
      }
      const i = (y * W + x) * 4
      for (let j = 0; j < 3; j++) data[i + j] = T.DataUtils.toHalfFloat(p[j])
      data[i + 3] = T.DataUtils.toHalfFloat(1)
    }
  }
  env = new T.DataTexture(data, W, H, T.RGBAFormat, T.HalfFloatType)
  env.mapping = T.EquirectangularReflectionMapping
  env.magFilter = env.minFilter = T.LinearFilter
  env.needsUpdate = true
  return env
}
// ---------------------------------------------------------------- painter: colour canvas plus a roughness/metal canvas
// kinds are [roughness, metalness]; they go in the green and blue channels of the second canvas.
const KIND = {
  stone: [0.37, 0.02],
  joint: [0.8, 0],
  metal: [0.24, 0.7],
  paint: [0.42, 0.05],
  matte: [0.66, 0],
  soft: [0.55, 0.02],
  wet: [0.27, 0.08],
}
const kindStyle = k => {
  const [r, m] = KIND[k] || KIND.stone
  return `rgb(0,${(r * 255) | 0},${(m * 255) | 0})`
}

export function painter(size = PX) {
  const make = () => {
    const c = document.createElement('canvas')
    c.width = c.height = size
    return c
  }
  const a = make(),
    m = make(),
    g = a.getContext('2d'),
    h = m.getContext('2d')
  const both = fn => {
    fn(g, false)
    fn(h, true)
  }
  const P = {
    a,
    m,
    g,
    size,
    // Draw at all nine wraps so that anything crossing an edge comes back on the other side.
    wrap(fn) {
      for (const dx of [-size, 0, size])
        for (const dy of [-size, 0, size]) {
          both((c, isM) => {
            c.save()
            c.translate(dx, dy)
            fn(c, isM)
            c.restore()
          })
        }
    },
    wipe(color, kind) {
      both((c, isM) => {
        c.fillStyle = isM ? kindStyle(kind) : color
        c.fillRect(0, 0, size, size)
      })
    },
    fill(c, isM, path, color, kind = 'stone') {
      c.fillStyle = isM ? kindStyle(kind) : color
      c.fill(path)
    },
    line(c, isM, path, color, w, kind = 'metal', dash) {
      c.strokeStyle = isM ? kindStyle(kind) : color
      c.lineWidth = w
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.setLineDash(dash || [])
      c.stroke(path)
      c.setLineDash([])
    },
    // One stone: its own tone, a joint round it, a lit edge top left and a shaded edge bottom right, a little figure inside.
    stone(c, isM, path, color, joint, {jw = 6, edge = 5, kind = 'stone', fig = 0, seed = 0, w = 160} = {}) {
      P.fill(c, isM, path, color, kind)
      if (!isM) {
        c.save()
        c.clip(path)
        if (fig) {
          // soft clouding and fine flecks, the polish that makes a slab read as stone
          const [x0, y0] = P.at(seed)
          for (let i = 0; i < fig; i++) {
            const x = x0 + (randomAt2Offset(seed, i) - 0.5) * w,
              y = y0 + (randomAt2Offset(seed, i + 31) - 0.5) * w,
              r = w * (0.12 + 0.3 * randomAt2Offset(seed, i + 7)),
              gr = c.createRadialGradient(x, y, 0, x, y, r),
              l = i % 2 ? '255,230,235' : '20,8,35'
            gr.addColorStop(0, `rgba(${l},.13)`)
            gr.addColorStop(1, `rgba(${l},0)`)
            c.fillStyle = gr
            c.fillRect(x - r, y - r, r * 2, r * 2)
          }
        }
        c.lineJoin = 'miter'
        c.translate(edge, edge)
        c.strokeStyle = 'rgba(255,236,220,.30)'
        c.lineWidth = edge * 2
        c.stroke(path)
        c.translate(-edge * 2, -edge * 2)
        c.strokeStyle = 'rgba(16,6,30,.34)'
        c.stroke(path)
        c.restore()
      }
      P.line(c, isM, path, joint, jw, 'joint')
    },
    pos: [0, 0],
    at() {
      return P.pos
    },
    speck(n, colors, r0, r1, seed = 1, kind) {
      for (let i = 0; i < n; i++) {
        const x = randomAt2Offset(i, seed) * size,
          y = randomAt2Offset(i, seed + 1) * size,
          r = r0 + (r1 - r0) * randomAt2Offset(i, seed + 2) ** 2
        P.wrap((c, isM) => {
          if (isM && !kind) return
          const p = new Path2D()
          p.ellipse(x, y, r, r * (0.5 + 0.5 * randomAt2Offset(i, seed + 3)), randomAt2Offset(i, seed + 4) * PI, 0, tau)
          P.fill(c, isM, p, colors[i % colors.length], kind)
        })
      }
    },
  }
  return P
}
export const poly = pts => {
  const p = new Path2D()
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)))
  p.closePath()
  return p
}
export const open = pts => {
  const p = new Path2D()
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)))
  return p
}
export const rr = (x, y, w, h, r) => {
  const p = new Path2D()
  p.roundRect(x, y, w, h, r)
  return p
}
export const circ = (x, y, r) => {
  const p = new Path2D()
  p.arc(x, y, r, 0, tau)
  return p
}
export const star = (x, y, n, R, r, turn = 0) =>
  poly(
    Array.from({length: n * 2}, (_, i) => {
      const a = turn + (i * PI) / n - PI / 2,
        q = i % 2 ? r : R
      return [x + q * cos(a), y + q * sin(a)]
    }),
  )
// Stone with figure needs its centre; this sets it and draws.
export const slab = (P, c, isM, path, cx, cy, color, joint, o = {}) => {
  P.pos = [cx, cy]
  P.stone(c, isM, path, color, joint, {fig: 5, ...o})
}

// Voronoi cells on a torus, for slate and river stones.
// nx = 0 scatters ny seeds at random (kept apart), which breaks up the honeycomb look for cracked slate.
export function cells(nx, ny, jitter, seed) {
  const S = []
  if (nx) {
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++)
        S.push([
          ((i + 0.5 + (randomAt2Offset(i + seed, j) - 0.5) * jitter + (j % 2) * 0.5) * PX) / nx,
          ((j + 0.5 + (randomAt2Offset(i, j + seed) - 0.5) * jitter) * PX) / ny,
        ])
  } else
    for (let n = 0; S.length < ny && n < 4000; n++) {
      const x = randomAt2Offset(n, seed) * PX,
        y = randomAt2Offset(seed, n) * PX,
        wrap = d => Math.min(Math.abs(d), PX - Math.abs(d))
      if (S.every(([u, v]) => Math.hypot(wrap(u - x), wrap(v - y)) > 84)) S.push([x, y])
    }
  return S.map(([x, y], k) => {
    let P = [[x - 300, y - 300], [x + 300, y - 300], [x + 300, y + 300], [x - 300, y + 300]]
    for (let m = 0; m < S.length; m++)
      for (const dx of [-PX, 0, PX])
        for (const dy of [-PX, 0, PX]) {
          const u = S[m][0] + dx,
            v = S[m][1] + dy
          if ((m === k && !dx && !dy) || Math.hypot(u - x, v - y) > 600) continue
          const ax = u - x,
            ay = v - y,
            h = (ax * ax + ay * ay) / 2,
            side = p => (p[0] - x) * ax + (p[1] - y) * ay - h,
            out = []
          for (let i = 0; i < P.length; i++) {
            const a = P[i],
              b = P[(i + 1) % P.length],
              s = side(a),
              t = side(b)
            if (s <= 0) out.push(a)
            if (s * t < 0) {
              const f = s / (s - t)
              out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])
            }
          }
          P = out
        }
    return {x, y, pts: P}
  })
}
// Kinks every long edge. The kink depends only on where the edge is (modulo the tile), so neighbours still fit.
export const ragged = pts =>
  pts.flatMap((a, i) => {
    const b = pts[(i + 1) % pts.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (l < 60) return [a]
    const mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2,
      u = Math.round(((mx % PX) + PX) % PX),
      v = Math.round(((my % PX) + PX) % PX)
    return [a, [mx + (randomAt2Offset(u, v) - 0.5) * 38, my + (randomAt2Offset(v, u + 5) - 0.5) * 38]]
  })

export function both(P, fn) {
  for (const dx of [-PX, 0, PX])
    for (const dy of [-PX, 0, PX]) {
      P.g.save()
      P.g.translate(dx, dy)
      fn(P.g, false)
      P.g.restore()
      const h = P.m.getContext('2d')
      h.save()
      h.translate(dx, dy)
      fn(h, true)
      h.restore()
    }
}

export function texture(canvas, srgb) {
  const t = new T.CanvasTexture(canvas)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  if (srgb) t.colorSpace = T.SRGBColorSpace
  return t
}
export const ring = (n, fn) => {
  for (let i = 0; i < n; i++) fn((i * tau) / n, i, ((i + 1) * tau) / n)
}
export const at = (r, a, y) => [r * cos(a), y, r * sin(a)]
// Each land: (m, v, L) draws variant v (0 or 1, laid as a chequer). Cell spans -1.5..1.5.
export const h = 1.5
