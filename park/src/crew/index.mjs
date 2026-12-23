// Crew side, roof garden, Underway, freight dock and Drive Up: what the kit does not already draw. Owner: the crew seat.
import {buildDockRooftops, buildCrateStacks} from './dock/rooftops.mjs'
import {ctx} from '../core/scene-context.mjs'
import {buildStaffDoor, buildLiftHatchRoom, buildPartition} from './staff-doors.mjs'
import {buildWasteYard, buildDockOffice, buildYardSigns, buildBayLamps} from './dock/waste-yard.mjs'
import {buildGooPlantGallery} from './underway/goo-plant-gallery.mjs'
import {buildBoardLettering} from './board-lettering.mjs'
import {buildAllLandsPowerBoard} from './show-control/all-lands-power-board.mjs'
import {buildSortingHall, buildHallMap} from './dock/sorting-hall.mjs'
import {buildPackRoom} from './dock/pack-room.mjs'
import {buildRoofGarden, buildGardenWall, buildSpyglass, buildLayby} from './roof-garden.mjs'
import {buildLiftPictures, buildRootsBelow} from './underway/lift-pictures.mjs'
import {buildCostumeAlcoves, buildCostumeRails} from './costume-wardrobe.mjs'
import {buildGrinBackstage} from './grin-backstage.mjs'
import {buildPumpRoom, buildPumpPair} from './pump-room.mjs'
import {buildEastStreet, buildTideEnd, buildLagoonPortholes, buildLiftBacks} from './underway/east-street.mjs'
import {buildSpurEnd, buildPartsRack} from './underway/seed-spur.mjs'
import {buildCrossroadsPostcard, buildSignpost, buildStreetLight} from './underway/crossroads.mjs'
import {buildShiftWall, buildFloorWear, buildCabinetSides, buildDockOddments} from './floor-life.mjs'
import {buildPumpWhistle, buildDockHorn, buildMountainYawn, buildFlipClock, buildBayRings} from './hourly-acts.mjs'
import {buildGroundWallBacks, buildUpperWallBacks, buildOrderBoard, buildRoofSupperTerrace} from './wall-backs.mjs'
import {buildWorksStreet, buildRootCorner} from './underway/works-street.mjs'
import {buildSouthFront, buildKitchenBayWindow, buildBayNumberTops} from './south-front.mjs'
import {buildStockPickFaces} from './stock-control/pick-faces.mjs'
import {buildStockRackGoods} from './stock-control/rack-goods.mjs'
import {
  buildClockInPorch,
  buildPhotoWall,
  buildDriveUpDesk,
  buildReceivingCounterBacks,
  buildScreenBacks,
  buildShowerDressing,
  buildWashWall,
  buildNookBacks,
  buildMurals,
  buildPosters,
} from './shift-route-dressing.mjs'
import {buildLinenCloset, buildDaylightWells, buildLandNamesOverDoors, buildPassedByWalls, buildSupperTables} from './quiet-corners.mjs'
import {buildUnderwayLaundryLine} from './underway/laundry.mjs'
import {buildRepairWorkshop} from './underway/repair-workshop.mjs'
import {buildShowControlWall} from './show-control/wall.mjs'
import {buildPaintedSurfaces} from './painted-surfaces.mjs'
import {buildMendedPlaces} from '../props/mended-places.mjs'
const MAKE = {
  cueroom: buildShowControlWall,
  laundry: buildUnderwayLaundryLine,
  workshop: buildRepairWorkshop,
  suppertables: buildSupperTables,
  halls: buildPassedByWalls,
  linen: buildLinenCloset,
  wells: buildDaylightWells,
  overdoors: buildLandNamesOverDoors,
  porch: buildClockInPorch,
  murals: buildMurals,
  shows: buildPosters,
  photowall: buildPhotoWall,
  basedesk: buildDriveUpDesk,
  recvbacks: buildReceivingCounterBacks,
  screens: buildScreenBacks,
  showers: buildShowerDressing,
  washwall: buildWashWall,
  nookbacks: buildNookBacks,
  docktops: buildDockRooftops,
  stacks: buildCrateStacks,
  worksmarks: buildWorksStreet,
  rootcorner: buildRootCorner,
  bayrings: buildBayRings,
  backs0: buildGroundWallBacks,
  backs1: buildUpperWallBacks,
  orders: buildOrderBoard,
  supper: buildRoofSupperTerrace,
  front: buildSouthFront,
  kitchenbay: buildKitchenBayWindow,
  baytops: buildBayNumberTops,
  whistle: buildPumpWhistle,
  horn: buildDockHorn,
  wakes: buildMountainYawn,
  flip: buildFlipClock,
  stock: buildStockRackGoods,
  yardsigns: buildYardSigns,
  baylamps: buildBayLamps,
  hallmap: buildHallMap,
  signpost: buildSignpost,
  streetlight: buildStreetLight,
  corners: buildDockOddments,
  boardback: buildCrossroadsPostcard,
  cabsides: buildCabinetSides,
  pumppair: buildPumpPair,
  backstage: buildGrinBackstage,
  wear: buildFloorWear,
  pumproom: buildPumpRoom,
  eaststreet: buildEastStreet,
  tideend: buildTideEnd,
  ports: buildLagoonPortholes,
  liftbacks: buildLiftBacks,
  spurend: buildSpurEnd,
  partsrack: buildPartsRack,
  shiftwall: buildShiftWall,
  hall: buildSortingHall,
  packroom: buildPackRoom,
  garden: buildRoofGarden,
  gardenwall: buildGardenWall,
  layby: buildLayby,
  scope: buildSpyglass,
  lifts: buildLiftPictures,
  roots: buildRootsBelow,
  costumes: buildCostumeAlcoves,
  wardrobe: buildCostumeRails,
  power: buildAllLandsPowerBoard,
  plant: buildGooPlantGallery,
  door: buildStaffDoor,
  hatch: buildLiftHatchRoom,
  partition: buildPartition,
  waste: buildWasteYard,
  office: buildDockOffice,
}
import {buildGamesRoom, buildTeaKitchen, buildBreakCorners} from './break-rooms.mjs'
Object.assign(MAKE, {crewgames: buildGamesRoom, crewtea: buildTeaKitchen, breakcorners: buildBreakCorners})

export function buildCrewLevel() {
  const P = ctx.P
  for (const q of P.parts || []) if (MAKE[q.kind]) MAKE[q.kind]({...q, y: P.levels[q.level] + 0.05 + (q.y || 0)})
  buildPaintedSurfaces()
  buildMendedPlaces()
  buildStockPickFaces()
  buildBoardLettering(l => P.levels[l] + 0.08)
}
