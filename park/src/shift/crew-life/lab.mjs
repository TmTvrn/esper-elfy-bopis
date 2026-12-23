// The crew on their own: a line-up to look at faces and poses without the park.  /lab/crew-life
// window.lab.show(mood, act, talk, turn) poses everybody; lab.close(id) goes up to one.
import * as T from 'three'
import {createFigure} from './figures/index.mjs'
import {fakeDay} from './lab-day.mjs'

const renderer = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true})
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)
const scene = new T.Scene()
scene.background = new T.Color('#2a1c4a')
scene.add(new T.HemisphereLight('#cfe4ff', '#6a3f66', 2.1))
const sun = new T.DirectionalLight('#ffe2b8', 2.2)
sun.position.set(3, 6, 5)
scene.add(sun)
const floor = new T.Mesh(new T.PlaneGeometry(40, 20).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({color: '#6b4a78', roughness: 0.9}))
scene.add(floor)
const cam = new T.PerspectiveCamera(36, innerWidth / innerHeight, 0.05, 60)

const ids = ['pim', 'ottaline', 'gutter', 'pell', 'desk', 'brightly', 'medic'],
  X = [-4.3, -2.8, -1.2, 0.35, 1.8, 3.35, 4.7]
const all = ids.map((id, i) => {
  const f = createFigure(id, {seed: i})
  // the lab faces the camera, which looks north: the figures look south
  f.place(X[i], id === 'gutter' ? 0.3 : 0, Math.PI + (id === 'gutter' ? 0.6 : 0))
  scene.add(f.group)
  return f
})
const look = (x, y, dist, height) => {
  cam.position.set(x, height, dist)
  cam.lookAt(x, y, 0)
}
look(0.2, 1, 9.6, 2)
const draw = (n = 1) => {
  for (let i = 0; i < n; i++) for (const f of all) f.frame(1 / 30)
  renderer.render(scene, cam)
}
window.lab = {
  all,
  show(mood = 'calm', act = 'idle', talk = false, turn = 0, seconds = 1) {
    for (const f of all) {
      f.set({mood, act})
      f.turn(Math.PI + turn)
      f.say(talk ? 100 : 0)
    }
    draw(Math.round(seconds * 30) + 4)
  },
  close(id, dist = 3, turn = 0) {
    const i = ids.indexOf(id),
      f = all[i]
    for (const o of all) o.group.visible = o === f
    f.turn(Math.PI + turn)
    look(X[i], f.height * 0.56, dist, f.height * 0.72)
    draw(20)
  },
  wide() {
    for (const o of all) o.group.visible = true
    look(0.2, 1, 9.6, 2)
    draw()
  },
  info() {
    draw()
    return {calls: renderer.info.render.calls, tris: renderer.info.render.triangles}
  },
}
window.lab.show('happy', 'idle', false, 0, 0.7)

/** The roster, an incident and the office, on a made-up day. */
window.lab.day = () => {
  for (const f of all) f.group.visible = false
  const d = fakeDay({scene, cam, renderer, draw: () => renderer.render(scene, cam)})
  window.lab.fake = d
  return d
}
/** Steps an incident by hand: lab.incident(seconds) from a fresh one, seen from the side. */
window.lab.incident = (seconds, who = 'guest') => {
  const d = window.lab.fake || window.lab.day()
  d.day.phaseId = 'rush'
  d.day.me = {l: '0', x: 0, z: -5, yaw: 0}
  d.incidents.open({id: 1, who, x: 0, z: 0}, d.day)
  for (const m of d.crew.members.values()) d.crew.send(m.id, true)
  for (let i = 0; i < seconds * 30; i++) d.incidents.fixed(d.day, 1 / 30)
  cam.position.set(4.5, 3.6, 8)
  cam.lookAt(0, 0.8, 0)
  renderer.render(scene, cam)
  return d.day.standing.length
}
