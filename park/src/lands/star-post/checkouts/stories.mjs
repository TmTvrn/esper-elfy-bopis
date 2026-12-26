// What stands on the desks and hangs on the wall: screens, scale, stamps, parcels, the lost mitten, the sleepy cup, and a little on the window sills.
import {Set3, T, block, turned, tube, slab, ball, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {room} from '../../../style/pbr/room-light.mjs'
import {GOLD as SHINY, GILT, PAPER, WRAPS, FRINGE, TOPWOOD, LEAVES} from './looks.mjs'
import {DESKS} from './desks.mjs'
import {star, stud, bolt, ridge, strokes, gift, bare, bulbs, smoothly} from './works.mjs'
export const ready = true
const SM = {smooth: 40},
  TOP = 1.12, // the counter
  GOLD = {...SHINY, rough: 0.26, ...SM},
  GILD = {...GILT, ...SM},
  GLOSS = {a: '#ffffff', b: '#8c7078', c: '#ffffff', smooth: 70}, // eye, as on the clerks: lacquer, glaze, sealing wax
  WALNUT = {a: '#74503a', b: '#38241a', c: '#8e7056', wear: 0.3, along: 'x', ...SM},
  BROWN = '#a87848',
  M = (x, y, z, yaw = 0, pitch = 0, roll = 0) => new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, PI + yaw, roll, 'YXZ')).setPosition(x, y, z), // z of the thing looks at the guest, as with the clerks
  move = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z),
  turn = (x, y, z) => new T.Matrix4().makeRotationFromEuler(new T.Euler(x, y, z, 'YXZ'))

