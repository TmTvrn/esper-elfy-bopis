// Display Lab gallery: builds all 20 bays, walk and focus navigation, view presets, texture streaming.
import * as THREE from 'three'
import { DISPLAYS } from './registry.js'
import { runDisplay } from './api.js'
import { LabScene } from './render.js'
import { shellPrims } from './shell.js'

const q = new URLSearchParams(location.search)
const canvas = document.getElementById('view')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' })
renderer.setPixelRatio(Math.min(devicePixelRatio, q.has('lowmem') ? 1 : 1.5)); renderer.outputColorSpace = THREE.SRGBColorSpace
const lab = new LabScene(renderer, { maxTex: q.has('lowmem') ? 512 : 1024 })
const scene = lab.scene
scene.background = new THREE.Color('#3a352f'); scene.fog = new THREE.Fog('#3a352f', 28, 60)
scene.add(new THREE.HemisphereLight('#fff4e2', '#7a6e60', 2.1))
const sun = new THREE.DirectionalLight('#fff1dc', 1.3); sun.position.set(6, 10, 4); scene.add(sun)
const fill = new THREE.DirectionalLight('#e8eeff', 0.45); fill.position.set(-5, 6, -8); scene.add(fill)

// Bays: 01-10 on the north row facing south, 11-20 on the south row facing north, walking back.
const bays = DISPLAYS.map(({ id, mod }, i) => {
  const row = i < 10, j = i % 10
  const r = runDisplay(mod, id)
  if (r.errors.length) console.warn('display', id, r.errors)
  return { id, title: r.meta.title, note: r.meta.note, x: row ? -31.5 + 7 * j : 31.5 - 7 * j, z: row ? -5 : 5, ry: row ? 0 : Math.PI, prims: r.prims, used: r.used, count: r.prims.filter(p => p.img).length }
})
for (const b of bays) lab.addBay(b)
lab.addBay({ id: 'shell', x: 0, z: 0, ry: 0, prims: shellPrims(bays) })
lab.build()

// Camera: yaw/pitch walk with smooth view tweens.
const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 120)
const cam = { x: -31.5, y: 1.6, z: 2.5, yaw: 0, pitch: -0.08 }
let tween = null, focus = bays[0]
const local = (b, lx, ly, lz) => { const c = Math.cos(b.ry), s = Math.sin(b.ry); return { x: b.x + lx * c + lz * s, y: ly, z: b.z - lx * s + lz * c } }
const lookYaw = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z))
const VIEWS = {
  front: [0, 1.55, 6.2, 0, 1.15, 0], oblique: [3.9, 1.6, 4.9, -0.3, 1.1, -0.4], shelf: [0, 1.2, 3.4, 0, 1.1, 0],
  cart: [-2.4, 1.15, 4.2, 0.2, 0.85, -0.2], left: [-3.9, 1.6, 4.9, 0.3, 1.1, -0.4],
}
function go(view, b = focus, instant = false) {
  focus = b; let to
  if (view === 'overview') to = { x: b.x, y: 14, z: b.z * -0.4, yaw: lookYaw({ x: b.x, z: b.z * -0.4 }, b), pitch: -1.05 }
  else if (view === 'reset') return go('front', bays[0], instant)
  else {
    const v = VIEWS[view], e = local(b, v[0], v[1], v[2]), t = local(b, v[3], v[4], v[5])
    to = { ...e, yaw: lookYaw(e, t), pitch: Math.atan2(t.y - e.y, Math.hypot(t.x - e.x, t.z - e.z)) }
  }
  let dy = to.yaw - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); to.yaw = cam.yaw + dy
  tween = instant ? null : { from: { ...cam }, to, t: 0 }; if (instant) Object.assign(cam, to)
  ui()
}
// Keep the walker out of the fixtures and inside the store.
function collide() {
  if (cam.y > 3) return
  cam.x = Math.max(-37.3, Math.min(37.3, cam.x)); cam.z = Math.max(-7.9, Math.min(7.9, cam.z))
  for (const b of bays) {
    const front = b.z < 0 ? b.z + 1.75 : b.z - 1.75, back = b.z < 0 ? -8.4 : 8.4
    const z0 = Math.min(front, back), z1 = Math.max(front, back)
    if (Math.abs(cam.x - b.x) < 3.2 && cam.z > z0 - 0.25 && cam.z < z1 + 0.25) cam.z = b.z < 0 ? z1 + 0.25 : z0 - 0.25
  }
}

