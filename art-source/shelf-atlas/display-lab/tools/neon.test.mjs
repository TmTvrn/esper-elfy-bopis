// Contract for the original GLBs in 1359258 and revisions 298bfed and fe43c69. Read only
// the known glTF layout of this handoff. Never load scripts or external URIs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {buildFloor} from '../floor/plan.js'

import {cabinetCasts,cabinetPair,batch2,batch3,gallery,approved,polished} from '../floor/cabinet-casts.js'

test('the corrected pair shares shelf and pickup defaults only with both files installed',()=>{
  assert.equal(cabinetPair(null,true),cabinetCasts.neon3)
  assert.equal(cabinetPair(null,false),null)
  for(const key of ['original','constructor','__proto__','other'])assert.equal(cabinetPair(key,true),null)
  for(const [key,pair] of Object.entries(cabinetCasts)){
    assert.equal(cabinetPair(key,true),pair)
    for(const [model,file] of Object.entries(pair))assert.ok(studies.some(([path,id])=>path+'.glb'===file&&model===id))
  }
})
test('the four trial casts require opt-in and preserve the installed cabinet',()=>{
  assert.deepEqual(Object.keys(batch2).sort(),['bin_brawler','hush_behind','moon_harlequin','sporelight_drifter'])
  assert.deepEqual(cabinetPair('batch2',true),{...cabinetCasts.neon3,...batch2})
  assert.deepEqual(cabinetPair('batch2',false),batch2)
  for(const [model,file] of Object.entries(batch2)){
    assert.equal(file,'batch-2/'+model.replaceAll('_','-')+'/'+model+'_b2.glb')
    assert.equal(cabinetPair(null,true)[model],undefined)
  }
})
test('each approved toy follows its own LFS availability and the unfinished cape stays opt-in',()=>{
  const all=Object.keys(polished)
  assert.deepEqual(cabinetPair(null,true,all),{...cabinetCasts.neon3,...approved})
  assert.deepEqual(cabinetPair(null,false,all),approved)
  const only=cabinetPair(null,false,['bin_brawler','hush_behind','__proto__'])
  assert.deepEqual(only,{bin_brawler:polished.bin_brawler})
  assert.equal(cabinetPair(null,false,['hush_behind']),null)
  assert.equal(cabinetPair('original',true,all),null)
  assert.deepEqual(cabinetPair('polish',true,all),{...cabinetCasts.neon3,...polished})
  assert.equal(cabinetPair('polish',false),polished)
})
const studies=[
  ['mab-milktooth/mab_milktooth_study','mab_milktooth',3978,2167],
  ['hushlurk/hushlurk_study','seam_stalker',1522,819],
  ['round-2/mab-milktooth/mab_milktooth_r2','mab_milktooth',4204,2298],
  ['round-2/hushlurk/hushlurk_r2','seam_stalker',1362,751],
  ['round-3/normal-recess-check/mab_milktooth_r2_normals_fixed','mab_milktooth',4204,2298],
  ['round-3/normal-recess-check/hushlurk_r2_normals_fixed','seam_stalker',1362,751]
]
function read(name){
  const b=readFileSync(new URL('../studies/neon/'+name+'.glb',import.meta.url))
  assert.equal(b.toString('ascii',0,4),'glTF','fetch Git LFS assets for '+name)
  const end=20+b.readUInt32LE(12)
  const doc=JSON.parse(b.toString('utf8',20,end))
  const bytes=i=>{const v=doc.bufferViews[i],off=end+8+(v.byteOffset||0);return b.subarray(off,off+v.byteLength)}
  function field(i){
    const a=doc.accessors[i],v=doc.bufferViews[a.bufferView]
    const width={SCALAR:1,VEC2:2,VEC3:3}[a.type],fmt=a.componentType
    assert.ok(fmt===5123||fmt===5126)
    const data=bytes(a.bufferView),len=fmt===5126?4:2
    const stride=v.byteStride||width*len
    return Array.from({length:a.count},(_,j)=>Array.from({length:width},(_,k)=>{
      const at=(a.byteOffset||0)+j*stride+k*len
      return fmt===5126?data.readFloatLE(at):data.readUInt16LE(at)
    }))
  }
  const [mesh]=doc.meshes
  const [p]=mesh.primitives
  assert.equal(doc.meshes.length,1)
  assert.equal(mesh.primitives.length,1)
  const pos=field(p.attributes.POSITION),uv=field(p.attributes.TEXCOORD_0)
  const normals=field(p.attributes.NORMAL),indices=field(p.indices).flat()
  return {doc,bytes,pos,uv,normals,indices}
}
const side=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
// Clip triangle A by the three half planes of B. Edges and single shared
// points have zero area. A raster test alone misses subpixel overlaps.
function overlap(a,b){
  const sign=Math.sign(side(...b))
  let poly=a
  for(let i=0;i<3;i++){
    const out=[],distance=p=>side(b[i],b[(i+1)%3],p)*sign
    for(let j=0;j<poly.length;j++){
      const p=poly[j],q=poly[(j+1)%poly.length],d=distance(p),e=distance(q)
      if(d>=0)out.push(p)
      if(d*e<0)out.push(p.map((v,k)=>v+d/(d-e)*(q[k]-v)))
    }
    poly=out
  }
  let area=0
  for(let j=2;j<poly.length;j++)area+=Math.abs(side(poly[0],poly[j-1],poly[j]))/2
  return area
}
function intersections(triangles){
  const sorted=triangles.map((t,i)=>{
    const u=t.map(p=>p[0]),v=t.map(p=>p[1])
    return {t,i,x:Math.min(...u),X:Math.max(...u),y:Math.min(...v),Y:Math.max(...v)}
  }).sort((a,b)=>a.x-b.x)
  const pairs=[]
  for(const [j,a] of sorted.entries())for(let k=j+1;k<sorted.length;k++){
    const b=sorted[k]
    if(a.X<=b.x)break
    if(a.Y<=b.y||b.Y<=a.y)continue
    const area=overlap(a.t,b.t)
    if(area>1e-13)pairs.push({faces:[a.i,b.i],area})
  }
  return pairs
}

