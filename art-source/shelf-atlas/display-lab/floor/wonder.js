// The clockwork wheel. Two tread rings share one axle, leaving a slot for
// the fixed A-frame. Each pair of outward-facing passengers shares a pivot.
import {
  BufferGeometry, Color, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute,
  Group, InstancedMesh, Matrix3, Mesh, MeshBasicMaterial, MeshPhongMaterial, Object3D,
  Path, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector3,
} from 'three'

const tau = Math.PI * 2, half = Math.PI / 2
const { cos, sin } = Math
const axle = 6.42, track = 3.74, count = 8
const ink = 0x211837, tire = 0x332c51, grape = 0x51447a, petrol = 0x09496b
const cherry = 0xf33c50, berry = 0x9d2242, brass = 0xee8732, gold = 0xffc643
const ivory = 0xfff1c1, mint = 0x80fbe1, teal = 0x13bcbd
const bar = new CylinderGeometry(1, 1, 1, 10)
const button = new CylinderGeometry(1, 1, 1, 24).rotateX(half)
const ball = new SphereGeometry(1, 12, 8)
const pip = new SphereGeometry(1, 8, 5)
const bead = new SphereGeometry(1, 6, 4)

export function part(parent, geometry, tint, x, y, z, w = 1, h = w, d = w) {
  const o = new Object3D()
  o.geometry = geometry
  o.tint = tint
  o.position.set(x, y, z)
  o.scale.set(w, h, d)
  parent.add(o)
  return o
}

export function strut(parent, a, b, r, color) {
  const start = new Vector3(...a), end = new Vector3(...b)
  const mid = start.clone().lerp(end, 0.5)
  const o = part(parent, bar, color, mid.x, mid.y, mid.z, r, start.distanceTo(end), r)
  o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), end.sub(start).normalize())
}

function relief(shape, depth, radius, segments = 2) {
  return new ExtrudeGeometry(shape, {
    depth, bevelThickness: radius, bevelSize: radius, bevelSegments: segments, curveSegments: 2,
  }).translate(0, 0, -depth / 2)
}

// Bake the painted parts into one indexed mesh per moving joint. Add a cool
// shadow under each molded lip and a warmer tint on the raised surfaces.
export function bake(root, material, turning = false, paired = false) {
  root.updateMatrixWorld(true)
  const positions = [], normals = [], colors = [], indices = []
  const p = new Vector3(), n = new Vector3(), matrix = new Matrix3(), color = new Color()
  root.traverse(o => {
    const geom = o.geometry
    if (!geom) return
    matrix.getNormalMatrix(o.matrixWorld)
    const { position, normal } = geom.attributes
    const offset = positions.length / 3
    // Parts use numeric paint IDs and CSS hex strings from the shop palette.
    color.set(o.tint)
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld)
      n.fromBufferAttribute(normal, i).applyNormalMatrix(matrix)
      const shade = turning ? 0.67 + Math.abs(n.z) * 0.44 : 0.96 + n.y * 0.32
      positions.push(p.x, p.y, p.z)
      normals.push(n.x, n.y, n.z)
      colors.push(color.r * shade, color.g * shade, color.b * (0.3 + shade * 0.72))
    }
    if (geom.index) for (const i of geom.index.array) indices.push(offset + i)
    else for (let i = 0; i < position.count; i++) indices.push(offset + i)
  })
  // Mirror the moving assembly across its axle with reversed winding. The
  // second face adds no draw calls and stays visible from the return aisle.
  if (paired) {
    const count = positions.length / 3, end = indices.length
    for (let k = 0; k < 3 * count; k += 3) {
      positions.push(positions[k], positions[k + 1], -positions[k + 2])
      normals.push(normals[k], normals[k + 1], -normals[k + 2])
      colors.push(colors[k], colors[k + 1], colors[k + 2])
    }
    for (let i = 0; i < end; i += 3) indices.push(count + indices[i], count + indices[i + 2], count + indices[i + 1])
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  return new Mesh(geometry, material)
}

