// The outdoors: the mountain's rock, its planting, the grounds furniture and the drive-up bays.
// Rock strata sit at fixed heights above each module's own floor, so crags standing side by side share their bands.
import {define,place,mix,PI,tau,sin,cos,clamp} from './kit.mjs'
import {LANDS} from './lands.mjs'

const S=LANDS.star, Td=LANDS.tide, O=LANDS.orchard
export const OUT={
 plum:'#5d3b86',deep:'#432a66',ame:'#9260bd',lilac:'#bd92e0',sand:'#c67a50',sand2:'#e6a56a',cream:'#efc391',seam:'#f1c15d',
 moss:'#3f8f62',moss2:'#7cc774',pink:'#ff8fc0',cyan:'#5fe6ee',water:'#4fc8e8',foam:'#e4fbff',glow:'#ffd98a',
 stone:'#8b7596',stone2:'#b39cb0',dark:'#2b2140',tar:'#3a3150',gold:S.metal[0],bronze:S.metal[1],teal:S.seat[0],teal2:S.seat[1],
 wood:O.seat[0],wood2:O.seat[1],coral:'#ff7a70',lime:'#b9e86a',white:'#f6ead6',red:'#d9546a'
}
export const LOTSIGN_PANEL={x:0,y:2.55,z:-.075,w:1.1,h:.7}       // centre of the empty face, front (south) side
export const BAYPOST_PANEL={x:0,y:1.72,z:-.085,w:.34,h:.34}
const HOLE='#140e1e', MARK=['#39d8e6','#ffd24a','#8fdc4c']

// ---------- helpers ----------
const rng=seed=>{let a=[...seed].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),2654435761)>>>0,2166136261);return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const disc=(b,r,d,x,y,z,o={})=>b.cyl(r,d,x,y,z,{n:8,...o,rx:PI/2})
const hring=(b,R,r,x,y,z,o={})=>b.ring(R,r,x,y,z,{n:10,m:3,...o,rx:PI/2})
const rod=(b,p,q,r,c,n=5,o={})=>b.bar([p,q],r,{c,n,smooth:false,seg:1,...o})
const curl=(b,pts,r,c,seg,n=5)=>b.bar(pts,r,{c,n,seg})
const gem=(b,r,h,x,y,z,o={})=>b.ball(r,x,y,z,{...o,gem:true,s:[1,h/r,1]})
const crystal=(b,x,y,z,r,h,c,o={})=>b.lathe([[0,0],[r,h*.18],[r*.8,h*.72],[0,h]],x,y,z,{n:5,c,...o})
const star=(b,x,y,z,R,d,c,o={})=>b.slab(Array.from({length:16},(_,i)=>{const a=PI/2+i*PI/8,r=i%2?R*.24:i%4?R*.55:R;return[cos(a)*r,sin(a)*r]}),d,x,y,z,{c,...o})
const two=(b,p,q,r,o)=>{b.tri(p,q,r,o);b.tri(r,q,p,o)}
// Canopy cloth: the top takes c, the underside a pale lining.
const cloth=(b,p,q,r,c)=>{b.tri(p,q,r,{c});b.tri(r,q,p,{c:mix(c,'#fff4dc',.62),glow:false})}
function leaf(b,p,q,w,c,lift=.06,o={}){
 const dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz),sx=l>.01?-dz/l*w:w,sz=l>.01?dx/l*w:0
 const m=[p[0]+dx*.45,p[1]+(q[1]-p[1])*.45+lift,p[2]+dz*.45],L=[m[0]+sx,m[1],m[2]+sz],R=[m[0]-sx,m[1],m[2]-sz]
 two(b,p,L,q,{c,...o});two(b,p,q,R,{c,...o})
}

// Strata by height: deep plum foot, warm sandstone bands, gold seams, amethyst above. Repeats every 8 m.
const BANDS=[[1.3,OUT.deep],[1.0,OUT.plum],[.7,OUT.sand],[.14,OUT.seam],[1.3,OUT.plum],[1.3,OUT.ame],[.55,OUT.sand2],[1.0,OUT.sand],[1.2,OUT.ame]]
function strata(H){const out=[];let y=0,i=0;while(y<H-.05){const [h,c]=BANDS[i++%BANDS.length],y1=Math.min(H,y+h);out.push([y,y1,c]);y=y1}return out}
const shade=(c,v)=>v>0?mix(c,'#d9b8f0',v):mix(c,'#1a0f2e',-v)

// One faceted rock mass: a jagged prow-and-gully front between its sides, a flat back at z=back. Each column keeps its
// own lean and bulge up the whole height, so it reads as fractured stone; setbacks come in uneven terraces.
// Returns the front points of every band so things can be hung on real surfaces.
function mass(b,R,{x=0,back=1,w,d,H,taper=.35,n=6,y0=0,point=false,moss=.3,lean=0}){
 const bands=strata(H+y0).filter(s=>s[1]>y0).map(([a,c,col])=>[Math.max(a,y0),c,col])
 const slope=(R()-.5)*Math.min(1.6,w*.2)
 const cols=Array.from({length:n},(_,i)=>{const edge=i===0||i===n-1,u=edge?i/(n-1):clamp(i/(n-1)+(R()-.5)*.55/(n-1))
   return{u,out:edge?.1+R()*.2:i%2?.86+R()*.3:.45+R()*.28,dy:(R()-.5)*.55+slope*(u-.5),side:(R()-.5)*.1}})
 const phase=R(),hits=[]
 const yy=(y,dy)=>y<=y0+.01?y:Math.max(y0+.05,y+dy*Math.min(1,(y-y0)/1.5))
 const ring=(y,k,jit)=>{const t=(y-y0)/H,sw=w*(1-taper*Math.floor(t*3+phase)/3)*k,sd=d*(1-taper*t*.6)*k,cx=x+lean*t
   const pts=cols.map((c,i)=>[cx+(c.u-.5+c.side+jit[i][0]*.07)*sw,yy(y,c.dy),back-sd*clamp(c.out+jit[i][1]*.28,.07,1.15)])
   pts.push([cx+sw*.5,yy(y,cols[n-1].dy),back],[cx-sw*.5,yy(y,cols[0].dy),back]);return pts}
 let jit=cols.map(()=>[R()-.5,R()-.5])
 bands.forEach(([a,c,col],bi)=>{
  const next=cols.map(()=>[R()-.5,R()-.5]),over=R()<.22?1.08:R()<.18?.9:1,seam=col===OUT.seam
  const lo=ring(a,1.01*over,jit),hi=ring(c,.955*over,next);jit=next
  const m=lo.length
  for(let i=0;i<m;i++){const j=(i+1)%m;if(i===n)continue          // the back face is never seen
   const cc=seam&&R()<.3?OUT.plum:col,v=cc===OUT.seam?0:(R()-.5)*.3+(i%2?.09:-.1)
   if(R()<.5){b.tri(lo[i],lo[j],hi[j],{c:shade(cc,v)});b.tri(lo[i],hi[j],hi[i],{c:shade(cc,v+(seam?0:.09))})}
   else{b.tri(lo[i],lo[j],hi[i],{c:shade(cc,v)});b.tri(lo[j],hi[j],hi[i],{c:shade(cc,v-(seam?0:.09))})}}
  const top=bi===bands.length-1,green=R()<moss&&c>y0+1.2&&!(top&&point)
  if(top&&point){const tip=[x+lean+(R()-.5)*w*.35,c+Math.min(3.2,w*(.22+R()*.22)),back-d*.22]
   for(let i=0;i<m;i++)b.tri(hi[i],hi[(i+1)%m],tip,{c:shade(i%3?OUT.ame:OUT.lilac,(i%2?.1:-.14))})}
  else{const cap=green?(R()<.5?OUT.moss:mix(OUT.moss,OUT.moss2,.5)):shade(col,.16),mid=[x+lean*((c-y0)/H),c+(green?.14:.02),back-d*.25]
   for(let i=0;i<m;i++)b.tri(hi[i],hi[(i+1)%m],mid,{c:cap})}
  hits.push({y0:a,y1:c,lo,hi,green,col})
 })
 return hits
}
// A tuft of life on a ledge point: leaves, blooms and sometimes a hanging strand.
function sprig(b,R,p,s=1){
 const [x,y,z]=p,col=[OUT.moss,OUT.moss2,Td.leaf[1]]
 for(let i=0;i<5;i++){const a=PI+i*PI/4+R()*.4;leaf(b,[x,y,z],[x+cos(a)*.5*s,y+.15*s+R()*.4*s,z+sin(a)*.4*s],.13*s,col[i%3])}
 if(R()<.55){const h=(.5+R()*1.1)*s;rod(b,[x,y,z-.15*s],[x+.05,y-h,z-.22*s],.025*s,OUT.moss,3)
  for(let i=1;i<=3;i++)gem(b,.07*s,.11*s,x+.02*i+(i%2-.5)*.1*s,y-h*i/3,z-.2*s,{c:i===3?OUT.pink:col[i%3],glow:i===3})}
 if(R()<.5)gem(b,.11*s,.14*s,x+.2*s,y+.3*s,z,{c:R()<.5?OUT.pink:OUT.lilac})
}
// A small lit window set into the rock at point p (front surface).
function rockWindow(b,p,s=1){
 const [x,y,z]=p,arch=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h*.62],[w*.28,h*.9],[0,h],[-w*.28,h*.9],[-w/2,h*.62]]
 b.slab(arch(.82*s,1.08*s),.6,x,y-.08*s,z+.18,{c:OUT.sand2})
 b.slab(arch(.56*s,.82*s),.04,x,y+.04*s,z-.14,{c:OUT.glow,glow:true})
 b.box(.05*s,.78*s,.05,x,y+.43*s,z-.17,{c:OUT.bronze});b.box(.56*s,.05*s,.05,x,y+.38*s,z-.17,{c:OUT.bronze})
 b.box(.96*s,.11*s,.34,x,y-.12*s,z-.04,{c:OUT.cream})
}
const amethysts=(b,R,x,y,z,s,lit=false)=>{const c=R()<.5?OUT.lilac:OUT.pink;crystal(b,x,y,z,.22*s,1.1*s,c,{glow:lit});crystal(b,x-.25*s,y,z,.15*s,.7*s,OUT.ame,{rz:.5});crystal(b,x+.25*s,y,z,.14*s,.62*s,OUT.ame,{rz:-.55})}

