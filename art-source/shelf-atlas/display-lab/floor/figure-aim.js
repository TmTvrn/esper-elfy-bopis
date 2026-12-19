import {Box3, DoubleSide, Matrix4, Ray, Vector3} from 'three'
import {levels,STEP} from './levels.js'
import {hiddenByBuilding,shelfScreens} from './visibility.js'

import {canInspect} from './pickable.js'
// Wide wall shots can put the full-size model just behind a shelf lip.
const reach=8.25, shelfReach=6.35, tolerance=Math.tan(.8*Math.PI/180)
const cell=x=>Math.floor(x/3)
const key=(floor,x,z)=>floor+'/'+x+'/'+z

// Adjacent triangles in the figure packs mostly belong to the same part.
// Index short runs lazily, once per geometry, sharing them across copies.
// fromBufferAttribute also handles the normalized, interleaved shorts.
function clusters(g){
  const p=g.attributes.position, index=g.index?.array, count=index?.length??p.count
  const vertex=(v,i)=>v.fromBufferAttribute(p,index?index[i]:i)
  const boxes=[],v=new Vector3()
  for(let i=0;i<count;){
    const start=i,end=Math.min(start+96,count),box=new Box3()
    while(i<end)box.expandByPoint(vertex(v,i++))
    boxes.push({start,end,box})
  }
  return {vertex,boxes}
}

