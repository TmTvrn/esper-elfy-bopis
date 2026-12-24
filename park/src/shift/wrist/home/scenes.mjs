// The small worlds inside the tiles of the front menu. Each is a handful of glossy solids on a patch of colored ground, and each does
// one thing over and over. buildScenes()[id] = {scene, cam, step(t, lit)}; lit: 0 to 1 while the tile is chosen.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {geometry} from '../../../core/prop-kit.mjs'
import '../../work-tools.mjs'
import {TOTE} from '../tokens.mjs'

const {sin, cos, PI, abs, min, max, floor} = Math
const ease = k => k * k * (3 - 2 * k),
  wrap = v => v - floor(v)

export function buildScenes(env) {
  const made = [],
    keep = o => (made.push(o), o)
  const paints = new Map()
  /** Toy plastic: colored light in the depth, a clear coat on top. */
  const gloss = (color, o = {}) => {
    const key = color + JSON.stringify(o)
    if (!paints.has(key))
      paints.set(
        key,
        keep(
          new T.MeshPhysicalMaterial({
            color,
            roughness: 0.34,
            clearcoat: 1,
            clearcoatRoughness: 0.05,
            envMap: env,
            envMapIntensity: 1.15,
            ...o,
          }),
        ),
      )
    return paints.get(key)
  }
  const glow = (color, k = 1.6) => gloss(color, {emissive: color, emissiveIntensity: k, clearcoat: 0})
  const put = (parent, geo, mat, x = 0, y = 0, z = 0, o = {}) => {
    const m = new T.Mesh(keep(geo), mat)
    m.position.set(x, y, z)
    m.castShadow = o.shade !== false
    m.receiveShadow = true
    if (o.s) m.scale.set(...[o.s].flat().concat(o.s.length ? [] : [o.s, o.s]))
    if (o.r) m.rotation.set(...o.r)
    parent.add(m)
    return m
  }
  const ball = (r, n = 32) => new T.SphereGeometry(r, n, floor(n * 0.7)),
    disc = (r, h, r2 = r, n = 48) => new T.CylinderGeometry(r2, r, h, n),
    torus = (r, t, n = 40, arc = PI * 2) => new T.TorusGeometry(r, t, 14, n, arc)
  /** A box with soft edges. */
  const soft = (w, h, d, r = min(w, h, d) * 0.22) => {
    const s = new T.Shape(),
      a = w / 2 - r,
      b = h / 2 - r
    s.absarc(a, b, r, 0, PI / 2)
    s.absarc(-a, b, r, PI / 2, PI)
    s.absarc(-a, -b, r, PI, PI * 1.5)
    s.absarc(a, -b, r, PI * 1.5, PI * 2)
    const e = r * 0.45,
      g = new T.ExtrudeGeometry(s, {depth: max(0.001, d - e * 2), bevelSize: e, bevelThickness: e, bevelSegments: 3, curveSegments: 6})
    g.translate(0, 0, -d / 2 + e)
    return g
  }
  /** A star to lie on something: its middle at 0, looking to +z. */
  const star = (r, d = r * 0.3) => {
    const s = new T.Shape()
    for (let i = 0; i < 10; i++) {
      const a = PI / 2 + (i * PI) / 5,
        q = i % 2 ? r * 0.52 : r
      s[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q)
    }
    return new T.ExtrudeGeometry(s, {depth: d, bevelSize: r * 0.12, bevelThickness: r * 0.12, bevelSegments: 2})
  }
  /** Several solids of one paint as a single one, which is drawn at once. */
  const joined = list => {
    const g = mergeGeometries(list.map(g => (g.index ? g.toNonIndexed() : g)))
    list.forEach(g => g.dispose())
    return g
  }
  const turned = (pts, n = 48) =>
    new T.LatheGeometry(
      pts.map(p => new T.Vector2(...p)),
      n,
    )
  function stage({ground, back, sun = '#fff1d6', at = [0, 1.5, 6], to = [0, 0.75, 0], fov = 28}) {
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(fov, 1, 0.1, 60),
      key = new T.DirectionalLight(sun, 4)
    // The air of the small world is deep above and lit near the ground.
    const [high, low] = back.map(c => new T.Color(c)),
      air = new T.Mesh(
        keep(new T.PlaneGeometry(2, 2)),
        keep(
          new T.ShaderMaterial({
            uniforms: {high: {value: high}, low: {value: low}},
            vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=vec4(position.xy,1.,1.);}',
            fragmentShader: 'varying float y;uniform vec3 high,low;void main(){gl_FragColor=vec4(mix(low,high,smoothstep(.22,.92,y)),1.);}',
            depthTest: false,
            depthWrite: false,
          }),
        ),
      )
    air.frustumCulled = false
    air.renderOrder = -1
    scene.add(air)
    const away = Math.hypot(...at.map((v, i) => v - to[i]))
    scene.fog = new T.Fog(low, away * 1.1, away * 1.36)
    key.position.set(-3, 6, 4)
    key.castShadow = true
    key.shadow.mapSize.set(512, 512)
    key.shadow.radius = 5
    Object.assign(key.shadow.camera, {left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 14})
    key.shadow.bias = -0.0008
    key.shadow.normalBias = 0.03
    const rim = new T.DirectionalLight('#9fe9ff', 2.2)
    rim.position.set(4, 2, -4)
    scene.add(key, rim, new T.HemisphereLight('#e6ecff', ground, 0.7))
    // The ground swells up in the middle, as if it were the inside of the pod.
    put(
      scene,
      turned([[9, -1.2], [6, -0.5], [3.4, -0.1], [1.8, -0.012], [0, 0]].reverse()),
      gloss(ground, {side: T.DoubleSide, envMapIntensity: 0.35, roughness: 0.55, clearcoat: 0.4}),
      0,
      0,
      0,
      {shade: false},
    )
    cam.position.set(...at)
    cam.lookAt(...to)
    const home = cam.position.clone(),
      aim = new T.Vector3(...to)
    return {
      scene,
      cam,
      key,
      high,
      low,
      /** The camera leans in and sways while the tile is chosen. */
      sway(t, lit, dx = 0.5) {
        cam.position.copy(home).lerp(aim, 0.11 * lit)
        cam.position.x += sin(t * 0.5) * dx * (0.35 + 0.65 * lit)
        cam.lookAt(aim)
      },
    }
  }
  const packs = ['#ff6f91', '#34c9c2', '#ffc33d', '#8f7bff', '#ff8a4c', '#58c96e', '#4aa8ff']
  /** A toy box with a round window and a stripe. */
  const pack = (i, w = 0.42, h = 0.5, d = 0.26) => {
    const g = new T.Group(),
      c = packs[i % packs.length]
    put(g, soft(w, h, d, 0.05), gloss(c), 0, h / 2, 0)
    put(g, disc(w * 0.3, 0.02), gloss('#fff8e6'), 0, h * 0.6, d / 2 + 0.004, {r: [PI / 2, 0, 0]})
    put(g, ball(w * 0.17, 20), gloss(packs[(i + 3) % packs.length]), 0, h * 0.6, d / 2 + 0.02, {s: [1, 1, 0.55]})
    put(g, soft(w * 0.8, h * 0.1, 0.02, 0.012), gloss('#fff8e6'), 0, h * 0.18, d / 2 + 0.006)
    return g
  }

  const out = {}
  // ---- the week: the park on its hill, with a sun and a moon that go round it ----
  {
    const S = stage({ground: '#48bfae', back: ['#35699f', '#7dbde2'], at: [0, 2.2, 8.1], to: [0.1, 1.03, 0], fov: 29}),
      hill = new T.Group(),
      windows = [],
      frames = [],
      spills = [],
      panes = [[], [], []] // three choirs of lamps, which breathe in turn
    const stone = ['#7350c4', '#8160cc', '#9172d6']
    for (let i = 0; i < 3; i++) {
      const r = 1.5 - i * 0.36,
        y = i * 0.56
      put(hill, turned([[0, 0], [r, 0], [r + 0.06, 0.05], [r, 0.42], [r - 0.08, 0.5], [0, 0.52]]), gloss(stone[i], {roughness: 0.2, envMapIntensity: 0.95}), 0, y, 0)
      put(hill, torus(r - 0.005, 0.034, 72), gloss('#f0b04a', {metalness: 0.85, roughness: 0.2, envMapIntensity: 1.3}), 0, y + 0.47, 0, {r: [PI / 2, 0, 0]})
      const n = 9 - i * 2
      for (let j = 0; j < n; j++) {
        const a = -1.25 + (2.5 * j) / (n - 1),
          at = (g, out) => g.rotateY(a).translate(sin(a) * (r + out), y + 0.23, cos(a) * (r + out))
        frames.push(at(soft(0.194, 0.3, 0.045, 0.096), 0.004))
        panes[j % 3].push(at(soft(0.166, 0.274, 0.05, 0.082), 0.02))
        // What a lamp throws on the shiny roof below it.
        if (i) spills.push(new T.PlaneGeometry(0.42, 0.4).rotateX(-PI / 2).translate(0, 0, r + 0.2).rotateY(a).translate(0, y - 0.034, 0))
      }
    }
    put(hill, joined(frames), gloss('#ffae58', {emissive: '#ff8a2c', emissiveIntensity: 0.2}), 0, 0, 0, {shade: false})
    // Behind each pane burns a lamp: pale in the middle, amber toward the frame.
    const page = Object.assign(document.createElement('canvas'), {width: 32, height: 64}),
      ink = page.getContext('2d'),
      shine = ink.createRadialGradient(16, 34, 2, 16, 32, 33)
    for (const [k, c] of [[0, '#ffe08c'], [0.5, '#ffd06a'], [0.85, '#ffb445'], [1, '#ff9a30']]) shine.addColorStop(k, c)
    ink.fillStyle = shine
    ink.fillRect(0, 0, 32, 64)
    const lampLight = keep(new T.CanvasTexture(page))
    lampLight.colorSpace = T.SRGBColorSpace
    lampLight.repeat.set(1 / 0.16, 1 / 0.275)
    lampLight.offset.set(0.5, 0.5)
    for (const p of panes)
      windows.push(put(hill, joined(p), keep(new T.MeshPhysicalMaterial({color: '#332010', emissive: '#ffffff', emissiveMap: lampLight, roughness: 0.3, envMap: env, envMapIntensity: 0.4})), 0, 0, 0, {shade: false}))
    const pool = Object.assign(document.createElement('canvas'), {width: 32, height: 32}),
      pen = pool.getContext('2d'),
      fall = pen.createRadialGradient(16, 13, 0, 16, 16, 16)
    fall.addColorStop(0, '#ff9d8a')
    fall.addColorStop(0.4, '#b04e7c90')
    fall.addColorStop(1, '#00000000')
    pen.fillStyle = fall
    pen.fillRect(0, 0, 32, 32)
    const onRoof = keep(new T.CanvasTexture(pool))
    onRoof.colorSpace = T.SRGBColorSpace
    put(hill, joined(spills), keep(new T.MeshBasicMaterial({map: onRoof, transparent: true, blending: T.AdditiveBlending, depthWrite: false})), 0, 0, 0, {shade: false})
    put(hill, ball(0.62), gloss('#bfe6ff', {transparent: true, opacity: 0.1, roughness: 0.04, envMapIntensity: 1.2, depthWrite: false}), 0, 1.68, 0, {
      s: [1, 0.92, 1],
      shade: false,
    })
    put(hill, joined([torus(0.61, 0.016, 64).rotateX(PI / 2), torus(0.615, 0.009, 64, PI).scale(1, 0.92, 1)]), glow('#bff0ff', 0.7), 0, 1.7, 0, {shade: false})
    const cut = [[0, 0.36], [0.2, 0.13], [0.34, -0.17], [0.24, -0.25], [0, -0.26]].map(p => new T.Vector2(...p)).reverse(),
      gem = put(hill, new T.LatheGeometry(cut, 6), gloss('#ff7cc6', {emissive: '#ff5ab0', emissiveIntensity: 0.12, flatShading: true, envMapIntensity: 1.1, roughness: 0.16, clearcoat: 0.6}), 0, 1.9, 0, {s: 0.86})
    const wheel = new T.Group()
    const spoke = i => new T.CylinderGeometry(0.016, 0.016, 0.76, 8).rotateZ((i / 8) * PI * 2 - PI / 2).translate(cos((i / 8) * PI * 2) * 0.39, sin((i / 8) * PI * 2) * 0.39, 0)
    put(wheel, joined([torus(0.78, 0.045), ball(0.09, 16), ...Array.from({length: 8}, (_, i) => spoke(i))]), gloss('#fff0d2', {roughness: 0.25}))
    put(wheel, torus(0.6, 0.02), gloss('#ffcf5c'))
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2
      put(wheel, ball(0.11, 18), gloss(packs[i % 7]), cos(a) * 0.78, sin(a) * 0.78, 0.05)
    }
    wheel.position.set(1.75, 0.98, -0.5)
    wheel.rotation.y = -0.35
    S.scene.add(hill, wheel)
    put(S.scene, disc(0.05, 1, 0.07), gloss('#fff4da'), 1.7, 0.45, -0.62, {r: [0, 0, 0.12]})
    // small trees like drops
    for (const [x, z, s, c] of [
      [-1.95, 0.4, 0.34, '#2fae7e'],
      [-1.6, 1.25, 0.24, '#7fd65f'],
      [1.35, 1.5, 0.26, '#2fae7e'],
      [2.4, 0.6, 0.2, '#7fd65f'],
      [-2.6, -0.4, 0.3, '#ff9fc0'],
    ])
      put(S.scene, turned([[0, 0], [0.7, 0.12], [0.86, 0.6], [0.5, 1.3], [0.12, 1.9], [0, 2]]), gloss(c), x, -0.05, z, {s})
    const sun = put(S.scene, ball(0.33), glow('#ffb52e', 1.5), 0, 0, 0, {shade: false}),
      moon = put(S.scene, ball(0.2), glow('#dfe6ff', 1.2), 0, 0, 0, {shade: false}),
      // [high, low] of the air, by day, at the two ends of it and at night
      day = ['#2f639c', '#74b4dc'].map(c => new T.Color(c)),
      dusk = ['#4458b8', '#ff9f86'].map(c => new T.Color(c)),
      night = ['#10195c', '#4a5cc4'].map(c => new T.Color(c)),
      puff = [[0.02, 0.06, 0.23], [0.25, -0.02, 0.17], [-0.23, -0.02, 0.16], [0.42, -0.08, 0.1], [-0.4, -0.08, 0.1], [0.1, -0.09, 0.12], [-0.1, -0.09, 0.12]].map(([x, y, r]) =>
        ball(r, 16).scale(1, 0.8, 0.6).translate(x, y, 0),
      ),
      cloud = joined(puff),
      vapor = gloss('#8f98ee', {emissive: '#5560d0', emissiveIntensity: 0.4, clearcoat: 0, roughness: 0.8, envMapIntensity: 0.3}),
      clouds = [[-1.5, 2.2, 1], [-1.95, 1.45, 0.95]].map(([x, y, s]) => put(S.scene, cloud, vapor, x, y, -1.5, {s, shade: false}))
    out.week = {
      ...S,
      step(t, lit) {
        const a = wrap(t * 0.035 + 0.18) * PI * 2, // one day in about half a minute
          h = sin(a)
        sun.position.set(-cos(a) * 3, 0.6 + h * 2.25, -1.8)
        moon.position.set(cos(a) * 3, 0.6 - h * 2.1, -1.8)
        const light = ease(min(1, max(0, (h + 0.25) / 0.7))),
          red = max(0, 1 - abs(h - 0.12) * 2.6)
        for (const [i, c] of [S.high, S.low].entries()) c.copy(night[i]).lerp(day[i], light).lerp(dusk[i], red * 0.8)
        S.scene.fog.color.copy(S.low)
        gem.rotation.y = t * 0.3
        clouds.forEach((c, i) => (c.position.x = [-1.5, -1.95][i] + sin(t * 0.13 + i * 2) * 0.12))
        S.key.intensity = 0.7 + 2.6 * light
        S.key.position.x = -cos(a) * 4
        for (const [i, w] of windows.entries()) w.material.emissiveIntensity = 1.3 + (1 - light) * (0.6 + sin(t * 2 + i * 2.3) * 0.25)
        wheel.rotation.z = t * 0.22
        S.sway(t, lit, 0.35)
      },
    }
  }
  /** The pick cart of the game itself, in this paint. */
  const cart = () => {
    const g = new T.Group(),
      parts = geometry('cart_pick'),
      paint = keep(
        new T.MeshPhysicalMaterial({
          vertexColors: true,
          roughness: 0.35,
          clearcoat: 1,
          envMap: env,
          envMapIntensity: 0.9,
          side: T.DoubleSide,
        }),
      )
    for (const k of ['solid', 'glow'])
      if (parts[k]) {
        const m = new T.Mesh(parts[k], paint)
        m.castShadow = m.receiveShadow = true
        g.add(m)
      }
    return g
  }
  // ---- the spree: a cart that has no intention of slowing down ----
  {
    const S = stage({ground: '#ff9a3d', back: ['#84509a', '#f88a86'], at: [2.6, 1.65, 4.6], to: [0.1, 1.0, 0], fov: 33}),
      c = cart(),
      load = new T.Group(),
      streaks = []
    c.scale.setScalar(1.14)
    S.scene.add(c)
    c.add(load)
    for (let i = 0; i < 6; i++) {
      const p = i < 2 ? pack([3, 1][i], 0.32, 0.3, 0.3) : new T.Group()
      if (i > 1) put(p, soft(0.34, 0.3, 0.32, 0.06), gloss(['#ff9a2e', '#9a7dff', '#ff9a2e', '#3fb968'][i - 2]), 0, 0.15, 0)
      p.userData = {x: ((i % 2) - 0.5) * 0.34, y: 0.72 + floor(i / 2) * 0.305, z: [0.04, 0.06, 0, 0.02, 0.03, -0.02][i], i}
      load.add(p)
    }
    for (let i = 0; i < 8; i++)
      streaks.push(
        put(
          S.scene,
          soft(0.036, 0.036, 0.75, 0.017),
          glow(i % 3 ? '#fff3d0' : '#7ef0ff', 0.9),
          0.75 + ((i * 0.37) % 0.9),
          0.1 + ((i * 0.77) % 1.7),
          0,
          {shade: false},
        ),
      )
    out.spree = {
      ...S,
      step(t, lit) {
        const sl = sin(t * 1.7)
        c.rotation.set(0, 0.62 + sl * 0.3, sl * 0.05)
        c.position.set(sl * 0.28 - 0.05, abs(sin(t * 9)) * 0.02, 0)
        for (const p of load.children) {
          const {x, y, z, i} = p.userData,
            hop = max(0, sin(t * 3.4 - i * 0.5)) * 0.045 * (i + 1) * (0.5 + lit * 0.6)
          p.position.set(x + sl * -0.035 * i, y + hop, z)
          p.rotation.set(0, [0, 0.06, -0.08, 0.1, 0.05, -0.16][i], sl * 0.03 * i)
        }
        streaks.forEach((s, i) => (s.position.z = 1.4 - wrap(t * (1.1 + (i % 4) * 0.25) + i * 0.37) * 5))
        S.sway(t, lit, 0.3)
      },
    }
  }
  // ---- practice: one pack, one tote, again and again ----
  {
    const S = stage({ground: '#7fd05a', back: ['#2f7884', '#8fd968'], at: [0, 1.9, 5.3], to: [0.18, 0.62, 0], fov: 28}),
      tote = new T.Group(),
      toy = pack(0, 0.4, 0.46, 0.26),
      ringed = put(S.scene, torus(0.62, 0.035), glow('#ffffff', 0.8), 0.22, 0.03, 0, {r: [PI / 2, 0, 0], shade: false})
    const side = gloss(TOTE[1].color)
    for (const [w, d, x, z] of [[1.06, 0.06, 0, 0.36], [1.06, 0.06, 0, -0.36], [0.06, 0.72, 0.52, 0], [0.06, 0.72, -0.52, 0]])
      put(tote, soft(w, 0.56, d, 0.028), side, x, 0.29, z)
    put(tote, soft(1.06, 0.05, 0.74, 0.02), side, 0, 0.03, 0)
    put(tote, soft(1.16, 0.08, 0.1, 0.035), gloss('#fff8e6'), 0, 0.58, 0.38)
    put(tote, star(0.13), gloss('#ffd34d'), 0, 0.3, 0.4)
    tote.position.set(0.22, 0, 0)
    toy.children.forEach(m => (m.castShadow = true))
    S.scene.add(tote, toy)
    out.practice = {
      ...S,
      step(t, lit) {
        const k = wrap(t * 0.36),
          f = k < 0.42 ? ease(k / 0.42) : 1,
          land = max(0, 1 - abs(k - 0.45) * 14),
          away = k > 0.86 ? ease((k - 0.86) / 0.14) : 0
        toy.position.set(-0.95 + 1.17 * f, 0.02 + sin(PI * f) * 1.25 + f * 0.1 - away * 0.2, 0)
        toy.rotation.set(0, f * PI * 2, sin(PI * f) * -0.5)
        toy.scale.setScalar(k < 0.05 ? ease(k / 0.05) : 1 - away)
        tote.scale.set(1 + land * 0.07, 1 - land * 0.13, 1 + land * 0.07)
        const r = k > 0.44 && k < 0.8 ? (k - 0.44) / 0.36 : 0
        ringed.scale.setScalar(1.15 + r * 1.35)
        ringed.material.opacity = r ? 1 - r : k > 0.8 ? (k - 0.8) * 4 : 0.8
        S.sway(t, lit)
      },
    }
    ringed.material = keep(ringed.material.clone())
    ringed.material.transparent = true
  }
  // ---- the old shift: twelve minutes under a glass bell ----
  {
    const S = stage({ground: '#3fb7c9', back: ['#1f8fa6', '#9be8e6'], at: [0, 1.35, 5], to: [0, 0.94, 0], fov: 26}),
      g = new T.Group()
    put(g, turned([[0, 0], [0.8, 0], [0.86, 0.08], [0.7, 0.2], [0.3, 0.26], [0, 0.26]]), gloss('#ff9a52'))
    put(g, disc(0.7, 0.2), gloss('#fff6e0'), 0, 1.02, 0, {r: [PI / 2, 0, 0]})
    put(g, torus(0.71, 0.07), gloss('#ffc265', {metalness: 0.35, roughness: 0.25}), 0, 1.02, 0.06)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2
      put(g, ball(i % 3 ? 0.03 : 0.06, 14), gloss(i % 3 ? '#157a80' : '#ff6f91'), sin(a) * 0.54, 1.02 + cos(a) * 0.54, 0.12, {
        s: [1, 1, 0.5],
      })
    }
    const long = new T.Group(),
      short = new T.Group()
    put(long, soft(0.055, 0.5, 0.04, 0.026), gloss('#2f5a9c'), 0, 0.2, 0)
    put(short, soft(0.08, 0.33, 0.04, 0.036), gloss('#2f5a9c'), 0, 0.12, 0)
    long.position.set(0, 1.02, 0.16)
    short.position.set(0, 1.02, 0.13)
    g.add(long, short)
    put(g, ball(0.06, 18), gloss('#ff6f91'), 0, 1.02, 0.19)
    S.scene.add(g)
    out.shift = {
      ...S,
      step(t, lit) {
        const b = t * (0.6 + lit * 1.4),
          tick = floor(b) + ease(min(1, wrap(b) * 4)) // it jumps from minute to minute
        long.rotation.z = -tick * (PI / 6)
        short.rotation.z = -tick * (PI / 72) + 0.9
        g.rotation.z = sin(t * 2.2) * 0.02
        S.sway(t, lit, 0.8)
      },
    }
  }
  // ---- order 4471: the last one on the stand, and somebody else has seen it ----
  {
    const S = stage({ground: '#6a45c8', back: ['#4a25ae', '#a477f2'], sun: '#ffe2c4', at: [0, 1.25, 5], to: [0, 0.96, 0], fov: 29.5})
    put(
      S.scene,
      turned([[0, 0], [0.62, 0], [0.66, 0.06], [0.42, 0.16], [0.34, 0.6], [0.5, 0.68], [0.52, 0.76], [0, 0.78]]),
      gloss('#fff4da'),
      0,
      0,
      0.3,
    )
    const gem = put(
        S.scene,
        new T.LatheGeometry([[0, -0.52], [0.36, 0.06], [0.2, 0.3], [0, 0.46]].map(p => new T.Vector2(...p)), 8),
        gloss('#ff5f92', {emissive: '#ff2f72', emissiveIntensity: 0.35, flatShading: true, envMapIntensity: 1.6}),
        0,
        1.42,
        0.3,
        {s: [0.9, 1.08, 0.8]},
      ),
      halo = put(S.scene, torus(0.72, 0.02), glow('#ffd878', 0.8), 0, 1.42, 0.3, {shade: false})
    const eyes = [-1, 1].map(s => {
      const e = new T.Group()
      put(e, ball(0.21, 28), gloss('#ffffff', {emissive: '#ffe9a0', emissiveIntensity: 0.35}), 0, 0, 0, {s: [1, 1.12, 0.7]})
      put(e, ball(0.11, 20), gloss('#24102e'), 0, 0, 0.12, {s: [0.8, 1.2, 0.6]})
      put(e, ball(0.03, 10), glow('#ffffff', 1.5), 0.05, 0.07, 0.19)
      e.position.set(s * 0.27, 0, -0.9)
      S.scene.add(e)
      return e
    })
    for (let i = 0; i < 3; i++)
      for (const s of [-1, 1])
        put(S.scene, ball(0.075, 16), gloss('#b893ff'), s * (0.62 + i * 0.13), 0.09, -0.35 + i * 0.04, {s: [0.8, 0.8, 1.5]})
    out['4471'] = {
      ...S,
      step(t, lit) {
        gem.rotation.y = t * (0.9 + lit)
        gem.position.y = 1.42 + sin(t * 1.8) * 0.05
        halo.rotation.set(1.32 + sin(t) * 0.08, -0.3 + sin(t * 0.6) * 0.15, 0)
        const peek = ease(min(1, max(0, sin(t * 0.7) * 1.8 + 0.4))),
          blink = wrap(t * 0.31) < 0.03 ? 0.1 : 1
        eyes.forEach((e, i) => {
          e.position.y = 0.2 + peek * 0.5
          e.position.x = (i ? 1 : -1) * 0.27 + sin(t * 0.7) * 0.75
          e.scale.set(1, blink, 1)
          e.rotation.set(-peek * 0.5, -sin(t * 0.7) * 0.6, 0)
        })
        S.sway(t, lit, 0.6)
      },
    }
  }
  // ---- my room: a shell with a lamp, a bed and one empty shelf ----
  {
    const S = stage({ground: '#d98bb8', back: ['#5a4aa0', '#5a4aa0'], sun: '#ffd9ac', at: [0.4, 1.5, 5.2], to: [0.12, 0.82, 0], fov: 32})
    put(
      S.scene,
      new T.SphereGeometry(1.75, 40, 24, 0, PI * 2, 0, PI * 0.62),
      gloss('#6d4fc8', {side: T.BackSide, clearcoat: 0.3, envMapIntensity: 0.35}),
      0,
      0.25,
      -0.1,
      {shade: false},
    )
    put(S.scene, disc(1.35, 0.06), gloss('#8f5fd0'), 0, 0.03, 0)
    put(S.scene, disc(0.7, 0.05), gloss('#f0609c'), 0.1, 0.075, 0.35)
    put(S.scene, disc(0.52, 0.05), gloss('#ff8fbe'), 0.1, 0.09, 0.35)
    put(S.scene, star(0.26, 0.02), gloss('#fff0cf'), 0.1, 0.115, 0.35, {r: [-PI / 2, 0, 0]})
    const bed = new T.Group()
    put(bed, soft(1.0, 0.28, 0.6, 0.12), gloss('#36c5c0'), 0, 0.2, 0)
    put(bed, soft(0.92, 0.16, 0.54, 0.07), gloss('#fff8ea'), 0.02, 0.38, 0)
    put(bed, ball(0.18), gloss('#ffd257'), -0.33, 0.5, 0, {s: [1, 0.6, 1.3]})
    bed.scale.setScalar(1.22)
    bed.position.set(-0.6, 0, -0.35)
    bed.rotation.y = 0.35
    put(S.scene, soft(0.95, 0.06, 0.26, 0.025), gloss('#f3b878'), 0.72, 1.18, -0.75, {r: [0, -0.35, 0]})
    const onShelf = [0, 2].map((c, i) => {
      const p = pack(c, 0.22, 0.28, 0.16)
      p.position.set(0.52 + i * 0.32, 1.21, -0.82 + i * 0.12)
      p.rotation.y = -0.35
      S.scene.add(p)
      return p
    })
    put(S.scene, disc(0.03, 0.8, 0.03, 12), gloss('#ffcf5c'), 0.95, 0.45, 0.1)
    put(S.scene, turned([[0, 0], [0.1, 0], [0.05, 0.04], [0.05, 0.28], [0.27, 0.3], [0.27, 0.36], [0, 0.37]]), gloss('#f0906a'), 0.95, 0.02, 0.1)
    const lamp = put(S.scene, turned([[0, 0.32], [0.1, 0.31], [0.24, 0.05], [0.27, 0], [0, 0.02]]), glow('#ffcf6e', 1.5), 0.95, 0.82, 0.1),
      shine = new T.PointLight('#ffce7a', 5, 4)
    shine.position.set(0.95, 0.9, 0.3)
    put(S.scene, disc(0.34, 0.03), glow('#9be9ff', 0.8), -0.62, 1.36, -1.28, {r: [PI / 2, 0, 0.1], shade: false})
    put(S.scene, torus(0.35, 0.05), gloss('#f3b878'), -0.62, 1.36, -1.25)
    S.scene.add(bed, shine)
    out.room = {
      ...S,
      step(t, lit) {
        lamp.material.emissiveIntensity = 0.9 + sin(t * 1.3) * 0.2 + lit * 0.7
        shine.intensity = 2.6 + lit * 3
        onShelf.forEach((p, i) => (p.position.y = 1.21 + max(0, sin(t * 2.4 + i * 1.7)) * 0.07 * (0.3 + lit)))
        S.sway(t, lit, 0.5)
      },
    }
  }
  // ---- the catalog: everything goes round ----
  {
    const S = stage({ground: '#f0cf96', back: ['#5f8f8a', '#ffe9a6'], at: [0, 1.75, 5.2], to: [0, 0.74, 0], fov: 31}),
      g = new T.Group()
    put(S.scene, turned([[0, 0], [1.5, 0], [1.56, 0.06], [1.5, 0.16], [0, 0.18]]), gloss('#f7deb0', {roughness: 0.7, clearcoat: 0.2}))
    put(S.scene, torus(1.5, 0.045), gloss('#ff8a4c'), 0, 0.15, 0, {r: [PI / 2, 0, 0]})
    const things = [
      p =>
        (['#ff6f91', '#ffc33d', '#34c9c2', '#8f7bff'].forEach((c, i) =>
          put(p, torus(0.25 - i * 0.045, 0.085), gloss(c), 0, 0.09 + i * 0.14, 0, {r: [PI / 2, 0, 0]}),
        ),
        put(p, ball(0.085), gloss('#2fc0a8'), 0, 0.68, 0)),
      p => {
        put(p, ball(0.32), gloss('#4aa8ff'), 0, 0.32, 0)
        for (const a of [0.4, 1.7, 2.9, 4.1, 5.3]) put(p, star(0.075, 0.012), gloss('#fff8e6'), sin(a) * 0.303, 0.36, cos(a) * 0.303, {r: [-0.12, a, 0, 'YXZ']})
      },
      p => p.add(pack(4, 0.44, 0.5, 0.26)),
      p => {
        put(
          p,
          turned([[0, 0], [0.05, 0.08], [0.34, 0.34], [0.36, 0.42], [0.1, 0.5], [0.05, 0.7], [0, 0.72]]),
          gloss('#58c96e'),
          0,
          0,
          0,
          {r: [0, 0, 0.16]},
        )
        put(p, torus(0.35, 0.03), gloss('#ffc33d'), -0.06, 0.38, 0, {r: [PI / 2 + 0.16, 0, 0]})
      },
      p => {
        for (const [i, c] of ['#8f7bff', '#ff8a4c', '#34c9c2'].entries())
          put(p, soft(0.3, 0.26, 0.3, 0.05), gloss(c), sin(i * 3) * 0.05, 0.13 + i * 0.265, 0, {r: [0, i * 0.5, 0]})
      },
    ].map((f, i) => {
      const p = new T.Group()
      f(p)
      p.userData.a = (i / 5) * PI * 2
      g.add(p)
      return p
    })
    g.position.y = 0.18
    S.scene.add(g)
    out.catalog = {
      ...S,
      step(t, lit) {
        for (const [i, p] of things.entries()) {
          const a = p.userData.a + t * 0.25
          p.position.set(sin(a) * 0.98, max(0, sin(t * 2.6 + i * 1.3)) * 0.16 * (0.25 + lit), cos(a) * 0.98)
          p.rotation.y = -t * 0.5 + i
          p.scale.setScalar(1.24 + max(0, cos(a)) * 0.2)
        }
        S.sway(t, lit, 0.3)
      },
    }
  }
  // ---- settings: knobs that turn, a drop that slides ----
  {
    const S = stage({ground: '#8fa9d8', back: ['#4f78d0', '#c4dcfa'], at: [0, 1.9, 4.8], to: [0, 0.66, 0], fov: 27}),
      board = new T.Group()
    put(board, soft(2.1, 1.42, 0.2, 0.3), gloss('#5470dc'), 0, 0, 0)
    put(board, soft(2.3, 0.2, 0.42, 0.09), gloss('#6d88ea'), 0, -0.66, 0.14)
    const knobs = [['#ff8a4c', -0.55, 0.28], ['#34c9c2', 0.1, 0.28]].map(([c, x, y]) => {
      const k = new T.Group()
      put(k, disc(0.25, 0.16, 0.22), gloss(c), 0, 0, 0.08, {r: [PI / 2, 0, 0]})
      put(k, soft(0.05, 0.16, 0.03, 0.02), gloss('#ffffff'), 0, 0.11, 0.17)
      k.position.set(x, y, 0.1)
      board.add(k)
      return k
    })
    put(board, soft(1.3, 0.13, 0.05, 0.06), gloss('#33437f'), -0.22, -0.34, 0.11)
    const bead = put(board, ball(0.15), gloss('#ffd34d'), 0, -0.34, 0.2),
      lever = new T.Group()
    put(lever, disc(0.035, 0.46, 0.03, 14), gloss('#5a6fa8'), 0, 0.23, 0)
    put(lever, ball(0.12), gloss('#ff6f91'), 0, 0.48, 0)
    lever.position.set(0.74, 0.12, 0.12)
    board.add(lever)
    const lights = [0, 1, 2].map(i =>
      put(board, ball(0.075, 16), keep(glow('#58c96e', 1).clone()), 0.6 + i * 0.16, -0.34, 0.12, {shade: false}),
    )
    board.position.set(0, 0.86, 0)
    board.rotation.x = -0.35
    board.scale.setScalar(0.92)
    S.scene.add(board)
    out.settings = {
      ...S,
      step(t, lit) {
        const v = 0.5 + 0.5 * sin(t * 0.9)
        knobs[0].rotation.z = sin(t * 0.7) * 1.8
        knobs[1].rotation.z = -t * (0.4 + lit)
        bead.position.x = -0.78 + v * 1.1
        lever.rotation.set(0.5, 0, sin(t * 1.1) > 0 ? -0.4 : 0.4)
        lights.forEach((l, i) => (l.material.emissiveIntensity = v * 3 > i ? 1.8 : 0.05))
        S.sway(t, lit)
      },
    }
  }
  return {
    scenes: out,
    free() {
      for (const o of made) o.dispose()
      for (const s of Object.values(out)) s.key.shadow.dispose?.()
    },
  }
}
/** A studio to be reflected in: a pale room with two long windows and a warm floor. */
export function studioLight(renderer) {
  const room = new T.Scene(),
    maker = new T.PMREMGenerator(renderer),
    flat = c => new T.MeshBasicMaterial({color: c, side: T.DoubleSide}),
    wall = new T.Mesh(
      new T.SphereGeometry(10, 24, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 p;void main(){float h=p.y/10.;vec3 c=mix(vec3(.75,.55,.42),vec3(.55,.8,.95),smoothstep(-.4,.5,h));gl_FragColor=vec4(c*mix(.22,.72,smoothstep(-1.,1.,h)),1.);}',
      }),
    )
  room.add(wall)
  for (const [x, y, z, w, h, k] of [[-5, 5, 4, 5, 2.6, 9], [5, 4, 5, 1.6, 5, 5], [0, 8, 0, 6, 6, 3]]) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), flat(new T.Color(k, k, k)))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  const target = maker.fromScene(room, 0.03)
  maker.dispose()
  room.traverse(o => {
    o.geometry?.dispose()
    o.material?.dispose()
  })
  return target
}
