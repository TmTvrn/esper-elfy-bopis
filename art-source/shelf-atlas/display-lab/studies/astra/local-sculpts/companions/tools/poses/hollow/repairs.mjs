// Source-space repairs. All geometry keeps the original pivot and scale.
import {liveEyes} from './eyes.mjs';
import assert from 'node:assert/strict';
import {ids} from './capture.mjs';
import {paintPatch} from '../paint.mjs';
const empty=()=>({position:[],color:[],alpha:[]});
const count=m=>m.position.length/9;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];

function append(dst,src,first=0,last=count(src),reverse=false){
 for(let i=first;i<last;i++)for(const k of reverse?[0,2,1]:[0,1,2]){
  const j=9*i+3*k;
  dst.position.push(...src.position.slice(j,j+3));
  dst.color.push(...src.color.slice(j,j+3));
  dst.alpha.push(src.alpha?.[3*i+k]??1);
 }
 return dst;
}
function trim(t,changes,extra){
 let last=0;
 const out=empty();
 for(const [[a,b],replacement] of changes.sort(([r],[s])=>r[0]-s[0])){
  assert(a>=last && b>=a && b<=count(t.original));
  append(out,t.original,last,a);append(out,replacement);
  last=b;
 }
 append(out,t.original,last);
 return append(out,extra);
}
export function repair(t,{origin,scale},shelf=false){
 const quant=p=>p.map((v,i)=>Math.round((v-origin[i])*32767/scale));
 const normal=([a,b,c])=>cross(sub(b,a),sub(c,a));
 const changes=[],extra=empty();
 function draw(i,step,options){
  // The iris on the bell clapper needs the original sampling density.
  // Coarser cuts on the veins can flip a thin facet after quantization.
  const fine=t.id==='tolling_hollow_3d'&&i===31;
  const lens=t.id==='quakewright_3d'&&i===26;
  const spacing=shelf&&!fine?(lens?1.12:1.55):1;
  const out=empty(),paint=[1,1.14,.83].map(k=>paintPatch(step*k*spacing,options));
  function tide(P,Q,sample,emit){
   const n=normal(P.map(quant));
   if(dot(n,n)===0){
    // A collapsed parent is rejected by the packer. Do not split it into
    // slivers that could become nonzero under integer rounding.
    const ink=sample(Q[0].map((x,i)=>(x+Q[1][i]+Q[2][i])/3));
    if(ink)emit(...P,ink);
    return;
   }
   // Quantization can reverse the narrowest child of a curved cut.
   // Resample only that original face with slightly different spacing.
   for(const sampler of paint){
    const local=[];
    sampler(P,Q,sample,(a,b,c,ink)=>local.push([a,b,c,ink]));
    if(local.some(([a,b,c])=>{
      const m=normal([a,b,c].map(quant));
      return dot(m,m)>0 && dot(n,n)>0 && dot(n,m)<=0;
    }))continue;
    for(const triangle of local)emit(...triangle);
    return;
   }
   throw Error('Unstable quantized winding in '+t.id+' part '+i);
  }
  const [a,b]=(t.kit.length?t.ranges:t.spans)[i];
  if(t.kit.length)t.cast({...t.kit[i],tide},out,0,null);
  else{
   let entry=t.bands[i];
   if(options?.hull){
    // The source hull enumerates all coplanar triples on a broad panel.
    // Use the existing shelf exporter's cyclic fan before applying paint.
    const R=entry.pos;
    const mid=[0,1,2].map(k=>R.reduce((s,p)=>s+p[k],0)/R.length);
    assert(!entry.flip);
    const faces=t.hulls({M:entry.m,R,mid});
    assert(faces.length<entry.m.faces.length);
    entry={...entry,m:{...entry.m,faces}};
   }
   t.legacyCast([{pieces:[]},{pieces:[]},{pieces:[{...entry,m:{...entry.m,tide}}]}],out,t.linear);
  }
  if(process.env.HOLLOW_STATS)console.log('part',i,b-a,count(out));
  changes.push([[a,b],out]);
 }
 switch(ids.indexOf(t.id)){
 case 0:{
  const eyes=liveEyes(t);
  for(const i of [29,30])draw(i,1.12,eyes(i));
  break;
 }
 case 1:draw(15,1.1,liveEyes(t)(15));break;
 case 3:draw(0,1.4,{hull:true});break;
 case 4:{
  const veins=new Set(t.bands[12].o.ramps[2]);
  // Fold the two narrow slit tones together at a distance. Leave
  // the lens highlight and all original contours independent.
  const glow=t.bands[12].o.ramps[2][5];
  const slits={select:(c,b)=>veins.has(c)?(shelf?glow:c):veins.has(b)?c:b};
  draw(2,1.35);draw(8,1.35);draw(12,1.42,slits);
  draw(22,.96,slits);draw(23,.96,slits);draw(26,.72);
  break;
 }
 case 5:
  draw(2,.58);draw(27,.78);
  break;
 case 6:{
  // Concentrate splits at the rot palette. Retain existing bronze flecks
  // on parts of the body that have no cracks or socket edges.
  const rot=new Set(t.bands[0].o.ramps[3]);
  draw(0,1.48,{filter:Q=>Q.some(q=>q[2]>1.5),select:(c,b)=>rot.has(c)||rot.has(b)?c:b,tolerance:.14});
  draw(31,1.3,{filter:Q=>Q.some(q=>q[2]>20),tolerance:.14});
  break;
 }
 default:return;
 }
 return trim(t,changes,extra);
}
