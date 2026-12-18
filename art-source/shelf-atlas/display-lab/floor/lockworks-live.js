import {
  BoxGeometry,CylinderGeometry,Group,Mesh,MeshPhongMaterial,OctahedronGeometry
} from 'three'
import {bake,part} from './wonder.js'
import {controls,deck,kits,lockBank,rooms} from './lockworks-feature.js'
import {printRun,rail,ticket} from './lockworks-art.js'
import {hideout,puzzleVault,turnGate} from './lockworks-toys.js'

const box=new BoxGeometry(),socket=new CylinderGeometry(1,1,1,12).rotateX(Math.PI/2)
const dark=0x131226,timber=0x5b1339,amber=0xffb84b,teal=0x176676

// The last two 019-08 cartons are stepped back by 44 mm.
// Follow those steps so the entire mechanism fits behind the plinth line.
function bracket(root,mat,art){
  const g=new Group()
  for(const [a,b,z] of [[-886,282,1428],[282,886,1387]]){
    part(g,box,timber,(a+b)/2,-8,(z+1638)/2,b-a,16,1638-z)
    part(g,box,dark,(a+b)/2,332,z,b-a,664,4)
    part(g,box,amber,(a+b)/2,659,z+3,b-a,5,4)
  }
  part(g,box,dark,0,-35,1634,1773,70,14)
  for(const y of [-4,-65])part(g,box,amber,0,y,1642,1773,4,3)
  const jewel=new OctahedronGeometry()
  for(const x of [-876,-553,-297,16,287,566,879]){
    part(g,jewel,amber,x,-34,1642,7,14,5)
    if(x!==287)part(g,box,teal,x,311,1433,6,622,6)
  }
  for(const [i,u] of Object.values(rooms).entries()){
    const c=kits[i].trim
    part(g,box,timber,u,52,1522,241,104,180)
    part(g,box,amber,u,97,1522,243,6,185)
    part(g,box,dark,u,53,1613,221,66,3)
    for(let j=-2;j<=2;j++){
      part(g,socket,j%2?amber:c,u+j*34,54,1616,j===0?11:6,j===0?11:6,5)
    }
  }
  const frame=bake(g,mat)
  frame.name='Puzzle Palace • puzzle shelf'
  frame.add(new Mesh(rail(),art))
  root.add(frame)
}

function inventory(root,mat,art){
  const lanes=new Map()
  for(const [i,p] of kits.entries()){
    const g=new Group(),d=p.depth,h=p.height
    part(g,box,dark,0,h/2,-(d+1)/2,298,h,d-1)
    for(const sign of [-1,1]){
      part(g,box,p.trim,sign*148.65,h/2,-d/2,1.9,h,d)
      part(g,box,0x17182e,sign*149.66,h/2,-d/2,.36,h-26,d-10)
      for(let j=-1;j<=1;j++){
        part(g,box,j?p.trim:amber,sign*149.88,h/2+j*24,-d/2,.24,12,d*.71).rotation.x=.21
      }
    }
    const template=bake(g,mat),layers=[]
    for(let j=0;j<p.capacity;j++){
      const carton=template.clone()
      const face=i===0?j:i===1?2:j+3
      carton.name=p.id+' • '+(j+1)
      carton.add(new Mesh(ticket(face),art))
      carton.position.set(p.u*1000,j*h,1637)
      root.add(carton)
      layers.push(carton)
    }
    lanes.set(p.id,n=>{for(const [j,m] of layers.entries())m.visible=j<n})
  }
  return (id,n)=>lanes.get(id)(n)
}

export default function lockworks({scene,track,shop,bus,reduced,cameras,art=printRun()}){
  const root=new Group(),mat=new MeshPhongMaterial({vertexColors:true,shininess:57,specular:0x6a5562})
  root.name='Puzzle Palace • Three little locks'
  root.position.set(lockBank.x,lockBank.y+deck/1000,lockBank.z)
  root.rotation.y=lockBank.yaw
  root.scale.setScalar(.001)
  bracket(root,mat,art)
  const show=inventory(root,mat,art)
  const ctx={root,scene,mat,art,bus,reduced,posed:!!cameras?.fixed}
  const house=hideout(ctx),safe=puzzleVault(ctx),gate=turnGate(ctx)
  const games=[house,safe,safe,gate]
  const slots=[...lockBank.slots,...controls.map((p,i)=>({...p,
    get label(){return games[i].label(i-1)},demo:()=>games[i].tap(i-1)}))]
  shop?.register({...lockBank,slots},kits,show)
  scene.add(root)
  track(root,9,.045)
  return t=>{
    if(!root.visible)return
    house.tick(t)
    safe.tick(t)
    gate.tick(t)
  }
}
