// Brass track and one suspended load under the crack in the west wall.
// All dimensions here and in the red workshop are local millimetres.
import {Group,InstancedMesh,Matrix4,MeshBasicMaterial,OctahedronGeometry} from 'three'
import {bake,part} from './wonder.js'
import {beam,box,disc,merge,panel,post,rounded,step} from './gearbench-parts.js'
import {
  ink,lead,copper,bronze,gilt,ice,opal,quartz,lilac,purple,cream,stud
} from './workshop-passage-slate.js'

const beamX=249,axle=67,radius=32,cast=new OctahedronGeometry()
const gold=0xffc24a,red=0xb52d1e,sun=0xffdf68
function railway(root){
  const g=new Group()
  for(let i=-5;i<=5;i++){
    box(g,bronze,i*96,6,0,39,12,252)
    for(const k of [-1,1])post(g,gilt,i*96,13,k*106,7,8)
  }
  for(const s of [-1,1]){
    const z=s*82
    box(g,ink,0,15,z,1020,7,30)
    box(g,copper,0,24,z,1020,16,11)
    box(g,gilt,0,32.35,z,1020,6.7,21)
    box(g,lead,s*486,47,0,43,27,247)
    box(g,red,s*488,69,0,32,19,236)
    for(let i=-2;i<=2;i++)box(g,cream,s*488,79,i*44,32,3,17)
  }
  // The cantilever sits outside the trolley's run. Two guide tubes
  // support the cable drum so the lit seam behind is still visible.
  const X=484
  for(const s of [-1,1]){
    const z=s*53
    post(g,bronze,X,310,z,23,462)
    post(g,copper,X,330,z,17,438)
    for(const y of [92,159,441,526])post(g,gilt,X,y,z,28,22)
    beam(g,bronze,X,423,363,541,z,26,31)
    beam(g,gilt,X,423,363,541,z+14,9,9)
    stud(g,X,419,z+21,13)
  }
  rounded(g,ink,375,554,0,290,61,152,6)
  box(g,copper,375,557,0,278,47,157)
  for(let j=0;j<5;j++)beam(g,gold,306+j*39,539,328+j*39,575,80,15,4)
  for(const z of [-66,66]){
    disc(g,bronze,beamX,552,z,47,50)
    disc(g,gold,beamX,552,z,42,55)
    disc(g,ink,beamX,552,z,31,58)
  }
  disc(g,copper,beamX,552,0,23,191)
  stud(g,beamX,552,94,11)
  root.add(merge('Gem hoist • sleepers and crane',g))
}

function trolley(root){
  const g=new Group(),w=new Group()
  box(g,ink,0,88,0,296,25,136)
  box(g,bronze,0,119,0,285,58,177)
  for(const s of [-1,1]){
    disc(g,lead,s*105,axle,0,11,216)
    box(g,ink,s*105,78,0,36,34,121)
    // Splayed ends, worn orange enamel, copper straps and flared rim.
    const z=s*93
    panel(g,gilt,[[-144,94],[144,94],[172,173],[-172,173]],z,14,3)
    panel(g,red,[[-126,106],[126,106],[148,162],[-148,162]],z+s*8,4)
    for(const x of [-112,112]){
      beam(g,bronze,x,94,1.13*x,173,z+s*13,18,9)
      if(s>0){
        stud(g,x,105,107,6)
        stud(g,x*1.12,160,107,6)
      }
    }
    box(g,copper,159*s,133,0,14,84,183).rotation.z=-.343*s
    box(g,bronze,166*s,176,0,23,14,223)
    box(g,gold,0,177,102*s,355,16,23)
    box(g,sun,0,184,102*s,354,3,22)
    for(let n=0;n<3;n++){
      const chip=part(g,cast,[lilac,purple,quartz][n],s*(123+n*10),175,43-n*41,15,39+n*6,19)
      chip.rotation.z=-s*(.22+n*.08)
    }
  }
  // A four-pane maker's stamp like the windows of the big gate.
  rounded(g,ink,0,135,103,162,43,16,6)
  for(let i=0;i<4;i++)rounded(g,i===2?cream:sun,(i-1.5)*36,135,112,29,24,6,3)
  post(g,bronze,0,169,0,71,43)
  post(g,gold,0,191,0,76,8)
  post(g,ink,0,197,0,58,4)
  const cart=merge('Mine cart • brass hopper',g)
  // A 0.7 mm crown keeps the 16-sided tyres in contact with both
  // rails even when the flattest point of the rim is at the bottom.
  disc(w,ink,0,0,0,radius,19)
  disc(w,copper,0,0,9,27,9)
  disc(w,lead,0,0,14,22,4)
  for(let j=0;j<3;j++)box(w,gold,0,0,17,6,44,3).rotation.z=j*Math.PI/3
  disc(w,gilt,0,0,20,10,8)
  disc(w,red,0,0,24,5,5)
  const wheel=merge('',w)
  const wheels=new InstancedMesh(wheel.geometry,wheel.material,4)
  wheels.name='Mine cart • four wheels'
  cart.add(wheels)
  root.add(cart)
  const m=new Matrix4(),spin=new Matrix4()
  return x=>{
    cart.position.x=x
    let i=0
    for(const s of [1,-1]){
      spin.makeRotationZ(-s*(x+271)/radius)
      for(const dx of [-105,105]){
        m.makeRotationY(s===1?0:Math.PI).multiply(spin).setPosition(dx,axle,s*82)
        wheels.setMatrixAt(i++,m)
      }
    }
    wheels.instanceMatrix.needsUpdate=true
  }
}

