// Back-of-house overhaul (crew campus, dock, freight basin, Underway, Tanglefin).
// Each seat owns one module. Shared anchors live here so seats agree on placement.
import {ctx} from './core/scene-context.mjs'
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
import artToys3 from './lands/game-night/ghoul-patrol-displays.mjs'
import artLagoon from './lands/tide-court/little-lagoon-table.mjs'
import artMidway from './lands/midway/clockwork-quintet.mjs'
import artVolcano from './lands/orchard-trail/ember-peak.mjs'
import artArt3 from './lands/ink-arcade/print-counter.mjs'
import artToys4 from './lands/switchyard/relay-works.mjs'
import artCandy from './lands/canopy-market/sugar-comets-endcap.mjs'
import artCave from './lands/diggings/understone-tunnel.mjs'
// Plan metres, x east, z north, y up. The freight basin sits north-west of the apron; the hover berth is over the apron.
export const ANCHOR={
 basin:[-150,80,36,32],          // [x,z,w,d] freight basin water surface, y -0.6
 basinQuay:[-114,80,2,4],        // quay link from the basin to the apron at x -112
 hover:[-91,23,70],              // Tanglefin hover-unload pose, hull centre (x,y,z)
 water:[-132,-0.6,96],           // Tanglefin water-landed pose, waterline centre (x,y,z)
 hull:[26,11,13]                 // Tanglefin hull length (x), height, width
}
export function boh(){
 for(const [name,make] of Object.entries({basin,dock,tanglefin,underway,crew,crewfit,artCrew,artParking,artGarden,artProducts,artBurger,artJewelry,artSnacks,artOutdoor,artCast,artGoo,artCurio,artSound,artWorkshop,artVehicles,artGarden2,artStaff2,artLandscape,artJewelry2,artLogos,artWater,artWands,artCloud,artSkyway,artClock,artStarpost,artToys3,artLagoon,artMidway,artVolcano,artArt3,artToys4,artCandy,artCave,bohlook})){ctx.src=name;make()}
}
