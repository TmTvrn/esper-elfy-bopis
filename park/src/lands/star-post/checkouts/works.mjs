// Shapes that the machines and signs of the Star Post share: gears, bolts, stars, letter fins, engraved strokes, and glass with a light inside.
import {T, turned, slab, join, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {NOISE} from '../../../style/pbr/noise.mjs'
import {room} from '../../../style/pbr/room-light.mjs'

const geo = pos => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
/** Strokes cut into brass and filled with dark wax. */
export const WAX = {a: '#5a3412', b: '#241206', c: '#5a3412', wear: 0, rough: 0.55, metal: 0}

/** A bolt with a round head. It stands on y 0. */
export const bolt = (r = 0.02, n = 6) => turned([[r * 1.25, 0], [r * 1.15, r * 0.35], [r * 0.8, r * 0.4], [r * 0.7, r * 0.85], [0, r]], n)
/** The same, small and cheap. */
export const stud = (r = 0.012, n = 6) => turned([[r, 0], [r * 0.75, r * 0.6], [0, r * 0.8]], n)

/** A star with a ridge on every ray. It faces +z, its foot lies at z 0. rays: how long the points are in turn. */
export function star(r, {n = 6, high = r * 0.3, waist = 0.42, rays = [1], both = false, turn = 0} = {}) {
  const pos = [],
    at = (k, q) => [q * Math.sin(k + turn), q * Math.cos(k + turn), 0]
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      tip = at(a, r * rays[i % rays.length]),
      l = at(a - PI / n, r * waist),
      t = at(a + PI / n, r * waist)
    pos.push(0, 0, high, ...tip, ...l, 0, 0, high, ...t, ...tip)
    if (both) pos.push(0, 0, -high, ...l, ...tip, 0, 0, -high, ...tip, ...t)
  }
  return geo(pos)
}

/** A gear that lies flat, its middle at 0. Broad teeth with a cut edge, a rim, and open windows between the arms. */
export function gear(R, {teeth = 24, thick = 0.05, arms = 5, tooth = 0.13} = {}) {
  const edge = [],
    p = (r, a) => [r * Math.cos(a), r * Math.sin(a)],
    w = TAU / teeth
  for (let i = 0; i < teeth; i++) {
    const a = i * w
    edge.push(p(R * (1 - tooth), a - w * 0.27), p(R, a - w * 0.16), p(R, a + w * 0.16), p(R * (1 - tooth), a + w * 0.27))
  }
  const holes = arms
    ? Array.from({length: arms}, (_, i) => {
        const [a, b] = [((i + 0.12) / arms) * TAU, ((i + 0.88) / arms) * TAU],
          k = [0, 1, 2, 3, 4]
        return [...k.map(q => p(R * 0.68, a + ((b - a) * q) / 4)), ...k.map(q => p(R * 0.36, b - 0.1 - ((b - a - 0.2) * q) / 4))].reverse()
      })
    : []
  return slab(edge, thick, Math.min(0.008, thick * 0.25), {holes}).translate(0, 0, -thick / 2).rotateX(PI / 2)
}

