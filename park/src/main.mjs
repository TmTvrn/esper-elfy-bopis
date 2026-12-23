import {worldSurfaces,surfaceLighting} from './style/fitted-fabrics.mjs'
import {scenicTrim,trimLighting} from './building/scenic-trim.mjs'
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
import {quick} from './render/culling.mjs'
import {fastPicture} from './render/fast-picture.mjs'
import {lean,lostPicture} from './render/memory.mjs'   // keeps page memory down: without it the textures are held twice
import {fit,seats} from './building/fittings.mjs'
import {signs} from './style/court-signs.mjs'
import {nightRig} from './render/night-lights.mjs'
import {boh} from './build-steps.mjs'
import {backstage} from './lands/grin/stage-crossover.mjs'
import {castReady} from './people/sculpted-cast.mjs'
import {setRegions,moveObjects,movePoint} from './core/relocation.mjs'
import {startMoves} from './motion/index.mjs'
import {theatre,sluice} from './lands/grin/theatre.mjs'
import {workShift} from './shift/index.mjs'
import {touch,PRIZE_NAMES} from './guest/touch.mjs'
import {FIGURES} from '../assets/figures.bin.mjs'
import {lettering} from './style/lettering.mjs'
import {streets} from './building/streets.mjs'
import {landFront} from './lands/station-south.mjs'
import {landNorth} from './lands/station-north.mjs'
import {landLoop} from './lands/loop.mjs'
import {washrooms} from './building/washroom-walls.mjs'
import {landAttic} from './lands/attic.mjs'
import {landCrew} from './crew/index.mjs'
import {landOut} from './outdoors/index.mjs'
import {run as advance} from './core/clock.mjs'
import {wireLight,fillField,sunShadow,mood} from './render/light.mjs'
import {makeLens} from './render/lens.mjs'
import {tuner} from './render/auto-quality.mjs'
import {finishWater} from './render/water.mjs'
import {finale,finaleOn} from './motion/closing-fireworks.mjs'
import {turn,turnOn} from './motion/turn-of-the-tide.mjs'
import {march,marchOn} from './motion/lantern-march.mjs'
import {worn} from './render/worn-floor.mjs'
import {HOURS,isNight,dayAt,setSky,paintSky,skyTime} from './render/sky.mjs'
import {buildPower,setPower,tickPower,powerAt,regionAt,powerKeys,power} from './render/power.mjs'
import {night as streetNight} from './style/floors-and-ceilings.mjs'
import {setup as soundSetup,wire as soundButton,sound,source} from './sound/index.mjs'
import {headcount} from './people/walking-crowds.mjs'
import {page} from './guest/page.mjs'
import {film} from './guest/film-tour.mjs'
import {LAKE,WALK} from './outdoors/shore.mjs'
import {icon,emblem} from './style/signage.mjs'
import {PIER,LOOKOUT} from './outdoors/lake.mjs'
import {prune} from './render/near-spot.mjs'
import * as T from 'three'
import {V,kit,structure,spring,site,ctx,cos,sin} from './core/scene-context.mjs'
import {onRedraw} from './core/redraw.mjs'
onRedraw(()=>globalThis.study?.draw?.())
;(async()=>{ // one function, so the loading bar can paint between the steps; keep new lines inside it
const step=n=>window.parkStep?.(n)
await lettering // the park's own letters, before any sign is drawn
const D=ctx.D, $=id=>document.getElementById(id)
const canvas=$('view'), renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
const world=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.045,750)
const sun=new T.DirectionalLight(), sky=new T.HemisphereLight()
world.add(sun,sky)
kit(world)
// Regions: where each finished room and cluster was modelled, and where the plan puts it now.
setRegions(ctx.P.moves)
const build=steps=>{for(const [name,step] of Object.entries(steps)){ctx.src=name;const t=performance.now();step();(ctx.times??={})[name]=Math.round(performance.now()-t)}ctx.src=''}
await step('Raising the mountain and the station')
build({site,structure,spring,arrival,skyCoach,treeStation})
paintSky(horizon())
await step('Building the theatre')
for(const [key,pos,make] of [['audienceG',[-30,1.5,60],theatre],['sluice0',[-34,0,18],sluice]]){
 const hall=ctx.group(key)
 hall.position.copy(V(...pos));hall.scale.z=-1;make(hall)
}
await step('Furnishing the rooms')
build({fit,boh,backstage,sniffle,crewFeast,shiftBriefing,stockControl,canopyDining,arrivalDock,
 ...(ctx.P.streets?{}:{signs}),seedCourt,brightBypass,tideWay,scenicTrim,worldSurfaces,nightRig})
// New work drawn straight in the present plan. The streets come last: they close the kit's instancing.
await step('Laying out the lands and streets')
if(ctx.P.streets){ctx.plan=true;build({landFront,landNorth,landLoop,landAttic,landCrew,landOut,washrooms});ctx.plan=false;build({streets})}
await step('Setting everything in place')
ctx.finish()
await step('Filling the lake')
finishWater()
await step('Wiring the lights')
const views={
 'artChimeKeeper':["Crystal Choir · Chime Keeper","2",[-28.34,13.73,45.12],[-30.89,14.63,46.1],77,"Eight little notes and their bell keeper line the table under the cut crystal crown."],
 'bohLaundry':["Crew · laundry","B",[-67.95,-2.78,31.3],[-66.5,-2.95,39],72,"Dirty comes in on the left, clean goes out on the right, eight drums in between."],
 'bohWorkshop':["Crew · workshop","B",[-52.9,-2.78,30.3],[-53.7,-2.72,37],72,"A Skyway cabin on the lift, tools on the wall, and a shelf of things that go home today."],
 'artSkyInside':["Night Circuit · inside the carriage","1",[2.63,7.52,89.64],[-1.26,7.48,90.82],71,"A passenger’s view down the aisle at the upper stop."],
 'artCove':["Hushed Cove","1",[-26.79,7.55,26.4],[-28.22,7.68,30.1],72,"A quiet break between the upper galleries, facing the calm suite."],
 'artSwing':["Spring · from the helix","1",[9.9,7.53,24.28],[0.75,9.25,29.39],68,"Look back from the helix to the boat in the lantern canopy."],
 'artCollect':["Guest care · lockers","0",[11.06,1.55,3.75],[12.53,1.46,0.36],67,"The small lockers and drop-off point just beyond the help counter."],
 'bohUniform':["Crew · wardrobe","1",[-50.61,7.62,38.34],[-50.87,7.48,44.3],64,"From the changing screens into costume storage and repair."],
 'artGuestCare':["Guest care · pickup","0",[8.1,1.56,2.69],[10.68,1.65,5.29],68,"Approach the pickup desk from the lockers."],
 'bohPickPack':["Crew · packing benches","0",[-57.51,1.56,10.86],[-61,1.91,15.11],66,"Walk from the pick cart park towards the packing line and verification desk."],
 'artGameDemo':["Game Night · demo table","0",[0.12,1.61,74.77],[2.54,1.5,71.82],67,"Try the tabletop games opposite Relay Works."],
 'bohBreakWindow':["Underway · break corner, lagoon window","B",[3.1,-2.88,18.4],[2.95,-3.0,23],72,"A round window under the Agate Lagoon, for ten quiet minutes."],
 'bohBreakCards':["Underway · break corner, postcards","B",[-10.4,-2.88,57.4],[-11.2,-3.0,62],72,"Cards the crew sent home from their holidays, over the softest sofa in the park."],
 'bohBreakGames':["Underway · break corner, your move","B",[27.6,-2.88,57.5],[26.4,-3.1,62],72,"A table for four, a shelf of games, and somebody else's turn."],
 'bohTableTennis':["Crew · game room","1",[-57.3,7.7,43.4],[-65,7.35,46.6],72,"League night: two rally tables, the glide table and the breath organ on its small stage."],
 'artRail':["01 Rail · platform","0",[65.5,1.62,8.2],[67.46,2.25,14.1],66,"At the first stop, beside the Coral entrance."],
 'artFigure':["Figure Nook","0",[-5.24,1.42,52.61],[-4.14,1.37,54.76],59,"A small collection opposite the casting counter."],
 'artFirstAid':["Guest care · first aid","0",[16.35,1.55,7.1],[15.45,1.2,2.9],74,"A low bed under a slow mobile, and a painted friend with the same patch."],
 'artWet':["Underway · lagoon plant","B",[-35,-2.88,20.5],[-30.36,-2.73,24.99],73,"A maintenance point along the wet services route."],
 'artStarPost':["Star Post · numbered checkouts","0",[-29.6,1.61,10.18],[-25.2,1.71,4.5],67,"The first checkouts seen from the quick shopping route."],
 'artDriveUp':["Drive up · bay three","0",[-82.2,1.62,13.4],[-74.75,1.55,10],62,"Press the button, open the gate, and the order comes to the car."],
 'artCycles':["Cycles · number fourteen","0",[15.97,1.49,72.05],[19.2,1.5,75.68],69,"The two-wheel demonstration turn, with Skiff Works beyond."],
 'artTumble':["Tumble Yard · soft play","0",[29.38,1.66,24.3],[33.99,2.02,28.65],71,"A low tunnel at the edge of the play floor."],
 'artPaper':["Paper houses · folding street","2",[0.77,13.65,6.05],[5.62,13.45,3.2],67,"Look down the long side of the Attic paper toy aisle."],
 'bohShow':["Crew · show control","1",[-56.13,7.66,31.25],[-55.76,7.68,35.05],72,"The cue wall and mixing desk beside the costume room."],
 'artCalm':["Quiet garden · west end","2",[-20.01,13.5,9.42],[-25,13.88,6.6],67,"The respite room at the end of the Attic."],
 'artReed':["Reed baths · basin rail","0",[-23.52,1.4,44.98],[-23.5,1.62,47.4],65,"The mirrors and washstands next to Agate Lagoon."],
 'Devoura':['Devoura’s Theatre','G',[-29,3,65],[-30,4.95,76],50,'Thirty-two seats. A row of tiny jaws. One very peculiar dress.'],
 'Sluice':['Goo Sluice','0',[-34,1.45,19],[-34,3.38,28],66,'The pipe has sprung a leak. Follow the amber grating under the hand.'],
 'Spring':['Tidekeeper','0',[0,1.62,13.65],[0,7.65,28],62,'Six boats turn beneath a village of seed lanterns.'],
 'artChoirCrown':['Crystal Choir · geode crown','2',[-30.54,13.67,39.72],[-31,16.3,44.95],65,'The suspended notes follow the cut of the violet stone.'],
 'artPondBoat':['Pond · petal boat','0',[31,1.31,11.13],[33.1,2,7.23],81,'Follow the pearl trail from the low basin to the boat.'],
 'artCanteenMenu':['Sky Canteen · order rail','1',[-13.48,7.32,5.26],[-18.72,8.09,6.63],69,'Look for the winking cook and the hanging burger.'],
 'artSkywayLaunch':['Skyway · launch gates','0',[30.4,1.22,41.51],[28.7,2.1,47.9],72,'Choose the low or high lane under the circuit.'],
 'Ridge':['The shoulder','all',[92,63,-109],[1,6,29],55,'Follow the rail from the arrival arch to the orchard.'],
 'bayLookout':['Lake lookout','all',[9.5,2.1,-93.6],[9.4,5,-60],58,'A golden frame with the whole store inside it.'],
 'bayWhole':['The whole bay','all',[130,100,-170],[-10,0,10],50,'The store, the mountain, the lake and its rides.'],
 'bayGolden':['Golden hour over the lake','all',[4,27,-128],[44,5,-18],62,'Evening light on the water and the front of the park.'],
 'bayBeach':['The beach','all',[39.5,2.2,-24.5],[52,.8,-34],72,'Loungers, parasols and a store built of sand.'],
 'bayPier':['Sky Ferry pier','all',[55.2,2.4,-34],[63,7,-62],64,'Out along the boards to the lantern balloon.'],
 'bayTunnels':['Tunnel mouths','all',[-110,4,-25],[-150,4,-22],70,'Where the roads run into the hill.'],
 'bayFerry':['Ferry landing from the front','all',[2,1.7,-34.5],[63,5,-62],50,'The lantern balloon at the end of its pier.'],
 'bayMurmur':['The one under the lake','all',[1,1.7,-34.5],[-2,2.6,-57],62,'It comes up every two and a half minutes to look round the shore.'],
 'Arrival':['Under the viaduct','0',[2,1.7,-36],[0,6,0],60,'A rock seam leads from the dock into the mountain.'],
 'TREE':['Orchard station','2',[-12.3,13.44,52.8],[0,14.44,59.65],66,'The train crosses above the old working roof.'],
 'Canyon':['Skiff overlook','1',[13.2,7.65,77.2],[28,1.5,64],66,'Look down onto the skiff floor.'],
 'roomFossil':['Fossil Dig','0',[-9,1.68,58.2],[-11,3.22,64],71,'See the neck under the Loop soffit.'],
 'roomFruit':['High Orchard','2',[28.65,13.68,35.7],[29.5,17.46,42.4],78,'Four boughs reach for the skylight.'],
 'roomBypass':['Family route','0',[-29.2,1.62,52.64],[-30,3.52,60.8],67,'Open Grin to check the view from the family route.'],
 'roomVault':['Figure Vault','1',[9,7.65,48.35],[10,9.1,54],73,'Seven lunettes mark the collector editions.'],
 'roomGrin':['Behind the curtain','G',[-38,3.13,80.1],[-30,3.4,79.2],67,'West crossover behind the stage.'],
 'roomGoo':['Return to the pipe','0',[-33,1.68,36],[-34,3.25,24],73,'Reverse view along the dry grating.'],
 'roomMarket':['Star Post','0',[-24,1.7,9.5],[-8,1.8,6],66,'Ten lanes with independent returns, a capsule-toy wall and the Comet crank machine at the end.'],
 'roomKits':['Relay Works','0',[-9,1.7,70.5],[-12,2.7,75.3],69,'The suspended builder marks the model shop beside Game Night.'],
 'roomCrystal':['Crystal Choir','2',[-30.5,13.7,37.2],[-30.2,15.5,46],70,'The ceiling is the inside of a geode.'],
 'roomBath':['Pond','0',[31.2,1.7,11.2],[32.8,2.5,6.5],72,'Four porthole mirrors over the basins, and the pearl-ringed boat on the ceiling above.'],
 'roomDining':['Canopy dining','1',[-12.8,7.65,3.75],[-5,6.97,3.1],68,'18 tables · 72 chairs. Walk up to an empty chair and choose Sit.'],
 'roomDock':['Arrival dock','0',[18,2.1,-44],[30,1.2,-34],68,'The outside landing south of Station. Freight arrives separately on the west side.'],
 'roomCage':['Freight dock','0',[-45.5,2.1,72],[-53,1.6,70],78,'The cage opens off receiving in the northwest corner of Station.'],
 'roomStock':['Crew · Stock control','0',[-58.6,1.65,40.5],[-48,1.2,45],72,'West service spine · totes, quality checks and the passing bay.'],
 'roomCrew':['Crew · Sleep garden','1',[-59.4,7.7,13],[-59.4,7.35,4.85],78,'Three rest pods on the west Loop. Choose Crew kitchen or Crew changing in the menu.'],
 'roomKitchen':['Crew kitchen','1',[-41.2,7.65,3],[-48,7,3.7],69,'32 chairs beside the staff kitchen. Choose Sit to take a seat.'],
 'roomLock':['Crew changing','1',[-51,7.65,25],[-62,7.2,25],70,'Changing rooms and showers on the crew side of the Loop.'],
 'roomUnder':['Underway','B',[-26,-2.85,21],[0,-2.85,20],72,'Tide Way east: the pipe gallery, water point and bollard lane under the spring.'],
 'roomSpindle':['Spindle court','0',[-20,1.62,4],[-12.4,2.5,12.3],62,'The finger post names the court and points to the next landmarks.'],
 'roomSeed':['Seed court, looking back','0',[8,1.62,51],[4.2,2.4,46.2],62,'Reverse direction: the same post read from the north.'],
 'Clock':['Between the decks','1',[0,7.65,13.3],[0,8.8,28],64,'The spiral passes the sixth boat at floor level.'],
 // Back of house (boh overhaul). Framed on the room coordinates and boh.mjs ANCHOR, not on props, so the shots survive other seats' edits.
 'bohTanglefinHover':['Tanglefin · hover unload','all',[-52,15,104],[-91,17,68],51,'The freight carrier hangs over the apron and sets pallets down with its front tentacles.'],
 'bohTanglefinWater':['Tanglefin · basin landing','all',[-110.8,2.3,81.5],[-131,4.2,95.5],66,'The same carrier settled on the freight basin. Amber portholes and buoy lanterns are the night landmarks.'],
 'bohApron':['Apron · unloading','all',[-97,7.2,45.5],[-92,3,70],70,'The pallet pad, the dock face and the carrier overhead, seen from the crew yard.'],
 'bohBasin':['Freight basin','all',[-148,4.6,71.6],[-129,1,97],66,'Buoy lights mark the channel from the quay to the berth.'],
 'bohUnderway':['Underway · Tide Way','B',[-33,-2.9,10.5],[30,-3.2,10.5],64,'Look down the south corridor: sector color first, sign second.'],
 'bohUnderwayJunction':['Underway · Spine and the plaza','B',[-44.5,-2.85,22.5],[-34,-3.2,34],72,'Spine Street opens east into the utilidor plaza. Read the color before the sign.'],
 'bohCrewLounge':['Crew · lounge','1',[-64.6,9.1,16.6],[-57,6.9,3.4],70,'Sleep pods and a planted quiet lounge, kept away from the games and the kitchen.'],
 'bohCrewKitchen':['Crew · kitchen','1',[-41.2,7.4,2.4],[-49,6.8,6.5],72,'The free kitchen from its south-east corner.'],
 'bohLocker':['Crew · lockers','1',[-57.5,7.7,30.3],[-57.5,7.2,21],66,'Down an aisle of the changing hall: locker rows, benches, showers at the far end.'],
 'bohBriefing':['Crew · team briefing','0',[-58,1.65,45.2],[-63.5,2.3,53.5],74,'Where the shift huddles before the floor: the room between clock-in and the stairs.'],
 'bohClockIn':['Crew · clock in','0',[-76,1.75,30.6],[-66,2.6,36],74,'The crew entrance: the first place a shift starts.'],
 // Art Room review (issue #45): one camera per new display area, in walking order. Framed on room coordinates, with the lines of sight checked by screenshot.
 // Seats still running (atelier, sound2, foodpolish, goo2, polish2) may move things, so re-aim the views named in applied/tour.md after they merge.
 'artPantryCoolers':["Pantry Row · chilled drinks",'1',[-19.4,7.65,14.6],[-23.2,7.2,12.7],66,"The back row of the new food court: bottled drinks, Petalwhip and the four-drink Prismmilk carriers."],
 'artPantryGondola':["Pantry Row · Chromabyte and jams",'1',[-26.0,7.65,13.5],[-23,7.4,15.3],70,"The front row from the west end, with the Chromabyte platform, the jam jars and the snack gondola."],
 'artPantryBay':["Pantry Row · cookies and mints",'1',[-21.5,7.65,17.9],[-24.5,7.1,16.4],70,"Quantum Cookies, Mintkind, Rootkind and the Sapstone broth sit together in the pantry bay."],
 'artPantrySnacks':["Pantry Row · Zoomchews and Void Snacks",'1',[-26.0,7.65,17.4],[-21.5,7.3,18.7],66,"The snack gondola across the lane, with the jaw-shaped candy rail, Void Snacks pouches and Thrum honey."],
 'artPantrySip':["Pantry Row · SipZip, Icespore, Daily Pour",'1',[-16.5,7.65,17.8],[-19.0,7.2,15.0],70,"The SipZip water bottle tower at the east end of the food court, next to the slush machine and the cup stand."],
 'artBurgerCourt':["Sky Canteen · burger place",'1',[-9,7.7,3.7],[-19,7.2,6.5],74,"The vegetarian burger place seen from the dining tables."],
 'artBurgerDessert':["Sky Canteen · Melt House and Jelly Milk",'1',[-15,7.65,5.4],[-18.8,7.4,3.9],58,"The dessert counter with its cone menu, next to the Jelly Milk cart."],
 'artSoundRoom':["Listening Room · Pulse Garden and Echo stations",'1',[-13.5,7.65,63.5],[-11.5,7.3,72],66,"The Pulse Garden bead lamp stands in front of the Echo Mix and Echo Drums stations."],
 'artSoundPod':["Listening Room · Pixel Pod",'1',[-16.2,7.65,74.2],[-16.4,7.2,77.3],60,"The pocket rhythm pod, built in the Taffy Circuit look as a comparison candidate."],
 'artCurioGrin':["Grin Theatre · Split Grins logo",'1',[-30,7.65,53.5],[-30,8.0,59.7],60,"The Split Grins sign over the theatre entrance, read from the Loop."],
 'artCastGrins':["Grin Theatre · Split Grins cast",'G',[-25.25,2.9,65.4],[-25.25,2.4,61.0],70,"The six retail character figures on their plum plinth beside the way in."],
 'artCastLining':["Grin Theatre · Madam Lining",'G',[-36.6,2.5,65.6],[-37,2.0,68.4],62,"Madam Lining and her trinket cupboard in the cabinet 13 nook."],
 'artCastSniffle':["Agate Lagoon · Sniffle",'0',[-31,1.7,48.3],[-35,1.05,48.3],62,"Sniffle floating in her own little cabinet at the end of the Tideworks aisle."],
 'artGooQuiver':["Goo Sluice · Quiver Glop",'0',[-33.2,1.7,30.8],[-38.3,2.8,30.6],66,"The pink Quiver Glop peeks over the green tank between two goo falls."],
 'artGooNightsilk':["Goo Sluice · black goo",'0',[-33.5,1.7,22.5],[-28.6,0.9,26],60,"A glossy black goo trough runs beside the shelves, with a standing wave and steel crossing plates."],
 'artGooMondo':["Goo Sluice · Mondomold island",'0',[-34.0,1.7,31.5],[-30.4,1.3,36.2],66,"The Mondomold feature island at the north end of the sluice, with the black goo crest in front."],
 'artWorkshop':["Understone · Bolt Crew workshop",'0',[-1.8,1.7,58.6],[-3.4,1.0,64.5],62,"Seven demo tables of building toys under the Bolt Crew banner."],
 'artVehDirt':["Cycles · Dirt Angel",'0',[20.5,1.7,76.5],[17.3,1.0,74],70,"An alien rider on a hover dirt bike with pads in place of wheels."],
 'artVehCanyon':["Crawler Canyon · hover toys",'0',[29,1.7,72],[29,1,78.3],70,"Turbo Shift, Turbo Puff and the Radbug stunt buggy in a row."],
 'artVehGear':["Skiff Works · hover gear stage",'0',[33,1.7,57],[33,1.4,63.4],70,"A round demo stage for the hover gear, with the Cloud Racers behind."],
 'artAtelierCounter':["Opal Atelier · jewelry counter",'2',[37.6,13.7,31.2],[39.6,13.5,31.0],74,"The one jewelry counter: Glass Grove, Virelight and the Calyx crystal prisms."],
 'artAtelierPins':["Opal Atelier · jewelry court",'2',[38.45,13.65,26.68],[36.6,13.8,31.6],70,"The Calyx dais, the Core Pulse wand counter, Aster, the Eclipse cloak and the Plume Shard pins share one plum and gold rug."],
 'artAtelierCharms':["Opal Atelier · charm row",'2',[27.2,13.7,30.1],[33,14.2,31.3],64,"Charmstorm Studio, Static Bloom and blinkcase along the charm row."],
 'artAtelierScent':["Opal Atelier · fragrance row",'2',[32.2,13.7,21.5],[32.2,13.9,25.5],65,"Bad Apple, Velvet Chainsaw and the other scent displays under the Bohemian Blends sign."],
 'artOrchardAtrium':["High Orchard · Stillgrove atrium",'2',[30.5,13.7,50.8],[31,14,40],66,"Looking down the atrium aisle to the stone wall, the Ravine Club panel and the hanging seed lanterns."],
 'artOrchardLamp':["High Orchard · Pulse Garden lamp",'2',[29.9,13.7,46.5],[27.9,13.5,45],74,"The lamp studio alcove with the tall beaded rhythm lamp."],
 'artOrchardTwinmoon':["High Orchard · Turning Tree and Fuzzwick camp",'2',[26.0,13.7,41],[27.7,14.5,35.0],62,"The Turning Tree bonsai on its stone plinth stands beside the Fuzzwick camp pantry and its mascot."],
 'artOrchardTrail':["High Orchard · trail wall and SipZip",'2',[33,13.7,43.2],[34,13.2,36.8],62,"The Ravine Club pack wall, with a SipZip bottle tower beside the Canyon Daypack."],
 'artPlazaTerrace':["Attic plaza · Drifting Terrace",'2',[16.5,13.7,47.4],[10.0,14.2,50.2],62,"Three stone terraces climb to a twisted tree behind the ridge screen."],
 'artApronCart':["Dock apron · Stillgrove field cart",'0',[-85,1.7,55.5],[-88,1.0,58.5],55,"A full-size hover cart with the grove emblem, parked next to a Stack Shift forklift."],
 'artDockSweep':["Dock · SweepVolt station",'0',[-57,1.7,79.5],[-62.5,1.0,83.3],66,"The floor scrubber bay, sink and mop wall in the corner of the receiving hall."],
 'artCrewTea':["Crew kitchen · tea corner",'1',[-44.7,7.65,13.5],[-51,7.25,12.6],70,"Kettles, a tree of cups that never match, one long table, and the tea counter at the end."],
 'artVeyr':["Guest lot · VEYR Scouts",'0',[-29.5,1.7,-27.8],[-32.5,1.2,-31.9],62,"Hover cars with big round eyes, parked nose-in along the lane."],
 'artClock':["Clock Garden · marble run",'1',[-27.4, 7.65, 44],[-33, 8.4, 45],78,"A marble climbs the chime post and rolls past the wind-up toy stations to the catch bowl."],
 'artMidwayFront':["Midway · Quintet close up",'1',[31.04,7.58,28.67],[31.6,8.39,33.1],72,"Front row at the bandstand. Look from the piano keys to the conductor’s baton and the five players."],
 'artMidway':["Midway · Clockwork Quintet",'1',[37, 7.65, 25.5],[31, 7.5, 32],72,"The Clockwork Quintet bandstand, Jinglebop's meeting ring and the game cabinets under the bunting."],
 'artEchoPulse':["Listening Room · Echo Pulse and Static Bloom",'1',[-12, 7.65, 66],[-11, 7.3, 76],72,"The Echo stations and the Static Bloom earbud plinth line the north wall of the sound garden."],
 'artStaticBloom':["Listening Room · Static Bloom earbuds",'1',[-16.5,7.65,67.5],[-11,7.4,73.6],54,"The alien earbuds and charging case sit on a navy velvet drum under the Static Bloom sign."],
 'artLagoon':["Agate Lagoon · Little Lagoon",'0',[-30.5, 1.65, 40],[-30.3, 1.18, 45],70,"The Little Lagoon play table with the Tidekeeper island stands in view of the Sluice exit."],
 'artSkyway':["Skyway · racer circuit",'0',[33, 1.65, 55],[29, 2, 46],70,"A ribbon track for die-cast racers dives and loops over the Skyway room."],
 'artSkywayTable':["Skyway · launch table",'0',[29, 1.65, 41],[28, 1.6, 46],70,"The low and high launch lanes send the racers up the track toward the vertical loop."],
 'artPrint':["Print Shop · Paintpuddle and Scribblepop",'0',[-15.25, 1.52, 51.08],[-12.38, 1.30, 52.8],70,"The Ink counter holds the Paintpuddle pods and roller beside the Scribblepop stencil kit."],
 'artCave':["Understone · Cleft Bench tunnel",'0',[-7.5, 1.7, 58.6],[-1, 1.2, 58.6],70,"A rock tunnel leads east under the lip into the hidden workshop."],
 'artRiftwick':["Understone · Riftwick, Amber Forge and the Bench",'0',[1.5, 1.7, 62],[0.2, 1.0, 58.2],66,"Riftwick waves from his crystal plinth beside the Amber Forge bench and the Bench tools."],
 'artMothgoo':["Goo Sluice · Mothgoo",'0',[-24, 1.7, 34],[-28, 1.3, 34],66,"Mothgoo, the three-eyed Nightcrawler Club goo creature, perches between the Glow Goo Pots and Wing Packs."],
 'artGhoul':["Relay Works · Ghoul Patrol",'0',[-8, 1.7, 72.5],[-4.55, 1.5, 75.2],66,"The PATROL eye throws a lime spotlight onto the Ghoul Patrol board beside the console tower."],
 'artCloudDen':["Pellune Den · reading pit",'2',[-31.5, 13.65, 17.6],[-30.9, 13.6, 23.95],70,"Pellune sits on the rim of the reading pit under a layered cloud canopy."],
 'artEmberPeak':["Attic plaza · Ember Peak",'2',[21.5, 13.7, 19.5],[17.2, 14, 22],72,"The Ember Peak volcano glows at the end of the lava-rock path."],
 'artGyreway':["Crystal Choir · portal toy",'2',[-30.8,13.8,44.2],[-33.6,13.2,47.0],60,"An open-center portal toy: violet fins spiral away through the bezel, a gold token passing through."],
 'artTuggle':["High Orchard · telekinesis toy",'2',[34.3,13.5,43.6],[32.9,12.95,42.0],62,"The pull-back telekinesis toy lifts a tiny carton on a lime helix beside the Cloud Stack sample."],
 'artTwinmoon':["Attic plaza · Twinmoon Ridge",'2',[16.6,13.7,38.0],[20.5,14.6,38.0],62,"The Twinmoon Ridge panel and its gold steed face the plaza beside the trail gear."],
 'artLavaCube':["Attic plaza · Sector 13 Lava Cube",'2',[23, 13.7, 35],[18.6, 13.4, 34.2],66,"The cracked-basalt Lava Cube with its glowing top draws guests onto the lava path."]
}
const artTour=['artPantryCoolers',
 'artPantryGondola',
 'artPantryBay',
 'artPantrySnacks',
 'artPantrySip',
 'artBurgerCourt',
 'artBurgerDessert',
 'artClock',
 'artMidway',
 'artMidwayFront',
 'artSoundRoom',
 'artEchoPulse',
 'artStaticBloom',
 'artSoundPod',
 'artCurioGrin',
 'artCastGrins',
 'artCastLining',
 'artCastSniffle',
 'artLagoon',
 'artSkyway',
 'artSkywayTable',
 'roomMarket',
 'artStarPost',
 'artDriveUp',
 'artCycles',
 'artTumble',
 'artPaper',
 'artCalm',
 'artReed',
 'artGuestCare',
 'artGameDemo',
 'artRail',
 'artFigure',
 'artFirstAid',
 'artWet',
 'artChimeKeeper',
 'artSkyInside',
 'artCove',
 'artSwing',
 'artCollect',
 'artGooQuiver',
 'artGooNightsilk',
 'artGooMondo',
 'artMothgoo',
 'artPrint',
 'artCave',
 'artRiftwick',
 'artWorkshop',
 'artGhoul',
 'artVehDirt',
 'artVehCanyon',
 'artVehGear',
 'artAtelierCounter',
 'artAtelierPins',
 'artAtelierCharms',
 'artAtelierScent',
 'artCloudDen',
 'artOrchardAtrium',
 'artOrchardLamp',
 'artOrchardTwinmoon',
 'artOrchardTrail',
 'artLavaCube',
 'artTwinmoon',
 'artGyreway',
 'artTuggle',
 'artEmberPeak',
 'artPlazaTerrace',
 'artApronCart',
 'artDockSweep',
 'artCrewTea',
 'artVeyr']
const bohTour=['bohClockIn','bohCrewLounge','bohCrewKitchen','bohLocker','bohBriefing','bohShow','bohTableTennis','bohPickPack','bohLaundry','bohWorkshop','bohUniform','bohApron','bohTanglefinHover','bohTanglefinWater','bohBasin','bohUnderwayJunction','bohBreakWindow','bohBreakCards','bohBreakGames','bohUnderway']
const levels={'0':'Station','1':'Loop','2':'Attic','B':'Underway','G':'Grin'}
for(const [k,v] of Object.entries(levels)){
 const b=k==='G'?[-30,1.5,70]:k==='2'?[0,12,28]:[-14,D.levels[k],40]
 views['deck'+k]=[v,k,[b[0]+(k==='G'?7:22),b[1]+(k==='G'?34:k==='2'?96:123),b[2]-(k==='G'?13:49)],b,55,'Cutaway    /    Drag to orbit. Scroll to inspect.']
}
// A camera follows the room it looks at.
for(const v of Object.values(views))if(v[1]!=='all'){
 const {l,pts}=movePoint(v[1],v[3],v[2])
 v[1]=l;v[3]=pts[0];v[2]=pts[1]
}
// New rooms north of the spring, in the present plan's coordinates.
Object.assign(views,{
 frontKeel:["Tide Court · Under the Keel","0",[0,1.62,8.5],[0,3.4,28],62,"The sixth boat lies over the way in. The spring's channel runs under it to the road."],
 frontPost:["Star Post · Sorting drum and checkouts","0",[-14,1.62,10.9],[-30,1.8,4],62,"Six lanes, a self-pay ring, and glass tubes that carry the parcels."],
 frontCollect:["Collect · Your orders","0",[2.6,1.62,3.7],[11,2.1,3.7],62,"Scan, wait on a stool, take the bag. The boards show every order."],
 frontMeet:["Tide Court · Meeting star","0",[14,1.62,14.9],[22,2,4],62,"A ring seat round Ollo, with first aid and the calm room behind."],
 frontPipe:["Pipe Row · Filter wheel","0",[-16.5,1.62,36.2],[-26,2.4,24],62,"All the goo passes the wheel and leaves as clean water."],
 frontSluice:["Goo Sluice · Creature row","0",[-32.6,1.62,20.2],[-35.6,1.3,26],62,"Geyser, Wrack and Plasmo stand along the tank."],
 frontMural:["Agate Lagoon · Wet paint","0",[-31.5,1.62,55.9],[-30.8,2.1,52],84,"The mural is half done and still dripping."],
 northRelay:["Switchyard · Relay arch","0",[-11.6,1.62,70.9],[-7.8,2.7,75],84,"Two hands join one controller over the way in. The arch is also a wall of games."],
 northCourt:["Switchyard · Turntable court","0",[8.6,1.62,61],[14,1.7,67.6],70,"The yard engine waits on its table. Ink Arcade opens behind it and the canyon runs on to the east."],
 northMech:["Understone · Sleeping mech","0",[5.6,1.62,58],[0.6,2.2,67],74,"The shell plates are shelves. One raised finger lights the build table."],
 northInk:["Ink Arcade · The press","0",[14.4,1.62,57.6],[20,3,62.6],76,"Paper comes off the drums, over the room and up to the balcony. The brush spirit paints the mountain."],
 northCanyon:["Crawler Canyon · The lane","0",[15,1.62,72.3],[38,3.2,72],74,"Rock arches frame the ride-ons and the way out to the ridge."],
 northGrove:["Tumble Yard · Keystone arch","0",[31,1.85,25.8],[31.4,1.85,33],76,"Big soft shapes, a ball run and Mendmoss with the last stone."],
 northGames:["Game Night · Dice door","0",[-.3,1.62,71.4],[0,1.9,79],74,"Stacked dice hold a fan of cards over the door."],
 northGate:["East Gate · Claim and pay","0",[31.6,1.62,22.8],[30.4,1.9,15],74,"Collect at the hatch, pay beside it, then leave for the Rail."],
 loopGate:["Collectors' Quarter · Sky Gate","1",[-9.5,7.92,87.5],[-4,9.6,80],74,"The Loop's front door. The wheel turns over the way from the Sky Train to the spring."],
 loopParade:["Collectors' Quarter · Cast Parade","1",[4.4,7.62,70.5],[-1,7.6,64],72,"The cast stands in an eight-meter window at dusk. Snorkmaw turns on the drum by the door."],
 loopFriends:["Collectors' Quarter · Hall of Friends","1",[-3.1,7.62,79.6],[-6.6,7.5,73],74,"Thirty-five portraits hang by the land where each friend lives. A star lights over everyone you have met."],
 loopMarket:["Canopy Market","1",[-9,7.62,16],[-24,7.8,18],70,"Striped awnings over the growing stands, with the Goo Sluice glowing at the end of the street."],
 loopClock:["Clockwork Garden · Parade table","1",[-17.5,7.62,39.5],[-27,7.4,30],70,"Children crank a small train round a town, in front of the green portholes."],
 loopShow:["The Midway · Swing boats","1",[18.6,7.62,23.8],[28,7.8,16],70,"Ten toy boats swing out over an enamel star."],
 loopArcade:["The Midway · Pulse Arcade","1",[37.4,7.62,23.8],[29,7.4,27],70,"Twelve cabinets stand back to back under a comet, across from the throwing stalls."],
 loopGrin:["Grin Theatre · The house","G",[-30,3.12,62.9],[-29.6,3.4,76],70,"Mab waits inside the smile. One lamp stays on when the house is dark."],
})
// Later work stood in front of these cameras. They are aimed again here, in the present plan's coordinates.
for(const [id,at,to,name,words] of [
 ['artWet',[-35.5,-2.88,18.5],[-31,-2.7,24]],['roomUnder',[-22.6,-2.85,18.9],[4,-2.6,20.6]],['Sluice',[-32.4,1.6,19.6],[-34.4,3,28]],
 ['artFirstAid',[16.3,1.55,7.0],[15.5,1.15,2.9]],['artDriveUp',[-82.4,1.62,12.9],[-76.5,1.3,9.6]],
 ['roomFossil',[-9.6,1.68,60],[-11,3,66]],['artPrint',[14.6,1.6,58.6],[17.6,1.2,58]],['artGhoul',[-7.2,1.7,78.2],[-4.4,1.5,79.7]],['artVehGear',[31,1.7,58.8],[33,1.4,63.4]],
 ['roomCrew',[-61.6,7.7,13],[-58.4,7.3,4.85]],['artOrchardTwinmoon',[28,13.7,40],[27.8,14.2,35]],
 ['bohShow',[-54.3,7.72,34.15],[-59.4,8.15,33.95],'Crew · show control','The whole day on one wall: a sun on a long arm shows the hour, and every land has a window. GO starts the Turn of the Tide.'],
  ['artOrchardTrail',[31,13.7,47],[34.8,14,42.2],'High Orchard · trail wall','The Ravine Club wall: camping things on the shelves, a blue river down the sign, leaves to step on.'],
 ['roomCrystal',[-30.5,13.7,40.5],[-30.5,15.2,50]],['roomKits',[-10,1.7,76.4],[-13.6,2.7,82]],['artCastGrins',[-23.4,2.95,64],[-25.3,2.4,61]],['artWorkshop',[-2.6,1.7,59.6],[-3.3,1.2,67]],['artPlazaTerrace',[14.4,13.7,48.4],[9.8,14.2,50.4]],['roomLock',[-44,7.7,24.5],[-62,7.3,26]],
 ['Canyon',[13.7,7.7,71.8],[26,2,73.4],'Crawler Canyon · Overlook','Look down onto the lane, Cycles and the test loop outside.'],
]){const v=views[id];v[2]=at;v[3]=to;if(name){v[0]=name;v[5]=words}}
let shafts=true,openDoors=false,hidePeople=false,selected, cut, night=false,gray=false,cart=false,plain=false,dirty=true,key={},yaw,tilt,origin,range,deck
// Sculpts arrive after the build. Move them the same way.
let leaned   // what park/lean.mjs saved
lostPicture(renderer.domElement)
const ready=castReady().then(()=>{moveObjects();prune(world);world.updateMatrixWorld(true);startMoves();wireLight(world);castSun();show();if(!location.search.includes('fat'))leaned=lean(renderer,world);visible.reset();dirty=true})
// Kit batches and their group transforms are static after construction.
prune(world)
world.updateMatrixWorld(true)
wireLight(world)
buildPower(ctx.P)   // first: the evening light asks which land a lamp hangs in
const filled=fillField(world),castSun=sunShadow(renderer,sun,world),lens=makeLens(renderer)
const tune=tuner({lens,resize:()=>resize()})
// Draws only what can be seen (park/quick.mjs). ?whole draws everything, for comparisons.
const visible=location.search.includes('whole')?Object.assign((c,render)=>render(),{reset(){},probe:()=>({ms:0}),stats:{}}):quick(world,{cam})
const paint=()=>renderer.render(world,cam)
const draw=()=>{tune.frame(performance.now());cam.updateMatrixWorld();visible(cam,()=>lens.draw(paint,cam),canvas.height);dirty=false}
// The hour of the day (park/sky.mjs) sets the sky, the sun or moon, the base light and the strength of the lamps.
// Night is a different mood, not a dimmer (guide §12): a low moon for the base layer, warm pools and raking light from
// lights.mjs, and the spring as landmark.
let hour=HOURS.day,day=dayAt(hour)
function lighting(){
 if(night!==isNight(hour))hour=night?HOURS.night:HOURS.day
 day=dayAt(hour);setSky(day,{sun,sky,world})
 trimLighting(night)
 surfaceLighting(night)
 streetNight(day.n)
 castSun(false)
 $('shafts').setAttribute('aria-pressed',String(shafts))
 canvas.style.filter=gray?'grayscale(1)':''
 for(const [k,b] of Object.entries({night,gray,shafts,eye:cart}))$(k).classList.toggle('active',b)
 show()
 dirty=true
}
// Group visibility for the current view, doors, figures and time of day.
function show(){
 const l=deck
 mood({day,cut,plain,sun,lens})
 for(let [k,g] of Object.entries(ctx.groups)){
   g.visible=!cut?true:k==='spring'?l==='0'||l==='1'||l==='2':k.endsWith(l)&&!k.startsWith('lid')
   if(k==='doorsG')g.visible=g.visible&&!openDoors
   if(k.startsWith('people'))g.visible=g.visible&&!hidePeople
   if(k.startsWith('shafts'))g.visible=g.visible&&shafts
   if(k.startsWith('night'))g.visible=g.visible&&night
 }
}
function aim(){
 const dir=V(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt))
 if(cut)cam.position.copy(origin).addScaledVector(dir,-range)
 cam.lookAt(cam.position.clone().add(dir))
 dirty=true
}
const shortcuts={roomDock:'Dock',roomCage:'Freight',roomCrew:'Crew',roomDining:'Dining'}
let seated=null
function choose(id){
 if(id==='bayGolden')setHour(19.3)
 seated=null
 $('sit').hidden=!['roomDining','roomKitchen'].includes(id)
 $('sit').textContent='Sit'
 if(!views[id])id='Devoura'
 selected=id
 const [name,l,at,tgt,fov,desc]=views[id]
 deck=l; cut=id.startsWith('deck')
 show()
 origin=V(...tgt)
 const pos=V(...at)
 if(!cut&&cart&&l!=='all')pos.y=D.levels[l]+1.03
 const d=origin.clone().sub(pos)
 range=d.length();d.normalize()
 yaw=Math.atan2(d.x,-d.z);tilt=Math.asin(d.y)
 // A far view needs a far near plane, or thin floors shimmer through each other.
 cam.near=T.MathUtils.clamp(range*.006,.045,1.2)
 cam.position.copy(pos);cam.fov=fov;cam.updateProjectionMatrix();aim()
 $('title').textContent=name;$('tag').textContent=cut?'Deck plan':l==='all'?'Whole site':levels[l]
 $('key').textContent=desc;$('goto').value=id
 for(const el of document.querySelectorAll('[data-id]'))el.classList.toggle('active',el.dataset.id===id)
}
for(const [k,[name]] of Object.entries(views))$('goto').add(new Option(name,k))
for(const k of Object.keys(views)){
 if((k.startsWith('room')&&!shortcuts[k])||k.startsWith('boh')||k.startsWith('art')||['TREE','Arrival','Clock'].includes(k))continue
 const b=document.createElement('button')
 b.textContent=shortcuts[k]|| (k.startsWith('deck')?levels[k.slice(4)]:k);b.dataset.id=k
 b.onclick=()=>choose(k)
 $(k.startsWith('deck')?'decks':'tours').append(b)
}
// One footer button walks the back-of-house views in shift order: clock in, crew rooms, apron and carrier, basin, Underway.
{
 const b=document.createElement('button');b.textContent='Back of house ▸';b.title='Step through the crew campus, dock, basin and Underway'
 let at=-1
 b.onclick=()=>{at=(at+1)%bohTour.length;choose(bohTour[at])}
 $('tours').append(b)
}
// Art Room tour: the arrows step through every view in artTour, starting from the current one if it is on the list.
{
 const step=d=>{
   const i=artTour.indexOf(selected),n=artTour.length
   choose(artTour[i<0?(d>0?0:n-1):(i+d+n)%n])
 }
 const b=document.createElement('button');b.textContent='Art Room ▸';b.title='Step through every new Art Room display in walking order'
 const p=document.createElement('button');p.textContent='◂';p.title='Previous Art Room view'
 b.onclick=()=>step(1);p.onclick=()=>step(-1)
 $('tours').append(p,b)
}
$('sit').onclick=()=>{
 if(seated){
   const restore=seated
   choose(selected)
   cam.position.copy(restore.pos);yaw=restore.yaw;tilt=restore.tilt;aim()
   return
 }
 const area=selected==='roomKitchen'?'CAFE':'DIN'
 const distance=q=>Math.hypot(q.x-cam.position.x,q.z+cam.position.z)
 const chair=seats.filter(q=>q.area===area&&!q.occupied).sort((a,b)=>distance(a)-distance(b))[0]
 seated={pos:cam.position.clone(),yaw,tilt}
 cam.position.set(chair.x,chair.y,-chair.z)
 yaw=chair.s>0?Math.PI:0;tilt=-.22;aim()
 $('sit').textContent='Stand up'
 $('tag').textContent='Loop   /   Seated'
 $('key').textContent='Drag to look around. Stand up to return to the aisle.'
}
$('goto').onchange=e=>choose(e.target.value)
$('eye').onclick=()=>{cart=!cart;choose(selected);lighting()}
$('doors').onclick=()=>{openDoors=!openDoors;$('doors').classList.toggle('active',openDoors);ctx.groups.doorsG.visible=!openDoors&&(!cut||deck==='G');dirty=true}
$('people').onclick=()=>{hidePeople=!hidePeople;$('people').classList.toggle('active',hidePeople);choose(selected)}
$('gray').onclick=()=>{gray=!gray;lighting()}
$('night').onclick=()=>{night=!night;lighting()}
$('plain').onclick=()=>{plain=!plain;$('plain').classList.toggle('active',plain);show();dirty=true}
$('shafts').onclick=()=>{shafts=!shafts;lighting()}
$('reset').onclick=()=>{hour=HOURS.day;shafts=true;night=gray=plain=cart=hidePeople=openDoors=false;$('plain').classList.remove('active');$('doors').classList.remove('active');$('people').classList.remove('active');lighting();choose(selected)}
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{
 if(canvas.hasPointerCapture(e.pointerId)){
   yaw+=e.movementX*.005*(cut?1:-1);tilt=T.MathUtils.clamp(tilt+e.movementY*.005*(cut?1:-1),-1.56,cut?-.12:1.53);aim()
 }
}
canvas.onwheel=e=>{
 if(cut){range=T.MathUtils.clamp(range*Math.exp(e.deltaY*.001),7,240);aim()}
 else{cam.fov=T.MathUtils.clamp(cam.fov+e.deltaY*.03,23,90);cam.updateProjectionMatrix();dirty=true}
}
onkeydown=e=>{key[e.code]=true;if(e.code==='KeyH')document.body.classList.toggle('clean')}
onkeyup=e=>key[e.code]=false
onblur=()=>{key={}}
function resize(){
 renderer.setPixelRatio(Math.min(tune.ratio,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true
}
onresize=resize
// Sound: the plan says where each land and room is; the spring is found by its group.
{const c=ctx.groups.spring&&new T.Box3().setFromObject(ctx.groups.spring).getCenter(new T.Vector3())
 soundSetup({P:ctx.P,spring:c&&[c.x,8,-c.z],count:headcount});soundButton($('sound'),$('volume'))}
let heard=0,coaches
const listen=t=>{if(t-heard<150)return;heard=t
 // the train is heard from its nearest middle coach, found by name
 coaches??=Object.values(ctx.groups).flatMap(g=>g.children.filter(o=>/^express \d car 2$/.test(o.name)))
 const c=coaches.map(o=>o.position).sort((a,b)=>a.distanceTo(cam.position)-b.distanceTo(cam.position))[0]
 if(c)source('train',c.x,c.y+1.5,-c.z)
 sound({camera:{x:cam.position.x,y:cam.position.y,z:-cam.position.z,yaw},level:deck,cut,focus:origin&&{x:origin.x,z:-origin.z},night,hour,t:clock})}
let prev=performance.now()
// Everything that moves runs on one clock. ?still holds it at zero for captures and proofs.
let motion=!location.search.includes('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches,clock=0
$('motion').classList.toggle('active',motion)
$('motion').onclick=()=>{motion=!motion;$('motion').classList.toggle('active',motion)}
const stepClock=t=>{t=Math.max(0,t);const dt=Math.max(0,t-clock);clock=t;skyTime(t);advance(clock,dt,{cam,deck,night,cut})}
function tick(t){
 listen(t)
 if(tickPower(Math.min(.1,(t-prev)/1000)))dirty=true
 if(motion){stepClock(clock+Math.max(0,Math.min(.1,(t-prev)/1000))) /* a first frame can be stamped before prev */;dirty=true}
 const speed=Math.min(.08,(t-prev)/1000)*(key.ShiftLeft?9:3)
 prev=t
 tour.step(t)
 let f=(+!!key.KeyW)-(+!!key.KeyS),r=(+!!key.KeyD)-(+!!key.KeyA),h=(+!!key.KeyE)-(+!!key.KeyQ)
 if(!seated&&(f||r||h)){
   const v=V((sin(yaw)*f+cos(yaw)*r)*speed,h*speed,(cos(yaw)*f-sin(yaw)*r)*speed)
   if(cut){origin.add(v);aim()}else cam.position.add(v)
   dirty=true
 }
 if(dirty&&!work.on)draw() // a shift draws its own frames
 requestAnimationFrame(tick)
}
window.onhashchange=()=>choose(location.hash.slice(1))
const still=location.search.includes('still')
if(still)tune.set(0) // captures always use the best picture
resize();lighting();choose(location.hash.slice(1))
await step('Lighting the first view')
// Materials are prepared in the background first, so the page never freezes: day before the first frame, night soon after.
const opened=(still?Promise.resolve():lens.warm(world,cam).catch(()=>{})).then(()=>{
 draw();prev=performance.now();requestAnimationFrame(tick)
 if(!still)setTimeout(()=>{const was=hour;setHour(was===HOURS.night?HOURS.day:HOURS.night);lens.warm(world,cam).catch(()=>{});setHour(was)},2500)
})
// Pupil-centre checks include rails, sign planes, show pieces and opaque walls.
// The renderer masks circular apertures in a shader, so mirror that rule for CPU rays.
// eyeTest('grin') instead counts clear rays to the six dress eyes and two guardian eyes from
// level 0 at a 1.62 m eye: the Fossil Dig, Relay Works and side stair east of the side exit,
// and the bright bypass south of the admission curtain, with Grin shut and open.
function eyeTest(mode){
 world.updateMatrixWorld(true)
 // Camera-facing light sprites have no solid extent and their own raycast
 // requires a display camera. These rays originate at the visitor's eyes.
 const solid=[]
 world.traverse(o=>{if(o.isMesh&&!o.material.transparent)solid.push(o)})
 if(mode==='grin')return grinTest(solid)
 const rows=[]
 for(const z of [1.6,13.65])for(const h of [1.03,1.62])for(const x of (z<2?[0]:[-6,-4,-2,0,2,4,6])){
    const from=V(x,h,z),row=[x,h,z]
    for(const side of [-1,1]){
       const end=V(side*1.62+.15,8.9,23.58)
       const dir=end.clone().sub(from),dist=dir.length()
       const hits=new T.Raycaster(from,dir.normalize(),.01,dist-.32).intersectObjects(solid,false)
       const block=hits.find(({object:o,point:p})=>!o.material.transparent&&
         !(o.name==='floor'&&p.y>4&&Math.hypot(p.x,p.z+28)<14.2))
       row.push(block?(block.object.parent.name+'/'+(block.object.name||'mesh')+'@'+block.distance.toFixed(2)):'clear')
    }
    rows.push(row)
 }
 return rows
}
function grinTest(solid){
 // Every ray is a yes/no test. Try the local walls first and stop on the
 // first opaque hit. A prop in a hidden group or a visitor cannot screen
 // the performance. A failed check must leave the door state intact.
 const fixed=o=>{
   for(;o;o=o.parent)if(!o.visible||o.name.startsWith('people'))return false
   return true
 }
 const priority=o=>o.parent.name==='doorsG'?0:
   o.parent.name==='shellG'?1:o.parent.name.endsWith('G')?2:o.isInstancedMesh?4:3
 const ordered=solid.slice().sort((a,b)=>priority(a)-priority(b))
 const ray=new T.Raycaster(),hits=[]
 const blocks=o=>{
   hits.length=0
   ray.intersectObject(o,false,hits)
   return hits.length>0
 }
 const eyes=[]
 for(const s of [-1,1])for(const [x,y] of [[3.67,5.02],[4.97,3.79],[5.6,2.34]])eyes.push([-28.55+s*x,1.5+y,75])
 for(const s of [-1,1])eyes.push([-36.89+s*.58,7.08,74.45])
 const rows=[],doors=ctx.groups.doorsG,was=doors.visible
 try{
   for(const open of [false,true]){
     doors.visible=!open
     const candidates=ordered.filter(fixed)
     for(const [zone,x0,x1,z0,z1] of [['side',-19,-9,62,80],['bypass',-34,-26,50,58]]){
      let n=0,seen=0
      const where=new Set()
      for(let x=x0;x<=x1;x+=2)for(let z=z0;z<=z1;z+=2){
         const from=V(x,1.62,z)
         for(const e of eyes){
            const dir=V(...e).sub(from),dist=dir.length()
            ray.set(from,dir.normalize());ray.near=.01;ray.far=dist-.02
            n++
            if(!candidates.some(blocks)){seen++;where.add(x+','+z)}
         }
      }
      rows.push([open?'open':'shut',zone,n,seen,[...where].join(' ')||'none'])
     }
   }
 }finally{doors.visible=was}
 return rows
}
// Texture callbacks call study.draw() in bursts while the offline art decodes.
// Queue one frame in tick. Proofs use settings(), which still draws synchronously.
const work=workShift({canvas,renderer,world,cam,ctx,draw,deck:l=>{deck=l},back:()=>choose(selected),moving:()=>motion,
 whole(){if(cut){cut=false;show()}},                                         // put the roofs back before walking under them
 stay(l,at,y,t){deck=l;cut=false;yaw=y;tilt=t;cam.near=.045;cam.position.copy(at);cam.updateProjectionMatrix();show();aim()}}) // the camera stays where the walk ended
touch({ctx,cam,world,work,ready,walking:()=>!cut,moving:()=>motion,dirty:()=>{dirty=true},
 look:()=>({yaw,tilt}),aim:(y,t)=>{yaw=y;tilt=t;aim()}})
/** The time of day, 0 to 24 or a name from HOURS. Cheap enough to call every second while a shift runs. */
function setHour(h){
 h=typeof h==='string'?HOURS[h]:h;const turn=isNight(h)!==night;hour=h;night=isNight(h)
 if(turn)return lighting()
 day=dayAt(hour);setSky(day,{sun,sky,world});streetNight(day.n);castSun(false);mood({day,cut,plain,sun,lens});dirty=true
}
const fast=fastPicture({tune,lens,sun,castSun,visible,world,changed:()=>{dirty=true}})
if(!location.search.includes('still'))ready.then(()=>fast.start())
// The tour (park/film.mjs) moves this camera and sets this hour; the page has its button.
const tour=film({canvas,draw,hour:setHour,ready:()=>!work.on,home:()=>$('home').click(),props:{turn,march,finale,motion:on=>{if(motion!==on)$('motion').click()}},
 pose(l,at,to,fov){
   if(l!==deck||cut||seated){deck=l;cut=false;seated=null;show()}
   origin=to.clone();const d=to.clone().sub(at);range=d.length();d.normalize();yaw=Math.atan2(d.x,-d.z);tilt=Math.asin(d.y)
   cam.near=T.MathUtils.clamp(range*.006,.045,1.2);cam.position.copy(at);cam.fov=fov;cam.updateProjectionMatrix();aim()
 },
 left(name,words){$('title').textContent=name;$('tag').textContent=deck==='all'?'Whole site':levels[deck];$('key').textContent=words}})
window.study={film:tour,fast,reset(){visible.reset();dirty=true},get leaned(){return leaned},visible,culled:visible.stats,cull(on){visible.off=!on},probe:()=>visible.probe(cam),work,hour:h=>h==null?hour:(setHour(h),hour),finale,finaleOn,turn,turnOn,march,marchOn,worn,lens,tune,opened,power:{set:setPower,at:powerAt,region:regionAt,keys:powerKeys,tick:tickPower,torch(v){power.uTorch.value=v;dirty=true},work(cart,scan){power.uWork.value.set(cart,scan);dirty=true}},filled,mood(p){plain=p;show();draw()},now(){draw()},at(t){stepClock(t);dirty=true},ready,eyeTest,choose,draw(){dirty=true},views,cam,world,renderer,ctx,settings(n,g,c){night=n;gray=g;cart=c;choose(selected);lighting();draw()}}
// The page round the park: opening card, map, places.
const shoreline={lake:LAKE,walk:WALK,pier:PIER,lookout:LOOKOUT,beach:[48.8,-28.4,14.5,8.2]}
page({ctx,cam,views,levels,choose,state:()=>({deck,cut}),shore:shoreline,painter:{icon,emblem},friends:FIGURES,prizes:PRIZE_NAMES})
})().catch(e=>setTimeout(()=>{throw e}))
