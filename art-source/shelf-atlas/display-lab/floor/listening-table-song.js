// The copper ring is a six-step sequencer. The two identical pins at
// the other end of the counter show the brooch on fabric and on a stand.
import {
  BoxGeometry, Color, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh,
  MeshBasicMaterial, MeshPhongMaterial, Object3D, Shape, SphereGeometry,
  TorusGeometry, Vector3,
} from 'three'
import {bake,part,strut} from './wonder.js'
import {listeningSite} from './listening-table.js'
import {listeningShell} from './quiet-side.js'

const {PI,sin,cos}=Math,turn=PI*2
const rose=0xe98559,honey=0xffc48b,umber=0x913f37,enamel=0xffeed4,pearl=0xfffbdc
const jam=0x571b49,velvet=0x321341,ink=0x190d2d,moon=0x85d6fa,violet=0x9f54f9
const globe=new SphereGeometry(1,12,8),bead=new SphereGeometry(1,8,5)
const tile=new BoxGeometry(),disc=new CylinderGeometry(1,1,1,32)
const ring=new TorusGeometry(1,.023,6,40)
const x=-.517,y=1.476,z=-.097,incline=-.365
const at=(k,r)=>[r*sin(k*turn/6),r*cos(k*turn/6)]
const lamp=k=>at(k,.35)
const rootAt=(parent,u,h,v)=>{
  const g=new Group()
  g.position.set(u,h,v)
  parent.add(g)
  return g
}

// Each face cups the note lamp between a pair of rising veins. The
// border is the same blank, fractionally larger, under the cream inlay.
function leaf(){
  const shape=new Shape()
  shape.moveTo(0,.065)
  shape.bezierCurveTo(-.185,.21,-.156,.39,-.063,.447)
  shape.quadraticCurveTo(-.024,.464,0,.501)
  shape.quadraticCurveTo(.024,.464,.063,.447)
  shape.bezierCurveTo(.156,.39,.185,.21,0,.065)
  return new ExtrudeGeometry(shape,{depth:.008,curveSegments:5,bevelSize:.009,bevelThickness:.012,bevelSegments:1})
}
const petal=leaf()

function flower(g,pin){
  for(let k=0;k<6;k++){
    const arm=rootAt(g,0,0,0)
    arm.rotation.z=-k*turn/6
    part(arm,petal,rose,0,0,0)
    part(arm,petal,k%2?enamel:pearl,0,0,.017,.91,.968,1)
    if(pin)continue
    for(const s of [-1,1]){
      strut(arm,[s*.018,.155,.04],[s*.073,.279,.04],.005,rose)
      part(arm,bead,honey,s*.072,.277,.042,.012)
    }
    part(arm,globe,rose,0,.35,.041,.072,.072,.025)
    part(arm,bead,ink,0,.35,.061,.055,.055,.021)
  }
  part(g,globe,umber,0,0,.051,.184,.184,.069)
  part(g,globe,honey,0,0,.072,.168,.168,.076)
  part(g,globe,moon,0,0,.113,.14,.14,.106)
  part(g,bead,pearl,-.039,.05,.211,.041,.022,.01).rotation.z=.556
  for(const s of [-1,1]){
    part(g,globe,rose,s*.125,-.063,.144,.026,.093,.023).rotation.z=-s*.574
  }
  if(pin){
    part(g,ring,honey,0,0,-.04,.757,.362,.85)
    for(const s of [-1,1])part(g,bead,moon,.761*s,0,-.042,.052)
  }
}

function stand(g,u,h,d,r){
  for(const [Y,R,H,c] of [[.875,r,.041,rose],[.921,r*.968,.053,velvet],[.956,r*.902,.017,honey]]){
    part(g,disc,c,u,Y,d,R,H,R)
  }
  strut(g,[u,.946,d],[u,h,d],r*.114,rose)
}

