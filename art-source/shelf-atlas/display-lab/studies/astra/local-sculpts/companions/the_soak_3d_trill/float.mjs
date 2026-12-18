// Trill is an alternate design for the opaque inner squeak-float only.
// Positive X points toward the horn. Positive Y points up. RGB values here
// describe the rubber before the studio light is baked into linear RGBA8.
const PI=Math.PI, T=PI*2;
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]);
const scale=(v,t)=>v.map(x=>x*t);
const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit=v=>scale(v,1/(Math.hypot(...v)||1));
const paint=hex=>Array.from(Buffer.from(hex,'hex')).map(c=>c/255);
function tint(hex,n){
  const key=unit([-.42,.76,.56]), fill=unit([.68,.42,-.12]);
  const l=.63+.25*Math.max(0,dot(n,key))+.09*Math.max(0,dot(n,fill))+.12*n[1];
  const edge=.12*Math.max(0,1-Math.abs(n[2]))**3;
  const shine=.47*Math.max(0,dot(n,unit([-.32,.52,.71])))**18;
  return [...paint(hex).map((c,i)=>{
    const y=Math.min(1,l*c+shine+edge*(.4+i*.28));
    return Math.round(255*(y<=.04045?y/12.92:((y+.055)/1.055)**2.4));
  }),255];
}
export function sculpt(shelf){
 const triangles=[];
 function shell(grid,pigment){
   const f=[];
   for(let i=0;i+1<grid.length;i++){
     const a=grid[i],b=grid[i+1],n=Math.max(a.length,b.length);
     for(let j=0;j<n;j++){
       const k=(j+1)%n;
       if(a.length===1)f.push([a[0],b[j],b[k],i,j]);
       else if(b.length===1)f.push([a[j],b[0],a[k],i,j]);
       else f.push([a[j],b[j],b[k],i,j],[a[j],b[k],a[k],i,j]);
     }
   }
   const inward=f.reduce((v,[p,q,r])=>v+dot(p,cross(q,r)),0)<0;
   const normals=new Map();
   for(const [p,q,r] of f){
     const N=unit(cross(sub(q,p),sub(r,p)));
     for(const pt of [p,q,r])normals.set(pt,add(normals.get(pt)||[0,0,0],inward?scale(N,-1):N));
   }
   for(const [p,q,r,i,j] of f){
     const col=typeof pigment==='string'?pigment:pigment(i,j);
     triangles.push((inward?[p,r,q]:[p,q,r]).map(pt=>[pt,tint(col,unit(normals.get(pt)))]));
   }
 }
 function egg(c,w,h,d,col,n=8,m=5,tilt=0){
    const rings=[];
    for(let i=0;i<=m;i++){
      const y=-h*Math.cos(PI*i/m),k=Math.sin(PI*i/m),ring=[];
      for(let j=0;j<(i&&i<m?n:1);j++){
        const x=w*k*Math.sin(T*j/n);
        ring.push(add(c,[x*Math.cos(tilt)-y*Math.sin(tilt),y*Math.cos(tilt)+x*Math.sin(tilt),d*k*Math.cos(T*j/n)]));
      }
      rings.push(ring)
    }
    shell(rings,col);
 }
 function tube(points,col,n=5){
    let last=[0,0,1];
    const rings=points.map(([x,y,z,r],i)=>{
      const c=[x,y,z],v=unit(sub(points[Math.min(points.length-1,i+1)].slice(0,3),points[Math.max(0,i-1)].slice(0,3)));
      const side=unit(cross(v,last)); last=unit(cross(side,v));
      if(!r)return [c];
      return Array.from({length:n},(_,j)=>add(c,add(scale(side,r*Math.sin(T*j/n)),scale(last,r*Math.cos(T*j/n)))));
    });
    shell(rings,col)
 }
 const grape='50205f', ink='191328', tangerine='ff652d', lemon='ffbd2b', sun='ffdd38', opal='70ebca', berry='ed337b';
 // A fluted, mantle-shaped body. Its seam is a molded stripe, not paint
 // on the surrounding glass. The two sides of the mantle are interchangeable.
 const bell=[[.3,0],[.65,3.9],[2,6.25],[3.1,7.2],[4.15,7.35],[5.3,7.15],[8.8,5.8],[10.4,4.9],[12.8,3.4],[13.5,0]];
 const N=shelf?9:14;
 shell(bell.map(([y,r],i)=>Array.from({length:r?N:1},(_,j)=>{
    const a=T*j/N,f=1+.14*Math.cos(3*a)*(1-y/15);
    return [-1.75+.225*y+f*r*Math.cos(a),y+.4*Math.sin(3*a)*(i>0&&i<5?1:0),f*r*Math.sin(a)*.85]
 })),i=>[grape,berry,tangerine,grape,lemon,sun,lemon,berry,grape][i]);
 // The tail forms a split crescent with a sea-green tip on each lobe.
 for(const side of [-1,1]){
   tube([[-3.8,3.4,side*.7,0],[-6.7,4.2,side*1.4,2.2],[-8.1,6.5,side*1.7,1.72],
        [-9.6,7.5,side*2.7,1.32],[-9.45,10.6,side*3.75,0]],i=>[grape,berry,opal,opal][i],shelf?4:6);
 }
 egg([1.25,12.3,0],5.65,5.9,5.28,sun,shelf?9:13,shelf?5:7,-.29);
 // Two dark circular ports with large mint irises and a single glint each.
 for(const s of [-1,1]){
    const xx=1.97, yy=12.96;
    egg([xx,yy,s*4.11],2.72,2.8,1.84,grape,shelf?7:9,4,-.26);
    egg([xx+.11,yy+.06,s*5.35],2.08,2.1,1.02,opal,shelf?7:9,4,-.26);
    egg([xx+.54,yy+.06,s*6.11],1.02,1.36,.58,ink,shelf?6:8,4,.33);
    egg([xx+.13,yy+.79,s*6.53],.55,.56,.33,'fff6e7',5,3);
 }
 // Flared, bulbous trumpet. The return profile forms a recessed inner bell.
 const horn=[[3.9,0],[4.35,1.82],[7.35,1.33],[8.55,2.87],[9.9,4.18],
             [11.15,4.16],[11.66,3.52],[11.46,2.58],[10.29,2.28],[8.05,.8],[8.05,0]];
 const n=shelf?8:12;
 shell(horn.map(([x,r])=>Array.from({length:r?n:1},(_,j)=>{
   const radial=r*Math.sin(T*j/n);
   return [x-.16*radial,11.29+.16*(x-4)+radial, .06*(x-4)+r*Math.cos(T*j/n)];
 })),i=>[grape,berry,tangerine,tangerine,lemon,sun,berry,grape,ink,ink][i]);
 // Three buoyant feelers make a loose spiral above the brow.
 const feelers=[
 [[-2,16.1,.1],[-4.4,16.45,-1.25],[-6.5,15.5,-2],[-8.4,15.75,-2.2],[-9.5,17.4,-2.1],[-8.7,19.12,-2.1],[-6.9,19.42,-2.1]],
 [[.52,17.1,0],[-.66,18.57,0],[-1.5,20.15,0],[-1.09,22.23,.1],[.68,22.91,.33],[2.53,22.41,.34],[2.94,20.73,.39]],
 [[-2.5,13.5,3],[-4.38,14.16,3.6],[-5.92,14.1,5.05],[-7.33,12.82,5.85],[-7.06,11.05,6.16],[-5.65,10.14,6.72],[-4.49,10.78,6.8]]
 ];
 for(const [i,f] of feelers.entries()){
    tube([[...add(f[0],[.7,-.4,0]),0],...f.map((p,k)=>[...p,k===0?.97:.62]),[...add(f.at(-1),scale(sub(f.at(-1),f.at(-2)),.1)),0]],j=>j<3?grape:berry,shelf?4:6);
    egg(f.at(-1),1.31,1.36,1.29,i===1?tangerine:opal,shelf?5:7,shelf?3:4)
 }
 return triangles;
}