function stand() {
  const g = new Group()
  const plinth = new CylinderGeometry(1, 1, 1, 56)
  for (const [y, w, h, d, tint] of [
    [0.09, 4.99, 0.18, 2.12, ink], [0.20, 4.96, 0.08, 2.10, gold],
    [0.42, 4.87, 0.38, 2.04, petrol], [0.62, 4.91, 0.10, 2.07, teal],
    [0.69, 4.83, 0.07, 2.01, mint], [0.76, 4.72, 0.08, 1.94, grape],
  ]) part(g, plinth, tint, 0, y, 0, w, h, d)
  for (let i = 0; i < 36; i++) {
    const a = i * tau / 36
    part(g, bead, i % 2 ? gold : ivory, 4.86 * cos(a), 0.42, 2.03 * sin(a), 0.102)
  }
  for (const dir of [-1, 1]) {
    const x = dir * 2.8
    part(g, plinth, ink, x, 0.88, 0, 0.61, 0.17, 0.85)
    part(g, plinth, brass, x, 1.01, 0, 0.48, 0.12, 0.62)
    strut(g, [x, 0.97, 0], [0, axle, 0], 0.245, petrol)
    for (const z of [-0.22, 0.22]) strut(g, [x, 1.08, z], [0, axle, z], 0.043, mint)
  }
  part(g, button, brass, 0, axle, 0, 0.58, 0.58, 1.69)
  return g
}

function tireProfile() {
  // Deep rounded notches derive from study 139-01. A continuous die-cut
  // outline leaves no seams between the tread blocks and the sidewall.
  const shape = new Shape()
  for (let i = 0; i < 16; i++) {
    const a = i * tau / 16
    const at = (angle, r) => [r * cos(a + angle), r * sin(a + angle)]
    if (!i) shape.moveTo(...at(-tau / 32, 4.51))
    shape.lineTo(...at(-0.161, 4.51))
    shape.quadraticCurveTo(...at(-0.136, 4.51), ...at(-0.13, 4.66))
    shape.lineTo(...at(-0.106, 5.13))
    shape.quadraticCurveTo(...at(-0.104, 5.25), ...at(-0.075, 5.27))
    shape.quadraticCurveTo(...at(0, 5.31), ...at(0.075, 5.27))
    shape.quadraticCurveTo(...at(0.104, 5.25), ...at(0.106, 5.13))
    shape.lineTo(...at(0.13, 4.66))
    shape.quadraticCurveTo(...at(0.136, 4.51), ...at(0.161, 4.51))
    shape.lineTo(...at(tau / 32, 4.51))
  }
  const hole = new Path()
  hole.moveTo(3.62, 0)
  for (let i = 1; i < 80; i++) hole.lineTo(3.62 * cos(tau * i / 80), -3.62 * sin(tau * i / 80))
  hole.closePath()
  shape.holes.push(hole)
  return relief(shape, 0.43, 0.065, 1)
}

function spoke() {
  const shape = new Shape()
  shape.moveTo(0.75, -0.52)
  shape.bezierCurveTo(1.45, -0.28, 2.15, 0.6, 3.69, -0.34)
  shape.lineTo(3.69, 0.48)
  shape.bezierCurveTo(2.55, 0.41, 2.54, 1.07, 0.75, 0.49)
  shape.closePath()
  return relief(shape, 0.26, 0.055, 1)
}

function rotor() {
  const g = new Group()
  part(g, tireProfile(), tire, 0, 0, 0.625)
  const rib = spoke(), pin = new CylinderGeometry(1, 1, 1, 12).rotateX(half)
  for (let i = 0; i < count; i++) {
    const a = tau * i / count
    part(g, rib, cherry, 0, 0, 0.59).rotation.z = a
    const x = cos(a) * track, y = sin(a) * track
    part(g, pin, berry, x, y, 0.85, 0.315, 0.315, 0.25)
    part(g, pin, gold, x, y, 1, 0.22, 0.22, 0.17)
    part(g, pip, ivory, x, y, 1.1, 0.15, 0.15, 0.07)
    part(g, pip, gold, 2.28 * cos(a + 0.15), 2.28 * sin(a + 0.15), 0.79, 0.36, 0.07, 0.055).rotation.z = a
  }
  for (const [radius, tube, z, tint] of [
    [3.55, 0.25, 0.65, brass], [3.58, 0.15, 0.8, gold], [3.42, 0.044, 0.88, ivory],
    [3.97, 0.082, 0.89, gold], [4.42, 0.041, 0.9, grape],
  ]) part(g, new TorusGeometry(radius, tube, 6, 80), tint, 0, 0, z)
  return g
}

