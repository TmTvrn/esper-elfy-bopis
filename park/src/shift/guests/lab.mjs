// A small stage for the guests: every body in a row with a face and a pose. /lab/guests?show=faces|poses
import * as T from 'three'
import {createGuest} from './guest.mjs'
import {FACES} from './face.mjs'
import {POSES} from './poses.mjs'
import {REGULARS} from './regulars.mjs'
import {GIFTS} from './gifts.mjs'
import {buildGift} from './gift-models.mjs'
import {curb} from './curb-lab.mjs'
import {createCar} from './car-motion.mjs'
import {createCarView, createDust} from './car-view.mjs'

const q = new URLSearchParams(location.search)
const renderer = new T.WebGLRenderer({antialias: true})
renderer.setSize(innerWidth, innerHeight)
renderer.setPixelRatio(devicePixelRatio)
document.body.append(renderer.domElement)
const scene = new T.Scene()
scene.background = new T.Color('#3b3566')
scene.add(new T.HemisphereLight('#fff6e8', '#4a3a6a', 1.6))
const sun = new T.DirectionalLight('#fff2d8', 1.6)
sun.position.set(2, 5, 4)
scene.add(sun)
const floor = new T.Mesh(new T.PlaneGeometry(60, 30).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({color: '#6a5f96'}))
scene.add(floor)
const cam = new T.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 100)
const show = q.get('show') || 'faces'
const guests = []
const species = ['finn', 'frill', 'plume', 'pod', 'trine', 'shell', 'peak']
const names = show === 'faces' ? Object.keys(FACES) : Object.keys(POSES)
const cols = Math.ceil(names.length / 2)
names.forEach((name, i) => {
  const sp = q.get('sp') || species[i % 7]
  const g = createGuest({species: sp, tint: REGULARS[i % REGULARS.length].tint})
  g.group.position.set(((i % cols) - (cols - 1) / 2) * 1.55, (1 - Math.floor(i / cols)) * 2.35, 0)
  if (show === 'faces') g.do('stand', name)
  else g.do(name, 'content')
  g.say(name, 1e9)
  scene.add(g.group)
  guests.push(g)
})
floor.position.y = -0.01
cam.position.set(0, 2.6, (cols * 1.6) / (2 * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect) + 1.2)
cam.lookAt(0, 2.3, 0)
if (q.has('close')) {
  const g = guests[+q.get('close')].group.position
  cam.position.set(g.x + 0.5, g.y + 1.6, 3.4)
  cam.lookAt(g.x, g.y + 1.2, 0)
}
let dust = null
const cars = []
if (show === 'cars') {
  for (const g of guests.splice(0)) g.free()
  dust = createDust(scene)
  ;['teapot', 'dart', 'beetle', 'jelly'].forEach((kind, i) => {
    const m = createCar({x: -77.5, z: 2 + i * 4.2, id: i})
    m.s = m.path.length - 0.01 - (q.has('moving') ? 9 : 0)
    cars.push(createCarView(scene, m, {kind, color: ['#f0a6c2', '#ff8a32', '#7ad66a', '#d78bf0'][i]}))
  })
  cam.position.set(-70, 5.5, -16.5 + 1)
  cam.position.set(-69.5, 5.2, 4)
  cam.lookAt(-79, 0.6, -9)
}
if (show === 'gifts') {
  for (const g of guests.splice(0)) g.free()
  GIFTS.forEach((gift, i) => {
    const g = buildGift(gift.id)
    g.position.set(((i % 7) - 3) * 0.34, 1.02 - Math.floor(i / 7) * 0.34, 0)
    g.rotation.y = -0.3
    scene.add(g)
  })
  floor.position.y = 0.66
  cam.position.set(0, 1.35, 2.35)
  cam.lookAt(0, 0.98, 0)
}
if (show === 'gift') {
  for (const g of guests.splice(0)) g.free()
  scene.clear()
  scene.background = new T.Color('#241c3a')
  scene.add(new T.HemisphereLight('#8a86c8', '#2a1c38', 0.9))
  const lamp = new T.PointLight('#ffc677', 1.6, 6, 1.6)
  lamp.position.set(-0.35, 0.55, 0.4)
  const rim = new T.DirectionalLight('#8fd8ff', 0.8)
  rim.position.set(1, 0.8, -1)
  const table = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.03, 40), new T.MeshStandardMaterial({color: '#7a4f4a', roughness: 0.7}))
  table.position.y = -0.016
  scene.add(lamp, rim, table)
  let shown = null
  window.gift = i => {
    shown?.removeFromParent()
    shown = buildGift(GIFTS[i].id)
    shown.rotation.y = -0.35
    scene.add(shown)
    return GIFTS[i].id
  }
  window.gift(0)
  cam.fov = 30
  cam.updateProjectionMatrix()
  cam.position.set(0, 0.26, 0.66)
  cam.lookAt(0, 0.105, 0)
}
let stage = null
if (show === 'curb') {
  for (const g of guests.splice(0)) g.free()
  floor.visible = false
  stage = curb({scene, cam, still: false})
  cam.fov = 50
  cam.updateProjectionMatrix()
  stage.look(-71, 3.4, 14.5, -77, 0.9, 8.5)
}
let last = performance.now()
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  for (const g of guests) g.frame(dt, null, 0, cam.position)
  for (const c of cars) c.frame(dt, dust, [], [])
  dust?.step(dt)
  if (stage && !window.hold) stage.step(dt)
  renderer.render(scene, cam)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
window.lab = stage || {guests, cam}
window.scene = scene
window.drawn = () => (renderer.render(scene, cam), {calls: renderer.info.render.calls, tris: renderer.info.render.triangles})
