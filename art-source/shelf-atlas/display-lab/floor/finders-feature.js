// The old nine-wide run keeps both of its end pairs. Five 364.7 mm
// facings in the middle form one reading desk under the brass vault.
import {puzzleWall} from './puzzle-wall.js'
import {hunt} from './finders-pages.js'
import {STEP} from './curve.js'

export const book={id:'finders-and-keepers',name:'Finders and Keepers',price:14,capacity:4,
  keywords:'foldout collector book hidden object treasure hunt missing glow search puzzle'}
export const pages=hunt.map(p=>p.title)
export const spread={u:-.23,h:.762,w:1.287,height:.652}
export const buttons=pages.map((_,i)=>({u:spread.u+(i-4)*.142,h:.344,w:.133,height:.151}))
export const sale={id:book.id,u:.665,h:.7,w:.447,height:.838}
const x=puzzleWall.x-3.071,y=STEP*puzzleWall.level,z=puzzleWall.z,yaw=Math.PI,front=1.526
export const bank={x,y,z,yaw,front,reach:2.27}
const stop={name:'Puzzle Palace • Finders and Keepers',x:x-spread.u,y,z:z-3.06,yaw,
  pitch:Math.atan2(spread.h-1.65,3.06-front)}
const view={from:[x,y+.89,z-2.729],to:[x,y+.727,z-1.421]}
const brief='Choose Explore store. Press E on the open book to search, or pick a token below to visit its page. Your finds light up on the shelf. Take a book on the right and use Q for Star Post.'
export default {stop,view,brief}
