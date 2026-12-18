// A shallow wall cabinet between the last window and the Archways bench.
// It ends short of the Pogoform aisle and faces +Z, toward Cuddle Corner.
import {STEP} from './curve.js'

export const kit={id:'rooms-on-a-reel',name:'Rooms on a Reel',price:38,capacity:3,
  keywords:'panorama ratchets collector miniature clockwork furniture textile window room'}
export const bank={x:20.70,y:2*STEP,z:.12,yaw:0,front:.66,reach:2.48}
// Aim at the sill so the crosshair clears the panorama and the E prompt
// falls below the brass price card at a standing visitor’s eye height.
export const open={u:0,w:.816,h:1.365,height:1.162}
export const ratchets=[-1,1].map(k=>({u:k*.584,h:1.128,w:.334,height:.637}))
export const stock={id:kit.id,u:0,w:1.497,h:.398,height:.618}
const {x,y,z}=bank
const stop={name:'Pillow Forts • Rooms on a Reel',x,y,z:2.082,yaw:0,pitch:Math.atan2(open.h-1.65,2.082-z-bank.front)}
const view={from:[x-.135,y+1.394,2.637],to:[x,y+1.124,.502]}
const brief='Press E on the window for a close look. The left dial changes the furniture, the right turns the view. Find matching patterns to wake each resident or take a boxed room below.'
function build({solid,box,label}){
  solid(stop.name,x-.77,x+.77,z,z+.67,y,y+2.133)
  const bar=(h,v,w,H,d,c)=>box(x,y+h,z+v,w,H,d,c)
  const word=(t,u,h,v,w,H,c,a)=>label(t,x+u,y+h,z+v,0,w,H,c,a)
  const wine='#5c1839',teal='#133544',gold='#ffbe60',cream='#fff0bf',navy='#180e2d'
  bar(1.067,.029,1.494,2.131,.054,wine)
  bar(.043,.342,1.507,.086,.595,navy)
  bar(.098,.342,1.532,.025,.614,gold)
  bar(.729,.335,1.534,.195,.649,teal)
  bar(.639,.34,1.536,.019,.646,gold)
  bar(.84,.338,1.536,.029,.65,gold)
  bar(2.014,.308,1.515,.215,.55,wine)
  bar(2.12,.304,1.512,.019,.556,gold)
  for(const k of [-1,1]){
    box(x+k*.748,y+1.09,z+.306,.035,2.031,.551,navy)
    box(x+k*.746,y+.37,z+.597,.025,.52,.032,gold)
    word(k<0?'FURNITURE':'WINDOW',k*.523,.733,.663,.414,.104,teal,cream)
  }
  word('ROOMS ON A REEL',0,2.014,.585,1.421,.174,wine,cream)
  word('BOXED   $'+kit.price,0,.733,.663,.526,.116,gold,navy)
}
export default {stop,view,brief,build}