/** Small round bulbs that glow without a halo, for rows of them. even: a band of light that is as bright from the side. */
export function bulbs(list, even = false) {
  const m = new T.Mesh(join(list), new T.ShaderMaterial({
    name: 'post bulbs',
    vertexShader: 'varying vec3 vN,vE;void main(){vN=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);vE=normalize(-v.xyz);gl_Position=projectionMatrix*v;}',
    fragmentShader: `varying vec3 vN,vE;void main(){float k=max(0.,dot(normalize(vN),vE));gl_FragColor=vec4(${even ? 'vec3(2.,1.35,.52)' : 'mix(vec3(1.4,.55,.05),vec3(2.3,1.75,.72),smoothstep(.3,.8,k))'},1.);}`,
  }))
  m.geometry.computeVertexNormals()
  m.name = 'post bulbs'
  return m
}
/** Lets everything in a set take the same smooth value, which saves meshes. */
export function smoothly(s) {
  const add = s.add.bind(s)
  s.add = (material, shape, o) => add(material, shape, {smooth: 40, ...o})
  return s
}
/** One letter fin: a thick folded blade of brass that grows along +x, sweeps up and ends in a blunt tip, like the flap of an envelope. The ridge lies on both sides. */
export function fin(long, high, {thick = 0.05, lift = 0.18, n = 6} = {}) {
  const rows = Array.from({length: n + 1}, (_, i) => {
      const t = i / n,
        up = lift * long * t ** 1.3,
        body = high * (1 - 0.08 * t) * (1 - 0.72 * Math.max(0, (t - 0.6) / 0.4) ** 1.5),
        top = up + high * 0.5 + 0.03 * long * Math.sin(PI * t),
        low = top - Math.max(body, 0.004),
        d = (thick / 2) * (1 - 0.6 * t * t),
        x = t * long
      // seen from the end: a broad upper bevel, the ridge, a hollow lower face
      return [[x, top, -d * 0.34], [x, top, d * 0.34], [x, top - (top - low) * 0.22, d * 0.86], [x, top - (top - low) * 0.58, d], [x, low, d * 0.45], [x, low, -d * 0.45], [x, top - (top - low) * 0.58, -d], [x, top - (top - low) * 0.22, -d * 0.86]]
    }),
    pos = [],
    m = 8
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const k = (j + 1) % m
      pos.push(...rows[i][j], ...rows[i][k], ...rows[i + 1][k], ...rows[i][j], ...rows[i + 1][k], ...rows[i + 1][j])
    }
  for (const [r, back] of [[rows[0], true], [rows[n], false]]) for (let j = 1; j < m - 1; j++) pos.push(...r[0], ...r[back ? j + 1 : j], ...r[back ? j : j + 1])
  return geo(pos)
}

/** Flat strokes in the plane, facing +z: [[x0, y0, x1, y1, wide], …]. */
export function strokes(list) {
  const pos = []
  for (const [a, b, c, d, w = 0.008] of list) {
    const l = Math.hypot(c - a, d - b) || 1,
      [x, y] = [(-(d - b) / l) * w * 0.5, ((c - a) / l) * w * 0.5],
      q = [[a - x, b - y, 0], [c - x, d - y, 0], [c + x, d + y, 0], [a + x, b + y, 0]]
    pos.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3])
  }
  return geo(pos)
}
/** The post signs that are cut into every ring: how a letter travels, told in strokes. They are nobody's writing. Size 1, middle at 0. */
const W = 0.13
export const SIGNS = [
  [[-0.3, -0.45, -0.3, 0.45, W], [-0.3, 0.1, 0.32, 0.45, W], [0.1, -0.45, 0.32, -0.1, W]],
  [[-0.38, 0.35, 0, -0.1, W], [0, -0.1, 0.38, 0.35, W], [-0.38, -0.4, 0.38, -0.4, W]],
  [[0, -0.45, 0, 0.45, W], [-0.32, 0.18, 0.32, 0.18, W], [-0.2, -0.16, 0.2, -0.16, W]],
  [[-0.36, 0.42, 0.3, 0, W], [0.3, 0, -0.36, -0.42, W], [-0.36, -0.1, -0.36, 0.1, W]],
  [[0, 0.48, 0.34, 0, W], [0.34, 0, 0, -0.48, W], [0, -0.48, -0.34, 0, W], [-0.34, 0, 0, 0.48, W]],
  [[-0.3, 0.45, -0.3, -0.2, W], [-0.3, -0.2, 0.3, -0.45, W], [0.3, -0.05, 0.3, 0.45, W]],
]
export const sign = (k, x, y, size) => SIGNS[k % SIGNS.length].map(([a, b, c, d, w]) => [x + a * size, y + b * size, x + c * size, y + d * size, w * size])

/** Panes round a ball, for glassAlight(). lats: [[height, radius, how many corners], …] from the top down, all of one count n; `shift` turns a ring by half a pane.
 * Every pane has a tone of its own. */