export function createAim(extras=[],opaqueBacks=[]){
  const fixtures=new Map(extras.map(b=>[key(b.level,b.x,b.z),b]))
  const screens=shelfScreens(extras,opaqueBacks),cells=new Map(),parts=new WeakMap(),models=new Map()
  const ray=new Ray(),local=new Ray(),box=new Box3()
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),point=new Vector3()
  const target={min:point,max:point},nearby=[]
  let generation=0

  function register(mesh,model,placements){
    const g=mesh.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    mesh.updateWorldMatrix(true,false)
    placements.forEach((placement,i)=>{
      // A transparent shell and its interior use the same model ID.
      const id=placement.model||model?.replace(/_shell$/,'')
      if(!canInspect(placement,id))return
      const matrix=new Matrix4()
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const bounds=g.boundingBox.clone().applyMatrix4(matrix)
      const center=bounds.getCenter(new Vector3())
      const display=fixtures.get(placement.display)
      // The pitched roof leaves room above a normal floor's height.
      // The bobbin's upper pair still belongs to the Attic.
      const deck=Math.floor((matrix.elements[13]+.001)/STEP)
      const level=display?.level??Math.min(levels.length-1,Math.max(0,deck))
      // Characters can face one another. Use the aisle side of the
      // whole installation when available, even for side-on figures.
      const front=display?.ry??placement.ry??Math.atan2(matrix.elements[8],matrix.elements[10])
      const yaw=placement.reverse?front+Math.PI:front
      const entry={mesh,model:id,placement,center,matrix,bounds,
        limit:placement.size>=.8||display?.radius>4.5?reach:shelfReach,
        inverse:matrix.clone().invert(),scale:matrix.getMaxScaleOnAxis(),
        nx:Math.sin(yaw),nz:Math.cos(yaw),seen:0}
      if(!models.has(id))models.set(id,[])
      models.get(id).push(entry)
      bounds.expandByScalar(tolerance*reach)
      for(let x=cell(bounds.min.x);x<=cell(bounds.max.x);x++)
        for(let z=cell(bounds.min.z);z<=cell(bounds.max.z);z++){
          const k=key(level,x,z)
          if(!cells.has(k))cells.set(k,[])
          cells.get(k).push(entry)
        }
    })
  }

  // Focus a visitor's first view on an actual copy at this display. A
  // narrow silhouette or an open ring can have an empty center. Check a
  // few nearby rays before falling back to the ordinary overview.
  function focus(stop,id,eye,canSee=()=>true){
    const model=id==='amethyst_crawler'?'shardling':id
    const copies=[],origin=new Vector3(stop.x,stop.y+eye,stop.z)
    for(const {placement,center,scale,bounds,limit} of models.get(model)??[]){
      const mount=fixtures.get(placement.display)
      const assigned=placement.reverse||placement.stop
      if(assigned ? assigned!==stop.key :
        mount&&(mount.title!==stop.name||mount.level!==stop.level))continue
      // Match the reticle's surface reach when the center is high
      // overhead. The final ray still needs to hit a visible triangle.
      if(bounds.distanceToPoint(origin)>limit)continue
      const x=stop.x-center.x,z=stop.z-center.z,y=center.y-stop.y-eye
      const d=Math.hypot(x,z)
      const yaw=Math.atan2(x,z),pitch=Math.atan2(y,d)
      if(Math.cos(yaw-stop.yaw)<.5)continue
      copies.push({yaw,pitch,span:scale/Math.hypot(d,y)})
    }
    copies.sort((a,b)=>b.span-a.span)
    for(const {yaw,pitch,span} of copies){
      const view={...stop,yaw,pitch}
      for(const r of [0,.16,.32]){
        for(let i=0;i<(r?8:1);i++){
          view.yaw=yaw+r*span*Math.cos(i*Math.PI/4)
          view.pitch=pitch+r*span*Math.sin(i*Math.PI/4)
          const h=hit(view,eye,true)
          if(h?.model===model && !h.miss && canSee(view,h))return {yaw:view.yaw,pitch:view.pitch}
        }
      }
    }
  }

  function hit(player,eye,beforeRender=false){
    const {x,y,z,pitch,yaw}=player,level=Math.round(y/STEP)
    if(Math.abs(y-level*STEP)>.5)return
    const tilt=Math.cos(pitch)
    ray.origin.set(x,y+eye,z)
    ray.direction.set(-Math.sin(yaw)*tilt,Math.sin(pitch),-Math.cos(yaw)*tilt)
    const X=x+reach*ray.direction.x,Z=z+reach*ray.direction.z
    let best=Infinity,found,prepared=false
    nearby.length=0
    generation++

    // The perpendicular miss is measured at the closest point on the
    // silhouette. A direct hit always beats a neighboring near miss.
    function offer(entry,missSq){
      const d2=local.origin.distanceToSquared(point),distance=Math.sqrt(d2)*entry.scale
      if(distance<.09||distance>entry.limit||missSq>tolerance*tolerance*d2)return
      const score=missSq?reach+Math.sqrt(missSq/d2)+distance*.0001:distance
      if(score>=best)return
      point.applyMatrix4(entry.matrix)
      // A figure can straddle a shelf edge. Test the selected point as
      // well as the conservative whole-box test below.
      if(hiddenByBuilding(ray.origin,target)||screens.hides(ray.origin,target))return
      best=score
      const {model,mesh,placement}=entry
      found={model,mesh,placement,distance,miss:Math.sqrt(missSq)*entry.scale}
    }
    function edge(entry,u,v){
      const missSq=local.distanceSqToSegment(u,v,null,point)
      offer(entry,Math.max(0,missSq))
    }
    function inspect(entry,assist){
      const {mesh,center,scale}=entry
      const g=mesh.geometry
      if(!parts.has(g))parts.set(g,clusters(g))
      const {vertex,boxes}=parts.get(g)
      // Static figures use uniform scale. Cast against this one copy
      // in model space, without raycasting its entire instanced batch.
      local.copy(ray).applyMatrix4(entry.inverse)
      const pad=assist?tolerance*Math.min(reach,ray.origin.distanceTo(center)+scale)/scale:0
      for(const run of boxes){
        if(!local.intersectsBox(assist?box.copy(run.box).expandByScalar(pad):run.box))continue
        for(let i=run.start;i<run.end;i+=3){
          vertex(a,i);vertex(b,i+1);vertex(c,i+2)
          if(assist){edge(entry,a,b);edge(entry,b,c);edge(entry,c,a)}
          else if(local.intersectTriangle(a,b,c,mesh.material.side!==DoubleSide,point))offer(entry,0)
        }
      }
    }
    for(let u=cell(Math.min(x,X));u<=cell(Math.max(x,X));u++)
      for(let v=cell(Math.min(z,Z));v<=cell(Math.max(z,Z));v++){
        const list=cells.get(key(level,u,v))
        if(!list)continue
        for(const entry of list){
          if(entry.seen===generation)continue
          entry.seen=generation
          const {mesh,bounds,center,nx,nz}=entry
          if((!beforeRender&&(!mesh.visible||mesh.parent?.visible===false))||(x-center.x)*nx+(z-center.z)*nz<=0||
            !ray.intersectsBox(bounds)||bounds.distanceToPoint(ray.origin)>Math.min(best,entry.limit))continue
          if(!prepared){screens.prepare(ray.origin);prepared=true}
          if(hiddenByBuilding(ray.origin,bounds)||screens.hides(ray.origin,bounds))continue
          nearby.push(entry)
          inspect(entry,false)
        }
      }
    // Only search the edges when the reticle missed every visible face.
    if(!found)for(const entry of nearby)inspect(entry,true)
    return found
  }
  return {register,hit,focus}
}
