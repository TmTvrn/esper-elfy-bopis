// Twenty-six pack shapes for the shelf fill, plus the dim carton that stands behind a front pack.
// Every shape fills a unit cell: x -0.5..0.5, y 0..1, z -0.5..0.5 with the printed front at +z.
// Attributes: position, normal, front (print uv) and paint (r,g,b,mode).
//   mode 0 product ground colour x r | 1 printed front | 2 fixed linear colour | 3 ground colour washed pale
import * as T from 'three'
const lin=h=>new T.Color(h).toArray()
const PRINT=[0,0,0,1], PALE=[0,0,0,3], tint=(k=1)=>[k,0,0,0], fix=h=>[...lin(h),2]
const INK=fix('#1d1834'), CREAM=fix('#f6ecd2'), METAL=fix('#c9ced8'), BRASS=fix('#e8b864'), DARK=fix('#251d3c'), KRAFT=fix('#b98d5c')

function maker(){
 const pos=[],uv=[],paint=[]
 // front uv is the planar projection of the whole cell, so chamfers and bulges carry the print round the edge
 // A print on the far side is turned over, so a bottle or a can reads properly from behind too.
 const back=(a,b,c)=>{const nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return nz<-.2*Math.hypot(nx,ny,nz)}
 const tri=(a,b,c,p,map)=>{const over=p[3]===1&&back(a,b,c);for(const v of [a,b,c]){pos.push(...v);const m=map?map(v):[v[0]+.5,v[1]];uv.push(over?1-m[0]:m[0],m[1]);paint.push(...p)}}
 const quad=(a,b,c,d,p,map)=>{tri(a,b,c,p,map);tri(a,c,d,p,map)}
 // plain box; faces: f front, b back, s sides, t top, u under. null leaves a face off.
 function box(x0,x1,y0,y1,z0,z1,f,s=f,t=s,b=s,u=s,map){
   if(f)quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],f,map)
   if(b)quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],b,map)
   if(s){quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],s,map);quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],s,map)}
   if(t)quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],t,map)
   if(u)quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],u,map)
 }
 // chamfered carton, 44 triangles: six faces, twelve folded edges, eight corners
 function chamfer(x0,x1,y0,y1,z0,z1,cx,cy,cz,f=PRINT,s=tint(.82),t=tint(1.04),map){
   const P=(i,j,k,ax)=>{ // corner (i,j,k in 0/1) pulled in along the two axes other than ax
     const x=i?x1:x0,y=j?y1:y0,z=k?z1:z0,dx=i?-cx:cx,dy=j?-cy:cy,dz=k?-cz:cz
     return ax==='x'?[x,y+dy,z+dz]:ax==='y'?[x+dx,y,z+dz]:[x+dx,y+dy,z]}
   const face=(ax,side,p)=>{
     const c=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>ax==='x'?P(side,a,b,'x'):ax==='y'?P(a,side,b,'y'):P(a,b,side,'z'))
     quad(...c,p,map)}
   face('z',1,f);face('z',0,s);face('x',0,s);face('x',1,s);face('y',1,t);face('y',0,s)
   for(const k of [0,1]){ // edges round front and back
     const p=k?f:s
     for(const i of [0,1])quad(P(i,0,k,'z'),P(i,1,k,'z'),P(i,1,k,'x'),P(i,0,k,'x'),p,map)
     for(const j of [0,1])quad(P(0,j,k,'z'),P(1,j,k,'z'),P(1,j,k,'y'),P(0,j,k,'y'),p,map)
   }
   for(const i of [0,1])for(const j of [0,1])quad(P(i,j,0,'x'),P(i,j,1,'x'),P(i,j,1,'y'),P(i,j,0,'y'),j?t:s,map)
   for(const i of [0,1])for(const j of [0,1])for(const k of [0,1])tri(P(i,j,k,'x'),P(i,j,k,'y'),P(i,j,k,'z'),k?f:s,map)
 }
 // turned body: profile [[radius,y],...], n sides, one paint per band
 function lathe(prof,n,paints,{top=null,bottom=null,sz=1,map=v=>[.5+v[0]*1.14,v[1]]}={}){
   const at=([r,y],i)=>{const a=(i+.5)/n*Math.PI*2;return [r*Math.sin(a),y,r*Math.cos(a)*sz]}
   for(let k=0;k<prof.length-1;k++)for(let i=0;i<n;i++){
     const a=at(prof[k],i),b=at(prof[k],i+1),c=at(prof[k+1],i+1),d=at(prof[k+1],i)
     if(prof[k+1][0]===0)tri(a,b,c,paints[k],map);else quad(a,b,c,d,paints[k],map)
   }
   for(const [ring,p] of [[prof[prof.length-1],top],[prof[0],bottom]])if(p)for(let i=1;i<n-1;i++)tri(at(ring,0),at(ring,i),at(ring,i+1),p,map)
 }
 // loft of six-sided lens sections [y, half width, half depth]: bags and pouches
 function loft(rings,paints,cap){
   const map=v=>[.5+v[0]*1.24,v[1]]   // keeps the name on the broad front facet
   const ring=([y,w,d])=>[[-w,y,0],[-w*.72,y,d],[w*.72,y,d],[w,y,0],[w*.72,y,-d],[-w*.72,y,-d]]
   for(let k=0;k<rings.length-1;k++){
     const a=ring(rings[k]),b=ring(rings[k+1])
     for(let i=0;i<6;i++){const j=(i+1)%6;quad(a[i],a[j],b[j],b[i],i<3?paints[k]:tint(.7),map)}
   }
   const c=ring(rings[0]);for(let i=1;i<5;i++)tri(c[0],c[i],c[i+1],cap)
 }
 // a prism standing in the front plane (axis z) from an outline in x,y
 function slab(pts,z0,z1,f,side,b=side,map){
   for(let i=1;i<pts.length-1;i++){
     tri([...pts[0],z1],[...pts[i],z1],[...pts[i+1],z1],f,map)
     if(b)tri([...pts[0],z0],[...pts[i+1],z0],[...pts[i],z0],b,map)
   }
   pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];quad([...p,z0],[...q,z0],[...q,z1],[...p,z1],side,map)})
 }
 const gem=(cx,cy,cz,rx,ry,rz,p)=>{ // octahedron
   const X=[[cx-rx,cy,cz],[cx,cy,cz+rz],[cx+rx,cy,cz],[cx,cy,cz-rz]]
   for(let i=0;i<4;i++){const j=(i+1)%4;tri(X[i],X[j],[cx,cy+ry,cz],p);tri(X[j],X[i],[cx,cy-ry,cz],p)}
 }
 const eye=(x,y,z,r)=>{for(const [k,n,p,dz,u,w] of [[1.08,8,CREAM,0,0,0],[.52,6,INK,.004,0,0],[.18,4,CREAM,.008,-.18,.2]]){
   const o=oct(x+u*r,y+w*r,k*r,k*r,n);for(let i=1;i<n-1;i++)tri([...o[0],z+dz],[...o[i],z+dz],[...o[i+1],z+dz],p)}}
 const done=()=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('front',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('paint',new T.Float32BufferAttribute(paint,4))
   g.computeVertexNormals();return g
 }
 return {tri,quad,box,chamfer,lathe,loft,slab,gem,eye,done}
}
const oct=(cx,cy,rx,ry,n=8)=>Array.from({length:n},(_,i)=>{const a=(i+.5)/n*Math.PI*2;return [cx+rx*Math.sin(a),cy-ry*Math.cos(a)]})

