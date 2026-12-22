// Back-of-house overhaul (crew campus, dock, freight basin, Underway, Tanglefin).
// Each seat owns one module. Shared anchors live here so seats agree on placement.
import {ctx} from './model.mjs'
import tanglefin from './tanglefin.mjs'
import dock from './dock.mjs'
import basin from './basin.mjs'
import underway from './underway.mjs'
import crew from './crew.mjs'
import crewfit from './crewfit.mjs'
import bohlook from './bohlook.mjs'
import artCrew from './art-crew.mjs'
import artParking from './art-parking.mjs'
import artGarden from './art-garden.mjs'
import artProducts from './art-products.mjs'
import artBurger from './art-burger.mjs'
import artJewelry from './art-jewelry.mjs'
import artSnacks from './art-snacks.mjs'
import artOutdoor from './art-outdoor.mjs'
import artCast from './art-cast.mjs'
import artGoo from './art-goo.mjs'
import artCurio from './art-curio.mjs'
import artSound from './art-sound.mjs'
import artWorkshop from './art-workshop.mjs'
import artVehicles from './art-vehicles.mjs'
import artGarden2 from './art-garden2.mjs'
import artStaff2 from './art-staff2.mjs'
import artLandscape from './art-landscape.mjs'
import artJewelry2 from './art-jewelry2.mjs'
import artLogos from './art-logos.mjs'
import artWater from './art-water.mjs'
import artWands from './art-wands.mjs'
import artCloud from './art-cloud.mjs'
import artSkyway from './art-skyway.mjs'
import artClock from './art-clock.mjs'
import artStarpost from './art-starpost.mjs'
import artToys3 from './art-toys3.mjs'
import artLagoon from './art-lagoon.mjs'
import artMidway from './art-midway.mjs'
import artVolcano from './art-volcano.mjs'
import artArt3 from './art-art3.mjs'
import artToys4 from './art-toys4.mjs'
import artCandy from './art-candy.mjs'
import artCave from './art-cave.mjs'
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
