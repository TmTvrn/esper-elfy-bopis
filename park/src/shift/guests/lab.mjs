// A small stage for the guests: every body in a row with a face and a pose. /lab/guests?show=faces|poses
import * as T from 'three'
import {createGuest} from './guest.mjs'
import {FACES} from './face.mjs'
import {POSES} from './poses.mjs'
import {REGULARS} from './regulars.mjs'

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
const cols = 7
names.forEach((name, i) => {
  const sp = q.get('sp') || species[i % 7]
  const g = createGuest({species: sp, tint: REGULARS[i % REGULARS.length].tint})
  g.group.position.set(((i % cols) - (cols - 1) / 2) * 1.5, 0, -Math.floor(i / cols) * 2.6)
  if (show === 'faces') g.do('stand', name)
  else g.do(name, 'content')
  g.say(name, 1e9)
  scene.add(g.group)
  guests.push(g)
})
const rows = Math.ceil(names.length / cols)
if (show === 'faces') cam.position.set(0, 3.4, 9 + rows * 2.2)
else cam.position.set(0, 4.2, 10 + rows * 2.2)
cam.lookAt(0, 0.9, -rows * 1.1)
if (q.has('close')) {
  cam.position.set(+q.get('close') * 1.5 - 4.5, 1.6, 3)
  cam.lookAt(+q.get('close') * 1.5 - 4.5, 1.25, 0)
}
let last = performance.now()
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  for (const g of guests) g.frame(dt, null, 0, cam.position)
  renderer.render(scene, cam)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
window.lab = {guests, cam}
