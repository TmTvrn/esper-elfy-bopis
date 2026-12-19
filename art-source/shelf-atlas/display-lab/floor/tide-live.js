import {
  BoxGeometry,CatmullRomCurve3,CylinderGeometry,Group,Mesh,MeshPhongMaterial,PlaneGeometry,
  SphereGeometry,TorusGeometry,TubeGeometry,Vector3
} from 'three'
import {part,bake} from './wonder.js'
import {tideBank,raceDemo,waveDemo,berth} from './tide-feature.js'
import {stockWater} from './tide-packs.js'
import {blueberryRacer} from './blueberry.js'
import {currentPrint} from './insert-prints.js'
import {tumbleTub} from './tumbletub.js'

const {PI,sin,cos}=Math
const ink=0x091447,foam=0xc9ffff,lagoon=0x03cbc8,tide=0x048dce,water=0x29cbff
const fuchsia=0xd92c6b,coral=0xff425a,rose=0xff8480,sun=0xffbf26,iris=0x5222ae
const bar=new CylinderGeometry(1,1,1,16),block=new BoxGeometry(),bubble=new SphereGeometry(1,14,9)
const glaze=()=>new MeshPhongMaterial({vertexColors:true,shininess:43,specular:0x7786aa})
const pond=.389,course=1.183,limit=.223

// Depths on the dotted route through the two shoals, sampled every
// eighth of the run. The bow noses into each turn before the wake does.
const run=[4,3,-14,-36,-18,26,35,17,3]
function channel(x){
  const p=clamp((x+limit)/(2*limit))*8,i=Math.min(7,Math.floor(p)),t=p-i
  const a=run[i],b=run[i+1]
  const u=(b-(run[i-1]??a))/2,v=((run[i+2]??b)-a)/2
  return course+.001*(a+(b-a)*t*t*(3-2*t)+t*(1-t)*(u*(1-t)-v*t))
}

function bulb(){
  const grip=new Group()
  part(grip,bubble,fuchsia,0,.044,0,.059,.043,.048)
  part(grip,bubble,coral,0,.055,0,.06,.046,.048)
  part(grip,bubble,rose,-.011,.076,.021,.038,.02,.025)
  part(grip,bubble,foam,-.02,.083,.04,.008,.004,.003)
  const piston=bake(grip,glaze())
  piston.name='Air bulb'
  return piston
}
function trough(){
  const tub=new Group()
  function slab(x,y,z,w,h,d,color){return part(tub,block,color,x,y,z,w,h,d)}
  slab(0,.303,1.144,.903,.056,.698,ink)
  slab(0,.333,1.144,.9,.012,.698,sun)
  slab(0,.349,1.131,.896,.022,.673,tide)
  slab(0,.36,1.114,.882,.007,.606,water)
  slab(0,.374,1.462,.886,.069,.082,ink)
  slab(0,.406,1.445,.883,.013,.11,lagoon)
  slab(0,.412,1.492,.885,.012,.012,foam)
  slab(0,.369,.814,.891,.075,.019,lagoon)
  slab(0,.402,.814,.899,.019,.022,foam)
  // Whitecaps stay behind the shell and clear of the printed route.
  for(let i=0;i<2;i++){
    const y=.39,z=.854+i*.063
    const strand=new CatmullRomCurve3(Array.from({length:15},(_,j)=>
      new Vector3(-.405+.058*j,y,z+.021*cos(j*1.63+i*.813))))
    part(tub,new TubeGeometry(strand,34,.0023,5),i%2?tide:foam,0,0,0)
  }
  for(const s of [-1,1]){
    slab(s*.431,.379,1.115,.027,.086,.623,lagoon)
    slab(s*.431,.419,1.115,.03,.012,.616,foam)
    // A bulb at each mooring. The raised rubber lips take the impact.
    const x=s*.337
    part(tub,bar,coral,x,.409,1.438,.069,.017,.069)
    part(tub,bar,ink,x,.418,1.438,.062,.008,.062)
    for(const y of [.418,.439,.46])
      part(tub,bubble,iris,s*.406,y,course,.013,.013,.075)
    const tube=new CatmullRomCurve3([[x,.415,1.435],[s*.411,.42,1.38],
      [s*.426,.465,course],[s*.413,.493,course],[s*.379,.499,course]].map(p=>new Vector3(...p)))
    part(tub,new TubeGeometry(tube,18,.012,8),coral,0,0,0)
    const spout=part(tub,new CylinderGeometry(.01,.016,.04,10),rose,s*.366,.499,course)
    spout.rotation.z=s*PI/2
    // Two buoys and a pennant at each end echo the flags on the box.
    const c=s===1?iris:sun
    for(const u of [.197,.356]){
      part(tub,bar,c,u*s,.4,.939,.029,.024,.029)
      part(tub,bar,sun,u*s,.465,.939,.0045,.118,.0045)
      part(tub,bubble,s<0?coral:sun,u*s,.534,.939,.009)
    }
    slab(.276*s,.5,.939,.151,.034,.006,c).rotation.z=.08*s
    for(let j=0;j<3;j++)part(tub,bubble,foam,s*(.225+.045*j),.497+.003*j,.943,.005)
  }
  for(let i=0;i<9;i++){
    slab((i-4)*.047,.369,1.505,.043,.026,.005,i%2?iris:sun)
    slab((i-4)*.047,.393,1.505,.043,.018,.005,i%2?foam:iris)
  }
  const bowl=bake(tub,glaze())
  const route=currentPrint('blueberry-channel',new PlaneGeometry(.802,.401))
  route.position.set(0,.3645,course)
  const film=new Mesh(new PlaneGeometry(.835,.566),new MeshPhongMaterial({
    color:0x63dbff,transparent:true,opacity:.123,shininess:53,depthWrite:false
  }))
  film.position.set(0,pond,1.108)
  film.name='Blueberry Current • waterline'
  film.rotation.x=route.rotation.x=-PI/2
  bowl.add(route,film)
  return bowl
}

