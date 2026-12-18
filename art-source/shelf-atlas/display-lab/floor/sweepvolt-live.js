import {BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial} from 'three'
import {step} from './sweepvolt-parts.js'
import {scrubber} from './sweepvolt-scrubber.js'
import {wash} from './sweepvolt-bay.js'
import feature,{equipment,station} from './sweepvolt-feature.js'

const {sin,cos,PI,min}=Math
function dryingArc(group){
  // One thin crescent of water. Both edges feather out, and only the
  // section directly under the ceiling strip gets a bright reflection.
  const segments=52,rows=7,xyz=[],rgb=[],indices=[]
  for(let i=0;i<=segments;i++){
    const u=i/segments,a=2.373-3.517*u
    for(let j=0;j<rows;j++){
      const k=j/(rows-1),w=sin(PI*u),r=430+158*(k-.5)*w+6*sin(2.33*i+.4*j)
      xyz.push(-192+r*cos(a),24,856+r*sin(a))
      const light=Math.exp(-((u-.571)**2)*254)*(.47+.45*sin(j*21+i*4))
      rgb.push(.056+light,.11+light,.123+.83*light,.83*sin(PI*k)*w**.38)
      if(i<segments&&j<rows-1){
        const a=i*rows+j,b=a+rows
        indices.push(a,a+1,b,a+1,b+1,b)
      }
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new Float32BufferAttribute(rgb,4))
  g.setIndex(indices)
  const mat=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
  const trace=new Mesh(g,mat)
  trace.name='SweepVolt • drying arc'
  group.add(trace)
  return level=>{
    mat.opacity=.283+.717*level
    g.setDrawRange(0,Math.round((.391+.609*level)*segments)*(rows-1)*6)
  }
}
const durations=[1.748,1.466,.782,1.035]
const sounds=[
  [[92,0,.814,.074,357],[134,.33,1.13,.055,528],[167,1.492,.127,.068,603]],
  [[513,0,.104,.085,891],[378,.262,.282,.052,934],[316,.684,.242,.073,652]],
  [[248,0,.139,.079,963],[140,.584,.149,.073,739]],
  [[444,0,.092,.069,813],[268,.722,.107,.069,538]]
]

export default function sweepvolt({scene,track,shop,bus,reduced}){
  const group=new Group()
  group.name=feature.stop.name
  group.position.set(station.x,station.y,station.z)
  group.rotation.y=station.yaw
  group.scale.setScalar(.001)
  scene.add(group)
  const machine=scrubber(group),arc=dryingArc(group),service=wash(group)
  const actions=equipment.map(()=>({value:0,target:0}))
  let clock=0,wet=.658
  function render(){
    const [drive,tap,press,mop]=actions
    machine.pose(drive.value,.38+.62*sin(PI*drive.value))
    arc(wet)
    service(tap.value,tap.flow??0,press.value,mop.value)
  }
  function update(i,t){
    const a=actions[i],f=step(a.start,a.end,t)
    a.value=a.target?f:1-f
    if(i===0)wet=a.initial+(a.target-a.initial)*f
    if(i===1)a.flow=a.target?min(1,sin(PI*f)*5):0
    if(t>=a.end)a.running=false
  }
  function press(i){
    const a=actions[i]
    if(a.running&&clock<a.end)return
    a.start=clock
    a.end=clock+durations[i]
    a.running=true
    a.target=1-a.target
    a.initial=wet
    update(i,reduced?a.end:clock)
    render()
    slots[i].label=equipment[i].actions[a.target]
    bus?.emit('sound',sounds[i])
  }
  // Depth differs by almost a metre from the tank to the mop clips.
  // Aim at the actual surfaces, even when approaching from cart height.
  const slots=equipment.map(({u,h,w,height,actions},i)=>({u,h,w,height,label:actions[0],demo:()=>press(i)}))
  slots.forEach((slot,i)=>{
    const {front}=equipment[i]
    shop?.register({...station,front,reach:3.693,slots:[slot]},[],()=>{},feature.stop)
  })
  render()
  track(group,9,.085)
  return t=>{
    clock=t
    if(!shop||reduced||!group.visible)return
    let changed=false
    for(const [i,a] of actions.entries())if(a.running){
      update(i,t)
      changed=true
    }
    if(changed)render()
  }
}
