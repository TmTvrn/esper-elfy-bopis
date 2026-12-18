// Restrict drawing to the archive's existing triangles. Interpolate both
// world coordinates and the original paint coordinates on each retained
// plane. Uniform subdivisions merge. Smooth two-colour boundaries get a
// single cut when a straight line agrees with sampled points on both sides.
import {simplify} from './compact.mjs';
const len=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const mix=(a,b,t=.5)=>a.map((x,i)=>x+t*(b[i]-x));
const avg=(a,b,c)=>a.map((x,i)=>(x+b[i]+c[i])/3);

export function paintPatch(step,options={}){
 const {filter,select,ignoreTone=false}=options;
 return function patch(P,Q,sample,output){
  const patches=[],emit=(...tri)=>patches.push(tri);
  const q0=avg(...Q),base=sample(q0);
  if(!base)return;
  const pass=()=>output(...P,base);
  if(filter&&!filter(Q,base))return pass();
  const palette=new Map();
  function shade(q){
   let c=sample(q)??base;
   if(select)c=select(c,base,q,q0);
   const key=ignoreTone?[c[0],c[3]].join():c.join();
   if(!palette.has(key))palette.set(key,c);
   return palette.get(key);
  }
  shade(q0);
  const vertex=(p,q)=>({p,q,c:shade(q)});
  const split=(a,b,t=.5)=>vertex(mix(a.p,b.p,t),mix(a.q,b.q,t));
  const middle=(a,b,c)=>shade(avg(a.q,b.q,c.q));
  const send=(a,b,c,ink)=>{if(a!==b&&a!==c&&b!==c)emit(a.p,b.p,c.p,ink)};
  function cut(a,b){
   let l=0,h=1;
   for(let i=0;i<8;i++){
    const t=(l+h)/2,v=shade(mix(a.q,b.q,t));
    if(v===a.c)l=t;
    else if(v===b.c)h=t;
    else return;
   }
   const t=(l+h)/2,d=len(a.p,b.p);
   if(d*t<.012)return a;
   if(d*(1-t)<.012)return b;
   return split(a,b,t);
  }
  function stripe(a,b,c,d){
   const x=cut(a,b),y=cut(a,c);
   if(!x||!y)return;
   if(middle(a,x,y)!==a.c&&x!==a&&y!==a)return;
   if(middle(x,b,c)!==b.c&&x!==b)return;
   if(middle(x,c,y)!==b.c&&x!==y&&c!==y)return;
   // A bowed boundary must be sampled again if a probe on the outside
   // of the straight segment would still lie inside the feature.
   const mid=mix(x.q,y.q),e=Math.min(.26,step*.095/d);
   if(shade(mix(mid,a.q,e))!==a.c||shade(mix(mid,mix(b.q,c.q),e))!==b.c)return;
   if(x===a&&y===a)return b.c;
   if(x===b&&y===c)return a.c;
   send(a,x,y,a.c);send(x,b,c,b.c);send(x,c,y,b.c);
   return false;
  }
  function visit(a,b,c){
   const ab=len(a.p,b.p),bc=len(b.p,c.p),ca=len(c.p,a.p);
   if(bc>ab&&bc>=ca)return visit(b,c,a);
   if(ca>ab&&ca>bc)return visit(c,a,b);
   if(ab<=step*.27)return middle(a,b,c);
   const x=split(a,b);
   if(ab<=step*1.55){
    const y=split(b,c),z=split(a,c),m=middle(a,b,c);
    if(a.c===b.c&&a.c===c.c&&a.c===m&&x.c===m&&y.c===m&&z.c===m)return m;
    if((x.c===a.c||x.c===b.c)&&(y.c===b.c||y.c===c.c)&&(z.c===a.c||z.c===c.c)&&!(a.c===b.c&&b.c===c.c)){
     let ink;
     if(b.c===c.c)ink=stripe(a,b,c,ab);
     else if(a.c===c.c)ink=stripe(b,c,a,ab);
     else if(a.c===b.c)ink=stripe(c,a,b,ab);
     if(ink!==undefined)return ink;
    }
   }
   const l=visit(a,x,c),r=visit(x,b,c);
   if(l&&l===r)return l;
   if(l)send(a,x,c,l);
   if(r)send(x,b,c,r);
   return false;
  }
  const tri=P.map((p,i)=>vertex(p,Q[i])),ink=visit(...tri);
  if(ink)output(...P,ink);
  else simplify(P,patches,options.tolerance??step*.085,output);
 };
}