const {accents}=buildFloor()
for(const [name,id,triangles,welded] of studies)test(name+' uses the correct two placements and self-contained PBR maps',t=>{
  const {doc,bytes,pos,uv,normals,indices}=read(name)
  const revised=name.startsWith('round-')
  assert.deepEqual(doc.nodes,[{mesh:0,name:id,...revised?{extras:{model:id,study:'neon-round-2'}}:{}}])
  assert.ok(doc.buffers.every(buffer=>!buffer.uri))
  assert.equal(doc.materials.length,1)
  assert.equal(doc.images.length,3)
  for(const img of doc.images){
    assert.equal(img.mimeType,'image/png')
    assert.equal(img.uri,undefined)
    const png=bytes(img.bufferView)
    assert.equal(png.readUInt32BE(16),1024)
    assert.equal(png.readUInt32BE(20),1024)
  }
  if(name.startsWith('round-3/')){
    // A normal split can renumber vertices but every painted triangle
    // should still have exactly the same footprint on the surface.
    const source=read(studies.find(([path,model])=>path.startsWith('round-2/')&&model===id)[0])
    for(const key of ['POSITION','TEXCOORD_0']){
      const fixed=key==='POSITION'?pos:uv,old=key==='POSITION'?source.pos:source.uv
      assert.deepEqual(indices.map(i=>fixed[i]),source.indices.map(i=>old[i]),key)
    }
    doc.images.forEach((map,i)=>assert.ok(bytes(map.bufferView)
      .equals(source.bytes(source.doc.images[i].bufferView)),map.name))
    for(let j=0;j<indices.length;j+=3){
      const face=indices.slice(j,j+3)
      const [a,b,c]=face.map(i=>pos[i])
      const [x,y,z]=b.map((n,i)=>n-a[i]),[u,v,w]=c.map((n,i)=>n-a[i])
      const normal=[y*w-z*v,z*u-x*w,x*v-y*u]
      for(const i of face){
        const projection=normal.reduce((sum,n,k)=>sum+n*normals[i][k],0)
        assert.ok(projection>0,'reversed normal at triangle '+j/3)
      }
    }
  }
  assert.ok([...pos,...uv,...normals].flat().every(Number.isFinite))
  assert.ok(uv.flat().every(n=>n>=0&&n<=1))
  assert.equal(indices.length,3*triangles)
  assert.equal(pos.length,uv.length)
  assert.equal(pos.length,normals.length)
  const ids=new Map(),vertices=pos.map(p=>{
    const key=p.join()
    if(!ids.has(key))ids.set(key,ids.size)
    return ids.get(key)
  })
  assert.equal(ids.size,welded)
  const edges=new Map(),faces=[]
  for(let j=0;j<indices.length;j+=3){
    const face=indices.slice(j,j+3)
    for(const i of face)assert.ok(i<pos.length)
    const tex=face.map(i=>uv[i])
    assert.ok(Math.abs(side(...tex))>0)
    faces.push(tex)
    const [a,b,c]=face.map(i=>vertices[i])
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      assert.notEqual(u,v)
      const key=Math.min(u,v)+'/'+Math.max(u,v)
      if(!edges.has(key))edges.set(key,[])
      edges.get(key).push(Math.sign(u-v))
    }
  }
  for(const w of edges.values())assert.ok(w.length===2&&w[0]+w[1]===0)
  const y=pos.map(p=>p[1])
  assert.ok(Math.abs(Math.min(...y))<.001&&Math.abs(Math.max(...y)-1)<.001)
  const placements=accents.filter(p=>p.model===id)
  assert.equal(placements.length,2)
  assert.ok(placements.some(p=>p.size>=.8)&&placements.some(p=>p.size<.8))
  const pairs=intersections(faces)
  const summed=pairs.reduce((n,r)=>n+r.area,0)*1024**2
  t.diagnostic(pairs.length+' overlapping UV pairs, summed area '+summed.toFixed(2)+' texels. '+JSON.stringify(pairs.slice(0,2)))
  // Regression ceiling for the unedited handoff. A revised bake should
  // aim for zero and must never add overlaps.
  assert.ok(!revised&&id==='mab_milktooth'?pairs.length<=28&&summed<165:pairs.length===0)
})

test('third group studies stay opt-in and leave other installed editions alone',()=>{
  const installed=Object.keys(approved)
  const current=cabinetPair(null,true,installed)
  assert.deepEqual(cabinetPair('batch3',true,installed),{...current,...batch3})
  assert.deepEqual(cabinetPair('batch3',false),batch3)
  for(const [model,path] of Object.entries(batch3)){
    assert.equal(path,'batch-3/'+model.replaceAll('_','-')+'/'+model+'_b3.glb')
    assert.ok(!Object.hasOwn(current,model))
  }
})

test('the Gallery review swaps only the eight named toys and preserves the original comparison',()=>{
  const installed=Object.keys(approved)
  const current=cabinetPair(null,true,installed)
  assert.deepEqual(Object.keys(gallery).sort(),[
    'cone_tusker','crinkleton','hush_behind','ranger_gecko','spout_tortoise','stripe_grinner','thornwail','vitreel'
  ])
  assert.deepEqual(cabinetPair('gallery',true,installed),{...current,...gallery})
  assert.deepEqual(cabinetPair('gallery',false),gallery)
  assert.equal(cabinetPair('original',true,installed),null)
})
