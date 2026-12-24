// What is polished in the office: gold frames, the desk, the lamp, the name plate, the chair. Smooth shapes that mirror a painted room,
// so gold looks like gold without a single extra lamp. Meters, as three.js counts them: x right, y up, z toward the lens.
import * as T from 'three'

/** A room to be mirrored: plum all round, warm lamps above, a bright strip at the height of the eyes. */
function mirrored() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const x = c.getContext('2d'),
    g = x.createLinearGradient(0, 0, 0, 128)
  for (const [at, color] of [
    [0, '#ffdfae'],
    [0.2, '#e09a6a'],
    [0.38, '#6a3c86'],
    [0.52, '#3a2260'],
    [0.7, '#4a2648'],
    [1, '#2a1430'],
  ])
    g.addColorStop(at, color)
  x.fillStyle = g
  x.fillRect(0, 0, 256, 128)
  x.filter = 'blur(3px)'
  x.fillStyle = '#fff6e0'
  for (const [px, py, w, h] of [
    [20, 26, 34, 9],
    [92, 20, 26, 8],
    [150, 28, 40, 10],
    [214, 22, 26, 8],
    [64, 48, 8, 24],
    [180, 48, 8, 22],
  ])
    x.fillRect(px, py, w, h)
  const t = new T.CanvasTexture(c)
  t.mapping = T.EquirectangularReflectionMapping
  t.colorSpace = T.SRGBColorSpace
  return t
}
/** A box with round corners as a flat shape around (0,0); a hole makes a frame of it. slim: how much narrower it is at the top. */
function rounded(w, h, r, slim = 0) {
  const s = new T.Shape(),
    a = w / 2,
    b = h / 2,
    c = a - slim
  s.moveTo(-a + r, -b)
  s.lineTo(a - r, -b)
  s.quadraticCurveTo(a, -b, a - (slim * r) / h, -b + r)
  s.lineTo(c + (slim * r) / h, b - r)
  s.quadraticCurveTo(c, b, c - r, b)
  s.lineTo(-c + r, b)
  s.quadraticCurveTo(-c, b, -c - (slim * r) / h, b - r)
  s.lineTo(-a + (slim * r) / h, -b + r)
  s.quadraticCurveTo(-a, -b, -a + r, -b)
  return s
}
/** Wood drawn once: long grain, a few dark veins. */
function wood(light, dark) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')
  x.fillStyle = light
  x.fillRect(0, 0, 256, 256)
  x.strokeStyle = dark
  for (let i = 0; i < 90; i++) {
    const y = (i * 47) % 256
    x.globalAlpha = 0.05 + ((i * 13) % 9) / 60
    x.lineWidth = 0.6 + (i % 4) * 0.7
    x.beginPath()
    x.moveTo(0, y)
    x.bezierCurveTo(80, y + ((i * 7) % 11) - 5, 170, y - ((i * 5) % 9) + 4, 256, y)
    x.stroke()
  }
  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.colorSpace = T.SRGBColorSpace
  return t
}

