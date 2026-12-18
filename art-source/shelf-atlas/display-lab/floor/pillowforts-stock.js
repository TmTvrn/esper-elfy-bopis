import {Float32BufferAttribute,Group,InstancedMesh,Matrix4} from 'three'
import {bake,part} from './wonder.js'
import {box,mold,pin,put} from './toy-workshop.js'
import {cream,navy,plum,sun,tile} from './firstcrack-parts.js'
import {cozy,deck,kits} from './pillowforts-feature.js'
import {packPrint,shelfSigns} from './pillowforts-art.js'

const berry=0x7f3752,wine=0x481835,grape=0x302041
const covers=[0x232339,0xc289b6,0xecad56,0x1f2238,0x4d1c28]
function carton(i){
  const {w,h,d,trim}=kits[i],g=new Group()
  part(g,box,covers[i],0,h/2,-(d+1)/2,w-2,h,d-1)
  for(const s of [-1,1]){
    const x=s*(w/2-.9)
    part(g,box,trim,x,h/2,-d/2,1.1,h-12,d-7)
    part(g,box,covers[i],x,h/2,-d/2,1.4,h*.8,d*.71)
    for(let j=-2;j<=2;j++)part(g,box,trim,x,h/2+j*22,-d/2,1.8,10,38).rotation.x=-.61
    part(g,box,trim,0,h-1,-d/2+42*s,w-41,2,19)
    part(g,box,trim,0,h/2+s*(h/2-1),-d/2,w-3,2,d)
  }
  return [bake(g).geometry,packPrint(i)]
}

// Use the pouch's actual gusset depth. Fold both skins down the sides
// into the narrow heat seals, with the print following the same bulge.
function pouch(i){
  const {w,h,d,trim}=kits[i],g=new Group()
  const geom=packPrint(i)
  const xs=[0,8,28,66,w/2,w-66,w-28,w-8,w]
  const ys=[0,27,87,h*.56,h-44,h-10,h]
  const depth=(x,y)=>Math.min(.96,Math.max(0,(Math.min(x,w-x)-8)/49))*
    Math.min(1,.36+y/83,Math.max(0,(h-10-y)/60))+.04
  const out=(x,y)=>.48*d*(1-depth(x,y))+.02*d
  const [a,b,c]=geom.attributes.uv.array
  const uv=[],pos=[],index=[]
  for(const [j,y] of ys.entries())for(const [k,x] of xs.entries()){
    const q=j*xs.length+k
    const v=y/h
    pos.push(x-w/2,y,-out(x,y))
    uv.push(a+(c-a)*x/w,b+(geom.attributes.uv.getY(2)-b)*v)
    if(j&&k)index.push(q-xs.length-1,q-xs.length,q,q-xs.length-1,q,q-1)
  }
  geom.setAttribute('position',new Float32BufferAttribute(pos,3))
  geom.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geom.setIndex(index)
  geom.computeVertexNormals()
  const back=geom.clone(),coords=back.attributes.position
  for(let j=0;j<coords.count;j++)coords.setZ(j,-d-coords.getZ(j))
  back.setIndex(index.slice().reverse())
  back.computeVertexNormals()
  part(g,back,covers[i],0,0,0)
  for(const s of [-1,1])part(g,box,trim,s*(w/2-4),h/2,-d/2,8,h,3)
  part(g,box,trim,0,h-5,-d/2,w,10,3)
  part(g,box,covers[i],0,4,-d/2,w-63,8,d)
  return [bake(g).geometry,geom]
}

function furniture(root,mat,art){
  const shell=new Group()
  // A low toe kick, two solid ledges and a tall quilted headboard.
  tile(shell,wine,0,1310,170,4798,2598,76,56)
  part(shell,box,grape,0,70,453,4718,140,614)
  for(const y of [143,865]){
    part(shell,box,wine,0,y,517,4795,115,665)
    part(shell,box,grape,0,y,832,4795,111,42)
    for(const s of [-1,1])part(shell,box,sun,0,y+56*s,520,4795,4,665)
  }
  const panels=[0x60375c,0xdd9aaa,0x7db7bb,0x221e48,0x432044]
  // The window is immediately behind this cabinet. Keep a dark return
  // behind each lamp aperture as the shopper crosses the aisle.
  for(const side of [-1,1]){
    part(shell,box,side===1?panels[4]:panels[0],2385*side,923,441,24,1444,484)
    part(shell,box,wine,2385*side,923,690,26,1444,18)
  }
  for(const [i,{x,span,trim,base}] of kits.entries()){
    // The pair of lamps needs the full depth and a deeper toe recess.
    part(shell,box,panels[i],x,492,216,span-25,605,21)
    part(shell,box,panels[i],x,1280,220,span-25,737,25)
    part(shell,box,berry,x,(200+base)/2,507,span-21,base-200,610)
    part(shell,box,trim,x,base-8,501,span-13,16,632)
    part(shell,box,trim,x,deck-4,512,span-11,8,650)
    for(const side of [-1,1]){
      const u=x+(span/2-18)*side
      for(const y of [143,865])part(shell,pin,trim,u,y,853,8,8,5)
      part(shell,box,trim,u,1275,233,21,699,17)
    }
    if(i!==4)for(let j=-5;j<=5;j++)part(shell,box,cream,x+56*j,base-50,813,27,6,5)
  }
  const last=kits[4]
  part(shell,box,last.trim,last.x,865,853,6,66,4)
  // Both big signs use their original proportions. Leave a break over
  // the right stack where the old Cozy Construct crest and boxes fit.
  tile(shell,plum,-1595,2116,302,1574,979,199,82)
  tile(shell,wine,0,2116,302,1685,979,199,68)
  tile(shell,berry,1610,2116,302,1546,979,199,82)
  for(const [,x,w,h] of cozy){
    part(shell,box,navy,x*1000,1710+500*h,497,w*1000+9,h*1000+5,202)
    part(shell,box,cream,x*1000,1710+500*h,598,w*1000+6,h*1000+3,3)
  }
  part(shell,box,cream,1612,1685,462,1548,50,437)
  part(shell,box,sun,1612,1685,685,1548,25,9)
  for(let i=-12;i<=12;i++)for(const x of [-1595,1610])
    part(shell,box,cream,x+i*53,2560,402,32,8,5)
  const frame=mold(root,shell,mat,'Pillow Forts • cabinet')
  put(frame,shelfSigns(),art,'Pillow Forts • labels')
}

export function inventory(root,mat,art){
  furniture(root,mat,art)
  const stock=new Map()
  for(const [i,p] of kits.entries()){
    const bodies=p.d===113.5?pouch(i):carton(i)
    const layers=bodies.map((geo,j)=>{
      const m=new InstancedMesh(geo,j?art:mat,p.capacity)
      m.name=p.id+(j?' • print':'')
      for(let n=0;n<p.capacity;n++){
        const x=p.x+(n-(p.capacity-1)/2)*(p.w+18)
        m.setMatrixAt(n,new Matrix4().makeTranslation(x,p.base,805))
      }
      m.computeBoundingSphere()
      root.add(m)
      return m
    })
    stock.set(p.id,layers)
  }
  return (id,n)=>{for(const m of stock.get(id))m.count=n}
}
