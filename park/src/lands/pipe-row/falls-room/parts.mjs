// Small things that several pieces of Goo Falls share: drops and strings of goo, broken rock, pipes with flanges, bolts, barred port lamps, dials, and the mark of the house.
import {T, V, block, hull, turned, slab, tube, ring, ball, warp, join, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOO, COPPER, GOLD, DARK_IRON, SOOT, CARD, SLOT, STRIPE} from './looks.mjs'

/** Always the same numbers for the same seed. r() gives 0..1, r(a, b) a number between a and b. */
export function dice(seed) {
  let n = seed * 7919 + 17
  return (a = 0, b = 1) => {
    n = (n * 16807 + 11) % 2147483647
    return a + (b - a) * (n / 2147483647)
  }
}
/** Where a shape goes that was made standing on +y (turned, bolts): its foot at `at`, its top along `dir`. For add(…, {matrix}). */
export const aim = (at, dir, up = [0, 1, 0]) => new T.Matrix4().compose(V(at), new T.Quaternion().setFromUnitVectors(V(up), V(dir).normalize()), V(1, 1, 1))
/** Puts a shape somewhere and gives it back, so that many can be joined. */
export const put = (g, at = [0, 0, 0], turn = [0, 0, 0], size = 1) => {
  const h = g.index ? g.toNonIndexed() : g.clone()
  h.deleteAttribute('normal')
  h.applyMatrix4(new T.Matrix4().compose(V(at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), Array.isArray(size) ? V(size) : V(size, size, size)))
  return h
}

// ---------------------------------------------------------------- goo
/** A run of goo that hangs down from 0: broad where it holds on, a thin neck, a heavy drop. r is the radius of the drop. */
export function drip(long, r = 0.05, {n = 9, wide = 2.2, bead = 0} = {}) {
  const p = [[0, -long], [r * 0.5, -long + r * 0.13], [r * 0.87, -long + r * 0.5], [r, -long + r], [r * 0.86, -long + r * 1.6], [r * 0.62, -long + r * 2.15], [r * 0.4, -long + r * 2.9], [r * 0.27, -long * 0.55]]
  if (bead) p.push([r * bead, -long * 0.44], [r * 0.3, -long * 0.34])
  p.push([r * 0.36, -long * 0.24], [r * wide * 0.45, -long * 0.1], [r * wide, 0.01], [0, r * 0.5])
  return turned(p.filter((q, i) => !i || q[1] > p[i - 1][1] - 1e-6 || i === p.length - 1), n)
}
/** Goo that sags from a to b, thick at both ends. */
export const sagging = (a, b, sag = 0.2, r = 0.05, {n = 8, steps = 14, thin = 0.35} = {}) =>
  tube(Array.from({length: 9}, (_, i) => [0, 1, 2].map(k => a[k] + ((b[k] - a[k]) * i) / 8 - (k === 1 ? sag * Math.sin((i / 8) * PI) : 0))), t => r * (thin + (1 - thin) * Math.abs(2 * t - 1) ** 1.6), {n, steps})
