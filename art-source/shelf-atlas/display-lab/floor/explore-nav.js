// Interactive Explore navigation, HUD status, train ride, product guide, and shortcuts (M33).
import { touchVisit } from './touch-visit.js'
import { guideAim, productGuide } from './product-guide.js'
import { cashier, atRegister } from './shop.js'
import { rally } from './rally-route.js'
import { visitorHelp } from './visitor-help.js'
import { freightShaft, inFreightCar } from './freight.js'
import { liftRide, inCar } from './lift.js'
import { shaft } from './lift-shaft.js'
import { tour as showcases, wallStart, islandStart } from './tour.js'
import { stops } from './site.js'
import { addInspection, shelfAim } from './inspect.js'
import { cartEye } from './shot-framing.js'
import { makeEyeCamera } from '../../../../archive/gray-store/src/render/cameras.js'
import { viewPoint } from './plan.js'
import { levels, levelOf, rampAt, STEP } from './levels.js'
import { addPickup } from './pickup.js'
import { directoryAddress } from './directory.js'

const byId = id => document.getElementById(id)

export function createExploreNav({
  scene, loop, cameras, controls, player, bus, world, bays, displays,
  lab, study, shop, crowd, withTraffic, train, reduced, canvas, query, places,
  destination, visitIndex, visitRoom, firstStop, route, collection, requestedToy,
  scenePhoto, describeStop, getTime,
}) {
  const eyeHeight = cameras.eyes.position.y
  const browse = document.createElement('div')
  browse.className = 'floor-browse'
  browse.hidden = true
  const shortcuts = visitorHelp(browse, bus, cameras)
  document.body.append(browse)

  let exploring = false, current = 0, spot = '', tour = -1, display = -1, walking = false, rallyAt = -1
  let beforeGuide = null
  const lanternRide = liftRide(player, reduced)
  const cargoRide = liftRide(player, reduced, freightShaft, inFreightCar)
  // Only one car can carry the player. The other waits at a landing.
  const currentRide = () => cargoRide.target !== undefined || inFreightCar(player) ? cargoRide : lanternRide
  const coach = makeEyeCamera()
  let ticket = null

  function leaveTrain() {
    if (!ticket) return
    if (cameras.active === coach) cameras.active = cameras.eyes
    browse.lastChild.textContent = shortcuts
    ticket = null
  }

  function boardTrain() {
    if (ticket) return leaveTrain()
    if (cameras.active !== cameras.eyes) return
    player.stop()
    ticket = { end: getTime() + train.lap, yaw: player.yaw, pitch: player.pitch }
    coach.aspect = cameras.eyes.aspect
    coach.updateProjectionMatrix()
    cameras.active = coach
    browse.lastChild.textContent = 'One lap around the atrium　·　F Return to the floor'
    bus.emit('sound', 'arrival')
  }

  function stepTrain(time) {
    if (!ticket) return
    const input = controls.intent()
    if (cameras.active !== coach || time >= ticket.end || input.x || input.z) leaveTrain()
    else {
      player.yaw = ticket.yaw
      player.pitch = ticket.pitch
      train.ride(time, coach)
      browse.firstChild.textContent = '✦   The Roof Wheel Express'
    }
  }

  function updateHud(ride) {
    if (!exploring || ticket) return
    const l = levelOf(player), r = rampAt(player)
    const riding = ride.target !== undefined
    const cargo = ride === cargoRide
    const liftName = cargo ? freightShaft.name : 'Lantern Lift'
    const aboard = cargo || inCar(player)
    const atDock = Math.abs(player.x - freightShaft.x) < 1.7 && Math.abs(player.z - freightShaft.z) < 4
    const byLift = Math.abs(player.x - shaft.x) < 1.2 && Math.abs(player.z - shaft.z) < 2.6
    const touch = controls.pointerLook.mode === 'touch'
    const floorChoice = touch ? 'Choose a floor' : '1 The Station   ·   2 The Loop   ·   3 The Attic'
    const help = riding ? 'Look around as you ride. The doors open on arrival.'
      : aboard ? floorChoice + '   ·   Exit toward ' + (cargo ? 'the shutters' : l ? 'the front windows' : 'the wheel')
      : touch && atDock ? 'Walk through the shutters to choose a floor.'
      : touch && byLift ? 'Walk into the Lantern Lift to choose a floor.'
      : atDock ? 'Walk toward the shutter. Inside, choose 1, 2 or 3.'
      : byLift ? 'Enter the Lantern Lift and choose a floor with 1, 2 or 3.'
      : rallyAt >= 0 ? (touch ? 'Toys to advance   ·   ' : 'G Next   ·   Shift G Back   ·   ') + rally[rallyAt].hint : shortcuts
    if (browse.lastChild.textContent !== help) browse.lastChild.textContent = help
    const address = directoryAddress(player)
    // A tour stop can be just inside another department's pickup zone.
    const view = showcases[display]
    const caption = view && Math.hypot(view.x - player.x, view.y - player.y, view.z - player.z) < .8 ? view.name : spot
    const [gallery, ...details] = (caption || '').split(' • ')
    const local = address.endsWith('   ' + gallery) || address === gallery ? details.join(' • ') : caption
    const badge = rallyAt >= 0 ? 'Stamp Rally   ' + (rallyAt + 1) + '/' + rally.length + '   ·   '
      : walking ? collection + '   ' + (route.indexOf(display) + 1) + '/' + route.length + '   ·   ' : ''
    const text = riding ? liftName + '   →   ' + levels[ride.target].name
      : aboard ? (cargo ? address : address + '   /   ' + liftName)
      : r ? 'Sky ramp   /   ' + levels[r.i].name + '   ↔   ' + levels[r.i + 1].name : badge + address + (local ? '   /   ' + local : '')
    if (browse.firstChild.textContent !== text) browse.firstChild.textContent = text
  }

  let pilot = null
  let visitProduct = () => {}

  function attachInteractive() {
    if (cameras.fixed) return null
    addInspection({ player, controls, cameras, bays: displays, bus, loop, lab, study, shop })
    const status = document.createElement('div')
    status.className = 'floor-mode'
    status.setAttribute('role', 'status')
    document.body.append(status)
    let hide
    function toast(text) {
      status.textContent = text
      clearTimeout(hide)
      hide = setTimeout(() => { status.textContent = '' }, 1600)
    }
    function moveTo(x, y, z, yaw, pitch) {
      Object.assign(player, { x, y, z, yaw, pitch })
      player.stop()
      cameras.active = cameras.eyes
      spot = ''
    }
    function visit(number) {
      current = (number - 1 + bays.length) % bays.length + 1
      const b = bays.find(b => Number(b.id) === current)
      const { x, y, z, yaw, pitch } = shelfAim(b, viewPoint(b), cameras.eyes.position.y, lab.sprites.visible)
      moveTo(x, y, z, yaw, pitch)
      spot = b.id + ' · ' + b.title
    }
    function landing(level) {
      moveTo(0, level * STEP, level === 2 ? 5.55 : level ? 5.15 : .59, Math.PI, [.116, .01, -.25][level])
      current = [0, 8, 22][level]
    }
    bus.on('start', ({ mode }) => {
      byId('start').classList.remove('fulfilled')
      leaveTrain()
      lanternRide.cancel()
      cargoRide.cancel()
      exploring = mode === 'browse'
      crowd.enable(exploring && withTraffic)
      cameras.eyes.position.y = eyeHeight
      canvas.classList.remove('tone-study')
      byId('hud').hidden = !query.has('debug') || !exploring
      if (exploring) {
        display = tour = -1
        beforeGuide = null
        walking = route.includes(visitIndex)
        rallyAt = firstStop
        if (rallyAt >= 0) describeStop(rallyAt)
        if (destination) {
          lookAtDisplay(visitIndex)
          if (requestedToy) {
            const aim = study.focus(destination, requestedToy, eyeHeight, displays, lab.sprites.visible)
            if (aim) Object.assign(player, aim)
          }
        } else if (visitRoom) jump(places[visitRoom])
        else landing(0)
      } else player.pitch = .15
    })
    bus.on('sensitivity', value => toast('Look speed  ' + value + '%'))
    bus.on('session:complete', () => byId('start').classList.add('fulfilled'))
    pilot = addPickup({ player, controls, cameras, displays, bus, loop, lab, world, scene })
    bus.on('action', action => {
      if (action === 'toggleColor') canvas.classList.toggle('tone-study')
      if (action === 'scan' || action === 'toggleView') leaveTrain()
    })
    bus.on('area:changed', zone => {
      if (!exploring) return
      spot = zone?.name || ''
      if (/^\d\d/.test(spot)) current = Number(spot.slice(0, 2))
    })

    const ref = document.createElement('figure')
    ref.className = 'reference'
    ref.hidden = true
    ref.innerHTML = '<img><figcaption></figcaption>'
    document.body.append(ref)
    function showRef() {
      const s = showcases[Math.max(0, display)], id = String(s.ref).padStart(3, '0')
      const photo = scenePhoto(s)
      const image = ref.firstChild
      image.hidden = !photo
      if (photo) {
        image.src = photo
        image.alt = s.name + ' reference'
      } else image.removeAttribute('src')
      const caption = photo ? s.name : 'Reference unavailable on this device'
      ref.lastChild.textContent = id + '   /   ' + caption + '    ·    H Close'
    }
    function lookAtDisplay(index) {
      display = index
      const exhibit = showcases[index]
      moveTo(exhibit.x, exhibit.y, exhibit.z, exhibit.yaw, exhibit.pitch)
      if (!ref.hidden) showRef()
      spot = exhibit.name
    }
    function jump(stop) {
      leaveTrain()
      tour = stops.indexOf(stop)
      moveTo(stop.x, stop.y ?? 0, stop.z, stop.yaw, stop.pitch)
      shop.eyeChange(eyeHeight, cameras.eyes.position.y)
      spot = stop.name
    }
    function checkoutStop() {
      if (shop.count) return atRegister(player) ? places.chill : cashier
      const atCounter = player.y < .25 && Math.hypot(player.x - places.checkout.x, player.z - places.checkout.z) < 4
      const byShelf = Math.hypot(player.x - places.chill.x, player.z - places.chill.z) < .18
      return atCounter && !byShelf ? places.chill : places.checkout
    }
    visitProduct = function visitProductImpl(target) {
      const eye = cameras.eyes.position.y
      if (target === 'back') {
        const saved = beforeGuide
        beforeGuide = null
        moveTo(saved.x, saved.y, saved.z, saved.yaw, saved.pitch)
        shop.eyeChange(saved.eye, eye)
        ;({ spot, tour, display, walking, rallyAt, current } = saved)
        return
      }
      // Keep one return address while hopping among aisles, including the
      // original display walk or stamp rally. The basket follows the visitor.
      const { x, y, z, yaw, pitch } = player
      beforeGuide ??= { x, y, z, yaw, pitch, eye, spot, tour, display, walking, rallyAt, current }
      display = rallyAt = -1
      walking = false
      if (target === 'checkout') return jump(cashier)
      jump(target.stop)
      Object.assign(player, guideAim(target, eye))
    }
    const openGuide = productGuide({ pointer: controls.pointerLook, shop, visit: visitProduct, bus })
    browse.querySelector('[aria-controls="product-guide"]').onclick = () => navigate('Guide')
    touchVisit({
      bus, controls, cameras, loop, navigate, cartHeight: () => cameras.eyes.position.y === cartEye,
      lift() {
        if (!inCar(player) && !inFreightCar(player)) return -1
        return currentRide().target === undefined ? levelOf(player) : 'riding'
      },
      checkout() {
        const next = checkoutStop()
        return next === cashier ? 'Register' : next === places.chill ? 'Snacks' : 'Checkout'
      },
    })
    window.addEventListener('keydown', e => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
      // The guide focuses search on desktop. Do not type the opening Q
      // into that newly focused field.
      if (exploring && controls.active && e.shiftKey && e.code === 'KeyQ') e.preventDefault()
      navigate(e.code, e.shiftKey)
    })
    function navigate(code, backward = false) {
      if (!controls.active) return
      if (exploring) {
        const ride = currentRide()
        if (ride.target !== undefined) return
        if (code === 'Guide' || code === 'KeyQ' && backward) {
          if (cameras.active !== cameras.eyes) return
          shop.dismiss()
          return openGuide(!!beforeGuide, levelOf(player), beforeGuide && levelOf(beforeGuide))
        }
        if (rallyAt >= 0) {
          if (code === 'KeyG') {
            ref.hidden = true
            display = -1
            rallyAt = (rallyAt + (backward ? -1 : 1) + rally.length) % rally.length
            jump(places[rally[rallyAt].key])
            describeStop(rallyAt)
            return
          }
          if (/^(Key[NFUXQO]|Digit[1-9]|BracketLeft|BracketRight)$/.test(code)) rallyAt = -1
        }
        if (!ticket && (inCar(player) || inFreightCar(player)) && /^Digit[1-3]$/.test(code)) {
          if (cameras.active !== cameras.eyes) return
          ref.hidden = true
          walking = false
          display = -1
          spot = ''
          if (!ride.begin(+code.at(-1) - 1)) toast('Already on ' + levels[levelOf(player)].name)
          return
        }
        if (code === 'Digit0') {
          crowd.enable(!crowd.enabled)
          toast(crowd.enabled ? 'Star Post   ·   Shoppers visible' : 'Star Post   ·   Shoppers hidden')
          return
        }
        if (code === 'KeyH') {
          if (cameras.active !== cameras.eyes) return
          if (display < 0) {
            const distance = s => Math.hypot(s.x - player.x, s.z - player.z, 4 * (s.y - player.y))
            display = showcases.reduce((best, s, i) => distance(s) < distance(showcases[best]) ? i : best, 0)
          }
          ref.hidden = !ref.hidden
          if (!ref.hidden) showRef()
          return
        }
        if (['KeyG', 'Digit8', 'Digit9'].includes(code)) {
          leaveTrain()
          if (walking && code === 'KeyG') {
            const next = (route.indexOf(display) + (backward ? -1 : 1) + route.length) % route.length
            lookAtDisplay(route[next])
            return
          }
          walking = false
          const lo = code === 'Digit8' ? wallStart : code === 'Digit9' ? islandStart : 0
          const hi = code === 'Digit8' ? islandStart : showcases.length
          display = display < lo || display >= hi ? (backward ? hi - 1 : lo) : lo + (display - lo + (backward ? -1 : 1) + hi - lo) % (hi - lo)
          lookAtDisplay(display)
          const exhibit = showcases[display]
          toast(exhibit.name + '   ·   ' + (display + 1) + ' / ' + showcases.length + '   ·   Atlas ' + String(exhibit.ref).padStart(3, '0'))
          return
        }
        if (/^(Key[NFUXQO]|Digit[1-7]|BracketLeft|BracketRight)$/.test(code)) {
          ref.hidden = true
          walking = false
          display = -1
        }
        if (code === 'Tab') ref.hidden = true
        if (code === 'KeyU') return jump(places.holding)
        if (code === 'KeyO') return jump(places.lanternLift)
        if (code === 'KeyQ') {
          shop.dismiss()
          return jump(checkoutStop())
        }
        if (code === 'KeyX') return jump(places.snacks)
        if (code === 'KeyN') return jump(stops[(tour + 1) % stops.length])
        if (/^Digit[4-7]$/.test(code)) return jump([places.show, places.lot, places.crew, places.dock][Number(code.at(-1)) - 4])
        if (code === 'KeyF') return boardTrain()
        if (['BracketLeft', 'BracketRight', 'Digit1', 'Digit2', 'Digit3', 'KeyC'].includes(code)) leaveTrain()
        if (code === 'BracketLeft') visit((current || 1) - 1)
        if (code === 'BracketRight') visit(current + 1)
        if (/^Digit[1-3]$/.test(code)) landing(+code.at(-1) - 1)
        if (code === 'KeyC' && cameras.active === cameras.eyes) {
          const y = cameras.eyes.position.y, next = y === eyeHeight ? cartEye : eyeHeight
          shop.eyeChange(y, next)
          cameras.eyes.position.y = next
        }
      }
      if (code === 'KeyB') {
        lab.setBillboards(!lab.sprites.visible)
        toast(lab.sprites.visible ? 'Turning package fronts' : 'Solid cartons')
      }
    }
    bus.on('control:active', active => {
      browse.hidden = !active || !exploring
      if (!active) { ref.hidden = true; status.textContent = ''; leaveTrain() }
    })
    return pilot
  }

  return {
    lanternRide, cargoRide, currentRide, coach,
    attachInteractive,
    getPilot: () => pilot,
    isExploring: () => exploring,
    hasTicket: () => !!ticket,
    stepTrain, updateHud,
    visitProduct: (...args) => visitProduct(...args),
  }
}
