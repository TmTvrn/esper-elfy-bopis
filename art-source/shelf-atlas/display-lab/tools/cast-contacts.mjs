// Audit a static cast in the unit-scale convention used by batchMesh.
// A shell is welded by position across UV and normal seams. An assembly
// is a group of shells with touching surfaces. A completely enclosed part
// that never meets another surface remains separate, as does a flying part.
// Only a strict edge through a face interior counts as a self-crossing.
import {Box3,Ray,Triangle,Vector3} from '../../../../game/node_modules/three/build/three.module.js'

export function castContacts({pos,indices}){
  const points=[],ids=new Map(),parent=[],faces=[]
  const weld=pos.map(p=>{
    const key=p.join()
    if(!ids.has(key)){
      ids.set(key,points.length)
      parent.push(points.length)
      points.push(new Vector3(...p))
    }
    return ids.get(key)
  })
  function root(i){
    while(i!==parent[i]){
      parent[i]=parent[parent[i]]
      i=parent[i]
    }
    return i
  }
  for(let j=0;j<indices.length;j+=3){
    const a=weld[indices[j]],b=weld[indices[j+1]],c=weld[indices[j+2]]
    parent[root(b)]=root(a)
    parent[root(c)]=root(a)
    const p=[points[a],points[b],points[c]]
    faces.push({index:j/3,v:a,p,tri:new Triangle(...p),box:new Box3().setFromPoints(p)})
  }
  // Number shells in GLB face order before sorting for the sweep.
  const shells=new Map()
  for(const f of faces){
    const key=root(f.v)
    if(!shells.has(key))shells.set(key,shells.size)
    f.shell=shells.get(key)
  }
  const links=Array.from({length:shells.size},()=>new Set())
  const ray=new Ray(),point=new Vector3(),uv=new Vector3(),normal=new Vector3()
  const crossings=[]
  function pierces(a,b,same){
    b.tri.getNormal(normal)
    const plane=normal.dot(b.p[0])
    for(let i=0;i<3;i++){
      const u=a.p[i],v=a.p[(i+1)%3]
      if(same){
        // Both endpoints must lie on opposite sides of the target plane,
        // outside float32 noise. Even faces sharing one vertex can fold
        // through one another elsewhere on the hem of a thin shell.
        const d=normal.dot(u)-plane,e=normal.dot(v)-plane
        if(d*e>=0||Math.min(Math.abs(d),Math.abs(e))<=1e-7)continue
      }
      ray.origin.copy(u)
      ray.direction.subVectors(v,u).normalize()
      if(!ray.intersectTriangle(...b.p,false,point)||point.distanceTo(u)>v.distanceTo(u)+1e-9)continue
      if(!same)return true
      b.tri.getBarycoord(point,uv)
      if(Math.min(uv.x,uv.y,uv.z)>1e-6)return true
    }
    return false
  }
  faces.sort((a,b)=>a.box.min.x-b.box.min.x)
  for(let i=0;i<faces.length;i++)for(let j=i+1;j<faces.length;j++){
    const a=faces[i],b=faces[j]
    if(a.box.max.x<b.box.min.x)break
    if(!a.box.intersectsBox(b.box)||links[a.shell].has(b.shell))continue
    const same=a.shell===b.shell
    if(!pierces(a,b,same)&&!pierces(b,a,same))continue
    if(same)crossings.push({shell:a.shell,faces:[a.index,b.index],point:point.toArray()})
    else{
      links[a.shell].add(b.shell)
      links[b.shell].add(a.shell)
    }
  }
  const seen=new Set(),groups=[]
  for(const i of links.keys()){
    if(seen.has(i))continue
    const parts=new Set([i])
    for(const k of parts){
      seen.add(k)
      for(const j of links[k])parts.add(j)
    }
    groups.push([...parts])
  }
  return {groups,links,crossings}
}