/** A bubble that sits behind glass or on a skin: half a ball toward +z. */
export const bubble = r => put(turned([[r, 0], [r * 0.72, r * 0.68], [0, r]], 9), [0, 0, 0], [PI / 2, 0, 0])
/** A flat puddle, 6 mm high at most, for places where guests walk. */
export function puddle(r, seed = 1, high = 0.006) {
  const d = dice(seed), a = Array.from({length: 7}, () => d(0.7, 1.15))
  const w = t => { const x = ((t / TAU) * 7 + 7) % 7, i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return a[i] * (1 - k) + a[(i + 1) % 7] * k }
  return warp(turned([[1, 0], [0.97, 0.6], [0.9, 0.95], [0, 1]], 21), (x, y, z) => { const k = r * w(Math.atan2(x, z) + PI); return [x * k, y * high, z * k] })
}
/** A skin of goo that has run down a side: thick where it starts, its lower edge pulled into arcs between the runs, a drop at the end of each. In the xy plane, top edge at y 0, back at z 0. */
export function smear(wide, long, thick = 0.03, seed = 1, {gap = 0.26, drop = 0.034} = {}) {
  const d = dice(seed), m = Math.max(2, Math.round(wide / gap)), at = [0], runs = []
  for (let i = 1; i < m; i++) at.push((i + d(-0.28, 0.28)) / m)
  at.push(1)
  const ends = at.map((u, i) => (i === 0 || i === m ? d(0.08, 0.3) : d(0.35, 0.8))), n = m * 7, rows = 6, pos = []
  const low = u => { let i = 0; while (i < m - 1 && u > at[i + 1]) i++; const f = (u - at[i]) / (at[i + 1] - at[i]), e = ends[i] * (1 - f) + ends[i + 1] * f; return e * (0.34 + 0.66 * Math.abs(2 * f - 1) ** 2.6) }
  const spot = (i, j) => {
    const u = i / n, a = (j / rows) * PI, v = 0.5 - 0.5 * Math.cos(a), l = long * 0.62 * low(u), side = Math.min(1, 6 * Math.min(u, 1 - u) + 0.15)
    return [(u - 0.5) * wide * (1 - 0.1 * v), 0.02 - (l + 0.02) * v, thick * Math.sin(a) ** 0.6 * side * (0.55 + 0.45 * Math.sin(u * 23 + seed) ** 2) + 0.004]
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const [a, b, c, e] = [spot(i, j), spot(i, j + 1), spot(i + 1, j + 1), spot(i + 1, j)]; pos.push(...a, ...b, ...c, ...a, ...c, ...e) }
  for (let i = 1; i < m; i++) { const q = drop * d(0.6, 1.15), l = long * d(0.3, 1) * (ends[i] + 0.2) * 0.8; runs.push(put(drip(l, q, {n: 8, wide: 0.9}), [(at[i] - 0.5) * wide * 0.92, -long * 0.62 * ends[i] + q * 2.4, thick * 0.35])) }
  return join([new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), ...runs])
}

// ---------------------------------------------------------------- rock
/** One broken slab of rock around 0, w x h x d, with a cut edge all around and a face that is never flat. */
export function boulder(w, h, d, seed) {
  const r = dice(seed), n = 4 + Math.floor(r(0, 2.4)), pts = [], turn = r(0, TAU)
  for (let i = 0; i < n; i++) {
    const a = turn + ((i + r(-0.28, 0.28)) / n) * TAU, x = (Math.cos(a) * w) / 2, z = (Math.sin(a) * d) / 2, lo = r(0.72, 1), hi = r(0.6, 1), k = r(0.7, 0.93)
    pts.push([x, (-h / 2) * lo * 0.78, z], [x * r(0.85, 1.02), (h / 2) * hi * 0.7, z * r(0.85, 1.02)], [x * k, (-h / 2) * lo, z * k], [x * k * 0.9, (h / 2) * hi, z * k * 0.9])
  }
  return hull(pts)
}
/** A stone tooth that hangs down from 0. */
export function tooth(r, long, seed) {
  const d = dice(seed), pts = [[d(-0.2, 0.2) * r, -long, d(-0.2, 0.2) * r]]
  for (let i = 0; i < 6; i++) {
    const a = ((i + d(-0.25, 0.25)) / 6) * TAU
    pts.push([Math.cos(a) * r, d(0, 0.1), Math.sin(a) * r], [Math.cos(a + 0.3) * r * d(0.5, 0.75), -long * d(0.3, 0.55), Math.sin(a + 0.3) * r * d(0.5, 0.75)])
  }
  return hull(pts)
}

// ---------------------------------------------------------------- metalwork
/** A domed bolt on +y. */
export const bolt = (r = 0.016, n = 6) => turned([[r * 1.3, 0], [r * 1.22, r * 0.3], [r * 0.85, r * 0.95], [0, r * 1.15]], n)
/** A small rivet on +y, for long rows. */
export const rivet = (r = 0.012) => turned([[r, 0], [r * 0.8, r * 0.55], [0, r * 0.8]], 6)
/** A band around a pipe of radius r, `wide` along +y, with a lip on both sides. */
export const band = (r, wide = 0.1, thick = 0.025, n = 16) =>
  turned([[r * 0.96, -wide / 2], [r + thick * 1.15, -wide / 2 + thick * 0.2], [r + thick * 1.25, -wide * 0.27], [r + thick * 0.72, -wide * 0.2], [r + thick * 0.72, wide * 0.2], [r + thick * 1.25, wide * 0.27], [r + thick * 1.15, wide / 2 - thick * 0.2], [r * 0.96, wide / 2]], n)
