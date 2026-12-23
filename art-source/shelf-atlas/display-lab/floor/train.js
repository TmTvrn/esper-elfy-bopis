// The roof wheels in study 155-01 actually carry the train. Distance along
// the ellipse drives the couplings and wheel rotation, even on the tight bends.
import {
  BoxGeometry, Curve, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh,
  MeshBasicMaterial, MeshPhongMaterial, Object3D, Shape, SphereGeometry,
  TorusGeometry, TubeGeometry, Vector3,
} from 'three'
import { LAYER_CEILING } from '../../../../archive/gray-store/src/render/layers.js'
import { bake, part, strut } from './wonder.js'

const tau = 2 * Math.PI, half = Math.PI / 2
const { cos, sin } = Math
const ink = 0x211837, red = 0xe83141, wine = 0xa52238, brass = 0xe7883d, gold = 0xffc333
const cream = 0xffecac, plum = 0x683d9a, pink = 0xff80ab, mint = 0x7dfbe4, teal = 0x119b9d
const box = new BoxGeometry()
const barrel = new CylinderGeometry(1, 1, 1, 16).rotateZ(half)
const disc = new CylinderGeometry(1, 1, 1, 12).rotateX(half)
const ball = new SphereGeometry(1, 10, 7)
const dot = new SphereGeometry(1, 6, 4)
const gauge = 0.37, speed = 2.85

class Loop extends Curve {
  constructor(offset = 0) {
    super()
    this.offset = offset
  }

  getPoint(t, p = new Vector3()) {
    const x = sin(t * tau), z = -cos(t * tau)
    // Offset along the outward normal to maintain the rail spacing.
    const k = this.offset / Math.hypot(11.7 * x, 9 * z)
    return p.set(x * (9 + 11.7 * k), 0, z * (11.7 + 9 * k))
  }
}

function track(loop, material) {
  const g = new Group(), bulbs = new Group()
  for (const s of [-1, 1]) {
    part(g, new TubeGeometry(new Loop(s * gauge), 104, 0.069, 7, true), brass, 0, 0, 0)
  }
  for (let i = 0; i < 48; i++) {
    const p = loop.getPointAt(i / 48), tangent = loop.getTangentAt(i / 48)
    const sleeper = new Group()
    sleeper.position.copy(p)
    sleeper.rotation.y = -Math.atan2(tangent.z, tangent.x)
    g.add(sleeper)
    part(sleeper, box, ink, 0, 0.098, 0, 0.124, 0.114, 1.44)
    for (const s of [-1, 1]) {
      part(sleeper, box, gold, 0, 0.08, s * 0.67, 0.168, 0.16, 0.15)
      const x = p.x - s * tangent.z * 0.67, z = p.z + s * tangent.x * 0.67
      part(bulbs, dot, 0xfff4b0, x, -0.036, z, 0.095, 0.117, 0.095)
      if (i % 4 === 0) {
        strut(sleeper, [0, 0.15, s * 0.63], [0, 3.98, s * 0.63], 0.034, wine)
        part(sleeper, box, brass, 0, 0.33, s * 0.63, 0.145, 0.4, 0.145)
      }
    }
  }
  const body = bake(g, material)
  body.add(bake(bulbs, new MeshBasicMaterial({ vertexColors: true })))
  return body
}

function cowling(g, x, y, length, width, color) {
  // Curved cab roofs are soft at the edges even in a view straight up.
  const outline = new Shape()
  outline.moveTo(-0.5, 0)
  outline.quadraticCurveTo(0, 0.205, 0.5, 0)
  outline.lineTo(0.5, -0.064)
  outline.lineTo(-0.5, -0.064)
  outline.closePath()
  const roof = new ExtrudeGeometry(outline, { depth: 1, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1, curveSegments: 6 })
  roof.translate(0, 0, -0.5).rotateY(half)
  part(g, roof, color, x, y, 0, length, 1, width)
}

function carriage(g, engine, paint, trim) {
  const x = engine ? 0.555 : 0, length = engine ? 2.65 : 2.27
  part(g, box, ink, x, -1.342, 0, length, 0.154, 0.82)
  part(g, box, gold, x, -1.246, 0, length, 0.115, 1)
  part(g, box, paint, x, -1.128, 0, length - 0.11, 0.16, 0.925)
  part(g, box, ink, 0, -0.321, 0, 0.98, 0.15, 0.34)
  cowling(g, 0, -0.475, engine ? 1.32 : 2.15, 1.09, trim)
  for (const s of [-1, 1]) {
    const dx = engine ? 0.52 : 0.948
    part(g, box, gold, 0, -0.55, s * 0.534, dx * 2 + 0.19, 0.065, 0.073)
    for (const d of [-1, 1]) {
      part(g, box, paint, dx * d, -0.814, s * 0.408, 0.114, 0.573, 0.115)
      part(g, dot, cream, dx * d, -1.125, s * 0.47, 0.07)
    }
    if (!engine || s < 0) part(g, ball, brass, x + s * (length / 2 + 0.063), -1.323, 0, 0.223, 0.085, 0.104)
  }
}

