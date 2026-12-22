// Crew side, roof garden, Underway, freight dock and Drive Up: what the kit does not already draw. Owner: the crew seat.
import {ctx} from '../model.mjs'
import {staffDoor,hatch,partition} from './crew-doors.mjs'
import {wasteYard,dockOffice} from './crew-yard.mjs'
import {plantGallery} from './crew-plant.mjs'
import {crewBoards} from './crew-boards.mjs'
import {powerBoard} from './crew-power.mjs'
const MAKE={power:powerBoard,plant:plantGallery,door:staffDoor,hatch,partition,waste:wasteYard,office:dockOffice}
export function landCrew(){
 const P=ctx.P
 for(const q of P.parts||[])if(MAKE[q.kind])MAKE[q.kind]({...q,y:P.levels[q.level]+.05+(q.y||0)})
 crewBoards(l=>P.levels[l]+.08)
}
