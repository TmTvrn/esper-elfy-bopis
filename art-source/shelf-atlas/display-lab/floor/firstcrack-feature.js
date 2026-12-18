// The five repeated 008-02 and 008-03 boxes under THE FIRST CRACK share
// a 3.689 m shelf. Four widths fit their eight new cartons and the peg.
import {STEP} from './curve.js'
import {oddleWall} from './oddle-wall.js'

export const deck=1068,base=344
const widths=[760,934,980,1015]
export const kits=[
  ['fuzzy-theory-plush-and-clip','Fuzzy Theory Plush & Clip',28,0xc9e742,'Ribbon twin'],
  ['baby-muscles-grip-rattle','Baby Muscles Grip Rattle',14,0xfe9267,'Wink'],
  ['nibbin-letter-board','Nibbin Letter Board',30,0x66d3ca,'Rock & Roll'],
  ['oddbean-learning-goods-slider-panel','Oddbean Learning Goods',36,0xffc048,'Slider panel']
].map(([id,name,price,trim,keywords],i)=>{
  const span=widths[i]
  const x=widths.slice(0,i).reduce((a,b)=>a+b,-1844.5)+span/2
  return {id,name,price,trim,keywords,x,span,capacity:2,
    w:i?417:329,h:i?538:330,d:227}
})
// The narrower targets follow the actual grip centers. The blue slider
// sits on the ascender of the b, the ribbed thumb beside the yellow e.
export const controls=[
  [['TUCK',492],['SWING',268]],
  [['SHAKE',934]],
  [['RINGS',344],['PRESS',250],['ROCK',386]],
  [['ROLL',172],['PUSH',255],['SLIDE',167],['PULL',421]]
].flatMap((row,i)=>{
  let x=kits[i].x-kits[i].span/2
  return row.map(([text,w],j)=>{
    const slot={text,i,j,u:(x+w/2)/1000,w:(w-4)/1000,h:1.337,height:.724}
    x+=w
    return slot
  })
})

const x=29.98,y=STEP*oddleWall.level,z=oddleWall.z-4.306,yaw=-Math.PI/2
export const nursery={x,y,z,yaw,front:1.59,reach:2.61,
  slots:kits.map(({id,x,span})=>({id,u:x/1000,w:(span-8)/1000,h:.582,height:.664}))}
const distance=3.373,run=distance-nursery.front
const {u,h}=controls[2]
const stop={name:'Oddle • The First Crack',x:x-distance,y,z,
  yaw:yaw-Math.atan2(u,run),pitch:Math.atan2(h-1.65,Math.hypot(u,run))}
const view={from:[x-3.343,y+1.205,z],to:[x-1.455,y+1.132,z]}
const brief='Choose Explore store. Press E to tuck the ribbon, shake the rattle, rock a letter or try a slider. Aim at the lower boxes to take a toy. Q visits Star Post.'
export default {stop,view,brief}
