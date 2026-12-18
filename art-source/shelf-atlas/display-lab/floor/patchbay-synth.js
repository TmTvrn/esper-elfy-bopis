// A working counterpart to the printed Patchbay. The airborne silver puck
// is a pitch wheel. Cross the front of the table to move it along the arc.
import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group,
  Mesh, MeshBasicMaterial, MeshPhongMaterial, Shape, SphereGeometry,
  TorusGeometry, TubeGeometry, Vector3,
} from 'three'
import {bake,part,strut} from './wonder.js'
import {bank,desk as patchbaySite} from './patchjam-feature.js'
import {loopBank} from './patchbay-loop-feature.js'
import {noiseBand,patchChord} from './noise-band.js'
import {shopTarget} from './shop.js'

const {PI,sin,cos}=Math
const ink=0x141329,graphite=0x272340,chrome=0xcdd4e6,silver=0xf2faff
const grape=0x432287,purple=0x8a39e5,lilac=0xc18fff,green=0xa3ff29,lemon=0xedff9f
const gold=0xffb43c,cream=0xfff4ce
const block=new BoxGeometry(),disc=new CylinderGeometry(1,1,1,20)
const globe=new SphereGeometry(1,12,8),rim=new TorusGeometry(1,.139,6,20)
const px=.661,faceY=.665,tilt=-.211
const points=[
  [-.279,.279,.123],[-.213,.226,.172],[-.13,.011,.172],
  [.131,-.021,.171],[.216,-.191,.159],[.279,-.279,.123],
]
const cable=new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
const pivot=(g,x,y,z)=>{
  const joint=new Group()
  joint.position.set(x,y,z)
  g.add(joint)
  return joint
}

function socketBank(g){
  part(g,block,ink,0,0,-.022,.829,.829,.114)
  part(g,block,chrome,0,0,.037,.82,.82,.019)
  part(g,block,graphite,0,0,.048,.802,.802,.018)
  for(const x of [-.375,.375])for(const y of [-.375,.375]){
    part(g,globe,silver,x,y,.06,.013,.013,.008)
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=.186*(i-1.5),y=.186*(1.5-j)
    const live=i===j&&(i===0||i===3)
    const color=live?green:[purple,chrome,green][(i+j)%3]
    part(g,disc,ink,x,y,.073,.079,.036,.079).rotation.x=PI/2
    part(g,rim,chrome,x,y,.087,.063,.063,.058)
    part(g,rim,color,x,y,.093,.048,.048,.044)
  }
}

// Resolve the actual tilted socket face. The pitch wheel still follows
// the player's position even if the sight is outside the grid.
export function jackAim(player,eye){
  const x=patchbaySite.x-px-player.x,y=eye-.856-faceY,z=patchbaySite.z+.06-player.z
  const c=cos(tilt),s=sin(tilt),ct=cos(player.pitch)
  const dx=ct*sin(player.yaw),dy=sin(player.pitch),dz=ct*cos(player.yaw)
  const d=(.104+y*s-z*c)/(dz*c-dy*s)
  const u=x+d*dx,v=(y+d*dy)*c+(z+d*dz)*s
  const col=Math.round(u/.186+1.5),row=Math.round(1.5-v/.186)
  const bend=Math.round(Math.min(1,Math.max(-1,x/.826))*4)
  return {bend,socket:d>0&&col>=0&&col<4&&row>=0&&row<4?row*4+col:null}
}
function socket(i){
  return new Vector3((i%4-1.5)*.186,(1.5-Math.floor(i/4))*.186,.123)
}
function patchLead(panel,material){
  const body=new Group()
  part(body,rim,green,0,0,-.027,.07,.07,.076)
  part(body,disc,graphite,0,0,-.006,.037,.065,.037).rotation.x=PI/2
  part(body,rim,silver,0,0,.018,.029,.029,.024)
  const first=bake(body,material),second=first.clone()
  first.name='Patch in'
  second.name='Patch out'
  const line=new Mesh(new TubeGeometry(cable,32,.018,8,false),new MeshBasicMaterial({color:green}))
  line.name='Patch lead'
  panel.add(first,second,line)
  let key=-1,path=cable
  return ([a,b])=>{
    const id=a*16+b
    if(id===key)return path
    first.position.copy(socket(a))
    second.position.copy(socket(b))
    const u=first.position,v=second.position
    const normal=new Vector3(u.y-v.y,v.x-u.x,0).normalize()
    const middle=(t,swivel,z)=>{
      const p=u.clone().lerp(v,t).addScaledVector(normal,swivel)
      p.z=z
      return p
    }
    const next=a===0&&b===15?cable:new CatmullRomCurve3([u.clone(),
      middle(.119,0,.178),middle(.33,-.118,.203),middle(.67,.118,.203),
      middle(.881,0,.178),v.clone()])
    if(path!==next){
      line.geometry.dispose()
      line.geometry=new TubeGeometry(next,32,.018,8,false)
      path=next
    }
    key=id
    return path
  }
}

