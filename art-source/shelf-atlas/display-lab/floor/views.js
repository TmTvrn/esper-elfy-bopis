// Named camera shots and place lookup for the Wonder Wheel Explore floor (M33).
import { shelfStudy } from './post-stock.js'
import { features } from './features.js'
import { jawbox } from './jawbox-site.js'
import { solweftView, returnView } from './solweft.js'
import { canopyView } from './garden-canopy.js'
import { mixView } from './goo-shelf.js'
import { patchbayView } from './patchbay.js'
import { salvageView } from './salvage.js'
import { listeningView } from './listening-table.js'
import { shaft } from './lift-shaft.js'
import { tour as showcases } from './tour.js'
import { sitePlaces } from './site.js'
import { endcaps } from './endcaps.js'
import { bayShot, cartEye, frontShot, rearShot, endShot, mineralShot } from './shot-framing.js'
import { rearDisplays } from './rear-shelves.js'
import { FIELD_OF_VIEW } from '../../../../archive/gray-store/src/render/cameras.js'
import { viewPoint } from './plan.js'
import { levelOf, STEP } from './levels.js'
import { rampPoint } from './curve.js'

export function buildPlaces() {
  const places = { ...sitePlaces }
  for (const stop of showcases) places[stop.key] = stop
  return places
}

