// Run from display-lab with node studies/astra-kit/measure.mjs.
// Game mm from the bottom center of the carton front, +Z toward shoppers.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {GLTFLoader} from '../../../../../archive/gray-store/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {cabinetWall} from '../../floor/cabinet-wall.js'
import {cabinetCasts} from '../../floor/cabinet-casts.js'
import {batchMesh} from '../../tools/batch-mesh.mjs'

// Collect only the boxed stock. Each back panel gives the full carton
// dimensions. Its grins logo sits 26 mm forward of the front datum.
const slots=[],skip=()=>{}
let back,front
cabinetWall.build({
  put:skip,ball:skip,label:skip,art:skip,
  box(x,y,z,w,h,d){
    if(d===.048)back={x,bottom:y-h/2,w,h}
  },
  logo(key,x,y,z){
    if(key==='grins'&&back?.x===x)front=z-.026
  },
  figure(id,x,y,z,size,yaw){
    if(front!==undefined){
      assert.equal(x,back.x)
      slots.push({id,...back,base:y-back.bottom,depth:z-front,size,yaw})
    }
    back=front=undefined
  }
})
assert.equal(slots.length,6,'Check the six Split Grins carton placements')

// Monotone chain. Open counterclockwise hulls in XY and ZY, respectively.
function hull(points,axis){
  const plane=points.map(p=>[p[axis],p[1]]).sort(([x,y],[u,v])=>x-u||y-v)
  const turn=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
  function half(){
    const edge=[]
    for(const p of plane){
      while(edge.length>=2&&turn(edge.at(-2),edge.at(-1),p)<=0)edge.pop()
      edge.push(p)
    }
    return edge.slice(0,-1)
  }
  const lower=half()
  plane.reverse()
  return lower.concat(half())
}

// Orthographic previews use one horizontal scan per game millimetre.
// Merge overlapping intervals so hidden triangles add no seams or bulk.
// Clearance always uses the complete mesh bounds, never this preview.
function projection(points,indices,axis){
  const rows=new Map()
  for(let i=0;i<indices.length;i+=3){
    const p=[points[indices[i]],points[indices[i+1]],points[indices[i+2]]].sort((a,b)=>a[1]-b[1])
    const [a,b,c]=p
    for(let y=Math.ceil(a[1]-.5);y+.5<c[1];y++){
      const at=(u,v)=>Math.round(u[axis]+(v[axis]-u[axis])*(y+.5-u[1])/(v[1]-u[1]))
      const x=at(a,c),z=y+.5<b[1]?at(a,b):at(b,c)
      if(x===z)continue
      if(!rows.has(y))rows.set(y,[])
      rows.get(y).push([Math.min(x,z),Math.max(x,z)])
    }
  }
  let path=''
  for(const [y,runs] of rows){
    let last
    const emit=()=>{path+='M'+last[0]+' '+y+'H'+last[1]+'v1H'+last[0]+'Z'}
    for(const run of runs.sort((a,b)=>a[0]-b[0])){
      if(last&&run[0]<=last[1])last[1]=Math.max(last[1],run[1])
      else{
        if(last)emit()
        last=run
      }
    }
    emit()
  }
  return path
}

const mm=n=>Math.round(n*1e5)/100
function measure({id,w,h,base,depth,size,yaw},edition,vertices,indices){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const points=vertices.map(([x,y,z])=>[
    mm(size*(x*c+z*s)),mm(base+size*y),mm(depth+size*(z*c-x*s))
  ])
  const shape=process.argv.includes('--html')?
    {face:projection(points,indices,0),profile:projection(points,indices,2)}:{}
  const bounds=f=>[0,1,2].map(i=>f(...points.map(p=>p[i])))
  return {id,edition,min:bounds(Math.min),max:bounds(Math.max),
    width:mm(w),height:mm(h),base:mm(base),yaw,size:mm(size),
    front:hull(points,0),side:hull(points,2),...shape}
}

const loop=readFileSync(new URL('../../scenery/loop.glb',import.meta.url))
assert.equal(loop.toString('ascii',0,4),'glTF','Fetch scenery/loop.glb with Git LFS')
const {scene}=await new GLTFLoader().parseAsync(loop.buffer.slice(loop.byteOffset,loop.byteOffset+loop.length),'')
const rows=[]
for(const slot of slots){
  const {id}=slot
  const mesh=scene.children.find(m=>m.userData.model===id)
  assert.ok(mesh,'Missing Loop model '+id)
  const p=mesh.geometry.attributes.position
  rows.push(measure(slot,'original',Array.from({length:p.count},(_,i)=>[p.getX(i),p.getY(i),p.getZ(i)]),mesh.geometry.index?.array??Array.from({length:p.count},(_,i)=>i)))
  const file=cabinetCasts.neon3[id]
  if(!file)continue
  const url=new URL('../neon/'+file,import.meta.url)
  if(!existsSync(url))continue
  const data=readFileSync(url)
  if(data.toString('ascii',0,7)==='version')continue // Optional Git LFS pointer
  const {pos,indices}=batchMesh(data,id,{emissive:false})
  rows.push(measure(slot,'neon3',pos,indices))
}
// An optional standalone proof embeds only the six existing portraits.
// It runs without the lab server and reads draft artwork locally.
if(process.argv.includes('--html')){
  const read=path=>readFileSync(new URL(path,import.meta.url))
  const roster=new Map(read('../../casting/roster.tsv').toString().trim().split('\n').map(line=>{
    const [id,name,gallery]=line.split('\t')
    return [id,{name,gallery}]
  }))
  const toys=Object.fromEntries(slots.map(({id})=>{
    const jpg=read('../../casting/refs/'+id+'.jpg')
    assert.equal(jpg.readUInt16BE(),0xffd8,'Fetch portrait '+id+' with Git LFS')
    return [id,{...roster.get(id),src:'data:image/jpeg;base64,'+jpg.toString('base64')}]
  }))
  const json=JSON.stringify({rows,toys}).replaceAll('<','\\u003c')
  console.log(read('fit.html').toString().replace('<!--DATA-->',()=>json))
}else console.log(JSON.stringify(rows))
