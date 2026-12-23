// Scene graph assembly, animated exhibits, collectibles, and fixed-shot staging for Explore (M33).
import { makeAlbum } from './keepsake-album.js'
import { shopView } from './shop-view.js'
import { performances } from './features-live.js'
import { addGamePreview } from './game-shelf.js'
import { counterDispatch } from './counter-porters.js'
import { archiveMode } from './pickup-route.js'
import { addStampPreviews } from './presentation.js'
import { addVendors } from './vendor-live.js'
import { solweftGame } from './solweft-game.js'
import { gardenCanopy } from './garden-canopy.js'
import { gooMix } from './goo-mix.js'
import { patchbaySynth } from './patchbay-synth.js'
import { salvageLine } from './salvage-line.js'
import { listeningSong } from './listening-table-song.js'
import { picnicSong } from './picnic-song.js'
import { addJawbox } from './jawbox.js'
import { starPostTraffic } from './shopper-parade.js'
import { lunaLine } from './luna-line.js'
import { skyRay } from './sky-ray.js'
import { addCollectibles } from './collectibles.js'
import { addMarbles } from './marble-run.js'
import { addFreightCar } from './freight-car.js'
import { addLanternCar } from './lantern-car.js'
import { addPrivacy } from './privacy.js'
import { washChimes } from './wash-chimes.js'
import { crewBalance } from './crew-balance.js'
import { addRotors } from './rotors.js'
import { addOperations } from './operations.js'
import { crewPost } from './crew-post.js'
import { lobbyPost } from './lobby-post.js'
import { forecourtPost } from './forecourt-post.js'
import { watchStore } from './renderer.js'
import { addSpeedway } from './speedway.js'
import { stage } from './site.js'
import { musicBox } from './music.js'
import { figureStudy } from './figure-study.js'
import { makeEyeCamera } from '../../../../archive/gray-store/src/render/cameras.js'
import { ShiftView } from '../../../../archive/gray-store/src/render/shift-view.js'
import { Order } from '../../../../archive/gray-store/src/game/order.js'
import { LabScene } from '../lab/render.js'
import { buildHall } from './hall.js'
import { furnish, mascots } from './signs.js'
import { addWonder } from './wonder.js'
import { addTrain } from './train.js'
import { addDirectory } from './directory.js'
import { miniatures } from './miniatures.js'
import { menuView } from './start-banner.js'

const byId = id => document.getElementById(id)

