import {Group,InstancedMesh,Matrix4} from 'three'
import {bake,part} from './wonder.js'
import {ball,box,mold,pin,put} from './toy-workshop.js'
import {base,controls,deck,kits} from './firstcrack-feature.js'
import {cartonPrint,emblem,labels} from './firstcrack-art.js'
import {berry,blue,cream,navy,ocean,peach,plum,rose,sky,tile} from './firstcrack-parts.js'

const paper=[0x332738,cream,cream,0xffe7b8],corner=[plum,navy,blue,berry]
function carton(i){
  const {w,h,d,trim}=kits[i],g=new Group()
  part(g,box,paper[i],0,h/2,-(d+1)/2,w-4,h,d-1)
  for(const s of [-1,1]){
    part(g,box,corner[i],0,h/2+s*(h/2-3),-d/2,w,5,d)
    part(g,box,corner[i],s*(w/2-1.6),h/2,-d/2,1.6,h-6,d)
    part(g,box,paper[i],s*(w/2-.68),h/2,-d/2,.52,h-58,d-25)
    for(let j=-1;j<=1;j++){
      part(g,box,j?trim:corner[i],s*(w/2-.2),h/2+j*47,-d/2,.4,24,d*.54).rotation.x=-.44
    }
    part(g,box,trim,0,h-.8,-d/2+s*63,w-57,1.5,31)
  }
  return bake(g).geometry
}

function frame(root,mat,art){
  const g=new Group()
  for(const [y,h,depth] of [[base,571,1304],[deck,650,1410]]){
    // Step the underside over the original pink ledge and its 22 mm tags.
    part(g,box,sky,0,y-51,(depth+1623)/2,3684,102,1623-depth)
    if(y===deck)part(g,box,sky,0,y-9.5,1357,3684,19,106)
    part(g,box,navy,0,y-51,1628,3684,102,23)
    for(const [i,p] of kits.entries()){
      const {x,span,trim}=p
      part(g,box,[0x432557,0xffdab7,0xb9e3f0,0xffc17f][i],x,y+h/2,1311,span-4,h,16)
      for(const s of [-1,1]){
        part(g,box,trim,x,y-51+s*48,1640,span-9,5,3)
        part(g,pin,trim,x+s*(span/2-16),y-51,1640,7,7,4)
      }
      for(let j=-3;j<=3;j++)
        part(g,box,j%2?cream:navy,x+44*j,y+h-18,1320,29,5,2)
    }
    for(const {x,span} of kits)part(g,box,cream,x-span/2+5,y+h/2,1325,8,h,35)
  }
  for(let j=1;j<controls.length;j++){
    const p=controls[j]
    if(controls[j-1].i===p.i)
      part(g,box,kits[p.i].trim,(p.u-p.w/2)*1000-2,deck-48,1640,5,49,3)
  }
  // The Fuzzy Theory pair is shorter. The wide, stitched swatch hangs
  // above its cartons and carries the original two rows of pile letters.
  const {x}=kits[0]
  tile(g,plum,x,792,1403,668,203,52,38)
  for(const s of [-1,1]){
    for(let j=-1;j<=1;j++)part(g,ball,[ocean,peach,rose][j+1],x+s*254,792+j*46,1428,16)
    part(g,box,navy,x+s*137,793,1350,33,112,73)
  }
  const body=mold(root,g,mat,'First Crack • nursery shelf')
  put(body,labels(),art,'First Crack • labels')
  put(body,emblem(0,403),art,'Fuzzy Theory • stitch patch',x,792,1430)
}

export function inventory(root,mat,art){
  frame(root,mat,art)
  const stock=new Map()
  for(const [i,p] of kits.entries()){
    const layers=[carton(i),cartonPrint(i)].map((geo,j)=>{
      const m=new InstancedMesh(geo,j?art:mat,p.capacity)
      m.name=p.id+(j?' • print':'')
      const placement=new Matrix4()
      for(let k=0;k<p.capacity;k++)
        m.setMatrixAt(k,placement.makeTranslation(p.x+(k-.5)*(p.w+14),base,1636))
      m.computeBoundingSphere()
      root.add(m)
      return m
    })
    stock.set(p.id,layers)
  }
  return (id,n)=>{for(const m of stock.get(id))m.count=n}
}