/** The flange where two pipes meet: two thick discs with bolts all around. */
export const flange = (r, {n = 16, bolts = 8, wide = 0.1, out = 0.06} = {}) => {
  const R = r + out, h = wide / 2, disc = [[r * 0.96, -h * 1.5], [r + out * 0.35, -h], [R - 0.008, -h], [R, -h * 0.75], [R, -h * 0.16], [R - 0.014, 0], [R, h * 0.16], [R, h * 0.75], [R - 0.008, h], [r + out * 0.35, h], [r * 0.96, h * 1.5]]
  const b = Array.from({length: bolts}, (_, i) => { const a = (i / bolts) * TAU + 0.2, q = r + out * 0.68; return [[q * Math.sin(a), h, q * Math.cos(a)], [0, 0, 0]] })
  return join([turned(disc, n), ...b.flatMap(([p]) => [put(rivet(out * 0.24), p), put(rivet(out * 0.24), [p[0], -h, p[2]], [PI, 0, 0])])])
}
/** Adds a pipe through `points` with bends of its own; flanges and bands sit at the given parts (0..1) of its length. */
export function pipe(s, points, r, look, {n = 14, bands = [], flanges = [], metal = COPPER, steps, wide = 0.1, material = 'enamel', smooth = 46, into} = {}) {
  s.add(material, tube(points, r, {n, steps, straight: !steps && points.length > 4}), {...look, smooth, along: 'uv', into})
  const c = new T.CatmullRomCurve3(points.map(p => V(p)), false, 'centripetal')
  for (const [list, make] of [[bands, () => band(r, wide, r * 0.16 + 0.006, n + 2)], [flanges, () => flange(r, {n: n + 2, out: 0.03 + r * 0.22, wide: wide * 1.1})]])
    for (const t of list) s.add('brass', make(), {matrix: aim(c.getPointAt(t).toArray(), c.getTangentAt(t).toArray()), ...metal, smooth: 40, into})
  return c
}
/** A bar bent to `points`, all corners rounded by `r`. */
export function rounded(points, r = 0.12, k = 3) {
  const out = [], P = points.map(p => V(p))
  P.forEach((p, i) => {
    if (!i || i === P.length - 1) return out.push(p.toArray())
    const a = P[i - 1].clone().sub(p), b = P[i + 1].clone().sub(p), q = Math.min(r, a.length() * 0.48, b.length() * 0.48)
    a.setLength(q).add(p), b.setLength(q).add(p)
    for (let j = 0; j <= k; j++) { const t = j / k; out.push(a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(p, 2 * t * (1 - t)).addScaledVector(b, t * t).toArray()) }
  })
  return out
}
/** A plate with rounded corners in the xy plane, w x h around 0. */
export const roundRect = (w, h, r, k = 2) => {
  const out = []
  for (const [x, y, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= k; i++) { const t = ((a + i / k) * PI) / 2; out.push([x * (w / 2 - r) + r * Math.cos(t), y * (h / 2 - r) + r * Math.sin(t)]) }
  return out
}
/** A chain of oval links from a to b that sags. */
export function chain(a, b, sag = 0.1, link = 0.05, r = 0.007) {
  const at = t => V(0, 1, 2).set(...[0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t - (k === 1 ? sag * Math.sin(t * PI) : 0))), n = Math.max(2, Math.round(V(a).distanceTo(V(b)) / link)), out = []
  for (let i = 0; i < n; i++) {
    const p = at(i / n), q = at((i + 1) / n), g = put(ring(link * 0.42, r, {n: 6, m: 3}), [0, 0, 0], [0, (i % 2) * (PI / 2), 0], [0.62, 1.45, 0.62])
    g.applyMatrix4(aim(p.clone().add(q).multiplyScalar(0.5).toArray(), q.sub(p).toArray()))
    out.push(g)
  }
  return join(out)
}
/** A round lamp behind bars, looking along +z from 0. The lens is a lamp and gets its halo by itself. */
export function portLamp(s, r, matrix, {into, bars = 3, body = COPPER} = {}) {
  const f = {matrix, into}, up = [PI / 2, 0, 0]
  s.add('brass', turned([[r * 1.34, 0], [r * 1.34, 0.025], [r * 1.24, 0.052], [r * 1.08, 0.058], [r * 0.97, 0.02]], 18), {turn: up, ...f, ...body, smooth: 40})
  for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * TAU; s.add('brass', rivet(r * 0.1), {at: [Math.sin(a) * r * 1.22, Math.cos(a) * r * 1.22, 0.05], turn: up, ...f, ...GOLD, smooth: 40}) }
  s.add('lamp', turned([[r, 0.012], [r * 0.9, 0.028], [0, 0.05]], 16), {turn: up, ...f, ...SLOT, smooth: 60})
  for (let i = 0; i < bars; i++) {
    const x = ((i + 1) / (bars + 1)) * 2 - 1, h = Math.sqrt(1 - x * x) * r * 2.06
    s.add('steel', block(r * 0.14, h, 0.034, 0.008), {at: [x * r, 0, 0.052], ...f, ...DARK_IRON, smooth: 40})
  }
}
/** A dial that looks along +z from 0. Its hand is a part of its own, called `name`, if one is given. */
export function dial(s, r, at, turn, {name, angle = 0.8, deep = 0.16, seed = 1} = {}) {
  const m = new T.Matrix4().compose(V(at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), V(1, 1, 1)), up = [PI / 2, 0, 0], f = {matrix: m}
  s.add('enamel', turned([[0, -deep], [r * 0.72, -deep], [r * 0.95, -deep * 0.75], [r * 1.02, -0.02], [r * 1.02, 0]], 26), {turn: up, ...f, ...SOOT, smooth: 40})
  s.add('brass', turned([[r * 1.0, -0.03], [r * 1.12, -0.025], [r * 1.15, 0.01], [r * 1.1, 0.045], [r * 0.98, 0.055], [r * 0.9, 0.035], [r * 0.87, 0.0]], 28), {turn: up, ...f, ...COPPER, smooth: 40})
  s.add('paper', turned([[r * 0.9, 0.004], [0, 0.005]], 26), {turn: up, ...f, ...CARD, smooth: 40})
  const ticks = []
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, big = i % 3 === 0; ticks.push(put(block(r * (big ? 0.055 : 0.03), r * (big ? 0.17 : 0.11), 0.004, 0.001), [Math.sin(a) * r * 0.72, Math.cos(a) * r * 0.72, 0.008], [0, 0, -a])) }
  s.add('enamel', join(ticks), {...f, ...SOOT, smooth: 40})
  const hands = [[0.62, 0.05, STRIPE.a], [0.4, 0.065, SOOT.a]]
  hands.forEach(([l, w, a], i) => {
    const g = slab([[-w * r, -r * 0.14], [w * r, -r * 0.14], [w * r * 0.75, l * r * 0.8], [0, l * r], [-w * r * 0.75, l * r * 0.8]], 0.007, 0.002)
    if (name && !i) {
      const p = s.part(name, at)
      p.rotation.set(...turn, 'YXZ')
      s.add('enamel', g, {into: name, at: [0, 0, 0.014], a, b: '#2a0a0a', c: a, wear: 0})
    } else s.add('enamel', g, {at: [0, 0, 0.014 + i * 0.008], turn: [0, 0, i ? angle * -1.9 : angle], ...f, a, b: '#2a0a0a', c: a, wear: 0})
  })
  s.add('brass', turned([[r * 0.1, 0.01], [r * 0.09, 0.036], [0, 0.044]], 10), {turn: up, ...f, ...GOLD, smooth: 40})
  s.add('glass', turned([[r * 0.9, 0.034], [r * 0.6, 0.062], [0, 0.076]], 20), {turn: up, ...f, a: '#fff6dc', c: '#ffffff', k: [0.05], smooth: 60})
}