/** Adds the polished things to the scene; everything that must be freed goes into `made`. plate: the picture on the name plate. */
export function fittings(scene, made, plate) {
  const room = mirrored(),
    top = wood('#a3562f', '#4a1d10'),
    side = wood('#74402a', '#2c120c'),
    finish = (color, o = {}) =>
      new T.MeshStandardMaterial({color, envMap: room, metalness: 0.1, roughness: 0.35, envMapIntensity: 1, ...o}),
    gold = finish('#ffbf47', {metalness: 0.85, roughness: 0.18, envMapIntensity: 2, emissive: '#b8690c', emissiveIntensity: 0.42}),
    brass = finish('#ffc757', {metalness: 0.6, roughness: 0.25, envMapIntensity: 1.6, emissive: '#d8901c', emissiveIntensity: 0.7}),
    teal = finish('#0f6e70', {roughness: 0.3, envMapIntensity: 0.9}),
    desk = finish('#ffffff', {map: top, roughness: 0.22, envMapIntensity: 0.95}),
    body = finish('#ffffff', {map: side, roughness: 0.42, envMapIntensity: 0.5}),
    panel = finish('#ffd9a8', {map: side, roughness: 0.36, envMapIntensity: 0.6}),
    green = finish('#0f9a5c', {roughness: 0.14, envMapIntensity: 1.5, side: T.DoubleSide, emissive: '#0a5a34', emissiveIntensity: 0.35}),
    bulb = new T.MeshBasicMaterial({color: '#fff6cf', toneMapped: false})
  made.push(room, top, side, gold, brass, teal, desk, body, panel, green, bulb)
  const add = (geo, material, x = 0, y = 0, z = 0) => {
      const m = new T.Mesh(geo, material)
      m.position.set(x, y, z)
      scene.add(m)
      made.push(geo)
      return m
    },
    slab = (shape, depth, bevel, steps = 4) =>
      new T.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: steps,
        curveSegments: 10,
      })
  // frames: the window onto the park, the chart, himself
  for (const [x, y, w, h] of [
    [-1.55, 1.95, 1.4, 1.04],
    [1.2, 2.05, 0.94, 0.7],
    [2.3, 2, 0.5, 0.54],
  ]) {
    const s = rounded(w + 0.09, h + 0.09, 0.055)
    s.holes.push(rounded(w + 0.03, h + 0.03, 0.035))
    add(slab(s, 0.02, 0.028, 6), gold, x, y, -1.47)
    const lip = rounded(w - 0.005, h - 0.005, 0.03) // a second, thinner step toward the picture
    lip.holes.push(rounded(w - 0.02, h - 0.02, 0.025))
    add(slab(lip, 0.01, 0.011), gold, x, y, -1.445)
  }
  // the rail along the wall
  add(new T.CapsuleGeometry(0.026, 9, 4, 10).rotateZ(Math.PI / 2), gold, 0, 0.985, -1.42)
  // the desk: a thick round top, a body, two raised panels
  const lid = add(slab(rounded(2.3, 0.92, 0.12), 0.05, 0.036, 6), desk, 0, 0.905, 0.2)
  lid.rotation.x = -Math.PI / 2
  add(slab(rounded(2.12, 0.86, 0.03), 0.7, 0.01), body, 0, 0.43, -0.1)
  for (const s of [-1, 1]) add(slab(rounded(0.66, 0.5, 0.045), 0.012, 0.014), panel, s * 0.52, 0.52, 0.612)
  // the name plate leans back a little
  const p = add(slab(rounded(0.6, 0.11, 0.02, 0.025), 0.02, 0.016, 5), brass, -0.02, 1.045, 0.56)
  p.rotation.x = -0.14
  const words = add(
    new T.PlaneGeometry(0.56, 0.107),
    new T.MeshBasicMaterial({map: plate, transparent: true, toneMapped: false}),
    -0.02,
    1.043,
    0.602,
  )
  words.rotation.x = -0.14
  made.push(words.material, plate)
  // the lamp: a brass foot, a neck like a swan's, a green shade with a warm mouth
  add(new T.CylinderGeometry(0.115, 0.14, 0.035, 28), gold, -1, 1, -0.02)
  add(new T.SphereGeometry(0.045, 16, 10), gold, -1, 1.025, -0.02)
  const neck = new T.CatmullRomCurve3(
    [
      [-1, 1, -0.02],
      [-1.03, 1.17, -0.04],
      [-1.08, 1.4, -0.06],
      [-1.02, 1.62, -0.03],
      [-0.88, 1.68, 0.03],
      [-0.78, 1.6, 0.08],
    ].map(a => new T.Vector3(...a)),
  )
  add(new T.TubeGeometry(neck, 40, 0.026, 12), gold)
  const shade = new T.Group()
  shade.position.set(-0.75, 1.5, 0.1)
  shade.rotation.set(0.1, 0, 0.26)
  scene.add(shade)
  const on = m => shade.add(m)
  on(
    add(
      new T.LatheGeometry(
        [
          [0.035, 0.13],
          [0.09, 0.118],
          [0.15, 0.085],
          [0.195, 0.03],
          [0.215, -0.045],
        ].map(a => new T.Vector2(...a)),
        36,
      ),
      green,
    ),
  )
  on(add(new T.TorusGeometry(0.215, 0.011, 8, 40).rotateX(Math.PI / 2), gold, 0, -0.046))
  on(add(new T.CylinderGeometry(0.035, 0.045, 0.045, 16), gold, 0, 0.14))
  on(add(new T.SphereGeometry(0.07, 18, 12), bulb, 0, -0.03))
  // his chair, taller than he needs
  add(slab(rounded(0.74, 0.9, 0.17, 0.04), 0.06, 0.05, 6), teal, 0.1, 1.27, -0.86)
}
