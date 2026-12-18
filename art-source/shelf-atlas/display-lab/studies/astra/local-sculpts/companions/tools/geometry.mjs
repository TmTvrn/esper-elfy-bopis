// Geometry in original Save Sparky coordinates. Normalization happens only
// once, in rebuild.mjs, against the original model's pivot and dimensions.
import assert from "node:assert/strict";
const empty=()=>({position:[],color:[],alpha:[]});
const count=m=>m.position.length/9;
const unit=v=>{let l=Math.hypot(...v);return v.map(x=>x/l)};
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const mix=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x));

function append(dst,src,first=0,last=count(src),reverse=false) {
 const {position:P,color:C,alpha:A}=src;
 for(let i=first;i<last;i++)for(let k of reverse?[0,2,1]:[0,1,2]){
  const j=9*i+3*k;
  dst.position.push(P[j],P[j+1],P[j+2]);
  dst.color.push(C[j],C[j+1],C[j+2]);
  dst.alpha.push(A?.[3*i+k]??1);
 }
 return dst;
}
function splice(t,changes) {
 let last=0;
 const out=empty();
 for(const [[a,b],replacement] of changes.sort(([r],[s])=>r[0]-s[0])){
  assert(a>=last && b>=a && b<=count(t.original));
  append(out,t.original,last,a);
  append(out,replacement);
  last=b;
 }
 return append(out,t.original,last);
}
function kit(t,i,detail,extra={}){
 const out=empty();
 t.cast({...t.kit[i],...extra},out,detail,null);
 return out;
}
function band(t,piece) {
 const out=empty();
 t.legacyCast([{pieces:[]},{pieces:[]},{pieces:[piece]}],out,t.linear);
 return out;
}
function mask(t,i,detail) {
 const p={...t.bands[i]};
 t.facePrint(p,detail);
 return band(t,p);
}
function facet(t,m,ctr,a,b,c,rgb,opacity=1) {
 // The winding is outward for every face of a flake and each glass strip.
 if(dot(cross(sub(b,a),sub(c,a)),sub(a,ctr))<0)[b,c]=[c,b];
 const col=rgb.slice(0,3).map(x=>t.linear(x/255));
 for(const p of [a,b,c]){
  m.position.push(...p);m.color.push(...col);m.alpha.push(opacity);
 }
}
function fleck(t,m,ctr,r,rgb){
 const at=(axis,dir)=>ctr.map((v,k)=>v+(axis===k?r*dir:0));
 for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])
  facet(t,m,ctr,at(0,x),at(1,y),at(2,z),rgb);
}


export {empty,count,unit,dot,sub,cross,mix,append,splice,kit,band,mask,facet,fleck};
