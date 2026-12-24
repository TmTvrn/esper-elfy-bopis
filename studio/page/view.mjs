// One gray room for each model: floor, light, camera and the four sides. The page and the saved sheet both use it.
import * as T from 'three'

export const GRAY = '#84878c',
  SIDES = {Front: [0, 1], 'Three-quarter': [0.75, 1], Side: [1, 0], Back: [0, -1]}
const ink = new T.MeshBasicMaterial({color: '#0b0c0e'}),
  lines = new T.MeshBasicMaterial({color: '#16181c', wireframe: true})

/** A model on its own patch of gray floor. */
export function room(model) {
  const scene = new T.Scene(),
    r = Math.max(model.size.x, model.size.z, 0.2) * 0.75,
    y = Math.min(0, model.box.min.y),
    floor = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshLambertMaterial({color: '#777a80'})),
    sun = new T.DirectionalLight('#fff4e4', 2.7)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = y - 0.004
  scene.background = new T.Color(GRAY)
  scene.add(new T.HemisphereLight('#ffffff', '#8d8aa0', 2.1), sun, sun.target, floor, model.group)
  scene.userData = {sun, floor, model}
  return scene
}

/** Aims a camera at a box from one side. */
export function aim(cam, box, [x, z], near = 1.06) {
  const mid = box.getCenter(new T.Vector3()),
    far = (box.getSize(new T.Vector3()).length() / 2 / Math.sin((cam.fov * Math.PI) / 360)) * near * Math.max(1, 1 / cam.aspect)
  cam.near = far / 60
  cam.far = far * 6
  cam.position.copy(mid).addScaledVector(new T.Vector3(x, 0.2, z).normalize(), far)
  cam.lookAt(mid)
  cam.updateProjectionMatrix()
  return mid
}

/** One picture of a room. The sun stays over the camera's shoulder, so no side is dark. */
export function shoot(to, scene, cam, how = 'color') {
  const {sun, floor} = scene.userData,
    mid = sun.target.position
  sun.position.copy(cam.position).sub(mid).applyAxisAngle(new T.Vector3(0, 1, 0), 0.75).add(mid).add(new T.Vector3(0, cam.position.distanceTo(mid) * 0.6, 0))
  scene.overrideMaterial = how === 'black' ? ink : how === 'wire' ? lines : null
  floor.visible = how === 'color' || how === 'gray'
  to.render(scene, cam)
}

/** Turns every part a little round its pivot, to show whether its joint holds. */
export function pose(model, t) {
  Object.values(model.parts).forEach((p, i) => p.rotation.set(t * 0.4, 0, (i % 2 ? -t : t) * 0.25))
}
