// The main Palace Charms rack faces the vanity. These are its existing
// three rear ledges, viewed from the far aisle. Local zero is the face
// of its recessed core, with 175 mm of deck in front of it.
import {STEP} from './levels.js'

const yaw=.31,c=Math.cos(yaw),s=Math.sin(yaw)
const x=-14.36+.267*c+.863*s,z=20.55-.267*s+.863*c,y=STEP*2
export const kits=[
  ['gear__blinkcase-orbit-charm','blinkcase Orbit Charm',12,437,120,200,30,3,0xff8be2,'zip case stars planet confetti'],
  ['studies__static-bloom-ear-cuffs','Static Bloom Ear Cuffs',18,429,120,200,30,3,0xdaf525,'chrome lime fins gold dial'],
  ['gear__clink-club-chime-bracelet','Clink Club Chime Bracelet',16,463,200,200,80,2,0x4bffdd,'music mix a chime stars hearts bolts'],
  ['gear__charmstorm-letter-studio','Charmstorm Studio',22,546,300,200,80,2,0xe798fb,'letter beads cord cuff'],
  ['toys__loopie-charm-stand','Loopie Charm Stand',14,425,181,238,74,2,0xffc578,'bag chain pink snap spiral'],
  ['retail__velvet-comet-orbit-pouch','Velvet Comet Pouch',20,466,201,252,91,2,0xff9ab9,'hidden pocket zipper orbit star']
].map(([key,name,price,span,w,h,d,capacity,trim,keywords],i,rows)=>{
  const x=rows.slice(0,i).reduce((v,r)=>v+r[3],-1383)+span/2
  return {id:key.split('__')[1],key,name,price,keywords,span,w,h,d,capacity,trim,x}
})
export const back={x,y,z,yaw,front:.158,reach:2.025,
  slots:kits.map(({id,x,span})=>({id,u:x/1000,w:(span-8)/1000,h:.354,height:.509}))}
const prompts=['SWING','DIAL','CHIME','THREAD','CLIP','UNZIP']
export const controls=kits.map(({x,span},i)=>({text:prompts[i],u:x/1000,w:(span-8)/1000,h:.973,height:.721}))
const {u,h}=controls[2],run=1.227
const world=(height,at)=>[x+s*at,y+height,z+c*at]
const [px,,pz]=world(0,back.front+run)
const stop={name:'Palace Charms • Charm bar',x:px,y,z:pz,
  yaw:yaw-Math.atan2(u,run),pitch:Math.atan2(h-1.65,Math.hypot(run,u))}
const view={from:world(1.038,1.493),to:world(.944,.115)}
const brief='Choose Explore store. Press E to try a charm. Tap again to change the chime or light another fin. Aim at the bottom row to buy a kit.'
export default {stop,view,brief}
