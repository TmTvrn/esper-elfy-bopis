// Node 24. Run after npm --prefix archive/gray-store ci. This study edits no runtime files.
import {registerHooks} from 'node:module'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import * as T from '../../../archive/gray-store/node_modules/three/build/three.module.js'
import {buildFloor} from '../../../art-source/shelf-atlas/display-lab/floor/plan.js'

// Bake authored near-detail triangles into world coordinates. Retain only
// the part of the landscape in the viewing and ride test volume.
const v=(x,y,z)=>new T.Vector3(x,y,z)
const box=(a,b)=>new T.Box3(a,b)
const rideArea=box(v(-7,-15,-85),v(51,22,-19))
export function triangles(group,scope,area=rideArea){
  const out=[]
  group.updateMatrixWorld(true)
  group.traverse(obj=>{
    if(!obj.isMesh || obj.material.isShaderMaterial)return
    const geo=obj.geometry, pos=geo.attributes.position, idx=geo.index
    geo.computeBoundingBox()
    for(let j=0;j<(obj.isInstancedMesh?obj.count:1);j++){
      const m=new T.Matrix4()
      if(obj.isInstancedMesh)obj.getMatrixAt(j,m)
      m.premultiply(obj.matrixWorld)
      const bounds=geo.boundingBox.clone().applyMatrix4(m)
      if(!area.intersectsBox(bounds))continue
      const name=obj.name || scope
      const pts=Array.from({length:pos.count},(_,i)=>v().fromBufferAttribute(pos,i).applyMatrix4(m))
      const pt=i=>pts[idx?idx.getX(i):i]
      for(let i=0;i<(idx?.count??pos.count);i+=3){
        const a=pt(i),b=pt(i+1),c=pt(i+2)
        const bb=new T.Box3().setFromPoints([a,b,c])
        if(area.intersectsBox(bb))out.push({name,bb,a,b,c})
      }
    }
  })
  return out
}
// Split triangle bounds along their longest axis. Use both winding directions
// and report only the first obstruction *between* the viewer and the target.
export function tree(items){
  const bb=new T.Box3()
  for(const f of items)bb.union(f.bb)
  if(items.length<=12)return {bb,items}
  const size=bb.getSize(v())
  const k=size.x>size.z && size.x>size.y?'x':size.z>size.y?'z':'y'
  items.sort((a,b)=>a.bb.min[k]+a.bb.max[k]-b.bb.min[k]-b.bb.max[k])
  const n=items.length>>1
  return {bb,left:tree(items.slice(0,n)),right:tree(items.slice(n))}
}
export function occlusion(eye,target,trees,contact){
  const ray=new T.Ray(eye,target.clone().sub(eye).normalize())
  let nearest=eye.distanceToSquared(target),blocker=null
  const point=v()
  function visit(node){
    if(!ray.intersectsBox(node.bb))return
    if(node.items){
      for(const face of node.items){
        const {a,b,c}=face
        if(!ray.intersectTriangle(a,b,c,false,point))continue
        const d=eye.distanceToSquared(point)
        if(d<nearest){nearest=d;blocker=face;contact?.copy(point)}
      }
    }else{visit(node.left);visit(node.right)}
  }
  for(const index of trees)visit(index)
  return blocker
}


if(import.meta.main)await survey()

