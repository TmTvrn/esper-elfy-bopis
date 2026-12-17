// UPDRAFT. The three rings rise into separate sockets. The return set is
// wound instead of hollow, and has to be caught in the lit order.
import {
  CylinderGeometry,Group,LatheGeometry,MeshBasicMaterial,MeshPhongMaterial,
  TorusGeometry,Vector2
} from 'three'
import {part} from './wonder.js'
import {badge} from './updraft-art.js'
import {centers} from './updraft-feature.js'
import {
  ball,box,chrome,cream,cyl,group,ink,lime,mold,orange,pin,pip,pipe,put,smooth,steel,tau
} from './updraft-parts.js'

const colors=[0xff3430,0x37bdff,0xb6fb13],names=['red','blue','lime']
const navy=0x1b283e
function housing(room,mat,art){
  const g=new Group(),light=new Group()
  for(const [y,r,h,d,c] of [
    [9,211,18,152,navy],[18,211,9,151,cream],[53,205,69,147,cream],
    [89,183,18,141,0xe2cda3],[101,162,9,139,chrome],
    [371,163,21,115,navy],[418,203,83,137,navy],[464,204,13,139,ink],
    [482,191,25,128,steel],[501,166,18,110,navy]
  ])part(g,cyl,c,0,y,0,r,h,d)
  for(let j=0;j<26;j++){
    const a=tau*j/26
    part(g,box,navy,189*Math.sin(a),482,126*Math.cos(a),14,24,7).rotation.y=a
  }
  const handle=[[-67,504,0],[-62,535,0],[-45,545,0],[45,545,0],[62,535,0],[67,504,0]]
  part(g,pipe(handle,10,24),orange,0,0,0)
  part(g,box,navy,0,418,111,297,81,70)
  part(g,box,lime,0,480,137,27,29,12)
  part(g,box,ink,0,478,144,13,11,5)
  for(const s of [-1,1]){
    part(g,ball,navy,s*205,406,10,44,37,47)
    part(g,pin,steel,s*211,406,51,22,22,8)
    part(light,pin,lime,s*211,406,58,13,13,7)
    part(light,pip,0xffffbd,s*207,411,62,4)
  }
  put(room,badge(0,0,418,147,287),art,'Updraft • enamel')
  // The yoke and air key have a common mounting flange.
  part(g,box,navy,0,52,132,343,66,37)
  part(g,pin,ink,91,52,151,30,30,11)
  part(g,pin,lime,91,52,160,22,22,16)
  part(light,ball,0xfff5c6,86,60,168,5)
  for(const y of [27,71])part(g,cyl,ink,-96,y,117,54,8,54)
  const wheel=new Group()
  part(wheel,cyl,orange,0,0,0,52,35,52)
  for(let j=0;j<24;j++){
    const a=tau*j/24
    part(wheel,box,j%8?0xc4460c:cream,51*Math.sin(a),0,51*Math.cos(a),6,31,5).rotation.y=a
  }
  const dial=mold(room,wheel,mat,'Updraft • wheel',-96,49,118)
  for(const [i,c] of colors.entries()){
    const x=(i-1)*64
    part(g,cyl,ink,x,357,0,31,14,31)
    part(light,cyl,c,x,351,0,28,9,28)
    part(g,cyl,navy,x,346,0,24,5,24)
    part(g,pin,ink,x/2,51,152,13,13,8)
    part(light,pin,c,x/2,51,158,9,9,5)
  }
  // The cylinder is an actual flared bell. Two slim molded glints follow
  // its meridians, remaining readable when seen from the end of the shelf.
  const profile=[[137,104],[136,125],[125,150],[111,178],[100,214],[95,255],[94,364]]
  const shell=new LatheGeometry(profile.map(([r,y])=>new Vector2(r,y)),32)
  const glass=new MeshPhongMaterial({transparent:true,depthWrite:false,opacity:.13,color:0xceffff,
    specular:0xffffff,shininess:84})
  const bell=put(room,shell,glass,'Updraft • glass')
  bell.renderOrder=2
  for(const side of [-1,1]){
    const path=profile.map(([r,y])=>[side*.86*r,y,r*.509])
    part(light,pipe(path,1.4,22),0xcff6f1,0,0,0)
    for(let j=0;j<7;j++)part(light,pip,0xdaffc0,side*(81-6*j),150+27*j,63-j*4,1.8+j%3)
  }
  const glow=new MeshBasicMaterial({color:0xc7ff0b,opacity:.16,transparent:true,depthWrite:false})
  const lightCone=new CylinderGeometry(77,115,246,32,1,true)
  put(room,lightCone,glow,'Updraft • cone',0,231,0).renderOrder=1
  const air=Array.from({length:66},(_,j)=>{
    const a=j*tau/22,r=90-.52*j
    return [r*Math.cos(a),117+j*3.5,r*Math.sin(a)]
  })
  part(light,pipe(air,1.2,66),0xb8eb7a,0,0,0)
  mold(room,g,mat,'Updraft • Sky Seeds')
  mold(room,light,new MeshBasicMaterial({vertexColors:true}),'Updraft • light')
  return dial
}

