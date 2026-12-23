// Crew side, roof garden, Underway, freight dock and Drive Up: what the kit does not already draw. Owner: the crew seat.
import {dockTops,crateStacks} from './crew-top.mjs'
import {ctx} from '../model.mjs'
import {staffDoor,hatch,partition} from './crew-doors.mjs'
import {wasteYard,dockOffice,yardSigns,bayLamps} from './crew-yard.mjs'
import {plantGallery} from './crew-plant.mjs'
import {crewBoards} from './crew-boards.mjs'
import {powerBoard} from './crew-power.mjs'
import {dockHallRoom,hallMap} from './crew-hall.mjs'
import {packRoom} from './crew-pack.mjs'
import {roofGarden,gardenWall,scope,layby} from './crew-garden.mjs'
import {liftPictures,rootsBelow} from './crew-under.mjs'
import {costumeWall,wardrobe} from './crew-wardrobe.mjs'
import {backstage,pumpRoom,eastStreet,tideEnd,portholes,liftBacks,spurEnd,partsRack,shiftWall,wear,corners,boardBack,cabinetSides,pumpPair,signpost,streetLight} from './crew-rooms.mjs'
import {pumpWhistle,dockHorn,mountainWakes,flipClock,bayRings} from './crew-hour.mjs'
import {backsGround,backsLoop,ordersWall,supperTerrace} from './crew-backs.mjs'
import {worksMarks,rootCorner} from './crew-street.mjs'
import {crewFront,kitchenBay,bayTops} from './crew-front.mjs'
import {pickFaces} from './crew-lanes.mjs'
import {stockCases} from './crew-stock.mjs'
import {porch,photoWall,baseDesk,receivingBacks,screens,showers,washWall,nookBacks,murals,shows} from './crew-welcome.mjs'
import {linen,wells,overDoors,halls,supper} from './crew-rest.mjs'
import {laundry} from './crew-laundry.mjs'
import {workshop} from './crew-workshop.mjs'
import {cueRoom} from './crew-show.mjs'
import {crewSkins} from './skin-crew.mjs'
import {mended} from './mended.mjs'
const MAKE={cueroom:cueRoom,laundry,workshop,suppertables:supper,halls,linen,wells,overdoors:overDoors,porch,murals,shows,photowall:photoWall,basedesk:baseDesk,recvbacks:receivingBacks,screens,showers,washwall:washWall,nookbacks:nookBacks,docktops:dockTops,stacks:crateStacks,worksmarks:worksMarks,rootcorner:rootCorner,bayrings:bayRings,backs0:backsGround,backs1:backsLoop,orders:ordersWall,supper:supperTerrace,front:crewFront,kitchenbay:kitchenBay,baytops:bayTops,whistle:pumpWhistle,horn:dockHorn,wakes:mountainWakes,flip:flipClock,stock:stockCases,yardsigns:yardSigns,baylamps:bayLamps,hallmap:hallMap,signpost,streetlight:streetLight,corners,boardback:boardBack,cabsides:cabinetSides,pumppair:pumpPair,backstage,wear,pumproom:pumpRoom,eaststreet:eastStreet,tideend:tideEnd,ports:portholes,liftbacks:liftBacks,spurend:spurEnd,partsrack:partsRack,shiftwall:shiftWall,hall:dockHallRoom,packroom:packRoom,garden:roofGarden,gardenwall:gardenWall,layby,scope,lifts:liftPictures,roots:rootsBelow,costumes:costumeWall,wardrobe,power:powerBoard,plant:plantGallery,door:staffDoor,hatch,partition,waste:wasteYard,office:dockOffice}
import {crewGames,crewTea,breakCorners} from './loop-crew.mjs'
Object.assign(MAKE,{crewgames:crewGames,crewtea:crewTea,breakcorners:breakCorners})
export function landCrew(){
 const P=ctx.P
 for(const q of P.parts||[])if(MAKE[q.kind])MAKE[q.kind]({...q,y:P.levels[q.level]+.05+(q.y||0)})
 crewSkins()
 mended()
 pickFaces()
 crewBoards(l=>P.levels[l]+.08)
}
