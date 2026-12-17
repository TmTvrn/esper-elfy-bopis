// One baked draw per rotating assembly. Normals and highlights on the
// matte paddles follow the same light as their stationary cradle.
import { BoxGeometry, CylinderGeometry, Group, MeshBasicMaterial, MeshLambertMaterial, OctahedronGeometry, TorusGeometry } from 'three'
import { bake, part } from './wonder.js'
import { pinwheel } from './paper-pinwheel.js'

const tau=2*Math.PI
function paddleWheel(group){
  const box=new BoxGeometry(),hub=new CylinderGeometry(1,1,1,24).rotateX(Math.PI/2)
  const rim=new TorusGeometry(.832,.061,6,40)
  for(const k of [-1,1])part(group,rim,0xf47b17,0,0,k*.142)
  for(let i=0;i<12;i++){
    const a=i*tau/12,s=Math.sin(a),c=Math.cos(a)
    part(group,box,0xff7914,.895*c,.895*s,0,.191,.056,.367).rotation.z=a-.21
    part(group,box,0xffcc42,.98*c,.98*s,0,.035,.068,.377).rotation.z=a
    part(group,hub,0xffea87,.832*c,.832*s,.194,.033,.033,.027)
    if(i%2===0)part(group,box,0xff9516,.434*c,.434*s,0,.797,.095,.171).rotation.z=a
  }
  for(const [r,v,d,tint] of [[.231,0,.376,0xf46a0f],[.189,.207,.068,0xffc431],[.112,.259,.072,0x0b4f80],[.053,.304,.037,0x88f5ff]]){
    part(group,hub,tint,0,0,v,r,r,d)
  }
}
function kaleidoscope(group){
  const tile=new OctahedronGeometry(1)
  const colors=[0xff3d95,0xffb538,0xfaff86,0x56f8be,0x26baff,0x9966ff]
  // Six copies of each mirrored pair radiate from the silvered centre.
  for(let i=0;i<6;i++){
    const a=i*tau/6
    const facet=(angle,r,d,w,h,color)=>{
      const p=part(group,tile,color,r*Math.cos(angle),r*Math.sin(angle),.01,d,w,h)
      p.rotation.z=angle
    }
    facet(a,.479,.423,.201,.093,colors[i])
    for(const sign of [-1,1]){
      facet(a+sign*.277,.709,.224,.141,.071,colors[(i+1)%6])
      facet(a+sign*.439,.378,.171,.089,.055,0xd8fff9)
    }
    facet(a+tau/12,.832,.159,.154,.048,colors[(i+3)%6])
  }
  part(group,tile,0xfff2b4,0,0,.046,.19,.19,.12)
}
// A sun and a crescent share the same orbital plane. The two arms have
// separate counterweights on a common hub, like a wind-up planetarium.
function orrery(group){
  const arm=new BoxGeometry(),disc=new CylinderGeometry(1,1,1,24).rotateX(Math.PI/2)
  const gem=new OctahedronGeometry(1)
  for(const [a,len,tint] of [[.56,.782,0xffbf46],[3.78,.57,0xe5ddff]]){
    const s=Math.sin(a),c=Math.cos(a)
    part(group,arm,tint,s*len*.42,c*len*.42,0,.057,len*1.19,.08).rotation.z=-a
    part(group,disc,tint,s*len,c*len,.05,.125,.125,.084)
    if(a>1)part(group,disc,0x2d1b67,s*len+.039,c*len+.04,.099,.103,.103,.031)
    else for(let i=0;i<6;i++){
      const b=tau*i/6
      part(group,gem,0xffdc63,s*len+.171*Math.sin(b),c*len+.171*Math.cos(b),.051,.035,.06,.036).rotation.z=-b
    }
  }
  part(group,disc,0x9a431b,0,0,.089,.197,.197,.1)
  part(group,disc,0xfec045,0,0,.167,.154,.154,.057)
  part(group,gem,0xf942a1,0,0,.194,.12,.12,.08)
}

// Three balanced curving arms end in stars. The narrowing trail of
// pearls behind each one follows its flight around the Plush Theater.
function juggler(group){
  const disc=new CylinderGeometry(1,1,1,12).rotateX(Math.PI/2)
  const bar=new BoxGeometry(),gem=new OctahedronGeometry()
  part(group,new TorusGeometry(.716,.027,5,36),0x614698,0,0,-.018)
  for(const [i,c] of [0xffdf63,0x63ffe9,0xff71ac].entries()){
    const a=i*tau/3+.18
    let u=0,v=0
    for(let j=1;j<=4;j++){
      const r=j*.179,b=a-.142*(4-j),x=r*Math.cos(b),y=r*Math.sin(b)
      const arm=part(group,bar,0xffb437,(x+u)/2,(y+v)/2,0,Math.hypot(x-u,y-v)+.026,.059,.065)
      arm.rotation.z=Math.atan2(y-v,x-u)
      u=x
      v=y
    }
    for(let j=1;j<=3;j++){
      const b=a+.211*j+.139,r=.08-.014*j
      part(group,disc,c,.716*Math.cos(b),.716*Math.sin(b),.035,r,r,.09)
    }
    part(group,gem,c,u,v,.059,.301,.079,.079).rotation.z=a
    part(group,gem,c,u,v,.065,.088,.263,.079).rotation.z=a
    part(group,gem,0xfffbea,u,v,.134,.105,.11,.05)
  }
  for(const [r,z,h,c] of [[.208,-.026,.252,0xda6c23],[.185,.117,.083,0xffdc63],[.118,.176,.058,0xff4c83]])
    part(group,disc,c,0,0,z,r,r,h)
}

// Clip the carriage to the two vertical rails. Share one trip and
// bounding box with the rider, even when motion is paused in the menu.
export function liftDeck(rider){
  const g=new Group(),box=new BoxGeometry()
  part(g,box,0x153461,0,-.059,0,.926,.118,.563)
  part(g,box,0xffb122,0,-.052,.283,.914,.09,.021)
  for(let i=-4;i<=4;i++)
    part(g,box,0x142347,i*.094,-.052,.299,.045,.088,.014).rotation.z=-.488
  for(const s of [-1,1]){
    const x=s*.432
    part(g,box,0xd52218,x,.074,0,.065,.257,.177)
    for(const y of [.029,.158])part(g,box,0xffaf24,x,y,0,.094,.049,.206)
  }
  const platform=bake(g,new MeshLambertMaterial({vertexColors:true}),true)
  platform.scale.setScalar(1/rider.scale.x)
  rider.add(platform)
}

export function addRotors(scene,accents,track){
  const moving=accents.filter(p=>p.rotor).map(({rotor,x,y,z,ry,radius,speed})=>{
    const group=new Group(),optic=rotor==='lens'
    const draw={lens:kaleidoscope,paddle:paddleWheel,orrery,pinwheel,juggler}[rotor]
    draw(group)
    const material=optic?new MeshBasicMaterial({vertexColors:true}):new MeshLambertMaterial({vertexColors:true})
    const mesh=bake(group,material,true)
    mesh.position.set(x,y,z)
    mesh.rotation.y=ry
    mesh.scale.setScalar(radius)
    // Use the swept envelope for culling, including between paddles.
    const g=mesh.geometry
    g.computeBoundingBox()
    g.boundingBox.min.x=g.boundingBox.min.y=-1.04
    g.boundingBox.max.x=g.boundingBox.max.y=1.04
    scene.add(mesh)
    track(mesh,rotor==='pinwheel'||rotor==='juggler'?16:undefined)
    return {mesh,speed}
  })
  return time=>{for(const {mesh,speed} of moving)mesh.rotation.z=time*speed}
}
