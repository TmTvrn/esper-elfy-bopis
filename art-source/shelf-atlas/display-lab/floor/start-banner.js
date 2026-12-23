// Start overlay chrome, deep-link copy, and showcase preview camera for Explore (M33).
import { touchIntro } from './touch-visit.js'
import { rally } from './rally-route.js'
import { features } from './features.js'
import { visitRooms } from './site.js'
import { makeEyeCamera } from '../../../../archive/gray-store/src/render/cameras.js'
import { levels } from './levels.js'

const byId = id => document.getElementById(id)

export function initStartBanner({ job, destination, visitRoom, visitIndex, firstStop, route, keys, collection }) {
  document.title = 'BOPIS · The Wonder Wheel'
  document.querySelector('.brand').textContent = '✦  Esper Elfy   /   The Wonder Wheel'
  document.querySelector('.hero img').alt = 'Cosmic Sprout Night greenhouse kit'
  document.querySelector('.hero b').textContent = '✦   STORE TOUR'
  document.querySelector('.ticket strong').textContent = '☾  Cosmic Sprout'
  document.querySelector('.ticket small').textContent = job.number + '   /   Tumbo'
  byId('headline').textContent = 'Welcome to Wonder Wheel'
  byId('brief').textContent = 'Ride the Lantern Lift, try a toy demo or follow the music. Press Shift + Q to find a display.'
  document.querySelector('footer').innerHTML = '<span><b>WASD</b> Move</span><span><b>Mouse / Trackpad / IJKL</b> Look</span><span><b>Shift</b> Run</span><span><b>Z</b> Precision</span><span><b>E / Click</b> Interact</span><span><b>Tab</b> Directory</span><span><b>Esc</b> Pause</span>'

  const links = document.createElement('nav')
  const rallyLink = document.createElement('a')
  rallyLink.href = new URL('../rally/', import.meta.url)
  rallyLink.textContent = 'Stamp Rally ↗'
  links.append(rallyLink)
  for (const [path, title] of [['../../research/index.html', 'Collector archive'], ['../?lowmem', 'Display studies'], ['../catalog/', 'Other concept crops']]) {
    const a = document.createElement('a')
    a.href = new URL(path, import.meta.url)
    a.textContent = title + ' ↗'
    links.append(a)
  }
  byId('start').append(links)

  const sceneIds = new Set(document.querySelector('meta[name="lab-scenes"]')?.content.split(','))
  function scenePhoto(stop) {
    const id = String(stop.ref).padStart(3, '0')
    return sceneIds.has(id) ? new URL('../../media/scenes/' + id + '.jpg', import.meta.url) : null
  }

  if (destination) {
    const photo = scenePhoto(destination)
    byId('start').classList.add('visitor')
    byId('headline').textContent = destination.name
    byId('brief').textContent = 'Explore store starts here on ' + levels[destination.level].name + '. Aim at a figure and press E to inspect it. Press G for the next display.' + (photo ? ' Press H for concept art.' : '')
    if (destination.key === 'jawbox') {
      byId('brief').textContent = 'Choose Explore store. Watch the tooth curtains open on the miniature stage, then turn around for the Court of Fools.' + (photo ? ' Press H for concept art.' : '')
    }
    if (route.includes(visitIndex)) {
      byId('brief').textContent = 'Explore store starts the ' + keys.length + '-stop walk. Press G to advance, Shift G to go back and E to inspect a toy. The number keys leave this walk.'
    }
    document.querySelector('.hero b').textContent = '✦   ' + (route.includes(visitIndex) ? collection : levels[destination.level].name).toUpperCase()
    if (photo) {
      const hero = document.querySelector('.hero img')
      hero.src = photo
      hero.alt = destination.name + ' inspiration'
    }
  }

  if (visitRoom) {
    byId('start').classList.add('visitor')
    document.querySelector('.hero b').textContent = '✦   STORE TOUR'
    byId('headline').textContent = visitRooms[visitRoom].name
    byId('brief').textContent = visitRoom === 'lanternLift'
      ? 'Choose Explore store. Walk through the glass doors, then press 2 for the picnic balcony or 3 for the Attic. Look toward the wheel as you rise.'
      : visitRoom === 'checkout'
      ? 'Choose Explore store. Press Q to face the snack shelf. Aim at a pack and press E to take it, then Q to visit the register. Press E to pay with play money.'
      : visitRoom === 'tasting'
      ? 'Choose Explore store. Find the three wings above Thrum, then look for three colors of crisps and a cookie in a portal.'
      : visitRoom === 'solweft'
      ? 'Choose Explore store. Find the sunrise across both cushions, then sidestep until the three garden rings form a single spiral.'
      : visitRoom === 'listening'
      ? 'Choose Explore store. Listen as the violet tip adds notes and the pearl tip lifts them away.'
      : visitRoom === 'patchbay'
      ? 'Choose Explore store. Face the synth, press E to play a chord, then step sideways and play again to hear it bend.'
      : visitRoom === 'salvage'
      ? 'Choose Explore store. Follow one piece of scrap from the digging tray to the forklift.'
      : features[visitRoom]?.brief ?? (visitRoom === 'cargo'
      ? 'Choose Explore store. Walk toward the shutter and press 2 or 3 inside. Leave through the same shutters and follow the aisle into the store.'
      : 'Choose Explore store to start here. Press O for the lift, Q for checkout, X for snacks or U for the pickup room.')
  }

  function describeStop(index) {
    const { key, stop, hint } = rally[index]
    rallyLink.href = new URL('../rally/#' + key, import.meta.url)
    document.querySelector('.hero b').textContent = '✦   STAMP RALLY   ' + (index + 1) + ' / ' + rally.length
    byId('headline').textContent = stop
    byId('brief').textContent = 'Choose Explore store. ' + hint + ' Press G to advance or Shift G to go back.'
    const hero = document.querySelector('.hero img')
    hero.src = new URL('../rally/cards/' + key + '-1.webp', import.meta.url)
    hero.alt = stop + ' collector card'
  }
  if (firstStop >= 0) describeStop(firstStop)

  touchIntro({ destination, room: visitRoom, rally: firstStop >= 0 })
  // Only the archived pickup regression test requests this fixture.
  const params = new URLSearchParams(location.search)
  if (params.get('qa') !== '1' || !params.has('pickupTest')) return { scenePhoto, describeStop }
  const trial = document.createElement('button')
  trial.id = 'pickup-start'
  trial.dataset.mode = 'pickup'
  trial.textContent = 'Three-stop pickup'
  document.querySelector('.actions').after(trial)

  return { scenePhoto, describeStop }
}