function crag(b,name,H,W,D,variant){
 const R=rng(name),back=D/2,all=[],small=H<6
 // Several shafts of different height side by side, never one centred cone: [x, height, width, depth] as fractions.
 const plan=variant?[[-.19,1,.48,.72],[.2,.76,.46,.9],[.37,.4,.27,.72],[-.37,.5,.27,.95],[.02,.24,.34,1.06]]
   :[[.1,1,.52,.7],[-.24,.7,.44,.9],[.34,.55,.32,.85],[-.39,.3,.24,.8],[.14,.27,.32,1.08]]
 plan.slice(0,small?3:5).forEach(([px,ph,pw,pd])=>all.push(...mass(b,R,{x:px*W,back,w:W*pw,d:D*pd*.9,H:H*ph*(small?.86:.9),taper:ph>.9?.42:.28,n:small||ph<.6?5:6,point:ph>.5||R()<.35,moss:ph<.6?.45:.24,lean:(R()-.5)*W*.08})))
 const ledges=all.filter(h=>h.green),count=H<6?3:H<10?6:H<16?9:12
 for(let i=0;i<count&&ledges.length;i++){const h=ledges[(i*5+1)%ledges.length],p=h.hi[1+Math.floor(R()*(h.hi.length-4))];sprig(b,R,p,H<6?.7:1)}
 // Windows go on the foremost surface at their height.
 const want=H<6?0:H<10?2:H<16?4:6
 for(let i=0,done=0;done<want&&i<40;i++){const y=1.6+R()*(H*.6),x=(R()-.5)*W*.66;let best=null
  for(const h of all)if(y>=h.y0&&y<h.y1)for(let k=1;k<h.lo.length-3;k++){const p=h.lo[k];if(Math.abs(p[0]-x)<W*.14&&(!best||p[2]<best[2]))best=p}
  if(best){rockWindow(b,[best[0],y,best[2]-.02],variant?.9:1.1);done++}}
 for(let i=0;i<(H<6?1:H<10?3:5);i++){const h=all[Math.floor(R()*all.length)],p=h.hi[1+Math.floor(R()*(h.hi.length-4))];amethysts(b,R,p[0],p[1],p[2]+.25,H<6?.7:1.2+R()*.9,i%2===0)}
}
const SIZES=[['s',4,4.6,2.2],['m',8,7,3.2],['l',14,10.5,4.4],['xl',22,15,6]]
for(const [k,H,W,D] of SIZES)['a','b'].forEach((v,i)=>define(`crag_${k}_${v}`,b=>crag(b,k+v,H,W,D,i)))

define('ledge',b=>{const R=rng('ledge')
 const N=7,cols=Array.from({length:N},(_,i)=>{const x=-2+i*4/(N-1),end=i===0||i===N-1,d=end?.25:.75+R()*.6+(i%2)*.25
   return{top:[x,.9+(R()-.5)*.14,.5-d],low:[x+(R()-.5)*.3,.45+(R()-.5)*.2,.5-d*.72],foot:[x*.92,end?.55:.02+R()*.3,.42],back:[x,.95,.5],moss:[x,1.06,.5-d*.45]}})
 for(let i=0;i<N-1;i++){const p=cols[i],q=cols[i+1],c=[OUT.plum,OUT.ame,OUT.sand][i%3],v=(i%2)*.16-.08
  b.tri(p.low,q.low,q.top,{c:shade(c,v)});b.tri(p.low,q.top,p.top,{c:shade(c,v+.1)})
  b.tri(p.foot,q.foot,q.low,{c:shade(c,v-.2)});b.tri(p.foot,q.low,p.low,{c:shade(c,v-.12)})
  b.tri(p.top,q.top,q.moss,{c:OUT.moss2});b.tri(p.top,q.moss,p.moss,{c:OUT.moss})
  b.tri(p.moss,q.moss,q.back,{c:OUT.moss});b.tri(p.moss,q.back,p.back,{c:mix(OUT.moss,OUT.moss2,.4)})
  rod(b,p.top,q.top,.045,OUT.seam,3)}
 for(const [p,s] of [[cols[0],-1],[cols[N-1],1]]){const o={c:shade(OUT.plum,-.1)},fan=[p.foot,p.low,p.top,p.moss,p.back]
  for(let i=1;i<4;i++)s<0?b.tri(fan[0],fan[i],fan[i+1],o):b.tri(fan[0],fan[i+1],fan[i],o)}
 for(let i=0;i<9;i++)sprig(b,R,[-1.7+i*.43,.78+R()*.3,-.35-R()*.35],.75)
 amethysts(b,R,-.9,.9,.15,.55,true);amethysts(b,R,1.2,.9,.2,.42)
},{ground:false})

define('arch_rock',b=>{const R=rng('arch')
 const hits=[...mass(b,R,{x:-4.75,back:1.4,w:2.9,d:2.7,H:6.2,taper:.2,n:6,moss:.3}),...mass(b,R,{x:4.85,back:1.4,w:3.1,d:2.7,H:7,taper:.3,n:6,moss:.3})]
 // Voussoir blocks ride an ellipse 6 m wide and 5 m high inside.
 const N=11,pt=(a,rx,ry,z)=>[cos(a)*rx,2+sin(a)*ry,z]
 for(let i=0;i<N;i++){const a=PI-PI*i/N,c=PI-PI*(i+1)/N,m=(a+c)/2,o1=4.3+R()*.9,o2=4.9+R()*1.1,zf=-1.05-R()*.45,col=i%2?OUT.sand2:OUT.cream
  const f=[pt(a,3,3,zf),pt(c,3,3,zf),pt(c,o1,o2,zf+.25),pt(a,o1,o2,zf+.25)],k=f.map(p=>[p[0],p[1],1.4]),mid=pt(m,(3+o1)/2,(3+o2)/2,zf-.28)
  for(let j=0;j<4;j++)b.tri(f[j],f[(j+1)%4],mid,{c:shade(col,[.12,-.05,-.18,.02][j])})
  b.tri(f[0],k[1],f[1],{c:shade(col,-.3)});b.tri(f[0],k[0],k[1],{c:shade(col,-.3)})
  b.tri(f[2],k[3],f[3],{c:OUT.moss});b.tri(f[2],k[2],k[3],{c:OUT.moss})
  rod(b,pt(a,3.06,3.06,zf-.08),pt(c,3.06,3.06,zf-.08),.13,OUT.seam,5);rod(b,pt(a,3.04,3.04,zf-.16),pt(c,3.04,3.04,zf-.16),.05,OUT.glow,3,{glow:true})
  if(i%2)sprig(b,R,pt(m,o1,o2,zf+.35),.9)}
 mass(b,R,{x:-.8,back:1.4,w:5,d:1.9,H:2.6,y0:6.1,taper:.6,n:6,point:true,moss:.5})
 mass(b,R,{x:2.2,back:1.4,w:3.4,d:1.6,H:1.8,y0:6,taper:.55,n:5,point:true,moss:.5})
 for(const x of [-1.6,0,1.5]){const y=2+3*Math.sqrt(1-(x/3)**2);rod(b,[x,y+.1,-1],[x,y-.55-Math.abs(x)*.1,-1],.02,OUT.moss,3);gem(b,.14,.24,x,y-.7-Math.abs(x)*.1,-1,{c:OUT.glow,glow:true})}
 amethysts(b,R,-4.9,0,-1.6,1.2,true);amethysts(b,R,5,0,-1.55,1,false)
})

function boulder(b,name,r,sx,sy,sz){
 const R=rng(name),t=(1+Math.sqrt(5))/2,V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]]
 const F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]
 const seen=new Map(),norm=p=>{const k=p.map(v=>v.toFixed(3)).join();if(!seen.has(k)){const l=Math.hypot(...p),j=.78+R()*.42,q=p.map(v=>v/l*r*j);seen.set(k,[q[0]*sx,Math.max(0,q[1]*sy+r*sy*.62),q[2]*sz])}return seen.get(k)}
 const mid=(a,c)=>a.map((v,i)=>(v+c[i])/2)
 for(const f of F){const [a,c,d]=f.map(i=>V[i]),ac=mid(a,c),cd=mid(c,d),da=mid(d,a)
  for(const tri of [[a,ac,da],[c,cd,ac],[d,da,cd],[ac,cd,da]]){
   // Model z is north, so the winding is flipped to keep faces outward.
   const [p,q,s]=tri.map(norm),y=(p[1]+q[1]+s[1])/3/(r*sy*1.6),top=y>.78
   b.tri(p,s,q,{c:top&&R()<.7?mix(OUT.moss,OUT.moss2,R()*.5):shade(y<.22?OUT.deep:y<.42?OUT.plum:y<.52?OUT.sand:OUT.ame,(R()-.5)*.3)})}}
}
define('boulder_a',b=>{boulder(b,'ba',.95,1.25,.9,1);crystal(b,.9,0,-.7,.16,.75,OUT.lilac,{rz:-.3});crystal(b,1.1,0,-.55,.1,.45,OUT.pink,{rz:-.6,glow:true})})
define('boulder_b',b=>{boulder(b,'bb',.62,1,1.15,.95);boulder(b,'bb2',.3,1.2,.8,1);for(let i=0;i<5;i++)leaf(b,[-.5,0,-.4],[-.5+cos(i*1.5)*.45,.4,-.4+sin(i*1.5)*.45],.09,OUT.moss2)})
define('boulder_c',b=>{b.at(-.35,0,0,0,()=>boulder(b,'bc',.55,1.2,.7,1));b.at(.5,0,-.2,0,()=>boulder(b,'bc2',.34,1,1.3,1));b.at(.1,0,.4,0,()=>boulder(b,'bc3',.25,1.3,.8,1))})

