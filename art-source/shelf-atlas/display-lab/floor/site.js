import { addMarbles } from './marbles.js'
import { addBubbles } from './bubbles.js'
import { addTabletop } from './tabletop.js'
import { addParade } from './parade.js'
import { addPlush } from './plush.js'
import { addArcade } from './arcade.js'
import { holding, holdingStop } from './holding.js'
import { checkout, checkoutStop } from './checkout.js'
import { snacks, snackStop } from './snacks.js'
import { staff, staffStops } from './staff.js'
import { arrival, arrivalStops } from './arrival.js'

export const stage = {x:0,y:0,z:36.2,ry:Math.PI}
export const stops = [
  {name:'Wander Stage', x:0,z:30.75,yaw:Math.PI,pitch:.135},
  ...arrivalStops, ...staffStops, holdingStop, snackStop, checkoutStop,
]
const noop=()=>{}
export function buildSite(overrides) {
  const api={box:noop,put:noop,ball:noop,logo:noop,figure:noop,label:noop,art:noop,solid:noop,prop:noop,...overrides}
  staff(api)
  holding(api)
  snacks(api)
  checkout(api)
  arrival(api)
  addArcade(api)
  addPlush(api)
  addParade(api)
  addTabletop(api)
  addMarbles(api)
  addBubbles(api)
}
