// The split seed. Plan coordinates throughout, including the bent brass edging of the walk.
import * as T from 'three'
import {ctx, tau, sin, cos} from './model.mjs'
import l00PavingBaseUrl from './materials/l00-paving-4k/l00-paving-base-512.webp?inline'
import l00PavingNormUrl from './materials/l00-paving-4k/l00-paving-normal-512.png?inline'
import l00PavingRoughUrl from './materials/l00-paving-4k/l00-paving-roughness-512.webp?inline'
import l00BorderBaseUrl from './materials/l00-paving-4k/l00-border-base-512x64.webp?inline'
import l00BorderNormUrl from './materials/l00-paving-4k/l00-border-normal-512x64.png?inline'
import l00BorderRoughUrl from './materials/l00-paving-4k/l00-border-roughness-512x64.webp?inline'
import l00RailBaseUrl from './materials/l00-paving-4k/l00-rail-base-512x32.webp?inline'
import l00RailNormUrl from './materials/l00-paving-4k/l00-rail-normal-512x32.png?inline'
import l00RailRoughUrl from './materials/l00-paving-4k/l00-rail-roughness-512x32.webp?inline'

const pi=Math.PI, gold='#ed9236', honey='#ffcb54', light='#fff392', bronze='#994632', ink='#291b42', deep='#182d54', teal='#147982', mint='#4ff7da', pearl='#fffadd'
const plus=(p,v,s=1)=>p.map((x,i)=>x+v[i]*s)
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=v=>{const r=Math.hypot(...v)||1;return v.map(x=>x/r)}
const diff=(a,b)=>plus(a,b,-1)
const mid=(a,b,u=.5)=>plus(a,diff(b,a),u)
const up=[0,1,0], seams=[-1,1]
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(tau*i/n,i))

