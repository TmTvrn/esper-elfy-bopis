import {
  BoxGeometry,CylinderGeometry,ExtrudeGeometry,Group,MeshBasicMaterial,MeshPhongMaterial,
  Path,Shape,SphereGeometry,TorusGeometry
} from 'three'
import {bake,part,strut} from './wonder.js'
import {pitX} from './pitlane-feature.js'

const {sin,cos,PI}=Math
const ink=0x10132a,black=0x06091a,gun=0x333e60,chrome=0xabbfdb
const amber=0xffb123,lemon=0xffeb88,orange=0xff5c0c,red=0xed2434,white=0xfff8df
const aqua=0x53ffef,blue=0x145afe,lime=0xbfff33
const sides=[-1,1],hub=1.012,axle=2.015
const tile=new BoxGeometry(),ball=new SphereGeometry(1,14,9)
const wheel=new CylinderGeometry(1,1,1,20).rotateX(PI/2)
const rim=new TorusGeometry(1,.036,6,60)
const box=(g,c,...p)=>part(g,tile,c,...p)
const bead=(g,c,...p)=>part(g,ball,c,...p)
const disc=(g,c,x,y,z,r,d)=>part(g,wheel,c,x,y,z,r,r,d)

// A deep running surface with a rolled lip. Tyres touch the inside wall.
function circuit(){
  const outline=new Shape(),hole=new Path()
  outline.absarc(0,0,.96,0,2*PI,false)
  hole.absarc(0,0,.89,0,2*PI,true)
  outline.holes.push(hole)
  return new ExtrudeGeometry(outline,{depth:.343,bevelThickness:.009,bevelSize:.009,bevelSegments:1,curveSegments:32})
}

// Cast the swept folds in pairs. The open center lets the two lanes
// approach one another without ever hiding a racer behind a crosspiece.
function fins(g,s){
  const shape=new Shape()
  shape.moveTo(.025,2.36)
  shape.bezierCurveTo(.47,3.41,1.62,2.59,2.61,3.42)
  shape.bezierCurveTo(2.44,2.55,1.29,2.91,.025,2.36)
  const fold=new ExtrudeGeometry(shape,{
    depth:.072,bevelThickness:.023,bevelSize:.018,bevelSegments:2,curveSegments:16
  })
  for(let i=0;i<3;i++){
    const scale=1-.12*i
    for(const [t,c] of [[0,amber],[.037,i===0?gun:ink]]){
      const p=part(g,fold,c,s*.31*i,2.36*(1-scale)-i*.303-t,.212+.055*(i===0)-t*.51,1,scale,1)
      if(s<0)p.rotation.y=PI
    }
  }
}

function lanes(g,lamps){
  const track=circuit()
  for(const s of sides){
    const x=hub*s,tint=s<0?orange:aqua
    fins(g,s)
    disc(g,gun,x,axle,.321,.995,.171)
    disc(g,ink,x,axle,.434,.949,.078)
    part(g,track,gun,x,axle,.478)
    part(g,rim,tint,x,axle,.825,.934)
    // The deeper ticks mark eighths of a turn on both lanes.
    for(let i=0;i<40;i++){
      const a=PI*i/20
      box(g,i%5?chrome:white,x+.933*sin(a),axle-.933*cos(a),.858,
        i%5?.021:.048,.044,.008).rotation.z=a
    }
    bead(g,black,x,axle,.444,.522,.504,.163)
    part(g,rim,orange,x,axle,.561,.459,.459,1.66)
    part(lamps,rim,amber,x,axle,.615,.415,.415,1.16)
    part(lamps,rim,lemon,x,axle,.635,.358,.358,.606)
    for(let i=0;i<32;i++){
      const a=PI*i/16
      box(g,i%4?amber:lemon,x+.385*sin(a),axle-.385*cos(a),.615,
        .033,.072,.034).rotation.z=a+.24
    }
  }
}

function wheels(g,x,r,c){
  for(const s of sides){
    disc(g,black,x,r,s*.118,r,.078)
    disc(g,c,x,r,s*.159,r*.698,.013)
    disc(g,gun,x,r,s*.168,r*.463,.01)
    disc(g,chrome,x,r,s*.175,r*.224,.008)
  }
}

