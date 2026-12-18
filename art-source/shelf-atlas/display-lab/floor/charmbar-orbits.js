import {Color,Group,InstancedMesh,MeshPhongMaterial,Object3D,Shape,SphereGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,group,mold,pin,put,relief,smooth,star} from './toy-workshop.js'
import {control,tile} from './firstcrack-parts.js'
import {stitch} from './pogoform-cloth.js'
import {detail} from './charmbar-art.js'
import {berry,blue,brass,chrome,colors,cyan,glass,gold,ivory,lilac,night,ring,rose,steel,white,wire} from './charmbar-parts.js'

function stars(parent){
  const flare=new InstancedMesh(relief(star(9),2,1),new MeshPhongMaterial({shininess:31}),11)
  const at=new Object3D()
  flare.name='blinkcase • foil stars'
  for(let i=0;i<11;i++)flare.setColorAt(i,new Color(colors[i%4]))
  parent.add(flare)
  let lastTilt,lastLift
  return (angle,lift)=>{
    if(angle===lastTilt&&lift===lastLift)return
    lastTilt=angle
    lastLift=lift
    // Solve for the low point of the *tilted ellipse*. Loose foil
    // leaves an air pocket above the planet in either resting pose.
    const low=-Math.atan2(113*Math.sin(angle),67*Math.cos(angle))
    for(let i=0;i<11;i++){
      const a=low+(i<7?i-3:i-8.5)*.215
      const r=i<7?1:.785
      at.position.set(113*Math.sin(a)*r,-67*Math.cos(a)*r+lift*(7+6*(i%3)),12+i%3)
      at.rotation.z=i*2.26-3*angle
      at.updateMatrix()
      flare.setMatrixAt(i,at.matrix)
    }
    flare.instanceMatrix.needsUpdate=true
    flare.computeBoundingSphere()
  }
}

export function blinkcase(ctx){
  const {root,mat,art}=ctx
  const stage=new Group(),piece=new Group()
  for(const s of [-1,1])part(stage,pin,steel,s*83,165,30,6,6,32)
  tile(stage,lilac,-34,165,59,307,104,73,33)
  tile(stage,night,-31,167,94,309,24,7,11)
  for(let i=0;i<30;i++){
    const x=-174+i*9,y=167+(i%2?5:-5)
    part(stage,box,chrome,x,y,99,6,13,6)
  }
  tile(stage,steel,-5,162,103,42,26,14,7)
  ring(stage,chrome,0,130,106,21,5,.72,1.46)
  ring(stage,chrome,0,91,102,11,4)
  const card=mold(root,stage,mat,'blinkcase • case')
  put(card,detail('orbit',38),art,'blinkcase • emblem',-136,133,102)
  const chain=group(root,0,95,101),orbit=group(chain,0,-143)
  ring(piece,chrome,0,115,0,20,5,.63,1.28)
  part(piece,box,steel,10,118,4,9,24,9).rotation.z=.14
  ring(piece,lilac,0,0,0,85,9,1.52,1,40)
  ring(piece,chrome,0,0,8,85,3,1.5,1,40)
  ring(piece,cyan,0,0,0,76,2,1.53,1,40)
  part(piece,ball,rose,0,2,0,29,29,24)
  part(piece,ball,white,-10,17,20,7,4,3)
  const halo=ring(piece,chrome,0,1,0,47,3,1,1,26)
  halo.rotation.set(1.27,.03,.21,'ZYX')
  wire(piece,white,[[-77,65,12],[-61,74,13],[-38,79,13]],3)
  wire(piece,white,[[115,39,11],[110,45,12],[104,50,13]],2)
  mold(orbit,piece,mat,'blinkcase • planet')
  const casing=put(orbit,new SphereGeometry(1,26,16),glass(0xbdb8ff,.17),'blinkcase • clear oval')
  casing.scale.set(132,88,39)
  const settle=stars(orbit)
  return control(ctx,['Swing the orbit charm','Swing the orbit back'],[[17,0,.37,.16,2460],[20,.27,.46,.14,2670],[24,.56,.47,.11,3030]],1.36,(f,phase)=>{
    const sway=Math.sin(phase*Math.PI*4)*(1-phase)
    const angle=-.323+.646*f+.145*sway
    chain.rotation.z=angle
    settle(angle-.19*sway,Math.sin(phase*Math.PI))
  },.03)
}

function quilt(g){
  tile(g,0x091b7d,0,-12,58,342,302,82,51)
  tile(g,blue,0,-13,89,325,285,25,44)
  for(const s of [-1,1])for(let j=-2;j<=2;j++){
    const y=-13+87*j
    const a=Math.max(-136,-135-y),b=Math.min(136,110-y)
    if(a>=b)continue
    const line=[[s*a,y+a,104],[s*b,y+b,104]]
    wire(g,0x102577,line,3,4)
  }
  // The pink cord is sewn into the lower lip of the pocket.
  const path=[[-154,60,109],[-143,-6,111],[-91,-26,112],[-44,-16,114],[54,35,114],[156,88,107]]
  wire(g,berry,path,7,27)
  wire(g,rose,path.map(([x,y,z])=>[x,y-3,z+5]),3,27)
  tile(g,ivory,-132,49,120,52,68,8,11)
  ring(g,brass,-132,75,125,7,2)
  wire(g,berry,[[-132,74,126],[-144,109,107],[-159,99,66]],5)
}
export function velvetComet(ctx){
  const {root,mat,cloth,art}=ctx
  const g=new Group(),lining=new Group(),pull=new Group(),treasure=new Group()
  quilt(g)
  const pouch=stitch(root,g,cloth,'Velvet Comet • quilting',7)
  put(pouch,detail('arrow',50),art,'Velvet Comet • direction',-132,47,126)
  const arc=new Shape()
  arc.moveTo(0,0)
  arc.bezierCurveTo(-53,52,-144,4,-200,-104)
  arc.lineTo(0,0)
  part(lining,relief(arc,2,1),berry,0,0,0)
  wire(lining,0x8a1956,[[0,0,2],[-43,18,2],[-99,6,2],[-159,-45,2],[-200,-104,2]],5,24)
  const seam=mold(root,lining,mat,'Velvet Comet • raspberry lining',156,88,112)
  part(treasure,relief(star(26),7,2),gold,0,0,0)
  part(treasure,relief(star(13),3,2),ivory,0,0,5)
  const glint=mold(root,treasure,mat,'Velvet Comet • hidden star',68,61,121)
  ring(pull,gold,0,0,0,11,4,1.24,.76).rotation.z=.49
  for(let j=0;j<3;j++){
    const tail=new Shape()
    tail.moveTo(-21,-17)
    tail.quadraticCurveTo(-47,-12,-91-j*7,-79+j*21)
    tail.quadraticCurveTo(-65,-16,-24,-9)
    part(pull,relief(tail,5,1),j===1?berry:rose,0,0,4+j)
  }
  part(pull,ball,rose,-23,-12,5,23,23,18)
  part(pull,ball,berry,-22,-15,15,17,15,10)
  part(pull,ball,white,-31,-3,21,6,4,3)
  const comet=mold(root,pull,mat,'Velvet Comet • slider')
  return control(ctx,['Unzip the hidden star','Close the comet pouch'],[[11,0,.26,.12,1930],[18,.43,.42,.16,2450]],.83,f=>{
    seam.visible=f>0
    seam.scale.set(Math.max(.001,f),Math.max(.001,f),1)
    glint.scale.setScalar(Math.max(.001,smooth((f-.44)/.39)))
    glint.visible=f>.44
    comet.position.set(156-200*f,88-104*f,137)
  },.78)
}
