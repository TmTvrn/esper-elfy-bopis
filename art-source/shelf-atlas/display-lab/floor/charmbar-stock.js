// Fit to the original rack's 513 mm spacing. No second floor footprint.
import {Group,InstancedMesh,Matrix4} from 'three'
import {bake,part} from './wonder.js'
import {ball,box,pin,put,mold,relief,rounded,star} from './toy-workshop.js'
import {tile} from './firstcrack-parts.js'
import {chrome,colors,cyan,glass,gold,ivory,lemon,lilac,plum,
  ring,rose,wine,wire} from './charmbar-parts.js'
import {kits} from './charmbar-feature.js'
import {labels,packFace} from './charmbar-art.js'

const fields=[0x241653,0x0d123c,0x09404c,0x410d5c,0xffe4bd,0x46092a]
const pegHeight=532
const slot=i=>i===2?187.35:219.35
function at(i,n){
  const {x,capacity,w}=kits[i]
  if(i===3)return [x,185+201*n,155]
  const u=x+(n-(capacity-1)/2)*(w+12)
  if(i<3)return [u,pegHeight-slot(i),i===2?76:112]
  return [u,185,155]
}

function display(root,mat,art){
  const g=new Group()
  const sheet=labels()
  for(const [i,{x,span,trim,capacity}] of kits.entries()){
    const tint=fields[i]
    tile(g,tint,x,409,11,span-9,429,18,19)
    tile(g,tint,x,920,11,span-9,434,18,27)
    tile(g,tint,x,1433,20,span-9,428,36,48)
    for(const y of [149,662]){
      tile(g,plum,x,y,198,span-4,62,8,10)
      for(const s of [-1,1])part(g,pin,trim,x+(span*.5-12)*s,y,202,4,4,3)
    }
    if(i<3)for(let n=0;n<capacity;n++){
      const [u,,depth]=at(i,n)
      part(g,pin,gold,u,pegHeight,depth/2,4.5,4.5,depth+26)
      part(g,ball,ivory,u,pegHeight,depth+17,8,6,7)
      part(g,pin,chrome,u,pegHeight,24,13,13,11)
    }
    // A string of gold running under the maker's name connects the
    // full set across this ledge. Each section wears a different charm.
    const radius=span*.5-32
    const chain=[[-radius,1593],[-radius+14,1379],[-radius*.53,1342],[0,1322],
      [radius*.53,1342],[radius-14,1379],[radius,1593]]
    wire(g,gold,chain.map(([u,h])=>[x+u,h,42]),3,42)
    for(const s of [-1,1]){
      part(g,ball,gold,x+radius*s,1593,42,10)
      for(let j=0;j<3;j++)part(g,ball,colors[(i+j)%4],x+s*(33+j*19),1325+j*3.8,47,8)
    }
    ring(g,gold,x,1313,49,9,3)
    if(i===0){
      part(g,ball,rose,x,1275,61,26)
      ring(g,chrome,x,1275,61,42,3,1,.34).rotation.z=.28
    }else if(i===1){
      wire(g,lemon,[[x+19,1309,55],[x-20,1278,55],[x+14,1271,55],[x-12,1243,55]],6)
    }else if(i===2)part(g,relief(star(29),9,4),cyan,x,1270,51)
    else if(i===3)ring(g,lilac,x,1273,53,21,12)
    else if(i===4){
      ring(g,rose,x-14,1278,54,21,7).rotation.y=.56
      ring(g,cyan,x+13,1271,55,21,7).rotation.y=-.43
    }else{
      part(g,ball,rose,x,1283,55,19)
      for(const j of [-1,0,1])wire(g,rose,[[x,1283,55],[x-22,1275+j*7,51],[x-44,1250+11*j,55]],4)
    }
  }
  const body=mold(root,g,mat,'Charm bar • velvet liners')
  put(body,sheet,art,'Charm bar • marks and tickets')
}

// The two 120 mm cards extend into a 36 mm tab. The wide chime card has
// its euro slot in the face instead. Cut through both sides of the card.
function blister(i){
  const {w,h,d,trim}=kits[i]
  const g=new Group(),height=h+(i===2?0:36)
  const shape=rounded(0,height/2,w,height,6)
  shape.holes.push(rounded(0,slot(i),32,11.7,5))
  part(g,relief(shape,1.2,0),[0x8251b3,0x414795,fields[2]][i],0,0,-.7)
  if(i!==2)for(const s of [-1,1])part(g,box,trim,40*s,slot(i),0,18,3,.5)
  const flange=8,bh=i===2?151:h-51,bw=w-2*flange
  const seal=rounded(0,flange+bh/2,bw-8,bh-8,10)
  const cover=relief(seal,d-8,4).translate(0,0,d/2+.3)
  for(const s of [-1,1]){
    part(g,box,trim,s*(bw/2+1),flange+bh/2,.3,1,bh-16,.5)
    part(g,ball,ivory,s*(bw/2-8),flange+bh-17,d,1,6,1)
  }
  return [bake(g).geometry,packFace(i),cover]
}
function carton(i){
  const {w,h,d,trim}=kits[i],g=new Group()
  part(g,box,i===4?wine:fields[i],0,h/2,-(d+1)/2,w-2,h,d-1)
  for(const s of [-1,1]){
    part(g,box,trim,s*(w/2-1),h/2,-d/2,2,h-6,d)
    part(g,box,fields[i],0,h/2+s*(h/2-2),-d/2,w,4,d)
    for(let j=0;j<5;j++)part(g,box,fields[i],s*(w/2-.86),h/2+(j-2)*23,-d/2,2,13,d-16)
  }
  return [bake(g).geometry,packFace(i)]
}

export function inventory({root,mat,art}){
  display(root,mat,art)
  const transparent=glass(0xc7efff,.099)
  const stock=new Map()
  for(const [i,{id,capacity}] of kits.entries()){
    const shapes=i<3?blister(i):carton(i)
    const pieces=shapes.map((geo,j)=>{
      const m=new InstancedMesh(geo,[mat,art,transparent][j],capacity)
      m.name=id+['',' • print',' • seal'][j]
      for(let n=0;n<capacity;n++)m.setMatrixAt(n,new Matrix4().makeTranslation(...at(i,n)))
      m.computeBoundingSphere()
      root.add(m)
      return m
    })
    stock.set(id,pieces)
  }
  return (id,n)=>{for(const part of stock.get(id))part.count=n}
}