/** Steam that rises from a loose joint at `at`: one soft sheet that always turns toward the guest. It lights nothing. */
export function steam(at, wide = 0.9, high = 1.4, power = 0.2, tint = '#9ea899') {
  const m = new T.Mesh(
    new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
    new T.ShaderMaterial({
      name: 'steam', transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      uniforms: {uTime: {value: 0}, uSize: {value: new T.Vector3(wide, high, power)}, uTint: {value: new T.Color(tint)}},
      vertexShader: `uniform vec3 uSize;varying vec2 vU;
        void main(){vU=uv;vec4 c=modelMatrix*vec4(0.,0.,0.,1.);vec3 e=cameraPosition-c.xyz;vec3 side=normalize(vec3(e.z,0.,-e.x));c.xyz+=side*position.x*uSize.x+vec3(0.,position.y*uSize.y,0.);gl_Position=projectionMatrix*viewMatrix*c;}`,
      fragmentShader: `uniform float uTime;uniform vec3 uSize,uTint;varying vec2 vU;
        float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
        float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float fb(vec2 p){return .5*n(p)+.27*n(p*2.1+3.)+.15*n(p*4.3+7.)+.08*n(p*8.7);}
        void main(){float y=vU.y,x=(vU.x-.5)*2.;vec2 q=vec2(x*1.6,y*3.-uTime*.35);x+=(fb(q*.8+9.)-.5)*1.1*y;float body=1.-smoothstep(.0,.14+.62*sqrt(y),abs(x));
          float a=body*smoothstep(.28,.72,fb(q*1.7+fb(q*2.)*1.2))*smoothstep(0.,.08,y)*pow(1.-y,1.3);gl_FragColor=vec4(uTint*1.65*a*uSize.z,1.);}`,
    }),
  )
  m.name = 'steam'
  m.position.set(...at)
  m.frustumCulled = false
  m.userData.moving = true
  return m
}