define('basalt',b=>{const R=rng('basalt')
 const spots=[[0,0,2.9],[.52,.3,2.3],[-.52,.3,2.5],[.0,.6,1.9],[.52,-.3,1.5],[-.52,-.3,1.8],[0,-.6,1.05],[1.04,0,1],[-1.04,0,1.25]]
 spots.forEach(([x,z,h],i)=>{const c=i%3?OUT.plum:OUT.ame
  b.cyl(.31,h-.25,x,(h-.25)/2,z,{n:6,c:[OUT.deep,c],open:true});b.cyl(.325,.08,x,h-.21,z,{n:6,c:i%2?OUT.sand:OUT.seam,open:true});b.cyl(.31,.17,x,h-.085,z,{n:6,c:shade(c,.14)})
  b.cyl(.2,.03,x,h+.012,z,{n:6,c:shade(c,.3)});if(i%3===1)for(let k=0;k<3;k++)leaf(b,[x,h,z],[x+cos(k*2)*.42,h+.2,z+sin(k*2)*.42],.09,OUT.moss2)})
 crystal(b,.9,0,-.65,.14,.8,OUT.cyan,{glow:true,rz:-.25});crystal(b,-.85,0,-.7,.11,.55,OUT.lilac,{rz:.35})
})

define('falls',b=>{const R=rng('falls')
 mass(b,R,{x:-2.15,back:1,w:1.5,d:2,H:6.6,taper:.35,n:5,point:true,moss:.5})
 mass(b,R,{x:2.2,back:1,w:1.6,d:2,H:5.8,taper:.35,n:5,point:true,moss:.5})
 mass(b,R,{x:0,back:1,w:3.3,d:.75,H:5.7,taper:.04,n:6,moss:0})
 b.box(3.1,.3,1.2,0,5.78,-.05,{c:OUT.sand,bevel:.1});b.box(2.7,.1,1.1,0,5.97,-.05,{c:OUT.water,glow:true})
 const n=8,ys=[5.98,5.75,4.6,3.2,1.8,.55],zs=[-.6,-.82,-.92,-.98,-1.08,-1.22]
 for(let i=0;i<n;i++){const x0=-1.3+i*2.6/n,x1=x0+2.6/n,j=sin(i*2.7)*.09,jj=sin((i+1)*2.7)*.09
  for(let k=0;k<ys.length-1;k++){const p=[x0,ys[k],zs[k]+j],q=[x1,ys[k],zs[k]+jj],r=[x1,ys[k+1],zs[k+1]+jj],s=[x0,ys[k+1],zs[k+1]+j],c=[OUT.foam,OUT.water,OUT.water,'#7fdcf0',OUT.foam][k]
   b.tri(s,r,q,{c,glass:true});b.tri(s,q,p,{c,glass:true})
   const back=v=>[v[0],v[1],v[2]+.07],body=['#9fe4f5','#3f9ccc','#3486bd','#48a8d2','#9fe4f5'][k]
   b.tri(back(s),back(r),back(q),{c:i%2?body:mix(body,'#ffffff',.14),glow:true});b.tri(back(s),back(q),back(p),{c:i%3?body:mix(body,'#12305a',.2),glow:true})}}
 // Bright threads sell the movement by day and carry the fall at night.
 for(let i=0;i<11;i++){const x=-1.2+i*.24,a=1+R()*2.2,top=ys[0]-R()*1.6;rod(b,[x,top,-1.02-R()*.1],[x+.02,top-a,-1.14-R()*.08],.026,i%3?OUT.water:OUT.foam,3,{glow:true})}
 for(let i=0;i<12;i++)gem(b,.14+R()*.18,.12+R()*.2,-1.35+i*.245,.22+R()*.25,-1.25-R()*.35,{c:i%3?OUT.foam:OUT.water,glow:i%2===0})
 b.box(3,.22,1.1,0,.11,-1.2,{c:OUT.water,glass:true})
 for(const [x,z,r] of [[-1.75,-1.35,.42],[1.75,-1.4,.5],[-1.15,-1.85,.25],[.9,-1.9,.3],[0,-2,.2]])b.ball(r,x,r*.4,z,{c:OUT.plum,detail:0,s:[1.2,.8,1]})
 for(const [x,y] of [[-1.55,5.9],[1.55,5.9],[-1.7,3.4],[1.7,2.6]])sprig(b,R,[x,y,-.7],1)
})

define('vine',b=>{const R=rng('vine')
 b.box(.9,.1,.2,0,-.03,0,{c:OUT.moss})
 ;[[-.34,2.2],[-.12,3],[.14,1.6],[.36,2.5]].forEach(([x,l],s)=>{
  curl(b,[[x,0,0],[x+.09,-l*.35,-.04],[x-.06,-l*.7,0],[x+.02,-l,-.02]],.018,OUT.moss,7,3)
  for(let i=1;i<l*3.6;i++){const y=-i*.27,px=x+sin(i*1.3+s)*.06,d=i%2?1:-1;leaf(b,[px,y,0],[px+d*.24,y-.17,-.08+R()*.14],.08,[OUT.moss,OUT.moss2,Td.leaf[1]][(i+s)%3],.03)}
  gem(b,.07,.13,x+.02,-l-.09,-.02,{c:s%2?OUT.pink:OUT.glow,glow:true})})
},{ground:false})

// ---------- planting ----------
const trunk=(b,pts,r0,r1,c,seg=12,n=6)=>b.bar(pts,t=>r0+(r1-r0)*t,{c,seg,n})
const roots=(b,c,r,n=5)=>{for(let i=0;i<n;i++){const a=i*tau/n+.4;b.bar([[0,.55,0],[cos(a)*r*.55,.12,sin(a)*r*.55],[cos(a)*r,0,sin(a)*r]],t=>.17-.13*t,{c,seg:4,n:4})}}
const crown=(b,x,y,z,rx,ry,c,c2,n=8)=>{b.lathe([[0,-ry*.28],[rx*.72,-ry*.2],[rx,ry*.05]],x,y,z,{n,c:c2});b.lathe([[rx,ry*.05],[rx*.8,ry*.45],[rx*.45,ry*.8],[0,ry]],x,y,z,{n,c})}
// a: parasol glow-caps.
define('otree_a',b=>{const t='#b98a62',cap='#c8e86a',under='#ffd27a'
 roots(b,t,.9)
 for(const [x,z,h,r] of [[.1,0,6.6,2],[-1.3,.3,4.6,1.15],[1.35,-.2,5.2,1.05]]){trunk(b,[[0,.3,0],[x*.25,h*.4,z*.25],[x*.85,h*.75,z*.8],[x,h,z]],.24,.09,t,9)
  b.lathe([[r,0],[r*.82,h*.07],[r*.45,h*.11],[0,h*.12]],x,h,z,{n:10,c:cap});b.lathe([[0,.05],[r*.55,-.06],[r,0]],x,h,z,{n:10,c:under,glow:true})
  hring(b,r*.99,.05,x,h,z,{c:OUT.gold,n:10})
  for(let i=0;i<7;i++){const a=i*tau/7,px=x+cos(a)*r*.92,pz=z+sin(a)*r*.92,l=.3+(i%3)*.28;rod(b,[px,h,pz],[px,h-l,pz],.018,cap,3);gem(b,.07,.12,px,h-l-.08,pz,{c:OUT.foam,glow:i%2===0})}}
})
// b: branching pink coral.
define('otree_b',b=>{const R=rng('coral'),t='#8a4a78',pink=OUT.pink,lite='#ffc4dc'
 roots(b,t,.95)
 trunk(b,[[0,.3,0],[.12,1.4,0],[-.08,2.6,0]],.36,.24,t,5,7)
 const grow=(p,dx,dy,dz,r,depth)=>{const q=[p[0]+dx,p[1]+dy,p[2]+dz];trunk(b,[p,[p[0]+dx*.65,p[1]+dy*.35,p[2]+dz*.65],q],r,r*.62,depth>1?t:depth?'#c0609a':pink,3,5)
  if(!depth){gem(b,.2+R()*.14,.24,q[0],q[1],q[2],{c:R()<.5?pink:lite,glow:R()<.3});return}
  for(const s of [-1,1])grow(q,dx*.55+s*(.3+R()*.45)*(depth*.55),.55+R()*.6*depth,dz*.55+(R()-.5)*1.1*depth*.6,r*.62,depth-1)}
 grow([-.08,2.5,0],-1.1,1.2,.2,.22,2);grow([-.08,2.5,0],1.15,1.4,-.2,.22,2);grow([-.08,2.5,0],.1,1.9,.3,.2,2)
})
// c: flat tiered cloud tree.
define('otree_c',b=>{const t='#6d4a62',lit=Td.leaf[1],dk=Td.leaf[0],cy='#7fe0d8'
 roots(b,t,1.1,6)
 trunk(b,[[0,.2,0],[.55,2,.1],[-.1,4,0],[.2,6,-.1],[0,7.3,0]],.42,.12,t,14,7)
 for(const [x,y,z,r,h] of [[-1.9,4.5,.2,1.5,.85],[1.95,5.5,-.2,1.7,.95],[-.9,6.7,-.3,1.5,.9],[.25,7.55,.1,1.9,1.25]]){
  curl(b,[[0,y-1.3,0],[x*.5,y-.5,z*.5],[x,y,z]],.09,t,5,5)
  crown(b,x,y,z,r,h,lit,dk,10);for(let i=0;i<4;i++){const a=i*tau/4+x;crown(b,x+cos(a)*r*.72,y-.05,z+sin(a)*r*.72,r*.42,h*.55,i%2?cy:lit,dk,6)}
  for(let i=0;i<4;i++){const a=i*tau/4+y,px=x+cos(a)*r*.8,pz=z+sin(a)*r*.8;rod(b,[px,y-.1,pz],[px,y-.65,pz],.012,dk,3);gem(b,.08,.13,px,y-.74,pz,{c:OUT.cyan,glow:true})}}
})
// d: fan palm of long glassy blades.
define('otree_d',b=>{const t=['#7a5340','#b98a62'],A='#e58ad8',B='#9fe8e0'
 roots(b,'#7a5340',.8)
 trunk(b,[[0,.2,0],[-.35,2.4,0],[.05,4.8,0],[.55,6.7,0]],.34,.16,'#8c6350',14,7)
 for(let i=1;i<9;i++){const u=i/9,x=-.35*sin(u*PI*1.2)+.55*u*u;hring(b,.34-.18*u+.03,.045,x,.2+6.5*u,0,{c:i%2?OUT.gold:t[1],n:8})}
 const top=[.55,6.75,0]
 for(let i=0;i<11;i++){const a=i*tau/11,up=i%2,r=up?2:2.7,mx=top[0]+cos(a)*r*.55,mz=sin(a)*r*.55,my=top[1]+(up?1.7:.9),end=[top[0]+cos(a)*r,top[1]+(up?1.6:-.7),sin(a)*r],c=i%3===0?B:i%3===1?A:mix(A,'#ffffff',.3)
  rod(b,top,[mx,my,mz],.04,c,3);leaf(b,top,[mx,my+.05,mz],.2,c,.1);leaf(b,[mx,my,mz],end,.3,c,.22)}
 for(let i=0;i<5;i++){const a=i*tau/5;rod(b,top,[.55+cos(a)*.4,6.2,sin(a)*.4],.02,t[0],3);b.ball(.2,.55+cos(a)*.4,6.05,sin(a)*.4,{c:OUT.glow,glow:true,detail:0})}
 crystal(b,top[0],top[1],0,.22,1.7,A)
})
// e: weeping pod tree from the orchard.
define('otree_e',b=>{const R=rng('pods'),t=O.seat[1],g=O.leaf[0],g2=O.leaf[1],p=O.leaf[2]
 roots(b,t,1,6)
 trunk(b,[[0,.2,0],[.2,1.2,.05],[-.15,2.3,0],[0,3.2,0]],.5,.24,t,9,7)
 for(const [x,y,z] of [[-1.3,3.9,0],[1.35,4.1,.1],[0,4.6,0],[.1,3.9,-.9],[-.2,4,1]]){curl(b,[[0,2.8,0],[x*.55,y,z*.55],[x,y-.2,z]],.11,t,5,5)
  crown(b,x,y,z,1.15,.95,g2,g,9)
  for(let i=0;i<9;i++){const a=i*tau/9+x,px=x+cos(a)*1.05,pz=z+sin(a)*1.05,l=.8+R()*1.1;leaf(b,[x+cos(a)*.75,y+.25,z+sin(a)*.75],[px+cos(a)*.15,y-l,pz+sin(a)*.15],.24,i%2?g:g2,.3)}}
 for(let i=0;i<9;i++){const a=i*tau/9+.3,r=.75+(i%3)*.4,x=cos(a)*r,z=sin(a)*r,y=2.7+(i%2)*.35;rod(b,[x,3.8,z],[x,y,z],.015,t,3);b.lathe([[0,-.42],[.17,-.26],[.13,-.08],[0,0]],x,y,z,{n:6,c:p,glow:i%3===0})}
})

