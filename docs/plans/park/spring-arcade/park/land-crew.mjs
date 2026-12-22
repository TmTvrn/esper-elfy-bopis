// Crew side, roof garden, Underway, freight dock and Drive Up: what the kit does not already draw. Owner: the crew seat.
import {ctx} from '../model.mjs'
import {staffDoor,hatch,partition} from './crew-doors.mjs'
import {wasteYard,dockOffice} from './crew-yard.mjs'
import {plantGallery} from './crew-plant.mjs'
import {crewBoards} from './crew-boards.mjs'
import {powerBoard} from './crew-power.mjs'
import {dockHallRoom} from './crew-hall.mjs'
import {packRoom} from './crew-pack.mjs'
import {roofGarden,gardenWall,scope,layby} from './crew-garden.mjs'
import {liftPictures,rootsBelow} from './crew-under.mjs'
import {costumeWall,wardrobe} from './crew-wardrobe.mjs'
import {backstage,pumpRoom,eastStreet,tideEnd,portholes,liftBacks,spurEnd,partsRack,shiftWall,wear,corners,boardBack,cabinetSides,pumpPair} from './crew-rooms.mjs'
const MAKE={corners,boardback:boardBack,cabsides:cabinetSides,pumppair:pumpPair,backstage,wear,pumproom:pumpRoom,eaststreet:eastStreet,tideend:tideEnd,ports:portholes,liftbacks:liftBacks,spurend:spurEnd,partsrack:partsRack,shiftwall:shiftWall,hall:dockHallRoom,packroom:packRoom,garden:roofGarden,gardenwall:gardenWall,layby,scope,lifts:liftPictures,roots:rootsBelow,costumes:costumeWall,wardrobe,power:powerBoard,plant:plantGallery,door:staffDoor,hatch,partition,waste:wasteYard,office:dockOffice}
export function landCrew(){
 const P=ctx.P
 for(const q of P.parts||[])if(MAKE[q.kind])MAKE[q.kind]({...q,y:P.levels[q.level]+.05+(q.y||0)})
 crewBoards(l=>P.levels[l]+.08)
}