export const sailDuration=2.14
function clamp(t){return Math.max(0,Math.min(1,t))}
export function sailPose(age,direction){
  // Wind ramps up quickly at release. The bumper takes up the last
  // few millimetres while the mast and hull settle back to level.
  const p=clamp(age/sailDuration),drive=sin(PI*p),squeeze=sin(PI*clamp(age/.38))
  const touch=clamp((age-sailDuration+.4)/.4)
  const x=direction*(-limit*cos(PI*p)+.017*sin(2*PI*p)*drive+.008*sin(2*PI*touch))
  const turn=Math.atan2(channel(x+.004)-channel(x-.004),.008)
  return {
    x,y:pond+.0031*sin(PI*p*5)*drive,z:channel(x),
    pitch:.046*sin(PI*p*4)*drive,roll:-direction*.079*sin(2*PI*p)*drive,
    heading:.086-.46*turn*drive,
    squeeze:1-.48*squeeze,wake:drive
  }
}

export function pondSample({bus,reduced}){
  const exhibit=new Group(),racer=blueberryRacer(),bulbs=[bulb(),bulb()]
  const rings=[],pool=trough()
  exhibit.name='Press and sail'
  exhibit.position.x=berth
  exhibit.add(racer,pool)
  for(const [i,button] of bulbs.entries()){
    button.position.set((i*2-1)*.337,.42,1.438)
    exhibit.add(button)
  }
  const ripples=new TorusGeometry(.046,.003,6,18)
  for(let i=0;i<3;i++){
    const ring=new Mesh(ripples,new MeshPhongMaterial({color:i===1?lagoon:foam}))
    ring.rotation.x=-PI/2
    ring.position.set(0,pond+.0063,course)
    rings.push(ring)
    exhibit.add(ring)
  }
  let t=0,direction=-1,start=-5
  function push(){
    if(t-start<sailDuration)return false
    direction*=-1
    start=t
    bus.emit('sound',[[4,0,.17,.32,1250],[11,.157,.29,.28,2100],[16,.42,.32,.19,1800],
      [18,1.28,.23,.17,1700],[direction>0?23:21,1.94,.48,.22,2900]])
    if(reduced)pose(t)
    return true
  }
  function pose(now){
    t=now
    const age=t-start
    const {x,y,z,pitch,roll,heading,squeeze,wake}=sailPose(reduced?sailDuration:age,direction)
    racer.position.set(x,y,z)
    racer.rotation.set(pitch,heading,roll)
    for(const [i,b] of bulbs.entries())b.scale.y=i*2-1===-direction?squeeze:1
    for(const [i,ring] of rings.entries()){
      const phase=(age*1.82+i/3)%1
      ring.visible=wake>.02 && Math.abs(x-direction*(.14+.108*phase))<.37
      if(!ring.visible)continue
      const behind=x-direction*(.14+.108*phase)
      ring.position.set(behind,pond+.0063,channel(behind))
      ring.scale.set(.67+.38*phase,.65+phase*1.42,.8)
    }
  }
  pose(0)
  return {exhibit,racer,push,pose}
}

export default function boatyardLive({scene,track,shop,bus,reduced}){
  const root=new Group()
  root.name='Splashworks • The boatyard'
  root.position.set(tideBank.x,0,tideBank.z)
  root.rotation.y=tideBank.yaw
  const toy=pondSample({bus,reduced})
  const tub=tumbleTub({bus,reduced,fixed:!shop})
  root.add(toy.exhibit,tub.exhibit)
  const wave={...waveDemo,demo:tub.push,get label(){return tub.label()}}
  const slots=[...tideBank.slots,wave,{...raceDemo,demo:toy.push}]
  stockWater(root,shop,{...tideBank,slots})
  scene.add(root)
  track(root,12,.12)
  return t=>{
    if(!root.visible)return
    toy.pose(reduced?performance.now()/1000:t)
    tub.pose(t)
  }
}
