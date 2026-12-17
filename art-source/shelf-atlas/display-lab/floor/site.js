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
  shuttle:shuttleStop, terrace:terraceStop, lanternLift:liftStop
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