// Two pear-shaped acoustic loops hang each amber voice on a central wire.
// The sleeves turn back into the body below the pivot pins.
function chassis(g){
  for(const s of [-1,1]){
    const center=pivot(g,.356*s,.856,-.178)
    center.rotation.z=-.232*s
    const loop=new TorusGeometry(1,.164,8,44)
    const h=s>0?.497:.411
    part(center,loop,grape,0,0,-.028,.259,h,.444)
    part(center,loop,purple,0,0,.007,.258,h,.335)
    part(center,rim,lilac,0,0,.056,.244,h-.027,.168)
    const y=h*.541
    strut(center,[0,y,0],[0,h,0],.01,chrome)
    strut(center,[-.207,y,0],[.207,y,0],.006,chrome)
    part(center,globe,gold,0,y,0,.082)
    part(center,globe,cream,-.023,y+.025,.064,.027)
    for(const z of [-.169,.119]){
      part(g,disc,graphite,.401*s,.063,z,.092,.126,.092)
      part(g,disc,lilac,.401*s,.022,z,.094,.015,.094)
    }
    part(g,disc,ink,s*.465,faceY,0,.076,.133,.076).rotation.z=PI/2
    part(g,disc,chrome,s*.559,faceY,0,.054,.057,.054).rotation.z=PI/2
  }
  const c=new Shape()
  c.moveTo(-.626,.622)
  c.bezierCurveTo(-.617,-.173,.617,-.173,.626,.622)
  c.bezierCurveTo(.623,.694,.554,.69,.545,.623)
  c.bezierCurveTo(.426,.023,-.426,.023,-.545,.623)
  c.bezierCurveTo(-.554,.69,-.623,.694,-.626,.622)
  const cradle=new ExtrudeGeometry(c,{depth:.188,bevelSize:.014,bevelThickness:.015,curveSegments:14,bevelSegments:2})
  part(g,cradle,purple,0,.017,-.078)
  part(g,disc,ink,0,.024,0,.42,.047,.227)
  part(g,disc,grape,0,.097,0,.318,.127,.177)
  for(const s of [-1,1])part(g,globe,gold,s*.587,.636,.126,.027)
}

const ride=(wheel,b)=>wheel.set(.56*sin(b),.218-.054*cos(b),.508*cos(b))
function instrument(scene,track){
  const g=new Group()
  g.name='Patchbay • Bend the beat'
  g.rotation.y=PI
  g.position.set(patchbaySite.x-px,.856,patchbaySite.z+.06)
  const material=new MeshPhongMaterial({vertexColors:true,shininess:39,specular:0x51476c})
  const shell=new Group()
  chassis(shell)
  const face=pivot(shell,0,faceY,0)
  face.rotation.x=tilt
  socketBank(face)
  g.add(bake(shell,material))
  const railPoints=[]
  for(let i=-16;i<=16;i++)railPoints.push(ride(new Vector3(),i*.09))
  const rail=new TubeGeometry(new CatmullRomCurve3(railPoints),36,.011,6,false)
  g.add(new Mesh(rail,new MeshBasicMaterial({color:green})))
  const silverWheel=new Group()
  part(silverWheel,disc,chrome,0,0,0,.122,.056,.122)
  part(silverWheel,disc,graphite,0,-.022,0,.123,.011,.123)
  part(silverWheel,disc,silver,0,.031,0,.112,.014,.112)
  part(silverWheel,disc,purple,0,.04,0,.041,.005,.041)
  const wheel=bake(silverWheel,material)
  const lamp=new Mesh(globe,new MeshBasicMaterial({color:lemon}))
  const panel=pivot(g,0,faceY,0)
  panel.rotation.x=tilt
  const patch=patchLead(panel,material)
  patch([0,15])
  panel.add(lamp)
  g.add(wheel)
  scene.add(g)
  track(g,19,.14)
  return {g,wheel,lamp,patch}
}

export function patchbaySynth({scene,track,bus,player,controls,cameras,reduced}){
  const {g,wheel,lamp,patch}=instrument(scene,track),band=noiseBand(bus)
  let played=0
  let browsing=false,struck=-10,time=0
  const dx=()=>patchbaySite.x-px-player.x
  const bend=()=>Math.min(1,Math.max(-1,dx()/.826))
  function listening(){
    const u=dx(),v=patchbaySite.z-player.z
    return browsing&&controls.active&&cameras.active===cameras.eyes&&player.y<.2&&
      v>.62&&Math.hypot(u,v)<3.21&&-u*sin(player.yaw)-v*cos(player.yaw)>.7*Math.hypot(u,v)
  }
  bus.on('start',({mode})=>{browsing=mode==='browse';struck=-10;played=0})
  bus.on('action',action=>{
    if(action!=='scan'||!listening()||time-struck<.18)return
    // The counter's precise hits go through the shop inspector. Keep
    // free playing just outside the grid without doubling any purchase.
    if(band.attached&&shopTarget([bank,loopBank],player,cameras.eyes.position.y))return
    const hit=jackAim(player,cameras.eyes.position.y)
    bus.emit('sound',patchChord(band,hit.socket,hit.bend))
  })
  function pose(t){
    time=t
    if(played!==band.synth){played=band.synth;struck=t}
    if(!g.visible)return
    const play=listening(),dt=t-struck
    const b=play?bend():reduced?0:sin(t*1.56)*.82
    ride(wheel.position,b*1.15)
    wheel.position.y+=.071+(reduced?0:.008*cos(t*4.3))
    if(!reduced&&dt<.49)wheel.position.y+=.048*sin(dt*PI/.49)
    const fraction=reduced?.48:dt<.532?dt/.532:(t*.74+.451)%1
    patch(band.sockets).getPointAt(fraction,lamp.position)
    lamp.scale.setScalar(!reduced&&dt<.532?.051:.038)
  }
  pose(0)
  return pose
}