// Input.
const keys = new Set(); let drag = null
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return
  keys.add(e.code)
  const k = e.key.toLowerCase(), idx = bays.indexOf(focus)
  if (k === 'f') go('front'); if (k === 'o') go(focus._o = focus._o === 'oblique' ? 'left' : 'oblique'); if (k === 'h') go('shelf')
  if (k === 'c') go('cart'); if (k === 'g') go('overview'); if (k === 'r') go('reset'); if (k === 'm') document.getElementById('menu').classList.toggle('hide')
  if (e.key === ']') go('front', bays[(idx + 1) % 20]); if (e.key === '[') go('front', bays[(idx + 19) % 20])
  if (/^Digit\d$/.test(e.code)) { const n = (+e.code.slice(5) || 10) - 1 + (e.altKey ? 10 : 0); go('front', bays[n]); e.preventDefault() }
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => keys.clear())
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing' })
canvas.addEventListener('pointermove', (e) => { if (!drag) return; cam.yaw += (e.clientX - drag.x) * 0.004; cam.pitch = Math.max(-1.4, Math.min(1.2, cam.pitch + (e.clientY - drag.y) * 0.004)); drag = { x: e.clientX, y: e.clientY }; tween = null })
canvas.addEventListener('pointerup', () => { drag = null; canvas.style.cursor = 'grab' })
canvas.addEventListener('wheel', (e) => { tween = null; const f = -Math.sign(e.deltaY) * 0.5; cam.x -= Math.sin(cam.yaw) * f; cam.z -= Math.cos(cam.yaw) * f; collide() }, { passive: true })
document.querySelectorAll('#bar button').forEach(b => b.onclick = () => go(b.dataset.v))

// Menu and info panel.
const list = document.getElementById('list')
bays.forEach((b) => { const li = document.createElement('li'); li.innerHTML = `<b>${b.id}</b><span>${b.title}</span>`; li.onclick = () => go('front', b); b.li = li; list.append(li) })
function ui() {
  bays.forEach(b => b.li.classList.toggle('on', b === focus))
  document.getElementById('info').textContent = `${focus.id}  ${focus.title}\n${focus.note || ''}\n${focus.count} photo facings · ${focus.used.size} unique photos`
}

// Loop.
let last = performance.now()
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now
  if (tween) {
    tween.t = Math.min(1, tween.t + dt / 0.7); const k = tween.t * tween.t * (3 - 2 * tween.t)
    for (const p of ['x', 'y', 'z', 'yaw', 'pitch']) cam[p] = tween.from[p] + (tween.to[p] - tween.from[p]) * k
    if (tween.t >= 1) tween = null
  }
  const run = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 6 : 2.6
  const fwd = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0)
  const side = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0)
  const turn = (keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0)
  if (fwd || side || turn) {
    tween = null; cam.yaw += turn * dt * 1.6
    cam.x += (-Math.sin(cam.yaw) * fwd + Math.cos(cam.yaw) * side) * run * dt
    cam.z += (-Math.cos(cam.yaw) * fwd - Math.sin(cam.yaw) * side) * run * dt
    if (cam.y > 2.2) cam.y = Math.max(1.6, cam.y - dt * 8)
    collide()
    let best = focus, bd = 1e9; for (const b of bays) { const d = Math.hypot(b.x - cam.x, b.z - cam.z); if (d < bd) { bd = d; best = b } }
    if (best !== focus) { focus = best; ui() }
  }
  camera.position.set(cam.x, cam.y, cam.z); camera.rotation.set(cam.pitch, cam.yaw, 0, 'YXZ')
  lab.update(camera.position, focus.id)
  const w = innerWidth, h = innerHeight
  if (canvas.width !== Math.round(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}

// Scripted access for checks: ?bay=NN&view=front|oblique|left|shelf|cart|overview
window.lab = { bays, lab, go: (id, view = 'front') => go(view, bays.find(b => b.id === id) || bays[0], true), stats: () => ({ ...lab.stats(), calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }), idle: () => lab.loading === 0 && lab.loadQueue.length === 0 }
go(q.get('view') || 'front', bays.find(b => b.id === q.get('bay')) || bays[0], true)
requestAnimationFrame(frame)