function pieces(room,mat){
  const ring=new TorusGeometry(16,7,6,19)
  const curl=Array.from({length:38},(_,j)=>{
    const r=3+.51*j,a=tau*j/19
    return [r*Math.cos(a),r*Math.sin(a),.44*j-9]
  })
  const spiral=pipe(curl,4.2,39)
  return colors.map((c,i)=>{
    const bead=group(room),pips=new Group(),coil=new Group()
    part(pips,ring,c,0,0,0,1.19,.83,1)
    part(pips,ball,chrome,-11,13,5,6,2,2).rotation.z=.34
    part(coil,spiral,c,0,0,0)
    part(coil,ball,chrome,...curl.at(-1),5)
    const hollow=mold(bead,pips,mat,'Updraft • '+names[i]+' seed')
    const spring=mold(bead,coil,mat,'Updraft • '+names[i]+' spiral')
    return {bead,hollow,spring}
  })
}

export function skySeeds({root,mat,art,bus,reduced,posed}){
  const room=group(root,centers[0],0,1464)
  const wheel=housing(room,mat,art),seeds=pieces(room,mat)
  const lamp=new MeshBasicMaterial()
  const light=put(room,pin,lamp,'Updraft • next color',0,478,148)
  light.scale.set(9,9,3)
  const pointer=put(room,pin,new MeshBasicMaterial({color:cream}),'Updraft • selection',0,31,155)
  pointer.scale.set(5,5,4)
  const progress=[.58,.24,.05],previous=progress.slice()
  let clock=0,start=-3,hard=false,selected=0,turn=0,angle=0
  let locked=[],rejected=-1
  const order=[2,1,0]
  const target=()=>hard?order[locked.length]:selected
  const done=()=>locked.length===3
  function tick(t){
    clock=t
    const f=posed||reduced?1:smooth((t-start)/1.07)
    const time=posed||reduced?0:t
    wheel.rotation.y=angle+(turn*tau/3-angle)*f
    pointer.position.x=32*(selected-1)
    lamp.color.set(done()?cream:colors[target()])
    for(const [i,{bead,hollow,spring}] of seeds.entries()){
      const caught=locked.includes(i)
      const height=caught?1:[.58,.24,.05][i]
      progress[i]=previous[i]+(height-previous[i])*f
      const p=progress[i],a=tau*f+2*i+.85*time
      const wind=(1-p)*(selected===i?1:.44)
      const bounce=rejected===i?Math.sin(f*Math.PI)*49:0
      bead.position.set((i-1)*60+Math.sin(a)*wind*16,133+p*196+bounce+5*wind*Math.sin(a),
        wind*42*Math.cos(a))
      bead.rotation.set(.28*wind,(tau*f+Math.sin(.85*time+i))*wind,(-.6+.68*i)*(1-p)+Math.sin(a)*wind)
      hollow.visible=!hard
      spring.visible=hard
    }
  }
  function next(){
    do{
      turn++
      selected=(selected+1)%3
    }while(locked.includes(selected))
  }
  function tap(lift){
    start=clock
    angle=wheel.rotation.y
    previous.splice(0,3,...progress)
    rejected=-1
    if(done()){
      locked=[]
      hard=!hard
      selected=0
      turn+=3-turn%3
    }else if(!lift)next()
    else if(selected!==target())rejected=selected
    else{
      locked.push(selected)
      if(!done())next()
    }
    tick(clock)
    bus.emit('sound',done()?[[9,0,.25,.2,990],[16,.12,.35,.15,1550],[21,.28,.6,.2,2640]]
      :rejected>=0?[[1,0,.24,.14,710],[-4,.11,.22,.12,550]]:[[10+4*selected,0,.34,.18,1350]])
  }
  function label(lift){
    if(done())return hard?'Spirals matched  ·  Play again':'Sky Seeds caught  ·  Try the spirals'
    const item=names[selected]+(hard?' spiral':' seed')
    if(!lift)return 'Turn wheel  ·  '+item+' selected'
    return 'Lift '+item+'  ·  '+(hard?'Match '+names[target()]:(locked.length+1)+' of 3')
  }
  tick(0)
  return {tap,tick,label}
}
