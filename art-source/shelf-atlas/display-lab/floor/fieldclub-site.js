// Two banks share the Loop's front wall. Each has its own stop, search
// entries, collision body and take-home stock, with +Z toward the aisle.
import {STEP} from './curve.js'

export const deck=.856
const front=1.176,ink='#122044',teal='#0a535b',gold='#ffb130',cream='#fffada',red='#d14927'

export function outfitters({title,left,focus,brief,items}){
  const span=items.reduce((a,b)=>a+b.width,0),x=left+span/2
  let edge=-span/2
  const kits=items.map(item=>{
    const {job,width,mm:[w,h,d],format,lanes,rows,actions}=item
    const id=job.split('/')[1],folder=job.replace('/','__')
    const u=edge+width/2
    edge+=width
    const base=.642-h/1000-(format==='tab'?.032:0),copies=[]
    const sockets=Array.from({length:lanes},(_,i)=>u+(i-(lanes-1)/2)*(w+12)/1000)
    for(let row=rows-1;row>=0;row--)
      for(const lane of sockets)copies.push([lane,base,front-.023-(d/2+row*(d+12))/1000])
    return {...item,u,w,h,d,id,folder,sockets,base,copies,capacity:copies.length,label:actions[0]}
  })
  const demos=kits.map(({u,width,label})=>({label,u,w:width-.007,h:1.315,height:.968}))
  const sales=kits.map(({id,u,width,base,h})=>({id,u,w:width-.007,h:base+h/2000,height:h/1000+.135}))
  const bank={x,y:STEP,z:0,front,yaw:0,reach:2.66,slots:[...demos,...sales]}
  const dx=-kits[focus].u,dz=1.536
  const stop={name:'Adventure Club • '+title,x,y:STEP,z:front+dz,yaw:Math.atan2(dx,dz),
    pitch:Math.atan2(1.315-1.65,Math.hypot(dx,dz))}
  const view={from:[x,STEP+1.292,2.699],to:[x,STEP+1.053,.836]}
  function build({box,label,solid,opaqueBack=box}){
    solid(stop.name,left,left+span,.13,1.19,STEP,STEP+2.282)
    const rail=(u,h,z,w,H,d,c)=>box(x+u,STEP+h,z,w,H,d,c)
    const tag=(t,u,h,z,w,H,c=cream)=>label(t,x+u,STEP+h,z,0,w,H,ink,c)
    opaqueBack(x,STEP+1.134,.184,span,2.266,.106,ink)
    rail(0,.079,.644,span,.158,1.016,teal)
    rail(0,.172,.653,span,.028,1.046,gold)
    rail(0,.424,.284,span,.504,.095,teal)
    rail(0,.765,.658,span,.15,1.04,ink)
    rail(0,.848,.658,span,.016,1.042,gold)
    rail(0,.679,.658,span,.022,1.04,red)
    rail(0,1.983,.594,span,.068,.884,teal)
    rail(0,2.126,.943,span,.29,.072,red)
    rail(0,2.13,1.009,span-.072,.223,.068,gold)
    tag(title.toUpperCase(),0,2.13,1.046,span-.099,.193)
    for(const s of [-1,1]){
      rail(s*(span/2-.012),1.119,.496,.022,2.199,.651,teal)
      rail(s*(span/2-.012),1.12,.827,.022,2.2,.014,gold)
    }
    for(const {u,width,name,price,tone,sign,sockets,base,format} of kits){
      rail(u,.419,.35,width-.023,.471,.035,ink)
      const card=format==='hole'||format==='tab',pack=format==='hang'
      if(card||pack){
        for(const p of sockets){
          const h=pack?.608:.629
          rail(p,h,.75,.009,.009,.804,gold)
          rail(p,h,1.152,.018,.018,.007,red)
        }
      }else{
        rail(u,(base+.186)/2,.769,width-.017,base-.186,.791,teal)
        rail(u,base-.007,1.159,width-.025,.014,.01,tone)
      }
      rail(u,.113,1.159,width-.008,.102,.021,tone)
      tag(name.toUpperCase()+'  $'+price,u,.113,1.171,width-.023,.081)
      rail(u,.765,1.181,width-.036,.107,.01,tone)
      tag(sign,u,.765,1.188,width-.048,.091,tone)
    }
  }
  return {kits,bank,stop,brief,view,build}
}
