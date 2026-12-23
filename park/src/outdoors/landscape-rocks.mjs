// Outdoor rock: banded crags, ledges, boulders, the arch, basalt, falls and vines. Strata sit at fixed heights above each
// module's own floor, so crags standing side by side share their bands.
import {define,mix,PI,sin,cos,clamp} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {rng,rod,curl,gem,crystal,leaf} from './landscape-shapes.mjs'

const Td=LANDS.tide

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
