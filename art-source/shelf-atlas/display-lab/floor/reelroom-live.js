import {Group,InstancedMesh,Matrix4} from 'three'
import {bake} from './wonder.js'
import {box,disc,hoop,rounded} from './gearbench-parts.js'
import {group} from './treats-parts.js'
import {ink,wood,green,copper,gold,silk,lozenge,paint} from './reelroom-joinery.js'
import feature,{kit,open,bank,ratchets,stock} from './reelroom-feature.js'
import {paper} from './reelroom-print.js'
import {mechanism} from './reelroom-mechanism.js'
import {initial} from './reelroom-state.js'
import {openRoom} from './reelroom-launch.js'

// Three boxed editions. The matched canopy and its vista are visible
// through the packaging, right down to the matching pair of thumb wheels.
function boxes(root,art){
  const g=group()
  rounded(g,green,0,0,0,414,498,182,11)
  box(g,wood,0,0,93,398,481,9)
  box(g,copper,0,113,100,375,193,10)
  box(g,gold,0,113,107,364,184,5)
  box(g,ink,0,-100,99,369,200,9)
  for(const k of [-1,1]){
    disc(g,gold,k*131,-96,104,41,14)
    disc(g,green,k*131,-96,113,33,7)
    hoop(g,silk,k*131,-96,118,21,3)
    lozenge(g,gold,k*131,-96,119,19,27)
    box(g,silk,0,k*222,105,343,6,3)
    for(const j of [-1,1])lozenge(g,gold,k*178,j*222,106,20,22)
  }
  const pictures=group()
  art.panel(pictures,0,true,352,176,0,113,111)
  art.panel(pictures,0,false,178,178,0,-99,105)
  const parts=[bake(g,paint()),...pictures.children].map(({material,geometry,position})=>{
    const mesh=new InstancedMesh(geometry,material,kit.capacity)
    mesh.name=kit.name+' • boxed set'
    for(let i=0;i<kit.capacity;i++)mesh.setMatrixAt(i,
      new Matrix4().makeTranslation((i-1)*464,361+position.y,411+position.z))
    root.add(mesh)
    return mesh
  })
  return (id,n)=>{if(id===kit.id)for(const m of parts)m.count=n}
}

export default function reelroom(context,launch=openRoom){
  const {scene,shop,bus,track,reduced,cameras}=context
  const stand=new Group()
  stand.name=feature.stop.name
  stand.position.set(bank.x,bank.y,bank.z)
  stand.scale.setScalar(.001)
  const art=paper({shelf:new URL('../prints/vendors/reelroom/shelf.webp',import.meta.url).href})
  const show=boxes(stand,art)
  const still=reduced||!!cameras?.fixed
  const toy=mechanism(group(stand,0,864,0),art,{
    still,sound:tones=>bus?.emit('sound',tones),
    start:cameras?.fixed?{furniture:0,window:0,found:[0]}:initial()
  })
  const slots=[{...open,label:'Open Rooms on a Reel',demo(){
    toy.finish()
    launch(context,{start:toy.state(),change:s=>toy.set(s),returnLabel:'Return to shelf'})
  }},...ratchets.map((r,i)=>({...r,label:i?'Turn the window dial':'Turn the furniture dial',demo:()=>toy.turn(i)})),stock]
  bus?.on?.('start',()=>toy.set(initial()))
  shop?.register({...bank,slots},[kit],show,feature.stop)
  scene.add(stand)
  track(stand,9,.03)
  let last=0
  return t=>{
    const dt=Math.min(.1,Math.max(0,t-last))
    last=t
    if(!still&&(stand.visible||toy.active()))toy.tick(dt)
  }
}
