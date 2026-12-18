// Decompose the separately posed Lady Gloss reflection for a moving mirror.
// Run once with BOPIS_REPO set as described in ../../tools/poses/README.md.
import {parse,build,bounds} from '../../tools/glb.mjs';
import {capture,endCapture} from '../../tools/poses/orbit/capture.mjs';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const file=name=>new URL(name,import.meta.url);
const meta=JSON.parse(fs.readFileSync(file('../metrics.json')));
const solid=fs.readFileSync(file('../../lady_gloss_3d/lady_gloss_3d.glb'));
const data=JSON.parse(fs.readFileSync(file('../../lady_gloss_3d/metrics.json')));
const hash=b=>createHash('sha256').update(b).digest('hex');
assert.equal(hash(solid),data.full.sha256);
assert.deepEqual(data.pivot,meta.pivot);
const t=await capture(meta.id);
endCapture();
const {art,pose,GLASS}=t.mirror, [fx,m,phase]=pose.fx;
assert.equal(fx,'withGlass');
const {doc,parts:[body]}=parse(solid);
const srgb=x=>Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055));
const ink=Buffer.from(body.tint.data);
for(let i=0;i<ink.length;i+=4){
 const rgb=[0,1,2].map(j=>srgb(ink[i+j]/255));
 const ghost=art.ghost({w:1,h:1,rgba:[...rgb,255]},0).rgba;
 for(let j=0;j<3;j++)ink[i+j]=Math.round(t.linear(ghost[j]/255)*255);
 ink[i+3]=ghost[3];
}
const id='lady_gloss_echo_3d';
const layer={...body,glass:true,model:id,p:{...body.p,material:1},
 node:{name:id+'_shell',extras:{model:id,baked:true,glass:true}},
 tint:{...body.tint,data:ink}};
const bytes=build({...doc,asset:{...doc.asset,generator:'BOPIS · Isolated mirror tint'}},[layer]);
const ghost=parse(bytes).parts;
assert.deepEqual(bounds(ghost),data.bounds);
assert(ghost[0].glass&&ghost[0].ix.data.equals(body.ix.data)&&ghost[0].pos.data.equals(body.pos.data));
const project=([x,y,z])=>{
 const raw=[x,y,z].map((n,j)=>n*data.pivot.scale+data.pivot.origin[j]);
 const [a,b]=t.bands[20].o.proj(raw);
 return [(a-art.ORIGIN[0])*art.SCALE_IN,(b-art.ORIGIN[1])*art.SCALE_IN+m.h];
};
const origin=project([0,0,0]);
const cols=[[1,0,0],[0,1,0],[0,0,1]].map(project);
const axes=origin.map((offset,i)=>[...cols.map(v=>v[i]-offset),offset]);
const mirror={ghostSHA256:hash(bytes),bounds:data.bounds,axes,height:m.h,palette:GLASS,phase,
   highlight:{slope:.5,phaseScale:.5,travel:4,halfWidth:2},stripe:{interval:5,halfWidth:.5}};
fs.writeFileSync(file('ghost.glb'),bytes);
fs.writeFileSync(file('projection.json'),JSON.stringify(mirror,null,2)+'\n');
console.log(id,mirror.ghostSHA256,ghost[0].ix.a.count/3,'triangles',bytes.length,'bytes');