// An eight-sided crystal carries a different foil inclusion on its back.
// Turning it a half revolution under the lamp reveals the little key.
function geode(root){
  const g=new Group()
  const outline=(w,h)=>[[-w,-.43*h],[-w,.43*h],[-.55*w,h],[.55*w,h],
    [w,.43*h],[w,-.43*h],[.55*w,-h],[-.55*w,-h]]
  panel(g,purple,outline(69,54),0,90,17)
  for(const s of [1,-1]){
    panel(g,quartz,outline(58,44),s*48,9,3)
    for(let i=0;i<3;i++)beam(g,i===1?opal:lilac,-54+i*18,21+i*10,-21+i*14,45,s*54,4,4)
    post(g,bronze,0,s*64,0,39,6)
  }
  part(g,cast,lilac,0,0,-55,27,37,15)
  part(g,cast,ice,0,0,-62,17,23,9)
  disc(g,gold,-24,-2,55,19,10)
  disc(g,purple,-24,-2,61,10,5)
  box(g,sun,16,-2,56,56,11,10)
  for(const x of [26,40])box(g,gold,x,-10,56,9,17,10)
  post(g,gilt,0,77,0,8,29)
  post(g,gold,0,95,0,28,10)
  const crystal=merge('Mine cart • violet key geode',g,101)
  const glow=new Group()
  for(const s of [-1,1]){
    part(glow,cast,cream,s*53,-s*27,54,6,18,4)
    part(glow,cast,cream,s*53,-s*27,54,10,5,4)
  }
  const light=bake(glow,new MeshBasicMaterial({vertexColors:true}))
  light.name='Mine cart • foil'
  crystal.add(light)
  root.add(crystal)
  return crystal
}

export function mine(root){
  railway(root)
  const roll=trolley(root),stone=geode(root)
  const g=new Group()
  for(const z of [-22,22])post(g,ink,0,.5,z,5,1)
  const ropes=merge('Gem hoist • cable',g)
  root.add(ropes)
  const housing=new Group()
  rounded(housing,bronze,0,135,0,159,28,74,4)
  box(housing,gilt,0,141,0,158,11,75)
  box(housing,ink,0,129,38,146,10,4)
  const hook=merge('Gem hoist • head',housing)
  root.add(hook)
  const jaws=[-1,1].map(s=>{
    const claw=new Group()
    rounded(claw,copper,s*34,108,0,12,54,36)
    rounded(claw,gold,s*25,85,0,30,10,35)
    stud(claw,s*34,116,17,5)
    const jaw=merge('Gem hoist • tong',claw)
    hook.add(jaw)
    return {jaw,s}
  })
  return phase=>{
    // Only the jaws move during the handoff at 46–54% travel. The
    // geode is always seated on the hopper or held below its collar.
    const arrive=step(0,.27,phase),leave=step(.72,1,phase)
    const lift=step(.27,.46,phase),release=step(.46,.54,phase),rise=step(.54,.72,phase)
    const x=beamX-520*(1-arrive)-439*leave
    const y=387-121*lift
    roll(x)
    stone.position.set(phase<.54?beamX:x,y,0)
    stone.rotation.y=Math.PI*(1-leave)
    hook.position.set(beamX,y+121*rise,0)
    for(const {jaw,s} of jaws)jaw.position.x=s*29*release
    ropes.position.set(beamX,hook.position.y+142,0)
    ropes.scale.y=552-ropes.position.y
  }
}
