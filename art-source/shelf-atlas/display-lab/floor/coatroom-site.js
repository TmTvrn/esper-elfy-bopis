// Painted Rooms and Waxworks occupy the two halves of Vinyl Vault's
// 680 mm back shelf. The front vinyl assortment and endcaps stay in place.
import {STEP} from './curve.js'
const span=2.96,z=39.08,front=.651
export const benchY=.853
const ink='#171831',cream='#fff0cc',gold='#ffb036'

export function atelier({title,x,lining,edge,brief,items}){
  let side=-span/2
  const kits=items.map(item=>{
    const {job,width,mm:[w,h,d],lanes,rows,actions}=item
    const u=side+width/2,base=.639-h/1000,copies=[]
    side+=width
    for(let row=rows-1;row>=0;row--)for(let lane=0;lane<lanes;lane++)
      copies.push([u+(lane-(lanes-1)/2)*(w+13)/1000,base,.632-(d*.5+row*(d+8))/1000])
    return {...item,id:job.split('/')[1],folder:job.replace('/','__'),u,base,w,h,d,copies,
      capacity:copies.length,label:actions[0]}
  })
  const demos=kits.map(({u,width,label})=>({u,w:width-.006,label,h:1.39,height:1.153}))
  const stock=kits.map(({u,width,base,h,id})=>({u,w:width-.006,id,h:base+h/2000,height:h/1000+.147}))
  const bank={x,y:STEP,z,front,yaw:0,reach:2.712,slots:[...demos,...stock]}
  const stop={name:'Vinyl Vault • '+title,x,y:STEP,z:z+front+1.571,
    yaw:Math.atan2(-kits[1].u,1.571),pitch:Math.atan2(1.39-1.65,Math.hypot(kits[1].u,1.571))}
  const view={from:[x,STEP+1.244,z+2.36],to:[x,STEP+1.124,z+.426]}
  function build({box,label}){
    const block=(u,y,v,w,h,d,c)=>box(x+u,STEP+y,z+v,w,h,d,c)
    const tag=(text,u,y,v,w,h,c=cream)=>label(text,x+u,STEP+y,z+v,0,w,h,ink,c)
    block(0,1.219,.032,span,2.426,.055,lining)
    block(0,.103,.347,span,.205,.595,ink)
    block(0,.216,.347,span,.022,.6,gold)
    block(0,.752,.344,span,.154,.596,lining)
    block(0,.684,.344,span,.016,.607,edge)
    block(0,.841,.344,span,.024,.607,gold)
    block(0,2.084,.344,span,.065,.596,lining)
    block(0,2.042,.344,span,.021,.599,edge)
    block(0,2.243,.582,span,.257,.119,edge)
    tag(title.toUpperCase(),0,2.243,.644,span-.057,.218)
    for(const s of [-1,1]){
      block(s*(span/2-.022),1.145,.197,.042,2.16,.258,lining)
      block(s*(span/2-.022),1.145,.335,.043,2.16,.017,gold)
    }
    for(const {u,width,base,tone,name,price,sign} of kits){
      const h=base-.228
      block(u,.228+h/2,.371,width-.042,h,.537,lining)
      block(u,base-.01,.371,width-.05,.02,.542,tone)
      block(u,.139,.648,width-.017,.116,.008,tone)
      tag(name.toUpperCase()+'  $'+price,u,.139,.653,width-.032,.096)
      block(u,.756,.644,width-.033,.111,.008,tone)
      tag(sign,u,.756,.651,width-.053,.097,tone)
    }
  }
  return {stop,bank,view,kits,brief,build,lining,edge}
}
