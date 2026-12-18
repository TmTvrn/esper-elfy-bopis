import {STEP} from './curve.js'

// The head of the front wall is solid beyond the last Attic window.
// Archways ends at 25.96 and the Little Wild case begins at 28.33.
const x=27.065,y=2*STEP,z=0,front=.361,door=.178
export const returnAir={x,y,z,yaw:0,front,reach:2.13}
export const access={u:door,w:.844,h:2.536,height:.872}
const stop={name:'Little Wild • Filter hatch',x:x+door,y,z:1.878,yaw:0,
  pitch:Math.atan2(access.h-1.65,1.878-front)}
const view={from:[x-.204,y+1.955,1.932],to:[x+.04,y+2.635,.27]}
const brief='Press E to release the two catches. Turn the climate dial behind the cover, then close the hatch to see the grille adjust.'
export default {stop,view,brief}