export function globe(lats, n, {seed = 1, per = () => 1} = {}) {
  const pos = [],
    tone = [],
    foot = [],
    wild = (i, k) => {
      const v = Math.sin(i * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453
      return v - Math.floor(v)
    },
    P = lats.map(([y, r, zig = 0, turn = 0]) => Array.from({length: n}, (_, i) => {
      const a = ((i + turn) / n) * TAU,
        up = i % 2 ? zig : -zig
      return [r * Math.cos(a), y + up, r * Math.sin(a)]
    }))
  for (let k = 0; k < P.length - 1; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        t = wild(Math.floor(i / per(k)), k),
        q = [P[k][i], P[k][j], P[k + 1][j], P[k + 1][i]]
      for (const c of [q[0], q[1], q[2], q[0], q[2], q[3]]) pos.push(...c), tone.push(t), foot.push(0)
    }
  const g = geo(pos)
  g.setAttribute('tone', new T.Float32BufferAttribute(tone, 1)).setAttribute('foot', new T.Float32BufferAttribute(foot, 1))
  g.userData.rings = P
  return g
}

/** Colored glass with a light inside: marbled panes, each with its own tone, brightest where you look at the light, and the lit room in its polish.
 * core: where the light hangs, in the frame of the mesh. a glass, b its deep, hot the light, k: [how strong, how wide the light, how much polish, how marbled: 0 for clear panes, 2 for broken crystal]. */
export function glassAlight({a, b, hot, core = [0, 0, 0], k = [1, 0.2, 1]}) {
  return new T.ShaderMaterial({
    name: 'glass alight',
    uniforms: {uTime: room.uTime, uA: {value: new T.Color(a)}, uB: {value: new T.Color(b)}, uHot: {value: new T.Color(hot)}, uCore: {value: new T.Vector3(...core)}, uK: {value: new T.Vector4(...k, ...(k.length < 4 ? [1] : []))}},
    vertexShader: `attribute float tone,foot;varying float vT,vF;varying vec3 vW,vL,vN,vC;uniform vec3 uCore;
      void main(){vT=tone;vF=foot;vL=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vC=(modelMatrix*vec4(uCore,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float uTime;uniform vec3 uA,uB,uHot;uniform vec4 uK;varying float vT,vF;varying vec3 vW,vL,vN,vC;${NOISE}
      void main(){vec3 e=normalize(vW-cameraPosition),n=normalize(vN);
        float d=length(cross(vC-vW,e)),core=exp(-d*d/(uK.y*uK.y))*(.94+.06*sin(uTime*1.7+3.*n3(vec3(uTime*.6))));
        float marble=fbm(vL*8.+vT*20.+.8*vec3(n3(vL*5.))),vein=smoothstep(.42,.5,marble)*smoothstep(.6,.5,marble),face=abs(dot(e,n));
        float w=min(uK.w,1.),cut=0.;
        if(uK.w>1.){ // broken crystal in it instead of clouds: flat splinters, each with a tone of its own, bright along their seams
          vec3 s=(vL+refract(e,n,.7)*.05)*5.+vT*9.,q=vec3(dot(s,vec3(.86,.42,.3)),dot(s,vec3(-.38,.9,.2)),dot(s,vec3(.2,-.34,.92)))+.35*vec3(n3(s*.7),n3(s*.7+4.),n3(s*.7+8.)),f=abs(fract(q)-.5);
          cut=h31(floor(q)+3.);marble=.15+.75*cut;vein=.75*smoothstep(.455,.495,max(f.x,max(f.y,f.z)));}
        vec3 c=mix(uB,uA,clamp(.12+.66*vT+mix(.25,.8,w)*(marble-.4)+.3*(face-.5),0.,1.));
        c=mix(c,mix(uA,uHot,.5),vein*.35*w);c*=1.+.5*(cut-.35);
        c*=(.55+.55*face)*(1.-.35*vF);c+=uA*step(.001,vF)*(.34-.1*vF)*(.2+.8*face);c+=mix(uA,uHot,clamp(core*1.25,0.,1.))*core*1.6*(1.-.8*vF);c+=uHot*uA*vF*exp(-vF*5.)*1.6;
        vec3 r=reflect(e,n);float pane=smoothstep(.5,.56,r.y)*smoothstep(.92,.86,r.y)*smoothstep(.62,.7,sin(atan(r.x,r.z)*3.+.6)),rim=pow(1.-face,3.);
        c+=(vec3(1.,.9,.8)*pane*.5+mix(uHot,vec3(.9,.7,1.),step(.95,uK.z))*rim*.28)*uK.z;
        gl_FragColor=vec4(c*uK.x,1.);}`,
  })
}

/** A screen of the post: rows of strokes that nobody can read, a bar, and now and then a line that runs through. uv 0 to 1, seen from its front. */
export function screens(g) {
  const m = new T.Mesh(g, new T.ShaderMaterial({
    name: 'post screen',
    uniforms: {uTime: room.uTime},
    vertexShader: 'varying vec2 vU;varying vec3 vW,vN;void main(){vU=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float uTime;varying vec2 vU;varying vec3 vW,vN;${NOISE}
      float bar(vec2 u,vec2 a,vec2 b){vec2 w=fwidth(u)*.7+.004,k=smoothstep(a-w,a+w,u)*smoothstep(b+w,b-w,u);return k.x*k.y;}
      void main(){vec2 u=vU;float page=floor(uTime/7.);vec3 c=mix(vec3(.012,.03,.085),vec3(.03,.085,.16),u.y);
        for(int i=0;i<4;i++){float y=.84-.145*float(i),l=.28+.26*h31(vec3(float(i),page,2.));c+=(i==2?vec3(.12,.75,.72):vec3(.85,.72,.5))*bar(u,vec2(.09,y-.035),vec2(.09+l,y+.035));
          if(i!=1)c+=vec3(.85,.72,.5)*bar(u,vec2(.76,y-.035),vec2(.9,y+.035));}
        c+=vec3(.05,.62,.36)*bar(u,vec2(.07,.08),vec2(.93,.25))*(.85+.15*sin(uTime*1.6));
        vec2 s=abs(u-vec2(.5,.165))*vec2(1.5,1.);c+=vec3(.8,1.,.85)*smoothstep(.055,.045,min(s.x+3.2*s.y,s.y+3.2*s.x));
        c*=.92+.08*sin(u.y*160.);c+=vec3(.1,.25,.3)*smoothstep(.03,0.,abs(u.y-1.+fract(uTime*.13)*1.1));
        vec3 r=reflect(normalize(vW-cameraPosition),normalize(vN));c+=vec3(.5,.4,.5)*.22*smoothstep(.3,.36,r.y)*smoothstep(.75,.69,r.y)*step(.1,sin(atan(r.x,r.z)*3.));
        gl_FragColor=vec4(c*1.5,1.);}`,
  }))
  m.name = 'post screen'
  return m
}

/** A raised line with a ridge, for drawings of gold on a flat field. path: [[x, y], …] in the plane, it stands on z 0 and faces +z. */
export function ridge(path, wide, high, closed = false) {
  const n = path.length,
    pos = [],
    row = path.map((b, i) => {
      const a = path[i ? i - 1 : closed ? n - 1 : 0],
        c = path[i < n - 1 ? i + 1 : closed ? 0 : n - 1],
        dir = ([p, q], [r, s]) => {
          const l = Math.hypot(r - p, s - q) || 1
          return [(r - p) / l, (s - q) / l]
        },
        u = a === b ? dir(b, c) : dir(a, b),
        v = c === b ? u : dir(b, c),
        l = Math.hypot(u[0] + v[0], u[1] + v[1]) || 1,
        m = [(u[0] + v[0]) / l, (u[1] + v[1]) / l],
        k = wide / 2 / Math.max(0.35, m[0] * u[0] + m[1] * u[1])
      return [[b[0] - m[1] * k, b[1] + m[0] * k, 0], [b[0], b[1], high], [b[0] + m[1] * k, b[1] - m[0] * k, 0]]
    })
  for (let i = 0; i < n - (closed ? 0 : 1); i++) {
    const [p, q] = [row[i], row[(i + 1) % n]]
    for (const j of [0, 1]) pos.push(...p[j], ...p[j + 1], ...q[j + 1], ...p[j], ...q[j + 1], ...q[j])
  }
  return geo(pos)
}
/** A bar that lies on a wall: w wide, h high, d deep, front edges cut. Its back at z 0 stays open. */
export function bar(w, h, d, cut = 0.006) {
  const pos = [],
    [x, y] = [w / 2, h / 2],
    at = (u, v, z) => [u, v, z],
    A = [at(-x, -y, 0), at(x, -y, 0), at(x, y, 0), at(-x, y, 0)],
    B = [at(-x, -y, d - cut), at(x, -y, d - cut), at(x, y, d - cut), at(-x, y, d - cut)],
    C = [at(cut - x, cut - y, d), at(x - cut, cut - y, d), at(x - cut, y - cut, d), at(cut - x, y - cut, d)],
    quad = (a, b, c, e) => pos.push(...a, ...b, ...c, ...a, ...c, ...e)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    quad(A[i], A[j], B[j], B[i])
    quad(B[i], B[j], C[j], C[i])
  }
  quad(...C)
  return geo(pos)
}
/** Paper without a print: the shape forgets its uv. */
export const bare = g => (g.deleteAttribute('uv'), g)
/** Paper with stars on it: every face of a box gets its own uv in meters. */
export function printed(g) {
  const P = g.attributes.position,
    uv = new Float32Array(2 * P.count),
    [a, b, c, n] = [0, 1, 2, 3].map(() => new T.Vector3())
  for (let i = 0; i < P.count; i += 3) {
    a.fromBufferAttribute(P, i)
    n.crossVectors(b.fromBufferAttribute(P, i + 1).sub(a), c.fromBufferAttribute(P, i + 2).sub(a))
    const [x, y, z] = n.toArray().map(Math.abs)
    for (let k = i; k < i + 3; k++) uv.set(x > y && x > z ? [P.getZ(k) + 3, P.getY(k) + 3] : y > z ? [P.getX(k) + 3, P.getZ(k) + 3] : [P.getX(k) + 3, P.getY(k) + 3], 2 * k)
  }
  return g.setAttribute('uv', new T.BufferAttribute(uv, 2))
}
/** A strip of ribbon along [[x, y, z], …]. across: which way its width lies. Both faces and both edges. */
export function strip(path, wide, across = [0, 0, 1], thick = 0.004) {
  const pos = [],
    A = new T.Vector3(...across).normalize(),
    v = path.map(p => new T.Vector3(...p)),
    rows = v.map((p, i) => {
      const n = v[Math.min(v.length - 1, i + 1)].clone().sub(v[Math.max(0, i - 1)]).cross(A).normalize().multiplyScalar(thick / 2),
        w = A.clone().multiplyScalar((typeof wide === 'function' ? wide(i / (v.length - 1)) : wide) / 2)
      return [p.clone().add(n).sub(w), p.clone().add(n).add(w), p.clone().sub(n).add(w), p.clone().sub(n).sub(w)].map(q => q.toArray())
    })
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4,
        [a, b, c, d] = [rows[i][j], rows[i + 1][j], rows[i + 1][k], rows[i][k]]
      pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
  return geo(pos)
}
/** A wrapped gift: box, lid, a ribbon both ways and a bow. Its foot is at y 0. Gives [shape, 'paper' or 'band'], … */
export function gift(w, h, d, {bow = 1, lid = 0.28} = {}) {
  const box = (x, y, z, up, cut) => {
      const [a, b, c] = [x / 2, y / 2, z / 2],
        pts = []
      for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) pts.push([i * a, j * (b - cut), k * (c - cut)], [i * (a - cut), j * b, k * (c - cut)], [i * (a - cut), j * (b - cut), k * c])
      return hull(pts).translate(0, up, 0)
    },
    out = [[printed(box(w, h * (1 - lid) + 0.01, d, (h * (1 - lid)) / 2, 0.008)), 'paper'], [printed(box(w + 0.016, h * lid, d + 0.016, h * (1 - lid / 2), 0.01)), 'paper'], [box(w + 0.024, h + 0.005, 0.034, h / 2 + 0.002, 0.004), 'band'], [box(0.034, h + 0.006, d + 0.024, h / 2 + 0.0025, 0.004), 'band']],
    R = 0.085 * bow
  for (let i = 0; i < 4; i++) {
    const a = 0.5 + (i * PI) / 2,
      long = i % 2 ? 0.8 : 1.15,
      [c, z] = [Math.cos(a), Math.sin(a)]
    out.push([strip(Array.from({length: 8}, (_, k) => {
      const t = k / 7,
        q = 0.62 + 0.62 * Math.cos(t * PI),
        r = R * long * Math.sin(t * PI) ** 0.75
      return [c * r * Math.cos(q), h + 0.008 + r * Math.sin(q) * 1.1, z * r * Math.cos(q)]
    }), 0.036 * bow, [-z, 0, c]), 'band'])
  }
  for (const a of [1.2, 4.2]) out.push([strip([[0, h + 0.012, 0], [0.05 * Math.cos(a), h + 0.022, 0.05 * Math.sin(a)], [0.1 * Math.cos(a), h + 0.009, 0.1 * Math.sin(a)], [0.13 * Math.cos(a), h + 0.014, 0.13 * Math.sin(a)]].map(([x, y, z]) => [x * bow, y, z * bow]), 0.024 * bow, [-Math.sin(a), 0, Math.cos(a)]), 'band'])
  out.push([box(0.032 * bow, 0.03 * bow, 0.032 * bow, h + 0.018, 0.009), 'band'])
  return out
}
