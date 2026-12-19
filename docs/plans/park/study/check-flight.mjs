// Node 24. Accept the same optional terrain export as orbit-survey.mjs.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'
import {triangles,tree,occlusion} from '../orbit-survey.mjs'
import {landscapeSource} from './landscape-source.mjs'
import {T,V} from './facets.mjs'
import {createBank} from './bank.mjs'
import {centre,crossing,period,position,length,deck,angleOfView} from './flight.mjs'
import {front} from './front.mjs'

// Resolve the exact viewer sources without needing a GPU. Label planes stay
// opaque in the sightline test, so their canvas only needs a drawing stub.
const plugin=landscapeSource(process.argv[2])
const sources=new Map()
const hook=registerHooks({
  resolve(id,ctx,next){
    const path=plugin.resolveId(id)
    if(!path)return next(id,ctx)
    const url=path.startsWith('\0')?'virtual:valley':pathToFileURL(path).href
    if(id.startsWith('virtual:'))sources.set(url,plugin.load(path))
    return {url,shortCircuit:true}
  },
  load(url,ctx,next){
    if(sources.has(url))return {format:'module',source:sources.get(url),shortCircuit:true}
    return next(url,ctx)
  }
})
const {makeLandscape,groundAt}=await import('./landscape.mjs')
hook.deregister()
const scene=new T.Scene(),flight=new T.Group()
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
const ship=makeLandscape(T,scene),fly=crossing(flight)
delete globalThis.document
const bank=createBank(groundAt(scene))
scene.add(bank)
const find=name=>scene.getObjectByName(name)??flight.getObjectByName(name)
const at=(mesh,i)=>{const m=new T.Matrix4();mesh.getMatrixAt(i,m);return m}
// Check the outside of the entrance against the roof and pedestrian path.
// The rear, compressed view through the door is a scale model only.
const frontage=front()
const roof=new T.Box3(V(-30.5,18.5,-.25),V(30.5,18.8,46.25))
const path=new T.Box3(V(-1.7,.05,-10),V(1.7,2.40,0))
const tri=new T.Triangle()
for(const mesh of frontage.children){
  const attr=mesh.geometry.attributes.position
  for(let i=0;i<attr.count;i+=3){
    tri.setFromAttributeAndIndices(attr,i,i+1,i+2)
    assert(!roof.intersectsTriangle(tri),mesh.name+' intersects the roof')
    assert(!path.intersectsTriangle(tri),mesh.name+' crosses the entrance')
  }
}
scene.updateMatrixWorld(true)
const clue=V(-4.4,8.217,.212)
for(const y of [.95,1.1,1.65]){
  const from=V(0,y,-13.9)
  const ray=new T.Raycaster(from,clue.clone().sub(from).normalize())
  const [hit]=ray.intersectObjects([frontage,find('Luna forecourt')])
  assert(hit?.point.distanceTo(clue)<.19,'Petal gate blocked from '+y+' m by '+hit?.object.name)
}
console.log('Garden clears roof and entrance. Three eye heights see the little boat through the empty setting.')
const ground=find('Valley and mountain')
const surface=tree(triangles(ground,'terrain',new T.Box3().setFromObject(ground)))
const fixed=x=>+x.toFixed(4)

function roots(name,start=0,end=find(name).count){
  const mesh=find(name),foot=V(),gaps=[]
  for(let i=start;i<end;i++){
    const {x,y,z}=V().setFromMatrixPosition(at(mesh,i))
    assert(occlusion(V(x,500,z),V(x,-500,z),[surface],foot))
    gaps.push(y-foot.y)
  }
  const depth=-Math.max(...gaps)
  console.log(name,end-start,'minimum depth',fixed(depth))
  assert(depth>=.0999)
}
const firs=find('Conifers'),trunks=find('Tree trunks'),offset=trunks.count-firs.count
firs.geometry.computeBoundingBox()
let join=Infinity
for(let i=0;i<firs.count;i++){
  const tip=V(0,1,0).applyMatrix4(at(trunks,offset+i))
  const base=V(0,firs.geometry.boundingBox.min.y,0).applyMatrix4(at(firs,i))
  assert(Math.hypot(tip.x-base.x,tip.z-base.z)<1e-5)
  join=Math.min(join,tip.y-base.y)
}
console.log('Firs',firs.count,'minimum trunk overlap',fixed(join))
assert(join>0)
roots('Tree trunks',0,offset)
roots('Tree trunks',offset)
roots('Flower and lollipop stems',0,find('Flower heads').count)
roots('Flower and lollipop stems',find('Flower heads').count)
roots('Toadstool stalks')

// Clip each blade triangle to each projected terrain triangle. Both heights
// vary linearly, so the smallest signed gap occurs on a clipped vertex.
const cross=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x)
function gap(blade,{a,b,c}){
  const area=cross(a,b,c)
  if(!area)return Infinity
  let poly=[blade.a,blade.b,blade.c]
  for(const [p,q] of [[a,b],[b,c],[c,a]]){
    const out=[]
    let prev=poly.at(-1)
    for(const v of poly){
      const u=cross(p,q,prev)/area,w=cross(p,q,v)/area
      if((u<0)!==(w<0))out.push(prev.clone().lerp(v,u/(u-w)))
      if(w>=0)out.push(v)
      prev=v
    }
    poly=out
  }
  return Math.min(...poly.map(v=>v.y-(a.y*cross(b,c,v)+b.y*cross(c,a,v)+c.y*cross(a,b,v))/area))
}
const blades=triangles(find('Three broken crescents'))
const land=[...triangles(find('Surroundings')),...triangles(bank)]
assert.equal(blades.length%3,0)
for(let i=0;i<3;i++){
  const blade=blades.slice(i*blades.length/3,(i+1)*blades.length/3)
  const bounds=new T.Box3()
  for(const f of blade)bounds.union(f.bb)
  const near=land.filter(t=>t.bb.max.x>=bounds.min.x&&t.bb.min.x<=bounds.max.x&&
    t.bb.max.z>=bounds.min.z&&t.bb.min.z<=bounds.max.z)
  const gaps={}
  for(const {bb,...face} of blade)for(const t of near){
    if(t.bb.min.x>bb.max.x||t.bb.max.x<bb.min.x||t.bb.min.z>bb.max.z||t.bb.max.z<bb.min.z)continue
    const g=gap(face,t)
    if(g<(gaps[t.name]??Infinity))gaps[t.name]=g
  }
  assert(gaps['Valley and mountain']>0&&Object.values(gaps).every(d=>d>0))
  console.log('Blade',i+1,Object.fromEntries(Object.entries(gaps).map(([k,v])=>[k,fixed(v)])))
}