export function buildViews({ plan, bays, query, places }) {
  const top = STEP * 2
  const bend = rampPoint(0, 16.3)
  const views = {
    assortment: shelfStudy,
    cometClock: { from: [-44.61, 1.62, 11.025], to: [-44.7, 3.536, 14.82] },
    tare: { from: [-34.821, 1.62, 31.871], to: [-30.55, 3.58, 31.5] },
    bolt: { from: [0, 1.42, .55], to: [0, 2.15, 6.22] },
    parade: { from: [0, 1.5, 27.1], to: [0, 2.16, 34] },
    arcade: { from: [0, STEP + 1.5, 26.9], to: [0, STEP + 2.1, 34] },
    skyline: { from: [0, top + 1.65, 4.4], to: [0, top + 1.95, 0] },
    signalAisle: { from: [-27.3, STEP + 1.62, 34], to: [-27.3 + Math.sin(Math.PI / 12), STEP + 1.62, 34 + Math.cos(Math.PI / 12)] },
    tailLift: { from: [-31, 1.62, 52], to: [-39, 1.11, 52] },
    picnic: { from: [-3.71, STEP + 1.37, 3.42], to: [-.2, STEP + 1.45, 1.24] },
    receivingGate: { from: [-34.8, 1.62, 39.15], to: [-31.9, 1.87, 42.6] },
    porthole: { from: [-33.72, STEP + 1.62, 40.86], to: [-39, STEP + 2.27, 41.41] },
    bells: { from: [-38.52, STEP + 1.62, 41.47], to: [-42.28, STEP + 2.26, 41.45] },
    'plush-head': { from: [-4.88, 2 * STEP + 1.62, 26.51], to: [-4.88, 2 * STEP + 2.06, 30.42] },
    forest: { from: [23.069, 2 * STEP + 1.62, 28.786], to: [28.149, 2 * STEP + 4.319, 28.951] },
    glider: { from: [-35.17, STEP + 1.62, 44.52], to: [-37, STEP + 3.35, 41.36] },
    cargoLoop: { from: [-26.9, STEP + 1.62, 40.6], to: [-35.2, STEP + 2.52, 40.63] },
    moonPalace: { from: [-34.37, top + 1.62, 41.26], to: [-41.82, top + 3.13, 41.55] },
    court: { from: [-35.71, top + 1.62, 44.55], to: [-38.53, top + 2.91, 37.89] },
    cargoAttic: { from: [-31.9, top + 1.62, 41.39], to: [-38.9, top + 1.82, 38.83] },
    cargoRide: { from: [-31.9, 1.62, 43.17], to: [-31.9, 1.41, 45.6] },
    compass: { from: [0, STEP + 1.62, 24.2], to: [0, 6.52, 20] },
    lookout: { from: [0, STEP + 1.62, 25.51], to: [0, STEP + 1.26, 20] },
    bend: { base: bend.y, from: [bend.x, bend.y + 1.62, bend.z], to: [1.83, 6.97, 24.52] },
    sweep: { from: [.34, STEP + 1.62, 30.38], to: [0, STEP + 1.55, 21.85] },
    lantern: { from: [2.24, 1.62, 9.85], to: [6.35, 2.75, 7.4] },
    balconyLift: { from: [6.35, STEP + 1.62, 2.31], to: [6.35, STEP + 1.86, 6.4] },
    // The lift crest. The car parks on the camera's floor, so each view
    // frames it at one height: 01 past the crane arm, 02 and 03 across the
    // atrium from the rear rail. Add &eye=cart for cart height.
    liftCrest: { from: [3.4, 2.4, 9.4], to: [6.35, 3.05, 7.42] },
    liftCrestLoop: { from: [6.35, STEP + 1.62, 26.4], to: [6.35, STEP + 3.0, 7.42] },
    liftCrestAttic: { from: [6.35, top + 1.62, 26.4], to: [6.35, top + 3.0, 7.42] },
    moth: { from: [6.35, STEP + 1.62, 5.165], to: [6.35, STEP + 2.56, 0] },
    atticExit: { from: [6.35, top + 1.62, 5.174], to: [6.35, top + 2.47, 0] },
    lanternView: { from: [6.35, STEP + 1.62, 7.42], to: [0, STEP + 1.89, 20] },
    solar: { from: [-47.75, 1.62, 5.75], to: [-47.75, 1.69, 4] },
    lunar: { from: [-43.25, 1.62, 5.75], to: [-43.25, 1.69, 4] },
    pond: { from: [15.25, 1.53, 3.99], to: [15.25, 1.24, .62] },
    westLot: { from: [-74, 1.62, -17], to: [-61, 1.89, -9] },
    crewGate: { from: [-33.8, 1.62, -5], to: [-34.2, 1.91, 0] },
    crossing: { from: [9.6, 1.62, -12.3], to: [7.85, 1.39, 0] },
    freightRoad: { from: [-60, 1.62, 52], to: [-48, 2.19, 52] },
    folds: { from: [-9.6, 1.415, 11.49], to: [-9.6, 1.375, 8.8] },
    seal: { from: [-8.09, 1.835, 10.192], to: [-9.6, 1.31, 9.11] },
    rush: { from: [-9.47, 1.28, 5.15], to: [-9.63, 1.41, 8.74] },
    post: { from: [-7.61, 1.61, 12.84], to: [-9.6, 2.14, 8.8] },
    exit: { from: [0, 1.62, 14.69], to: [0, 3.12, 1] },
    counterWalk: { from: [-.48, 1.65, 4.07], to: [-4.92, .54, 2.66] },
    departures: { from: [-4.54, 1.26, 1.71], to: [-7.73, 1.04, 3.51] },
    till: { from: [-7.1, 1.53, 10.89], to: [-9.38, 1.39, 8.77] },
    dryRack: { from: [-34.99, 1.62, 13.04], to: [-31.37, 1.46, 13.08] },
    coldHold: { from: [-33.6, 1.62, 13.04], to: [-37.29, 1.56, 13.16] },
    carryout: { from: [-34.9, 1.62, 17.12], to: [-30.2, 1.54, 17.04] },
    palletJack: { from: [-34.6, 1.62, 39.35], to: [-37.04, .74, 37.78] },
    staffEntry: { from: [-26.1, 1.62, 4.7], to: [-30, 2.12, 4.7] },
    pickup: { from: [-8, 1.64, 5.6], to: [-7.1, 1.68, 1] },
    hatchwood: { from: [-1.15, top + 1.52, 28.75], to: [0, top + 1.34, 31.55] },
    cart: { from: [0, top + .95, 33.75], to: [0, top + 1.3, 36.5] },
    midway: { from: [-4.4, 1.66, 8.3], to: [1.6, 5.3, 20] },
    gate: { from: [0, 1.65, 3.58], to: [0, 5.26, 20] },
    loop: { from: [-3.1, STEP + 1.65, 4.95], to: [0, 6, 20] },
    attic: { from: [4.1, top + 1.65, 5.58], to: [0, 7.1, 20] },
    toys: { from: [15.6, 1.65, 7], to: [18.25, 1.85, 18] },
  }
  for (const [key, { x, z, y = 0, yaw, pitch }] of Object.entries(places)) {
    views[key] = { from: [x, y + 1.62, z], to: [x - Math.sin(yaw), y + 1.62 + Math.tan(pitch), z - Math.cos(yaw)] }
  }
  // Back the still camera up to the edge of the Alpine Express plinth so
  // the lintel fits. The walk-in stop stays in the middle of the cart aisle.
  views.lanternLift = { from: [shaft.x, 1.62, 10.84], to: [shaft.x, 2.183, 8.54] }
  views.listening = listeningView
  views.solweft = solweftView
  views.canopy = canopyView
  views.mix = mixView
  views.patchbay = patchbayView
  views.salvage = salvageView
  for (const [key, item] of Object.entries(features)) if (item.view) views[key] = item.view
  views.solweftReturn = returnView
  const atCart = query.has('shot') && query.get('eye') === 'cart'
  for (const b of bays) {
    const sign = plan.extras.find(e => e.level === b.level && e.x === b.x && e.z === b.z && e.title === b.title)
    views['bay' + b.id] = bayShot(b, viewPoint(b), sign, FIELD_OF_VIEW, atCart)
    const key = 'front' + Number(b.id)
    if (views[key]) views[key] = frontShot(b, views[key], sign, FIELD_OF_VIEW, atCart)
    const rear = rearDisplays.find(([id]) => id === Number(b.id))?.[1]
    if (rear && views[rear]) views[rear] = rearShot(b, views[rear], sign, FIELD_OF_VIEW, atCart)
    for (const end of endcaps) if (end.dept === Number(b.id)) {
      const [endKey] = end.shot
      if (views[endKey]) views[endKey] = endShot(end, views[endKey], sign, FIELD_OF_VIEW, atCart)
    }
  }
  // Translate both points together to preserve each shot’s chosen pitch. The
  // cart comparison applies to named shots only. Explore keeps its C toggle.
  if (atCart) {
    views.minerals = mineralShot(views.minerals)
    for (const [key, view] of Object.entries(views)) {
      const { from, to, base } = view
      const floor = base ?? levelOf({ y: from[1] }) * STEP
      const drop = from[1] - floor - cartEye
      views[key] = { ...view, from: [from[0], from[1] - drop, from[2]], to: [to[0], to[1] - drop, to[2]] }
    }
    views.listening.to[1] = 1.12
    views.tasting.to[1] = cartEye + .20
  }
  if (views.jawbox) views.thirdVoice = { from: [jawbox.x, 8, jawbox.z + 2.15], to: [jawbox.x, 8.04, jawbox.z + .57] }
  return views
}
