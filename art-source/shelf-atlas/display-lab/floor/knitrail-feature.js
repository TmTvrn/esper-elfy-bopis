// Attic front glass, across from Dress Circle. Keep the two Odd Orchid
// sweaters side by side, each with its own folded copies and receipt line.
import {STEP} from './levels.js'

const orchid='retail__odd-orchid-apparel'
export const kits=[
  ['gear__basement-ufo-star-jacket','Basement UFO Star Jacket',36,751,0xd2fe19,'saucer reversible lime turned cuff'],
  ['gear__cloudberry-rain-loop-cape','Cloudberry Rain Loop Cape',32,733,0xffcd11,'rainbow hood soundstones drops'],
  [orchid,'Odd Orchid Sorbet Sweater',28,771,0xd4f73b,'pink lime stripes beaded braid drawstrings'],
  [orchid,'Odd Orchid Heart Sweater',28,761,0xffabd5,'cobalt ribbed ivory split collar'],
  ['retail__bohemian-blends-hangtag','Bohemian Blends Wrap',30,757,0xff741b,'hangtag tangerine violet spiral magenta cuff'],
  ['retail__velvet-zip-letter-pockets','Velvet Zip Letter Pockets',16,665,0x46e9c9,'VEX clip on token'],
  ['toys__packier-expedition-pack','Packier Expedition Pack',38,662,0xff801f,'orange trail pouch buckle backpack']
].map(([key,name,price,span,trim,keywords],i,rows)=>{
  const x=rows.slice(0,i).reduce((v,row)=>v+row[3],-2550)+span/2
  const id=key.split('__')[1]+(key===orchid?i===2?'-sorbet':'-heart':'')
  return {id,key,name,price,capacity:2,span,x,trim,keywords}
})
export const rail={x:-15.47,y:STEP*2,z:0,yaw:0,front:.866,reach:3.21,
  slots:kits.map(({id,x,span})=>({id,u:x/1000,w:(span-8)/1000,h:.422,height:.664}))}
const cues=['SLIDE STAR','RAIN','PULL CORDS','UNCLASP','TURN CUFF','CLIP V','BUCKLE']
// The hangers sit slightly behind the front of the rail. Project the
// outer edges onto the ticket strip so the two end pieces can still be
// tried from the centre aisle without stealing a neighbour's prompt.
export const samples=kits.map(({x,span},i)=>({
  cue:cues[i],u:x*.000963,w:(span-8)*.000963,h:1.349,height:1.159
}))
const {x,y}=rail
const run=1.999,{u,h}=samples[3]
const stop={name:'Dress Circle • Knit rail',x,y,z:rail.front+run,
  yaw:-Math.atan2(u,run),pitch:Math.atan2(h-1.65,Math.hypot(u,run))}
const view={from:[x,y+1.369,3.272],to:[x,y+1.585,.51]}
const brief='Choose Explore store. Press E on a hanging sample to try it. Aim below the rail to take one home. Dress Circle continues to the left.'
function build({solid}){
  solid(stop.name,x-2.55,x+2.55,.15,1.04,y,y+3.53)
}
export default {stop,view,brief,build}