// What stands in a pack's window. A product with a real picture on its pack shows that picture, and nothing stands in front
// of it. The others have the character from their own print in the window, built from the drawing's recipe (motif in fill.py):
// [body colour, pack colour, kind, variant]. A figure fills the space given by its middle x, foot y, half width r, height h
// and the depth of its front face z.
export const FIGURE={'pond-dewdrop_minnow':'minnow','pond-drip_harpist':'harp','pond-drowned_bather_3d':'bather','bather-coral':'coral','minnow-gold':'gold',
 'grins-apron_ghoul':'tallowgob','grins-frill_gulper':'mirebelly','grins-mab_milktooth':'milktooth','grins-maw_maiden':'devoura','grins-ribcage_brute':'gorehusk','grins-seam_stalker':'hushlurk',
 'fuzzy-theory-plush-and-clip':'fuzzy','fuzzy-lime':'lime','plushtosh-pillow-wrap':'pillow','plushtosh-mint':'mint','parasite-picnic-pack-comparison-blister':'parasite','campoodle-nesting-flask':'cup'}
const LOOK={tallowgob:['#c8e85a','#43210f','grin',0],mirebelly:['#9dfc5c','#3b1030','grin',1],milktooth:['#fff0a8','#3a1c52','grin',2],devoura:['#ff9ad1','#5a0f22','grin',3],
 gorehusk:['#ffb63d','#1f1a35','grin',4],hushlurk:['#7ff7d4','#12302f','grin',5],fuzzy:['#ffe0ea','#b8436a','blob',1],lime:['#f0ffe0','#81b842','blob',4],
 pillow:['#ffd0f0','#6a4bb0','blob',2],mint:['#ddfed0','#b0924a','blob',0],parasite:['#9dfc5c','#5c1630','blob',4],cup:['#ffc56b','#2c5c4a','cup',0]}
