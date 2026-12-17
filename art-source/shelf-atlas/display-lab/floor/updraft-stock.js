// Flight kits. The pilot cards have a separate 36 mm hanger and a
// through-cut cavity. The two half marks and two badges sell as one.
import {
  Group,InstancedMesh,Matrix4,MeshPhongMaterial,Path,Shape
} from 'three'
import {bake,part} from './wonder.js'
import {cartonPrint,pairPrint} from './updraft-art.js'
import {base,kits} from './updraft-feature.js'
import {blue,box,chrome,cream,ink,mold,orange,relief} from './updraft-parts.js'

export const pegY=base+297.35
const cardX=149
const cardZ=1596
const gap=59
function packet(p){
  const g=new Group()
  part(g,box,ink,0,165,-125.5,256,330,249)
  for(const s of [-1,1]){
    part(g,box,p.trim,0,165+160*s,-125.5,258,9,249)
    part(g,box,p.trim,s*127.65,165,-125,1.9,329,249)
    part(g,box,ink,s*128.66,165,-125,.36,305,234)
    for(let i=0;i<3;i++){
      part(g,box,i===1?cream:p.trim,s*128.88,118+37*i,-125,.24,18,161).rotation.x=.34
    }
    part(g,box,p.trim,0,329.5,-125+s*87,234,1,12)
  }
  return bake(g).geometry
}

function rounded(x,y,w,h,r){
  const s=new Shape(),l=x-w/2,t=y+h/2,b=t-h,d=l+w
  s.moveTo(l+r,t)
  s.lineTo(d-r,t)
  s.quadraticCurveTo(d,t,d,t-r)
  s.lineTo(d,b+r)
  s.quadraticCurveTo(d,b,d-r,b)
  s.lineTo(l+r,b)
  s.quadraticCurveTo(l,b,l,b+r)
  s.lineTo(l,t-r)
  s.quadraticCurveTo(l,t,l+r,t)
  return s
}

function paired(){
  const g=new Group(),shell=new Group()
  const card=new Shape()
  card.moveTo(-146,10)
  card.quadraticCurveTo(-146,0,-136,0)
  card.lineTo(136,0)
  card.quadraticCurveTo(146,0,146,10)
  card.lineTo(146,270)
  card.quadraticCurveTo(146,278,138,278)
  card.lineTo(58,278)
  card.lineTo(49,308)
  card.quadraticCurveTo(48,314,42,314)
  card.lineTo(-42,314)
  card.quadraticCurveTo(-48,314,-49,308)
  card.lineTo(-58,278)
  card.lineTo(-138,278)
  card.quadraticCurveTo(-146,278,-146,270)
  card.closePath()
  const slot=new Path()
  slot.moveTo(-12,291.5)
  slot.quadraticCurveTo(-20,296,-12,300)
  slot.lineTo(-5,300)
  slot.quadraticCurveTo(0,306.4,5,300)
  slot.lineTo(12,300)
  slot.quadraticCurveTo(20,296,12,291.5)
  slot.closePath()
  const cut=rounded(0,83.4,233.6,139,8.34)
  card.holes.push(slot,cut)
  const flange=rounded(0,83.4,249.6,155,16)
  flange.holes.push(cut)
  const paper=relief(card,2,0),lip=relief(flange,.8,0)
  const bubble=relief(rounded(0,83.4,213.6,119,7),10,10)
  for(const [i,s] of [-1,1].entries()){
    const x=cardX*s
    part(g,paper,ink,x,0,-1)
    part(g,lip,chrome,x,0,.5)
    part(g,box,i?orange:blue,x,166,.2,269,5,.5)
    part(g,box,i?orange:blue,x,272,.2,269,5,.5)
    part(g,box,i?0x194367:0x152562,x,83.4,-2,241,143,1)
    part(shell,bubble,0x8dd4ff,x,0,15)
    for(const edge of [-1,1]){
      for(let j=0;j<4;j++)part(g,box,j%2?cream:blue,x+edge*135,56+j*18,.2,12,7,.5).rotation.z=.4
    }
  }
  return [bake(g).geometry,pairPrint(),bake(shell).geometry]
}

export function hangs(g,x){
  for(const s of [-1,1]){
    const back=cardZ-gap*3-16,y=pegY
    part(g,box,ink,x+s*cardX,base+171,(back+1340)/2,266,326,back-1340)
    part(g,box,chrome,x+s*cardX,y,(back+cardZ)/2,5,5,cardZ-back+18)
    part(g,box,orange,x+s*cardX,y,cardZ+9,7,6,5)
  }
}

export function inventory(root,mat,art,models){
  const clear=new MeshPhongMaterial({transparent:true,opacity:.115,depthWrite:false,
    color:0x9edefa,specular:0xffffff,shininess:85})
  const show=new Map()
  for(const [i,p] of kits.entries()){
    const pieces=i===3?paired():[packet(p),cartonPrint(i)]
    const layers=pieces.map((geometry,k)=>{
      const m=new InstancedMesh(geometry,[mat,art,clear][k],p.capacity)
      m.name=p.id+['',' • print',' • bubble'][k]
      const transform=new Matrix4()
      for(let j=0;j<p.capacity;j++){
        const x=p.u*1000+(i===3?0:(j-.5)*277)
        const z=i===3?cardZ-gap*(p.capacity-j-1):1636
        m.setMatrixAt(j,transform.makeTranslation(x,base,z))
      }
      m.computeBoundingSphere()
      root.add(m)
      return m
    })
    // An opaque inner tray hides the badges in every pair but the front
    // one. Reuse those two castings at the exposed position on the pegs.
    let contents
    if(i===3){
      const g=new Group()
      for(const [j,s] of [-1,1].entries())part(g,models[j],null,s*cardX,24,11,.7,.59,.16)
      contents=mold(root,g,mat,p.id+' • badges',p.u*1000,base,cardZ)
    }
    show.set(p.id,n=>{
      for(const m of layers)m.count=n
      if(contents){
        contents.visible=n>0
        contents.position.z=cardZ-gap*(p.capacity-n)
      }
    })
  }
  return (id,count)=>show.get(id)(count)
}
