// The gray room: reference, before and after side by side under one camera and the same light. ?model=<name>&save=1 saves the sheet.
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {check} from './check.mjs'
import {readAfter, readBefore} from './load.mjs'
import {drawSheet} from './sheet.mjs'
import {GRAY, SIDES, aim, pose, room, shoot} from './view.mjs'

const $ = id => document.getElementById(id),
  ask = new URLSearchParams(location.search)

const canvas = $('stage'),
  renderer = new T.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}),
  camera = new T.PerspectiveCamera(30, 1, 0.01, 200),
  controls = new OrbitControls(camera, canvas)
renderer.setClearColor(GRAY)
renderer.setPixelRatio(Math.min(2, devicePixelRatio))

let models = await (await fetch('/models.json')).json(),
  now,
  rooms = {},
  look = 'color',
  moving = false

const FILTER = {color: 'none', gray: 'grayscale(1)', black: 'none', wire: 'none'}

async function open(slug, keepView) {
  models = await (await fetch('/models.json')).json()
  now = models.find(m => m.slug === slug) || models[0]
  if (!now) return
  $('pick').replaceChildren(...models.map(m => new Option(`${m.agent} · ${m.name}${m.files.some(f => /^model\./.test(f)) ? ' ✓' : ''}`, m.slug, false, m === now)))
  history.replaceState(null, '', `?model=${now.slug}`)
  const at = `/studio/models/${now.slug}/`,
    before = await readBefore(at + 'before.bin')
  let after = null,
    report
  try {
    after = await readAfter(now)
    report = check(now, before, after)
  } catch (e) {
    report = {lines: [], problems: [e.message]}
  }
  now.refs = now.files.filter(f => /^ref.*\.webp$/.test(f)).map(f => at + f)
  rooms = {before: room(before), ...(after && {after: room(after)})}
  const panes = $('panes')
  panes.querySelectorAll('div').forEach(d => d.remove())
  const names = [...(now.refs.length ? ['reference'] : []), 'before', 'after']
  panes.style.setProperty('--panes', names.length)
  for (const n of names) {
    const d = document.createElement('div')
    d.dataset.pane = n
    if (n === 'reference') d.append(Object.assign(new Image(), {src: now.refs[0], alt: 'Reference for ' + now.name}))
    d.append(Object.assign(document.createElement('span'), {textContent: n === 'after' && !after ? 'after: nothing yet' : n}))
    panes.insertBefore(d, canvas)
  }
  $('move').hidden = !after || !Object.keys(after.parts).length
  $('notes').replaceChildren(
    ...report.lines.map(l => Object.assign(document.createElement('span'), {textContent: l + '   '})),
    ...report.problems.map(l => Object.assign(document.createElement('span'), {textContent: 'FIX ' + l + '   ', className: 'bad'})),
  )
  if (!keepView) face('Three-quarter')
  return report
}

function face(side) {
  const box = rooms.before.userData.model.box
  controls.target.copy(aim(camera, box, SIDES[side]))
  controls.update()
}

function frame(ms) {
  requestAnimationFrame(frame)
  if (!rooms.before) return
  controls.update()
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false)
  canvas.style.filter = FILTER[look]
  renderer.setScissorTest(false)
  renderer.setViewport(0, 0, w, h)
  renderer.clear()
  renderer.setScissorTest(true)
  if (rooms.after) pose(rooms.after.userData.model, moving ? Math.sin(ms / 500) : 0)
  for (const d of $('panes').querySelectorAll('div')) {
    const scene = rooms[d.dataset.pane]
    renderer.setViewport(d.offsetLeft, 0, d.clientWidth, h)
    renderer.setScissor(d.offsetLeft, 0, d.clientWidth, h)
    if (!scene) continue
    camera.aspect = d.clientWidth / h
    camera.updateProjectionMatrix()
    scene.userData.sun.target.position.copy(controls.target)
    scene.userData.sun.target.updateMatrixWorld()
    shoot(renderer, scene, camera, look)
  }
}

async function save(report) {
  const picture = await drawSheet({info: now, refs: now.refs, before: rooms.before, after: rooms.after, report})
  await fetch('/save/' + now.slug, {method: 'POST', body: JSON.stringify({picture, report})})
  $('save').textContent = 'Saved'
  setTimeout(() => ($('save').textContent = 'Save sheet'), 1500)
}

const report = await open(ask.get('model'))
if (ask.get('save')) await save(report)
else {
  for (const s of Object.keys(SIDES)) $('views').append(Object.assign(document.createElement('button'), {textContent: s, onclick: () => face(s)}), ' ')
  const press = (id, on) => $(id).setAttribute('aria-pressed', on)
  const choose = l => {
    look = l
    for (const k of Object.keys(FILTER)) press(k, k === l)
  }
  for (const k of Object.keys(FILTER)) $(k).onclick = () => choose(k)
  choose('color')
  $('pick').onchange = e => open(e.target.value)
  $('move').onclick = () => press('move', (moving = !moving))
  $('spin').onclick = () => press('spin', (controls.autoRotate = !controls.autoRotate))
  $('save').onclick = async () => save(await open(now.slug, true))
  new EventSource('/changes').onmessage = () => open(now.slug, true)
  frame(0)
}
