// Water and crystal of the spring: faceted shapes that catch the light, and bands of rising water.
import * as T from 'three'
import {time} from '../../core/clock.mjs'
import {V} from '../../core/scene-context.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {ramp} from '../../core/colors.mjs'
import {lerp} from '../../core/curves.mjs'

// ---------------------------------------------------------------- crystal and water
// Facets are painted by the way they face, then a shader adds a pale rim and, on water, light that climbs.
export function gemMaterial({flow = false, opacity = 1, rim = 0.5} = {}) {
  const m = new T.MeshBasicMaterial({vertexColors: true, transparent: opacity < 1, opacity, side: T.DoubleSide})
  m.onBeforeCompile = s => {
    s.uniforms.uTime = time
    s.vertexShader =
      (flow ? 'attribute vec2 aFlow; varying vec2 vFlow;\n' : '') +
      'varying vec3 vEye;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n vEye=mvPosition.xyz;' + (flow ? ' vFlow=aFlow;' : ''),
      )
    s.fragmentShader =
      'uniform float uTime; varying vec3 vEye;\n' +
      (flow ? 'varying vec2 vFlow;\n' : '') +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    vec3 nn=normalize(cross(dFdx(vEye),dFdy(vEye))), vv=normalize(-vEye);
    float ed=1.-abs(dot(nn,vv));
    diffuseColor.rgb+=vec3(.16,.62,.78)*pow(ed,2.4)*${rim.toFixed(2)};
    ${
      flow
        ? `float a=vFlow.y*9.42+.9*sin(vFlow.x*1.9-uTime*.7), up=vFlow.x*2.2-uTime*1.5;
    float st=smoothstep(.72,1.,sin(a+sin(up*.6)*1.3))*(.55+.45*sin(up+vFlow.y*4.));
    float bub=smoothstep(.93,1.,sin(vFlow.x*7.-uTime*3.+vFlow.y*11.)*sin(vFlow.y*23.));
    diffuseColor.rgb+=vec3(.22,.46,.5)*max(st,0.)+vec3(.5,.62,.6)*bub;`
        : ''
    }`,
      )
  }
  m.customProgramCacheKey = () => 'gem' + flow + rim
  return m
}
export const LIGHT = new T.Vector3(-0.45, 0.72, 0.55).normalize()
// Triangles with painted facets. ink(n, centre, hash) gives a colour; flow is one [along,across] per corner.
export class Gem {
  constructor() {
    this.p = []
    this.c = []
    this.f = []
    this.k = 0
    this.M = null
  }
  // Points inside fn are given about (x,y,z) and turned by ang, as in the kit builder.
  at(x, y, z, ang, fn, s = 1) {
    const was = this.M,
      m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ang, 0)), new T.Vector3(s, s, s))
    this.M = was ? was.clone().multiply(m) : m
    fn(this)
    this.M = was
    return this
  }
  tri(a, b, c, ink, fa, fb, fc) {
    const A = V(...a),
      B = V(...b),
      C = V(...c)
    if (this.M) for (const v of [A, B, C]) v.applyMatrix4(this.M)
    const n = new T.Vector3().subVectors(B, A).cross(new T.Vector3().subVectors(C, A)).normalize(),
      mid = A.clone().add(B).add(C).divideScalar(3)
    const k = ink(n, mid, randomAt2Offset(this.k++, 3))
    for (const v of [A, B, C]) {
      this.p.push(v.x, v.y, v.z)
      this.c.push(k.r, k.g, k.b)
    }
    if (fa) this.f.push(...fa, ...fb, ...fc)
    return this
  }
  quad(a, b, c, d, ink, fa, fb, fc, fd) {
    this.tri(a, b, c, ink, fa, fb, fc)
    return this.tri(a, c, d, ink, fa, fc, fd)
  }
  mesh(mat, name) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3))
    if (this.f.length) g.setAttribute('aFlow', new T.Float32BufferAttribute(this.f, 2))
    g.computeVertexNormals()
    const m = new T.Mesh(g, mat)
    m.name = name
    return m
  }
}
export const COBALT = ['#1a0f5c', '#1d1f9a', '#2436cf', '#2f5cf0', '#4f8dff', '#9fd6ff']
const WATER = ['#0f2f9e', '#1450cf', '#1c84e6', '#2fbdf0', '#74ecee', '#d2fff4']

// A broad ribbon of water along pts (each {p:[x,y,z], w, side:[x,y,z] unit, th}). Lens section, bright lips.
export function ribbon(gem, pts, {tone = t => 0.5, seed = 0} = {}) {
  const S = [[-1, 0], [-0.55, 0.8], [0, 1], [0.55, 0.8], [1, 0], [0.55, -0.8], [0, -1], [-0.55, -0.8]],
    rows = []
  let along = 0
  pts.forEach((q, i) => {
    const a = pts[Math.max(0, i - 1)].p,
      b = pts[Math.min(pts.length - 1, i + 1)].p,
      tan = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
    const sd = new T.Vector3(...q.side).addScaledVector(tan, -tan.dot(new T.Vector3(...q.side))).normalize(),
      nn = new T.Vector3().crossVectors(sd, tan).normalize()
    if (i) along += Math.hypot(...q.p.map((v, k) => v - pts[i - 1].p[k]))
    rows.push({
      a: along,
      v: S.map(([u, v], j) => {
        const jt = 1 + (randomAt2Offset(i * 8 + j, seed) - 0.5) * 0.16
        return [0, 1, 2].map(k => q.p[k] + ((sd.getComponent(k) * u * q.w) / 2) * jt + ((nn.getComponent(k) * v * q.th) / 2) * jt)
      }),
    })
  })
  const L = along || 1
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8,
        A = rows[i],
        B = rows[i + 1],
        t = (A.a + B.a) / 2 / L,
        lip = j === 0 || j === 3 || j === 4 || j === 7
      const ink = (n, p, h) => ramp(WATER, tone(t) + (lip ? 0.2 : -0.05) + (h - 0.5) * 0.3 + 0.27 * n.dot(LIGHT))
      const f = (R, m) => [R.a, S[m][0]]
      if ((i + j) % 2) gem.quad(A.v[j], A.v[k], B.v[k], B.v[j], ink, f(A, j), f(A, k), f(B, k), f(B, j))
      else gem.quad(A.v[k], B.v[k], B.v[j], A.v[j], ink, f(A, k), f(B, k), f(B, j), f(A, j))
    }
  for (const [R, d] of [[rows[0], 0], [rows.at(-1), 1]])
    for (let j = 1; j < 7; j++)
      gem.tri(R.v[0], R.v[j], R.v[j + 1], (n, p, h) => ramp(WATER, tone(d) + (h - 0.5) * 0.2), [R.a, 0], [R.a, 0], [R.a, 0])
  return rows
}
export const key = (ks, t) => {
  for (let i = 1; i < ks.length; i++)
    if (t <= ks[i][0]) {
      const u = (t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])
      return lerp(ks[i - 1][1], ks[i][1], u * u * (3 - 2 * u))
    }
  return ks.at(-1)[1]
}
