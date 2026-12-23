// Crew side, roof garden, Underway, freight dock and Drive Up: what the kit does not already draw. Owner: the crew seat.
import {dockTops,crateStacks} from './dock/rooftops.mjs'
import {ctx} from '../core/scene-context.mjs'
import {staffDoor,hatch,partition} from './staff-doors.mjs'
import {wasteYard,dockOffice,yardSigns,bayLamps} from './dock/waste-yard.mjs'
import {plantGallery} from './underway/goo-plant-gallery.mjs'
import {crewBoards} from './board-lettering.mjs'
import {powerBoard} from './all-lands-power-board.mjs'
import {dockHallRoom,hallMap} from './dock/sorting-hall.mjs'
import {packRoom} from './dock/pack-room.mjs'
import {roofGarden,gardenWall,scope,layby} from './roof-garden.mjs'
import {liftPictures,rootsBelow} from './underway/lift-pictures.mjs'
import {costumeWall,wardrobe} from './costume-wardrobe.mjs'
import {backstage} from './grin-backstage.mjs'
import {pumpRoom,pumpPair} from './pump-room.mjs'
import {eastStreet,tideEnd,portholes,liftBacks} from './underway/east-street.mjs'
import {spurEnd,partsRack} from './underway/seed-spur.mjs'
import {boardBack,signpost,streetLight} from './underway/crossroads.mjs'
import {shiftWall,wear,cabinetSides,corners} from './floor-life.mjs'
import {pumpWhistle,dockHorn,mountainWakes,flipClock,bayRings} from './hourly-acts.mjs'
import {backsGround,backsLoop,ordersWall,supperTerrace} from './wall-backs.mjs'
import {worksMarks,rootCorner} from './underway/works-street.mjs'
import {crewFront,kitchenBay,bayTops} from './south-front.mjs'
import {pickFaces} from './stock-pick-faces.mjs'
import {stockCases} from './stock-rack-goods.mjs'
import {porch,photoWall,baseDesk,receivingBacks,screens,showers,washWall,nookBacks,murals,shows} from './shift-route-dressing.mjs'
import {linen,wells,overDoors,halls,supper} from './quiet-corners.mjs'
import {laundry} from './underway/laundry.mjs'
import {workshop} from './underway/repair-workshop.mjs'
import {cueRoom} from './show-control-wall.mjs'
import {crewSkins} from './painted-surfaces.mjs'
import {mended} from '../props/mended-places.mjs'
const MAKE={cueroom:cueRoom,laundry,workshop,suppertables:supper,halls,linen,wells,overdoors:overDoors,porch,murals,shows,photowall:photoWall,basedesk:baseDesk,recvbacks:receivingBacks,screens,showers,washwall:washWall,nookbacks:nookBacks,docktops:dockTops,stacks:crateStacks,worksmarks:worksMarks,rootcorner:rootCorner,bayrings:bayRings,backs0:backsGround,backs1:backsLoop,orders:ordersWall,supper:supperTerrace,front:crewFront,kitchenbay:kitchenBay,baytops:bayTops,whistle:pumpWhistle,horn:dockHorn,wakes:mountainWakes,flip:flipClock,stock:stockCases,yardsigns:yardSigns,baylamps:bayLamps,hallmap:hallMap,signpost,streetlight:streetLight,corners,boardback:boardBack,cabsides:cabinetSides,pumppair:pumpPair,backstage,wear,pumproom:pumpRoom,eaststreet:eastStreet,tideend:tideEnd,ports:portholes,liftbacks:liftBacks,spurend:spurEnd,partsrack:partsRack,shiftwall:shiftWall,hall:dockHallRoom,packroom:packRoom,garden:roofGarden,gardenwall:gardenWall,layby,scope,lifts:liftPictures,roots:rootsBelow,costumes:costumeWall,wardrobe,power:powerBoard,plant:plantGallery,door:staffDoor,hatch,partition,waste:wasteYard,office:dockOffice}
import {crewGames,crewTea,breakCorners} from './break-rooms.mjs'
Object.assign(MAKE,{crewgames:crewGames,crewtea:crewTea,breakcorners:breakCorners})
export function landCrew(){
 const P=ctx.P
 for(const q of P.parts||[])if(MAKE[q.kind])MAKE[q.kind]({...q,y:P.levels[q.level]+.05+(q.y||0)})
 crewSkins()
 mended()
 pickFaces()
 crewBoards(l=>P.levels[l]+.08)
}
