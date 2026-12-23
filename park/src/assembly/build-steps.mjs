// Everything the park is built from, in building order. The key of a step is written on whatever it draws (ctx.src).
// Lifts, hung lamps and lighting choose by that key, so keys and order stay as they are.
import {buildFittedFabrics} from '../style/fitted-fabrics.mjs'
import {buildScenicTrim} from '../building/scenic-trim.mjs'
import {buildSniffleCabinet} from '../lands/tide-court/sniffle-cabinet.mjs'
import {buildGrinStairFront} from '../lands/grin/stair-front.mjs'
import {buildTideWayGallery} from '../crew/underway/tide-way/index.mjs'
import {buildBriefingRoomHandover} from '../crew/briefing-room-handover.mjs'
import {buildStockControlDressing} from '../crew/stock-control/dressing.mjs'
import {buildCanopyDining} from '../lands/canopy-market/canopy-dining.mjs'
import {buildFerryLanding} from '../outdoors/ferry-landing.mjs'
import {buildSeedCourt} from '../lands/tide-court/seed-court.mjs'
import {buildFreeKitchenDining} from '../crew/kitchen/index.mjs'
import {buildHorizon} from '../outdoors/horizon.mjs'
import {buildOrchardStation} from '../lands/orchard-trail/station/index.mjs'
import {buildFrontWalk} from '../outdoors/front-walk/index.mjs'
import {buildFrontExpress} from '../outdoors/front-express.mjs'
import {buildFittings} from '../building/fittings.mjs'
import {buildNightLights} from '../render/night-lights.mjs'
import {buildTanglefin} from '../outdoors/tanglefin/index.mjs'
import {buildFreightDock} from '../crew/dock/freight-dock.mjs'
import {buildFreightBasin} from '../outdoors/freight-basin/index.mjs'
import {buildUnderwayStreets} from '../crew/underway/streets.mjs'
import {buildCampusRooms} from '../crew/campus-rooms.mjs'
import {buildWorkingRooms} from '../crew/working-rooms.mjs'
import {buildCrewSignsAndNight} from '../crew/signs-and-night.mjs'
import {buildForkliftsAndScrubbers} from '../crew/dock/forklifts-and-scrubbers.mjs'
import {buildGuestLot} from '../outdoors/guest-lot/index.mjs'
import {buildGardenDisplays} from './garden-displays.mjs'
import {buildPantryRow} from '../lands/canopy-market/pantry-row.mjs'
import {buildSkyCanteen} from '../lands/canopy-market/sky-canteen.mjs'
import {buildPinSpinner} from '../lands/cloud-garden/atelier/pin-spinner.mjs'
import {buildPantrySnacks} from '../lands/canopy-market/pantry-snacks.mjs'
import {buildTrailCamp} from '../lands/orchard-trail/trail-camp.mjs'
import {buildTheatreCast} from '../lands/grin/theatre-cast.mjs'
import {buildGooSluice} from '../lands/pipe-row/goo-sluice.mjs'
import {buildCurioDisplays} from './curio-displays.mjs'
import {buildSoundDisplays} from './sound-displays.mjs'
import {buildBoltCrewWorkshop} from '../lands/diggings/bolt-crew-workshop.mjs'
import {buildVehicleDisplays} from '../lands/switchyard/vehicle-displays.mjs'
import {buildLampStudioAndBonsai} from '../lands/orchard-trail/lamp-studio-and-bonsai.mjs'
import {buildAccessPanelsAndFloorCare} from '../crew/dock/floor-care/index.mjs'
import {buildDriftingTerrace} from '../lands/orchard-trail/terrace/index.mjs'
import {buildJewelryCounter} from '../lands/cloud-garden/atelier/jewelry-counter.mjs'
import {buildBrandLogos} from '../merchandise/brand-logos.mjs'
import {buildWaterPlayCorner} from '../lands/tide-court/water-play-corner.mjs'
import {buildWandsAndCurios} from '../lands/cloud-garden/atelier/wands-and-curios.mjs'
import {buildCloudRoom} from '../lands/cloud-garden/cloud-room/index.mjs'
import {buildSkywayRacerLoop} from '../lands/switchyard/skyway/index.mjs'
import {buildClockGarden} from '../lands/clockwork-garden/clock-garden.mjs'
import {buildCapsuleWall} from '../lands/star-post/capsule-wall.mjs'
import {buildSmallToyDisplays} from './small-toy-displays.mjs'
import {buildLittleLagoon} from '../lands/tide-court/little-lagoon-table.mjs'
import {buildClockworkQuintet} from '../lands/midway/clockwork-quintet.mjs'
import {buildEmberPeak} from '../lands/orchard-trail/ember-peak/index.mjs'
import {buildInkDisplays} from './ink-displays.mjs'
import {buildLargeToyDisplays} from './large-toy-displays.mjs'
import {buildSugarComets} from '../lands/canopy-market/sugar-comets-endcap.mjs'
import {buildUnderstoneTunnel} from '../lands/diggings/understone-tunnel.mjs'
import {buildStageCrossover} from '../lands/grin/stage-crossover.mjs'
import {buildTheatre} from '../lands/grin/theatre.mjs'
import {buildSluiceHall} from '../lands/pipe-row/sluice-hall.mjs'
import {buildStreets} from '../building/streets.mjs'
import {buildHallOfFriends} from '../lands/collectors-quarter/hall-of-friends.mjs'
import '../outdoors/landscape/kit.mjs' // these two only add shapes that the plan places by name
import '../outdoors/geode-gate.mjs'
import {buildStationSouth} from './station-south.mjs'
import {buildStationNorth} from './station-north.mjs'
import {buildLoopLevel} from './loop.mjs'
import {buildWashroomWalls} from '../building/washroom-walls.mjs'
import {buildAttic} from './attic.mjs'
import {buildCrewLevel} from '../crew/index.mjs'
import {buildOutdoors} from '../outdoors/index.mjs'
import {paintSky} from '../render/sky.mjs'
import {buildSpring} from '../building/spring.mjs'
import {buildSite} from '../building/site.mjs'
import {buildStructure} from '../building/structure.mjs'
import {ctx, V} from '../core/scene-context.mjs'