// The raised copper cage keeps the player from hiding the display by
// looking straight through to a rack of high contrast stock behind it.
function casework(g){
  stand(g,x,y,-.258,.328)
  strut(g,[x,y,-.263],[x,y,z],.072,rose)
  const dial=rootAt(g,x,y,z)
  dial.rotation.x=incline
  part(dial,disc,rose,0,0,-.068,.575,.064,.55).rotation.x=PI/2
  part(dial,disc,jam,0,0,-.032,.557,.028,.531).rotation.x=PI/2
  part(dial,ring,umber,0,0,.016,.589,.566,.46)
  part(dial,ring,honey,0,0,.039,.68,.571,.92)
  for(let k=0;k<24;k++){
    const a=k*turn/24
    part(dial,bead,k%4?honey:moon,.68*sin(a),.571*cos(a),.04,k%4?.011:.024)
  }
  for(const s of [-1,1])strut(dial,[s*.556,0,-.044],[s*.686,0,.04],.014,rose)
  flower(dial,false)
  // Twin feet catch the wand at the collars rather than the ends.
  for(const s of [-1,1]){
    part(g,tile,rose,x+s*.165,.88,.455,.066,.052,.158)
    part(g,bead,velvet,x+s*.165,.908,.455,.046,.029,.081)
  }

  // The small tilted flower is detachable from the miniature orrery.
  stand(g,.548,1.224,.236,.223)
  part(g,globe,honey,.548,1.228,.236,.036)
  stand(g,.972,1.399,-.219,.22)
  const cloak=rootAt(g,.966,1.41,-.17)
  cloak.rotation.y=-.26
  const bust=new CylinderGeometry(.127,.304,.79,12)
  part(cloak,bust,velvet,0,-.015,0,1,1,.67)
  part(cloak,globe,velvet,0,.186,0,.247,.117,.15)
  for(const s of [-1,1]){
    // Drape two panels towards the pin at the throat.
    strut(cloak,[0,.179,.15],[s*.193,-.392,.161],.021,rose)
    part(cloak,globe,jam,s*.134,-.082,.088,.09,.336,.089).rotation.z=s*.204
  }
  for(const h of [.224,.303,.351])part(cloak,disc,honey,0,h,0,.148,.018,.098)
  const pin=rootAt(cloak,0,.131,.178)
  pin.scale.setScalar(.247)
  flower(pin,true)
}

// The pearl and amethyst tips have the same reach. A tiny infinity mark
// on the handle remains upright when the wand is flipped end for end.
function duet(g){
  const shaft=new CylinderGeometry(1,1,1,14).rotateZ(PI/2)
  part(g,shaft,rose,0,0,0,.362,.047,.047)
  for(const s of [-1,1]){
    for(const [at,r,w,c] of [[.141,.051,.02,umber],[.169,.062,.021,honey],[.209,.066,.022,rose]]){
      part(g,shaft,c,s*at,0,0,w,r,r)
    }
    part(g,globe,s>0?violet:pearl,s*.246,0,0,.101,.059,.059)
    part(g,bead,s>0?0xe785ff:0xffffff,s*.258,.021,.051,.052,.01,.009)
    part(g,ring,umber,s*.031,0,.047,.031,.02,.15)
    part(g,bead,honey,s*.084,0,.047,.008)
  }
}

const cycle=6,pitches=[3,7,10,12,15,19]
const writingAt=t=>t%(2*cycle)<cycle?4:2
function lit(t,k){
  const add=writingAt(t)
  return k===0||k===6-add&&t%cycle<3.65||k===add&&t%cycle>=.65
}
const pulse=(time,beat)=>Math.abs(time-beat)<.51?.5+.5*cos((time-beat)*PI/.51):0
const contact=new Vector3(),axis=new Vector3(1,0,0),from=new Vector3(1,0,0)
const tint=new Color(),o=new Object3D()
const rest=new Vector3(x,.978,.455)
function tap(pen,k,write,amount){
  // Resolve the two ends separately in the inclined flower's plane. The
  // free end travels out into the air, clear of the enamel and outer rim.
  const [a,b]=lamp(k),tip=.091
  contact.set(x+a,y+b*cos(incline)-tip*sin(incline),z+b*sin(incline)+tip*cos(incline))
  axis.set(-a*.88,-b*.6+.11,.48).normalize().multiplyScalar(write?-1:1)
  contact.addScaledVector(axis,write?-.347:.347)
  pen.position.lerpVectors(rest,contact,amount)
  pen.position.y+=.19*sin(amount*PI)
  pen.quaternion.setFromUnitVectors(from,axis)
  pen.quaternion.slerp(o.quaternion.identity(),1-amount)
}

