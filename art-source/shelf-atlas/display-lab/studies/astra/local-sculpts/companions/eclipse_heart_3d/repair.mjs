import assert from "node:assert/strict";
import { mix, splice, band, mask } from "../tools/geometry.mjs";

export function repair(t,shelf=false){
 // The four 120-point profile rings originally made the entire disk
 // width only two triangles deep. Both centroids missed the clear cuts.
 // Insert radial boundaries from the authored gap function, retaining
 // the complete outer and inner walls and original angular resolution.
 const i=t.bands.findIndex(p=>p.m.group===2),piece=t.bands[i];
 const {pts:old,faces:source}=piece.m;
 const M=120,lo=.62,hi=1;
 assert.equal(old.length,4*M);
 const cuts=[lo,.79,.83,hi];
 for(let k=8;k<=14;k++)for(let v of [(k-.35)/13,(k+.34-.35)/13])
  if(v>lo&&v<hi)cuts.push(v);
 cuts.sort((a,b)=>a-b);
 const pts=old.slice(),faces=[];
 const row=(a,b,v)=>{
  if(v===lo)return a*M;
  if(v===hi)return b*M;
  const start=pts.length;
  for(let j=0;j<M;j++)pts.push(mix(old[a*M+j],old[b*M+j],(v-lo)/(hi-lo)));
  return start;
 };
 for(const [a,b] of [[0,1],[3,2]]){
  const rows=cuts.map(v=>row(a,b,v));
  if(a===3)rows.reverse();
  for(let k=0;k<rows.length-1;k++){
   const r=rows[k],s=rows[k+1];
   const step=shelf && k!==0 && k!==rows.length-2 ? 2 : 1;
   for(let j=0;j<M;j+=step){
    const l=(j+step)%M;
    faces.push([r+j,r+l,s+l,s+j]);
   }
  }
 }
 for(const f of source){
  const profile=new Set(f.map(x=>Math.floor(x/M)));
  if(profile.has(1)&&profile.has(2)||profile.has(3)&&profile.has(0))faces.push(f);
 }
 const disk=band(t,{...piece,m:{...piece.m,pts,faces},pos:pts,rest:pts});
 const j=t.bands.findIndex(p=>p.m.group===3);
 return splice(t,[[t.spans[i],disk],[t.spans[j],mask(t,j,shelf ? 1.18 : .66)]]);
}