/** A ribbon of warm air that winds up through `points`: only its edges can be seen. It lights nothing. */
export function wisp(points, r = 0.035, power = 0.5, tint = '#6aa4c4') {
  const g = tube(points, t => r * (0.35 + 0.65 * Math.sin(Math.PI * t) ** 0.5), {n: 10, steps: 90})
  g.computeVertexNormals()
  const m = new T.Mesh(g, new T.ShaderMaterial({
    name: 'wisp', transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: {uTime: {value: 0}, uTint: {value: new T.Color(tint).multiplyScalar(power)}},
    vertexShader: `uniform float uTime;varying vec3 vN,vE;varying float vY;void main(){vec3 q=position;vY=q.y;q.x+=.02*sin(q.y*5.+uTime*.8);vec4 w=modelMatrix*vec4(q,1.);vN=mat3(modelMatrix)*normal;vE=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float uTime;uniform vec3 uTint;varying vec3 vN,vE;varying float vY;void main(){float f=1.-abs(dot(normalize(vN),normalize(vE)));gl_FragColor=vec4(uTint*(.16+.9*smoothstep(.25,.95,f))*(.6+.4*sin(vY*3.-uTime*.6)),1.);}`,
  }))
  m.name = 'wisp', m.userData.moving = true
  return m
}

// ---------------------------------------------------------------- the mark of the house
/** The goo splat: a round body, six short drips around it, two feelers with balls and two eyes. A flat outline with holes for the eyes, `size` high; it stands in the xy plane around 0. */
export function splat(size = 1, depth = size * 0.04, {eyes = true} = {}) {
  const R = 0.27, out = [], limb = [[0.38, 0.27, 0.075], [1.25, 0.15, 0.06], [2.05, 0.18, 0.066], [2.78, 0.17, 0.058], [-2.78, 0.21, 0.07], [-2.05, 0.15, 0.056], [-1.25, 0.18, 0.066], [-0.38, 0.3, 0.075]]
  const on = (a, q) => [Math.sin(a) * q, Math.cos(a) * q]
  limb.forEach(([a, l, b], i) => {
    const neck = b * 0.42, side = [Math.cos(a), -Math.sin(a)], w = neck / R, tip = on(a, R + l - b)
    const p = (q, k) => { const [x, y] = on(a, q); return [x + side[0] * k, y + side[1] * k] }
    out.push(on(a - w * 2.6, R), p(R * 1.1, -neck * 1.15), p(R + (l - b) * 0.55, -neck * 0.85))
    for (let j = 0; j <= 5; j++) { const t = (j / 5 - 0.5) * 1.68 * PI, [x, y] = [Math.sin(t) * b, Math.cos(t) * b]; out.push([tip[0] + side[0] * x + Math.sin(a) * y, tip[1] + side[1] * x + Math.cos(a) * y]) }
    out.push(p(R + (l - b) * 0.55, neck * 0.85), p(R * 1.1, neck * 1.15), on(a + w * 2.6, R))
    const next = limb[(i + 1) % limb.length], to = next[0] - ((next[2] * 0.42) / R) * 2.6 + (i === 7 ? 0 : i === 3 ? TAU : 0), from = a + w * 2.6 + 0
    if (to - from > 0.25) out.push(on((from + to) / 2, R * 0.985))
  })
  const k = size / 1.04, holes = eyes ? [[-0.085, 0.03, 0.05], [0.095, 0.045, 0.04]].map(([x, y, r]) => Array.from({length: 9}, (_, i) => [k * (x + r * Math.cos((-i / 9) * TAU)), k * (y + r * Math.sin((-i / 9) * TAU))])) : []
  return slab(out.map(([x, y]) => [x * k, y * k - size * 0.02]).reverse(), depth, depth > 0.0065 ? Math.min(0.004, depth * 0.3) : 0, {holes})
}
export {GOO, block, hull, turned, slab, tube, ring, ball, warp, join, T, V, PI, TAU}
