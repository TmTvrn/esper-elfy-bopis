// Pinned BOPIS scenery to an independent, posed companion. See README.md.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {parse,build,positions,bounds,indexBuffer} from '../glb.mjs';
import {cleanPart} from './clean.mjs';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
function extents(x) {
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
 x.position.forEach((v,i)=>{const k=i%3;lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v)});
 const scale=Math.max(...hi.map((v,i)=>v-lo[i]));
 const origin=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2];
 return {lo,hi,origin,scale};
}
function pack(part,shape,frame,cleanAfter) {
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
  if(!cleanAfter&&a*y===b*x&&b*z===c*y&&c*x===a*z){culled++;continue}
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
 if(cleanAfter)return cleanPart({...part,pos,tint,ix,indices}).cleaned;
 return {...part,pos,tint,ix,culled};
}
const stats=(bytes,parts)=>({
 sha256:hash(bytes),bytes:bytes.length,
 vertices:parts.reduce((n,p)=>n+p.pos.a.count,0),
 triangles:parts.reduce((n,p)=>n+p.ix.a.count/3,0),
 shellTriangles:parts.filter(p=>p.glass).reduce((n,p)=>n+p.ix.a.count/3,0)
});

export async function recast(info,tiers){
 const {family,id}=info;
 assert(['tide','hollow','orbit','gale'].includes(family));
 const {lab,capture,endCapture}=await import('./'+family+'/capture.mjs');
 const {repair}=await import('./'+family+'/repairs.mjs');
 const source=fs.readFileSync(path.join(lab,'scenery',info.pack+'.glb'));
 assert.equal(hash(source),info.packSHA256,'Use the original pinned pack, hydrated via Git LFS');
 const {doc:scene,parts:all}=parse(source);
 const input=all.filter(p=>p.model===id);
 const isolated=build(scene,input.map(p=>cleanPart(p).cleaned));
 assert.equal(hash(isolated),info.original.sha256,'Pose or source export changed');
 const {doc,parts}=parse(isolated);
 const pose=await capture(id);
 endCapture();
 const frame=extents(pose.original);
 assert.deepEqual(frame,info.pivot);
 // The two adapter families differ in how they cull collapsed corners.
 const post=family==='orbit'||family==='gale';
 for(const p of parts){
   const rebuilt=pack(p,pose.original,frame,post);
   if(rebuilt.culled){
     // A collapsed triangle may have claimed one or more vertex slots
     // before the old exporter filtered its indices. Match ordered corners.
     const ix=new Uint16Array(rebuilt.ix.data.buffer,rebuilt.ix.data.byteOffset,rebuilt.ix.a.count);
     assert.equal(ix.length,p.indices.length);
     for(let j=0;j<ix.length;j++)for(const [k,n] of [['pos',8],['tint',4]]){
       const q=ix[j]*n,r=p.indices[j]*n;
       assert(rebuilt[k].data.subarray(q,q+n).equals(p[k].data.subarray(r,r+n)),id+' corner '+j);
     }
   }else for(const k of ['pos','tint','ix'])assert(rebuilt[k].data.equals(p[k].data),id+' source '+k);
 }
 const exports={};
 for(const tier of tiers){
   assert(tier==='full'||tier==='shelf');
   const shape=repair(pose,frame,tier==='shelf'&&!info.shared);
   assert.deepEqual(extents(shape),frame,id+' moved a bound');
   const edited=parts.map(p=>pack(p,shape,frame,post));
   const bytes=build({...doc,asset:{...doc.asset,generator:doc.asset.generator+' · Optional '+family+' repair'}},edited);
   const fresh=parse(bytes);
   assert.deepEqual(bounds(fresh.parts),info.bounds);
   for(const k of ['nodes','materials','meshes','scenes','extensionsUsed','extensionsRequired'])
     assert.deepEqual(fresh.doc[k],doc[k],id+' changed '+k);
   for(const [i,p] of fresh.parts.entries()){
      positions(p);
      if(parts[i].glass&&info.preserveShell){
          for(const k of ['pos','tint','ix'])assert(p[k].data.equals(parts[i][k].data),id+' changed '+k+' of the alpha shell');
      }
   }
   const metrics=stats(bytes,fresh.parts);
   if(info[tier])assert.equal(metrics.sha256,info[tier].sha256,id+' '+tier+' fingerprint changed');
   exports[tier]={metrics,bytes};
 }
 return exports;
}