define('shrub_a',b=>{const c=[O.leaf[0],O.leaf[1],Td.leaf[1]]
 for(const [x,y,z,r,i] of [[0,.45,0,.55,1],[-.5,.3,.1,.38,0],[.5,.32,-.05,.4,2],[.05,.28,-.42,.34,0]])b.ball(r,x,y,z,{c:[mix(c[i],OUT.dark,.35),c[i]],s:[1,.85,1]})
 for(let i=0;i<11;i++){const a=i*2.4,r=.25+(i%3)*.17;gem(b,.075,.09,cos(a)*r,.86-r*.55+(i%2)*.06,sin(a)*r-.08,{c:i%3?OUT.pink:OUT.white,glow:i%4===0})}})
define('shrub_b',b=>{for(let i=0;i<15;i++){const a=i*tau/15,in_=i%3===0,r=in_?.35:.75;leaf(b,[0,.05,0],[cos(a)*r,in_?1.25:.55+(i%2)*.25,sin(a)*r],.14,i%2?Td.leaf[1]:in_?OUT.lilac:Td.leaf[0],.18)}
 crystal(b,0,0,0,.13,1.05,OUT.pink,{glow:true})})
define('shrub_c',b=>{const c=OUT.coral
 for(const [x,z,h,l] of [[0,0,1.15,0],[-.35,.1,.85,-.25],[.36,-.08,.9,.28],[-.1,-.3,.6,-.1],[.18,.3,.7,.1]]){curl(b,[[x*.4,0,z*.4],[x,h*.5,z],[x+l,h,z]],.055,c,5,4);for(const s of [-1,1])curl(b,[[x,h*.5,z],[x+s*.2,h*.66,z],[x+s*.25+l,h*.88,z]],.035,c,3,3);for(const [dx,dy] of [[l,h],[l+.25,h*.88],[l-.25,h*.88]])gem(b,.075,.085,x+dx,dy+.04,z,{c:'#ffc4a0'})}
 for(let i=0;i<7;i++){const a=i*tau/7;leaf(b,[0,0,0],[cos(a)*.55,.18,sin(a)*.55],.12,OUT.moss)}})
define('hedge',b=>{b.box(2,.12,.6,0,.06,0,{c:OUT.stone});b.box(2,.62,.52,0,.42,0,{c:[mix(O.leaf[0],OUT.dark,.3),O.leaf[0]]})
 for(let i=0;i<5;i++)b.lathe([[.2,0],[.19,.11],[.11,.19],[0,.21]],-.8+i*.4,.73,0,{n:8,c:O.leaf[1],s:[1,1,1.3]})
 for(let i=0;i<9;i++){const x=-.86+i*.215;leaf(b,[x,.3+(i%3)*.13,-.26],[x+.14,.45+(i%3)*.13,-.33],.07,O.leaf[1],.02);if(i%2)gem(b,.05,.06,x,.62-(i%3)*.1,-.29,{c:OUT.pink})}})
define('bed',b=>{const R=rng('bed')
 for(const z of [-.47,.47])for(let i=0;i<5;i++)b.box(.39,.16+(i%2)*.04,.12,-.8+i*.4,.09,z,{c:i%2?OUT.stone:OUT.stone2,bevel:.035})
 for(const x of [-.95,.95])b.box(.12,.18,.82,x,.09,0,{c:OUT.stone2,bevel:.035})
 b.box(1.8,.08,.84,0,.06,0,{c:'#3a2438'})
 for(let i=0;i<22;i++){const x=-.8+(i%8)*.23+(R()-.5)*.08,z=-.27+Math.floor(i/8)*.27,h=.22+R()*.22,c=[OUT.pink,OUT.glow,OUT.lilac,OUT.white][(i*3)%4]
  leaf(b,[x,.08,z],[x+(R()-.5)*.3,.26,z+(R()-.5)*.3],.07,i%2?OUT.moss:OUT.moss2);rod(b,[x,.08,z],[x,h,z],.009,OUT.moss,3);gem(b,.06,.04,x,h+.02,z,{c})}})
define('tuft',b=>{for(let i=0;i<11;i++){const a=i*2.4,r=.1+(i%4)*.08,h=.25+(i%3)*.14;leaf(b,[cos(a)*.05,0,sin(a)*.05],[cos(a)*r*1.5,h,sin(a)*r*1.5],.035,i%3?OUT.moss2:Td.leaf[1],.09)}})
define('reed',b=>{const R=rng('reed')
 for(let i=0;i<9;i++){const x=(R()-.5)*.7,z=(R()-.5)*.5,h=.9+R()*.8,l=(R()-.5)*.3;curl(b,[[x,0,z],[x+l*.3,h*.6,z],[x+l,h,z]],.014,OUT.moss,4,3)
  if(i%2)b.lathe([[0,0],[.045,.05],[.04,.22],[0,.27]],x+l,h-.02,z,{n:5,c:i%4===1?OUT.sand2:OUT.pink});else leaf(b,[x,0,z],[x-l*1.5,h*.8,z-.1],.04,OUT.moss2,.12)}})
define('lilypad',b=>{for(const [x,z,r,a] of [[0,0,.5,0],[.72,.3,.3,2],[-.55,-.45,.24,4]]){const p=i=>{const t=a+.35+i*(tau-.7)/9;return[x+cos(t)*r,.03,z+sin(t)*r]};for(let i=0;i<9;i++)two(b,[x,.045,z],p(i),p(i+1),{c:i%2?O.leaf[0]:mix(O.leaf[0],O.leaf[1],.4)})}
 for(let i=0;i<7;i++){const a=i*tau/7;leaf(b,[.05,.06,0],[.05+cos(a)*.24,.19,sin(a)*.24],.08,OUT.pink,.03)}gem(b,.07,.09,.05,.15,0,{c:OUT.glow,glow:true})},{ground:false})

// ---------- grounds furniture ----------
const G=OUT.gold,B=OUT.bronze
const lantern=(b,x,y,z,s=1,c=OUT.glow)=>{ // hangs below (x,y,z)
 b.lathe([[.19*s,-.16*s],[.11*s,-.07*s],[0,-.01*s]],x,y,z,{n:8,c:G});b.lathe([[0,-.55*s],[.1*s,-.42*s],[.16*s,-.25*s],[.13*s,-.16*s]],x,y,z,{n:8,c,glow:true});gem(b,.045*s,.08*s,x,y-.6*s,z,{c:G})
 for(let i=0;i<4;i++){const a=PI/4+i*PI/2;curl(b,[[x+cos(a)*.14*s,y-.16*s,z+sin(a)*.14*s],[x+cos(a)*.175*s,y-.3*s,z+sin(a)*.175*s],[x+cos(a)*.06*s,y-.52*s,z+sin(a)*.06*s]],.012*s,B,3,3)}}
