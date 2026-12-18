// Each display has its own stack of claim cards on the rail below,
// so all six figures stay available to inspect.
import {cabinetWall} from './cabinet-wall.js'
import {STEP} from './curve.js'

const editions={
  seam_stalker:['Hushlurk','ZIP QUIETLY',515,0x271b50,0x8367c8,0x81f4ee],
  mab_milktooth:['Mab Milktooth','COUNT THE SHOES',558,0x541733,0xff6279,0xffbf66],
  apron_ghoul:['Tallowgob','WAVE BACK',446,0x39195b,0x9051bb,0xffd365],
  frill_gulper:['Mirebelly','SIX LEFT FEET',446,0x113940,0xc53a71,0xafffc3],
  maw_maiden:['Madame Devoura','MIND THE HEM',430,0x450d32,0xb32755,0xffbf61],
  ribcage_brute:['Gorehusk','THE RIBS LISTEN',514,0x302043,0xe45b37,0xffcb7c]
}

// Read the shelf poses directly, including the stagger between cartons.
// The hanger stop sits 26 mm ahead of the blister. Madame Devoura’s
// centre is 212.5 mm behind her window.
export const figures=[]
const skip=()=>{}
let front
cabinetWall.build({
  put:skip,ball:skip,label:skip,art:skip,box:skip,
  logo(key,u,h,v){if(key==='grins'&&h<2)front=v-.026},
  figure(model,u,h,v){
    if(!editions[model]||h>1.8)return
    if(model==='maw_maiden')front=v+.2125
    const [name,line,aperture,paper,accent,foil]=editions[model]
    const key=model==='mab_milktooth'?'mab':name.toLowerCase().replace(' ','-')
    const upper=h>1,bottom=upper ? .959 : .179
    figures.push({id:'grins-'+model,model,key,name,line,capacity:3,price:24,
      upper,u,h:upper ? .912 : .095,bottom,base:h-bottom,front,aperture,paper,accent,foil})
  }
})
const {x,z}=cabinetWall,y=cabinetWall.level*STEP,yaw=Math.PI
export const grinsBank={x,y,z,yaw,front:1.517,reach:1.95,
  slots:figures.map(({u,id,h,upper})=>({id,u,w:.626,h,height:upper ? .088 : .144}))}
const mab=figures.find(p=>p.key==='mab')
const stop={name:'Split Grins • Box office',x:x-mab.u,y,z:z-2.6,yaw,
  pitch:Math.atan2(mab.h-1.65,2.6-grinsBank.front)}
const view={from:[x-mab.u+.018,y+.99,z-2.86],to:[x-mab.u,y+.925,z-1.182]}
export default {stop,view,
  brief:'Choose Explore store. Press E on a figure to inspect it. Aim at the strip below its box and press E to take a set with a portrait card. Q visits Star Post.'}