function jewel(points, valley) {
  const shape = new Shape()
  for (let i = 0; i < points * 2; i++) {
    const a = half + i * Math.PI / points, r = i % 2 ? valley : 1
    if (i) shape.lineTo(cos(a) * r, sin(a) * r)
    else shape.moveTo(0, 1)
  }
  shape.closePath()
  return shape
}

// Stationary enamel centerpiece, like the cap on a wind-up toy.
function medallion() {
  const g = new Group()
  part(g, button, berry, 0, 0, 0.62, 1.38, 1.38, 0.59)
  part(g, button, cherry, 0, 0, 0.91, 1.32, 1.32, 0.17)
  part(g, new TorusGeometry(1.18, 0.098, 8, 48), gold, 0, 0, 1.01)
  part(g, button, petrol, 0, 0, 1.01, 1.095, 1.095, 0.13)
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * tau / 8
    part(g, bead, mint, 0.92 * cos(a), 0.92 * sin(a), 1.08, 0.063)
  }
  part(g, relief(jewel(4, 0.32), 0.1, 0.02), mint, 0, 0, 1.1, 0.94).rotation.z = Math.PI / 4
  part(g, relief(jewel(4, 0.38), 0.13, 0.055), gold, 0, 0, 1.24, 0.92)
  part(g, new TorusGeometry(0.38, 0.068, 7, 28), ivory, 0, 0, 1.37)
  part(g, ball, cherry, 0, 0, 1.37, 0.37, 0.37, 0.24)
  part(g, pip, ivory, 0.11, 0.14, 1.57, 0.09, 0.062, 0.026).rotation.z = -0.38
  return g
}

const paints = [
  [teal, gold], [0xff7698, mint], [gold, cherry], [0x9a79ff, mint],
  [0x7ddd60, petrol], [cherry, ivory], [0x55b9ff, gold], [0xff8a35, 0x9038ca],
]

function passenger(i) {
  const g = new Group(), [paint, trim] = paints[i], sign = i % 2 ? 1 : -1
  const form = i % 4
  // Two brass rods hinge at the pin. The lower shell is a round little
  // bumper car, complete with luminous trim and a contrasting undertray.
  for (const s of [-1, 1]) {
    strut(g, [0, 0, 1.035], [s * 0.63, -0.81, 1.44], 0.045, gold)
    part(g, pip, trim, 0.62 * s, -0.84, 1.5, 0.14, 0.14, 0.15)
  }
  part(g, ball, ink, 0, -1.04, 1.48, 0.49, 0.2, 0.38)
  part(g, ball, trim, 0, -0.92, 1.48, 0.72, 0.273, 0.53)
  part(g, new TorusGeometry(0.68, 0.058, 5, 16), ivory, 0, -0.87, 1.48, 1, 0.72, 1).rotation.x = half
  // Each passenger grows a different crest from its off-center cap.
  const w = [0.56, 0.48, 0.59, 0.52][form]
  const h = [0.44, 0.57, 0.41, 0.52][form]
  part(g, ball, paint, 0, -0.54, 1.52, w, h, 0.4).rotation.z = sign * 0.18
  if (form === 0) {
    part(g, pip, paint, 0.32, -0.14, 1.51, 0.20, 0.34, 0.17).rotation.z = -0.73
    part(g, pip, trim, 0.51, 0.095, 1.51, 0.13)
  } else if (form === 1) {
    part(g, new TorusGeometry(0.20, 0.066, 5, 15), trim, -0.12, 0.11, 1.55)
    part(g, bead, ivory, -0.12, 0.11, 1.54, 0.083)
  } else if (form === 2) {
    for (const s of [-1, 0, 1]) {
      part(g, pip, s ? paint : trim, -0.09 + s * 0.229, -0.097, 1.5, 0.117, 0.318 + s * 0.081, 0.11).rotation.z = -s * 0.38
    }
  } else {
    for (let j = 0; j < 3; j++) part(g, pip, j === 1 ? trim : paint, 0.08 * j, -0.09 + j * 0.13, 1.53, 0.39 - 0.076 * j, 0.117, 0.215)
  }
  part(g, ball, ink, 0, -0.534, 1.818, 0.42, 0.24, 0.155).rotation.z = 0.11 * sign
  const eyes = [2, 1, 3, 2][form]
  for (let eye = 0; eye < eyes; eye++) {
    const x = (eye - (eyes - 1) / 2) * (eyes === 2 ? 0.317 : 0.214)
    const r = eyes === 1 ? 0.163 : eyes === 3 ? 0.068 : eye ? 0.114 : 0.085
    const y = -0.52 + x * sign * 0.16, z = 1.965 - 0.4 * x * x
    part(g, pip, ivory, x, y, z, r, r * 1.16, 0.045)
    part(g, bead, petrol, x + 0.16 * r, y - 0.06 * r, z + 0.038, 0.62 * r, 0.72 * r, 0.028)
    part(g, bead, 0xffffff, x - 0.093 * r, y + 0.2 * r, z + 0.063, 0.21 * r)
  }
  return g
}