define('lamp_out',b=>{b.lathe([[.3,0],[.3,.12],[.2,.18],[.17,.5],[.09,.62]],0,0,0,{n:8,c:[OUT.dark,OUT.plum]});hring(b,.29,.03,0,.13,0,{c:G,n:8});hring(b,.17,.03,0,.5,0,{c:G,n:8})
 b.cyl(.085,3.9,0,2.5,0,{r2:.06,n:8,c:OUT.teal});for(const y of [1.2,3.3,4.45])hring(b,.09,.026,0,y,0,{c:G,n:8})
 for(const s of [-1,1]){curl(b,[[0,3.9,0],[s*.28,4.45,0],[s*.62,4.55,0],[s*.72,4.34,0]],.035,G,10,5);curl(b,[[0,3.45,0],[s*.24,3.75,0],[s*.45,3.85,0],[s*.38,3.66,0]],.022,B,8,4);lantern(b,s*.72,4.34,0,1)}
 rod(b,[0,4.4,0],[0,4.72,0],.04,G,6);gem(b,.13,.26,0,4.92,0,{c:OUT.pink,glow:true});for(let i=0;i<4;i++){const a=i*PI/2;leaf(b,[0,4.68,0],[cos(a)*.3,4.98,sin(a)*.3],.07,G,0)}})
define('bollard_out',b=>{b.lathe([[.17,0],[.17,.08],[.12,.12],[.11,.72],[.15,.76],[.15,.82],[.09,.84]],0,0,0,{n:8,c:[OUT.dark,OUT.plum]});for(const y of [.1,.62,.8])hring(b,y>.7?.148:.118,.018,0,y,0,{c:G,n:8})
 crystal(b,0,.83,0,.11,.3,OUT.cyan,{glow:true});for(let i=0;i<4;i++){const a=i*PI/2+PI/4;curl(b,[[cos(a)*.13,.83,sin(a)*.13],[cos(a)*.13,1.02,sin(a)*.13],[cos(a)*.02,1.15,sin(a)*.02]],.011,G,3,3)}})
define('bench_out',b=>{for(const x of [-1.02,0,1.02]){b.box(.09,.4,.08,x,.2,-.19,{c:B});rod(b,[x,0,.2],[x,.42,.18],.045,B,5);rod(b,[x,.4,.18],[x,.88,.3],.04,B,5);b.box(.08,.06,.5,x,.39,-.01,{c:B});b.box(.14,.05,.6,x,.025,0,{c:OUT.stone})}
 for(let i=0;i<4;i++)b.box(2.2,.045,.105,0,.437,-.235+i*.125,{c:i%2?OUT.wood2:OUT.wood,bevel:.012})
 for(const [y,z] of [[.6,.245],[.73,.275]])b.box(2.2,.1,.04,0,y,z,{c:OUT.wood,bevel:.012,rx:-.22})
 curl(b,[[-1.08,.84,.3],[-.55,.95,.31],[0,.88,.3],[.55,.95,.31],[1.08,.84,.3]],.028,G,16,5);star(b,0,.95,.3,.09,.03,G)
 for(const x of [-1.11,1.11])curl(b,[[x,.4,-.26],[x,.6,-.29],[x,.67,-.2],[x,.66,.18],[x,.62,.26]],.032,G,9,5)})
function openings(b,y,zf){
 disc(b,.105,.03,-.48,y,zf-.012,{c:HOLE,n:10});b.ring(.118,.026,-.48,y,zf-.024,{c:G,n:10,m:3})
 b.box(.36,.15,.04,0,y,zf-.005,{c:G});b.box(.29,.065,.02,0,y,zf-.025,{c:HOLE})
 b.box(.27,.27,.04,.48,y,zf-.005,{c:G});b.box(.2,.2,.02,.48,y,zf-.022,{c:HOLE});b.box(.185,.135,.018,.48,y+.005,zf-.055,{c:OUT.teal,rx:-.3})
 ;[-.48,0,.48].forEach((x,i)=>b.box(.24,.05,.025,x,y-.23,zf-.008,{c:MARK[i]}))}
define('bin_out',b=>{b.box(1.5,.1,.55,0,.05,0,{c:OUT.stone});b.box(1.42,.9,.46,0,.55,0,{c:[OUT.dark,OUT.plum],bevel:.03});openings(b,.76,-.235)
 for(const x of [-.72,-.24,.24,.72]){b.box(.05,.9,.05,x,.55,-.23,{c:B})}
 b.box(1.52,.07,.56,0,1.035,0,{c:G,bevel:.02});vaultX(b,1.44,.5,1.07,.18,OUT.teal);for(const x of [-.72,0,.72])vaultX(b,.07,.54,1.065,.2,G,x);gem(b,.06,.1,0,1.34,0,{c:OUT.pink})})
function vaultX(b,w,d,y,rise,c,x=0,n=6){b.slab(Array.from({length:n+1},(_,i)=>[cos(PI*i/n)*d/2,sin(PI*i/n)*rise]),w,x,y,0,{c,ry:PI/2})}
define('bin1_out',b=>{b.lathe([[.22,0],[.24,.05],[.2,.12],[.27,.82],[.29,.86],[.29,.9],[0,.9]],0,0,0,{n:8,c:[OUT.dark,OUT.plum]});for(const [r,y] of [[.215,.12],[.29,.88]])hring(b,r,.024,0,y,0,{c:G,n:8})
 for(let i=0;i<8;i+=2){const a=i*PI/4+PI/8;leaf(b,[cos(a)*.21,.14,sin(a)*.21],[cos(a)*.29,.68,sin(a)*.29],.07,OUT.teal,0)}
 b.lathe([[.28,.9],[.22,1.04],[.08,1.12],[0,1.13]],0,0,0,{n:8,c:OUT.teal});gem(b,.05,.09,0,1.18,0,{c:OUT.pink})
 disc(b,.095,.03,0,.7,-.262,{c:HOLE,n:10});b.ring(.108,.024,0,.7,-.275,{c:G,n:10,m:3})})
define('planter_out',b=>{b.lathe([[.45,0],[.48,.1],[.34,.18],[.3,.26],[.62,.55],[.72,.72],[.66,.76],[.58,.7],[0,.68]],0,0,0,{n:10,c:[OUT.plum,OUT.stone2]});hring(b,.71,.032,0,.73,0,{c:G,n:10});hring(b,.33,.028,0,.2,0,{c:G,n:8})
 for(let i=0;i<10;i++){const a=i*tau/10;leaf(b,[cos(a)*.2,.68,sin(a)*.2],[cos(a)*.95,.62+(i%2)*.4,sin(a)*.95],.14,i%2?O.leaf[1]:O.leaf[0],.22)}
 for(let i=0;i<8;i++){const a=i*2.4,r=.14+(i%3)*.14,h=1.05+(i%4)*.13;rod(b,[cos(a)*r*.5,.68,sin(a)*r*.5],[cos(a)*r,h,sin(a)*r],.015,OUT.moss,3);gem(b,.085,.1,cos(a)*r,h+.05,sin(a)*r,{c:i%3?OUT.pink:OUT.glow,glow:i%3===0})}
 crystal(b,0,.66,0,.1,.85,OUT.lilac)})
define('flag_out',b=>{b.lathe([[.3,0],[.3,.15],[.16,.22],[.08,.5]],0,0,0,{n:8,c:OUT.stone});b.cyl(.065,6.6,0,3.55,0,{r2:.035,n:7,c:G});for(const y of [.55,4.6,6.75])hring(b,.075,.028,0,y,0,{c:B,n:8})
 star(b,0,7.05,0,.22,.05,G)
 const N=8,pt=i=>{const t=i/N,x=.05+t*2.6,z=sin(t*7)*.22*t,droop=-t*t*.55;return[[x,6.75+droop,z],[x,5.75+droop+t*.75,z]]}
 for(let i=0;i<N;i++){const [a,c]=pt(i),[d,e]=pt(i+1),mA=a.map((v,k)=>(v+c[k])/2),mB=d.map((v,k)=>(v+e[k])/2),col=i%2?OUT.teal:OUT.pink
  two(b,a,mA,mB,{c:col});two(b,a,mB,d,{c:col});two(b,mA,c,e,{c:i%2?OUT.white:OUT.teal2});two(b,mA,e,mB,{c:i%2?OUT.white:OUT.teal2})}})
define('picnic_out',b=>{b.cyl(.28,.07,0,.035,0,{n:8,c:OUT.stone});b.cyl(.07,.7,0,.4,0,{n:8,c:B});b.cyl(.72,.07,0,.76,0,{n:10,c:OUT.wood});hring(b,.72,.03,0,.76,0,{c:G,n:10})
 for(let i=0;i<3;i++){const a=i*tau/3+.5,x=cos(a)*1.12,z=sin(a)*1.12;b.cyl(.17,.05,x,.025,z,{n:8,c:OUT.stone});b.cyl(.045,.4,x,.23,z,{n:6,c:B});b.cyl(.26,.08,x,.45,z,{n:8,c:i===1?OUT.pink:OUT.teal});rod(b,[0,.2,0],[x,.2,z],.03,B,4)}
 rod(b,[0,.76,0],[0,2.45,0],.035,G,6)
 for(let i=0;i<10;i++){const a=i*tau/10,c=(i+1)*tau/10,p=[cos(a)*1.35,2.15,sin(a)*1.35],q=[cos(c)*1.35,2.15,sin(c)*1.35],col=i%2?OUT.white:OUT.coral;cloth(b,p,q,[0,2.62,0],col);two(b,p,q,[cos((a+c)/2)*1.38,1.97,sin((a+c)/2)*1.38],{c:col})}
 gem(b,.07,.13,0,2.74,0,{c:G})})
