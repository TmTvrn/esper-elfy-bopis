// Wrap the tray, sample and payment terminal into the same visit. The till
// is on the far side of the tray and charges the existing Explore basket.
export const express=10.5, tray=1.097, deck=1.0345, terminal=1.677, turn=-.13
export const pops={id:'car-prismelt',job:'retail/lumnal-prismelt',name:'Prismelt',keywords:'snacks dessert ice pops',price:2,
  u:tray-.219,capacity:3}
export const popLanes=[.855,.749,.643]
export const ghosts={id:'car-ghost',job:'retail/ghost-cream-kiosk',name:'Ghost Cream',keywords:'snacks dessert soft serve ice cream',price:2,
  u:tray+.219,capacity:2}
export const frostStock=[pops,ghosts]
export const serve={u:tray,h:1.208,w:.211,height:.364,label:'Swirl a little ghost'}
export const payCar={u:terminal+.191*Math.sin(turn),h:1.237,w:.391,height:.411,till:'Snack Express'}
export const treats={x:express,y:0,z:0,yaw:0,front:.875,reach:2.4,
  slots:frostStock.map(({id,u})=>({id,u,h:1.199,w:.194,height:.361}))}
const stop={name:'Snack Express • Frost chest',x:express+tray,y:0,z:2.23,
  yaw:0,pitch:Math.atan2(serve.h-1.65,2.23-treats.front)}
const view={from:[express+1.042,1.418,1.886],to:[express+1.294,1.291,.775]}
export default {stop,view,brief:'Try the center sample on the frost chest. Choose a pop on the left or Ghost Cream on the right. The little green terminal takes payment for the whole basket.'}