function engine() {
  const g = new Group()
  carriage(g, true, red, wine)
  part(g, box, gold, 0, -1.041, 0, 1.16, 0.244, 0.855)
  part(g, box, 0xffeb93, 0, -0.74, 0, 1.02, 0.4, 0.719)
  part(g, box, wine, 0, -0.751, 0, 0.079, 0.427, 0.87)
  part(g, barrel, red, 1.115, -0.856, 0, 1.477, 0.359, 0.359)
  for (const x of [0.687, 1.27, 1.786]) part(g, barrel, gold, x, -0.856, 0, 0.088, 0.389, 0.389)
  part(g, barrel, ink, 1.888, -0.856, 0, 0.116, 0.337, 0.337)
  part(g, barrel, gold, 1.962, -0.856, 0, 0.083, 0.248, 0.248)
  part(g, ball, 0xfffbd6, 2.013, -0.856, 0, 0.136, 0.192, 0.192)
  part(g, new CylinderGeometry(0.224, 0.119, 0.34, 12), ink, 1.51, -0.406, 0)
  part(g, new CylinderGeometry(0.246, 0.231, 0.1, 12), gold, 1.51, -0.243, 0)
  part(g, ball, brass, 0.951, -0.537, 0, 0.15, 0.201, 0.15)
  for (let i = 0; i < 5; i++) {
    part(g, box, i % 2 ? gold : wine, 1.984, -1.309, (i - 2) * 0.178, 0.125, 0.399, 0.166).rotation.z = 0.53
  }
  return g
}

function candy(i) {
  const g = new Group()
  const [paint, trim] = [[teal, mint], [plum, pink], [red, gold]][i]
  carriage(g, false, paint, trim)
  if (!i) {
    // A hard candy twists out of both ends of the carriage.
    part(g, ball, pink, 0, -0.83, 0, 0.59, 0.368, 0.418)
    for (const s of [-1, 1]) {
      part(g, new CylinderGeometry(0.276, 0.08, 0.37, 6), cream, s * 0.701, -0.835, 0).rotation.z = -s * half
      part(g, new TorusGeometry(0.367, 0.049, 4, 16), cream, s * 0.178, -0.826, 0).rotation.y = half
    }
  } else if (i === 1) {
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.512
      part(g, box, [mint, red, gold][j + 1], x, -0.862, 0, 0.47, j ? 0.412 : 0.538, 0.688)
      part(g, box, cream, x, -0.869, 0, 0.096, j ? 0.42 : 0.549, 0.714)
      for (const s of [-1, 1]) part(g, ball, cream, x + 0.084 * s, j ? -0.598 : -0.544, 0, 0.116, 0.058, 0.114).rotation.z = 0.63 * s
    }
  } else {
    for (let j = -1; j <= 1; j++) {
      part(g, ball, [teal, cream, pink][j + 1], j * 0.497, -0.858, 0, 0.274, 0.295, 0.405)
    }
  }
  return g
}

function wheelSet(material) {
  const g = new Group()
  part(g, disc, ink, 0, 0, 1, 1, 1, 0.4)
  part(g, disc, teal, 0, 0, 1.16, 0.81, 0.81, 0.15)
  part(g, disc, gold, 0, 0, 1.26, 0.39, 0.39, 0.134)
  part(g, dot, cream, 0.573, 0, 1.257, 0.149)
  const pair = bake(g, material, true, true)
  return new InstancedMesh(pair.geometry, material, 16)
}

export function addTrain(scene) {
  const loop = new Loop(), perimeter = loop.getLength()
  const material = new MeshPhongMaterial({ vertexColors: true, specular: 0x50445a, shininess: 31 })
  const root = track(loop, material), wheels = wheelSet(material)
  root.position.set(0, 14.55, 16.8)
  root.name = 'Roof wheel express'
  const cars = [engine(), candy(0), candy(1), candy(2)].map(g => bake(g, material))
  root.add(...cars, wheels)
  root.traverse(o => o.layers.set(LAYER_CEILING))
  scene.add(root)
  // A train can leave the bounds of its first frame.
  wheels.frustumCulled = false
  const spacing = [0, 2.22, 4.86, 7.50], axis = new Object3D(), tangent = new Vector3()
  function update(seconds) {
    const travelled = seconds * speed
    let index = 0
    for (let i = 0; i < cars.length; i++) {
      const car = cars[i], u = (0.693 + (travelled - spacing[i]) / perimeter) % 1
      loop.getPointAt(u, car.position)
      loop.getTangentAt(u, tangent)
      car.rotation.y = -Math.atan2(tangent.z, tangent.x)
      car.updateMatrix()
      for (const roof of [true, false]) {
        const radius = roof ? 0.18 : 0.254
        axis.rotation.z = (roof ? 1 : -1) * travelled / radius
        axis.scale.set(radius, radius, roof ? gauge : 0.463)
        for (const dir of [-1, 1]) {
          const x = roof ? dir * 0.295 : (i ? 0 : 0.54) + dir * (i ? 0.667 : 0.855)
          axis.position.set(x, roof ? -0.249 : -1.335, 0)
          axis.updateMatrix()
          wheels.setMatrixAt(index++, axis.matrix.premultiply(car.matrix))
        }
      }
    }
    wheels.instanceMatrix.needsUpdate = true
  }
  // Rear observation car. Look across the open atrium with the engine
  // ahead of us, keeping the horizon level through the tight corners.
  function ride(seconds, camera) {
    const u = (1.693 + (seconds * speed - 10.7) / perimeter) % 1
    loop.getPointAt(u, camera.position)
    camera.position.add(root.position)
    camera.position.y -= .94
    loop.getTangentAt(u, tangent)
    camera.lookAt(4.8 * tangent.x, 7.2, root.position.z + 4.8 * tangent.z)
  }
  update(0)
  return { update, ride, lap: perimeter / speed }
}
