import {
  BoxGeometry,CylinderGeometry,Group,Mesh,MeshPhongMaterial,OctahedronGeometry,Shape
} from 'three'
import {bake,part} from './wonder.js'
import {blister,boxes,curioBank,deck,pouch,puzzles} from './curio-feature.js'
import {labels,printRun} from './curio-art.js'
import {front,pegHeight,relief,stock} from './curio-packs.js'
import {trials} from './curio-trials.js'

const box=new BoxGeometry(),plinth=new CylinderGeometry(1,1,1,12)
const pin=plinth.clone().rotateX(Math.PI/2),jewel=new OctahedronGeometry()
const gold=0xfec853,brass=0x9c532b,navy=0x211632,velvet=0x560e43

// A carved return silhouettes the silver clasp against plum. Its three
// scallops dip below the titles of the catalogue cases across the glass.
function returnPanel(g){
  const edge=new Shape()
  edge.moveTo(-1176,0)
  edge.lineTo(-1176,380)
  edge.quadraticCurveTo(-750,671,-316,412)
  edge.quadraticCurveTo(0,700,316,412)
  edge.quadraticCurveTo(750,671,1176,380)
  edge.lineTo(1176,0)
  edge.closePath()
  const panel=relief(edge,11,2)
  for(const [y,z,c] of [[0,301,brass],[-8,311,gold],[-11,320,velvet],[-24,328,navy]])
    part(g,panel,c,0,y,z)
  for(let i=-6;i<=6;i++){
    const x=i*173,h=Math.abs(i)
    const y=[502,476,385,434,454,437,380][h]
    part(g,jewel,h%2?brass:gold,x,y,339,h?6:11,h?12:21,6)
  }
}

// The two narrow side rims are load-bearing. At the catalogue case below,
// the original glass, raised archive card and eight drawer pulls stay clear.
function rack(root,mat,art){
  const g=new Group()
  part(g,box,velvet,0,-22,645,2398,44,690)
  part(g,box,navy,0,-38,987,2398,76,32)
  for(const y of [-5,-71])part(g,box,gold,0,y,1004,2398,4,4)
  for(const s of [-1,1]){
    const x=s*1180
    for(const v of [384,917]){
      part(g,plinth,brass,x,-311,v,14,534,14)
      for(const y of [-570,-533,-89,-52])part(g,plinth,gold,x,y,v,19,16,19)
    }
    part(g,box,navy,x,-578,650,39,4,754)
    part(g,box,brass,x,101,355,21,202,32)
    part(g,jewel,gold,x,220,355,19,32,19)
  }
  returnPanel(g)
  for(const p of boxes){
    const x=p.u*1000
    if(p===pouch||p===blister){
      const z=p===pouch?front-12.5:front-42.75
      // Broad stop plates sit behind the last bag. A short brass bead
      // at the far end of the peg passes through the cutout.
      const back=z-(p.capacity-1)*(p.depth+7)-8
      part(g,box,navy,x,148,(back+335)/2,147,296,back-335)
      part(g,pin,brass,x,pegHeight,(back+z)/2,2.1,2.1,z-back+8)
      part(g,pin,gold,x,pegHeight,z+6,2.6,2.6,6)
      part(g,box,p.accent,x,281,back,138,6,6)
    }else{
      part(g,box,navy,x,p.base/2,658,p.width+13,p.base,612)
      for(const s of [-1,1]){
        const u=x+s*(p.width/2+7)
        part(g,box,brass,u,18,657,9,36,612)
        part(g,box,p.accent,u,36,657,5,3,612)
      }
    }
  }
  for(const x of [-1163,-809,-506,-194,119,286,468,794,1152]){
    part(g,box,brass,x,-37,1005,4,47,3)
    part(g,jewel,gold,x,-37,1009,9,14,6)
  }
  const shelf=bake(g,mat)
  shelf.name='Cabinet 13 • brass rail'
  shelf.add(new Mesh(labels(),art))
  root.add(shelf)
}

export default function curioPacks({scene,track,bus,shop,reduced,cameras,art=printRun()}){
  const mat=new MeshPhongMaterial({vertexColors:true,shininess:68,specular:0x645269})
  const root=new Group()
  root.name='Cabinet 13 • curio counter'
  root.position.set(curioBank.x,curioBank.y+deck/1000,curioBank.z)
  root.rotation.y=curioBank.yaw
  root.scale.setScalar(.001)
  rack(root,mat,art)
  const show=stock(root,mat,art)
  const samples=trials({root,mat,art,bus,reduced,posed:!!cameras?.fixed})
  const slots=[...curioBank.slots,...samples.map((trial,i)=>({
    ...puzzles[i],get label(){return trial.label()},demo:trial.tap
  }))]
  shop?.register({...curioBank,slots},boxes,show)
  scene.add(root)
  track(root,10,.04)
  return time=>{if(root.visible)for(const sample of samples)sample.tick(time)}
}