export function arrival(){
 const site=ctx.group('Site')
 const colors=new Map(), rgb=c=>{
   if(typeof c!=='string')return c
   if(!colors.has(c))colors.set(c,new T.Color(c).toArray())
   return colors.get(c)
 }
 const tone=(c,k)=>rgb(c).map(ch=>ch*k)
 // One baked colour stream per visibility group. Narrow piping uses open-ended polygon sweeps.
 const xyz=[], tints=[], shadowPos=[], shadowColor=[]
 function tri(a,b,c,A,B=A,C=A){
   xyz.push(...a,...b,...c);tints.push(...rgb(A),...rgb(B),...rgb(C))
 }
 function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(c,d,a,C,D,A)}
 function flush(group,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
   const o=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
   o.name=name;o.scale.z=-1;group.add(o)
   xyz.length=tints.length=0
 }
 // Grounded, softly feathered apricot penumbra and tighter violet contact.
 function shade(x,z,w,d,y=.014,opacity=.48,col='#341847'){
   const ring=seq(12,a=>[x+w*cos(a),y,z+d*sin(a)])
   for(let i=0;i<12;i++){
     shadowPos.push(x,y,z,...ring[i],...ring[(i+1)%12])
     shadowColor.push(...rgb(col),opacity,...rgb(col),0,...rgb(col),0)
   }
 }
 function skin(a,b,c,d=c,rim=true){
   for(let j=0;j<a.length;j++){
     let k=(j+1)%a.length, fac=rim?.78+.23*cos(tau*(j+.5)/a.length+1.45):1
     const lo=tone(c,fac),hi=tone(d,fac)
     quad(a[j],a[k],b[k],b[j],lo,lo,hi,hi)
   }
 }
 // Revolve an eccentric section table. Last two entries shift the centres for pose and lean.
 function lathe([x,y,z],table,n=9){
   let prev,last,col
   for(let [h,w,d,c,u=0,v=0] of table){
     const p=[x+u,y+h,z+v],ring=seq(n,a=>plus(p,[cos(a)*w,0,sin(a)*d]))
     if(prev){
       if(!w)prev.forEach((q,i)=>tri(q,prev[(i+1)%n],p,col,tone(col,.72+.24*cos(i*tau/n)),c))
       else if(!last)ring.forEach((q,i)=>tri(q,ring[(i+1)%n],prev[0],c,tone(c,.78),col))
       else skin(prev,ring,col,c)
     }
     prev=ring;last=w;col=c
   }
 }
 function oval(p,w,h,d,c,hi=tone(c,1.35),n=8){
   lathe(p,[[-h,0,0,tone(c,.39)],[-h*.62,w*.79,d*.79,tone(c,.66)],[.06*h,w,d,c],[.73*h,w*.71,d*.71,hi],[h,0,0,hi]],n)
 }
 function pipe(path,r,c,n=5){
   let prev,normal
   for(let i=0;i<path.length;i++){
     const p=path[i],t=unit(diff(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]))
     const u=unit(cross(t,normal||(Math.abs(t[1])>.93?[1,0,0]:up))),v=cross(u,t)
     normal=v
     const ring=seq(n,a=>plus(plus(p,u,cos(a)*r),v,sin(a)*r))
     if(prev)skin(prev,ring,c)
     prev=ring
   }
 }
 function blade(root,tip,span,c,edge=light,bulge=[0,0,-.08]){
   const m=plus(mid(root,tip,.42),bulge), l=plus(m,span),r=plus(m,span,-1),vein=plus(m,bulge)
   for(const [j,b] of [l,r].entries()){
     const side=tone(c,j?.52:.95)
     tri(root,b,vein,tone(c,.36),side,edge)
     tri(b,tip,vein,side,edge,edge)
     tri(root,b,tip,tone(c,.45),side,edge)
   }
 }
 function cutBox([x,y,z],w,h,d,c){
   const v=([a,b,e])=>[x+a*w*.5,y+b*h*.5,z+e*d*.5]
   const a=[[1,-1,1],[1,-1,-1],[-1,-1,-1],[-1,-1,1]].map(v),b=a.map(p=>plus(p,up,h))
   skin(a,b,tone(c,.72),c)
   quad(...a,tone(c,.55));quad(...b,tone(c,1.25))
 }
 function jewel(p,s,c=pearl){oval(p,s,s*1.14,s,c,pearl,5)}
 function eye(p,w,dx=0){
   oval(p,w,1.26*w,w*.82,'#140e28','#382941',10)
   oval(plus(p,[-w*.23+dx,w*.54,-w*.68]),w*.32,w*.36,w*.24,pearl,'#ffffff',6)
   oval(plus(p,[w*.23+dx,-w*.31,-w*.75]),w*.14,w*.14,w*.14,mint,pearl,5)
 }
 // Five-sided pointed quartz crystal prism for split geode cavities and cliff mineral blooms.
 function crystal(root,dir,r,len,lo='#46186e',midC='#b457f5',tipC='#fff2fd'){
   const d=unit(dir),u=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:up)),v=cross(u,d)
   const base=seq(5,a=>plus(plus(root,u,cos(a)*r),v,sin(a)*r))
   const shoulder=seq(5,a=>plus(plus(plus(root,d,len*.72),u,cos(a)*r*.84),v,sin(a)*r*.84))
   const tip=plus(root,d,len)
   for(let i=0;i<5;i++){
     const k=(i+1)%5, f=.72+.34*cos(tau*(i+.4)/5+1.1)
     quad(base[i],base[k],shoulder[k],shoulder[i],tone(lo,f),tone(lo,f*.9),tone(midC,f*1.05),tone(midC,f))
     tri(shoulder[i],shoulder[k],tip,tone(midC,f),tone(midC,f*1.12),tipC)
   }
 }
 // Faceted wrought-brass hanging lantern with warm glowing core.
 function lantern(p,s,warm='#fff184'){
   const [x,y,z]=p
   lathe([x,y,z],[[.34*s,0,0,gold],[.24*s,.22*s,.22*s,bronze],[.18*s,.25*s,.25*s,honey],[.08*s,.19*s,.19*s,warm],[-.14*s,.15*s,.15*s,pearl],[-.22*s,.18*s,.18*s,gold],[-.34*s,0,0,bronze]],6)
   for(let j=0;j<6;j++){
     const a=j*pi/3
     pipe([[x+.21*s*cos(a),y+.18*s,z+.21*s*sin(a)],[x+.17*s*cos(a),y-.2*s,z+.17*s*sin(a)]],.022*s,bronze,3)
   }
 }
 // Catenary lantern garland with alternating glowing teardrop lanterns and mint/gold beads.
 function garland(a,b,sag,n,s=.26){
   const pts=Array.from({length:n*2+1},(_,i)=>{
     const t=i/(n*2), p=mid(a,b,t)
     return [p[0],p[1]-4*sag*t*(1-t),p[2]]
   })
   pipe(pts,.02,bronze,4)
   for(let i=1;i<pts.length-1;i++){
     if(i%2===1){
       const q=pts[i]
       pipe([q,plus(q,up,-.12*s)],.014,gold,3)
       lantern(plus(q,up,-.44*s),s)
     }else jewel(pts[i],.052,i%4===0?mint:honey)
   }
 }
 // Miniature low-poly toy rocket for illuminated shop shelves and display recesses.
 function rocketToy(p,s,bodyCol='#f9576d',finCol=mint){
   const [x,y,z]=p
   lathe(p,[[0,.09*s,.09*s,ink],[.12*s,.15*s,.15*s,bodyCol],[.44*s,.17*s,.17*s,tone(bodyCol,1.15)],[.68*s,.1*s,.1*s,honey],[.88*s,0,0,pearl]],7)
   for(let j=0;j<3;j++){
     const a=j*tau/3+.4
     blade([x+.1*s*cos(a),y+.26*s,z+.1*s*sin(a)],[x+.28*s*cos(a),y-.02*s,z+.28*s*sin(a)],[0,.07*s,0],finCol,light)
   }
   jewel([x,y+.4*s,z-.16*s],.055*s,mint)
 }
 // Framed printed-sleeve toy box set for shop shelves and window counters.
 function boxSet(p,w,h,d,boxCol,accentCol=honey){
   const [x,y,z]=p
   cutBox(p,w,h,d,boxCol)
   cutBox([x,y,z-d*.51],w*.82,h*.66,.02,pearl)
   cutBox([x,y-.04*h,z-d*.525],w*.62,h*.28,.025,accentCol)
   jewel([x-w*.18,y+.08*h,z-d*.54],h*.13,teal)
 }

 // A flush ceramic path running inside the arch (z in [-15, 0]); the outer promenade segment (z in [-36, -15]) uses L00 paving, border, and rail (#106).
 for(let j=14;j<24;j++){
   const z=-36+j*1.5
   for(let i=0;i<10;i++){
     const x=-8+1.6*i,p=(u,v)=>[x+u*.8,-.003,z+v*1.5]
     const c=tone('#efaa82',(.98+.035*sin(33*i+9*j))*(j>13?1-(j-13)*.032:1))
     quad(p(0,0),p(2,0),p(2,1),p(0,1),c,tone(c,.955),c,tone(c,1.028))
   }
 }
 // Subtle warm-plum stone mortar joints framing the inner avenue tiles.
 for(let j=15;j<24;j+=2){
   const z=-36+j*1.5
   quad([-8,-.001,z-.018],[8,-.001,z-.018],[8,-.001,z+.018],[-8,-.001,z+.018],'#cf8668','#d89274','#d89274','#cf8668')
 }
 {
   // L01 (#106): Outer arrival promenade segment (planZ in [-36, -15], 21 m long) in direct Three.js world coordinates (worldZ = -planZ, scale = +1).
   const loader=new T.TextureLoader()
   const l00Tex=(url,srgb,wrapT)=>{
     const t=loader.load(url,()=>globalThis.study?.draw?.())
     t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace
     t.wrapS=T.RepeatWrapping;t.wrapT=wrapT;t.anisotropy=4
     return t
   }
   const buildL00=(pos,uv,idx,mat,name)=>{
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setIndex(idx)
     g.computeVertexNormals()
     const m=new T.Mesh(g,mat)
     m.name=name
     site.add(m)
   }
   const z0=-36, z1=-15, xIn=7.64, xOut=7.89
   // 1. Basalt paving field (2.0 m x 2.0 m, UV = (worldX/2, -worldZ/2), +G north, flipY=true).
   const pPos=[
     -xIn,-.003,-z0,   xIn,-.003,-z0,   xIn,-.003,-z1,  -xIn,-.003,-z1
   ]
   const pUv=[
     -xIn/2,z0/2,      xIn/2,z0/2,      xIn/2,z1/2,     -xIn/2,z1/2
   ]
   buildL00(pPos,pUv,[0,1,2, 0,2,3],new T.MeshStandardMaterial({
     map:l00Tex(l00PavingBaseUrl,true,T.RepeatWrapping),
     normalMap:l00Tex(l00PavingNormUrl,false,T.RepeatWrapping),
     normalScale:new T.Vector2(.85,.85),
     roughnessMap:l00Tex(l00PavingRoughUrl,false,T.RepeatWrapping),
     roughness:1,metalness:0
   }),'Arrival · L00 basalt paving')
   // 2. Flush 0.25 m basalt border curb strips (repeat U = arc/2, clamp V = inward/0.25) inside the independent gold curb.
   const uArc=(z1-z0)/2
   const bPos=[
     // West border (planX -7.89 -> -7.64, V=0 outer curb edge -> V=1 inner paving seam)
     -xOut,-.0025,-z0,  -xIn,-.0025,-z0,  -xIn,-.0025,-z1,  -xOut,-.0025,-z1,
     // East border (planX +7.64 -> +7.89, V=1 inner paving seam -> V=0 outer curb edge)
      xIn,-.0025,-z0,    xOut,-.0025,-z0,  xOut,-.0025,-z1,   xIn,-.0025,-z1
   ]
   const bUv=[
     0,0,    0,1,    uArc,1,    uArc,0,
     0,1,    0,0,    uArc,0,    uArc,1
   ]
   buildL00(bPos,bUv,[0,1,2, 0,2,3, 4,5,6, 4,6,7],new T.MeshStandardMaterial({
     map:l00Tex(l00BorderBaseUrl,true,T.ClampToEdgeWrapping),
     normalMap:l00Tex(l00BorderNormUrl,false,T.ClampToEdgeWrapping),
     normalScale:new T.Vector2(.85,.85),
     roughnessMap:l00Tex(l00BorderRoughUrl,false,T.ClampToEdgeWrapping),
     roughness:1,metalness:0
   }),'Arrival · L00 basalt border')
   // 3. 0.125 m tall oxidized-teal & brass curb rail fascia (repeat U = arc/2, clamp V = up/0.125) on inner riser behind independent gold curb.
   const rx=8.025, ry0=.005, ry1=.130
   const rPos=[
     // West rail facing +X (inward toward promenade)
     -rx,ry0,-z0,  -rx,ry0,-z1,  -rx,ry1,-z1,  -rx,ry1,-z0,
     // East rail facing -X (inward toward promenade)
      rx,ry0,-z1,   rx,ry0,-z0,   rx,ry1,-z0,   rx,ry1,-z1
   ]
   const rUv=[
     0,0,    uArc,0,    uArc,1,    0,1,
     uArc,0, 0,0,       0,1,       uArc,1
   ]
   buildL00(rPos,rUv,[0,1,2, 0,2,3, 4,5,6, 4,6,7],new T.MeshStandardMaterial({
     map:l00Tex(l00RailBaseUrl,true,T.ClampToEdgeWrapping),
     normalMap:l00Tex(l00RailNormUrl,false,T.ClampToEdgeWrapping),
     normalScale:new T.Vector2(.85,.85),
     roughnessMap:l00Tex(l00RailRoughUrl,false,T.ClampToEdgeWrapping),
     roughness:1,metalness:.18
   }),'Arrival · L00 curb rail')
 }
 const route=new T.CatmullRomCurve3([[0,28],[-3,19],[-3,12],[-3,1],[-3,-14],[-2,-26],[10,-34],[21,-40]].map(([x,z])=>new T.Vector3(x,0,z)))
 let last
 for(let i=0;i<=112;i++){
   const t=(3+4*i/112)/7, {x,z}=route.getPoint(t),n=route.getTangent(t)
   const h=Math.min(.044,Math.max(0,(x-7.5)*.022))
   const p=(d,a=0,v=0)=>[x+d*n.z+n.x*a,.006+h+v,z-d*n.x+n.z*a]
   const row=[-.585,-.525,-.435,0,.435,.525,.585].map(u=>p(u))
   if(last&&x>7.5){
     // Keep the continuation over the dock water supported, with a warm outer rim.
     const q=p(-1.36),b=p(1.36),m=plus(last[0],diff(last[0],last[3]),1.407),e=plus(last[6],diff(last[6],last[3]),1.407)
     quad(...[q,b,e,m].map(a=>plus(a,up,-.009)), '#e9a07b')
     for(const [a,f] of [[q,m],[b,e]])quad(a,f,plus(f,up,-.22),plus(a,up,-.22),gold,honey,bronze,bronze)
   }
   if(last)for(let j=0;j<6;j++){
     const c=[honey,deep,'#1ed9d7','#28efdf',deep,gold][j]
     quad(last[j],row[j],row[j+1],last[j+1],c,c,tone(c,1+.072*cos(i)),tone(c,.94))
   }
   if(i%8===5&&i<88){
     // Recessed indigo halo + beveled gold shell-shaped wayfinding stud.
     for(const s of seams){
       tri(p(0,-.21,.003),p(.2*s,.12,.003),p(0,.22,.003),deep,deep,teal)
       tri(p(0,-.16,.008),p(.165*s,.095,.008),p(0,.13,.032),honey,s<0?gold:light,pearl)
     }
     tri(p(-.165,.095,.008),p(0,.19,.008),p(.165,.095,.008),gold,honey,light)
   }
   last=row
 }
 // Sculpted stone & gold-trimmed promenade curb bordering the left planter and right spring lawn.
 for(const s of seams)for(let j=0;j<25;j++){
   let z=-35.46+j*1.055
   cutBox([s*7.97,.026,z],.16,.085,1.035,j%3?gold:honey)
   cutBox([s*8.16,.055,z],.26,.125,1.02,j%2?'#8c6282':'#6a4a6e')
 }
 // Soft diagonal cast from the elevated track, still transparent over the inlay.
 for(const [a,b,u,v] of [[-.69,-.43,0,.31],[-.43,.43,.31,.31],[.43,.69,.31,0]]){
   for(const [x,t,o] of [[-8,a,u],[8,a,u],[8,b,v],[-8,a,u],[8,b,v],[-8,b,v]]){
     shadowPos.push(x,.011,-23.6-.32*x+t)
     shadowColor.push(...rgb('#36184f'),o)
   }
 }

 // Recessed tunnel ribs. Several arcs recede through the last pair of rock piers.
 function arch(z,rx,ry,depth){
   const point=(a,w,v)=>[(rx+w)*cos(a),.45+(ry+w)*sin(a),z+v]
   let prev
   const profile=[[-.2,depth,'#4b294b'],[-.2,.06,'#97604c'],[-.14,-.09,gold],[0,-.18,light],[.13,-.05,gold],[.17,.02,bronze],[.46,.02,teal],[.58,-.12,honey],[.69,.07,bronze],[.72,depth,deep],[-.2,depth,deep]]
   for(let i=0;i<=30;i++){
     const a=pi*i/30,ring=profile.map(([w,v])=>point(a,w,v))
     if(i)for(let j=1;j<ring.length;j++){
       const c=profile[j-1][2],d=profile[j][2]
       quad(prev[j-1],ring[j-1],ring[j],prev[j],c,c,d,d)
     }
     if(i%2===1)jewel(point(a,.32,-.04),.086,i%4===1?pearl:honey)
     prev=ring
   }
   for(const s of seams){
     cutBox([s*(rx+.2),.3,z+depth/2],.98,.62,depth+.22,bronze)
     cutBox([s*(rx+.2),.63,z+depth/2],1.06,.11,depth+.28,honey)
   }
 }
 for(const [i,z] of [-12.85,-10.05,ctx.P.streets?-.2:-1.48].entries()){
   arch(z,[6.48,6.06,4.45][i],[3.22,3.32,3.98][i],i?1.16:2.8)
   const y=3.39+i*.18
   // Glowing faceted amber ceiling diamond-lozenge chandelier along the receding arch sightline.
   lathe([0,y,z+.3],[[-.56,0,0,pearl],[-.22,.88,.72,'#fff55e'],[-.13,.98,.78,gold],[-.04,1.02,.8,light],[.16,.48,.38,bronze],[.36,0,0,gold]],8)
   for(let j=0;j<8;j++)pipe([[0,y-.56,z+.3],[.88*cos(j*pi/4),y-.22,z+.3+.72*sin(j*pi/4)]],.025,gold)
 }
 // Illuminated toy-shop display bays lining the inner arch walls (strictly outside |x|<4.4 so the walk stays wide open).
 for(const s of seams){
   for(let k=0;k<(ctx.P.streets?1:3);k++){
     const z=-10.6+k*2.75, x=s*(4.95-k*.16)
     cutBox([x,1.65,z],.18,2.65,2.28,'#e58644')
     cutBox([x-s*.07,2.92,z],.26,.16,2.38,honey)
     cutBox([x-s*.07,.34,z],.26,.22,2.38,bronze)
     for(const sy of [1.02,1.82]){
       cutBox([x-s*.2,sy,z],.44,.07,2.16,gold)
       for(let m=-1;m<=1;m++){
         const tz=z+m*.62, tx=x-s*.24
         if((k+m+3)%3===0)rocketToy([tx,sy+.04,tz],.62,m%2?'#ff5278':teal,honey)
         else if((k+m+3)%3===1)cutBox([tx,sy+.22,tz],.26,.34,.36,m<0?'#bc4fe0':'#1eb8b5')
         else oval([tx,sy+.22,tz],.16,.2,.16,m>0?'#ff8d44':'#57e7b8',light,6)
       }
     }
   }
 }
 // Cut pink glass seed petals with golden sepal brackets, sunburst scroll volutes and suspended miniature sky-skiff.
 function petal(x,y,z,dx,dy,w,empty=false){
   const L=Math.hypot(dx,dy)
   const point=(t,d,h=0)=>[x+t*dx+dy/L*d*w,y+t*dy-dx/L*d*w,z+h]
   const ring=[[0,0],[.22,.85],[.51,1],[.79,.66],[1,0],[.79,-.66],[.51,-1],[.22,-.85],[0,0]].map(([a,b])=>point(a,b))
   pipe(ring,.095,gold,7)
   // Twin sculpted golden sepal cuffs cradling each petal root.
   for(const s of seams)blade(point(.02,0,-.06),point(.38,.96*s,-.08),[0,.11,0],gold,light,[0,0,-.06])
   if(empty)return
   for(let i=0;i<8;i++){
     const a=ring[i],b=ring[i+1],peak=point(.49,0,-.28)
     const cOuter=i%2?'#d6226b':'#f23882', cMid=i%3?'#ff6bb0':'#ffcaf0'
     tri(a,b,peak,cOuter,cMid,'#ffeaac')
     tri(a,b,point(.49,0,.2),'#981c58','#ff5f96',light)
     if(i%2===0)pipe([a,peak],.018,'#ffe0bd',3)
   }
   jewel(point(.49,0,-.29),.11,pearl)
 }
 for(const s of seams){
   petal(.83*s,3.86,-13.35,1.95*s,1.24,.54)
   petal(2.53*s,3.6,-13.24,2.08*s,1.08,.53)
   // Curled burnished gold sunburst scroll ribs sweeping down along the outer arch brow into the geodes.
   const scroll=Array.from({length:9},(_,i)=>{
     const a=pi*.12+i*.115
     return [s*(4.1+2.5*cos(a)),2.1+2.25*sin(a),-13.18-.18*sin(i*.5)]
   })
   pipe(scroll,.11,gold,6)
   pipe(scroll.map(p=>plus(p,[0,.14,-.08])),.055,light,5)
   jewel(scroll[8],.14,honey)
 }
 petal(0,3.87,-12.9,0,1.68,.95)
 petal(0,3.64,-13.78,0,1.62,.84,true)
 // Twin suspension rods & detailed miniature sky-skiff inside the hollow center brass petal.
 for(const s of seams)pipe([[s*.16,5.16,-13.8],[s*.16,4.34,-13.82]],.016,honey,3)
 lathe([0,4.22,-13.82],[[-.17,0,0,gold],[-.05,.46,.2,'#fc677b'],[.04,.56,.21,light],[.08,.44,.16,teal],[.13,0,0,mint]],8)
 for(const s of seams){
   blade([s*.18,4.26,-13.82],[s*.72,4.48,-13.88],[0,.09,0],teal,mint,[0,.04,-.03])
   jewel([.32*s,4.33,-14],.075,light)
 }
 pipe([[0,4.34,-13.82],[0,4.72,-13.82]],.018,gold,4)
 jewel([0,4.75,-13.84],.072,mint)
 jewel([0,4.34,-14.04],.09,mint)

 // Broken geode interiors recessed behind chipped, bevelled stone with 3D amethyst crystal clusters.
 function fin(s,x,z,w,h,lean){
   const point=(a,b,v=0)=>[s*(x+a*w+lean*b),b*h,z+v]
   const outline=[[-.85,0],[-1,.26],[-.64,.42],[-.97,.68],[-.72,.93],[-.28,1],[.5,.91],[1,.64],[.85,.33],[1,0]]
   const center=point(-.24,.59,.32)
   const ring=outline.map(([a,b],i)=>point(a,b,.16*cos(i*48)))
   const lip=ring.map((q,i)=>plus(mid(q,center,.19),[0,0,-.26-.15*cos(17*i)]))
   const mouth=lip.map(q=>mid(q,center,.34)),pit=mouth.map(q=>plus(mid(q,center,.31),[0,0,.55]))
   const rear=ring.map(q=>plus(q,[0,-.14,2.25]))
   for(let i=0;i<ring.length;i++){
     const k=(i+1)%ring.length
     const a=['#77547c','#483954','#835d96','#9683bd','#b698c2','#ffb184','#8d71ab','#504265','#69568b','#503654'][i]
     quad(ring[i],ring[k],rear[k],rear[i],a,tone(a,.86),'#443759','#362947')
     tri(ring[i],lip[i],lip[k],a,tone(a,1.28),tone(a,.69))
     tri(ring[i],lip[k],ring[k],a,tone(a,.79),tone(a,.9))
     quad(lip[i],lip[k],mouth[k],mouth[i],a,tone(a,.62),'#ffd1e2','#c799cf')
     quad(mouth[i],mouth[k],pit[k],pit[i],'#b677df','#6c4399','#351359','#682178')
     tri(pit[i],pit[k],center,'#441c6b','#8627b2','#241145')
     tri(rear[i],rear[k],plus(center,[0,0,2]),'#433957')
     if(i<5||i>6){
       const root=mid(pit[i],mouth[i],.45)
       const aim=plus(diff(center,root),[0,.24,-1.05])
       crystal(root,aim,.16*w,.68+.28*(i%3),i%2?'#4f1a7c':'#62259a',i%3?'#c762ff':'#8a45e8',i%2?'#fff2ff':'#d4f8ff')
       if(i%2===0){
         const subRoot=mid(mouth[i],mouth[k],.5)
         crystal(subRoot,plus(aim,[s*.22,.35,-.3]),.11*w,.46,'#5b1e8a','#e078ff','#fff6ff')
       }
     }
   }
   // Central hero amethyst cluster gleaming deep inside the split geode cavity.
   for(let m=0;m<3;m++){
     const cRoot=plus(center,[s*(m-1)*.22*w,(m-1)*.28,-.05])
     crystal(cRoot,[-s*.32,.18+.16*m,-1],.18*w,.88+.18*m,'#42146c','#c054ff','#ffefff')
   }
 }
 function lamp(x,z,h){
   shade(x,z,h*.56,h*.54)
   // Chamfered plum stone plinth, brass lantern cage, lotus cap roof and double amber glow pool.
   lathe([x,0,z],[[0,.34,.34,ink],[.14,.3,.3,'#4d305c'],[.2,.25,.25,bronze],[h*.52,.17,.17,deep],[h*.58,.24,.24,honey],[h*.62,.18,.18,'#ffe372'],[h*.86,.27,.27,pearl],[h*.9,.38,.38,honey],[h+.02,.1,.1,gold],[h+.14,0,0,light]],6)
   for(let j=0;j<6;j++)pipe([[x+.18*cos(j*pi/3),h*.6,z+.18*sin(j*pi/3)],[x+.28*cos(j*pi/3),h*.9,z+.28*sin(j*pi/3)]],.028,bronze,4)
   shade(x,z,1.52,1.04,.015,.42,honey)
   shade(x,z,.76,.56,.016,.32,light)
 }
 for(let s of seams){
   fin(s,8.65,-15.69,2.04,5.63,-1.67)
   fin(s,7.37,-16.86,1.16,3.09,-.4)
   fin(s,8.16,-11.86,1.78,6.47,1.4)
   for(let [x,z,h] of [[6.22,-17.34,1.31],[5.54,-15.64,1.03],[6.65,-11.71,1.44],...(ctx.P.streets?[]:[[4.87,-2,1.25]])])lamp(s*x,z,h)
   // Warm lantern garlands draping between each striped kiosk awning and the geode entry shoulders.
   garland([s*7.05,3.34,-18.8],[s*5.95,3.72,-13.45],.52,4,.27)
 }
 // Delicate glowing lantern festoon beneath the front arch brow (well above walkway clearance, y >= 3.55).
 garland([-3.8,4.02,-13.1],[3.8,4.02,-13.1],.34,5,.22)

 // Viaduct dressing: hanging gardens and swallowtail banners along the beam's avenue face. Planters sit inside the beam
 // height band and pennants stay above y 3.7, so the walk and the arch lintel (open under the beam at |x|<6) stay clear.
 {
   const rail=ctx.D.track.filter(([x,z])=>z===-22&&x>-36&&x<49).sort((a,b)=>a[0]-b[0])
   const railY=x=>{
     const k=rail.findIndex(q=>q[0]>=x)
     if(k<=0)return rail[0][2]
     if(k>=rail.length)return rail[rail.length-1][2]
     const [xa,,ya]=rail[k-1],[xb,,yb]=rail[k]
     return ya+(yb-ya)*(x-xa)/(xb-xa)
   }
   const bloom=['#ff4f87','#ffb23a','#8be8ff','#c77cff','#ff7a4a']
   const leaf=['#3fbf4a','#9be22d','#1c9a6b']
   const wheel=[['#e8325c','#ffb29a'],['#12b8b0','#9bfff0'],['#f3a321','#fff0a0'],['#8a45e8','#e1c2ff']]
   for(let i=-13;i<=17;i++){
     const x=i*2.5+(i%2?0:0)
     if(Math.abs(x)<6.3||Math.abs(Math.abs(x)-10)<2.6)continue
     const y=railY(x),z=-22.72
     if(i%2===0){
       // Hanging planter box: plum body, gold rim, bloom heads and long trailing leaf vines.
       const rimCol=i%4?honey:gold
       cutBox([x,y-.63,z],1.5,.5,.42,'#6a3b72')
       cutBox([x,y-.36,z-.01],1.58,.08,.46,rimCol)
       for(let k=0;k<4;k++){
         const u=x-.55+k*.37
         jewel([u,y-.2,z-.08],.1+.03*(k%2),bloom[(i+k+30)%5])
         pipe([[u,y-.38,z],[u,y-.15,z-.05]],.02,leaf[k%3],3)
       }
       tuft(x,y-.37,z-.05,.42,i%3===0?1:0)
       for(let k=0;k<4;k++){
         const u=x-.6+k*.4,len=.9+.55*((i+k*3+30)%4)
         const vine=Array.from({length:6},(_,m)=>[u+.07*sin(m*1.7+k+i),y-.88-len*m/5,z-.1+.03*m%1])
         pipe(vine,.022,leaf[(k+i+30)%3],3)
         for(let m=1;m<6;m++){
           const q=vine[m],sd=(m+k)%2?1:-1
           tri(q,plus(q,[.2*sd,.05,-.02]),plus(q,[.07*sd,-.26,-.02]),leaf[(m+k)%3],'#d8ff5a',leaf[(m+1)%3])
         }
         jewel(vine[5],.06+.02*(k%2),bloom[(k+i+31)%5])
       }
     }else{
       // Swallowtail banner on a gold pole, one fabric colour per bay, with a glowing medallion.
       const [c1,c2]=wheel[(i+40)%4],h=Math.min(2.5,y-.95-3.75)
       if(h<1.2)continue
       const top=y-.9,bot=top-h
       cutBox([x,top+.04,z],1.1,.09,.12,gold)
       quad([x-.5,top,z-.02],[x+.5,top,z-.02],[x+.5,bot,z-.02],[x-.5,bot,z-.02],c2,c2,c1,c1)
       tri([x-.5,bot,z-.02],[x+.5,bot,z-.02],[x,bot+.5,z-.02],c1,c1,tone(c1,.6))
       quad([x-.5,top-.18,z-.04],[x+.5,top-.18,z-.04],[x+.5,top-.3,z-.04],[x-.5,top-.3,z-.04],honey,honey,gold,gold)
       oval([x,top-h*.45,z-.08],.22,.27,.06,honey,light,6)
       jewel([x,top-h*.45,z-.14],.08,mint)
       for(const s of seams)jewel([x+s*.5,top,z-.04],.06,light)
     }
   }
 }

 // Finned, brass-shod express used both in the window demonstration and in the child's arms.
 function engine(x,y,z,r,body=teal){
   const p=(a,b,c=0)=>[x+r*a,y+r*b,z+r*c]
   oval(p(0,0),.54*r,.19*r,.205*r,body,mint,9)
   oval(p(0,-.14),.54*r,.056*r,.2*r,ink,bronze,7)
   for(const s of seams){
     for(let i=-1;i<2;i++){
       oval(p(.15+.14*i,.02,s*.183),.088*r,.092*r,.037*r,gold,light,6)
       oval(p(.15+.14*i,.024,s*.206),.053*r,.072*r,.024*r,'#ff5965',light,6)
     }
     blade(p(-.28,.13,s*.09),p(.42,.34,s*.24),[.076*r,-.084*r,s*.028*r],teal,mint,[0,.033*r,-.045*r])
     pipe([p(-.47,-.065,s*.11),p(-.19,-.11,s*.2),p(.42,-.11,s*.18)],.018*r,honey,4)
   }
   oval(p(-.25,.069),.196*r,.121*r,.201*r,ink,'#206799',7)
   oval(p(-.49,.01),.1*r,.135*r,.132*r,gold,honey)
   oval(p(-.535,.018,-.052),.084*r,.094*r,.093*r,light,pearl)
 }
 function parcel(p,w,c){
   const [x,y,z]=p
   cutBox(p,w,w*.73,w*.76,c)
   cutBox(p,w*.16,w*.746,w*.78,honey)
   cutBox(p,w*1.014,w*.113,w*.785,gold)
   for(const s of seams)blade([x,y,z-w*.406],[x+s*w*.27,y,z-w*.41],[0,w*.12,0],honey,pearl,[0,0,-w*.025])
 }
 // Two open shop windows nested in the existing rock line. Neither counter projects onto the crossing to parking.
 for(const s of seams){
   const X=s*9.83,Z=-17.98
   const at=(u,h,v=0)=>[X+u,h,Z+v]
   // Warm sunlit amber interior back-panel + dark frame recess.
   cutBox(at(0,1.78,1.07),5.72,3.58,.24,'#652d46')
   quad(at(-2.68,1.04,.86),at(2.68,1.04,.86),at(2.68,3.16,.86),at(-2.68,3.16,.86),'#9b4338','#9b4338','#f8aa4c','#f8aa4c')
   for(const e of seams){
     cutBox(at(e*2.82,1.75,.25),.26,3.52,1.94,bronze)
     cutBox(at(e*2.82,1.5,-.74),.135,3.04,.14,honey)
     // Wrought-brass angled awning brackets & hanging warm amber corner lanterns under each awning.
     pipe([at(e*2.78,2.55,-.72),at(e*2.78,3.15,-1.04)],.042,gold,4)
     pipe([at(e*2.62,3.34,-1.02),at(e*2.62,2.98,-1.02)],.018,bronze,3)
     lantern(at(e*2.62,2.78,-1.02),.34)
   }
   // Crisp cream-butter & coral-red striped awning with dark underside soffit and brass valance.
   quad(at(-2.98,3.92,.96),at(2.98,3.92,.96),at(2.98,3.32,-1.04),at(-2.98,3.32,-1.04),'#3f1f3e')
   for(let i=0;i<11;i++){
     const u=(i-5)*.548,c=i%2?'#ffdf9e':'#eb4d4b'
     const corners=[at(u-.27,4.01,1),at(u+.27,4.01,1),at(u+.27,3.38,-1.08),at(u-.27,3.38,-1.08)]
     quad(...corners,c,c,tone(c,1.18),tone(c,1.18))
     const [,,a,b]=corners, m=at(u,3.1,-1.08)
     quad(a,b,plus(b,up,-.18),plus(a,up,-.18),c)
     tri(plus(a,up,-.18),plus(b,up,-.18),m,c,c,honey)
     pipe([plus(b,up,-.18),m,plus(a,up,-.18)],.024,honey,4)
   }
   pipe([at(-3.02,3.4,-1.08),at(3.02,3.4,-1.08)],.052,honey)
   cutBox(at(0,.52,.18),5.68,1.04,1.24,bronze)
   for(let y of [.09,.98,2.98])cutBox(at(0,y,-.47),5.64,.105,.25,honey)
   for(let j=0;j<4;j++){
     const u=(j-1.5)*1.36
     // Framed recessed shadowbox display bays along the lower counter plinth.
     cutBox(at(u,.52,-.46),1.28,.75,.11,gold)
     cutBox(at(u,.52,-.485),1.16,.63,.1,j%2?'#421a6e':'#144a62')
     if(s<0){
       boxSet(at(u,.52,-.54),.98,.5,.08,j%2?'#322866':'#205468',j%2?'#ff7c4c':mint)
       engine(...at(u,.49,-.64),.82,j%2?'#e3485a':teal)
     }else{
       parcel(at(u,.54,-.58),.58,j%2?teal:'#b347a0')
       jewel(at(u,.54,-.82),.055,light)
     }
   }
   if(s<0){
     // Illuminated upper back shelves stocked with tiny readable rockets, boxes and star globes.
     for(const sy of [1.85,2.42]){
       cutBox(at(.92,sy,.64),3.05,.07,.38,gold)
       for(let k=0;k<5;k++){
         const ux=-.28+k*.58
         if(k%3===0)rocketToy(at(ux,sy+.04,.58),.48,k%2?teal:'#ff5872',honey)
         else if(k%3===1)boxSet(at(ux,sy+.22,.6),.42,.34,.22,'#8235a8',honey)
         else oval(at(ux,sy+.2,.58),.15,.19,.15,'#35dfcb',light,6)
       }
     }
     // Giant grinning turquoise 3-eyed windup conductor with brass shoulder windup key & uniform coat.
     const head=at(-1.15,2.26,-.26)
     oval(at(-1.16,1.42),.56,.74,.52,'#7c296b','#d94668')
     // Brass uniform belt, lapels, collar and twin shoulder epaulets.
     cutBox(at(-1.16,1.38,-.52),.14,.58,.08,honey)
     for(const e of seams){
       oval(at(-1.16+e*.48,1.74,-.16),.2,.1,.16,gold,light,6)
       jewel(at(-1.16+e*.18,1.52,-.54),.048,light)
       jewel(at(-1.16+e*.18,1.28,-.54),.048,honey)
     }
     // Iconic giant gleaming brass windup key jutting out to the conductor's left.
     pipe([at(-1.62,1.72,-.22),at(-2.22,1.84,-.28)],.072,gold,6)
     for(const e of seams){
       const kLoop=Array.from({length:11},(_,i)=>at(-2.26-.22*cos(i*tau/10),1.84+e*.24+.22*sin(i*tau/10),-.28))
       pipe(kLoop,.054,honey,5)
     }
     oval(head,.95,.6,.62,'#11a8ac',mint,12)
     for(const j of [-1,0,1]){
       const p=plus(head,[j*.46,.1-j*j*.07,-.55+.11*j*j])
       oval(p,.228,.246,.115,light,pearl);eye(plus(p,[.023,0,-.088]),.128)
     }
     // Wide cheerful grinning mouth with bright cream tooth strip.
     pipe([at(-1.68,2.01,-.69),at(-1.39,1.88,-.75),at(-1.08,1.86,-.76),at(-.74,2.03,-.69)],.058,ink)
     pipe([at(-1.58,1.98,-.72),at(-1.36,1.9,-.77),at(-1.09,1.89,-.78),at(-.82,2,-.72)],.03,pearl)
     lathe(head,[[.45,.68,.52,deep],[.54,.76,.62,honey],[.79,.85,.6,'#a73878'],[.93,0,0,'#f4326c']])
     jewel(at(-1.15,2.96,-.84),.128,mint)
     for(const e of seams){
       pipe([at(-1.13+e*.37,1.55),at(-1.09+e*.74,1.33,-.4),at(-.8+e*.62,1.56,-.8)],.126,teal)
       oval(at(-.8+e*.62,1.56,-.8),.19,.16,.162,honey,light)
     }
     // Gleaming brass hand crank & miniature curved track supporting a 3-car colorful express display.
     pipe([at(-.18,1.56,-.8),at(.13,1.56,-.8),at(.13,1.28,-.8),at(.44,1.28,-.8)],.076,gold)
     jewel(at(.44,1.28,-.8),.1,light)
     pipe([at(.18,1.12,-.36),at(1.3,1.12,-.52),at(2.58,1.12,-.32)],.045,honey,5)
     engine(...at(.96,1.44,-.44),1.48,teal)
     engine(...at(2.14,1.42,-.34),1.18,'#e5456f')
     oval(at(1.62,1.4,-.39),.3,.17,.17,'#ffae34',light,7)
   }else{
     // Illuminated dark-navy oval mascot/parcel seal sign above the right pickup clerk.
     cutBox(at(-1.15,2.58,.32),1.72,.84,.12,gold)
     cutBox(at(-1.15,2.58,.26),1.54,.68,.12,deep)
     oval(at(-1.15,2.58,.18),.28,.22,.06,honey,light,8)
     for(const e of seams)blade(at(-1.15+e*.22,2.58,.18),at(-1.15+e*.66,2.66,.16),[0,.09,0],gold,light)
     jewel(at(-1.15,2.58,.14),.08,mint)
     // Cheerful pickup clerk handing a star-ribboned gift parcel across the counter.
     oval(at(-1,1.41,.01),.46,.64,.38,'#2c558e','#65c7d6')
     oval(at(-1,2.05,-.13),.56,.5,.44,'#c55ba0','#ffa890')
     for(const e of seams){
       eye(at(-1+e*.21,2.11,-.55),.108)
       pipe([at(-1+e*.18,2.45,-.12),at(-1+e*.34,2.66,-.16)],.032,honey,4)
       jewel(at(-1+e*.34,2.66,-.16),.062,mint)
       pipe([at(-1+e*.34,1.59),at(-.68+.49*e,1.54,-.68)],.084,'#df68aa')
     }
     parcel(at(-.67,1.56,-.69),.68,teal)
     // Three-tier slatted wooden gift-basket shelf unit brimming with nested ring-handled baskets.
     for(const [row,sy] of [1.14,1.84,2.48].entries()){
       cutBox(at(1.22,sy-.04,.24),2.62,.07,.68,bronze)
       for(let j=0;j<3;j++){
         const u=.28+j*.86
         const stacks=row===0?3:2
         for(let i=0;i<stacks;i++){
           const y=sy+.04+i*.125
           lathe(at(u,y,.18),[[0,.21,.19,bronze],[.22,.31,.24,honey],[.25,.33,.27,light]],7)
         }
         pipe(Array.from({length:9},(_,i)=>at(u+.27*cos(i*pi/8),sy+.38+.31*sin(i*pi/8),.18)),.03,honey,4)
       }
     }
   }
 }
 // A scalloped spring stepped through rock terraces on the lawn. Gold-tipped folded leaves, fern volutes and nectar cups.
 function tuft(x,y,z,r,kind=0){
   const [shadeCol,tip]=[['#1e8268','#c6fa3f'],['#146763','#4af4ba'],['#a31a5d','#ff8298']][kind]
   for(let i=0;i<9;i++){
     const a=i*2.4+x,H=(.46+i*.09)*r,b=(1.08-i*.082)*r
     blade([x,y,z],[x+b*cos(a),y+H,z+b*sin(a)],[-.2*r*sin(a),.045*r,.2*r*cos(a)],shadeCol,tip,[0,.15*r,0])
   }
 }
 // Sculptural multi-petaled open coral teacup lotus flower with golden stamens.
 function cup(x,y,z,r){
   const p=[x+r*.32,y+r*1.04,z]
   pipe([[x,y,z],[x+.12*r,y+.74*r,z],p],.05*r,'#78b822',4)
   lathe(p,[[-.15*r,0,0,'#9c1e48'],[.19*r,.35*r,.35*r,'#fa406c'],[.37*r,.48*r,.48*r,'#ff9b5c'],[.22*r,0,0,'#8d1f52']],7)
   for(let i=0;i<6;i++){
     const a=i*tau/6+.3, rimPt=plus(p,[cos(a)*.52,.36,sin(a)*.52],r)
     blade(plus(p,[cos(a)*.14,.14,sin(a)*.14],r),rimPt,[-sin(a)*.16*r,.06*r,cos(a)*.16*r],'#f94572','#ffbe7d',[0,.12*r,0])
   }
   for(let i=0;i<5;i++){
     const a=i*tau/5,top=plus(p,[cos(a)*.24,.49+.11*sin(i),sin(a)*.24],r)
     pipe([p,top],.022*r,honey,3)
     jewel(top,.065*r,light)
   }
 }
 function fern(x,y,z,r){
   const curl=Array.from({length:21},(_,i)=>{
     const a=-pi+i*.47,b=r*(.61-i*.026)
     return [x+b*cos(a),y+1.02*r+b*sin(a),z-.09*r*sin(i*.42)]
   })
   curl.unshift([x-.7*r,y,z])
   pipe(curl,.076*r,'#c5e82a')
   for(let i=1;i<curl.length-1;i++){
     const m=mid(curl[i-1],curl[i]),v=unit(diff(curl[i],curl[i-1]))
     blade(m,plus(curl[i],[-v[1],v[0],0],r*(.29-.011*i)),[0,0,r*.23],'#5d9c1b','#f8ff52',[.03,.05,-.04])
   }
 }
 // Layered dark-jade folded trees with candle-yellow bud crowns stepping up the right mountain cove.
 for(const [x,z,k,baseY=0] of [
   [15.4,-15,3.25],[20.3,-14.8,4.52],[25.6,-13,6.2],[29.7,-15.3,4.97],
   [14.2,-11.9,4.17],[10.72,-25.98,1.3],[24.2,-12.2,4.4,2.8],[18.6,-13.1,3.6,2.6],[28.2,-13.4,5.4,1.2]
 ]){
   for(let i=0;i<4;i++){
     const r=k*(.37-.056*i)
     lathe([x,baseY+k*i*.183,z],[[0,r,r*.84,deep],[r*.27,r*.96,r*.9,'#118072'],[k*.42,0,0,i===3?light:'#9cd93a']],7)
   }
   jewel([x,baseY+k*.98,z],.088*k,light)
 }
 // Tall 4-tier cascading turquoise cliff waterfall with rocky basalt ledges & scalloped foam fans.
 const falls=[[22.9,-13.7,6.25,2.75],[20.67,-15.48,4.53,2.35],[17.99,-16.75,3.07,2.3],[15.31,-18.02,1.61,2.25]]
 for(let i=0;i<falls.length;i++){
   const [x,z,y,w]=falls[i]
   oval([x+.65,y/2-.32,z+.52],3.9,y*.74,2.45,'#533e76','#9a88c4',9)
   oval([x,y-.03,z],w,.21,1.52,teal,mint,10)
   if(i%2===0)crystal([x+2.1,y*.78,z-.45],[-.35,.75,-.55],.24,.95,'#5d1f8a','#d76fff','#fff2ff')
   const drop=i===0?1.88:1.54
   const row=(j,u)=>[x+j*.215-2.05*u,y+.1-drop*u*u,z-1.1-.22*j-.82*u]
   for(let j=-5;j<5;j++){
     for(let k=0;k<4;k++){
       const a=k/4,b=(k+1)/4
       quad(row(j,a),row(j+1,a),row(j+1,b),row(j,b),k===0?pearl:mint,j%3?'#36b2fc':'#efffff','#187ed4',k===3?pearl:'#5ce4ff')
     }
     jewel(row(j,1),.12+.1*(j%2===0),j%2?pearl:mint)
   }
   // Scalloped flat polygon splash foam fan at each tier's foot.
   for(let j=-3;j<=3;j++){
     const sp=row(j*1.4,1)
     tri(plus(sp,[-.34,.04,0]),plus(sp,[.34,.04,0]),plus(sp,[0,.22,-.42]),pearl,mint,'#e8ffff')
   }
 }
 // Sparkling stepped turquoise lagoon & stream pools curving toward the right avenue curb.
 for(let i=0;i<9;i++){
   const x=12.6+sin(i*.9)*.75,z=-18.0-i*1.12
   oval([x,-.1,z],3.5,.24,2.35,'#0f6fa8','#2fe5dc',11)
   for(let j=0;j<8;j++){
     const p=[x+2.65*sin(i*19+j),.145,z+1.18*cos(i-j)]
     tri(plus(p,[-.34,0,0]),plus(p,[.28,0,.12]),plus(p,[.04,0,-.14]),pearl,mint,'#84f3ff')
   }
 }
 // Stepping stones & glowing shore crystal buds beside the turquoise pool.
 for(const [x,z,rx,rz] of [[10.6,-24.6,.75,.55],[12.8,-25.4,.92,.64],[14.8,-23.2,.85,.62],[11.5,-21.8,.78,.58]]){
   oval([x,.12,z],rx,.34,rz,'#584172','#a58ec4',7)
 }
 // Lush right-side curb planters, heroic spiral ferns & large coral teacup blossoms leaning over the curb.
 for(let [x,z,w,h] of [[9.1,-25.74,1.05,1.2],[11.45,-26.35,1.25,1.75],[14.1,-26.56,1.02,1.5],[15.85,-24.7,1.34,2.55],[8.85,-28.55,.88,1.05],[10.4,-27.4,.95,1.15],[12.2,-23.5,1.18,2.15]]){
   shade(x,z,w*1.8,w*1.34)
   oval([x,.14,z],w,.52*w,.87*w,'#594370','#a889a5',7)
   tuft(x,.37*w,z,w*.88)
   tuft(x-.41*w,.24,z-.37,w*.62,1)
   for(let j=0;j<3;j++)cup(x+.46*w*(j-1),.27,z-.36*w,w*(.66+.3*sin(j*2)))
   if(h>1.15)fern(x+.29,.36,z,h*.78)
 }
 for(const s of seams){
   for(let j=0;j<4;j++){
     const x=s*(9.45+.41*j),z=-14.4+1.58*j
     tuft(x,3.6,z,.95,1);tuft(x-.2,3.81,z-.25,.68)
     cup(x,4,z,.66)
   }
   tuft(s*7.54,.42,-17.11,.88)
   fern(s*7.26,.31,-17.23,.96)
 }
 // Small arcs of water leap over the planter lips and break into droplets.
 for(let j=0;j<7;j++){
   let a=j*pi/6,x=12.44+2.17*cos(a),z=-24.42+1.47*sin(a)
   const jet=Array.from({length:11},(_,k)=>[x-1.39*cos(a)*k/10,.1+sin(pi*k/10)*(.8+.55*sin(a)),z-1.55*k/10])
   pipe(jet,.04,mint,4)
   jewel(jet[9],.068);jewel(jet[10],.135,mint)
 }
 // Sculpted octagonal plum-and-gold left foreground planter with lush leaves, pink blooms and TWO shy sprout critters!
 {
   const px=-4.92,pz=-25.7
   shade(px,pz,1.85,1.42)
   lathe([px,0,pz],[[0,1.22,1.02,gold],[.12,1.24,1.04,honey],[.18,1.16,.96,'#523764'],[.56,1.06,.88,'#7b588f'],[.66,1.14,.95,'#a683b8'],[.72,0,0,'#3b2449']],8)
   tuft(px,.58,pz,1.15)
   tuft(px-.42,.48,pz-.25,.82,1)
   for(const [dx,dz,s] of [[-.55,-.38,.65],[.58,-.24,.72],[.08,.48,.68]])cup(px+dx,.54,pz+dz,s)
   // Hero shy sprout + tiny peeking buddy tucked snugly beneath the glossy leaves.
   for(const [ox,oy,oz,sr] of [[.27,.98,-.42,1],[.02,.76,-.62,.78]]){
     const sp=[px+ox,oy,pz+oz]
     oval(sp,.27*sr,.24*sr,.23*sr,'#6db322','#d0ff58')
     for(let s of seams){
       eye(plus(sp,[(.095*s+.065)*sr,.038*sr,-.193*sr]),.054*sr)
       blade(plus(sp,[0,.12*sr,0]),plus(sp,[.38*s*sr,.47*sr,0]),[0,.098*sr,.04*sr],teal,mint)
     }
   }
 }
 // Distant slender multi-arch mountain viaduct spanning the upper-right alpine peak gap.
 {
   const nSpan=8, p0=[114,56,95], p1=[198,72,62]
   const pt=t=>mid(p0,p1,t)
   for(let i=0;i<nSpan;i++){
     const a=pt(i/nSpan), b=pt((i+1)/nSpan), m=pt((i+.5)/nSpan)
     // Slender bridge deck & bright sunlit top parapet.
     quad(a,b,plus(b,up,1.8),plus(a,up,1.8),'#9694c9','#8c8bc4','#e4d6f4','#eee2fb')
     quad(plus(a,up,1.8),plus(b,up,1.8),plus(b,up,2.35),plus(a,up,2.35),'#ffe4d0','#ffebd8','#fff4e4','#ffebd8')
     // Tapered slender piers dropping down into the lavender mountain mist.
     const pa=plus(a,up,-14), pb=plus(a,[1.4,-14,-.5])
     quad(a,plus(a,[1.1,0,-.4]),pb,pa,'#8d8ec4','#7b7cb3','#98a4d2','#a3b2dc')
     // Subtle arch spandrels beneath each span.
     tri(a,plus(m,up,-.4),plus(a,up,-4.2),'#898ac0','#9999cf','#a6b1dc')
     tri(b,plus(b,up,-4.2),plus(m,up,-.4),'#8385ba','#a2aed9','#9999cf')
   }
 }
 flush(site,'Split seed arch, promenade and terrace springs')

 function softShadows(group){
   const shadows=new T.BufferGeometry()
   shadows.setAttribute('position',new T.Float32BufferAttribute(shadowPos,3))
   shadows.setAttribute('color',new T.Float32BufferAttribute(shadowColor,4))
   const penumbra=new T.Mesh(shadows,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,forceSinglePass:true}))
   penumbra.name='Contact and dapple on promenade';penumbra.scale.z=-1;group.add(penumbra)
   shadowPos.length=shadowColor.length=0
 }
 softShadows(site)
 // Shopbound travellers. A common articulated boot and flared tunic block gets a different cut, face and crest for each guest.
 function coat(x,z,r,c,hem,dir=-1){
   const p=(a,b,v=0)=>[x+a*r,.018+b*r,z+r*v]
   shade(x,z,.51*r,.38*r,.018,.65)
   shade(x-.41*r,z-.088*r,1.03*r,.28*r,.016,.53)
   for(const s of seams){
     const a=s*.128,v=s*.088
     pipe([p(a,.32),p(a,.16,v),p(a,.069,v)],.053*r,ink)
     oval(p(a+dir*.037,.059,v),.124*r,.064*r,.077*r,'#332136','#532c45',7)
     shade(x+a*r,z+v*r,.16*r,.113*r,.018,.78)
   }
   lathe(p(0,0),[[.175*r,0,0,ink],[.195*r,.334*r,.268*r,hem],[.235*r,.335*r,.27*r,c],[.59*r,.2*r,.193*r,c],[.8*r,.234*r,.217*r,tone(c,1.3)],[.9*r,0,0,hem]],10)
   return p
 }
 function cape(p,r,n,c,l,dir=-1){
   // Overlapping, individually folded mantle petals curl back behind the shoulders.
   for(let i=0;i<n;i++){
     const a=-1.26+i*2.53/(n-1),u=-dir*cos(a),v=sin(a)
     const root=p(.108*u,.86,.114*v),end=p(.615*u,.29+.15*cos(a*2)-.075*(i%2),.46*v)
     const w=[-.147*r*v,0,.15*r*u],bend=[u*.079*r,.057*r,v*.093*r]
     blade(root,end,w,c,l,bend)
     pipe([plus(mid(root,end,.42),plus(bend,w)),end,plus(mid(root,end,.42),plus(bend,w,-1))],.0088*r,l,3)
   }
 }
 // Violet companion with a long split crest, gold-dipped saffron capelet, magenta notched cloak and ticket satchel.
 {
   const r=1.38,p=coat(4.91,-31.06,r,'#9c245d','#ff9a4e')
   cape(p,r,7,'#a6225c','#ffbe47')
   // Gold diamond hem embroidery along the trailing magenta cloak panels.
   for(let i=0;i<5;i++){
     const a=-1.1+i*.55,u=cos(a),v=sin(a)
     jewel(p(.46*u,.36+.04*(i%2),.36*v),.032,honey)
   }
   // Layered saffron-orange scalloped shoulder capelet with bright gold edging.
   for(let i=0;i<7;i++){
     const a=-1.61+i*.52,u=cos(a),v=sin(a)
     blade(p(.047*u,.875,.082*v),p(.49*u,.532+.06*sin(i*9),.38*v),[-.15*r*v,0,.15*r*u],'#f48622','#ffe66a',[u*.06,.138,v*.095])
   }
   // Left & right arms, cross-body brass strap and ticket satchel with turquoise clasp & peeking ticket.
   const arms=[p(-.118,.774,-.124),p(-.214,.53,-.211),p(-.255,.43,-.22)]
   pipe(arms,.062*r,'#db485e',7)
   oval(arms[2],.091,.132,.079,'#9760bb','#ff9cb1')
   pipe([p(.11,.76,.14),p(.17,.54,.19),p(.19,.44,.18)],.054*r,'#b32f62',6)
   oval(p(.19,.42,.18),.08,.11,.075,'#9760bb','#e8a3f0')
   pipe([p(-.116,.801,-.18),p(-.1,.612,-.213),p(-.052,.493,-.26)],.013*r,honey)
   cutBox(p(-.047,.41,-.279),.245,.265,.098,gold)
   cutBox(p(-.047,.446,-.294),.234,.092,.11,'#7d3752')
   cutBox(p(-.02,.485,-.26),.11,.08,.025,pearl)
   jewel(p(-.047,.428,-.35),.044,mint)
   oval(p(-.057,1,0),.385,.355,.315,'#ac6ccc','#ea9ef8',12)
   // Sculptural 6-blade swept-back lavender leaf crest with orchid highlights.
   for(let j=0;j<6;j++){
     const tip=p(.54+.09*sin(j*1.8),1.32-.085*j,.12-.045*j)
     blade(p(-.216,1.09-.02*j,-.032*j),tip,[.012,.088,-.084],j%2?'#b45cd9':'#d47ad8','#ffd0f6',[.042,.108,-.085])
   }
   oval(p(-.302,1.031,-.053),.103,.143,.11,'#ffb552',light)
   eye(p(-.328,1.043,-.086),.094)
   pipe([p(-.32,.963,-.099),p(-.29,.948,-.137),p(-.267,.966,-.158)],.009,ink)
   for(let j=0;j<3;j++)jewel(p(-.192+j*.031,.98,-.209),.017,'#ffdaad')
 }
 // Excited mint-green companion pointing up at the express while holding the matching turquoise finned toy.
 {
   const r=.869,p=coat(4.014,-30.88,r,'#902657','#ef4c66')
   // Teal collar scarf & brass tunic buttons.
   lathe(p(0,0),[[.76*r,.24*r,.22*r,teal],[.85*r,.25*r,.23*r,mint],[.9*r,.18*r,.17*r,teal]],9)
   for(let k=0;k<2;k++)jewel(p(-.14,.62-.12*k,-.21),.022,honey)
   oval(p(-.034,1.013),.317,.251,.243,'#55d4a4','#c4ff94',11)
   for(const s of seams){
     const stalk=[p(.158*s,1.18),p(.206*s,1.31),p(.222*s,1.45),p(.295*s,1.53)]
     pipe(stalk,.02,honey)
     jewel(stalk[3],.056,'#ffaa3e')
   }
   eye(p(-.322,1.105,-.127),.074)
   oval(p(-.298,.963,-.143),.039,.031,.028,'#ad3543','#fb6678',6)
   const arm=[p(-.14,.763,.05),p(-.413,.899,.052),p(-.595,1.095,.026)]
   pipe(arm,.05,teal,6)
   oval(arm[2],.064,.052,.056,'#39d198','#cdff91',7)
   pipe([arm[2],p(-.705,1.22,.023)],.025,'#91ed8e')
   jewel(p(-.705,1.22,.023),.028,mint)
   pipe([p(.169,.754,-.035),p(.31,.594,-.179),p(.26,.528,-.295)],.047,teal)
   engine(...p(-.086,.558,-.275),.54,teal)
   oval(p(.208,.49,-.351),.072,.046,.058,'#57ceb1',mint)
 }
 // Coral alien courier in an embroidered royal-blue bell coat pushing a glowing brass hover basket of parcels.
 {
   const r=1.138,p=coat(-1.135,-28.89,r,'#3848bc','#fecc49',1)
   cape(p,r,6,'#2d42ad',honey,1)
   // Bold gold scallop-and-dot hem medallions along the blue bell cloak (signature motif from 01.png).
   for(let i=0;i<5;i++){
     const a=-1.05+i*.52,u=-cos(a),v=sin(a)
     const hemPt=p(.52*u,.36,.38*v)
     jewel(hemPt,.042,honey)
     pipe([plus(hemPt,[-.06,-.03,0]),plus(hemPt,[0,.05,0]),plus(hemPt,[.06,-.03,0])],.012,light,3)
   }
   oval(p(.054,1),.297,.283,.271,'#ff6967','#ffc085',10)
   for(let j=0;j<3;j++)
     blade(p(.083,1.08-.047*j,-.094),p(-.57+.062*j,1.225-.112*j,-.036),[0,.108,.012],'#ed535c','#ffc48a',[0,.07,-.065])
   eye(p(.27,1.025,-.099),.086)
   // Both arms gripping the brass hover-basket push bar.
   for(const dz of [-.103,.08]){
     pipe([p(.133,.747,dz),p(.28,.577,dz*1.2),p(.37,.664,dz*.9)],.048,'#89467b')
     oval(p(.375,.66,dz*.9),.072,.062,.058,'#e65c6b','#ffac74')
   }
   pipe([p(.33,.67,-.113),p(.469,.67,-.109),p(.483,.257,-.09)],.024,honey)
   pipe([p(.33,.67,.075),p(.469,.67,.075),p(.483,.257,.065)],.022,honey)
   const q=p(.753,0)
   shade(q[0],q[2],.6,.31,.018,.78)
   // Luminous cyan-white hover repulsor glow pool beneath the floating brass basket.
   shade(q[0],q[2],.4,.22,.02,.65,mint)
   lathe(q,[[.05,0,0,pearl],[.085,.19,.14,mint],[.125,.24,.17,teal],[.172,.29,.185,bronze],[.307,.37,.24,gold],[.372,.375,.238,honey],[.385,0,0,ink]],11)
   // Lower turquoise chevron-wrapped parcel & upper lavender star-emblem parcel.
   parcel(plus(q,up,.49),.445,teal)
   const topBox=plus(q,up,.765)
   parcel(topBox,.31,'#ab56bf')
   // Crisp 4-point golden star emblem on the upper lavender parcel face.
   for(const [dx,dy] of [[0,.09],[0,-.09],[.09,0],[-.09,0]])
     tri(plus(topBox,[0,0,-.125]),plus(topBox,[dx,dy,-.128]),plus(topBox,[dy*.35,-dx*.35,-.128]),light,honey,pearl)
   for(let i=0;i<5;i++)jewel(plus(q,[.352*cos(pi*i/4),.302,-.225*sin(pi*i/4)]),.026,honey)
 }
 // Right pickup kiosk shopper (plum cloak + conical saffron hat) & small companion receiving a parcel.
 {
   const r=1.06,p=coat(8.42,-19.15,r,'#96367a','#f49a4e',1)
   cape(p,r,5,'#872e71',honey,1)
   oval(p(.02,.98),.25,.23,.23,'#efb1d8','#ffe4f5',8)
   lathe(p(.02,1.12),[[0,.44,.44,gold],[.06,.38,.38,honey],[.22,0,0,light]],9)
   pipe([p(.12,.72,.08),p(.28,.65,.22),p(.36,.72,.34)],.046,'#b3458b')
   // Small straw-hatted traveler pausing right beside the pickup shopper.
   const r2=.76,p2=coat(7.52,-19.45,r2,'#3c609c','#f8c254',1)
   oval(p2(0,.98),.21,.19,.19,'#7ef2d4','#d4ffef',7)
   lathe(p2(0,1.08),[[0,.46,.46,honey],[.05,.39,.39,light],[.19,0,0,gold]],9)
 }
 // Plump teal-green dome-shelled alien & varied promenade walkers heading into the glowing arch.
 {
   const r=1.25,p=coat(-4.39,-14,r,'#1e8c7f','#f6ca4e',-1)
   oval(p(0,.54),.46*r,.44*r,.38*r,'#238f82','#52e3c8',10)
   for(let k=-1;k<=1;k++)jewel(p(k*.16,.54+.08*(k===0?1:0),-.34),.062,honey)
   oval(p(0,1.02),.24*r,.22*r,.21*r,'#4cf2c6','#beffeb',8)
   for(const s of seams){
     pipe([p(s*.26,.62),p(s*.36,.44,-.04)],.052*r,'#229182')
     jewel(p(s*.36,.41,-.04),.065*r,'#5bf7ce')
   }
 }
 for(const [i,[x,z,r,c,face]] of [
   [3.2,-16.78,1.07,'#7f3b9c','#edafeb'],
   [4.26,-16.1,1.29,'#265486','#ef805c'],[-2,-9.63,.92,'#d25363','#baf560'],
   [1.38,-10.54,1.21,'#334789','#f69276'],[2.35,-9.82,.83,'#3c9b99','#8ffadb'],
   [6.18,-19.79,.86,'#ad4271','#c4f29e'],[-5.42,-19.45,1.13,'#713888','#ffcc94'],
   [-1.15,-12.8,.95,'#6443a6','#7ef5dc']
 ].entries()){
   const p=coat(x,z,r,c,honey,i%2?1:-1)
   const w=(.207+.049*cos(i*7))*r
   oval(p(0,.979),w,.223*r,.208*r,face,tone(face,1.34),7)
   for(const s of seams){
     pipe([p(s*.16,.716),p(s*.26,.545),p(s*.282,.45,.034)],.044*r,c)
     jewel(p(s*.282,.421,.034),.062*r,face)
     if(i%3===0)blade(p(.055*s,1.11),p(.32*s,1.42),[0,.08,0],c,honey)
     else if(i%3===1)jewel(p(.142*s,1.161),.084*r,honey)
     else blade(p(0,1.097),p(.46*s,1.129,-.041),[0,0,.3*r],honey,light,[0,.104,-.02])
   }
   if(i%2===0)for(let k=0;k<3;k++)jewel(p((k-1)*.113,.484+.073*(k%2),-.232),.037*r,honey)
   else cape(p,r,4,c,honey,i%2?1:-1)
   if(i===1)parcel(p(.35,.48,-.08),.28,'#f2638a')
 }
 const people=ctx.group('peopleSite')
 flush(people,'Under the express · travellers')
 softShadows(people)
 ctx.group('Site')
}