// The two halls are drawn from their own corner and seen in a mirror.
const hall = (key, pos, make) => () => {
  const g = ctx.group(key)
  g.position.copy(V(...pos))
  g.scale.z = -1
  make(g)
}

// say: what the loading bar shows. present: drawn straight in the present plan, not carried there from the modelled one.
// keyless: these draw without a key.
export const PHASES = [
  {
    say: 'Raising the mountain and the station',
    steps: {
      site: buildSite,
      structure: buildStructure,
      spring: buildSpring,
      arrival: buildFrontWalk,
      skyCoach: buildFrontExpress,
      treeStation: buildOrchardStation,
    },
  },
  {keyless: true, steps: {sky: () => paintSky(buildHorizon())}},
  {
    say: 'Building the theatre',
    keyless: true,
    steps: {audienceG: hall('audienceG', [-30, 1.5, 60], buildTheatre), sluice0: hall('sluice0', [-34, 0, 18], buildSluiceHall)},
  },
  {
    say: 'Furnishing the rooms',
    steps: {
      fit: buildFittings,
      basin: buildFreightBasin,
      dock: buildFreightDock,
      tanglefin: buildTanglefin,
      underway: buildUnderwayStreets,
      crew: buildCampusRooms,
      crewfit: buildWorkingRooms,
      artCrew: buildForkliftsAndScrubbers,
      artParking: buildGuestLot,
      artGarden: buildGardenDisplays,
      artProducts: buildPantryRow,
      artBurger: buildSkyCanteen,
      artJewelry: buildPinSpinner,
      artSnacks: buildPantrySnacks,
      artOutdoor: buildTrailCamp,
      artCast: buildTheatreCast,
      artGoo: buildGooSluice,
      artCurio: buildCurioDisplays,
      artSound: buildSoundDisplays,
      artWorkshop: buildBoltCrewWorkshop,
      artVehicles: buildVehicleDisplays,
      artGarden2: buildLampStudioAndBonsai,
      artStaff2: buildAccessPanelsAndFloorCare,
      artLandscape: buildDriftingTerrace,
      artJewelry2: buildJewelryCounter,
      artLogos: buildBrandLogos,
      artWater: buildWaterPlayCorner,
      artWands: buildWandsAndCurios,
      artCloud: buildCloudRoom,
      artSkyway: buildSkywayRacerLoop,
      artClock: buildClockGarden,
      artStarpost: buildCapsuleWall,
      artToys3: buildSmallToyDisplays,
      artLagoon: buildLittleLagoon,
      artMidway: buildClockworkQuintet,
      artVolcano: buildEmberPeak,
      artArt3: buildInkDisplays,
      artToys4: buildLargeToyDisplays,
      artCandy: buildSugarComets,
      artCave: buildUnderstoneTunnel,
      bohlook: buildCrewSignsAndNight,
      backstage: buildStageCrossover,
      sniffle: buildSniffleCabinet,
      crewFeast: buildFreeKitchenDining,
      shiftBriefing: buildBriefingRoomHandover,
      stockControl: buildStockControlDressing,
      canopyDining: buildCanopyDining,
      arrivalDock: buildFerryLanding,
      seedCourt: buildSeedCourt,
      brightBypass: buildGrinStairFront,
      tideWay: buildTideWayGallery,
      scenicTrim: buildScenicTrim,
      worldSurfaces: buildFittedFabrics,
      nightRig: buildNightLights,
    },
  },
  {
    say: 'Laying out the lands and streets',
    present: true,
    steps: {
      landFront: buildStationSouth,
      landNorth: buildStationNorth,
      landLoop: buildLoopLevel,
      landAttic: buildAttic,
      landCrew: buildCrewLevel,
      landOut: buildOutdoors,
      washrooms: buildWashroomWalls,
    },
  },
  {steps: {streets: () => buildStreets({gallery: buildHallOfFriends})}}, // last: the streets close the kit's instancing
]
