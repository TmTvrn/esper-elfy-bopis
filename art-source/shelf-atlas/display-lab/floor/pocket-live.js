import {
  BoxGeometry,CylinderGeometry,Group,InstancedMesh,Matrix4,Mesh,MeshPhongMaterial
} from 'three'
import {bake,part} from './wonder.js'
import {controls,deck,games,heart,pocketBank,sweep} from './pocket-feature.js'
import {printMesh,screenPrint} from './pocket-art.js'
import {heartLock,nightSweep} from './pocket-games.js'

const ink=0x160e29,plum=0x351569,grape=0x7425cd,alloy=0x8e8ebd
const box=new BoxGeometry(),disc=new CylinderGeometry(1,1,1,16).rotateX(Math.PI/2)

// Millimetres. The tester bar hooks onto the existing third gear shelf.
// Even the button caps stay behind the 1.65 m plinth line.
function hardware(root,mat,art){
  const g=new Group()
  part(g,box,plum,0,-17,1426,1852,34,350)
  part(g,box,ink,0,223,1260,1852,446,15)
  part(g,box,ink,0,-34,1598,1858,68,20)
  for(const x of [-628,0,628]){
    part(g,box,alloy,x,-5,1230,71,9,55)
    part(g,box,plum,x,-37,1280,65,43,77)
  }
  for(const [i,{u,side,base,accent}] of games.entries()){
    const x=1000*u,m=i?sweep:heart,s=i?1:-1
    // Lift the shorter heart carton to align the two pickup centers.
    part(g,box,plum,x,base/2,1430,side+19,base,321)
    for(const k of [-1,1]){
      const p=x+k*(side/2+6)
      part(g,box,grape,p,base+12,1430,9,25,322)
      part(g,box,accent,p,base+25,1430,6,2,320)
      part(g,box,accent,s*464,-34+k*29,1609,921,4,2)
      part(g,disc,alloy,m+k*236,-34,1610,9,9,5)
      part(g,box,ink,m+k*236,-34,1613,10,2,1).rotation.z=k*.77
    }
    for(let j=-1;j<=1;j++){
      const u=x+j*54
      part(g,box,plum,u,372,1271,27,27,6).rotation.z=Math.PI/4
      part(g,box,accent,u,372,1275,17,17,3).rotation.z=Math.PI/4
    }
    // Arcade stripes and the isolated stand-offs behind each molded tester.
    part(g,box,plum,m,212,1367,417,352,202)
    for(let j=0;j<3;j++)part(g,box,j===1?accent:grape,x-65+j*65,base*.5,1591,49,6,3)
    for(let j=0;j<4;j++){
      part(g,box,j===1?accent:grape,s*918,67+j*95,1396,14,30,251).rotation.x=.265
    }
  }
  const rack=bake(g,mat)
  rack.name='Pocket Arcade • tester bar'
  rack.add(new Mesh(printMesh(),art))
  root.add(rack)
}

function carton({side:a,depth:d,ink:tint,accent},mat){
  const g=new Group()
  part(g,box,tint,0,a/2,-(d+.65)/2,a-2,a,d-.65)
  part(g,box,accent,0,a-5,-d/2,a,4,d)
  part(g,box,ink,0,7,-d/2,a,14,d)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      part(g,box,i===0?accent:grape,s*(a/2-.52),a*.28+i*12,-d/2,1,6,d*.65).rotation.x=.23
    }
  }
  return bake(g,mat).geometry
}
function stock(root,mat,art){
  const shelves=new Map(),pos=new Matrix4()
  for(const [i,p] of games.entries()){
    const {id,capacity,u,base,depth}=p
    const boxes=new InstancedMesh(carton(p,mat),mat,capacity)
    const prints=new InstancedMesh(printMesh(i),art,capacity)
    boxes.name=id
    prints.name=id+' • print'
    for(let j=0;j<capacity;j++){
      pos.makeTranslation(1000*u,base,1598-j*(depth+3))
      boxes.setMatrixAt(j,pos)
      prints.setMatrixAt(j,pos)
    }
    for(const layer of [boxes,prints])layer.computeBoundingSphere()
    shelves.set(id,n=>{boxes.count=prints.count=n})
    root.add(boxes,prints)
  }
  return (id,n)=>shelves.get(id)(n)
}

export default function pocketDuo({scene,track,shop,bus,cameras,reduced,art=screenPrint()}){
  const root=new Group(),mat=new MeshPhongMaterial({vertexColors:true,shininess:56,specular:0x65547c})
  root.name='Pocket Arcade • Heart lock & Night Sweep'
  root.position.set(pocketBank.x,pocketBank.y+deck/1000,pocketBank.z)
  root.rotation.y=pocketBank.yaw
  root.scale.setScalar(.001)
  hardware(root,mat,art)
  const show=stock(root,mat,art)
  const context={root,mat,bus,reduced,posed:!!cameras?.fixed}
  const lock=heartLock(context),lantern=nightSweep(context)
  const slots=[...pocketBank.slots,...controls.map((slot,i)=>{
    const game=i<2?lock:lantern
    return {...slot,get label(){return game.hint(i)},demo:()=>game.tap(i)}
  })]
  shop?.register({...pocketBank,slots},games,show)
  scene.add(root)
  track(root,11,.04)
  return time=>{
    if(root.visible){
      lock.tick(time)
      lantern.tick(time)
    }
  }
}