// Ray sample the actual opaque hull and its passengers. The clear dome
// and spark trail neither add to nor mask the solid silhouette. Work in
// boat coordinates so the five moving skiffs can share one triangle tree.
const hulls=find('Petal hulls'),boat=new T.Mesh(hulls.geometry)
const hull=tree(triangles(boat,'Skiff',new T.Box3().setFromObject(boat)))
// Verify the moving geometry still fits the all-yaw envelope tested by
// orbit-survey. Bubbles count for clearance even though they transmit light.
let radius=0
for(const mesh of [hulls,find('Glass bubbles')]){
  const p=mesh.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    radius=Math.max(radius,Math.hypot(p.getX(i),p.getZ(i)))
    assert(p.getY(i)>=-1.8)
  }
}
assert(radius<=2)
const sedge=bank.geometry.attributes.position
let nearest=Infinity
for(let i=0;i<sedge.count;i++)nearest=Math.min(nearest,
  Math.hypot(sedge.getX(i)-centre.x,sedge.getZ(i)-centre.z))
console.log('Skiff radius',fixed(radius),'closest sedge vertex',fixed(nearest))
assert(nearest>=18)
const staticView=tree([...land,...blades,...triangles(find('Luna forecourt'),'Forecourt')])
const width=800,height=450
function silhouette(camera,i){
  const world=at(hulls,i),inv=world.clone().invert()
  const eye=camera.position.clone().applyMatrix4(inv)
  const proj=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).multiply(world)
  const rect=hull.bb.clone().applyMatrix4(proj)
  const samples=new Map()
  const x0=Math.floor((1+rect.min.x)*width/2),x1=Math.ceil((1+rect.max.x)*width/2)
  const y0=Math.floor((1+rect.min.y)*height/2),y1=Math.ceil((1+rect.max.y)*height/2)
  assert(x0>=0&&y0>=0&&x1<=width&&y1<=height,'Skiff outside the sampled frame')
  for(let x=x0;x<x1;x++)for(let y=y0;y<y1;y++){
    const end=V((x+.5)*2/width-1,(y+.5)*2/height-1,1).unproject(camera).applyMatrix4(inv)
    const point=V()
    if(occlusion(eye,end,[hull],point))samples.set(y*width+x,point.applyMatrix4(world))
  }
  assert(samples.size)
  return samples
}
const views=[]
for(const [name,[x,,z]] of Object.entries(deck)){
  for(const y of [.95,1.65]){
    const camera=new T.PerspectiveCamera(angleOfView[name],width/height,.035,600)
    camera.position.set(x,y,z)
    camera.lookAt(centre)
    camera.updateMatrixWorld()
    views.push({name:name+' '+y,camera,counts:[0,0,0],min:1,max:0,blocks:{}})
  }
}
const classify=(n,total)=>n===total?0:n?1:2
let spacing=Infinity
for(let frame=0;frame<24;frame++){
  const seconds=period*frame/24
  fly(seconds)
  ship(seconds*91/90)
  const shipView=tree(triangles(find('Veyro'),'Veyro'))
  for(let i=1;i<hulls.count;i++)for(let j=0;j<i;j++){
    spacing=Math.min(spacing,position(seconds,i).point.distanceTo(position(seconds,j).point))
  }
  for(const view of views){
    const {camera,counts,blocks}=view,eye=camera.position
    const shots=Array.from({length:hulls.count},(_,i)=>silhouette(camera,i))
    const result=[]
    for(const pixels of shots){
      const causes=new Set()
      let seen=0
      for(const [key,p] of pixels){
        const other=shots.some(s=>s!==pixels&&s.has(key)&&eye.distanceToSquared(s.get(key))<eye.distanceToSquared(p))
        if(other)causes.add('Skiff')
        const block=occlusion(eye,p,[staticView,shipView])
        if(block)causes.add(block.name)
        if(!other&&!block)seen++
      }
      const type=classify(seen,pixels.size)
      view.min=Math.min(view.min,seen/pixels.size)
      view.max=Math.max(view.max,seen/pixels.size)
      counts[type]++
      for(const key of causes)blocks[key]=(blocks[key]??0)+1
      result.push('WPH'[type]+Math.round(100*seen/pixels.size))
    }
    if(frame%6===0)console.log(view.name,seconds,result.join(' '))
  }
}
console.log('Minimum sampled skiff centre spacing',fixed(spacing))
// Between samples each centre moves at most half a step to its nearest
// sample. Deduct one combined step from their spacing for two 2 m radii.
assert(spacing-length/24>4)
for(const {name,counts,blocks,min,max} of views){
  console.log(name,'whole / partial / hidden',counts,'range',fixed(min),fixed(max),'by blocker',blocks)
  if(name.startsWith('Window'))assert(min>.5)
  else assert(max<.05)
}
