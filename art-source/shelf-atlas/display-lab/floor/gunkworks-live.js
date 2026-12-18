// Aim at the soft pump or the paddle independently. A second squeeze
// delivers the next color, and stirring whips the two colors together.
import {
  Color,Group,InstancedMesh,LatheGeometry,Matrix4,Mesh,MeshPhongMaterial,
  SphereGeometry,Vector2
} from 'three'
import {gunkBank,gunkSite,kit,pump,scale,stand} from './gunkworks-feature.js'
import {mixingSet} from './gunkworks-pump.js'
import {stockKits} from './gunkworks-kit.js'

const {PI,max,min,sin,cos}=Math,tau=2*PI
const syrups=[0xff892c,0x03ffd7,0xff2179,0x922cff,0xbaff18].map(c=>new Color(c))
const foam=[0xf1ff93,0xff9bdd,0x95fffe,0xffb535,0xb8ff25].map(c=>new Color(c))
const pumpNotes=[[3,0,.162,.222,1880],[-1,.118,.162,.197,969],[8,.297,.136,.202,2400],
  [10,.417,.155,.221,2700],[13,.545,.225,.197,2100],[20,.786,.25,.185,2450],[15,1.032,.309,.171,2105]]
const stirNotes=Array.from({length:10},(_,i)=>[3+i*2,.121*i,.17+.165*(i===9),.174,1230+145*i])
const smooth=(a,b,t)=>{
  const v=max(0,min(1,(t-a)/(b-a)))
  return v*v*(3-2*v)
}

function syrup(set,group){
  const material=new MeshPhongMaterial({color:0xff77da,specular:0xffacff,shininess:45})
  // Keep the moving surface just inside the taper at all fill levels.
  const points=[[0,0],[34,0],[34,1],[33,1.04],[30,1.07],[22,1.04],[12,1],[0,.962]]
  const juice=new Mesh(new LatheGeometry(points.map(([r,h])=>new Vector2(r,h)),24),material)
  juice.name='Swirl'
  juice.position.set(set.x,26,-100)
  group.add(juice)
  const drops=new InstancedMesh(new SphereGeometry(1,8,5),new MeshPhongMaterial({shininess:43}),46)
  drops.name='Goo and foam'
  drops.frustumCulled=false
  group.add(drops)
  const m=new Matrix4(),tint=new Color()
  function dot(x,y,z,r,c,fy=1){
    const i=drops.count++
    drops.setMatrixAt(i,m.makeScale(r,r*fy,r).setPosition(x,y,z))
    drops.setColorAt(i,c)
  }
  function draw(t,mode,from,to,fill,action){
    drops.count=0
    const whipping=mode===1,charging=mode===0
    const flow=charging?smooth(.44,1.136,t):whipping?smooth(.037,1.313,t):1
    const color=material.color.lerpColors(from,to,flow)
    const volume=fill[0]+(fill[1]-fill[0])*flow,h=26+volume
    juice.scale.y=volume
    const f=1+volume*.00193
    juice.scale.x=juice.scale.z=f
    const speed=whipping?smooth(0,1.44,t):0
    // A complete run of color travels through the flexible tube before
    // the fluid level rises. The throat stays connected as the bulb flexes.
    if(charging&&t<1.14){
      for(let i=0;i<16;i++){
        const a=(t-.086-.04*i)/.414
        if(a<0||a>1)continue
        const q=set.line.getPointAt(a)
        dot(q.x,q.y,q.z,5.76,to)
      }
    }
    for(let i=0;i<15;i++){
      const angle=i*tau/15+tau*4*speed,r=27+3*sin(i)
      const lift=whipping?action*(8+6*sin(3*angle)):6*action
      const y=h+3+lift+sin(3*angle)*2
      dot(set.x+r*sin(angle),y,-100+r*cos(angle),4+2*cos(i*17),i%3?color:foam[i%5])
    }
    if(whipping||charging){
      for(let i=0;i<16;i++){
        const a=i*tau/16,f=(t-(whipping?.289:.567)-.047*(i%7))/(whipping?.733:.485)
        if(f<0||f>=1)continue
        const radius=19+13*sin(PI*f)
        const y=h+f*(1-f)*(whipping?332+96*sin(i*3):212+50*cos(i))
        tint.lerpColors(color,foam[i%5],.69)
        dot(set.x+radius*sin(a),y,-100+radius*cos(a),3.35+1.38*sin(i),tint,1+.73*(1-f))
      }
    }
    drops.instanceMatrix.needsUpdate=drops.instanceColor.needsUpdate=true
  }
  return draw
}

export function pumpDemo({bus,fixed=false,reduced}){
  const demo=new Group(),set=mixingSet(true)
  demo.name='Pump and stir'
  demo.add(set.body,set.cup,set.whisk,set.collars,set.clear)
  const paint=syrup(set,demo)
  let clock=0,started=-4,mode=-1,batch=0
  let from=syrups[0],to=from
  const fill=[42,42]
  function pose(t){
    const pump=mode===0,stir=mode===1
    const action=pump?smooth(0,.18,t)-smooth(.23,.665,t):
      stir?smooth(0,.281,t)-smooth(1.047,1.533,t):0
    const squeeze=pump?action-.153*(smooth(.633,.757,t)-smooth(.765,.964,t)):0
    set.body.scale.set(1+.041*squeeze,1-.237*squeeze,1+.108*squeeze)
    set.whisk.position.y=18+(stir?4.8*action:0)
    set.whisk.rotation.y=stir?-tau*4*smooth(0,1.44,t):0
    paint(t,mode,from,to,fill,action)
  }
  function touch(i){
    if(!reduced&&clock-started<(mode===1?1.55:1.36))return
    started=clock
    mode=i
    from=to
    fill[0]=fill[1]
    if(i===0){
      batch=(batch+1)%syrups.length
      to=syrups[batch]
      fill[1]=min(72,fill[0]+28)
    }else{
      to=foam[batch]
      fill[1]=max(28,fill[0]-14)
    }
    pose(reduced?2:0)
    bus?.emit('sound',i===0?pumpNotes:stirNotes)
  }
  function draw(time,visible=true){
    clock=time
    if(!fixed&&!reduced&&visible&&mode!==-1){
      const t=clock-started
      pose(t)
      if(t>=1.55)mode=-1
    }
  }
  // Catalogue view catches the first curl of pink foam. Explore starts
  // with the paddle in the box-art position. No automatic dispensing.
  if(fixed){mode=1;from=syrups[3];to=foam[1];fill[1]=66}
  pose(fixed?.79:0)
  return {demo,set,draw,touch}
}

export default function gunkworks({scene,track,bus,shop,reduced}){
  const bench=new Group()
  bench.name='Goo Crew • Gunkworks'
  bench.position.set(gunkSite.x,0,gunkSite.z)
  scene.add(bench)
  const show=stockKits(bench)
  const {demo,draw,touch}=pumpDemo({bus,fixed:!shop,reduced})
  demo.scale.setScalar(scale)
  demo.position.set(pump+36*scale,stand-18*scale,.497+89*scale)
  bench.add(demo)
  const slots=gunkBank.slots.map((s,i)=>s.id?s:{...s,demo:()=>touch(i)})
  shop?.register({...gunkBank,slots},[kit],show)
  track(bench,8,.074)
  return time=>draw(time,bench.visible)
}