function build(){
  const material=new MeshPhongMaterial({vertexColors:true,shininess:30,specular:0x483246})
  const group=new Group()
  group.name='Aster Duet • Calyx Orbit'
  group.position.set(listeningSite.x,0,listeningSite.z)
  group.rotation.y=PI
  function mount(draw){
    const parts=new Group()
    draw(parts)
    const mesh=bake(parts,material)
    group.add(mesh)
    return mesh
  }
  mount(casework)
  const pen=mount(duet)
  const orrery=mount(g=>{
    part(g,ring,rose,0,0,0,.286,.241,.469)
    const pin=rootAt(g,0,0,.029)
    pin.scale.setScalar(.319)
    flower(pin,true)
    for(const s of [-1,1])part(g,bead,pearl,s*.285,0,0,.029)
  })
  orrery.position.set(.548,1.468,.236)
  const lamps=new InstancedMesh(bead,new MeshBasicMaterial(),9)
  lamps.rotation.x=incline
  lamps.position.set(x,y,z)
  lamps.frustumCulled=false
  group.add(lamps)
  const jewel=listeningShell(group)
  function light(k,a,b,h,r,c){
    o.position.set(a,b,h)
    o.scale.setScalar(r)
    o.updateMatrix()
    lamps.setMatrixAt(k,o.matrix)
    lamps.setColorAt(k,tint.set(c))
  }
  function pose(t){
    const first=t%cycle,add=writingAt(t),lift=6-add
    const write=pulse(first,.65),erase=pulse(first,3.65)
    if(write)tap(pen,add,true,write)
    else if(erase)tap(pen,lift,false,erase)
    else {pen.position.copy(rest);pen.quaternion.identity()}
    orrery.rotation.set(-.1,.53*sin(t*PI/3),t*PI/6,'YXZ')
    const beat=(t-1)*2
    const angle=turn*beat/6
    for(let k=0;k<6;k++){
      const on=lit(t,k)
      const flash=on?Math.max(0,cos(angle-k*turn/6))**64:0
      const blink=!on&&k%2===0?.5+.5*cos(t*turn*2):0
      jewel(k,on,flash,k===add?write:0,k===lift?erase:0)
      light(k,...lamp(k),.087,on?.047+flash*.021:.025+.013*blink,
        on?flash>.4?0xffffff:0x68f5ff:blink>.45?0xd98aff:0x642692)
    }
    light(6,.68*sin(angle),.571*cos(angle),.047,.048,0xffab52)
    light(7,.68*sin(angle),.571*cos(angle),.079,.03,0xffffd5)
    light(8,0,0,.191,.046+.046*Math.max(0,cos(angle))**35,0xd8ffff)
    lamps.instanceMatrix.needsUpdate=lamps.instanceColor.needsUpdate=true
  }
  pose(0)
  return {group,pose}
}

// Only sound the loop for a visitor facing the instrument. The scanner's
// audio bus already implements mute. Never replay missed notes on resume.
export function listeningSong({scene,track,bus,player,controls,cameras,reduced}){
  const {group,pose}=build()
  scene.add(group)
  track(group,18,.14)
  let browsing=false,previous=-1
  bus.on('start',({mode})=>{browsing=mode==='browse';previous=-1})
  bus.on('control:active',()=>{previous=-1})
  return t=>{
    if(reduced||!group.visible)return
    pose(t)
    const dx=player.x-listeningSite.x+x,dz=player.z-listeningSite.z+z
    const d=Math.hypot(dx,dz)
    if(browsing&&controls.active&&cameras.active===cameras.eyes&&player.y<.2&&
      !globalThis.document?.hidden&&d<3.5&&dx*sin(player.yaw)+dz*cos(player.yaw)>.65*d&&
      previous>=0&&t-previous<.17&&Math.floor(2*t)>Math.floor(2*previous)){
      const beat=(Math.floor(2*t)+4)%6
      if(lit(t,beat))bus.emit('sound',[[pitches[beat],0,.49,.24*(1-d/3.5),2800]])
    }
    previous=t
  }
}
