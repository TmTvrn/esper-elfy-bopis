import {figures,grinsBank} from './grins-feature.js'

// The optical trick stays in its deep recess. The new blister is open
// at the back so the little shoe can still appear with a sidestep.
const seat=figures.find(p=>p.key==='mab')
const x=grinsBank.x-seat.u,y=grinsBank.y+seat.bottom,z=grinsBank.z-seat.front
export const mab={x,y,z}
const stop={name:'Split Grins • Mab Milktooth',x,y:grinsBank.y,z:z-.91,yaw:Math.PI,pitch:-.27}
const view={from:[x+.05,y+.425,z-.695],to:[x,y+.376,z]}
const brief='Choose Explore store. Find the two red shoes on Mab’s feet. Sidestep and look through the window for a third.'
const prints=[{vendor:'milktooth-ring',x:x-.014,y:y+.483,z:z+.389,w:.147,h:.1764,yaw:Math.PI}]

export default {stop,view,brief,prints}
