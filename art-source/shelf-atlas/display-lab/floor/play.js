import { rally } from './rally-route.js'
import { archiveMode } from './pickup-route.js'
import { presentStock } from './presentation.js'
import { tour as showcases, tourKey, walks } from './tour.js'
import { visitRooms } from './site.js'
import { WebGLRenderer } from 'three'
import { runGame, startError } from '../../../../archive/gray-store/src/run.js'
import { assetUrl } from '../lab/api.js'
import { buildFloor } from './plan.js'
import { buildPlaces, buildViews } from './views.js'
import { initStartBanner } from './start-banner.js'
import { assembleScene } from './scene-assembly.js'
import { createExploreNav } from './explore-nav.js'

const query = new URLSearchParams(location.search)
const archive = buildFloor()
const plan = archiveMode ? archive : presentStock(archive)
const { world, bays, job } = plan
const walkId = query.get('walk')
const [collection, keys] = Object.hasOwn(walks, walkId) ? walks[walkId] : ['', []]
const route = keys.map(key => showcases.findIndex(s => s.key === key))
const visitKey = tourKey(query.get('visit'))
const visitIndex = showcases.findIndex(s => s.key === (visitKey || keys[0]))
const destination = showcases[visitIndex]
const visitRoom = Object.hasOwn(visitRooms, query.get('visit')) ? query.get('visit') : null
const firstStop = (destination || visitRoom) && query.get('rally') === '1' ? rally.findIndex(s => s.key === visitKey) : -1
const requestedToy = destination && query.get('toy')
const otherArt = new Image()
otherArt.src = assetUrl('pack-study/2k/039-01.png')

const { scenePhoto, describeStop } = initStartBanner({
  job, destination, visitRoom, visitIndex, firstStop, route, keys, collection,
})

const maxPixelRatio = query.has('detail') ? 1.5 : 1
const powerPreference = query.get('power') === 'high' ? 'high-performance' : 'low-power'

function createRenderer(canvas, { onDeviceLost } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference })
  const onContextLost = (event) => {
    event.preventDefault()
    console.error('Graphics device lost:', event)
    onDeviceLost?.(event)
  }
  canvas?.addEventListener?.('webglcontextlost', onContextLost)
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxPixelRatio))
  const dispose = () => {
    canvas?.removeEventListener?.('webglcontextlost', onContextLost)
    renderer.setAnimationLoop(null)
    renderer.dispose?.()
  }
  return { renderer, backendName: 'WebGL 2', dispose }
}

const places = buildPlaces()
const views = buildViews({ plan, bays, query, places })

function setup({ scene, renderer, loop, cameras, controls, player, bus }) {
  let navRef = null
  const built = assembleScene({
    scene, renderer, loop, cameras, controls, player, bus,
    world, plan, bays, job, archive, query, views, otherArt,
    visitRoom, firstStop, destination, requestedToy,
    visitProduct: (...args) => navRef?.visitProduct(...args),
  })
  const {
    displays, roll, race, wheel, train, lab, privacy, dew, gimbrels,
    lantern, freight, spin, reduced, crowd, withTraffic, music, moving,
    shop, study, canvas, assets,
  } = built
  let time = 0, lastX = Infinity, lastY = Infinity, lastZ = Infinity
  const nav = createExploreNav({
    scene, loop, cameras, controls, player, bus, world, bays, displays,
    lab, study, shop, crowd, withTraffic, train, reduced, canvas, query, places,
    destination, visitIndex, visitRoom, firstStop, route, collection, requestedToy,
    scenePhoto, describeStop, getTime: () => time,
  })
  navRef = nav
  const { lanternRide, cargoRide, currentRide, coach } = nav
  const qa = query.get('qa') === '1'
  loop.add({
    fixedUpdate(dt) {
      if (nav.isExploring() && controls.active && cameras.active === cameras.eyes) crowd.step(dt, player)
      else if (cameras.fixed && !qa) crowd.step(dt)
      const ride = currentRide()
      if (ride.target === undefined) return
      ride.fixedUpdate(dt)
      if (ride.target === undefined) bus.emit('sound', 'arrival')
    },
    frame(alpha, dt) {
      shop?.frame()
      if (cameras.active === cameras.overview) { music.frame(time, 0); return }
      if (qa && cameras.fixed) dt = 0
      if (!reduced || nav.hasTicket()) time += dt
      nav.stepTrain(time)
      crowd.draw(alpha)
      for (const pose of moving) pose(time)
      wheel(time, reduced); race(time); roll(time); spin(reduced ? 0 : time); train.update(time); music.frame(time, dt)
      const p = nav.hasTicket() ? coach.position : cameras.fixed?.isPerspectiveCamera ? cameras.fixed.position : player
      privacy(p)
      dew(p, time, reduced)
      gimbrels(p, time, reduced)
      const ride = currentRide()
      const observer = cameras.fixed ? p : player
      lantern(...lanternRide.pose(observer, alpha))
      const [height, lower, upper] = cargoRide.pose(observer, alpha)
      freight(height, lower + upper)
      if (lab.loading || lab.loadQueue.length || Math.hypot(lastX - p.x, lastY - p.y, lastZ - p.z) > .25) {
        lastX = p.x; lastY = p.y; lastZ = p.z
        lab.update(p)
      }
      nav.updateHud(ride)
    },
  })
  if (qa) import('./qa.js').then(({ attachQA }) => attachQA({
    renderer, scene, lab, cameras, player, bus, loop, views,
    assets, pilot: nav.getPilot(),
  })).catch(e => console.error('QA bridge', e))
  nav.attachInteractive()
}

async function play() {
  if (['hatchwood', 'pickup'].includes(query.get('shot'))) {
    await Promise.allSettled([document.querySelector('.hero img')?.decode?.(), otherArt.decode()])
  }
  await runGame({ world, job, views, createRenderer, setup, otherArt, colorBrowse: true, maxPixelRatio })
}
play().catch(startError)
