// Run from any directory with Node 22+. Needs only the two matched
// companion GLBs from the adjacent folder, their metadata, and glb.mjs.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parse,build,indexBuffer,bounds} from '../tools/glb.mjs';
import {sculpt} from './float.mjs';
const here=new URL('./',import.meta.url), ref=new URL('../the_soak_3d/',here);
const source=JSON.parse(fs.readFileSync(new URL('metrics.json',ref)));
const hash=b=>createHash('sha256').update(b).digest('hex');
const stats={id:'the_soak_3d',variant:'Trill',replaces:'kit slots 13 to 25 only',authoringPose:source.sourcePose,bounds:source.bounds};
const root=[-8.341314001243227,6.2573786016092345,9.290317922855138];
const axes=[[.664154292183345,.0748039449293395,.525170921070743],
            [-.058676320445641,.84670205493019,-.046397409366817],
            [-.527215483074428,0,.666741204971312]];
const inScene=point=>root.map((x,j)=>(x+point.reduce((s,p,k)=>s+p*axes[k][j],0)-source.pivot.origin[j])/source.pivot.scale);
function assemble(part,triangles){
  const index=[],v=[],c=[],seen=new Map();
  const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
  for(const face of triangles)for(const [p,color] of face){
    const key=[...p,...color].join('/');
    if(!seen.has(key)){
      seen.set(key,seen.size);v.push(...p,0);c.push(...color);
      for(let i=0;i<3;i++){
         min[i]=Math.min(min[i],p[i]);max[i]=Math.max(max[i],p[i]);
      }
    }
    index.push(seen.get(key));
  }
  assert(seen.size<65535);
  return {...part,ix:indexBuffer(part.ix,index,false),
    pos:{...part.pos,a:{...part.pos.a,min,max,count:seen.size},data:Buffer.from(Int16Array.from(v).buffer)},
    tint:{...part.tint,a:{...part.tint.a,count:seen.size},data:Buffer.from(c)}};
}
function faces(part) {
 const result=[];
 for(let i=0;i<part.indices.length;i+=3){
    result.push([0,1,2].map(k=>{
       const ix=part.indices[i+k];
       return [[0,1,2].map(a=>part.pos.data.readInt16LE(8*ix+2*a)),[...part.tint.data.subarray(4*ix,4*ix+4)]];
    }));
 }
 return result;
}
function placed(triangles,fn){
 return triangles.map(face=>{
   const q=face.map(([p,col])=>[fn(p).map(t=>Math.round(t*32767)),col]);
   const [a,b,c]=q.map(t=>t[0]);
   const [x,y,z]=b.map((n,i)=>n-a[i]),[r,s,t]=c.map((n,i)=>n-a[i]);
   assert(x*s!==y*r||y*t!==z*s||z*r!==x*t,'Collapsed toy facet');
   return q;
 });
}
function save(doc,parts,name){
 const output=build(doc,parts);fs.writeFileSync(new URL(name,here),output);
 return {sha256:hash(output),bytes:output.length,triangles:parts.reduce((n,p)=>n+p.ix.a.count/3,0),
  vertices:parts.reduce((n,p)=>n+p.pos.a.count,0),...parse(output)};
}
for(const [tier,name,first,n] of [['full','the_soak_3d.glb',2578,1656],['shelf','shelf.glb',2128,1508]]){
 const bytes=fs.readFileSync(new URL(name,ref));
 assert.equal(hash(bytes),source[tier].sha256);
 const {doc,parts}=parse(bytes),[opaque,glass]=parts;
 assert(!opaque.glass&&glass.glass);
 const old=faces(opaque);
 // These two contiguous spans are the original opaque toy between the
 // last piece of floating junk and the two large eyes in the repaired pose.
 const raw=sculpt(tier==='shelf'),toy=placed(raw,inScene);
 const before=old.slice(0,first),after=old.slice(first+n);
 const replacement=assemble(opaque,before.concat(toy,after));
 const fresh={...doc,asset:{...doc.asset,generator:'BOPIS · Trill inner float'}};
 const out=save(fresh,[replacement,glass],name);
 assert.deepEqual(bounds(out.parts),source.bounds);
 const check=faces(out.parts[0]);
 assert.deepEqual(before,check.slice(0,first));
 assert.deepEqual(after,check.slice(first+toy.length));
 for(const k of ['pos','tint','ix'])assert(out.parts[1][k].data.equals(glass[k].data));
 for(const k of ['nodes','materials','meshes','scenes','extensionsUsed','extensionsRequired'])assert.deepEqual(out.doc[k],doc[k]);
 const {parts:unused,doc:ignored,...info}=out;
 stats[tier]={...info,source:hash(bytes),first,removed:n,inserted:toy.length,shellTriangles:glass.ix.a.count/3,
              unchangedOpaque:before.length+after.length};
 if(tier==='full'){
   const corners=raw.flat().map(([p])=>p);
   const lo=[0,1,2].map(i=>Math.min(...corners.map(v=>v[i])));
   const hi=[0,1,2].map(i=>Math.max(...corners.map(v=>v[i])));
   const origin=lo.map((x,i)=>i===1?x:(x+hi[i])/2);
   const extent=Math.max(...hi.map((x,i)=>x-lo[i]));
   const specimen=assemble(opaque,placed(raw,p=>p.map((v,i)=>(v-origin[i])/extent)));
   specimen.node={name:'trill_float',extras:{model:'trill_float',baked:true,glass:false}};
   const {parts:a,doc:b,...standalone}=save(fresh,[specimen],'trill_float.glb');
   stats.standalone=standalone;
 }
 console.log(tier,stats[tier].triangles,'triangles including',toy.length,'new inner facets and',stats[tier].shellTriangles,'original shell facets');
}
fs.writeFileSync(new URL('metrics.json',here),JSON.stringify(stats,null,2)+'\n');
