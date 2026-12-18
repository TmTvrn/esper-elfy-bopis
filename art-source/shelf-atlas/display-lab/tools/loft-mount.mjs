// Test all shelf sizes, including the packed mesh selected in Gallery.
// The near primitives and Euler order here match the display kit in hall.js.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,BoxGeometry,CylinderGeometry,Euler,Matrix4,OctahedronGeometry,
  Plane,SphereGeometry,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {buildFloor} from '../floor/plan.js'
import {buildSite} from '../floor/site.js'

function facets(geometry){
  const {position}=geometry.attributes
  const point=i=>new Vector3().fromBufferAttribute(position,geometry.index?.getX(i)??i)
  const planes=[]
  for(let i=0;i<(geometry.index?.count??position.count);i+=3){
    const plane=new Plane().setFromCoplanarPoints(point(i),point(i+1),point(i+2))
    if(!planes.some(p=>p.normal.distanceToSquared(plane.normal)<1e-12&&Math.abs(p.constant-plane.constant)<1e-7)){
      planes.push(plane)
    }
  }
  return planes
}
const shapes={
  box:facets(new BoxGeometry()),rod:facets(new CylinderGeometry(.5,.5,1,12)),
  bead:facets(new SphereGeometry(.5,12,8)),bulb:facets(new SphereGeometry(.5,8,5)),
  gem:facets(new OctahedronGeometry(.5)),spire:facets(new CylinderGeometry(.04,.5,1,12))
}
const unit=new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5))

// Clip the whole triangle. Testing its three corners alone misses a
// needle or the thin edge of a fan slicing across a shelf. Ignore a
// tangent touch within one millionth of the part's local diameter.
function enters(poly,planes){
  for(const plane of planes){
    const out=[]
    let a=poly.at(-1),da=plane.distanceToPoint(a)+1e-6
    for(const b of poly){
      const db=plane.distanceToPoint(b)+1e-6
      if((da<0)!==(db<0))out.push(a.clone().lerp(b,da/(da-db)))
      if(db<0)out.push(b)
      a=b
      da=db
    }
    if(!out.length)return false
    poly=out
  }
  return true
}

const scenes=new Map()
async function original(id,pack,includeGlass){
  if(!scenes.has(pack)){
    const file=readFileSync(new URL('../scenery/'+pack+'.glb',import.meta.url))
    const loader=new GLTFLoader().register(()=>({name:'geometryOnly',loadTexture:async()=>null}))
    const {scene}=await loader.parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
    scenes.set(pack,scene)
  }
  const points=[],indices=[]
  for(const part of scenes.get(pack).children){
    if(part.userData.model!==id||part.userData.glass&&!includeGlass)continue
    const g=part.geometry,pos=g.attributes.position
    const start=points.length
    for(let i=0;i<pos.count;i++)points.push(new Vector3().fromBufferAttribute(pos,i))
    for(const i of g.index.array)indices.push(start+i)
  }
  return {indices,points}
}

let floor
export async function checkMounts(id,pack,study,{hanging=false,minimumAnchors=2}={}){
  assert.ok(Number.isInteger(minimumAnchors)&&minimumAnchors>0)
  floor??=buildFloor()
  const mounts=floor.accents.filter(p=>p.model===id)
  assert.ok(mounts.length,id+' has no floor position')
  const cases=[]
  for(const [edition,{points,indices}] of [['packed',await original(id,pack,study.includeGlass)],['new',study]]){
    for(const {x,y,z,ry,size} of mounts){
      const matrix=new Matrix4().makeRotationY(ry).scale(new Vector3().setScalar(size)).setPosition(x,y,z)
      const world=points.map(p=>p.clone().applyMatrix4(matrix))
      const name=[id,edition,size].join(' ')
      const bounds=new Box3().setFromPoints(world)
      // For a hanging figurine seat the topmost vertices against the
      // underside of the hook. Its toes should swing clear of the shelf.
      const joint=hanging?bounds.max.y:y
      const anchors=new Set(world.filter(p=>Math.abs(p.y-joint)<1e-5))
      assert.ok(anchors.size>=(edition==='packed'?1:minimumAnchors),name+' has no mount points')
      cases.push({world,indices,anchors,name,y,bounds,joint})
    }
  }
  const center=new Vector3()
  function put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    if(!shapes[type])return
    center.set(x,y,z)
    const radius=Math.hypot(w,h,d)/2
    for(const spec of cases){
      const {world,indices,anchors,name,bounds}=spec
      if(bounds.distanceToPoint(center)>radius+.008)continue
      const m=new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ'))
      m.scale(new Vector3(w,h,d)).setPosition(center)
      const box=unit.clone().applyMatrix4(m)
      m.invert()
      const contact=hanging?y-h/2:y+h/2
      if(!rx&&!rz&&(type==='box'||type==='rod')&&Math.abs(contact-spec.joint)<(hanging?1e-5:.008)){
        for(const p of anchors){
          const local=p.clone().applyMatrix4(m)
          local.y=0
          if(shapes[type].every(plane=>plane.distanceToPoint(local)<1e-6))anchors.delete(p)
        }
      }
      const clear=hanging?box.min.y>=bounds.max.y-1e-6:box.max.y<=spec.y+1e-6
      if(clear||!box.intersectsBox(bounds))continue
      const local=world.map(p=>p.clone().applyMatrix4(m))
      for(let i=0;i<indices.length;i+=3){
        const tri=[local[indices[i]],local[indices[i+1]],local[indices[i+2]]]
        if(enters(tri,shapes[type]))assert.fail(name+' triangle '+i/3+' strikes '+type+' at '+[x,y,z])
      }
    }
  }
  const api={put,box:(...a)=>put('box',...a),ball:(x,y,z,r,c)=>put('bulb',x,y,z,r,r,r,c),label(){},face(){}}
  buildSite(api)
  floor.decorate(api)
  for(const {name,anchors} of cases){
    if(anchors.size)assert.fail(name+' unsupported at '+[...anchors][0].toArray())
  }
}
