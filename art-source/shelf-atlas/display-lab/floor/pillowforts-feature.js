// Front wall of the Attic. Leave 2.10 m behind the assembled sofa.
// The lower shelf holds five kinds of stock and the empty top right
// corner carries four existing Cozy Construct fronts from atlas 040.
import {STEP} from './levels.js'

export const deck=924
const widths=[904,928,1030,914,1024]
export const kits=[
  ['toys','phantom-picnic-pouch','Phantom Picnic',22,250,330,227,3,0xfcb4ce,'Guests for Two checked mat zipper saucers'],
  ['toys','plushtosh-pillow-wrap','Plushtosh Pillow Wrap',18,338,330,113.5,2,0xc9c7f5,'lavender cuddle heart'],
  ['studies','snugbug-nook','Snugbug Home',26,338,330,113.5,2,0xffbd53,'nook nap cushions'],
  ['toys','peppermoon-crescent-light','Peppermoon Crescent Light',24,400,323,200,2,0xff8799,'pull star velvet reading light'],
  ['gear','bloblight-lamp-pair','BlobLight Lamp Pair',32,428,533,300,2,0x74e6fc,'amber blue two pools night lights']
].map(([area,id,name,price,w,h,d,capacity,trim,keywords],i)=>{
  const span=widths[i],x=widths.slice(0,i).reduce((a,b)=>a+b,-2400)+span/2
  return {key:area+'__'+id,id,name,price,keywords,trim,w,h,d,capacity,x,span,base:i===4?222:329}
})
// Project the two saucers and the two lamp bodies onto the lip from
// the middle of the aisle. They sit farther back than the cushions.
// This keeps the right saucer and blue lamp on their own controls.
const cuts=[-2400,-1307,-568,462,1376,1794,2400]
export const controls=kits.flatMap(({x,span},i)=>{
  const texts=[['ZIP / STACK'],['HUG'],['PEEK'],['PULL STAR'],['AMBER','BLUE']][i]
  return texts.map((text,j)=>{
    const a=cuts[i+j],b=cuts[i+j+1]
    const cue=(x-span/2+span*(j+.5)/texts.length)/1000
    return {i,j,text,cue,u:(a+b)/2000,w:(b-a-12)/1000,h:1.236,height:.826}
  })
})
export const wall={x:14.92,y:2*STEP,z:0,yaw:0,front:.797,reach:2.845,
  slots:kits.map(({id,x,span})=>({id,u:x/1000,w:(span-12)/1000,h:.436,height:.68}))}
const {x,y}=wall
const {u,h}=controls[2],run=1.41
const stop={name:'Pillow Forts • Night lights and cushions',x,y,z:wall.front+run,
  yaw:-Math.atan2(u,run),pitch:Math.atan2(h-1.65,Math.hypot(u,run))}
const view={from:[x,y+1.248,2.87],to:[x,y+1.323,.458]}
const brief='Choose Explore store. Press E on the picnic, cushions or lamps to try them. Aim lower for a package. Find Pogoform behind you and the Cuddle Corner window on your right.'

export const cozy=[
  ['040-04',1.034,.316,.377],['040-05',1.32,.22,.377],
  ['040-06',1.565,.232,.377],['040-07',2.015,.622,.34]
]
function build({solid,art,logo}){
  solid(stop.name,x-2.4,x+2.4,.12,.86,y,y+2.615)
  for(const [id,u,w,h] of cozy)art(id,x+u,y+1.71+h/2,.612,0,w,h)
  logo('cozy',x+1.606,y+2.351,.421,0,1.217,.41)
}
export default {stop,view,brief,build}