// Rack with two scooters and two hover-bikes, noses to the north rail.
define('rack_out',b=>{b.box(3.8,.06,.5,0,.03,.75,{c:OUT.stone});for(const x of [-1.8,-.6,.6,1.8])rod(b,[x,0,.75],[x,.72,.75],.035,B,5);rod(b,[-1.85,.72,.75],[1.85,.72,.75],.045,G,6)
 ;[-1.2,0].forEach((x,i)=>{const c=i?OUT.coral:OUT.teal
  for(const z of [-.42,.55]){b.cyl(.15,.09,x,.15,z,{n:10,rz:PI/2,c:OUT.dark});b.cyl(.07,.11,x,.15,z,{n:6,rz:PI/2,c:G})}
  b.box(.2,.06,.75,x,.17,.05,{c,bevel:.02});b.box(.12,.03,.55,x,.215,.02,{c:OUT.dark});curl(b,[[x,.18,.42],[x,.55,.56],[x,1.05,.5]],.035,c,6,5);rod(b,[x-.22,1.06,.5],[x+.22,1.06,.5],.028,OUT.dark,5);gem(b,.05,.06,x,.92,.46,{c:OUT.glow,glow:true})})
 ;[1.0,1.65].forEach((x,i)=>{const c=i?OUT.lime:OUT.pink
  b.box(.1,.3,.1,x,.15,.1,{c:OUT.dark});b.box(.34,.04,.5,x,.02,.1,{c:OUT.stone})
  b.ball(.3,x,.5,.05,{c,detail:1,s:[.75,.6,2]});b.box(.22,.09,.45,x,.68,-.15,{c:OUT.dark,bevel:.03});curl(b,[[x,.55,.45],[x,.85,.55],[x,.95,.45]],.04,c,5,5);rod(b,[x-.24,.96,.45],[x+.24,.96,.45],.025,OUT.dark,5)
  for(const z of [-.35,.45]){hring(b,.2,.045,x,.34,z,{c:G,n:9});b.cyl(.14,.03,x,.33,z,{n:9,c:OUT.cyan,glow:true})}
  leaf(b,[x,.55,-.5],[x,.95,-.85],.09,c,0);disc(b,.07,.03,x,.55,.63,{c:OUT.glow,glow:true})})})
function trolley(b,x,z){const c=OUT.gold
 for(const sx of [-.24,.24]){for(const dz of [-.3,.3])b.cyl(.065,.05,x+sx,.065,z+dz,{n:6,rz:PI/2,c:OUT.dark});rod(b,[x+sx,.12,z-.3],[x+sx,.12,z+.3],.022,c,4);rod(b,[x+sx,.12,z+.22],[x+sx*1.15,.98,z+.36],.022,c,4);rod(b,[x+sx*1.15,.82,z-.36],[x+sx*1.15,.82,z+.34],.022,c,4);rod(b,[x+sx,.45,z-.32],[x+sx*1.15,.82,z-.36],.018,c,4)}
 b.box(.48,.05,.66,x,.45,z,{c:OUT.teal});b.box(.46,.3,.03,x,.63,z+.32,{c:OUT.teal2});rod(b,[x-.28,.98,z+.36],[x+.28,.98,z+.36],.03,OUT.pink,5)}
define('trolleys_out',b=>{for(const x of [-1.24,1.24])for(const z of [-2.35,0,2.35]){b.box(.09,2.15,.09,x,1.075,z,{c:OUT.teal});b.box(.18,.1,.18,x,.05,z,{c:OUT.stone})}
 for(const x of [-1.24,1.24]){rod(b,[x,.9,-2.35],[x,.9,2.35],.035,G,5);b.box(.08,.08,4.9,x,2.16,0,{c:G})}
 for(const z of [-2.35,-.78,.78,2.35])archZ(b,2.56,2.18,z,.55,.07,G)
 for(let i=0;i<4;i++){const z=-1.94+i*1.29;archZ(b,2.6,2.21,z,.57,1.24,i%2?OUT.white:OUT.teal)}
 for(const x of [-.62,.62])for(let i=0;i<3;i++)trolley(b,x,-.75+i*.5)
 rod(b,[0,.05,-1.3],[0,.05,1.9],.04,B,5);b.box(1.9,.05,.08,0,2.2,-2.38,{c:OUT.glow,glow:true});star(b,0,2.9,-2.37,.24,.07,G)})
// Thin arched roof strip spanning x, `len` long in z, centred on z.
function archZ(b,w,y,z,rise,len,c,n=7){const out=Array.from({length:n+1},(_,i)=>[cos(PI*i/n)*w/2,sin(PI*i/n)*rise]),inn=Array.from({length:n+1},(_,i)=>[cos(PI*(n-i)/n)*(w/2-.06),sin(PI*(n-i)/n)*(rise-.06)]);b.slab([...out,...inn],len,0,y,z,{c})}
define('charger_out',b=>{b.box(.55,.1,.45,0,.05,0,{c:OUT.stone,bevel:.03});b.slab([[-.19,0],[.19,0],[.24,1.05],[.14,1.42],[-.14,1.42],[-.24,1.05]],.24,0,.1,0,{c:OUT.teal,bevel:.02})
 b.box(.3,.34,.03,0,1.12,-.145,{c:OUT.dark});b.box(.22,.14,.02,0,1.17,-.17,{c:OUT.cyan,glow:true});for(let i=0;i<3;i++)b.box(.045,.045,.02,-.07+i*.07,1.02,-.17,{c:MARK[i],glow:true})
 b.lathe([[.13,0],[.09,.09],[0,.13]],0,1.52,0,{n:8,c:OUT.lime,glow:true});hring(b,.15,.025,0,1.52,0,{c:G,n:8})
 curl(b,[[.2,.8,-.1],[.42,.55,-.2],[.38,.2,-.25],[.2,.45,-.2],[.25,.75,-.16]],.03,OUT.dark,14,5);disc(b,.07,.09,.25,.8,-.16,{c:G,n:8})
 star(b,0,.55,-.15,.11,.03,G)})
define('lotsign_out',b=>{const p=LOTSIGN_PANEL;b.lathe([[.22,0],[.22,.12],[.1,.2]],0,0,0,{n:8,c:OUT.stone});b.cyl(.07,2.1,0,1.2,0,{n:8,c:OUT.teal});for(const y of [.3,2.0])hring(b,.08,.026,0,y,0,{c:G,n:8})
 b.box(p.w+.16,p.h+.16,.1,0,p.y,0,{c:G,bevel:.035});b.box(p.w,p.h,.02,0,p.y,p.z+.012,{c:OUT.dark})
 for(const s of [-1,1])curl(b,[[0,1.75,0],[s*.3,1.95,0],[s*.45,p.y-p.h/2-.08,0]],.025,B,6,4)
 archZ(b,p.w+.3,p.y+p.h/2+.08,0,.2,.14,OUT.teal);star(b,0,p.y+p.h/2+.42,0,.17,.05,G)},{})
define('paypost_out',b=>{b.lathe([[.24,0],[.22,.1],[.12,.16],[.1,.8]],0,0,0,{n:8,c:[OUT.dark,OUT.plum]});hring(b,.115,.022,0,.7,0,{c:G,n:8})
 b.slab([[-.22,0],[.22,0],[.22,.45],[.13,.58],[-.13,.58],[-.22,.45]],.22,0,.78,0,{c:OUT.teal,bevel:.02})
 b.box(.3,.2,.02,0,1.16,-.13,{c:OUT.cyan,glow:true});b.box(.12,.035,.04,-.08,.96,-.13,{c:HOLE});disc(b,.05,.04,.1,.96,-.13,{c:G,n:8});b.box(.2,.06,.07,0,.85,-.14,{c:G})
 b.lathe([[.1,0],[.06,.08],[0,.1]],0,1.38,0,{n:8,c:OUT.glow,glow:true})})
define('kerb',b=>{for(let i=0;i<3;i++)b.box(.655,.16,.3,-.667+i*.667,.08,0,{c:i%2?OUT.stone:OUT.stone2,bevel:.035});b.box(1.98,.018,.035,0,.163,-.06,{c:G})})
define('stopblock',b=>{b.slab([[-.16,0],[.16,0],[.08,.14],[-.08,.14]],1.7,0,0,0,{c:OUT.stone2,ry:PI/2,bevel:.012});for(const x of [-.55,0,.55])b.box(.2,.015,.19,x,.156,0,{c:G});for(const x of [-.86,.86])b.box(.05,.1,.26,x,.05,0,{c:OUT.teal})})
const guardPost=(b,x)=>{b.box(.16,.08,.16,x,.04,0,{c:OUT.stone});b.box(.09,1.02,.09,x,.57,0,{c:OUT.teal});b.box(.14,.06,.14,x,1.09,0,{c:G});gem(b,.06,.1,x,1.2,0,{c:G})}
define('guard_out',b=>{guardPost(b,-1);rod(b,[-1,1.03,0],[1,1.03,0],.045,G,6);rod(b,[-1,.14,0],[1,.14,0],.03,B,4)
 for(let i=0;i<4;i++){const x=-.75+i*.5;curl(b,[[x-.23,.14,0],[x-.2,.66,0],[x,.94,0],[x+.2,.66,0],[x+.23,.14,0]],.022,G,6,4);rod(b,[x,.14,0],[x,1.02,0],.02,B,4);gem(b,.05,.09,x,.58,0,{c:OUT.pink})}
 for(let i=0;i<5;i++)rod(b,[-1+i*.5,.14,0],[-1+i*.5,1.02,0],.018,B,4)})