// Share the store renderer and textures while the game loop is asleep.
export function menuView(scene, renderer, cover = makeEyeCamera(), { visitRoom, firstStop, destination, views }) {
  const menu = byId('start')
  cover.fov = 61
  cover.position.set(0, 1.98, 5.6)
  cover.lookAt(0, 5.88, 20)
  if (visitRoom || firstStop >= 0) {
    const key = visitRoom || destination.key
    const { from, to } = views[({ lanternLift: 'balconyLift', garden: 'canopy', goo: 'mix' })[key] || key]
    cover.position.set(...from)
    cover.lookAt(...to)
  }
  // Several packs and logo sheets can finish between browser frames.
  // Draw their changes together, and never overwrite a newly started game.
  const visible = () => !menu.hidden && innerWidth >= 800 && innerHeight >= 560
  let pending = false
  function paint() {
    pending = false
    if (!visible()) return
    cover.setViewOffset(innerWidth, innerHeight, -Math.round(innerWidth * .208), 0, innerWidth, innerHeight)
    renderer.render(scene, cover)
    menu.classList.add('showcase')
  }
  function requestPaint() {
    if (pending || !visible()) return
    pending = true
    requestAnimationFrame(paint)
  }
  window.addEventListener('resize', requestPaint)
  new MutationObserver(requestPaint).observe(menu, { attributes: true, attributeFilter: ['hidden'] })
  requestPaint()
  return requestPaint
}