/** The sign of the post, a star with letter wings, drawn in light. uv 0 to 1. */
const screen = list => {
  const pos = [],
    uv = []
  for (const {m, w, h} of list)
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) pos.push(...new T.Vector3((u - 0.5) * w, (v - 0.5) * h, 0).applyMatrix4(m).toArray()), uv.push(u, v)
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)),
    mesh = new T.Mesh(g, new T.ShaderMaterial({
      name: 'winged star',
      uniforms: {uTime: room.uTime},
      vertexShader: 'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform float uTime;varying vec2 vU;varying vec3 vW;
        float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
        void main(){vec2 u=vU,p=(u-vec2(.5,.56))*vec2(1.35,1.);float px=length(fwidth(p));
          vec3 c=mix(vec3(.02,.20,.24),vec3(.05,.46,.46),smoothstep(.75,.0,length(p)));
          vec2 q=vec2(abs(p.x),p.y);float d=1.,beat=.012*sin(uTime*1.3);
          d=min(d,seg(q,vec2(.0,.2),vec2(.045,.05)));d=min(d,seg(q,vec2(.045,.05),vec2(.085,.0)));d=min(d,seg(q,vec2(.085,.0),vec2(.04,-.055)));d=min(d,seg(q,vec2(.04,-.055),vec2(0.,-.21)));
          for(int i=0;i<3;i++){float k=float(i);d=min(d,seg(q,vec2(.11,.035-.055*k),vec2(.40-.075*k,.13+beat-.065*k)));d=min(d,seg(q,vec2(.40-.075*k,.13+beat-.065*k),vec2(.37-.075*k,.075+beat-.065*k)));}
          float line=smoothstep(.009+px,.009-px*.3,d);c=mix(c,vec3(.75,1.,.95),line);c+=vec3(.1,.7,.62)*exp(-d*26.)*.35;
          vec2 b=abs(u-vec2(.5,.11));float bar=step(b.x,.36)*step(b.y,.018);c=mix(c,vec3(.12,.62,.58),bar);c=mix(c,vec3(.8,1.,.95),bar*step(u.x,.14+.72*fract(uTime*.06+.62)));
          for(int i=0;i<3;i++)c=mix(c,vec3(.7,1.,.95),smoothstep(.014,.010,length((u-vec2(.07,.88-.09*float(i)))*vec2(1.35,1.))));
          vec2 s=abs(u-vec2(.92,.87))*vec2(1.35,1.);c+=vec3(.9,.8,.45)*smoothstep(.035,.03,min(s.x+2.8*s.y,s.y+2.8*s.x));
          c*=.94+.06*sin(u.y*190.);vec3 e=normalize(vW-cameraPosition);c+=vec3(.5,.45,.6)*.12*smoothstep(.02,.0,abs(fract(u.x*.8+u.y*.5+e.x*.6)-.5)-.09);
          gl_FragColor=vec4(c*1.25,1.);}`,
    }))
  mesh.name = 'winged star'
  return mesh
}

export function build() {
  const s = smoothly(new Set3('stories')),
    faces = [],
    lit = []
  /** Adds to a thing that stands at the matrix m. */
  const at = (m, into) => (mat, g, look, tint, local) => s.add(mat, g, {...look, tint, into, matrix: local ? m.clone().multiply(local) : m}),
    paper = (put, g, tint, local, smooth = 0) => put('paper', g, {...PAPER, smooth}, tint, local),
    present = (m, w, h, d, tint, band, o) => { for (const [g, what] of gift(w, h, d, o)) paper(at(m), what === 'band' ? bare(g) : g, what === 'band' ? band : tint, undefined, what === 'band' ? 40 : 0) },
    /** A parcel in brown paper, tied with twine. */
    parcel = (m, w, h, d, tint = BROWN) => {
      const put = at(m)
      paper(put, block(w, h, d, 0.012), tint, move(0, h / 2, 0))
      for (const [g, q] of [[[w, d], 0], [[d, w], PI / 2]]) put('rope', tube([[-g[0] / 2 - 0.003, 0.004, 0], [-g[0] / 2 - 0.003, h, 0], [0, h + 0.005, 0.004], [g[0] / 2 + 0.003, h, 0], [g[0] / 2 + 0.003, 0.004, 0]], 0.0045, {n: 5, straight: true}), {...FRINGE}, undefined, turn(0, q, 0))
      for (const e of [-1, 1]) put('rope', tube([[0, h + 0.006, 0], [e * 0.03, h + 0.026, 0.012], [e * 0.045, h + 0.012, 0.022], [0, h + 0.006, 0.004]], 0.004, {n: 5, steps: 8}), {...FRINGE})
      paper(put, bare(slab([[-0.035, -0.022], [0.035, -0.022], [0.035, 0.022], [-0.035, 0.022]], 0.002, 0)), '#f3e6cc', move(w * 0.28, h + 0.001, d * 0.22).multiply(turn(-PI / 2, 0, 0.1)))
      put('eye', star(0.011, {n: 6, high: 0.005, waist: 0.7}), GLOSS, '#c81e2a', move(w * 0.28, h + 0.003, d * 0.22).multiply(turn(-PI / 2, 0, 0)))
    },
    stamp = (m, pad = true) => {
      const put = at(m)
      if (pad) {
        put('wood', block(0.1, 0.02, 0.085, 0.006), WALNUT, undefined, move(0, 0.01, 0))
        put('eye', block(0.078, 0.008, 0.064, 0.003), GLOSS, '#6a1420', move(0, 0.022, 0))
      }
      const y = move(0, pad ? 0.026 : 0, 0)
      put('enamel', turned([[0.029, 0], [0.03, 0.004], [0.03, 0.02], [0.026, 0.025], [0, 0.025]], 10), GILD, undefined, y)
      put('eye', turned([[0.02, 0.025], [0.011, 0.042], [0.011, 0.055], [0.02, 0.072], [0.023, 0.088], [0.016, 0.1], [0, 0.104]], 10), GLOSS, '#c41e2c', y)
    },
    letters = (m, n = 5) => {
      const put = at(m)
      for (let i = 0; i < n; i++) paper(put, bare(block(0.15, 0.011, 0.1, 0.003)), ['#f0e2c8', '#e2c8a4', '#f6eee0', '#d8b8c4'][i % 4], move(0.004 * Math.sin(i * 5), 0.006 + i * 0.0115, 0.004 * Math.cos(i * 3)).multiply(turn(0, 0.09 * Math.sin(i * 7), 0)))
      const h = n * 0.0115 + 0.002
      put('rope', tube([[0, 0, 0.056], [0, h, 0.054], [0, h + 0.003, 0], [0, h, -0.054], [0, 0, -0.056]], 0.004, {n: 5, straight: true}), {...FRINGE})
      put('eye', star(0.014, {n: 6, high: 0.007, waist: 0.7}), GLOSS, '#c81e2a', move(0, h + 0.005, 0).multiply(turn(-PI / 2, 0, 0)))
    },
    loose = (m, long, tint) => paper(at(m), turned([[0.0, 0], [0.026, 0], [0.027, long / 2], [0.026, long], [0, long]], 8), tint, turn(0, 0, PI / 2).multiply(move(0, -long / 2, 0)), 40),
    twine = m => {
      const put = at(m)
      put('cloth', turned([[0, 0], ...Array.from({length: 13}, (_, i) => [0.041 + (i % 2 ? 0.006 : 0), 0.003 + i * 0.0074]), [0.03, 0.096], [0.014, 0.097], [0.014, 0.08], [0, 0.08]], 12), {a: '#ead9b8', b: '#94784e', c: '#fff4dc', k: [500, 0.6]})
      put('rope', tube([[0.04, 0.05, 0.02], [0.056, 0.02, 0.03], [0.07, 0.004, 0.05], [0.04, 0.004, 0.09]], 0.0035, {n: 5, steps: 9}), {...FRINGE})
    },
    book = (m, tint = '#3a2a5e') => {
      const put = at(m)
      paper(put, bare(block(0.2, 0.03, 0.14, 0.004)), '#efe2c6', move(0.004, 0.02, 0))
      for (const y of [0.003, 0.038]) put('eye', block(0.214, 0.007, 0.154, 0.003), GLOSS, tint, move(0, y, 0))
      put('eye', block(0.012, 0.04, 0.154, 0.005), GLOSS, tint, move(-0.105, 0.0205, 0))
      put('enamel', star(0.03, {n: 4, high: 0.004, waist: 0.4}), GILD, undefined, move(0, 0.0415, 0).multiply(turn(-PI / 2, 0, 0)))
    }

  // ---------------- a till on every desk. Both sides have a screen: the clerk's in front, the guest's behind
  const outer = [[-0.265, -0.19], [0.265, -0.19], [0.265, 0.21], [-0.265, 0.21]],
    glass = [[-0.218, -0.135], [0.218, -0.135], [0.218, 0.165], [-0.218, 0.165]]
  DESKS.forEach((x, i) => {
    const m = M(x, TOP, MID_Z, [0, 0, 0.08, 0.42, 0.5, 0.35][i]),
      put = at(m)
    put('brass', turned([[0.13, 0], [0.13, 0.014], [0.115, 0.024], [0.05, 0.034], [0.034, 0.06], [0.034, 0.2]], 12), GOLD)
    put('wood', block(0.42, 0.33, 0.12, 0.03), WALNUT, undefined, move(0, 0.42, 0))
    for (const [b, tilt] of [[0, 0.2], [PI, 0.2]]) {
      const f = turn(0, b, 0).multiply(move(0, 0.41, 0.075)).multiply(turn(-tilt, 0, 0))
      put('wood', slab(outer, 0.06, 0.016, {holes: [glass.slice().reverse()]}), WALNUT, undefined, f)
      put('brass', ridge(glass, 0.016, 0.01, true), GOLD, undefined, f.clone().multiply(move(0, 0, 0.057)))
      put('brass', ridge(outer.map(([u, v]) => [u * 0.965, v * 0.965]), 0.009, 0.006, true), GOLD, undefined, f.clone().multiply(move(0, 0, 0.0592)))
      for (const u of [-1, 1]) for (const v of [-0.162, 0.187]) put('brass', stud(0.013, 6).rotateX(PI / 2), GOLD, undefined, f.clone().multiply(move(u * 0.242, v, 0.058)))
      put('eye', stud(0.011, 7).rotateX(PI / 2), GLOSS, '#2fc890', f.clone().multiply(move(0.05, -0.163, 0.059)))
      put('enamel', star(0.016, {n: 4, high: 0.005, waist: 0.4}), GILD, undefined, f.clone().multiply(move(0, -0.163, 0.06)))
      faces.push({m: m.clone().multiply(f).multiply(move(0, 0.015, 0.03)), w: 0.45, h: 0.315})
    }
    // the slip it prints
    paper(put, bare(slab([[-0.045, 0], [0.045, 0], [0.045, 0.11], [0.03, 0.104], [0.015, 0.11], [0, 0.104], [-0.015, 0.11], [-0.03, 0.104], [-0.045, 0.11]], 0.002, 0)), '#f6ecd8', move(0.13, 0.55, 0.0).multiply(turn(-0.3, 0.1, 0)))
  })

  // ---------------- desk 3: the sleepy cup, a stamp, twine and cards
  const X = DESKS
  {
    const m = M(X[2] + 0.27, TOP + 0.006, 4.285, -0.1).multiply(new T.Matrix4().makeScale(1.12, 1.12, 1.12)),
      put = at(m)
    put('eye', turned([[0, 0], [0.043, 0], [0.047, 0.006], [0.049, 0.02], [0.057, 0.09], [0.058, 0.128]], 18), GLOSS, '#f6e6c8')
    put('eye', turned([[0.052, 0.131], [0.05, 0.1]], 18), GLOSS, '#e8cfa4')
    put('eye', turned([[0.052, 0.112], [0, 0.113]], 18), GLOSS, '#7a4424')
    put('enamel', turned([[0.0575, 0.116], [0.0605, 0.12], [0.0605, 0.132], [0.056, 0.136], [0.051, 0.131]], 18), GILD)
    put('enamel', tube([[0.054, 0.106, 0], [0.086, 0.104, 0], [0.1, 0.075, 0], [0.088, 0.04, 0], [0.05, 0.03, 0]], 0.009, {n: 7, steps: 14}), GILD)
    put('enamel', star(0.034, {n: 8, high: 0.006, waist: 0.34, rays: [1, 0.66]}), GILD, undefined, move(0, 0.065, 0.0525).multiply(turn(-0.1, 0, 0)))
    stamp(M(X[2] + 0.3, TOP, 4.47, 0.2))
    stamp(M(X[2] - 0.29, TOP, 4.62, 0.4), false)
    twine(M(X[2] + 0.29, TOP, 4.6))
    for (const [a, b, r] of [[-0.02, 0, 0.1], [0.012, 0.004, -0.16], [0, 0.009, 0.05]]) paper(at(M(X[2] + a, TOP + 0.002 + b, 4.225, r)), bare(block(0.12, 0.005, 0.075, 0.001)), ['#f3dfba', '#f8ecd6', '#e8c894'][Math.round(b * 220) % 3])
    parcel(M(X[2] - 0.27, TOP + 0.006, 4.33, 0.2), 0.17, 0.045, 0.2, '#c08c54')
    parcel(M(X[2] - 0.275, TOP + 0.058, 4.33, -0.1), 0.12, 0.06, 0.13, '#8a5a38')
    present(M(X[2] + 0.12, TOP, 6.5, 0.4), 0.24, 0.17, 0.2, WRAPS[4], '#e8b23e')
    letters(M(X[2] - 0.18, TOP, 6.15, 0.3))
    book(M(X[2] + 0.05, TOP, 6.93, 0.2))
  }
  // ---------------- desk 4: a parcel under the pen, a small cabinet of glass, the letter scale
  {
    parcel(M(X[3] - 0.02, TOP, 4.236, 0.1), 0.3, 0.078, 0.13, '#c08c54')
    const c = M(X[3] + 0.02, TOP, 6.12, 0.3),
      put = at(c)
    put('wood', block(0.2, 0.025, 0.16, 0.007), WALNUT, undefined, move(0, 0.0125, 0))
    put('wood', block(0.2, 0.022, 0.16, 0.007), WALNUT, undefined, move(0, 0.33, 0))
    put('wood', block(0.18, 0.009, 0.14, 0.002), WALNUT, undefined, move(0, 0.17, 0))
    for (const a of [-1, 1]) for (const b of [-1, 1]) put('brass', block(0.013, 0.3, 0.013, 0.003), GOLD, undefined, move(a * 0.09, 0.17, b * 0.07))
    put('brass', bolt(0.02, 8), GOLD, undefined, move(0, 0.341, 0))
    put('glass', block(0.178, 0.296, 0.138, 0.002), {a: '#cfe8ee', c: '#ffffff', k: [0.05], smooth: 0}, undefined, move(0, 0.172, 0))
    // in it: three little stamps and two pots of ink
    for (const [a, y] of [[-0.05, 0.025], [0.045, 0.175]]) put('eye', turned([[0.024, 0], [0.026, 0.02], [0.026, 0.05], [0.012, 0.062], [0.012, 0.074], [0.016, 0.078], [0, 0.084]], 9), GLOSS, a < 0 ? '#7a4cc0' : '#2a8a9a', move(a, y, 0))
    for (const [a, y] of [[0.045, 0.025], [-0.045, 0.175]]) put('enamel', turned([[0.02, 0], [0.02, 0.02], [0.008, 0.032], [0.014, 0.06], [0, 0.07]], 8), GILD, undefined, move(a, y, 0))
    // the scale: foot, a round house with its dial, a pan
    const w = M(X[3] - 0.15, TOP, 6.8, 0.24).multiply(new T.Matrix4().makeScale(1.2, 1.2, 1.2)),
      z = at(w),
      flat = turn(PI / 2, 0, 0)
    z('brass', turned([[0.13, 0], [0.132, 0.016], [0.12, 0.028], [0.07, 0.04], [0.045, 0.062], [0.045, 0.09]], 16), GOLD)
    z('brass', turned([[0.1, -0.05], [0.128, -0.04], [0.134, 0.0], [0.134, 0.03], [0.142, 0.036], [0.142, 0.05], [0.13, 0.058], [0.118, 0.05]], 22), GOLD, undefined, move(0, 0.2, 0).multiply(flat))
    z('brass', turned([[0, -0.052], [0.1, -0.05]], 22), GOLD, undefined, move(0, 0.2, 0).multiply(flat))
    // its back, which the clerk sees: a stepped rim, a walnut plate held by four screws, a star, and the key that sets the hand to nothing
    {
      const b = on => move(0, 0.2, -0.05).multiply(turn(0, PI, 0)).multiply(on)
      z('brass', turned([[0.128, -0.012], [0.13, 0.004], [0.122, 0.014], [0.108, 0.014], [0.104, 0.004]], 22), GOLD, undefined, b(flat))
      z('wood', turned([[0.105, 0.0], [0.1, 0.008], [0, 0.009]], 22), WALNUT, undefined, b(flat))
      z('brass', ridge(Array.from({length: 24}, (_, k) => [0.072 * Math.cos((k / 24) * TAU), 0.072 * Math.sin((k / 24) * TAU)]), 0.007, 0.005, true), GOLD, undefined, b(move(0, 0, 0.008)))
      for (let k = 0; k < 4; k++) z('brass', stud(0.0095, 7).rotateX(PI / 2), GOLD, undefined, b(move(0.087 * Math.cos(PI / 4 + (k * PI) / 2), 0.087 * Math.sin(PI / 4 + (k * PI) / 2), 0.008)))
      z('enamel', star(0.06, {n: 8, high: 0.009, waist: 0.36, rays: [1, 0.6]}), GILD, undefined, b(move(0, 0, 0.0085)))
      z('brass', turned([[0.017, 0.008], [0.017, 0.02], [0.009, 0.024], [0.009, 0.036], [0, 0.038]], 10), GOLD, undefined, b(flat))
      z('brass', block(0.05, 0.02, 0.009, 0.004), GOLD, undefined, b(move(0, 0, 0.04).multiply(turn(0, 0, 0.5))))
      // the two arms that carry the pan
      for (const e of [-1, 1]) z('brass', tube([[e * 0.128, 0.24, 0], [e * 0.15, 0.31, 0], [e * 0.11, 0.37, 0], [e * 0.03, 0.375, 0]], t => 0.011 - 0.004 * t, {n: 6, steps: 10}), GOLD)
    }
    paper(z, bare(turned([[0.122, 0.046], [0, 0.047]], 22)), '#fbf0dc', move(0, 0.2, 0).multiply(flat), 40)
    paper(z, strokes(Array.from({length: 12}, (_, k) => {
      const a = (k / 12) * TAU,
        r = k % 3 ? 0.094 : 0.084
      return [r * Math.sin(a), r * Math.cos(a), 0.108 * Math.sin(a), 0.108 * Math.cos(a), k % 3 ? 0.005 : 0.009]
    })), '#2a1c24', move(0, 0.2, 0.0495))
    s.part('hand', new T.Vector3(0, 0.2, 0.052).applyMatrix4(w).toArray())
    const hand = at(new T.Matrix4().extractRotation(w).multiply(new T.Matrix4().makeScale(1.2, 1.2, 1.2)), 'hand')
    hand('eye', slab([[-0.004, -0.02], [0.004, -0.02], [0.0055, 0.03], [0, 0.082], [-0.0055, 0.03]], 0.003, 0), GLOSS, '#30202c')
    hand('eye', stud(0.011, 8).rotateX(PI / 2), GLOSS, '#d8a030')
    z('brass', turned([[0.026, 0.33], [0.026, 0.345], [0.016, 0.352], [0.016, 0.385], [0.04, 0.392]], 12), GOLD)
    z('brass', turned([[0.04, 0.388], [0.1, 0.398], [0.142, 0.43], [0.15, 0.434], [0.15, 0.44], [0.138, 0.439], [0.096, 0.406], [0, 0.402]], 20), GOLD)
    letters(w.clone().multiply(move(0.01, 0.405, 0)).multiply(turn(0, 0.5, 0)), 3)
    // two boxes of cards and a stamp before the till
    for (const [a, q, t] of [[-0.12, 5.13, BROWN], [0.2, 5.2, '#8a5a38']]) {
      const b = at(M(X[3] + a, TOP, q, 0.2))
      paper(b, bare(block(0.13, 0.06, 0.09, 0.005)), t, move(0, 0.03, 0))
      for (let k = 0; k < 4; k++) paper(b, bare(block(0.11, 0.055, 0.004, 0.001)), ['#f3e2c2', '#fff6e4', '#e8c4d0', '#c4e0d8'][k], move(0, 0.055 + 0.004 * (k % 2), -0.028 + k * 0.018).multiply(turn(-0.12, 0, 0)))
    }
    stamp(M(X[3] - 0.24, TOP, 4.9, 0.3))
  }
  // ---------------- desk 5: presents left and right of the clerk
  present(M(X[4] + 0.225, TOP + 0.006, 4.3, 0.12), 0.19, 0.17, 0.17, '#c83848', '#e8c04a')
  present(M(X[4] - 0.24, TOP + 0.006, 4.32, -0.15), 0.18, 0.11, 0.18, '#d8a83c', '#c02c3c')
  present(M(X[4] + 0.05, TOP, 6.3, 0.5), 0.26, 0.2, 0.22, WRAPS[2], '#f0d9a0')
  present(M(X[4] - 0.12, TOP, 6.75, 0.2), 0.2, 0.15, 0.2, WRAPS[0], '#e8b23e')
  parcel(M(X[4] + 0.18, TOP, 6.92, 0.1), 0.2, 0.08, 0.16)
  loose(M(X[4] - 0.2, TOP + 0.027, 5.15, 0.2), 0.26, WRAPS[1])
  letters(M(X[4] + 0.22, TOP, 4.92, 0.2), 4)
  // ---------------- desk 6: a present before the postmaster, ink, a bundle, a ledger
  present(M(X[5] - 0.12, TOP, 4.72, 0.9), 0.16, 0.12, 0.15, WRAPS[1], '#f0d9a0', {bow: 0.85})
  letters(M(X[5] - 0.05, TOP, 6.2, 0.4), 7)
  for (const [a, q, t] of [[0.2, 6.15, '#7a4cc0'], [0.24, 6.29, '#c41e2c'], [0.13, 6.32, '#2a8a9a']]) at(M(X[5] + a, TOP, q))('eye', turned([[0.034, 0], [0.038, 0.01], [0.038, 0.045], [0.018, 0.06], [0.018, 0.072], [0.024, 0.074], [0.024, 0.088], [0, 0.09]], 10), GLOSS, t)
  book(M(X[5] - 0.05, TOP, 6.75, 0.15), '#5a2030')
  stamp(M(X[5] + 0.2, TOP, 6.6, 0.2))
  // ---------------- desk 2: rolls, stamps, cards
  loose(M(X[1] + 0.1, TOP + 0.027, 5.12, 0.25), 0.3, WRAPS[2])
  loose(M(X[1] + 0.09, TOP + 0.027, 5.19, 0.2), 0.3, WRAPS[5])
  loose(M(X[1] + 0.095, TOP + 0.071, 5.155, 0.24), 0.28, WRAPS[3])
  parcel(M(X[1] - 0.22, TOP + 0.006, 4.3, 0.1), 0.18, 0.09, 0.18)
  present(M(X[1] - 0.05, TOP, 6.6, 0.3), 0.24, 0.18, 0.2, WRAPS[0], '#f0d9a0')
  twine(M(X[1] + 0.2, TOP, 6.25))
  stamp(M(X[1] - 0.22, TOP, 6.2, 0.4))
  // ---------------- desk 1 has no clerk: a bell to press, a small lamp, a closed ledger
  {
    const b = at(M(X[0], TOP, 4.42))
    b('wood', turned([[0, 0], [0.075, 0], [0.078, 0.006], [0.078, 0.018], [0.07, 0.024], [0, 0.024]], 14), WALNUT)
    b('brass', turned([[0.06, 0.03], [0.063, 0.034], [0.058, 0.06], [0.04, 0.084], [0.014, 0.095], [0.008, 0.097], [0.008, 0.108], [0.014, 0.112], [0.014, 0.118], [0, 0.122]], 14), GOLD)
    b('enamel', star(0.02, {n: 4, high: 0.006, waist: 0.4}), GILD, undefined, move(0, 0.012, 0.078))
    book(M(X[0] + 0.05, TOP, 4.75, 0.12))
    book(M(X[0] + 0.045, TOP + 0.045, 4.755, -0.1), '#1e5a5a')
    const l = at(M(X[0] - 0.23, TOP, 4.62, 0.2))
    l('brass', turned([[0.07, 0], [0.07, 0.012], [0.05, 0.022], [0.014, 0.03], [0.012, 0.2], [0.02, 0.206], [0.012, 0.215], [0.012, 0.25]], 12), GOLD)
    l('eye', turned([[0.115, 0.235], [0.11, 0.262], [0.075, 0.31], [0.03, 0.335], [0, 0.338]], 14), GLOSS, '#1c6a5c')
    l('enamel', turned([[0.108, 0.234], [0.118, 0.232], [0.118, 0.24], [0.112, 0.244]], 14), GILD)
    l('brass', bolt(0.014, 8), GOLD, undefined, move(0, 0.336, 0))
    lit.push(ball(0.032, 1).applyMatrix4(M(X[0] - 0.23, TOP + 0.246, 4.62)))
    present(M(X[0] + 0.1, TOP, 6.4, 0.3), 0.26, 0.2, 0.2, WRAPS[3], '#f0d9a0')
    letters(M(X[0] - 0.15, TOP, 6.8, 0.2), 5)
    for (let k = 0; k < 3; k++) loose(M(X[0] + 0.02 + 0.03 * k, TOP + 0.027, 5.1 + 0.06 * k, 0.2), 0.3, WRAPS[k + 1])
  }

  // ---------------- the board of lost things
  {
    const m = M(1.08, 1.86, 9.555),
      put = at(m),
      [w, h] = [0.33, 0.5],
      frame = [[-w, -h], [w, -h], [w, h], [-w, h]],
      field = [[-w + 0.055, -h + 0.055], [w - 0.055, -h + 0.055], [w - 0.055, h - 0.055], [-w + 0.055, h - 0.055]]
    put('brass', slab(frame, 0.05, 0.014, {holes: [field.slice().reverse()]}), GOLD)
    put('brass', ridge(frame.map(([a, b]) => [a * 0.965, b * 0.975]), 0.014, 0.012, true), GOLD, undefined, move(0, 0, 0.048))
    put('cloth', slab(frame.map(([a, b]) => [a * 0.93, b * 0.95]), 0.012, 0), {a: '#8a6844', b: '#4a3422', c: '#a88a60', k: [420, 0.8]})
    for (const a of [-1, 1]) for (const b of [-1, 1]) put('brass', block(0.085, 0.085, 0.07, 0.014), GOLD, undefined, move(a * (w - 0.026), b * (h - 0.026), 0.028)), put('enamel', stud(0.015, 8).rotateX(PI / 2), GILD, undefined, move(a * (w - 0.026), b * (h - 0.026), 0.063))
    // the crown: two swept bars and the star
    for (const e of [-1, 1]) put('brass', tube([[e * 0.27, h, 0.02], [e * 0.2, h + 0.03, 0.025], [e * 0.13, h + 0.1, 0.028], [e * 0.06, h + 0.115, 0.03], [e * 0.04, h + 0.075, 0.03], [e * 0.075, h + 0.06, 0.03]], t => 0.02 - 0.009 * t, {n: 7, steps: 16}), GOLD)
    put('enamel', star(0.15, {n: 6, high: 0.045, waist: 0.4, rays: [1, 0.68, 0.68]}), GILD, undefined, move(0, h + 0.06, 0.045))
    put('brass', star(0.18, {n: 6, high: 0.02, waist: 0.5, rays: [1, 0.72, 0.72]}), GOLD, undefined, move(0, h + 0.06, 0.03))
    // four notes with strokes, each on its own pin
    const note = (x, y, a, b, r, seed) => {
      const q = move(x, y, 0.016 + 0.002 * seed).multiply(turn(-0.04, 0, r))
      paper(put, bare(slab([[-a, -b], [a, -b], [a, b], [-a, b]], 0.003, 0)), ['#f6e2c0', '#fbeeda', '#ecd0b0', '#f4dcd4'][seed], q)
      const L = []
      if (seed === 0) L.push([-0.05, 0.0, -0.02, -0.03, 0.007], [-0.02, -0.03, 0.02, -0.03, 0.007], [0.02, -0.03, 0.05, 0.0, 0.007], [-0.04, -0.055, 0.03, -0.055, 0.005])
      else for (let k = 0; k < 5; k++) L.push([-a * 0.72, b * 0.45 - k * b * 0.3, a * (0.72 - 0.3 * ((k * 3 + seed) % 3) * 0.6), b * 0.45 - k * b * 0.3, 0.006])
      paper(put, strokes(L), '#6a4450', q.clone().multiply(move(0, 0, 0.0045)))
      put('enamel', turned([[0.006, 0], [0.006, 0.012], [0.016, 0.016], [0.013, 0.026], [0, 0.03]], 8).rotateX(PI / 2), GILD, undefined, q.clone().multiply(move(0, b * 0.82, 0.003)))
    }
    note(-0.145, 0.24, 0.095, 0.085, 0.12, 0)
    note(-0.15, -0.09, 0.07, 0.105, 0.07, 1)
    note(0.1, -0.33, 0.095, 0.08, -0.1, 2)
    note(-0.13, -0.33, 0.06, 0.055, -0.07, 3)
    put('enamel', star(0.03, {n: 5, high: 0.01, waist: 0.4}), GILD, undefined, move(-0.17, 0.09, 0.014))
    // a round tag with a brass star, and under it the mitten
    paper(put, bare(turned([[0.062, 0], [0.06, 0.008], [0, 0.009]], 16)), '#f2e2c4', move(0.1, 0.33, 0.014).multiply(turn(PI / 2, 0, 0)), 40)
    put('enamel', star(0.036, {n: 4, high: 0.014, waist: 0.5}), GILD, undefined, move(0.1, 0.33, 0.024))
    const g = move(0.09, 0.09, 0.018).multiply(turn(0, 0, -0.14)),
      KNIT = {a: '#c0283a', b: '#5a0c1c', c: '#ee6a70', k: [210, 1], smooth: 50},
      hand = [[-0.075, 0.12], [-0.085, 0.045], [-0.1, 0.052], [-0.135, 0.045], [-0.142, 0.012], [-0.13, -0.03], [-0.098, -0.06], [-0.088, -0.12], [-0.06, -0.165], [-0.01, -0.182], [0.045, -0.172], [0.08, -0.135], [0.09, -0.08], [0.088, 0.02], [0.08, 0.12]],
      soft = new T.CatmullRomCurve3(hand.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'centripetal').getSpacedPoints(34).slice(0, -1).map(p => [p.x, p.y])
    put('cloth', slab(soft, 0.062, 0.03, {curve: 3}), KNIT, undefined, g)
    // the cuff is rolled and ribbed
    for (let k = 0; k < 11; k++) put('cloth', tube([[(k - 5) * 0.0168, 0.098, 0.034], [(k - 5) * 0.0172, 0.135, 0.044], [(k - 5) * 0.0172, 0.175, 0.034]], 0.0115, {n: 6, steps: 3}), KNIT, undefined, g)
    put('cloth', slab([[-0.09, 0.1], [0.09, 0.1], [0.09, 0.172], [-0.09, 0.172]], 0.05, 0.015), KNIT, undefined, g)
    const wool = list => paper(put, strokes(list), '#fff0dc', g.clone().multiply(move(0, 0, 0.0632)))
    // the star of the post: eight solid points, long and short in turn
    paper(put, star(0.066, {n: 8, high: 0.007, waist: 0.4, rays: [1, 0.62]}), '#fff0dc', g.clone().multiply(move(0, -0.02, 0.0625)))
    put('enamel', star(0.024, {n: 4, high: 0.007, waist: 0.45}), GILD, undefined, g.clone().multiply(move(0, -0.02, 0.0675)))
    wool(Array.from({length: 7}, (_, k) => [-0.055 + k * 0.018, -0.108, -0.046 + k * 0.018, -0.108, 0.006]))
  }

  // ---------------- window sills: invented plants, letters, a lantern that is resting
  const pot = (x, tint, look, n, tall) => {
    const m = M(x, 0.905, 9.79),
      put = at(m)
    put('eye', turned([[0, 0], [0.045, 0], [0.05, 0.008], [0.062, 0.085], [0.07, 0.09], [0.07, 0.108], [0.058, 0.11], [0.052, 0.09], [0, 0.088]], 12), GLOSS, tint)
    put('enamel', turned([[0.059, 0.05], [0.0625, 0.054], [0.0615, 0.062]], 12), GILD)
    for (let k = 0; k < n; k++) {
      const a = k * 2.4,
        up = 1 - (k / n) * 0.55
      put('leaf', leaf(tall * (0.65 + 0.35 * up), 0.075, 0.4, 4), {...look, smooth: 0}, undefined, move(0.012 * Math.sin(a), 0.085, 0.012 * Math.cos(a)).multiply(turn(0, a, 0)).multiply(turn(0.95 - 0.8 * up, 0, 0)).multiply(new T.Matrix4().makeScale(1, 1, 0.8)))
    }
    put('eye', ball(0.017, 1), GLOSS, new T.Color(1.6, 0.9, 0.3), move(0, 0.085 + tall * 0.98, 0.03))
    put('leaf', tube([[0, 0.08, 0], [0.004, 0.085 + tall * 0.6, 0.004], [0, 0.085 + tall * 0.96, 0.028]], 0.0045, {n: 4, steps: 5}), {...look, smooth: 0})
  }
  pot(2.35, '#2a7a72', LEAVES[2], 7, 0.24)
  pot(4.45, '#d8b48a', LEAVES[0], 8, 0.2)
  pot(-1.6, '#7a4cc0', LEAVES[0], 7, 0.26)
  pot(7.4, '#c8505c', LEAVES[2], 7, 0.22)
  letters(M(2.72, 0.9, 9.79, 0.1), 6)
  letters(M(-0.55, 0.9, 9.79, -0.1), 4)

  // ---------------- the steam that has fallen asleep over the cup
  const HOME = [X[2] + 0.27, TOP + 0.157, 4.285],
    ghost = s.part('sleeper', HOME),
    puff = at(turn(0, PI - 0.1, 0), 'sleeper'),
    R = t => (t > 0.7 ? 0.067 * Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 2)) : 0.011 + 0.012 * t + (0.0476 * (1 - Math.cos((PI * Math.max(0, t - 0.15)) / 0.55))) / 2)
  puff('glass', tube([[0.004, -0.03, 0], [0.014, 0.02, 0], [0.004, 0.06, 0], [-0.004, 0.095, 0], [-0.008, 0.14, 0], [-0.01, 0.185, 0], [-0.01, 0.2205, 0]], R, {n: 16, steps: 20}), {a: '#efeaff', b: '#c0b8e8', c: '#ffffff', k: [0.62], smooth: 70})
  for (const e of [-1, 1]) puff('eye', tube([[-0.021, 0.006, -0.004], [-0.01, -0.004, 0.002], [0, -0.006, 0.003], [0.01, -0.004, 0.002], [0.021, 0.006, -0.004]].map(([x, y, z]) => [x * 0.8 - 0.01 + e * 0.031, y + 0.16, z + 0.0615]), 0.0032, {n: 5, steps: 8}), GLOSS, '#3a2c50')
  puff('eye', tube([[-0.009, 0.003, 0], [0, -0.003, 0.001], [0.009, 0.003, 0]].map(([x, y, z]) => [x - 0.01, y + 0.139, z + 0.0665]), 0.0026, {n: 5, steps: 5}), GLOSS, '#3a2c50')

  s.own(screen(faces))
  s.own(bulbs(lit, true))
  const group = s.finish(),
    hand = group.getObjectByName('hand')
  return {
    group,
    tick(t) {
      ghost.position.y = HOME[1] + 0.03 * Math.sin(t * 0.8)
      ghost.rotation.z = 0.06 * Math.sin(t * 0.55)
      ghost.scale.setScalar(1 + 0.02 * Math.sin(t * 1.6))
      hand.rotation.set(0, 0, 0)
      hand.rotateOnAxis(AXIS, 0.35 * Math.sin(t * 0.7) * Math.exp(-(t % 9) * 0.5))
    },
  }
}
const MID_Z = 5.68,
  AXIS = new T.Vector3(0, 0, 1).applyMatrix4(new T.Matrix4().extractRotation(M(0, 0, 0, 0.24)))