define('guardpost_out',b=>guardPost(b,0))
define('wall_out',b=>{const R=rng('wall')
 for(let row=0;row<2;row++){let x=-1;while(x<.99){let w=.36+R()*.3;if(1-x-w<.25)w=1-x;b.box(w-.02,.29,.44+R()*.05,x+w/2,.15+row*.3,0,{c:[OUT.plum,OUT.stone,OUT.ame,OUT.sand][Math.floor(R()*4)],bevel:.05});x+=w}}
 b.box(2,.1,.56,0,.65,0,{c:OUT.stone2,bevel:.035});for(let i=0;i<3;i++)leaf(b,[-.6+i*.6,.705,-.16],[-.42+i*.6,.63,-.31],.07,OUT.moss2,.04)})
define('steps_out',b=>{for(let i=0;i<3;i++){const z=-.4+i*.4,y=.15*(i+1);b.box(3,y,.4,0,y/2,z,{c:i%2?OUT.stone:OUT.stone2});b.box(3,.02,.05,0,y+.004,z-.165,{c:G})}
 for(const x of [-1.6,1.6]){b.slab([[-.65,0],[.65,0],[.65,.62],[.35,.62],[-.65,.2]],.22,x,0,0,{c:OUT.plum,ry:-PI/2,bevel:.02});gem(b,.09,.16,x,.76,.5,{c:OUT.cyan,glow:true})}})
// Arched bridge: 6 m along x, 2.4 m wide, deck crown at 0.75.
define('footbridge',b=>{const N=12,y=x=>.75*(1-(x/3)**2),xs=Array.from({length:N+1},(_,i)=>-3+i*.5)
 for(let i=0;i<N;i++){const a=xs[i],c=xs[i+1],ya=y(a)+.08,yc=y(c)+.08,col=i%2?OUT.stone:OUT.stone2
  b.tri([a,ya,-1.2],[c,yc,-1.2],[c,yc,1.2],{c:col});b.tri([a,ya,-1.2],[c,yc,1.2],[a,ya,1.2],{c:col})}
 for(const z of [-1.14,1.14]){const top=xs.map(x=>[x,y(x)+.12]),under=[[3,0],[2.3,0],...Array.from({length:9},(_,i)=>{const a=PI*i/8;return[cos(a)*2.3,sin(a)*.55]}).slice(1,8),[-2.3,0],[-3,0]]
  b.slab([...under.reverse(),...top.slice().reverse()].reverse(),.2,0,0,z,{c:OUT.plum})
  curl(b,xs.filter((_,i)=>!(i%2)).map(x=>[x,y(x)+1.05,z]),.055,G,18,5)
  for(let i=0;i<=N;i+=2){const x=xs[i];rod(b,[x,y(x),z],[x,y(x)+1.05,z],.035,B,4)}
  for(let i=0;i<N;i+=2){const a=xs[i],c=xs[i+2],m=(a+c)/2;curl(b,[[a+.05,y(a)+.12,z],[a+.2,y(m)+.62,z],[m,y(m)+.86,z],[c-.2,y(m)+.62,z],[c-.05,y(c)+.12,z]],.02,G,6,3)}
  for(const x of [-3,3]){b.box(.22,1.3,.24,x,.65,z,{c:OUT.teal,bevel:.03});lantern(b,x,1.85,z,.8);b.box(.04,.55,.04,x,1.58,z,{c:G})}}})
define('tramstop_out',b=>{b.box(4,.08,1.8,0,.04,0,{c:OUT.stone});b.box(4,.02,.14,0,.085,-.8,{c:OUT.glow})
 for(const x of [-1.85,0,1.85]){curl(b,[[x,.05,.72],[x,1.6,.74],[x,2.45,.55],[x,2.72,.1],[x,2.66,-.55]],.055,G,12,5);b.cyl(.09,.3,x,.2,.72,{n:7,c:B})}
 for(const x of [-.92,.92]){b.box(1.72,1.2,.05,x,1.3,.72,{c:OUT.cyan,glass:true});b.box(1.76,.09,.08,x,.68,.72,{c:OUT.teal});b.box(1.76,.07,.08,x,1.94,.72,{c:G});star(b,x,1.32,.68,.2,.02,G)}
 b.slab([[-.9,.05],[-.5,.32],[.1,.38],[.6,.24],[.85,.0],[.82,-.03],[.55,.14],[.1,.28],[-.5,.22],[-.9,-.03]],4.25,0,2.55,0,{c:OUT.teal,ry:-PI/2})
 for(let i=0;i<14;i++){const x=-1.95+i*.3;two(b,[x-.14,2.56,-.9],[x+.14,2.56,-.9],[x,2.36,-.91],{c:i%2?OUT.pink:OUT.white})}
 for(const x of [-1,1])b.box(.9,.05,.22,x,2.73,-.1,{c:OUT.glow,glow:true})
 for(const x of [-1.5,-.3,.3,1.5])b.box(.08,.4,.3,x,.27,.35,{c:B});for(const x of [-.9,.9]){b.box(1.5,.07,.46,x,.47,.32,{c:OUT.wood,bevel:.02});b.box(1.5,.18,.05,x,.78,.62,{c:OUT.wood,bevel:.015,rx:-.12})}
 for(const x of [-1.66,-.14,.14,1.66])curl(b,[[x,.45,.1],[x,.68,.12],[x,.68,.45],[x,.7,.62]],.028,G,6,4)
 disc(b,.26,.08,0,3.06,-.4,{c:G,n:12});star(b,0,3.06,-.46,.2,.03,OUT.dark);rod(b,[0,2.8,-.4],[0,3,-.4],.03,G,5)})

// ---------- drive-up pickup ----------
// One 3 x 6 m bay. Posts stand on the west line only, so bays chain east; bayend_out closes the run.
const bayFrame=(b,x)=>{for(const z of [-1.7,2.6]){b.box(.3,.2,.3,x,.1,z,{c:OUT.stone,bevel:.04});curl(b,[[x,.1,z],[x,1.8,z+.06],[x,2.75,z-.12],[x,3.05,z-.6]],.075,G,8,6);curl(b,[[x,2.15,z+.04],[x,2.75,z+.35],[x,3.05,z+.55]],.045,B,4,4)}
 b.box(.14,.16,6.1,x,3.08,0,{c:G,bevel:.03})}
define('bay_out',b=>{bayFrame(b,-1.5)
 const zs=[-3.1,-1.55,0,1.55,3.1],ys=[3.02,3.2,3.14,3.3,3.18]
 for(let i=0;i<4;i++){for(const [x0,x1,dy0,dy1] of [[-1.5,0,0,.28],[0,1.5,.28,0]]){const p=[x0,ys[i]+dy0+.06,zs[i]],q=[x1,ys[i]+dy1+.06,zs[i]],r=[x1,ys[i+1]+dy1+.06,zs[i+1]],s=[x0,ys[i+1]+dy0+.06,zs[i+1]],c=i%2?OUT.white:OUT.teal
   cloth(b,p,r,s,c);cloth(b,p,q,r,c)}
  rod(b,[0,ys[i]+.33,zs[i]],[0,ys[i+1]+.33,zs[i+1]],.035,G,4)}
 for(let i=0;i<8;i++){const x=-1.31+i*.375,y=3.05+.28*(1-Math.abs(x)/1.5);two(b,[x-.19,y+.02,-3.1],[x+.19,y+.02,-3.1],[x,y-.2,-3.12],{c:i%2?OUT.pink:OUT.gold})}
 for(const z of [-1.55,1.55]){rod(b,[-1.45,3.1,z],[1.45,3.1,z],.035,B,5);for(const x of [-.6,.6]){rod(b,[x,3.1,z],[x,2.98,z],.012,B,3);b.lathe([[0,-.11],[.11,-.08],[.14,0]],x,2.95,z,{n:8,c:OUT.glow,glow:true});b.lathe([[.15,0],[.05,.06],[0,.07]],x,2.95,z,{n:8,c:G})}}
 // Painted lines of the bay.
 for(const x of [-1.43,1.43])b.box(.09,.012,5.6,x,.006,0,{c:OUT.gold});b.box(2.8,.012,.09,0,.006,2.75,{c:OUT.gold});star(b,0,.007,-1.6,.55,.012,OUT.white,{rx:-PI/2})},{ground:false})
define('bayend_out',b=>bayFrame(b,0))
define('baypost_out',b=>{const p=BAYPOST_PANEL;b.lathe([[.2,0],[.2,.1],[.11,.16]],0,0,0,{n:8,c:OUT.stone});b.box(.16,1.4,.12,0,.82,0,{c:OUT.teal,bevel:.025})
 b.box(.46,.46,.14,0,p.y,0,{c:G,bevel:.05});b.box(p.w,p.h,.02,0,p.y,p.z+.012,{c:OUT.dark})
 b.lathe([[.12,0],[.09,.09],[0,.13]],0,p.y+.26,0,{n:8,c:OUT.glow,glow:true})
 disc(b,.085,.04,0,1.18,-.075,{c:G,n:10});disc(b,.055,.04,0,1.18,-.1,{c:OUT.red,glow:true,n:10})
 for(let i=0;i<3;i++)b.box(.09,.012,.015,0,.99-i*.04,-.065,{c:HOLE})})
