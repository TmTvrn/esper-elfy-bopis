import { addMarbles } from './marbles.js'
import { addBubbles } from './bubbles.js'
import { addTabletop } from './tabletop.js'
import { addParade } from './parade.js'
import { addPlush } from './plush.js'
import { addArcade } from './arcade.js'
import { holding, holdingStop } from './holding.js'
import { liftStop } from './lift-shaft.js'
import { terrace, terraceStop } from './terrace.js'
import { guest, guestStop } from './guest.js'
import { checkout, checkoutStop } from './checkout.js'
import { snacks, snackStop } from './snacks.js'
import { staff, staffStops } from './staff.js'
import { arrival, arrivalStops } from './arrival.js'

export const stage = {x:0,y:0,z:36.2,ry:Math.PI}
export const shuttleStop={name:'Luna Line', x:0,z:-25,yaw:0,pitch:.245}
// Share keys between the visitor menu, fixed views and the N tour.
// 'lift' belongs to the Lift Crew toy display.
export const visitRooms={
  holding:holdingStop, snacks:snackStop, checkout:checkoutStop, guest:guestStop,
  shuttle:shuttleStop, terrace:terraceStop, lanternLift:liftStop,
  cargo:{name:'Freight Lift',x:-31.90,z:40.42,yaw:Math.PI,pitch:.14}
}
const [lot,mountain,arcadePickup]=arrivalStops
const [crew,sun,moon,lounge,office,picking,packing,stockroom,receiving,dock,truck]=staffStops
export const sitePlaces={
  show:{name:'Wander Stage', x:0,z:30.75,yaw:Math.PI,pitch:.135},
  lot,mountain,arcadePickup,crew,sun,moon,lounge,office,picking,packing,stockroom,receiving,dock,truck,
  ...visitRooms
}
export const stops=Object.values(sitePlaces)
const noop=()=>{}
export function buildSite(overrides) {
  const api={box:noop,put:noop,ball:noop,logo:noop,figure:noop,label:noop,art:noop,solid:noop,prop:noop,...overrides}
  staff(api)
  gallery(api)
  holding(api)
  snacks(api)
  checkout(api)
  guest(api)
  terrace(api)
  arrival(api)
  addArcade(api)
  addPlush(api)
  addParade(api)
  addTabletop(api)
  addMarbles(api)
  addBubbles(api)
}

// Two gallery floors share the dock's footprint. The freight tower fills
// the rear corner independently, leaving both sills level with the floor.
function gallery({box,solid,put,label}) {
  const ink='#201c43', gold='#ffc352', milk='#fff3ce', teal='#137078'
  const walls=[
    [-42.6,-42.4,37,46],[-42.4,-30.15,37,37.2],
    [-42.4,-30.15,45.8,46]
  ]
  for(const [x,X,z,Z] of walls)solid('Gallery wall',x,X,z,Z,5.4,18.5)
  box(-36.375,18.62,41.5,12.45,.24,9,ink)
  for(const [level,y,color,accent,name] of [
    [1,5.4,'#172e58','#65ede4','ABYSS CLUB'],
    [2,10.8,'#592854','#ff9dbf','PALACE CHARMS']
  ]){
    const ceiling=level===1?10.48:18.5
    for(const [x,X,z,Z] of walls){
      box((x+X)/2,(y+ceiling)/2,(z+Z)/2,X-x,ceiling-y,Z-z,color)
      const edge=z===45.8?-33.7:X
      for(const h of [.16,1.02,3.48])box((x+edge)/2,y+h,(z+Z)/2,edge-x+.024,.072,Z-z+.024,gold)
    }
    // Extend the tile to the main slab through the doorway.
    for(const [x,X,z,Z] of [[-42.6,-30,37,42.6],[-42.6,-33.65,42.6,45.8]]){
      box((x+X)/2,y-.16,(z+Z)/2,X-x,.32,Z-z,ink)
      box((x+X)/2,y-.013,(z+Z)/2,X-x,.026,Z-z,'#eec396')
    }
    box(-36.3,y+.006,40.7,12.6,.012,2.36,teal)
    for(const k of [-1,1])box(-36.3,y+.015,40.7+k*1.12,12.6,.009,.09,gold)
    for(let x=-41.6;x<-30.2;x+=1.1)put('rod',x,y+.018,40.7,.12,.01,.12,accent)
    box(-30,y+4.3,40.7,.3,2.2,3.4,color)
    for(const k of [-1,1])box(-30,y+1.6,40.7+k*1.72,.4,3.2,.08,gold)
    label(name,-29.82,y+3.86,40.7,Math.PI/2,3.3,.63,color,milk)
    label('FREIGHT  LIFT',-29.82,y+3.39,40.7,Math.PI/2,3.15,.36,ink,gold)
    label('SALES  FLOOR',-30.18,y+3.66,40.7,-Math.PI/2,3.3,.57,color,milk)
    // A brass picture rail and deep scallops frame the viewing alcove.
    for(let i=0;i<9;i++){
      const x=-41.82+i*.94
      put('bead',x,y+3.22,45.73,.91,.69,.19,i%2?accent:gold)
      put('gem',x,y+2,45.71,.35,.77,.14,i%2?gold:accent)
    }
    for(const x of [-40.8,-36.35,-31.9]){
      put('rod',x,ceiling-.12,41.1,1.72,.23,1.72,gold)
      put('bulb',x,ceiling-.24,41.1,1.54,.23,1.54,milk)
    }
  }
}
