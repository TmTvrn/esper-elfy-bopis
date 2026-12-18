// Station level. The long return points from Science toward the free end
// of Bubbleworks. Keep the shorter side open to the Deep Glow bypass.
import {Group,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,TextureLoader} from 'three'
import {bake} from './wonder.js'
import {beam,box,merge,panel} from './gearbench-parts.js'
import {cutCorner,portal,recesses} from './workshop-passage-site.js'
import {group,ink,lead,copper,gilt,ice,opal,quartz,rock} from './workshop-passage-slate.js'
import {surrounds} from './workshop-passage-surround.js'
import {gate} from './workshop-passage-gate.js'

function threshold(){
  // Claude's registered game plate occupies the middle 524 rows. Keep
  // the whole cut, including the little gear beside the crystal trail.
  const g=new PlaneGeometry(1216,1216*524/1024)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,(250+524*uv.getY(i))/1024)
  const mat=new MeshBasicMaterial({color:0xffffff})
  if(typeof document!=='undefined'){
    mat.visible=false
    const src=new URL('../studies/claude/vendor-production/derivatives/surfaces/workshop-threshold/plate-game.webp',import.meta.url)
    new TextureLoader().load(src.href,map=>{
      map.colorSpace=SRGBColorSpace
      map.anisotropy=8
      mat.map=map
      mat.visible=mat.needsUpdate=true
    })
  }
  const wall=new Mesh(g,mat)
  wall.name='workshop-threshold'
  wall.rotation.y=Math.PI/2
  wall.position.set((-26.371-portal.x)*1000,1188,1000*(recesses.peek.z-portal.z))
  return wall
}

function ribs(body,light){
  // Fold the shell toward the longer side. No ceiling over the daylight
  // path. The ribs hold clear of the marked 2280 mm opening.
  const roof=group(body,0,2741)
  roof.rotation.x=-Math.PI/2
  panel(roof,lead,[[-1500,299],[1581,299],[1581,3086],[-1500,1559]],0,603,0)
  const edges=[[0,1111,355],[0,1111,971],[0,1111,1551],[518,633,2100],[956,188,2636]]
  for(const [i,[x,w,v]] of edges.entries()){
    const z=-v,rise=i>2?76:0
    beam(body,ink,x-w,2380+rise,x+w,2380+rise,z,125,85)
    box(body,copper,x,2337+rise,z+35,2*w,42,26)
    box(light,i%2?opal:quartz,x,2336+rise,z+48,2*w-32,10,4)
    for(const s of [-1,1]){
      const a=x+s*w
      if(i<3||s===1){
        // This brace lies entirely within the wall until the headroom
        // line. Only the sloped portion over the doorway is visible.
        box(body,ink,a+s*30,2211,z,54,355,112)
        beam(body,copper,a,2310,a-s*146,2404,z,54,77)
        if(i<3)box(light,ice,a+s*3,2200,z,6,200,33)
      }
    }
  }
  for(let i=-4;i<=4;i++){
    const d=1621+i*121
    box(body,ink,i*230,2428,-d/2-310,48,43,d)
    if(i%2)box(light,0xffc867,i*230,2407,-d/2-310,12,7,d-22)
  }
  // Bronze spine along the splayed reveal.
  const spine=group(body,33,2648,-2289,.46)
  box(spine,ink,0,0,0,3391,456,101)
  for(const y of [-185,170])box(spine,copper,0,y,-55,3376,38,24)
  for(let j=-8;j<=8;j++)box(spine,rock[(j+9)%7],j*189,0,-57,163,266,21)
}

function path(body,light){
  // Thin inlays lie on one level. From the upper aisle a short warm
  // strand continues beside the portal and joins the existing floor.
  const mat=group(body)
  mat.rotation.x=-Math.PI/2
  panel(mat,ink,[[-1142,5],[1142,5],[1142,2887],[-1142,1610]],2,4,0)
  for(let i=0;i<10;i++){
    const x=(i-4.5)*214,len=1952+x*.543
    box(body,i%2?rock[2]:lead,x,4.4,-len/2-89,204,1,len)
  }
  for(const s of [-1,1]){
    const x=s*1001,d=s>0?2691:1503
    box(body,copper,x,5,-d/2-20,79,2,d)
    box(light,opal,x-s*13,6.2,-d/2-19,14,1,d-11)
    box(body,gilt,x+s*29,6.2,-d/2-19,5,1,d-12)
  }
  for(let i=0;i<4;i++){
    const z=-304-375*i
    for(const s of [-1,1]){
      const chevron=group(body,0,5.6,z)
      chevron.rotation.x=-Math.PI/2
      beam(chevron,0x856255,0,101,342*s,-21,0,32,2)
      beam(chevron,0xc28b60,0,111,342*s,-12,1.2,6,1)
    }
  }
  for(const s of [-1,1]){
    box(body,s===1?gilt:ink,-1765+s*10,1.5,-722,21,3,2860)
    for(let i=0;i<6;i++)
      box(light,s<0?opal:ice,-1765+s*48,2,372-i*441,43,4,43).rotation.y=.7854
  }
}

// Bevel the last stretch of the right post away from the return of
// Bay 16. A straight corner would mask its outermost 28 cm at an angle.
// Leave the inside rail and the whole Latch recess square.
function bevel(mesh){
  const {position}=mesh.geometry.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i)
    position.setX(i,cutCorner(x,z))
  }
  mesh.geometry.computeVertexNormals()
  return mesh
}

export function passage({scene,track}){
  const root=new Group(),body=new Group(),lights=new Group()
  gate(body,lights)
  surrounds(body,lights)
  ribs(body,lights)
  path(body,lights)
  const lanterns=bake(lights,new MeshBasicMaterial({vertexColors:true}))
  lanterns.name='Workshop • lamps and inlays'
  root.name='Workshop • slate passage'
  root.position.set(portal.x,0,portal.z)
  root.scale.setScalar(.001)
  root.add(bevel(merge('Workshop • slate and copper',body,24)),bevel(lanterns),threshold())
  scene.add(root)
  track(root,28)
  return root
}