// 24 doors: each side two columns of one large, two medium, three small.
define('lockerwall_out',b=>{b.box(2.4,.14,.6,0,.07,0,{c:OUT.stone,bevel:.03});b.box(2.36,1.84,.52,0,1.04,.03,{c:OUT.teal2})
 const col=(x,hs,k)=>{let y=.17;hs.forEach((h,i)=>{const c=h>.4?OUT.plum:h>.25?OUT.teal:mix(OUT.teal,'#ffffff',.18)
   b.box(.44,h-.025,.04,x,y+h/2,-.245,{c,bevel:h>.25?.012:0});b.box(.03,Math.min(.14,h*.5),.03,x+.15,y+h/2,-.275,{c:G});if((i+k)%3===0)b.box(.035,.035,.02,x-.16,y+h-.055,-.27,{c:OUT.lime,glow:true});y+=h})}
 col(-.94,[.56,.36,.36,.155,.155,.155],0);col(-.48,[.155,.155,.155,.56,.36,.36],1);col(.48,[.36,.155,.155,.155,.36,.56],2);col(.94,[.56,.36,.36,.155,.155,.155],1)
 b.box(.44,1.74,.05,0,1.04,-.245,{c:OUT.dark,bevel:.015});b.box(.36,.42,.02,0,1.45,-.28,{c:OUT.cyan,glow:true});b.box(.3,.04,.02,0,1.58,-.295,{c:OUT.dark});for(let i=0;i<9;i++)b.box(.05,.04,.02,-.075+(i%3)*.075,.98-Math.floor(i/3)*.065,-.275,{c:OUT.stone2});b.box(.22,.04,.04,0,.68,-.27,{c:HOLE});star(b,0,.4,-.275,.12,.02,G)
 b.box(2.5,.1,.72,0,2.0,-.04,{c:G,bevel:.03});b.box(2.2,.035,.08,0,1.945,-.34,{c:OUT.glow,glow:true});vaultX(b,2.4,.6,2.05,.14,OUT.teal)})

// ---------- review ----------
const ROCKS=[...SIZES.flatMap(([k])=>[`crag_${k}_a`,`crag_${k}_b`]),'ledge','arch_rock','boulder_a','boulder_b','boulder_c','basalt','falls','vine']
const PLANTS=['otree_a','otree_b','otree_c','otree_d','otree_e','shrub_a','shrub_b','shrub_c','hedge','bed','tuft','reed','lilypad']
const GROUND=['lamp_out','bollard_out','bench_out','bin_out','bin1_out','planter_out','flag_out','picnic_out','rack_out','trolleys_out','charger_out','lotsign_out','paypost_out','kerb','stopblock','guard_out','guardpost_out','wall_out','steps_out','footbridge','tramstop_out']
const BAYS=['bay_out','bayend_out','baypost_out','lockerwall_out']
export const OUT_PARTS={rock:ROCKS,planting:PLANTS,grounds:GROUND,bays:BAYS}

// The composed 40 x 25 m slice sits at the origin; the parts are laid out far to the east (x = 200 and up).
export function sheet(){
 define('sheet_figure',b=>{b.lathe([[.18,0],[.2,.5],[.24,1.1],[.14,1.38],[0,1.4]],0,0,0,{n:8,c:'#c9c9d6'});b.ball(.16,0,1.54,0,{c:'#e4e4ee'})})
 define('sheet_plate',b=>b.box(1,.02,1,0,-.02,0,{c:'#5a4a78'}),{ground:false})
 const P=(n,x,y,z,a=0,s=1)=>place(n,'0',x,y,z,a,s), fig=(x,z)=>P('sheet_figure',x,0,z)
 // catalogue rows: [z, [name, x, y]]
 P('sheet_plate',230,0,140,0,[110,1,340])
 const row=(z,list)=>{let x=200;for(const [n,w,y=0] of list){x+=w/2;P(n,x,y,z);x+=w/2+.5}fig(x+.4,z)}
 row(0,[['crag_s_a',5],['crag_s_b',5],['crag_m_a',7.5],['crag_m_b',7.5],['boulder_a',2.6],['boulder_b',1.8],['boulder_c',2],['basalt',2.8]])
 row(50,[['crag_l_a',11],['crag_l_b',11],['crag_xl_a',16],['crag_xl_b',16]])
 row(100,[['arch_rock',12],['falls',6],['ledge',4.4,2],['vine',1.2,3.4]])
 row(135,[['otree_a',5],['otree_b',5.5],['otree_c',7.5],['otree_d',6.5],['otree_e',5]])
 row(160,[['shrub_a',2],['shrub_b',1.8],['shrub_c',1.4],['hedge',2],['bed',2],['tuft',.8],['reed',1],['lilypad',1.8]])
 row(185,[['lamp_out',1.8],['bollard_out',.6],['bench_out',2.3],['bin_out',1.5],['bin1_out',.7],['planter_out',1.9],['flag_out',3.2],['picnic_out',2.8],['charger_out',1],['paypost_out',.6],['lotsign_out',1.5]])
 row(210,[['rack_out',3.9],['trolleys_out',2.8],['kerb',2],['stopblock',1.8],['guard_out',2.1],['wall_out',2.1],['steps_out',3.4]])
 row(235,[['footbridge',6.4],['tramstop_out',4.4],['lockerwall_out',2.6],['baypost_out',.6],['bay_out',3.1],['bayend_out',.4]])

 // ----- the slice: x -20..20, z -12..13 -----
 const flat=(n,c)=>define(n,b=>b.box(1,.04,1,0,0,0,{c}),{ground:false})
 flat('sheet_grass','#3d6b5c');flat('sheet_path','#7d6390');flat('sheet_tar','#3a3152');flat('sheet_water','#2f7fa8');flat('sheet_line','#e2ac4f')
 const slab=(n,x,z,w,d,y)=>P(n,x,y,z,0,[w,1,d])
 slab('sheet_grass',0,.5,40,25,-.015);slab('sheet_path',-5,-.5,5.6,23,.01);slab('sheet_path',3,-1,12,3,.012);slab('sheet_tar',11.5,-8.5,17,7,.014)
 for(const x of [-7.75,-2.25])slab('sheet_line',x,-.5,.12,23,.03)
 slab('sheet_water',9.5,5.2,13,7.4,.02)
 // mountain wall
 P('arch_rock',-5,0,9.5)
 P('crag_xl_a',-17,0,12.5);P('crag_l_b',-11.5,0,11);P('crag_m_a',-10.4,0,8.6);P('crag_xl_b',3,0,13.5);P('crag_l_a',-4,0,14.5);P('crag_m_b',1.6,0,9.8);P('crag_l_a',15,0,11);P('crag_xl_a',21,0,13);P('crag_m_b',6.4,0,11.4);P('crag_s_a',17.4,0,7.6,-.4);P('crag_s_b',-17.8,0,7,.5)
 P('falls',9.5,0,9.6);P('ledge',-12.5,5.4,7.8);P('ledge',14.6,6.6,8.2);P('ledge',1.8,6.8,7.8,0,.8)
 for(const [x,y,z] of [[-12.6,5.5,7],[-9.6,6,8],[1.6,7,7.4],[14.4,6.7,7.4],[16,6.7,7.6],[-15,9,9]])P('vine',x,y,z)
 P('boulder_a',3.4,0,6.8);P('boulder_b',15.8,0,5.2);P('boulder_c',4,0,2.2);P('boulder_b',16,0,2.4,1.5);P('basalt',17.6,0,4);P('basalt',-10,0,6.2,.6)
 // planting
 P('otree_a',-12,0,3.5);P('otree_c',-16.5,0,-3);P('otree_b',.5,0,4);P('otree_d',17.5,0,-1.5);P('otree_e',-12,0,-7.5);P('otree_b',-18,0,3,2)
 for(const [n,x,z] of [['shrub_a',-9,1],['shrub_b',-8.6,2.4],['shrub_c',-1.3,2],['shrub_a',2.4,3.4],['shrub_b',3,.9],['shrub_c',-9.4,-5],['shrub_a',-14,-1],['shrub_b',18,1.2],['shrub_a',-9.2,5.4],['shrub_c',-1.2,6.6],['shrub_a',14.6,1.4]])P(n,x,0,z)
 for(let i=0;i<34;i++){const x=-19+((i*7.3)%38),z=-6+((i*4.7)%11);if((x>-8.2&&x<-1.8)||(x>2.4&&x<16.4&&z>.6)||(z>-2.8&&z<.8&&x>-2))continue;P('tuft',x,0,z,i)}
 for(const [x,z] of [[3.6,3.4],[4,7.4],[15.2,6.4],[15.4,3],[12.8,8]])P('reed',x,0,z)
 for(const [x,z] of [[6,3],[12,4],[11,2.4],[7.4,5.6]])P('lilypad',x,.05,z,x)
 for(const x of [-9.4,-.9])for(const z of [-3.5]){P('bed',x,0,z,PI/2)}
 P('hedge',-9,0,-9,PI/2);P('hedge',-9,0,-11,PI/2);P('planter_out',-8.7,0,4);P('planter_out',-1.3,0,4)
 // water's edge, bridge and furniture
 for(let i=0;i<6;i++)P('wall_out',4+i*2.2,0,1.2)
 P('footbridge',9.5,0,4.6,0,1.05);P('guard_out',-1.7,0,7,PI/2)
 for(const [x,z] of [[-8.3,-7],[-1.7,-7],[-8.3,1],[-1.7,1]])P('lamp_out',x,0,z)
 for(const z of [-10.5,-4.5])for(const x of [-7.6,-2.4])P('bollard_out',x,0,z)
 P('bench_out',-8.6,0,-1.6,-PI/2);P('bench_out',-1.3,0,-1,PI/2);P('bin_out',-1.2,0,-5.4,PI/2);P('bin1_out',-8.4,0,.0);P('flag_out',-9,0,6);P('flag_out',-1,0,6.2)
 P('picnic_out',-14.5,0,-6);P('rack_out',-16,0,-10);P('lotsign_out',1.6,0,-10.6);P('paypost_out',.2,0,-7.2)
 // two drive-up bays with lockers beside them
 for(let i=0;i<2;i++){const x=6+i*3;P('bay_out',x,0,-8.4);P('baypost_out',x-1.15,0,-5.6);P('stopblock',x,0,-6.1)}
 P('bayend_out',10.5,0,-8.4);P('lockerwall_out',13,0,-5.6);P('charger_out',15.2,0,-6);P('trolleys_out',17.8,0,-8.2)
 for(let i=0;i<5;i++)P('kerb',4+i*2,0,-4.8)
 fig(-5.5,-6);fig(-3.6,1.5);fig(12.6,-6.8);fig(9.5,4.6)
}
