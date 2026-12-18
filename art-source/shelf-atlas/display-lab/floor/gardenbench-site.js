// The nursery occupies the reverse of Attic bay 40. It has three separate
// stops, built on the same 670 mm shelf return and collision footprint.
// Coordinates are local to the rear board. Positive u points toward z=0.
import {STEP} from './curve.js'

const x=20.104,y=2*STEP,z=6,yaw=Math.PI/2,front=.649
export const stockY=.226,demoY=.872
const pine='#103f39',dark='#0b2630',gold='#e79533',honey='#ffcb62',cream='#fff2c8'

function shelf({box,label},{u,width,tone,sign,name,price}){
  const block=(v,h,d,H,w,c)=>box(x+v,y+h,z-u,d,H,w,c)
  const title=(text,v,h,H,bg,fg)=>label(text,x+v,y+h,z-u,yaw,width-.039,H,bg,fg)
  block(.313,.065,.611,.13,width,dark)
  block(.325,.185,.63,.082,width,pine)
  block(.013,1.26,.022,2.384,width,pine)
  block(.052,1.548,.018,1.559,width-.036,dark)
  block(.333,.807,.64,.13,width,pine)
  block(.347,.866,.606,.012,width-.013,tone)
  block(.322,1.948,.617,.045,width,pine)
  block(.375,1.919,.491,.012,width-.069,tone)
  for(const side of [-1,1]){
    const l=z-u+side*(width/2-.015)
    box(x+.088,y+1.106,l,.066,1.747,.021,gold)
    box(x+.123,y+1.841,l,.008,.134,.018,cream)
  }
  block(.645,.174,.02,.093,width-.005,gold)
  title(name.toUpperCase()+'  $'+price,.659,.174,.071,dark,cream)
  block(.651,.805,.018,.102,width-.005,tone)
  title(sign,.663,.805,.08,dark,tone)
}
export function nurserySection({title,brief,start,focus,items,at=1.29,rise=78}){
  let edge=start
  const kits=items.map(([folder,name,price,w,h,d,width,tone,sign,keywords,actions,n=1])=>{
    const id=folder.split('__')[1],u=edge+width/2
    edge+=width
    // Expose the back row only after the aisle-side box has been taken.
    const copies=[],deep=Math.floor(618/(d+8))
    for(let row=deep-1;row>=0;row--)for(let i=0;i<n;i++)
      copies.push([u+(i-(n-1)/2)*(w+9)/1000,stockY,front-.006-(d/2+row*(d+8))/1000])
    return {id,job:folder.replace('__','/'),folder,name,price,w,h,d,u,width,tone,sign,keywords,label:actions[0],actions,copies,capacity:copies.length}
  })
  const demos=kits.map(({u,width,label})=>({u,w:width-.008,h:1.248,height:.97,label}))
  const sales=kits.map(({u,width,h,id})=>({u,w:width-.008,h:stockY+h/2000,height:h/1000+.104,id}))
  const bank={x,y,z,yaw,front,reach:2.47,slots:[...demos,...sales]}
  const center=(start+edge)/2,span=edge-start,dx=1.306,dz=kits[focus].u-center
  const stop={name:'Stillgrove • '+title,x:x+front+dx,y,z:z-center,
    yaw:Math.atan2(dx,dz),pitch:Math.atan2(at-1.65,Math.hypot(dx,dz))}
  const view={from:[x+front+1.234,y+1.192,z-center],to:[x+front-.22,y+.997,z-center]}
  function build(api){
    for(const kit of kits)shelf(api,kit)
    const {box,label}=api
    box(x+.061,y+2.341,z-center,.074,.339,span-.006,pine)
    box(x+.129,y+2.345,z-center,.066,.269,span-.042,gold)
    label(title.toUpperCase(),x+.169,y+2.345,z-center,yaw,span-.085,.223,dark,cream)
    for(const h of [.12,.731,1.957])
      box(x+.632,y+h,z-center,.018,.019,span-.009,honey)
  }
  return {kits,bank,stop,view,build,brief,rise}
}
