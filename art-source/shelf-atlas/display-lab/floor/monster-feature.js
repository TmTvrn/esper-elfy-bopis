// Three small experiments share the existing lower Monster Maker shelf.
// The pose, shop targets and artwork all use the Gloop Lab wall's +Z frame.
import {gooSite} from './goowells-feature.js'

export const deck=.181
export const letter=-4.439,press=-3.554,pond=-2.574
export const actions=[
  {u:letter,w:.479,h:.403,height:.611,label:'Snap on a crest'},
  {u:press,w:.584,h:.403,height:.611,label:'Press a spiral'},
  {u:pond,w:.444,h:.403,height:.611,label:'Catch a dew drop'}
]
function item(id,name,tag,price,u,w,copies){
  return {id,name,tag,price,u,w,copies,capacity:copies.length}
}
export const letters=item('mutation-station','Mutation Station','BUILD THE A',17,-4.913,.451,
  [1.365,1.127].map(z=>[0,deck,z]))
export const dough=item('mondomold','Mondomold','DOUGH',8,-4.023,.336,
  [1.2,.889].flatMap(z=>[[0,deck,z],[0,deck+.2,z]]))
export const pouches=item('swamp-club','Swamp Club','SWAMP CLUB',5,-3.029,.449,
  [0,1].flatMap(i=>[0,-.138,.138].map(x=>[x,deck+.149*i,1.338-.068*i])))
export const products=[letters,dough,pouches]
const cash=products.map(({id,u,w})=>({id,u,w,h:.403,height:.611}))
export const maker={...gooSite,reach:2.56,front:1.389,slots:[...actions,...cash]}
const {x,z,yaw}=gooSite
const offset=.386,aisle=3.145-maker.front
const stop={name:'Gloop Lab • Monster Maker',x:x-letter-offset,y:0,z:z-3.145,
  yaw:yaw+Math.atan2(offset,aisle),pitch:Math.atan2(.403-1.65,Math.hypot(aisle,offset))}
const view={from:[19.751,.493,43.287],to:[19.736,.388,44.76]}
const brief='Choose Explore store. Try E on the orange A, spiral press or mist catcher. Aim at the packages to take home a kit, tub or pouch. Q visits Star Post.'
export default {stop,view,brief}

// One shared texture. The carton uses all six panels at three-quarter
// resolution. The dough tub has a new editable raised word on its front.
export const tiles={
  sleeve:[0,0,1536,1314],top:[1556,8,480,480],back:[1556,512,480,325],
  mark:[1556,866,476,315],bag:[8,1324,504,672],reverse:[524,1324,504,672],
  gusset:[1040,1324,504,336],title:[1040,1672,668,338]
}
export const cartonTiles={
  left:[8,8,363,860],front:[387,8,666,860],right:[1069,8,363,860],
  back:[8,884,666,860],top:[690,884,666,363],bottom:[1372,884,666,363]
}

export function makerShelf({box,label,put}){
  const plum='#31154c',ink='#170b2a',mint='#62ffdb',cream='#fff5cf'
  const colors=['#ffac2d','#ff71ba','#c2f425']
  // Flush between the two existing brackets. Original dome kit remains
  // in the leftmost slot and the giant specimen keeps its bell jar above.
  box(-3.743,.135,1.008,2.798,.092,.784,plum)
  box(-3.743,.174,1.009,2.798,.014,.784,ink)
  for(const [i,{u,w,tag,price}] of products.entries()){
    const c=colors[i],v=actions[i].u,d=actions[i].w,word=['SNAP','PRESS','CATCH'][i]
    for(const [a,b,txt,bg,fg] of [[u,w,tag+'  $'+price,c,cream],[v,d,word,mint,mint]]){
      box(a,.137,1.416,b,.081,.028,bg)
      label(txt,a,.137,1.435,0,b-.014,.065,ink,fg)
      box(a,.466,.627,b,.554,.083,ink)
      box(a,.731,.684,b-.015,.012,.029,bg)
    }
    for(const s of [-1,1])box(u+s*(w/2-.004),.187,1.105,.008,.012,.534,c)
    box(u,.19,1.376,w-.026,.018,.01,c)
    box(v,.197,1.131,d-.009,.032,.504,plum)
    box(v,.216,1.131,d-.018,.006,.497,c)
    box(v,.222,1.131,d-.033,.006,.483,ink)
  }
  // The second row stands above the first, with its own crimped header
  // under the mossy Swamp Club sign.
  box(pouches.u,.2555,1.264,.414,.149,.075,plum)
  box(pouches.u,.324,1.268,.414,.012,.073,ink)
  box(pouches.u,.599,1.193,.444,.284,.033,plum)
  box(pouches.u,.599,1.214,.434,.273,.009,ink)
  // A pressure light above the letter station and a little spray nozzle
  // just high enough to clear the turning carousel.
  for(const s of [-1,1]){
    box(letter+s*.211,.445,1.07,.016,.419,.026,plum)
    put('bulb',letter+s*.211,.66,1.07,.042,.042,.042,mint)
  }
  for(const [h,d,c] of [[.7505,.089,plum],[.729,.062,mint],[.708,.031,ink]])
    put('rod',pond,h,1.305,d,.023,d,c)
}
