import {Color,Group,InstancedMesh,Matrix4,MeshBasicMaterial,OctahedronGeometry} from 'three'
import {box,disc,post,hoop,rounded} from './gearbench-parts.js'
import {group,PI} from './treats-parts.js'
import {cards} from './reelroom-cards.js'
import {editions} from './reelroom-edition.js'
import {initial,roomState,same} from './reelroom-state.js'
import {gold,copper,green,wood,oil,ink,mount,cabinet,handwheel,paint} from './reelroom-joinery.js'
import {furniture} from './reelroom-furniture.js'
import {lift} from './reelroom-resident.js'

const tau=2*PI
const radius=208/Math.sqrt(3)

// Print on two faces of the lower carousel and two adjacent faces of
// the triangular roller. The unused faces wind back inside the cabinet.
function rollers(root,surface,art){
  const shelf=group(root,0,105,333),roll=group(root,0,675,390-radius)
  const wall=new Group()
  rounded(wall,oil,0,161,0,463,319,23,11)
  for(const k of [-1,1]){
    box(wall,green,0,162,k*12,448,307,8)
    for(const s of [-1,1]){
      post(wall,copper,s*212,162,k*18,6,301)
      post(wall,gold,s*200,162,k*18,2,292)
    }
  }
  const divide=mount(shelf,wall,surface,'Reelroom • double stage')
  const store=[new Map(),new Map()]
  function part(axis,i){
    if(store[axis].has(i))return store[axis].get(i)
    const obj=axis?group():furniture(i,art,surface)
    if(axis)art.panel(obj,i,true,832,416,0,0,radius)
    store[axis].set(i,obj)
    const parent=axis?roll:shelf
    parent.add(obj)
    return obj
  }
  function place(axis,i,j,d,t){
    const a=part(axis,i),b=part(axis,j),key=axis?'x':'y'
    const angle=d*(axis?tau/3:PI)
    if(t===0)for(const p of store[axis].values())p.visible=false
    a.visible=t<1
    b.visible=t>0
    a.rotation[key]=angle*t
    b.rotation[key]=angle*(t-1)
    if(!axis)divide.rotation.y=angle*t
  }
  function settle(s){
    for(const [axis,i] of [s.furniture,s.window].entries()){
      for(const p of store[axis].values())p.visible=false
      const obj=part(axis,i)
      obj.visible=true
      obj.rotation.set(0,0,0)
    }
    divide.rotation.y=0
  }
  return {place,settle}
}

function lights(root,surface){
  const rings=new Group(),matrix=new Matrix4(),tone=new Color()
  const jewels=new InstancedMesh(new OctahedronGeometry(1),new MeshBasicMaterial(),editions)
  jewels.name='Reelroom • collected lamps'
  for(let i=0;i<editions;i++){
    const x=(i-(editions-1)/2)*73
    disc(rings,wood,x,937,572,23,12)
    hoop(rings,gold,x,937,580,18,3)
    matrix.makeScale(13,17,12).setPosition(x,937,585)
    jewels.setMatrixAt(i,matrix)
  }
  mount(root,rings,surface,'Reelroom • gallery')
  root.add(jewels)
  return (found,t=-1)=>{
    for(let i=0;i<editions;i++){
      tone.set(found.includes(i)?cards[i].light:ink)
      if(t>=0&&Math.floor(t*8)%editions===i)tone.setHex(0xfffbe7)
      jewels.setColorAt(i,tone)
    }
    jewels.instanceColor.needsUpdate=true
  }
}

export function mechanism(root,art,{start=initial(),still=false,sound=()=>{},change=()=>{}}={}){
  const material=paint()
  cabinet(root,material)
  const motors=rollers(root,material,art),pins=lights(root,material)
  const dials=[0,1].map(i=>handwheel(root,i,material))
  const actor=lift(root,material)
  let now=0,birthday=-10,encore=-10,match=same(start)
  function spin(axis,i){
    dials[axis].rotation.z=-i*tau/editions
    if(!axis)actor.spool.rotation.y=i*2.11
  }
  function move(axis,i,j,d,t){
    motors.place(axis,i,j,d,t)
    spin(axis,i+d*t)
    if(t===0){
      match=false
      actor.pick(state().window,false)
      sound([[-12+axis*4,0,.058,.091,860]])
    }
    if(t===1)sound([[-5+axis*3,0,.073,.097,1050]])
  }
  function show(s,earned=false){
    motors.settle(s)
    spin(0,s.furniture)
    spin(1,s.window)
    pins(s.found)
    match=same(s)
    if(earned){
      birthday=now
      const n=cards[s.window].tone
      sound([n,n+4,n+7,n+12].map((p,i)=>[p,.089*i,.31,.14,1560]))
      if(s.found.length===editions)encore=now
    }
    actor.pick(s.window,match)
    actor.pose(0,1,0)
  }
  const {state,set,active,turn,step,finish}=roomState({start,still,move,change(s,earned){
    show(s,earned)
    change(s,earned)
  }})
  show(start)
  return {state,active,turn,finish,dials,set(s){set(s);birthday=encore=-10;show(s)},
    tick(dt){
      now+=dt
      if(active())step(dt)
      if(still)return
      const age=now-birthday
      if(match)actor.pose(now,1-Math.exp(-age*7)*Math.cos(age*11),now-encore<3?now*4:0)
      else if(active())actor.pose(0,0,0)
      if(now-encore<3.1)pins(state().found,now-encore<3?now-encore:-1)
    }}
}