async function survey(){
const root = new URL('../../../', import.meta.url)
const floor = 'art-source/shelf-atlas/display-lab/floor/'
const file = floor+'surroundings.js'
const revision = '8029539fa56d9bd58aef74bbbc0990b23b4e508a'
const terrain = process.argv[2] ? readFileSync(process.argv[2],'utf8')
  : execFileSync('git',['show',revision+':'+file],{cwd:root,encoding:'utf8'})
assert.equal(createHash('sha256').update(terrain).digest('hex'),
  'b310bee6eab7d8910fb4fea8c47fa8870060b4c813dc85489b0012d6ab17962e','Expected the close mountain study from '+revision)
const three = new URL('archive/gray-store/node_modules/three/',root)
const hook = registerHooks({
  resolve(id,ctx,next){
    if(id==='three')return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
    if(id.startsWith('three/addons/'))return {url:new URL(id.replace('three/addons/','examples/jsm/'),three).href,shortCircuit:true}
    return next(id,ctx)
  },
  load(url,ctx,next){
    if(url.endsWith('/floor/hall.js'))return {format:'module',source:readFileSync(new URL(url),'utf8')+'\nexport {kit}',shortCircuit:true}
    if(url.endsWith('/floor/arrival.js?survey')){
      // Give each sub-builder its own hall batch for blocker attribution.
      const source=readFileSync(new URL(url),'utf8').replace(
        /^(  )(airship|platformLinks|perimeter|starfall)\(api\)$/gm,
        "$1$2(api.batch('$2'))")
      return {format:'module',source,shortCircuit:true}
    }
    return next(url,ctx)
  }
})
const {kit} = await import(new URL(floor+'hall.js',root))
const {arrival} = await import(new URL(floor+'arrival.js?survey',root))
const {lunaCrest} = await import(new URL(floor+'luna-crest.js',root))
const scene = new T.Scene(), batches=[], solids=[]
function batch(name){
  const group=new T.Group(), parts=kit(group)
  scene.add(group)
  batches.push(()=>{
    parts.build()
    group.children.forEach(mesh=>mesh.name=name)
  })
  return {...parts,batch,solid(name,x,X,z,Z,y=0,Y=10){
      if(y<1.8&&Y>0)solids.push({name,x,X,z,Z})
    },logo(){},face(){},prop(){},figure(){},art(){},opaqueBack:parts.box,
    label(text,x,y,z,ry,w,h){
      const plate=new T.Mesh(new T.PlaneGeometry(w,h))
      plate.position.set(x,y,z)
      plate.rotation.y=ry
      group.add(plate)
    }}
}
arrival(batch('Forecourt'))
for(const bake of batches)bake()
const crest=lunaCrest()
crest.name='Luna crest'
scene.add(crest)

const nearest=solids.map(({name,x,X,z,Z})=>({
  name,gap:Math.hypot(Math.max(x-1.5,1.5-X,0),Math.max(z+32,-32-Z,0))
})).sort((a,b)=>a.gap-b.gap)[0]
console.log('Nearest arrival solid to Window',nearest)
assert(nearest.gap>=.90)
const forecourt=triangles(scene,'Forecourt')
async function valley(x,r,move=false) {
  const old='const orbit={x:80,z:-22,r:30}'
  assert(terrain.includes(old))
  let src=r ? terrain.replace(old,'const orbit={x:'+x+',z:-68,r:'+r+'}') : terrain
  if(move){
    const tag="['pop',8.4*k,-38.8,.95,-.06]"
    assert(src.includes(tag))
    src=src.replace(tag,"['pop',k===1?14.4:-8.4,-38.8,.95,-.06]")
  }
  const {surroundings}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
  return triangles(surroundings({add(){},fog:{color:new T.Color()}}),'Planting')
}
const pitch=32*Math.PI/180, rise=14*Math.sin(pitch), depth=14*Math.cos(pitch)
const track=(x,t)=>v(x+7*Math.cos(t),11.69-rise*Math.sin(t),-68+depth*Math.sin(t))

// Clip world-space triangles to the pod's four vertical side planes. The
// maximum inside the rectangle can occur on an edge between mesh vertices.
function clip(poly,k,bound,sign){
  const out=[]
  let prev=poly.at(-1)
  for(const point of poly){
    const a=(prev[k]-bound)*sign, b=(point[k]-bound)*sign
    if((a<0)!==(b<0))out.push(prev.clone().lerp(point,a/(a-b)))
    if(b>=0)out.push(point)
    prev=point
  }
  return out
}
function sweep(x,items,halfX,halfZ,inflate=true){
  const steps=3600
  const worst={}
  const range=box(v(x-7-halfX-0.1,-15,-68-depth-halfZ-.1),v(x+7+halfX+.1,22,-68+depth+halfZ+.1))
  const near=items.filter(f=>f.bb.intersectsBox(range))
  // Bound the whole arc between adjacent samples using coordinate speeds.
  const dt=Math.PI/steps, guard=inflate?dt:0
  const dx=halfX+7*guard,dz=halfZ+depth*guard
  for(let i=0;i<steps;i++){
    const p=track(x,i*2*dt), bottom=p.y-1.8-rise*guard
    for(const f of near){
      if(f.bb.max.x<p.x-dx||f.bb.min.x>p.x+dx||f.bb.max.z<p.z-dz||f.bb.min.z>p.z+dz)continue
      const key=['Valley and mountain','Stream'].includes(f.name)?f.name:'other'
      if(bottom-f.bb.max.y>=worst[key]?.gap)continue
      let poly=[f.a,f.b,f.c]
      poly=clip(poly,'x',p.x-dx,1)
      poly=clip(poly,'x',p.x+dx,-1)
      poly=clip(poly,'z',p.z-dz,1)
      poly=clip(poly,'z',p.z+dz,-1)
      for(const vertex of poly){
        const gap=bottom-vertex.y
        if(!(gap>=worst[key]?.gap))worst[key]={gap,name:f.name,deg:i*360/steps}
      }
    }
  }
  return worst
}
const fmt=record=>Object.values(record).map(({name,gap,deg})=>name+' '+gap.toFixed(5)+' @'+deg.toFixed(1)).join(' | ')

const staticTree=tree(forecourt)
const {world,job}=buildFloor()
const plan=job.routePlanner(world)
const sites=[
  ['Grand',0,-23.2],['Luna',0,-25],['Mouth',0,-31],['Inside',1,-32],['Window',1.50,-32],['Corner',2.5,-32.5],['Deck',0,-34.5],
  ['East pad',4.85,-34.5],['East edge',5.14,-37.6],['West edge',-5.14,-37.6],
  ['Stern',5,-40.31],['Rail',6.8,-30],['Promenade',8,-29],['Lookout',18,-30],
]
for(const [name,x,z] of sites){
  const point=plan({x:0,y:0,z:1.6},{x,y:0,z}).at(-1)
  assert(point && Math.hypot(point.x-x,point.z-z)<.001,name+' is unreachable')
}
function visibility(x,items,report=false){
  const land=tree(items)
  const summaries=[]
  for(const [site,u,z] of sites){
    if(!report && !['Grand','Luna','Window'].includes(site))continue
    const record=[]
    for(const height of [.95,1.65]){
      const eye=v(u,height,z), blocked={}
      for(let i=0;i<360;i++){
        const target=track(x,i*Math.PI/180)
        target.y-=.9
        const hit=occlusion(eye,target,[land,staticTree])
        if(!hit)continue
        blocked[hit.name]=(blocked[hit.name]??0)+1
      }
      const visible=360-Object.values(blocked).reduce((a,b)=>a+b,0)
      record.push(visible+(report?' '+JSON.stringify(blocked):''))
    }
    summaries.push(site+' '+record.join(' / '))
  }
  console.log(summaries.join(report?'\n':' | '))
}
for(const x of [34,40]){
  for(const r of [0,...Array.from({length:13},(_,i)=>i+18)]){
    const items=await valley(x,r)
    const all=[...items,...forecourt]
    console.log(x,r||'original','aligned',fmt(sweep(x,all,1.2,1.6)),
      'any yaw',fmt(sweep(x,all,2,2)))
    if([0,18,20].includes(r)){
      const sample=sweep(x,all,1.2,1.6,false)
      console.log('Sample only',fmt(sample))
      if(sample.other.gap<0 && sample.other.gap>=-1.8)console.log('Vertex inside pod at',sample.other.deg)
    }
    visibility(x,items,r===18)
    if(x===34 && r===18){
      console.log('Move east lollipop to x=14.4')
      visibility(x,await valley(x,r,true),true)
    }
  }
}
hook.deregister()
}