function lights(wheel) {
  const lamps = new InstancedMesh(bead, new MeshBasicMaterial(), 96)
  const stars = new InstancedMesh(new ShapeGeometry(jewel(4, 0.26)), new MeshBasicMaterial({ color: 0xfff4ab }), 32)
  wheel.add(lamps, stars)
  const o = new Object3D(), bright = new Color(0xfffdd5), dim = new Color(0xffac2c), blend = new Color()
  for (let i = 0; i < lamps.count; i++) {
    const a = i * tau / 48
    o.position.set(4.193 * cos(a), 4.193 * sin(a), i < 48 ? 0.902 : -0.902)
    o.scale.setScalar(0.09)
    o.updateMatrix()
    lamps.setMatrixAt(i, o.matrix)
  }
  return t => {
    for (let i = 0; i < 48; i++) {
      const wave = 0.5 + 0.5 * cos(i * tau / 12 - t * 2.7)
      blend.copy(dim).lerp(bright, wave * wave)
      lamps.setColorAt(i, blend)
      lamps.setColorAt(i + 48, blend)
    }
    lamps.instanceColor.needsUpdate = true
    for (let i = 0; i < stars.count; i++) {
      const a = i * tau / 16
      const s = 0.17 + 0.066 * sin(5 * a + t * 2.9)
      o.position.set(4.875 * cos(a), 4.875 * sin(a), i < 16 ? 0.91 : -0.91)
      o.rotation.set(0, i < 16 ? 0 : Math.PI, 0.12 * sin(3 * a + t * 1.3))
      o.scale.set(s * 0.8, s * 1.28, 1)
      o.updateMatrix()
      stars.setMatrixAt(i, o.matrix)
    }
    stars.instanceMatrix.needsUpdate = true
  }
}

export function addWonder(scene, x, z) {
  const material = new MeshPhongMaterial({ vertexColors: true, specular: 0x55485e, shininess: 34 })
  const base = bake(stand(), material)
  base.name = 'Clockwork wheel'
  base.position.set(x, 0, z)
  scene.add(base)
  const wheel = bake(rotor(), material, true, true)
  const cap = bake(medallion(), material, false, true)
  wheel.position.y = cap.position.y = axle
  base.add(wheel, cap)
  const pods = paints.map((_, i) => {
    const pod = bake(passenger(i), material, false, true)
    const a = i * tau / count
    pod.position.set(track * cos(a), track * sin(a), 0)
    wheel.add(pod)
    return pod
  })
  const sparkle = lights(wheel)
  function update(seconds) {
    const angle = seconds * (tau / 54) + 0.185
    wheel.rotation.z = angle
    for (let i = 0; i < count; i++) {
      const sway = sin(1.46 * seconds + 2 * i * tau / count) * 0.042
      pods[i].rotation.z = -angle + sway
    }
    sparkle(seconds)
  }
  update(0)
  return update
}
