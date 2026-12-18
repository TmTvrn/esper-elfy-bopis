// From a pinned BOPIS checkout with its sibling Save Sparky sources, call
// node path/to/rebuild.mjs pilot_quib_3d full /tmp/quib.glb
// Omitting the output filename compares in memory. No pack is rewritten.
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {parse,build,positions,bounds,indexBuffer} from './glb.mjs';
import {lab,capture,endCapture} from './capture.mjs';
const [id,tier='full',target]=process.argv.slice(2);
assert(/^[a-z0-9_]+_3d$/.test(id) && ['full','shelf'].includes(tier),'Use model_id_3d full|shelf [destination.glb]');
const root=new URL('../'+id+'/',import.meta.url);
const info=JSON.parse(fs.readFileSync(new URL('metrics.json',root),'utf8'));
const {repair}=await import(new URL('repair.mjs',root));
const hash=data=>createHash('sha256').update(data).digest('hex');
function extents(x) {
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
 x.position.forEach((v,i)=>{const k=i%3;lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v)});
 const scale=Math.max(...hi.map((v,i)=>v-lo[i]));
 const origin=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2];
 return {lo,hi,origin,scale};
}
function pack(part,shape,frame) {
 const {position,color,alpha}=shape,{origin,scale}=frame;
 assert.equal(position.length,color.length);
 assert(!alpha||alpha.length*3===position.length);
 const xyz=[],colors=[],indices=[],seen=new Map(),min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
 let culled=0;
 for(let i=0;i<position.length;i+=9){
  const opacity=alpha?.[i/3]??1;
  if((opacity<1)!==part.glass)continue;
  assert(opacity>0&&opacity<=1);
  const corners=[i,i+3,i+6].map(j=>{
   const p=origin.map((x,k)=>Math.round((position[j+k]-x)/scale*32767));
   const c=[color[j],color[j+1],color[j+2],alpha?.[j/3]??1].map(x=>Math.round(x*255));
   assert(p.every(x=>x>=-32767&&x<=32767)&&c.every(x=>x>=0&&x<=255));
   return [p,c];
  });
  const [p,q,r]=corners.map(([v])=>v);
  const [a,b,c]=q.map((n,k)=>n-p[k]),[x,y,z]=r.map((n,k)=>n-p[k]);
  if(a*y===b*x&&b*z===c*y&&c*x===a*z){culled++;continue}
  for(const [v,tint] of corners){
   const key=[...v,...tint].join();
   if(!seen.has(key)){
    seen.set(key,seen.size);
    xyz.push(...v,0);colors.push(...tint);
    v.forEach((x,k)=>{min[k]=Math.min(min[k],x);max[k]=Math.max(max[k],x)});
   }
   indices.push(seen.get(key));
  }
 }
 assert(seen.size>0&&seen.size<65535&&indices.length%3===0);
 const pos={...part.pos,a:{...part.pos.a,min,max,count:seen.size},data:Buffer.from(Int16Array.from(xyz).buffer)};
 const tint={...part.tint,a:{...part.tint.a,count:seen.size},data:Buffer.from(colors)};
 const ix=indexBuffer(part.ix,indices,false);
 return {...part,pos,tint,ix,culled};
}

const source=fs.readFileSync(path.join(lab,'scenery',info.pack+'.glb'));
assert.equal(hash(source),info.packSHA256,'Use the pinned scenery pack with Git LFS objects');
const packSource=parse(source);
const bytes=build(packSource.doc,packSource.parts.filter(p=>p.model===id));
assert.equal(hash(bytes),info.original.sha256,'Source figure differs from the captured original');
const {doc,parts}=parse(bytes);
const t=await capture(id);
endCapture();
const frame=extents(t.original);
for(const part of parts){
 const ref=pack(part,t.original,frame);
 for(const k of ['pos','tint','ix']) assert(ref[k].data.equals(part[k].data),'Source pose changed at '+k);
}
const change=repair(t,tier==='shelf');
assert.deepEqual(extents(change),frame);
const out=build({...doc,asset:{...doc.asset,generator:doc.asset.generator+' · Optional glass repair'}},parts.map(p=>pack(p,change,frame)));
const current=parse(out);
for(const p of current.parts) positions(p);
assert.deepEqual(bounds(current.parts),info.bounds);
for(const k of ['nodes','materials','meshes','scenes','extensionsUsed','extensionsRequired']) assert.deepEqual(current.doc[k],doc[k]);
assert.equal(hash(out),info[tier].sha256,'Output fingerprint differs');
if(target) fs.writeFileSync(target,out,{flag:'wx'});
console.log(id,tier,info[tier].triangles,'triangles',out.length,'bytes',hash(out));
