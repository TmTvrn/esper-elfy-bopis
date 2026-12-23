// Everything the park is built from, in building order. The key of a step is written on whatever it draws (ctx.src).
// Lifts, hung lamps and lighting choose by that key, so keys and order stay as they are.
import {worldSurfaces} from './style/fitted-fabrics.mjs'
import {scenicTrim} from './building/scenic-trim.mjs'
import {sniffle} from './lands/tide-court/sniffle-cabinet.mjs'
import {brightBypass} from './lands/grin/stair-front.mjs'
import {tideWay} from './crew/underway/tide-way-gallery.mjs'
import {shiftBriefing} from './crew/briefing-room-handover.mjs'
import {stockControl} from './crew/stock-control-dressing.mjs'
import {canopyDining} from './lands/canopy-market/canopy-dining.mjs'
import {arrivalDock} from './outdoors/ferry-landing.mjs'
import {seedCourt} from './lands/tide-court/seed-court.mjs'
import {crewFeast} from './crew/free-kitchen-dining.mjs'
import {horizon} from './outdoors/horizon.mjs'
import {treeStation} from './lands/orchard-trail/orchard-station.mjs'
import {arrival} from './outdoors/front-walk.mjs'
import {skyCoach} from './outdoors/front-express.mjs'
import {fit} from './building/fittings.mjs'
import {nightRig} from './render/night-lights.mjs'
import tanglefin from './outdoors/tanglefin.mjs'
import dock from './crew/dock/freight-dock.mjs'
import basin from './outdoors/freight-basin.mjs'
import underway from './crew/underway/streets.mjs'
import crew from './crew/campus-rooms.mjs'
import crewfit from './crew/working-rooms.mjs'
import bohlook from './crew/signs-and-night.mjs'
import artCrew from './crew/dock/forklifts-and-scrubbers.mjs'
import artParking from './outdoors/guest-lot-cars.mjs'
import artGarden from './lands/orchard-trail/stillgrove-atrium.mjs'
import artProducts from './lands/canopy-market/pantry-row.mjs'
import artBurger from './lands/canopy-market/sky-canteen.mjs'
import artJewelry from './lands/cloud-garden/atelier-pin-spinner.mjs'
import artSnacks from './lands/canopy-market/pantry-snacks.mjs'
import artOutdoor from './lands/orchard-trail/trail-camp.mjs'
import artCast from './lands/grin/theatre-cast.mjs'
import artGoo from './lands/pipe-row/goo-sluice.mjs'
import artCurio from './lands/cloud-garden/opal-atelier-curios.mjs'
import artSound from './lands/collectors-quarter/listening-room.mjs'
import artWorkshop from './lands/diggings/bolt-crew-workshop.mjs'
import artVehicles from './lands/switchyard/vehicle-displays.mjs'
import artGarden2 from './lands/orchard-trail/lamp-studio-and-bonsai.mjs'
import artStaff2 from './crew/dock/access-panels-and-floor-care.mjs'
import artLandscape from './lands/orchard-trail/drifting-terrace.mjs'
import artJewelry2 from './lands/cloud-garden/atelier-jewelry-counter.mjs'
import artLogos from './merchandise/brand-logos.mjs'
import artWater from './lands/tide-court/water-play-corner.mjs'
import artWands from './lands/cloud-garden/atelier-wands-and-curios.mjs'
import artCloud from './lands/cloud-garden/cloud-room.mjs'
import artSkyway from './lands/switchyard/skyway-racer-loop.mjs'
import artClock from './lands/clockwork-garden/clock-garden.mjs'
import artStarpost from './lands/star-post/capsule-wall.mjs'
import buildSmallToyDisplays from './lands/small-toy-displays.mjs'
import artLagoon from './lands/tide-court/little-lagoon-table.mjs'
import artMidway from './lands/midway/clockwork-quintet.mjs'
import artVolcano from './lands/orchard-trail/ember-peak.mjs'
import artArt3 from './lands/ink-arcade/print-counter.mjs'
import buildLargeToyDisplays from './lands/large-toy-displays.mjs'
import artCandy from './lands/canopy-market/sugar-comets-endcap.mjs'
import artCave from './lands/diggings/understone-tunnel.mjs'
import {backstage} from './lands/grin/stage-crossover.mjs'
import {theatre} from './lands/grin/theatre.mjs'
import {sluice} from './lands/pipe-row/sluice-hall.mjs'
import {streets} from './building/streets.mjs'
import {gallery} from './lands/collectors-quarter/hall-of-friends.mjs'
import './outdoors/landscape-kit.mjs'   // these two only add shapes that the plan places by name
import './outdoors/geode-gate.mjs'
import {landFront} from './lands/station-south.mjs'
import {landNorth} from './lands/station-north.mjs'
import {landLoop} from './lands/loop.mjs'
import {washrooms} from './building/washroom-walls.mjs'
import {landAttic} from './lands/attic.mjs'
import {landCrew} from './crew/index.mjs'
import {landOut} from './outdoors/index.mjs'
import {paintSky} from './render/sky.mjs'
import {hub} from './building/spring.mjs'
import {site} from './building/site.mjs'
import {structure} from './building/structure.mjs'
import {ctx,V} from './core/scene-context.mjs'

// The two halls are drawn from their own corner and seen in a mirror.
const hall=(key,pos,make)=>()=>{const g=ctx.group(key);g.position.copy(V(...pos));g.scale.z=-1;make(g)}

// say: what the loading bar shows. present: drawn straight in the present plan, not carried there from the modelled one.
// keyless: these draw without a key.
export const PHASES=[
 {say:'Raising the mountain and the station',steps:{site,structure,spring:hub,arrival,skyCoach,treeStation}},
 {keyless:true,steps:{sky:()=>paintSky(horizon())}},
 {say:'Building the theatre',keyless:true,steps:{audienceG:hall('audienceG',[-30,1.5,60],theatre),sluice0:hall('sluice0',[-34,0,18],sluice)}},
 {say:'Furnishing the rooms',steps:{
   fit,basin,dock,tanglefin,underway,crew,crewfit,artCrew,artParking,artGarden,artProducts,artBurger,artJewelry,artSnacks,artOutdoor,artCast,artGoo,
   artCurio,artSound,artWorkshop,artVehicles,artGarden2,artStaff2,artLandscape,artJewelry2,artLogos,artWater,artWands,artCloud,artSkyway,artClock,
   artStarpost,artToys3:buildSmallToyDisplays,artLagoon,artMidway,artVolcano,artArt3,artToys4:buildLargeToyDisplays,artCandy,artCave,bohlook,
   backstage,sniffle,crewFeast,shiftBriefing,stockControl,canopyDining,arrivalDock,seedCourt,brightBypass,tideWay,scenicTrim,worldSurfaces,nightRig,
 }},
 {say:'Laying out the lands and streets',present:true,steps:{landFront,landNorth,landLoop,landAttic,landCrew,landOut,washrooms}},
 {steps:{streets:()=>streets({gallery})}},   // last: the streets close the kit's instancing
]
export {ANCHOR} from './core/anchors.mjs' // forward
