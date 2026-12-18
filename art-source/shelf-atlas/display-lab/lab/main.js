// Display Lab gallery: builds all 20 bays, walk and focus navigation, view presets, texture streaming.
import * as THREE from 'three'
import { DISPLAYS } from './registry.js'
import { runDisplay, canTurn } from './api.js'
import { LabScene } from './render.js'
import { shellPrims } from './shell.js'

const q = new URLSearchParams(location.search)
const canvas = document.getElementById('view')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' })
renderer.setPixelRatio(Math.min(devicePixelRatio, q.has('lowmem') ? 1 : 1.5)); renderer.outputColorSpace = THREE.SRGBColorSpace
const lab = new LabScene(renderer, { maxTex: q.has('lowmem') ? 512 : 1024 })
const scene = lab.scene
scene.background = new THREE.Color('#3a352f'); scene.fog = new THREE.Fog('#3a352f', 28, 60)
scene.add(new THREE.HemisphereLight('#fffaf0', '#c5ceda', 2.3))
const sun = new THREE.DirectionalLight('#fff3e4', 1.15); sun.position.set(6, 10, 4); scene.add(sun)
const fill = new THREE.DirectionalLight('#edf3ff', 0.85); fill.position.set(-5, 6, -8); scene.add(fill)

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
  front: [0, 1.55, 6.45, 0, 1.44, 0], oblique: [3.9, 1.6, 4.9, -0.3, 1.1, -0.4], shelf: [0, 1.2, 3.4, 0, 1.1, 0],
  cart: [-2.4, 1.15, 4.2, 0.2, 0.85, -0.2], left: [-3.9, 1.6, 4.9, 0.3, 1.1, -0.4],
}
function go(view, b = focus, instant = false) {
  invalidate()
  if (!Object.hasOwn(VIEWS, view) && view !== 'overview' && view !== 'reset') view = 'front'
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
  if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey) return
  invalidate()
  keys.add(e.code)
  const k = e.key.toLowerCase(), idx = bays.indexOf(focus)
  if (k === 'f') go('front'); if (k === 'o') go(focus._o = focus._o === 'oblique' ? 'left' : 'oblique'); if (k === 'h') go('shelf')
  if (k === 'c') go('cart'); if (k === 'g') go('overview'); if (k === 'r') go('reset'); if (k === 'm' && !e.repeat) toggle.click()
  if (k === 'b' && !e.repeat) mode.click()
  if (e.key === ']') go('front', bays[(idx + 1) % 20]); if (e.key === '[') go('front', bays[(idx + 19) % 20])
  if (/^Digit\d$/.test(e.code)) { const n = (+e.code.slice(5) || 10) - 1 + (e.altKey ? 10 : 0); go('front', bays[n]); e.preventDefault() }
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => keys.clear())
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing' })
canvas.addEventListener('pointermove', (e) => { if (!drag) return; invalidate(); cam.yaw += (e.clientX - drag.x) * 0.004; cam.pitch = Math.max(-1.4, Math.min(1.2, cam.pitch + (e.clientY - drag.y) * 0.004)); drag = { x: e.clientX, y: e.clientY }; tween = null })
canvas.addEventListener('lostpointercapture', () => { drag = null; canvas.style.cursor = 'grab' })
canvas.addEventListener('wheel', (e) => { invalidate(); tween = null; const f = -Math.sign(e.deltaY) * 0.5; cam.x -= Math.sin(cam.yaw) * f; cam.z -= Math.cos(cam.yaw) * f; collide() }, { passive: true })
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => go(b.dataset.v))

const list = document.getElementById('list')
const menu = document.getElementById('menu')
const toggle = document.getElementById('toggle')
const mode = document.getElementById('mode')
const narrow = matchMedia('(max-width: 1040px)')
function showMenu(open) {
  menu.classList.toggle('hide', !open)
  toggle.setAttribute('aria-expanded', String(open))
  if (open) focus.button.scrollIntoView({ block: 'nearest' })
}
bays.forEach(b => {
  const li = document.createElement('li'), btn = document.createElement('button')
  const num = document.createElement('b')
  num.textContent = b.id
  btn.append(num, b.title)
  btn.onclick = () => {
    go('front', b)
    if (narrow.matches) showMenu(false)
  }
  b.button = btn
  b.rotating = b.prims.filter(p => p.bill > 0).length
  b.upright = b.prims.filter(canTurn).length
  li.append(btn)
  list.append(li)
})
toggle.onclick = () => showMenu(menu.classList.contains('hide'))
mode.onclick = () => {
  lab.setBillboards(!lab.sprites.visible)
  ui()
  invalidate()
}
lab.setBillboards(!q.has('boxes'))
showMenu(!narrow.matches)
function ui() {
  for (const b of bays) b.button.setAttribute('aria-current', String(b === focus))
  if (!menu.classList.contains('hide')) focus.button.scrollIntoView({ block: 'nearest' })
  const flat = lab.sprites.visible
  mode.setAttribute('aria-pressed', String(flat))
  mode.firstChild.nodeValue = flat ? 'Billboards ' : 'Boxes '
  document.getElementById('title').textContent = focus.id + '   ' + focus.title
  document.getElementById('note').textContent = focus.note
  const turns = focus.rotating + (flat ? focus.upright : 0)
  document.getElementById('stats').textContent = [focus.count + ' facings', focus.used.size + ' photos', turns + ' turning'].join(' · ')
}

// A stationary camera needs another frame only when content changes.
let last = performance.now(), pending = false
function invalidate() {
  if (pending) return
  pending = true
  requestAnimationFrame(frame)
}
lab.invalidate = invalidate
addEventListener('resize', invalidate)
addEventListener('pageshow', invalidate)
canvas.addEventListener('webglcontextlost', (e) => e.preventDefault())
canvas.addEventListener('webglcontextrestored', invalidate)
function frame(now) {
  pending = false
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
    // A nearby display behind the viewer shouldn't steal the controls.
    let best = focus, bd = Infinity
    for (const b of bays) {
      const dx = b.x - cam.x, dz = b.z - cam.z
      if (dx * Math.sin(cam.yaw) + dz * Math.cos(cam.yaw) > 0) continue
      const d = Math.hypot(dx, dz)
      if (d < bd) { bd = d; best = b }
    }
    if (best !== focus) { focus = best; ui() }
  }
  camera.position.set(cam.x, cam.y, cam.z); camera.rotation.set(cam.pitch, cam.yaw, 0, 'YXZ')
  lab.update(camera.position, focus.id)
  const w = innerWidth, h = innerHeight
  if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
  renderer.render(scene, camera)
  if (tween || fwd || side || turn) invalidate()
}

// Scripted access for checks: ?bay=NN&view=front|oblique|left|shelf|cart|overview
window.lab = { bays, lab, go: (id, view = 'front') => go(view, bays.find(b => b.id === id) || bays[0], true), stats: () => ({ ...lab.stats(), calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }), idle: () => !pending && lab.loading === 0 && lab.loadQueue.length === 0 }
go(q.get('view') || 'front', bays.find(b => b.id === q.get('bay')) || bays[0], true)
