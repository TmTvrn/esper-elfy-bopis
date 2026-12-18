// Narrow, lossless reader/writer for the captured BOPIS cast format only.
// No import through an editor, no coordinate conversion, no default normals.
import { strict as assert } from 'node:assert';

const MAGIC=0x46546c67, JSON_TAG=0x4e4f534a, BIN_TAG=0x004e4942;
const stride = a => ({ '5122/VEC3':8, '5126/VEC3':12, '5121/VEC4':4,
  '5123/VEC4':8, '5123/SCALAR':2, '5121/SCALAR':1 })[a.componentType+'/'+a.type];
const fields = (obj, names) => assert.deepEqual(Object.keys(obj).sort(), names.split(' ').sort());
const eq=(a,b)=>assert.deepEqual(a,b);
export function parse(bytes) {
  const u=i=>bytes.readUInt32LE(i);
  const length=u(12), end=20+length;
  eq([u(0),u(4),u(8),u(16),u(end+4),end+8+u(end),length%4,u(end)%4],
    [MAGIC,2,bytes.length,JSON_TAG,BIN_TAG,bytes.length,0,0]);
  const doc=JSON.parse(bytes.subarray(20,end));
  const data=bytes.subarray(end+8);
  assert.equal(doc.asset.version,'2.0');
  assert.equal(doc.scene,0);
  assert.equal(doc.scenes.length,1);
  eq(doc.scenes[0].nodes,doc.nodes.map((_,i)=>i));
  eq(doc.buffers,[{byteLength:data.length}]);
  eq([doc.meshes.length,doc.accessors.length,doc.bufferViews.length],
    [doc.nodes.length,3*doc.nodes.length,3*doc.nodes.length]);
  eq(doc.extensionsUsed??[],doc.extensionsRequired??[]);
  const quantized=!!doc.extensionsUsed;
  if(quantized) eq(doc.extensionsUsed,['KHR_mesh_quantization']);
  eq(doc.materials.map(m=>m.alphaMode),['OPAQUE','BLEND']);
  function part(index) {
    const a=doc.accessors[index], v=doc.bufferViews[a.bufferView];
    assert.equal(a.bufferView,index);
    assert.equal(v.buffer,0);
    assert.equal(v.byteOffset%4,0);
    assert(!a.sparse && !a.byteOffset && stride(a) && a.count>0);
    if(a.componentType===5122) assert.equal(v.byteStride,8);
    else assert(!v.byteStride);
    assert.equal(v.byteLength,stride(a)*a.count);
    assert(v.byteOffset>=0 && v.byteOffset+v.byteLength<=data.length);
    return {a, v, stride:stride(a), data:data.subarray(v.byteOffset, v.byteOffset+v.byteLength)};
  }
  const parts=doc.nodes.map((node,k)=>{
    fields(node,'name mesh extras');
    const {model,baked,glass}=node.extras;
    assert(/^[a-zA-Z0-9_-]+$/.test(model));
    assert.equal(node.name,model+(glass?'_shell':''));
    assert.equal(node.mesh,k);
    const mesh=doc.meshes[node.mesh];
    fields(mesh,'primitives');
    assert.equal(mesh.primitives.length,1);
    const p=mesh.primitives[0];
    fields(p,'attributes indices material');
    eq(p.attributes,{POSITION:k*3,COLOR_0:k*3+1});
    assert.equal(p.indices,k*3+2);
    assert.equal(p.material,+glass);
    const pos=part(p.attributes.POSITION), tint=part(p.attributes.COLOR_0), ix=part(p.indices);
    eq([pos.a.type,pos.a.componentType,!!pos.a.normalized,tint.a.type,tint.a.componentType,
      tint.a.normalized,tint.a.count,ix.a.type,ix.a.count%3,!!ix.a.normalized],
      ['VEC3',quantized?5122:5126,quantized,'VEC4',quantized?5121:5123,true,pos.a.count,'SCALAR',0,false]);
    assert([5121,5123].includes(ix.a.componentType));
    const indices=ix.stride===1?ix.data:new Uint16Array(ix.data.buffer,ix.data.byteOffset,ix.a.count);
    for(const i of indices) assert(i<pos.a.count && i<(ix.stride===1?255:65535));
    return {node,mesh,p,pos,tint,ix,indices,quantized,model,baked,glass};
  });
  return {doc,parts};
}
function words(...values) {
  const b=Buffer.alloc(4*values.length);
  values.forEach((n,i)=>b.writeUInt32LE(n,4*i));
  return b;
}
export function build(doc,parts) {
  // Preserve the complete materials array and the source scene, including extras.
  const out={...doc,nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[]};
  out.scenes=[{...doc.scenes[0],nodes:parts.map((_,k)=>k)}];
  let length=0;
  const chunks=[];
  function add(src) {
    const {v,a,data}=src;
    const id=out.bufferViews.length;
    out.bufferViews.push({...v,byteOffset:length,byteLength:data.length});
    out.accessors.push({...a,bufferView:id});
    chunks.push(data);
    const pad=(-data.length)&3;
    if(pad)chunks.push(Buffer.alloc(pad));
    length+=data.length+pad;
    return id;
  }
  for(const {node,mesh,p,pos,tint,ix} of parts) {
    out.nodes.push({...node,mesh:out.meshes.length});
    const attrs={POSITION:add(pos),COLOR_0:add(tint)};
    out.meshes.push({...mesh,primitives:[{...p,attributes:attrs,indices:add(ix)}]});
  }
  out.buffers=[{byteLength:length}];
  const meta=Buffer.from(JSON.stringify(out));
  const json=Buffer.concat([meta,Buffer.alloc((-meta.length)&3,32)]);
  return Buffer.concat([words(MAGIC,2,28+json.length+length,json.length,JSON_TAG),
    json,words(length,BIN_TAG),...chunks]);
}
export function positions(part) {
  const {pos,quantized}=part;
  const {data}=pos;
  const arr=quantized?new Int16Array(data.buffer,data.byteOffset,data.byteLength/2):
    new Float32Array(data.buffer,data.byteOffset,data.byteLength/4);
  const points=[],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<pos.a.count;i++) {
    const j=i*(quantized?4:3);
    const p=[arr[j],arr[j+1],arr[j+2]];
    for(let k=0;k<3;k++) {
      assert(Number.isFinite(p[k]) && (!quantized || p[k]>=-32767));
      min[k]=Math.min(min[k],p[k]);
      max[k]=Math.max(max[k],p[k]);
    }
    points.push(p);
  }
  // Equality includes all stored extremes. Negative zero equals positive zero here.
  assert(min.every((x,k)=>x===pos.a.min[k]) && max.every((x,k)=>x===pos.a.max[k]));
  return points;
}
export function bounds(parts) {
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const {quantized,pos} of parts)for(let k=0;k<3;k++) {
    const scale=quantized?32767:1;
    min[k]=Math.min(min[k],pos.a.min[k]/scale);
    max[k]=Math.max(max[k],pos.a.max[k]/scale);
  }
  return {min,max,dimensions:max.map((v,k)=>v-min[k])};
}
export function compact(src,keep) {
  const data=Buffer.alloc(keep.length*src.stride);
  for(let i=0;i<keep.length;i++) {
    const start=keep[i]*src.stride;
    src.data.copy(data,i*src.stride,start,start+src.stride);
  }
  return {...src,a:{...src.a,count:keep.length},data};
}
export function indexBuffer(src,ix,small) {
  const data=Buffer.alloc(ix.length*(small?1:2));
  for(let i=0;i<ix.length;i++) {
    if(small)data.writeUInt8(ix[i],i);
    else data.writeUInt16LE(ix[i],2*i);
  }
  return {...src,a:{...src.a,componentType:small?5121:5123,count:ix.length},
    data,stride:small?1:2};
}
