// Source-space repairs. All geometry keeps the original pivot and scale.
import assert from 'node:assert/strict';
import {ids} from './capture.mjs';
import {paintPatch} from '../paint.mjs';
const empty=()=>({position:[],color:[],alpha:[]});
const count=m=>m.position.length/9;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const unit=v=>v.map(x=>x/Math.hypot(...v));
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
// Give each otherwise missing drawn line a compact closed cross-section.
// Its centreline and color come directly from the original 3D line call.
function rod(t,dst,{wire,rmp,tn,RAMPS},radius,n){
 const rgb=RAMPS[rmp][tn].map(v=>t.linear(v/255));
 const face=(a,b,c)=>{
  for(const v of [a,b,c]){
   dst.position.push(...v);dst.color.push(...rgb);dst.alpha.push(1);
  }
 };
 let last,axis;
 for(let i=0;i<wire.length;i++){
  const p=wire[i];
  const d=unit(sub(wire[Math.min(i+1,wire.length-1)],wire[Math.max(i-1,0)]));
  if(!axis)axis=Math.abs(d[2])<.88?[0,0,1]:[0,1,0];
  const y=unit(cross(d,axis)),x=unit(cross(y,d));axis=x;
  const ring=Array.from({length:n},(_,k)=>{
   const a=(2*Math.PI*k)/n;
   return p.map((u,j)=>u+radius*(x[j]*Math.cos(a)+y[j]*Math.sin(a)));
  });
  for(let k=0;k<n;k++){
   const m=(k+1)%n;
   if(last){face(last[k],last[m],ring[m]);face(last[k],ring[m],ring[k])}
   if(k>0&&k<n-1){
    if(!i)face(ring[0],ring[m],ring[k]);
    if(i===wire.length-1)face(ring[0],ring[k],ring[m]);
   }
  }
  last=ring;
 }
}
const FRONT={filter:Q=>Q.some(q=>q[2]>0)};
export function repair(t,{origin,scale},shelf=false){
 const quant=p=>p.map((v,i)=>Math.round((v-origin[i])*32767/scale));
 const normal=([a,b,c])=>cross(sub(b,a),sub(c,a));
 const changes=[],extra=empty();
 function draw(i,step,options){
  const out=empty(),paint=paintPatch(shelf ? step*1.46 : step,options);
  function tide(P,Q,sample,emit){
   const n=normal(P.map(quant));
   paint(P,Q,sample,(a,b,c,ink)=>{
    const m=normal([a,b,c].map(quant));
    if(dot(m,m)>0&&dot(n,n)>0)assert(dot(n,m)>0,t.id+' reversed paint in part '+i);
    emit(a,b,c,ink);
   });
  }
  const [a,b]=(t.kit.length?t.ranges:t.spans)[i];
  if(t.kit.length)t.cast({...t.kit[i],tide},out,0,null);
  else{
   const entry=t.bands[i];
   t.legacyCast([{pieces:[]},{pieces:[]},{pieces:[{...entry,m:{...entry.m,tide}}]}],out,t.linear);
  }
  if(process.env.TIDE_STATS)console.log('part',i,b-a,count(out));
  changes.push([[a,b],out]);
 }
 const lining=i=>append(extra,t.original,...t.ranges[i],true);
 switch(ids.indexOf(t.id)){
 case 0: draw(4,.68,FRONT);break;
 case 1: draw(2,.72,FRONT);break;
 case 2:
  assert(t.kit[48].two&&t.wires.length===2);
  lining(48);
  for(const wire of t.wires)rod(t,extra,wire,wire.rmp===7?.29:.34,shelf?4:6);
  break;
 case 3:
  draw(0,1.04);draw(1,1.35);break;
 case 4:
  assert.equal(t.wires.length,6*17);
  for(const w of t.wires)rod(t,extra,w,w.wire.length===13?.41:.25,shelf?3:(w.wire.length===13?5:4));
  draw(8,1.4,{filter:Q=>Q.some(q=>q[2]>3&&q[1]<4.3),select:(c,b,q)=>q[1]>0&&c[0]===0&&c[1]===-1?[0,0]:c});
  draw(9,1.04,FRONT);draw(10,1.04,FRONT);break;
 case 5: draw(50,2.3);break;
 case 6: draw(39,1);draw(40,.68);break;
 case 7:
  draw(15,2.5,{filter:Q=>Q.some(q=>q[2]>0&&q[1]>16&&q[1]<68),select:(c,b)=>c[0]===0&&b[0]===0?b:c});
  draw(35,1.1,{filter:Q=>Q.some(q=>q[2]>1),select:(c,b)=>c[0]===0&&b[0]===0?b:c});
  draw(36,1.4);draw(38,1.55);draw(40,1.55);break;
 case 8:
  draw(4,1.62,{select:(c,b)=>c[0]===1?(b[0]===1?b:[1,0]):c});
  draw(44,1.44,FRONT);draw(45,.8,FRONT);
  for(const i of [46,47,48])draw(i,.74,FRONT);break;
 case 9:
  draw(0,1.6,{select:(c,b)=>c[0]===1?(b[0]===1?b:[1,0]):c});break;
 case 10:
  for(const i of [0,17,30])draw(i,1.86,{filter:Q=>Math.max(...Q.map(q=>q[1]))-Math.min(...Q.map(q=>q[1]))>8});
  draw(48,.89);break;
 case 11: draw(33,1.14);break;
 default:return;
 }
 return trim(t,changes,extra);
}