function puff(g){
  bead(g,orange,.013,.155,0,.31,.106,.145)
  bead(g,orange,.084,.217,0,.174,.101,.137)
  bead(g,ink,.141,.227,0,.133,.068,.143)
  box(g,white,.18,.239,.137,.014,.055,.011).rotation.z=.593
  for(const u of [-.164,.164])wheels(g,u,.084,chrome)
  disc(g,chrome,-.119,.253,0,.119,.205)
  disc(g,black,-.119,.253,.103,.096,.009)
  disc(g,white,-.119,.253,.119,.018,.015)
  // The three bellows curl back to clear the circular rail.
  for(let i=0;i<3;i++)
    bead(g,white,-.292-i*.091,.255+.031*i,0,.087-i*.015,.087-i*.019,.078-i*.014)
}

function buggy(g){
  box(g,ink,0,.124,0,.523,.082,.182)
  box(g,blue,.04,.193,0,.443,.084,.199)
  box(g,lime,-.053,.327,0,.192,.024,.195)
  for(const s of sides){
    const z=s*.092
    strut(g,[-.192,.17,z],[-.126,.321,z],.014,ink)
    strut(g,[.132,.181,z],[.03,.321,z],.019,ink)
    box(g,lime,s*.299,.132,0,.051,.065,.248)
    for(let i=0;i<4;i++)
      box(g,red,s*(.164-i*.014),.142+.029*i,s*.113,.064,.018,.028).rotation.z=.423*s
    wheels(g,s*.189,.101,orange)
  }
}

export default function pitlane({scene,track,player,reduced}){
  const root=new Group()
  root.name='Motor Pool • Veyr Twin Circuit'
  root.position.x=pitX
  const enamel=new MeshPhongMaterial({vertexColors:true,shininess:43,specular:0x3d3751})
  const light=new MeshBasicMaterial({vertexColors:true})
  const frame=new Group(),lamps=new Group()
  lanes(frame,lamps)
  root.add(bake(frame,enamel),bake(lamps,light))
  const lenses=new Group()
  for(const s of sides){
    const x=hub*s
    bead(lenses,gun,x,axle,.625,.24,.24,.125)
    bead(lenses,black,x,axle,.668,.207,.207,.112)
    bead(lenses,white,x-.086,axle+.105,.753,.051,.039,.016)
    bead(lenses,amber,x+.072,axle-.09,.769,.023)
  }
  const eyes=bake(lenses,enamel)
  root.add(eyes)
  const lanesLive=sides.map(s=>{
    const g=new Group(),pivot=new Group()
    pivot.position.set(hub*s,axle,.67)
    root.add(pivot)
    if(s<0)puff(g)
    else buggy(g)
    const toy=bake(g,enamel,true)
    toy.position.y=s<0?-.864:-.858
    if(s>0)toy.rotation.y=PI
    pivot.add(toy)
    let rotor
    if(s<0){
      const blades=new Group()
      for(let i=0;i<7;i++){
        const a=2*PI*i/7
        bead(blades,red,.05*sin(a),-.05*cos(a),0,.016,.042,.009).rotation.z=a-.31
      }
      rotor=bake(blades,enamel,true)
      rotor.position.set(-.119,.253,.111)
      toy.add(rotor)
    }
    return {s,pivot,angle:s<0?-.427:2.57,rotor}
  })
  // Sidestepping winds up one motor. Integrate the rate so switching
  // lanes never teleports either toy, even partway through an inversion.
  let previous=0,bias=0
  function pose(time){
    const dt=Math.min(.08,Math.max(0,time-previous))
    previous=time
    const dx=player.x-pitX
    const near=player.y<1&&player.z>1&&player.z<5&&Math.abs(dx)<2.46
    const target=near?Math.max(-1,Math.min(1,dx)) : 0
    bias+=(target-bias)*(1-Math.exp(-6*dt))
    eyes.position.x=.109*bias
    for(const lane of lanesLive){
      const {s,pivot,rotor}=lane
      const boost=Math.max(0,bias*s)
      lane.angle-=dt*s*(1.02+2.77*boost)
      pivot.rotation.z=lane.angle
      if(rotor)rotor.rotation.z=-lane.angle*7
    }
  }
  pose(0)
  scene.add(root)
  track(root,24)
  return time=>{if(!reduced&&root.visible)pose(time)}
}