export function assembleScene({
  scene, renderer, loop, cameras, controls, player, bus,
  world, plan, bays, job, archive, query, views, otherArt,
  visitRoom, firstStop, destination, requestedToy, visitProduct,
}) {
  const signs = [], displays = [...bays, ...plan.extras]
  const roll = buildHall(scene, plan, (text, x, y, z, ry, w, h, bg = '#211938', fg = '#fff2d5') => {
    signs.push({ kind: 'label', text, x, y: y - h / 2, z, ry, w, h, bg, fg, rx: 0, rz: 0 })
  })
  const race = addSpeedway(scene)
  const wheel = addWonder(scene, 0, 20), train = addTrain(scene)
  const lab = new LabScene(renderer, { scene, maxTex: query.has('detail') ? 1024 : 512, range: 14 })
  const tiles = miniatures(archive.bays)
  if (!archiveMode) {
    addGamePreview(tiles)
    addStampPreviews(tiles)
  }
  furnish(lab, displays, signs, tiles)
  const track = watchStore(scene, lab, query, plan.extras)
  lobbyPost({ scene, track })
  const privacy = addPrivacy(scene)
  const dew = washChimes(scene)
  const gimbrels = crewBalance(scene)
  const lantern = addLanternCar(scene), freight = addFreightCar(scene)
  const operations = addOperations(scene, plan.props, track)
  const spin = addRotors(scene, plan.accents, track)
  const cover = cameras.fixed || makeEyeCamera()
  const paint = cameras.fixed ? undefined : menuView(scene, renderer, cover, { visitRoom, firstStop, destination, views })
  operations.then(paint).catch(e => console.error('Store props', e))
  const distant = lab.distantArt('display-lab/prints/00.webp', tiles).then(paint)
  distant.catch(e => console.warn('Distant shelves', e))
  lab.setBillboards(!query.has('boxes'))

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const crowd = starPostTraffic(scene, reduced, track)
  const shoppers = query.get('shoppers')
  const withTraffic = shoppers === '1' || (shoppers !== '0' && (!cameras.fixed || ['rush', 'post', 'departures'].includes(query.get('shot'))))
  crowd.enable(cameras.fixed && withTraffic)

  const music = musicBox({ scene, player, bus, cameras, controls, reduced, stage })
  const moving = []
  moving.push(listeningSong({ scene, track, bus, player, controls, cameras, reduced }))
  moving.push(solweftGame({ scene, track, player, reduced }))
  moving.push(gardenCanopy({ scene, track, reduced }))
  moving.push(crewPost({ scene, track, player, reduced }))
  moving.push(forecourtPost({ scene, track, reduced }))
  moving.push(patchbaySynth({ scene, track, bus, player, controls, cameras, reduced }))
  moving.push(salvageLine({ scene, track, reduced }))

  const shop = cameras.fixed ? null : shopView({ player, cameras, bus, controls })
  moving.push(gooMix({ scene, track, player, reduced, shop, bus }))
  const album = makeAlbum({ bus, player, controls, reduced, shop }, visitProduct)
  for (const perform of performances) {
    const animate = perform({ scene, track, bus, player, controls, cameras, reduced, shop, album })
    if (animate) moving.push(animate)
  }

  const vendors = addVendors(scene, track, moving, reduced).then(paint)
  vendors.catch(e => console.error('Vendor displays', e))
  const theater = addJawbox(scene, track, moving, reduced).then(paint)
  theater.catch(e => console.error('Jawbox Theater', e))
  const glide = skyRay(scene)
  const breathe = lunaLine(scene)
  const dispatch = counterDispatch(scene, job)
  const chime = picnicSong({ scene, track, bus, player, controls, cameras })
  if (!reduced) moving.push(glide, breathe, chime, dispatch)
  addMarbles(scene, plan.accents, track, moving)

  const study = cameras.fixed ? null : figureStudy(renderer, plan.extras, scene.userData.opaqueBacks)
  const view = () => cameras.fixed || (byId('start').hidden ? cameras.active : cover)
  const figures = addCollectibles(scene, plan.accents, track, paint, moving, study, query.get('cast'), view, requestedToy)
  figures.catch(e => console.error('Wall artwork', e))
  if (requestedToy && study) {
    // Wait for the requested toy only, at most 20 s. Keep startError's disabled button.
    const button = byId('browse')
    button.disabled = true
    let timer
    Promise.race([figures.ready, new Promise(resolve => { timer = setTimeout(resolve, 20000) })])
      .finally(() => clearTimeout(timer))
      .then(() => { if (byId('begin')?.textContent !== 'Unavailable') button.disabled = false })
  }

  const cast = mascots(scene, (name, obj, motion) => {
    music.register(name, obj, motion)
    if (name !== 'ollo') track(obj)
  }, plan.poses).then(paint)
  cast.catch(e => console.warn('Exhibit failed', e))

  addDirectory({ player, bays, job, loop, cameras, bus, world, stations: plan.stations })
  byId('hud').hidden = true
  const canvas = byId('view')
  canvas.classList.toggle('tone-study', cameras.fixed && query.get('look') === 'gray')
  if (cameras.fixed && ['hatchwood', 'pickup'].includes(query.get('shot'))) {
    const shift = { active: true, practice: true, player, order: new Order(job), job }
    if (query.get('shot') === 'pickup') Object.assign(shift.order, { phase: 'bay', pickupElapsed: 2 })
    new ShiftView({ scene, shift, bus, art: document.querySelector('.hero img'), otherArt }).frame()
  }

  return {
    displays, roll, race, wheel, train, lab, privacy, dew, gimbrels,
    lantern, freight, spin, reduced, crowd, withTraffic, music, moving,
    shop, study, canvas,
    assets: [distant, figures, cast, operations, theater, vendors],
  }
}
