// Independent, data-only checks for the single, static, textured cast format.
// Accept interleaved data, re-indexing, seam splits and any image order. Never
// ask a loader to fetch a resource or resolve a URI supplied by a study.
import assert from 'node:assert/strict'
import {crc32} from 'node:zlib'

function png(data,size){
  assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a')
  assert.equal(data.toString('ascii',12,16),'IHDR')
  assert.equal(data.readUInt32BE(16),size)
  assert.equal(data.readUInt32BE(20),size)
  let pixels=0
  for(let start=8;start<data.length;){
    const end=start+8+data.readUInt32BE(start)
    const kind=data.toString('ascii',start+4,start+8)
    assert.equal(data.readUInt32BE(end),crc32(data.subarray(start+4,end)),'bad PNG '+kind)
    if(kind==='IDAT')pixels+=end-start-8
    start=end+4
    if(kind==='IEND'){
      assert.equal(start,data.length)
      assert.ok(pixels>0)
      return
    }
  }
  assert.fail('missing PNG end')
}

export function batchMesh(b,id,{emissive=true,unlitEmission=false,resolution=1024}={}){
  assert.equal(b.toString('ascii',0,4),'glTF','fetch Git LFS assets for '+id)
  assert.equal(b.readUInt32LE(4),2)
  assert.equal(b.readUInt32LE(8),b.length)
  assert.equal(b.toString('ascii',16,20),'JSON')
  const end=20+b.readUInt32LE(12)
  assert.equal(end%4,0)
  assert.equal(b.toString('ascii',end+4,end+8),'BIN\0')
  assert.equal(end+8+b.readUInt32LE(end),b.length)
  const doc=JSON.parse(b.toString('utf8',20,end))
  assert.equal(doc.asset.version,'2.0')
  assert.equal(doc.buffers.length,1)
  const [buffer]=doc.buffers
  assert.equal(buffer.uri,undefined)
  const padding=b.length-end-8-buffer.byteLength
  assert.ok(padding>=0&&padding<=3&&Number.isInteger(padding))
  function bytes(i){
    const v=doc.bufferViews[i],offset=v.byteOffset??0
    assert.equal(v.buffer,0)
    assert.ok(Number.isInteger(offset)&&offset>=0&&Number.isInteger(v.byteLength)&&v.byteLength>0)
    assert.ok(offset+v.byteLength<=buffer.byteLength)
    return b.subarray(end+8+offset,end+8+offset+v.byteLength)
  }
  assert.deepEqual(doc.scenes.map(s=>s.nodes),[[0]])
  assert.equal(doc.scene??0,0)
  assert.equal(doc.nodes.length,1)
  const [node]=doc.nodes
  assert.equal(node.name,id,'lookup by name on pickup')
  assert.equal(node.extras?.model,id)
  assert.equal(node.mesh,0)
  for(const key of ['matrix','translation','scale','rotation','children','skin'])assert.equal(node[key],undefined)
  assert.equal(doc.animations,undefined)
  assert.equal(doc.meshes.length,1)
  assert.equal(doc.meshes[0].primitives.length,1)
  const [p]=doc.meshes[0].primitives
  assert.equal(p.mode??4,4)
  assert.equal(p.targets,undefined)
  assert.equal(p.material,0)
  assert.equal(doc.materials.length,1)
  const [material]=doc.materials
  const pbr=material.pbrMetallicRoughness
  const maps={albedo:pbr.baseColorTexture,normal:material.normalTexture,orm:pbr.metallicRoughnessTexture}
  assert.equal(material.alphaMode??'OPAQUE','OPAQUE')
  assert.ok((material.occlusionTexture?.strength??1)>0)
  assert.ok((pbr.roughnessFactor??1)>0)
  assert.equal(material.occlusionTexture?.index,maps.orm.index,'AO and roughness must share ORM')
  assert.equal(material.occlusionTexture.texCoord??0,0)
  assert.ok((material.normalTexture.scale??1)>0)
  const strength=material.extensions?.KHR_materials_emissive_strength?.emissiveStrength??1
  if(emissive){
    maps.emissive=material.emissiveTexture
    const color=material.emissiveFactor
    assert.ok(Number.isFinite(strength)&&strength>0)
    // Patchgrowl supplies the fourth texture but leaves glTF's black
    // emissiveFactor at its default. Validate all four maps in that case.
    if(unlitEmission)assert.equal(color,undefined)
    else assert.ok(color?.length===3&&color.every(n=>n>=0&&n<=1)&&color.some(n=>n>0))
  }
  assert.equal(doc.images.length,Object.keys(maps).length)
  const seen=new Set()
  for(const [role,map] of Object.entries(maps)){
    assert.equal(map.texCoord??0,0)
    const image=doc.images[doc.textures[map.index].source]
    assert.equal(image.uri,undefined)
    assert.equal(image.mimeType,'image/png')
    assert.ok(!seen.has(image.bufferView),'reused image for '+role)
    seen.add(image.bufferView)
    png(bytes(image.bufferView),resolution)
  }
  function field(index,type,width){
    const a=doc.accessors[index],v=doc.bufferViews[a.bufferView]
    assert.equal(a.type,type)
    assert.equal(a.sparse,undefined)
    assert.equal(a.normalized??false,false)
    const data=bytes(a.bufferView),fmt=a.componentType
    if(type==='SCALAR')assert.ok([5121,5123,5125].includes(fmt))
    else assert.equal(fmt,5126)
    const len=fmt===5121?1:fmt===5123?2:4
    const stride=v.byteStride??width*len,off=a.byteOffset??0
    assert.ok(Number.isInteger(a.count)&&a.count>0&&Number.isInteger(off)&&off>=0)
    assert.ok(Number.isInteger(stride)&&stride>=width*len&&stride%len===0)
    assert.ok(off+(a.count-1)*stride+width*len<=data.length)
    return Array.from({length:a.count},(_,i)=>Array.from({length:width},(_,j)=>{
      const start=off+stride*i+len*j
      const n=fmt===5126?data.readFloatLE(start):data.readUIntLE(start,len)
      assert.ok(Number.isFinite(n))
      return n
    }))
  }
  const pos=field(p.attributes.POSITION,'VEC3',3)
  const bounds=doc.accessors[p.attributes.POSITION]
  for(let axis=0;axis<3;axis++){
    const values=pos.map(p=>p[axis])
    assert.ok(Math.abs(bounds.min[axis]-values.reduce((a,b)=>Math.min(a,b)))<1e-6)
    assert.ok(Math.abs(bounds.max[axis]-values.reduce((a,b)=>Math.max(a,b)))<1e-6)
  }
  const normals=field(p.attributes.NORMAL,'VEC3',3),uv=field(p.attributes.TEXCOORD_0,'VEC2',2)
  const indices=field(p.indices,'SCALAR',1).flat()
  assert.equal(pos.length,normals.length)
  assert.equal(pos.length,uv.length)
  assert.equal(indices.length%3,0)
  assert.ok(indices.every(i=>i<pos.length))
  assert.equal(new Set(indices).size,pos.length,'loose vertices')
  return {pos,normals,uv,indices,doubleSided:material.doubleSided??false,strength}
}

