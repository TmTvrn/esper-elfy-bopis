// Above the promenade between the service counter and the picnic table.
// Two faces let a cart approaching from either end see the same picture.
import {STEP} from './curve.js'
export const theatre={x:-3.935,z:3.897,y:STEP+3.626,w:2.56,h:1.6}
const {x,y,z}=theatre
const stop={name:'Moonmilk • Balcony cinema',x:x-3.798,y:STEP,z:z+.211,yaw:-Math.PI/2+.0555,pitch:.476}
const view={from:[x-2.996,y-1.027,z-.211],to:[x,y-.092,z]}
export default {stop,view,brief:'Look up from the picnic rail and follow the five stars. Try the same pour at the Moonmilk counter beside the screen.'}