function figure(m,who,x,y,r,h,z){
 if(!LOOK[who])return pal(m,who,x,y,r,h,z)
 const [acc,ground,kind,v]=LOOK[who],glow=kind==='blob'?1:1.35,bright=p=>[p[0]*glow,p[1]*glow,p[2]*glow,2]   // brighter inside a box, which is in shade
 const mix=(a,b,t)=>bright(fix(new T.Color(a).lerp(new T.Color(b),t))),TOOTH=bright(fix('#fff8e2'))
 const c=bright(fix(acc)),light=mix(acc,'#ffffff',.4),side=mix(acc,ground,.55),foot=mix(acc,ground,.22),dark=mix(ground,'#000000',.45)
 const area=p=>p.reduce((s,[a,b],i)=>{const [d,e]=p[(i+1)%p.length];return s+a*e-d*b},0)
 const ccw=p=>area(p)<0?[p[0],...p.slice(1).reverse()]:p, at=([u,w])=>[x+u*r,y+w*h]
 const part=(pts,p=c,up=0,d=.1)=>m.slab(ccw(pts).map(at),z-d+up,z+up,p,side,null)
 const flat=(pts,p,up)=>{const q=ccw(pts).map(at);for(let i=1;i<q.length-1;i++)m.tri([...q[0],z+up],[...q[i],z+up],[...q[i+1],z+up],p)}
 const bar=(a,b,t,p,up)=>{const dx=b[0]-a[0],dy=(b[1]-a[1])*2.1,l=Math.hypot(dx,dy)||1,n=[-dy/l*t,dx/l*t/2.1];flat([[a[0]+n[0],a[1]+n[1]],[a[0]-n[0],a[1]-n[1]],[b[0]-n[0],b[1]-n[1]],[b[0]+n[0],b[1]+n[1]]],p,up)}
 const eyes=(w,s,n)=>{for(let i=0;i<n;i++){const u=(i-(n-1)/2)*s*2.3;flat(oct(u,w,s,s*.52),TOOTH,.02);flat(oct(u,w-s*.02,s*.5,s*.26,6),INK,.03);flat(oct(u-s*.17,w+s*.12,s*.17,s*.085,4),TOOTH,.04)}}
 const smile=(w,a=.28,b=.075)=>{for(let i=0;i<4;i++){const p=j=>{const t=Math.PI*(1.08+j*.21);return [a*Math.cos(t),w+b*Math.sin(t)]};bar(p(i),p(i+1),.03,INK,.02)}}
 if(kind==='grin'){
   for(const k of [-1,1]){
     if(v%3===0)part([[k*.35,.748],[k*1.05,.952],[k*.85,.55]],light,-.03,.06)
     else if(v%3===1)part(oct(k*.78,.762,.3,.143),light,-.03,.06)
     else part([[k*.7,.548],[k*1.3,.714],[k*1.05,.43],[k*1.3,.262],[k*.7,.286]],light,-.03,.06)
   }
   part([oct(0,.405,.95,.405,12),[[-1,.024],[1,.024],[.55,.857],[-.55,.857]],[[-.6,0],[.6,0],[.9,.143],[.9,.643],[.6,.786],[-.6,.786],[-.9,.643],[-.9,.143]],
     [[0,.929],[.95,.548],[.75,0],[-.75,0],[-.95,.548]],oct(0,.457,.78,.471,12),[[0,.69],[-.3,.833],[-.95,.738],[-.65,0],[.65,0],[.95,.738],[.3,.833]]][v])
   eyes(.6,[.17,.16,.15,.24,.14,.18][v],[2,3,4,1,5,2][v])
   flat(oct(0,.276,.7,.167,12),dark,.02)
   for(let i=0;i<6;i++){const u=-.55+i*.22;flat([[u-.08,.392],[u+.08,.392],[u,.285]],TOOTH,.03);flat([[u-.02,.155],[u+.18,.155],[u+.08,.25]],TOOTH,.03)}
 }else if(kind==='blob'){
   for(const u of v%2?[-.4,.4]:[-.62,0,.62])part(oct(u,.126,.28,.112),foot,.01)
   if(v===0)for(const k of [-1,1]){bar([k*.33,.595],[k*.55,.929],.05,side,-.04);part(oct(k*.55,.929,.14,.067),light,0,.06)}
   else if(v===1)[-.55,-.18,.2,.56].forEach((u,i)=>part([[u-.16,.595],[u+.18,.595],[u,i%2?.895:.952]],light,-.02,.06))
   else if(v===2)for(const k of [-1,1])part([[k*.6,.5],[k*1.25,.81],[k*1.15,.286],[k*.7,.262]],light,-.03,.06)
   else{bar([0,.643],[.3,.905],.05,side,-.04);part(oct(.35,.929,.21,.095),light,0,.06)}
   part([oct(0,.417,.9,.321,12),[[-.45,.095],[.45,.095],[.8,.262],[.8,.547],[.45,.714],[-.45,.714],[-.8,.547],[-.8,.262]],[[-.9,.095],[.9,.095],[.45,.81],[-.45,.81]],,oct(0,.464,.68,.393,12)][v],c,.02)
   z+=.02;eyes(.49,v===4?.26:.2,[1,3,2,2,1][v]);smile(.33)
 }else{
   bar([.12,.7],[.42,1],.06,TOOTH,-.02);part([[-.5,0],[.5,0],[.72,.68],[-.72,.68]]);part([[-.82,.68],[.82,.68],[.82,.77],[-.82,.77]],light,.02,.14)
   eyes(.46,.17,2);smile(.29,.24,.07)
 }
}
// The Pond Pals each wear the figure printed on their own pack.
function pal(m,who,x,y,r,h,z){
 const [c,c2]={minnow:['#9bf6e4','#3fb8a8'],harp:['#b9c8ff','#6c7fd0'],bather:['#c6f26b','#86b84a'],coral:['#bf6bf2','#ff7a6a'],gold:['#f6bf9a','#c98d3a']}[who].map(fix)
 const part=(pts,p=c,d=.1,up=0)=>m.slab(pts.map(([u,w])=>[x+u*r,y+w*h]),z-d+up,z+up,p,c2,null)
 const disc=(u,w,a,b,p=c,d=.1,up=0,n=9)=>part(oct(u,w,a,b,n),p,d,up)
 const eye=(u,w,s)=>m.eye(x+u*r,y+w*h,z+.02,s*r)
 const bar=(a,b,p=c,t=.07)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,n=[-dy/l*t,dx/l*t];part([[a[0]+n[0],a[1]+n[1]],[a[0]-n[0],a[1]-n[1]],[b[0]-n[0],b[1]-n[1]],[b[0]+n[0],b[1]+n[1]]],p,.05)}
 if(who==='minnow'){disc(0,.42,.56,.38);for(const s of [-1,1])disc(s*.5,.07,.28,.08,c2,.12,.01);bar([.12,.76],[.46,.94],c2,.05);disc(.55,.96,.17,.07,c,.05);eye(0,.48,.29)}
 else if(who==='harp'){bar([-.72,.05],[-.42,.98],c,.1);bar([-.42,.98],[.5,.86],c,.1);bar([.5,.86],[.72,.05],c,.1);for(const u of [-.22,.04,.3])bar([u,.34],[u,.9],c2,.035);disc(0,.2,.46,.2,c,.14,.01);eye(-.16,.22,.11);eye(.16,.22,.11)}
 else if(who==='bather'){disc(0,.14,.96,.14,c2,.16);part([[-.46,.16],[.46,.16],[.46,.66],[.2,.86],[-.34,.82],[-.46,.62]],c,.1,.01);for(const s of [-1,1])part([[s*.46,.4],[s*.98,.66],[s*.84,.3]],c2,.06);eye(-.18,.6,.15);eye(.18,.6,.15)}
 else if(who==='coral'){disc(0,.32,.66,.3);for(const [a,b] of [[[-.3,.56],[-.62,.86]],[[0,.58],[0,.98]],[[.3,.56],[.62,.86]]]){bar(a,b,c2,.08);disc(b[0],b[1],.15,.065,c2,.06)}bar([-.46,.72],[-.8,.7],c2,.05);bar([.46,.72],[.8,.7],c2,.05);eye(-.2,.36,.15);eye(.2,.36,.15)}
 else{disc(0,.4,.74,.3);for(const s of [-1,1]){bar([s*.28,.64],[s*.55,.94],c2,.05);disc(s*.57,.96,.13,.055,c,.05);disc(s*.34,.08,.22,.08,c2,.12,.01)}eye(-.2,.46,.16);eye(.2,.46,.16);part([[-.22,.3],[.22,.3],[0,.18]],c2,.04,.02)}
}
const CARD=v=>[v[0]+.5,v[1]/.93]   // the whole print on a card that ends below its hanging tab
const BUILD={
 carton:m=>m.chamfer(-.5,.5,0,1,-.5,.5,.035,.028,.08),
 tall:m=>{m.chamfer(-.5,.5,0,.94,-.5,.5,.05,.02,.08);m.quad([-.4,.94,.42],[.4,.94,.42],[.3,1,.3],[-.3,1,.3],tint(1.1));m.quad([-.3,1,.3],[.3,1,.3],[.4,.94,-.3],[-.4,.94,-.3],tint(.9))},
 gamebox:m=>{m.box(-.47,.47,0,.97,-.5,.12,null,tint(.45));m.chamfer(-.5,.5,.0,1,.05,.5,.025,.022,.1,PRINT,tint(.95),tint(1.15))},
 window:(m,v)=>{
   if(v==='art')return m.chamfer(-.5,.5,0,1,-.5,.5,.035,.028,.08)
   const [a,b,c,d]=[-.34,.34,.37,.82]
   m.box(-.5,.5,0,1,-.5,.5,null,tint(.82),tint(1.05))
   m.quad([-.5,0,.5],[.5,0,.5],[.5,c,.5],[-.5,c,.5],PRINT);m.quad([-.5,d,.5],[.5,d,.5],[.5,1,.5],[-.5,1,.5],PRINT)
   m.quad([-.5,c,.5],[a,c,.5],[a,d,.5],[-.5,d,.5],PRINT);m.quad([b,c,.5],[.5,c,.5],[.5,d,.5],[b,d,.5],PRINT)
   m.quad([a,c,.08],[b,c,.08],[b,d,.08],[a,d,.08],DARK)
   m.quad([a,c,.08],[a,c,.5],[a,d,.5],[a,d,.08],CREAM);m.quad([b,c,.5],[b,c,.08],[b,d,.08],[b,d,.5],CREAM);m.quad([a,c,.5],[b,c,.5],[b,c,.08],[a,c,.08],METAL)
   figure(m,v,0,c+.015,.24,.42,.4)
 },
 blister:(m,v)=>{
   if(v==='art'){   // the card stands at the front; the clear cover is only its rim, so the picture stays open
     m.box(-.5,.5,0,.93,-.02,.2,PRINT,tint(.8),tint(.8),tint(.8),tint(.8),CARD);m.slab([[-.2,.93],[.2,.93],[.13,1],[-.13,1]],-.02,.2,tint(1),tint(.8),null)
     m.quad([-.06,.945,.21],[.06,.945,.21],[.06,.975,.21],[-.06,.975,.21],INK)
     for(const [x0,x1,y0,y1] of [[-.475,-.455,.38,.83],[.455,.475,.38,.83],[-.475,.475,.83,.843]])m.box(x0,x1,y0,y1,.2,.5,METAL,METAL,METAL,null,null)
     return
   }
   m.box(-.5,.5,0,.93,-.5,-.3,PRINT,tint(.8),tint(.8),tint(.8),tint(.8),CARD);m.slab([[-.2,.93],[.2,.93],[.13,1],[-.13,1]],-.5,-.3,tint(1),tint(.8),null)
   m.quad([-.06,.945,-.29],[.06,.945,-.29],[.06,.975,-.29],[-.06,.975,-.29],INK)
   const z=.42;for(const [x0,x1,y0,y1] of [[-.4,.4,.34,.37],[-.4,.4,.8,.83],[-.4,-.36,.37,.8],[.36,.4,.37,.8]])m.box(x0,x1,y0,y1,-.3,z,METAL,METAL,METAL,null,null)
   figure(m,v,0,.385,.27,.39,.38)
 },
 card:m=>{m.box(-.5,.5,0,.95,-.5,.5,PRINT,tint(.85));m.box(-.14,.14,.95,1,-.5,.3,tint(1),tint(.8),tint(1),null,null)},
 tube:m=>m.lathe([[.5,0],[.5,.07],[.47,.075],[.47,.93],[.5,.93],[.5,1]],8,[METAL,METAL,PRINT,METAL,METAL],{top:METAL}),
 headerbag:m=>{m.loft([[0,.44,.04],[.1,.49,.34],[.45,.5,.5],[.72,.47,.28],[.8,.45,.04]],[PRINT,PRINT,PRINT,PRINT],tint(.7))
   m.box(-.46,.46,.8,1,-.07,.07,PRINT,tint(.9),tint(1),tint(.8),null,v=>[v[0]+.5,v[1]]);m.quad([-.07,.93,.08],[.07,.93,.08],[.07,.965,.08],[-.07,.965,.08],INK)},
 pouch:m=>{m.loft([[0,.47,.44],[.09,.5,.5],[.55,.46,.3],[.88,.48,.05],[1,.5,.03]],[PRINT,PRINT,PRINT,tint(1.1)],tint(.6))
   m.quad([-.46,.9,.07],[.46,.9,.07],[.46,.925,.07],[-.46,.925,.07],CREAM)},
 jar:m=>m.lathe([[.5,0],[.5,.72],[.36,.8],[.44,.81],[.44,1]],8,[PRINT,METAL,BRASS,BRASS],{top:BRASS}),
 bottle:m=>m.lathe([[.45,0],[.5,.05],[.5,.6],[.21,.78],[.18,.9],[.24,.905],[.22,1]],6,[tint(.8),PRINT,tint(1.1),PALE,INK,INK],{top:INK}),
 can:m=>{m.lathe([[.43,0],[.5,.04],[.5,.95],[.43,.985],[.43,1]],8,[METAL,PRINT,METAL,METAL],{top:METAL});m.box(-.1,.1,1,1.015,-.05,.18,null,null,INK,null,null)},
 tin:m=>{const o=(k,c)=>[[-k+c,.5-k],[k-c,.5-k],[k,.5-k+c],[k,.5+k-c],[k-c,.5+k],[-k+c,.5+k],[-k,.5+k-c],[-k,.5-k+c]]
   m.slab(o(.5,.09),-.5,.38,METAL,tint(.85),tint(.6));m.slab(o(.47,.08),.38,.5,PRINT,METAL,null)},
 book:m=>{m.box(-.5,.5,0,1,.3,.5,PRINT,tint(.9));m.box(-.5,.5,0,1,-.5,-.3,tint(.7),tint(.7));m.box(-.5,-.42,0,1,-.3,.3,tint(.85),tint(.85),tint(.85),null,null);m.box(-.42,.46,.025,.975,-.3,.3,null,CREAM,CREAM,null,CREAM)},
 plush:(m,v)=>{
   if(v==='art')return m.chamfer(-.5,.5,0,1,-.5,.5,.05,.04,.1)
   m.quad([-.5,0,-.45],[.5,0,-.45],[.5,1,-.45],[-.5,1,-.45],PRINT)               // back card
   m.box(-.5,.5,0,.39,.38,.5,PRINT,tint(.9),tint(1.2));for(const x of [-.49,.49])m.quad([x,0,-.45],[x,0,.38],[x,.39,.38],[x,.6,-.45],tint(.85))
   figure(m,v,0,.37,LOOK[v]?.3:.4,.6,.2)
 },
 bucket:m=>{
   m.lathe([[.38,0],[.47,.72],[.5,.72],[.5,.78]],6,[PRINT,METAL,METAL],{bottom:tint(.6)})
   m.lathe([[.47,.74],[0,.74]],6,[DARK])
   m.gem(-.18,.8,.1,.16,.12,.16,fix('#ffb53d'));m.gem(.17,.82,-.02,.14,.15,.14,fix('#46d6c8'));m.gem(0,.78,.24,.13,.1,.13,fix('#f2607f'))
   for(const [x0,x1,y0,y1] of [[-.5,-.44,.74,.97],[.44,.5,.74,.97],[-.5,.5,.95,1]])m.quad([x0,y0,0],[x1,y0,0],[x1,y1,0],[x0,y1,0],METAL)
 },
 wheel:m=>{m.slab(oct(0,.54,.5,.46,12),-.3,.3,PRINT,tint(.75),tint(.6));m.slab(oct(0,.54,.13,.12,6),.3,.5,BRASS,METAL,null);m.box(-.34,.34,0,.14,-.5,.5,tint(.9),tint(.7),tint(1.1),null,null)},
 drum:m=>m.lathe([[.5,0],[.5,.08],[.47,.085],[.47,.84],[.5,.845],[.5,.95]],8,[BRASS,BRASS,PRINT,BRASS,tint(1.1)],{top:tint(1.2)}),
 hex:m=>m.lathe([[.54,0],[.54,.8],[.4,.88],[0,1]],6,[PRINT,tint(1.15),BRASS],{bottom:tint(.6)}),
 gable:m=>{m.chamfer(-.5,.5,0,.76,-.5,.5,.06,.02,.06)
   m.quad([-.5,.76,.5],[.5,.76,.5],[.5,.93,0],[-.5,.93,0],PRINT,v=>[v[0]+.5,v[1]]);m.quad([.5,.76,-.5],[-.5,.76,-.5],[-.5,.93,0],[.5,.93,0],tint(.9))
   for(const s of [-.5,.5])m.tri([s,.76,.5],[s,.76,-.5],[s,.93,0],tint(.75));m.box(-.5,.5,.92,1,-.04,.04,PALE,PALE)},
 // a flat gift box: a raised rim round the picture and its black pull tab, nothing in front of the art
 clam:m=>{m.chamfer(-.5,.5,0,1,-.5,.2,.035,.028,.08);for(const [x0,x1,y0,y1] of [[-.235,.23,.372,.392],[-.235,.23,.91,.93],[-.235,-.215,.392,.91],[.21,.23,.392,.91]])m.box(x0,x1,y0,y1,.2,.44,METAL,METAL,METAL,METAL,null)
  m.box(.135,.21,.65,.693,.2,.5,INK,INK,INK,INK,null)},
 garment:m=>{
   const o=[[-.2,.84],[0,.79],[.2,.84],[.5,.66],[.4,.5],[.31,.57],[.35,.02],[-.35,.02],[-.31,.57],[-.4,.5],[-.5,.66]]
   // outline is concave: front and back are built from a centre fan
   for(const [z,p] of [[.35,tint(1)],[-.35,tint(.7)]])o.forEach((a,i)=>m.tri([0,.45,z],[...a,z],[...o[(i+1)%o.length],z],p))
   o.forEach((a,i)=>{const b=o[(i+1)%o.length];m.quad([...a,-.35],[...b,-.35],[...b,.35],[...a,.35],tint(.82))})
   m.box(-.34,.34,.84,.865,-.15,.15,KRAFT,KRAFT,KRAFT,null,null);m.box(-.018,.018,.865,1,-.1,.1,METAL,METAL,METAL,null,null)
   m.box(-.19,.19,.2,.6,.35,.5,PRINT,CREAM,CREAM,null,null,v=>[(v[0]+.19)/.38,(v[1]-.2)/.4])
 },
 // a backpack on its own feet: a soft body, a lid over the top, a pocket with the print on it, straps back and front
 backpack:m=>{
   m.loft([[0,.37,.24],[.06,.43,.33],[.48,.42,.36],[.74,.38,.3],[.86,.27,.16]],[tint(.9),tint(1),tint(1),tint(1)],tint(.6))
   m.loft([[.62,.4,.4],[.66,.43,.42],[.8,.4,.36],[.9,.25,.16]],[tint(.62),tint(.7),tint(.74)],tint(.5))                                      // the lid
   m.chamfer(-.31,.31,.07,.5,.3,.5,.05,.035,.05,PRINT,tint(.8),tint(1.1),v=>[(v[0]+.31)/.62,(v[1]-.07)/.43])
   for(const s of [-1,1]){
     m.box(s*.45-.05,s*.45+.05,.05,.34,-.17,.17,tint(.7),tint(.62),tint(.45))                                                               // side pockets
     m.box(s*.2-.032,s*.2+.032,.44,.74,.39,.44,CREAM,DARK,DARK,null,null);m.box(s*.2-.055,s*.2+.055,.56,.62,.43,.48,BRASS,BRASS,BRASS,null,null)
     m.box(s*.22-.06,s*.22+.06,.1,.8,-.5,-.36,DARK,tint(.55),tint(.5),tint(.5));m.box(s*.11-.022,s*.11+.022,.86,.97,-.06,.04,DARK,DARK,DARK,DARK,null)}
   m.box(-.132,.132,.955,1,-.06,.04,DARK,DARK,DARK,DARK,DARK)
 },
 crate:m=>{
   m.box(-.46,.46,0,.98,-.5,-.4,PRINT,KRAFT)
   for(const x of [-.5,.42])m.box(x,x+.08,0,.62,.36,.5,KRAFT,KRAFT,KRAFT,null,null)
   for(const [y0,y1] of [[.02,.17],[.23,.38]])m.box(-.5,.5,y0,y1,.42,.5,KRAFT,KRAFT,KRAFT,null,KRAFT)
   m.box(-.5,.5,0,.05,-.4,.42,null,null,DARK,null,null);m.gem(-.2,.3,0,.2,.24,.24,PALE);m.gem(.2,.26,.05,.18,.2,.22,tint(1.1))
 },
 capsule:m=>m.lathe([[.44,0],[.5,.07],[.5,.6],[.4,.78],[.22,.93],[0,1]],8,[tint(.85),PRINT,PALE,PALE,PALE],{bottom:tint(.6)}),
 // the carton standing behind: front, top and sides only, always in shade
 back:m=>m.box(-.5,.5,0,1,-.5,.5,tint(.34),tint(.24),tint(.42),null,null),
}
export const SHAPES=Object.keys(BUILD)
// The shapes with something to look into, asked for as 'window~devoura', or 'window~art' for a pack with a real picture.
export const FIGURED=new Set(['window','blister','plush'])
// What a pack is from 16 m: a plain box that keeps its print.
BUILD.brick=m=>m.box(-.5,.5,0,1,-.5,.5,PRINT,tint(.82),tint(1.04),null,null)
export const ROUND=new Set(['tube','jar','bottle','can','drum','hex','capsule','bucket'])
export const STACKS=new Set(['carton','tin','can','gamebox'])
export const HANGS=new Set(['blister','card','headerbag'])
export function packGeometry(name){const m=maker(),[base,v]=name.split('~');BUILD[base](m,v===undefined?0:isNaN(+v)?v:+v);return m.done()}
