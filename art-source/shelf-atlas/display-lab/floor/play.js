import { CircleGeometry, Mesh, MeshBasicMaterial, WebGLRenderer } from 'three'
import { runGame, startError } from '../../../../game/src/run.js'
import { ShiftView } from '../../../../game/src/render/shift-view.js'
import { LAYER_PLAYER } from '../../../../game/src/render/layers.js'
import { Order } from '../../../../game/src/game/order.js'
import { layout } from '../../../../game/data/layout/index.js'
import { LabScene } from '../lab/render.js'
import { assetUrl } from '../lab/api.js'
import { buildFloor } from './plan.js'
import { furnish } from './signs.js'

const { world, bays, job } = buildFloor()
const query = new URLSearchParams(location.search)
const byId = id => document.getElementById(id)
const otherArt = new Image()
otherArt.src = assetUrl('pack-study/2k/039-01.png')
document.title = 'Cosmic Sprout · BOPIS private floor'
document.querySelector('.brand').textContent = '✦  Esper Elfy   /   Private floor'
document.querySelector('.hero img').alt = 'Cosmic Sprout Night greenhouse kit'
document.querySelector('.hero b').textContent = '☾   ORDER #' + job.number
document.querySelector('.ticket strong').textContent = '☾  Cosmic Sprout'
document.querySelector('.ticket small').textContent = job.number + '   /   Tumbo'
byId('headline').textContent = 'The last Night kit'
byId('brief').textContent = 'Race a shopper to Hatchwood, aisle 23. Tumbo wants the moonlit greenhouse. If the shelf is empty, try reserve R1. Stage the kit and deliver it to bay 03.'
document.querySelector('footer').insertAdjacentHTML('beforeend', '<span><b>B</b> Billboards</span>')
const home = document.createElement('a')
home.href = new URL('../?lowmem', import.meta.url)
home.textContent = 'Browse the 20 reference displays  ↗'
byId('start').append(home)

// Only this entry uses the lab's GLSL billboard shaders. The release entry
// continues to select WebGPU or its fallback and has no study assets.
function createRenderer(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, query.has('detail') ? 1.5 : 1))
  return { renderer, backendName: 'WebGL 2' }
}

function setup({ scene, renderer, loop, cameras, controls, player, bus }) {
  const lab = new LabScene(renderer, { scene, maxTex: query.has('detail') ? 1024 : 512, range: 15.5 })
  const pickLabel = furnish(lab, bays)
  lab.setBillboards(!query.has('boxes'))
  const map = cameras.overview
  map.position.set(40, 150, 25)
  function fitMap() {
    map.userData.size = Math.max(77, 87 * innerHeight / innerWidth)
    cameras.resize(innerWidth / innerHeight)
  }
  fitMap()
  window.addEventListener('resize', fitMap)
  // A still of the order fixture uses the same stock and art as a live race.
  byId('hud').hidden = true
  const canvas = byId('view')
  canvas.classList.toggle('tone-study', cameras.fixed && query.get('look') === 'gray')
  if (cameras.fixed && query.get('shot') === 'hatchwood') {
    const shift = { active: true, practice: true, player, order: new Order(job), job }
    new ShiftView({ scene, shift, bus, art: document.querySelector('.hero img'), otherArt }).frame()
  }
  // Keep distant bays in inexpensive solid colors. The map never requests
  // the whole catalog or changes the position used to stream textures.
  let lastX = Infinity, lastZ = Infinity
  loop.add({ frame() {
    const p = cameras.fixed?.isPerspectiveCamera ? cameras.fixed.position : player
    if (lab.loading || lab.loadQueue.length || Math.hypot(lastX - p.x, lastZ - p.z) > 0.3) {
      lastX = p.x
      lastZ = p.z
      lab.update(p)
    }
  } })
  if (cameras.fixed) return
  const marker = new Mesh(new CircleGeometry(1.6, 3, Math.PI / 2), new MeshBasicMaterial({ color: '#e43931' }))
  marker.layers.set(LAYER_PLAYER)
  marker.rotation.x = -Math.PI / 2
  marker.position.y = 11
  scene.getObjectByName('Player').add(marker)
  const eyeHeight = cameras.eyes.position.y
  const browse = document.createElement('div')
  browse.className = 'floor-browse'
  browse.hidden = true
  browse.innerHTML = '<strong></strong><span>[ ] Aisle　·　C Height　·　B Boxes　·　V Color　·　Tab Map　·　Esc Pause</span>'
  document.body.append(browse)
  let exploring = false, current = 23
  function visit(number) {
    current = (number - 1 + bays.length) % bays.length + 1
    const bay = bays.find(b => Number(b.id) === current)
    player.x = player.prevX = bay.x
    player.z = player.prevZ = bay.z + bay.side * 4.15
    player.yaw = bay.ry
    player.pitch = -0.025
    cameras.active = cameras.eyes
    browse.firstChild.textContent = bay.id + ' · ' + bay.title
  }
  bus.on('start', ({ mode }) => {
    exploring = mode === 'browse'
    cameras.eyes.position.y = eyeHeight
    marker.visible = exploring
    pickLabel.visible = !exploring
    canvas.classList.remove('tone-study')
    byId('hud').hidden = !query.has('debug') || !exploring
    if (exploring) visit(23)
  })
  bus.on('action', action => {
    if (action === 'toggleColor') canvas.classList.toggle('tone-study')
  })
  bus.on('area:changed', zone => {
    if (!exploring) return
    browse.firstChild.textContent = zone?.name || 'BOPIS'
    if (/^\d\d · /.test(zone?.name)) current = Number(zone.name.slice(0, 2))
  })
  const status = document.createElement('div')
  status.className = 'floor-mode'
  status.setAttribute('role', 'status')
  document.body.append(status)
  let hide
  window.addEventListener('keydown', e => {
    if (!controls.active || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
    if (exploring && e.code === 'BracketLeft') visit(current - 1)
    if (exploring && e.code === 'BracketRight') visit(current + 1)
    if (exploring && e.code === 'KeyC') cameras.eyes.position.y = cameras.eyes.position.y === eyeHeight ? 0.95 : eyeHeight
    if (e.code !== 'KeyB') return
    lab.setBillboards(!lab.sprites.visible)
    status.textContent = lab.sprites.visible ? 'Turning package fronts' : 'Solid cartons'
    clearTimeout(hide)
    hide = setTimeout(() => { status.textContent = '' }, 1600)
  })
  bus.on('control:active', active => {
    browse.hidden = !active || !exploring
    if (!active) status.textContent = ''
  })
}

const views = {
  ...layout.views,
  hatchwood: { from: [26.95, 1.52, 26.15], to: [28.1, 1.34, 28.95] },
  cart: { from: [28.1, 0.95, 30.05], to: [28.1, 1.25, 32.8] },
  midway: { from: [23.9, 1.55, 25.4], to: [44, 1.8, 28] },
  gate: { from: [15, 1.65, -8], to: [15, 2.6, 0] },
}
for (const { id, x, z, side } of bays) {
  views['bay' + id] = { from: [x + 0.7, 1.5, z + side * 4.7], to: [x, 1.7, z] }
}
async function play() {
  if (query.get('shot') === 'hatchwood') await Promise.all([document.querySelector('.hero img').decode(), otherArt.decode()])
  await runGame({ world, job, views, createRenderer, setup, otherArt, colorBrowse: true })
}
play().catch(startError)