// A strict separating edge in either triangle rules out a positive-area
// intersection. Sharing an edge or a point is fine. Sweep in U first.
const side=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
function separated(a,b){
  const sign=Math.sign(side(...a))
  return a.some((p,i)=>b.every(q=>sign*side(p,a[(i+1)%3],q)<=0))
}
function checkUV(faces){
  const sorted=faces.map((f,i)=>{
    const u=f.map(p=>p[0]),v=f.map(p=>p[1])
    assert.ok(Math.abs(side(...f))>0,'collapsed UV triangle '+i)
    return {f,i,x:Math.min(...u),X:Math.max(...u),y:Math.min(...v),Y:Math.max(...v)}
  }).sort((a,b)=>a.x-b.x)
  for(const [j,a] of sorted.entries())for(let k=j+1;k<sorted.length;k++){
    const b=sorted[k]
    if(a.X<=b.x)break
    if(a.Y<=b.y||b.Y<=a.y)continue
    assert.ok(separated(a.f,b.f)||separated(b.f,a.f),'UV overlap at triangles '+a.i+', '+b.i)
  }
}

const dot=([x,y,z],[a,b,c])=>x*a+y*b+z*c
export function checkMesh({pos,normals,uv,indices}){
  for(const n of normals)assert.ok(Math.abs(Math.hypot(...n)-1)<.0001,'non-unit normal')
  for(const p of uv)assert.ok(p.every(n=>n>=0&&n<=1),'UV out of bounds')
  // Weld seam splits by position only. At each welded vertex the adjacent
  // directed edges must form exactly one cycle, even at a smooth UV seam.
  const ids=new Map(),links=[],volume=[],faces=[]
  const welded=pos.map(p=>{
    const key=p.join()
    if(!ids.has(key)){
      ids.set(key,ids.size)
      links.push(new Map())
      volume.push(0)
    }
    return ids.get(key)
  })
  let minDot=1
  for(let j=0;j<indices.length;j+=3){
    const f=indices.slice(j,j+3)
    faces.push(f.map(i=>uv[i]))
    const [a,b,c]=f.map(i=>pos[i])
    const [x,y,z]=b.map((n,k)=>n-a[k]),[u,v,w]=c.map((n,k)=>n-a[k])
    const normal=[y*w-z*v,z*u-x*w,x*v-y*u],area2=Math.hypot(...normal)
    assert.ok(area2>1e-12,'degenerate triangle '+j/3)
    const vertices=f.map(i=>welded[i])
    volume[vertices[0]]+=dot(a,normal)/6
    for(let i=0;i<3;i++){
      const projection=dot(normal,normals[f[i]])/area2
      assert.ok(projection>0,'opposing corner normal at triangle '+j/3)
      minDot=Math.min(minDot,projection)
      const link=links[vertices[i]],next=vertices[(i+1)%3]
      assert.ok(!link.has(next),'duplicate directed edge at triangle '+j/3)
      link.set(next,vertices[(i+2)%3])
    }
  }
  for(const [i,link] of links.entries()){
    const [first]=link.keys()
    let next=first
    for(let n=1;n<=link.size;n++){
      next=link.get(next)
      assert.notEqual(next,undefined,'open edge at vertex '+i)
      assert.equal(next===first,n===link.size,'non-manifold vertex '+i)
    }
  }
  const pending=new Set(links.keys())
  let shells=0
  while(pending.size){
    const stack=[pending.values().next().value]
    let sum=0
    while(stack.length){
      const v=stack.pop()
      if(!pending.delete(v))continue
      sum+=volume[v]
      for(const u of links[v].keys())if(pending.has(u))stack.push(u)
    }
    assert.ok(sum>0,'inverted or flat shell '+shells)
    shells++
  }
  checkUV(faces)
  return {triangles:faces.length,welded:ids.size,shells,minDot}
}
