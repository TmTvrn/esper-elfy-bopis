// Walls, service cores, land gates and floor edges. Every land has its own arch, post, cornice and crown.
// Call wall/core/gate/edge as often as the plan likes, then finishWalls() ONCE. Nothing shows until then.
// Each part is built once, then copied into one mesh per land, level and material (at most 3 draws per land per level).
//   wall({land,level,y,h,a:[x,z],b:[x,z],kind})       dresses the right-hand face walking a->b; at most .45 m proud
//   core({land,level,y,h,box:[x,z,w,d],kind,doors,tag,crown})   doors: {S:1.8} or ['S'] or [['S',1.8]]; crown:false under another floor
//   gate({from,to,level,y,x,z,ang,w,h,depth})          front (south at ang 0) is dressed as `to`, back as `from`
//   edge({land,level,y,path,closed})                   y is the upper floor's top; closed paths face inwards, open ones to the right
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
import {builder,mix,shade as hood,solid,lit,glass,PI,tau,sin,cos,clamp} from '../core/prop-kit.mjs'
import {LANDS} from './lands.mjs'
import {STORIES,scene} from './shop-window-scenes.mjs'
import {mover} from '../core/hero-models.mjs'
import {goods,goodsFor} from '../merchandise/wall-case-goods.mjs'

// ------------------------------------------------------------------ stamping
const cache=new Map(), piles=new Map()
// The kit builder with cheaper primitives: slabs without their hidden back cap, fewer sides on small round things.
function lean(){
 const b=builder(), {tri,cyl,lathe,ball,ring,bar,box}=b
 const q=new T.Quaternion(), v=new T.Vector3()
 // send points given about (x,y,z) through the same turn the builder would apply
 const send=(list,x,y,z,o)=>{q.setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ'))
   const out=list.map(p=>{v.set(p[0],p[1],p[2]).applyQuaternion(q);return [x+v.x,y+v.y,z-v.z]});tri(...out,{c:o.c,glow:o.glow,glass:o.glass});return b}
 // prism from a front outline; coordinates here face the viewer at +z
 const prism=(pts,depth,ch,x,y,z,o)=>{
   let P=pts.map(([a,c])=>new T.Vector2(a,c)); if(T.ShapeUtils.area(P)<0)P.reverse()
   const h=depth/2, out=[], n=P.length, F=ch?P.map((p,i)=>{const a=P[(i+n-1)%n],c=P[(i+1)%n],e=p.clone().sub(a).normalize(),f=c.clone().sub(p).normalize()
       const m=new T.Vector2(-e.y-f.y,e.x+f.x).normalize(),k=Math.min(ch/Math.max(.5,m.dot(new T.Vector2(-f.y,f.x))),ch*1.6);return p.clone().addScaledVector(m,k)}):P
   for(const t of T.ShapeUtils.triangulateShape(F,[]))for(const i of t)out.push([F[i].x,F[i].y,h])
   for(let i=0;i<n;i++){const j=(i+1)%n,A=P[i],B=P[j],za=h-ch
     if(ch)out.push([F[i].x,F[i].y,h],[A.x,A.y,za],[B.x,B.y,za],[F[i].x,F[i].y,h],[B.x,B.y,za],[F[j].x,F[j].y,h])
     out.push([A.x,A.y,za],[A.x,A.y,-h],[B.x,B.y,-h],[A.x,A.y,za],[B.x,B.y,-h],[B.x,B.y,za])}
   return send(out,x,y,z,o)
 }
 b.slab=(pts,depth,x,y,z,o={})=>prism(pts,depth,0,x,y,z,o)
 // chamfers only where the box is big enough for one to show
 b.box=(w,h,d,x,y,z,o={})=>{const r=o.bevel&&Math.min(w,h)>.12&&o.bevel>=.02?o.bevel:0
   if(!r)return box(w,h,d,x,y,z,{...o,bevel:0})
   return prism([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d,Math.min(r,d/2),x,y,z,o)}
 b.cyl=(r,hh,x,y,z,o={})=>cyl(r,hh,x,y,z,{...o,n:r<.045?3:r<.08?5:r<.2?6:Math.min(o.n||8,10)})
 b.lathe=(prof,x,y,z,o={})=>lathe(prof,x,y,z,{...o,n:Math.min(o.n||6,8)})
 b.ball=(r,x,y,z,o={})=>r<.05&&!o.gem?ball(r,x,y,z,{...o,gem:true}):ball(r,x,y,z,{...o,detail:r>.45?o.detail??0:0})
 b.ring=(R,r,x,y,z,o={})=>ring(R,r,x,y,z,{...o,m:3,n:Math.max(8,Math.min(o.n||12,Math.round(8+R*9)))})
 b.bar=(pts,r,o={})=>bar(pts,r,{...o,n:o.sides||3,seg:o.seg?Math.ceil(o.seg*(o.smooth===false?1:.55)):o.smooth===false?pts.length-1:(pts.length-1)*2})
 return b
}
// Nobody can see the side of a wall part that faces into the wall, or the underside of what sits on the floor.
function trimHidden(g){
 for(const k of ['solid','glow'])if(g[k]){
   const P=g[k].attributes.position.array,C=g[k].attributes.color.array,N=g[k].attributes.normal.array,p=[],c=[],n=[]
   for(let i=0;i<P.length;i+=9){if(N[i+2]<-.75||(N[i+1]<-.9&&P[i+1]<.02))continue
     for(let j=0;j<9;j++){p.push(P[i+j]);c.push(C[i+j]);n.push(N[i+j])}}
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));g[k]=q
 }
 g.tris=['solid','glow','glass'].reduce((s,k)=>s+(g[k]?g[k].attributes.position.count/3:0),0)
 return g
}
function part(key,build,ground=true,hide=true){
 let g=cache.get(key); if(!g){const b=lean(),paint=build(b);g=b.done(ground);if(hide)trimHidden(g);if(typeof paint==='function')paint(g);cache.set(key,g)} return g
}
// Piles are typed arrays that double when full, so nothing is collected as a list of numbers first.
const heap=()=>({P:new Float32Array(3072),C:new Float32Array(3072),n:0})
const room=(a,n)=>{if(n<=a.P.length)return;const len=Math.max(n,2*a.P.length);for(const k of ['P','C']){const x=new Float32Array(len);x.set(a[k]);a[k]=x}}
// Copy a built part into the pile for land+level: turned by ang, stretched by sx/sy, origin at park (x,y,z).
function stamp(g,pile,x,y,z,ang=0,sx=1,sy=1){
 let p=piles.get(pile); if(!p){p={solid:heap(),glow:heap(),glass:heap()};piles.set(pile,p)}
 const c=cos(ang),s=sin(ang),o=V(x,y,z)
 for(const k of ['solid','glow','glass'])if(g[k]){
   const P=g[k].attributes.position.array,C=g[k].attributes.color.array,a=p[k]
   room(a,a.n+P.length)
   const op=a.P,oc=a.C
   for(let i=0,n=a.n;i<P.length;i+=3,n+=3){const X=P[i]*sx,Z=P[i+2];op[n]=o.x+X*c+Z*s;op[n+1]=o.y+P[i+1]*sy;op[n+2]=o.z-X*s+Z*c;oc[n]=C[i];oc[n+1]=C[i+1];oc[n+2]=C[i+2]}
   a.n+=P.length
 }
 return g.tris
}
export function finishWalls(){
 const mats={solid,glow:lit,glass}; let tris=0, draws=0
 for(const [key,p] of piles){
   const [land,level]=key.split('|'),group=ctx.group((level.startsWith('doors')?'':'walls')+level)
   for(const k of ['solid','glow','glass']){const {n}=p[k];if(!n)continue
     const P=p[k].P.slice(0,n),C=p[k].C.slice(0,n)
     const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();g.computeBoundingSphere()
     const m=new T.Mesh(g,mats[k]);m.name='walls_'+land+'_'+k;group.add(m);tris+=P.length/9;draws++
   }
 }
 piles.clear(); return {tris,draws}
}
// Plan point from a line: u metres along a->b, f metres out from it (to the right).
function frame(a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,nx=uz,nz=-ux
 return {L,ang:Math.atan2(dz,dx),at:(u,f=0)=>[a[0]+ux*u+nx*f,a[1]+uz*u+nz*f]}
}
const rng=seed=>{let s=seed*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280}}

// ------------------------------------------------------------------ land palette
// Values are spread on purpose: back (dark), body (mid), frame (light), line (metal) so it reads in grey.
function pal(k){
 const L=LANDS[k]||LANDS.tide
 return {k:LANDS[k]?k:'tide',dark:L.wall[0],mid:L.wall[1],light:L.wall[2],
  deep:mix(L.wall[0],'#08040f',.45),body:mix(L.wall[0],L.wall[1],.6),frame:mix(L.wall[1],L.wall[2],.45),
  metal:L.metal[0],bronze:L.metal[1],seat:L.seat[0],seatd:L.seat[1],glow:L.glow,pop:L.pop,
  leaf:L.leaf[0],leaf2:L.leaf[1],bloom:L.leaf[2],floor:L.floor[1]}
}

// ------------------------------------------------------------------ arch outlines
// Each returns the head of an opening from [-hw,s] to [hw,s] with its crown near t.
const curve=(hw,s,t,f,n=12)=>Array.from({length:n+1},(_,i)=>{const x=-hw+2*hw*i/n;return [x,s+(t-s)*f(Math.abs(x)/hw,x/hw)]})
const unit=(hw,s,t,pts)=>pts.map(([u,v])=>[u*hw,s+(t-s)*v])
const half=pts=>[...pts,...pts.slice().reverse().filter(([x])=>x!==0).map(([x,y])=>[-x,y])]
const ARCH={
 // water drop: round shoulders running up into a flicked point
 tide:(w,s,t)=>unit(w,s,t,half([[-1,0],[-1,.26],[-.9,.48],[-.7,.64],[-.44,.73],[-.2,.8],[-.07,.89],[0,1]])),
 // deco steps
 star:(w,s,t)=>unit(w,s,t,half([[-1,0],[-1,.34],[-.76,.34],[-.76,.68],[-.46,.68],[-.46,1]])),
 // flat segmental head for a bent pipe
 pipe:(w,s,t)=>unit(w,s,t,[[-1,0],[-.96,.45],[-.78,.68],[-.4,.78],[0,.82],[.4,.78],[.78,.68],[.96,.45],[1,0]]),
 // timber set: two raking braces and a cap beam
 dig:(w,s,t)=>unit(w,s,t,[[-1,0],[-.62,.88],[.62,.88],[1,0]]),
 // uneven canyon arch
 yard:(w,s,t)=>unit(w,s,t,[[-1,0],[-.93,.34],[-.7,.52],[-.62,.82],[-.22,1],[.16,.88],[.5,.92],[.72,.6],[.95,.42],[1,0]]),
 // three awning scallops
 market:(w,s,t)=>curve(w,s,t,(u,x)=>.42*Math.sqrt(Math.max(0,1-x*x*.8))+.55*Math.pow(Math.abs(sin((x+1)*1.5*PI)),.6),24),
 // moon gate: more than half a circle
 clock:(w,s,t)=>{const R=w,cy=t-R;return Array.from({length:17},(_,i)=>{const a=PI*1.17-PI*1.34*i/16;return [R*cos(a),cy+R*sin(a)]})},
 // oval vitrine
 collect:(w,s,t)=>curve(w,s,t,u=>Math.sqrt(Math.max(0,1-u*u)),16),
 // music-hall fan: two shoulders and a raised crest
 midway:(w,s,t)=>unit(w,s,t,half([[-1,0],[-.92,.4],[-.7,.62],[-.46,.55],[-.36,.82],[-.2,.95],[0,1]])),
 // folded paper gable
 paper:(w,s,t)=>unit(w,s,t,half([[-1,0],[-.7,.62],[-.48,.46],[0,1]])),
 // three puffs
 cloud:(w,s,t)=>unit(w,s,t,half([[-1,0],[-.98,.3],[-.86,.48],[-.66,.52],[-.54,.42],[-.46,.66],[-.3,.88],[0,1]])),
 // greenhouse rib: pointed
 orchard:(w,s,t)=>curve(w,s,t,u=>Math.sqrt(Math.max(0,4-(u+1)**2))/1.732,14),
 // soft rounded block
 crew:(w,s,t)=>unit(w,s,t,[[-1,0],[-.98,.55],[-.9,.82],[-.74,.95],[-.5,1],[.5,1],[.74,.95],[.9,.82],[.98,.55],[1,0]]),
 // faceted vault
 under:(w,s,t)=>curve(w,s,t,u=>Math.sqrt(Math.max(0,1-u*u)),6)
}
// How much of the opening's height the head takes.
const RISE={tide:.95,star:.62,pipe:.34,dig:.55,yard:.8,market:.5,clock:1,collect:.62,midway:.75,paper:.85,cloud:.75,orchard:1,crew:.34,under:.9}

// A small shade on a wall or a post: the light falls down, nobody looks into it.
const cup=(b,c,x,y,z,R=.12,col=c.metal,n=6)=>hood(b,x,y,z,[[R,-R*.8],[R*.8,R*.3],[R*.25,R*.8]],col,c.glow,{n,up:R*.45,r:R*.35})

// ------------------------------------------------------------------ posts (centred on x=0, against the wall, 0..h)
function post(b,c,h,D=.36){
 const z=-D/2, cyl=(r,hh,y,col,o={})=>b.cyl(r,hh,0,y,z,{c:col,n:o.n||6,...o})
 const foot=(w,col=c.body)=>b.box(w,.3,D,0,.15,z,{c:col,bevel:.03})
 switch(c.k){
 case 'tide': foot(.3,c.deep);cyl(.1,h-.5,.3+(h-.5)/2,[c.bronze,c.metal],{r2:.065})
   for(const s of [-1,1])b.bar([[0,h-1.1,z-.06],[s*.14,h-.82,z-.09],[s*.19,h-.52,z-.09],[s*.11,h-.4,z-.09],[s*.07,h-.54,z-.09]],t=>.04-.025*t,{c:c.metal,n:4,seg:10})
   b.ball(.13,0,h-.12,z,{c:c.pop,gem:true,s:[1,1.35,1]});cyl(.15,.07,h-.3,c.metal);break
 case 'star': foot(.34,c.deep);b.box(.24,h-.55,D-.08,0,.3+(h-.55)/2,z+.04,{c:c.mid,bevel:.04});b.box(.06,h-.9,.04,0,h/2,z-D/2+.08,{c:c.metal})
   for(const [w,y] of [[.34,h-.28],[.28,h-.2],[.2,h-.12]])b.box(w,.08,D,0,y,z,{c:c.metal})
   b.slab(star8(.17,.07),.06,0,h-.55,z-D/2+.04,{c:c.pop});break
 case 'pipe': foot(.3,c.deep);cyl(.09,h-.3,.3+(h-.3)/2,[c.bronze,c.metal],{n:8})
   for(const y of [.36,h*.5,h-.42]){cyl(.14,.09,y,c.bronze,{n:8});b.box(.3,.05,.12,0,y,-.06,{c:c.deep})}
   b.bar([[0,h-.24,z],[0,h-.1,z-.06],[0,h-.12,z-.2]],.035,{c:c.metal,n:5});cup(b,c,0,h-.24,z-.2,.14,[c.metal,c.deep]);break
 case 'dig': b.box(.34,.14,D,0,.07,z,{c:c.deep});b.box(.22,h-.34,.24,0,.14+(h-.34)/2,z+.02,{c:[c.seatsh||'#6d4226','#a3653a'],bevel:.035})
   b.box(.42,.2,D,0,h-.1,z,{c:'#a3653a',bevel:.04});for(const s of [-1,1])b.slab([[0,0],[s*.19,0],[s*.19,.06],[0,.26]].map(p=>p),.2,s*.02,h-.46,z,{c:'#6d4226'})
   for(const y of [.6,h-.75])b.box(.26,.07,.27,0,y,z+.02,{c:c.bronze})
   b.bar([[0,2.5,z-.1],[0,2.62,z-.2],[0,2.52,z-.26]],.012,{c:c.deep,n:4});cup(b,c,0,2.42,z-.26,.14,['#6d4226',c.bronze]);break
 case 'yard': foot(.34,c.dark);b.box(.1,h-.3,.14,0,.3+(h-.3)/2,z+.04,{c:c.metal});for(const s of [-1,1])b.box(.05,h-.3,.2,s*.085,.3+(h-.3)/2,z+.04,{c:c.bronze})
   for(const s of [-1,1])b.cyl(.09,.14,s*.06,.62,z-D/2+.09,{c:c.deep,rx:PI/2,n:8})
   b.box(.26,.5,.16,0,h-.4,z-.06,{c:c.deep,bevel:.04});for(const [y,col] of [[h-.29,c.glow],[h-.51,c.pop]]){b.cyl(.075,.05,0,y,z-.15,{c:mix(col,c.deep,.6),glow:true,rx:PI/2,n:8});b.box(.19,.03,.1,0,y+.09,z-.17,{c:c.dark})}break
 case 'market': foot(.32,c.deep);b.lathe([[.14,0],[.09,.12],[.07,h*.5],[.09,h-.7],[.14,h-.62]],0,.3,z,{c:[c.bronze,c.metal],n:8})
   for(const [r,y] of [[.17,h-.3],[.13,h-.2],[.09,h-.11]])cyl(r,.07,y,r===.13?c.seat:c.metal,{n:10})
   b.ball(.09,0,h-.03,z,{c:c.pop,detail:0});for(const y of [1,h*.55])cyl(.11,.08,y,c.seat,{n:8});break
 case 'clock': foot(.32,c.deep);cyl(.05,h-.6,.3+(h-.6)/2,c.bronze)
   b.bar(Array.from({length:31},(_,i)=>{const a=i*tau/5;return [.1*cos(a),.45+(h-1.1)*i/30,z+.1*sin(a)]}),.024,{c:c.metal,smooth:false})
   gear(b,0,h-.36,z-.04,.2,8,.08,c.metal,c.deep);break
 case 'collect': foot(.3,c.deep);b.lathe([[.13,0],[.07,.1],[.11,.42],[.06,.55],[.07,h*.55],[.11,h*.55+.08],[.06,h*.55+.16],[.07,h-.95],[.12,h-.8],[.07,h-.68]],0,.3,z,{c:[c.bronze,c.metal],n:8})
   b.lathe([[.04,0],[.13,.1],[.15,.22],[.09,.34],[.02,.38]],0,h-.4,z,{c:[c.seatd,c.seat],n:8});cup(b,c,0,h-.62,z-.17,.11,c.metal);cyl(.11,.05,h-.02,c.bronze);cyl(.12,.05,h-.4,c.bronze);break
 case 'midway': foot(.32,c.deep);for(let i=0,n=Math.round((h-.6)/.3);i<n;i++)cyl(.1,(h-.6)/n,.3+(h-.6)/n*(i+.5),i%2?c.seat:'#e9d3a6',{n:8})
   b.cyl(.15,.16,0,h-.22,z,{c:c.metal,n:8,r2:.11});b.ball(.11,0,h-.04,z,{c:c.glow,glow:true,detail:0});break
 case 'paper': foot(.28,c.deep);b.box(.16,h-.3,.2,0,.3+(h-.3)/2,z+.06,{c:c.bronze,bevel:.02})
   for(const y of [1.1,h-.55])b.box(.3,.09,D-.06,0,y,z+.02,{c:c.metal,bevel:.015})
   hood(b,0,h-1,z-.1,[[.21,-.14],[.13,.02],[.16,.05],[.05,.26]],[c.seatd,c.light],c.glow,{n:8,up:.08,r:.06});b.lathe([[.215,-.15],[.215,-.11]],0,h-1,z-.1,{c:'#e8482f',n:8});b.box(.04,.04,.18,0,h-.72,z-.03,{c:c.deep});break
 case 'cloud': foot(.3,c.deep);for(let i=0,n=Math.round((h-.7)/.5);i<n;i++)b.ball(.13,0,.3+(h-.7)/n*(i+.5),z+.02,{c:i%2?c.frame:c.light,detail:1,s:[1,(h-.7)/n/.22,1]})
   for(let i=1,n=Math.round((h-.7)/.5);i<n;i++)cyl(.1,.05,.3+(h-.7)/n*i,c.metal,{n:8})
   b.slab(moon(.19),.09,0,h-.2,z-.06,{c:c.metal,rz:.3});cup(b,c,.06,h-.27,z-.08,.09,c.light);cyl(.09,.14,h-.42,c.metal);break
 case 'orchard': foot(.38,'#41505a')
   b.bar([[0,.25,z],[.04,h*.3,z-.03],[-.04,h*.6,z],[.02,h-.05,z+.02]],t=>.13-.07*t,{c:['#62412f','#9a6a48'],n:6,seg:10})
   for(const s of [-1,1])b.bar([[s*.04,.7,z],[s*.14,.25,z-.04],[s*.2,.02,z-.08]],t=>.07-.04*t,{c:'#62412f',n:5,seg:6})
   for(const [x,y,col] of [[.13,h-.5,c.bloom],[-.13,h-.95,c.glow]]){b.bar([[0,y+.24,z-.05],[x,y+.18,z-.1],[x,y+.08,z-.1]],.012,{c:c.leaf2,n:4});if(col===c.glow)cup(b,c,x,y,z-.1,.13,[c.bloom,c.leaf2]);else b.ball(.09,x,y-.02,z-.1,{c:col,detail:0,s:[1,1.4,1]})}
   for(const s of [-1,1])leaf(b,s*.03,h-.25,z-.08,.3,s*1.1,c.leaf2,.1);break
 case 'crew': b.box(.32,h,D-.1,0,h/2,z+.05,{c:c.body,bevel:.06});b.box(.36,.9,D,0,.45,z,{c:c.deep,bevel:.08})
   for(const y of [.95,1.12])b.box(.34,.08,D-.06,0,y,z+.02,{c:c.metal});b.box(.24,.09,.12,0,h-.5,z-D/2+.06,{c:c.metal});cup(b,c,0,h-.62,z-D/2+.02,.14,c.metal);break
 default: b.box(.36,.5,D,0,.25,z,{c:c.deep,bevel:.03});b.box(.28,h-.5,D-.08,0,.5+(h-.5)/2,z+.04,{c:c.frame,bevel:.03})
   for(const [y,col] of [[1.25,'#ffb845'],[1.42,c.deep]])b.box(.3,.15,D-.06,0,y,z+.02,{c:col});b.box(.34,.2,D,0,h-.3,z,{c:c.body,bevel:.04})
 }
}
const star8=(R,r)=>Array.from({length:16},(_,i)=>{const a=i*tau/16+PI/2,q=i%2?r:(i%4?R*.68:R);return [q*cos(a),q*sin(a)]})
const star5=(R,r)=>Array.from({length:10},(_,i)=>{const a=i*tau/10+PI/2,q=i%2?r:R;return [q*cos(a),q*sin(a)]})
const moon=R=>[...Array.from({length:9},(_,i)=>{const a=PI/2+PI*i/8;return [R*cos(a),R*sin(a)]}),...Array.from({length:7},(_,i)=>{const a=PI*1.5-PI*(i+1)/8;return [R*.45*cos(a),R*sin(a)]})]
const gearPts=(R,n,d)=>Array.from({length:n*4},(_,i)=>{const a=i*tau/(n*4),q=(i%4<2)?R:R-d;return [q*cos(a),q*sin(a)]})
function gear(b,x,y,z,R,n,d,col,hub,th=.06){
 const small=R<.22
 b.slab(gearPts(R,small?6:Math.min(n,9),R*.24),th,x,y,z,{c:col});b.cyl(R*.45,th+.03,x,y,z,{c:hub,rx:PI/2,n:6})
 if(!small)for(let i=0;i<3;i++)b.box(R*.12,R*.9,.02,x,y,z-th/2-.024,{c:col,rz:i*PI/3})
}
// A flat two-faced-to-front leaf from its stalk, `len` long, turned `a` from upright.
function leaf(b,x,y,z,len,a,col,wid=.12,lift=.05){
 const ux=sin(a),uy=cos(a),px=uy,py=-ux,w=len*wid*2.6
 const p=(t,s,dz=0)=>[x+ux*len*t+px*w*s,y+uy*len*t+py*w*s,z-dz]
 const o=p(0,0),l=p(.45,-.5),r=p(.45,.5),m=p(.5,0,lift),e=p(1,0)
 const L=mix(col,'#ffffff',.16),R=mix(col,'#000000',.14)
 b.tri(o,m,l,{c:L});b.tri(l,m,e,{c:L});b.tri(o,r,m,{c:R});b.tri(m,r,e,{c:R})
}
function crystal(b,x,y,z,r,len,col,a=0,o={}){
 b.at(x,y,z,0,()=>b.lathe([[r*.7,0],[r,len*.65],[0,len]],0,0,0,{c:col,n:5,rz:a,...o}))
}

// ------------------------------------------------------------------ cornices (x from -W/2..W/2, top at h, at most .45 out)
function cornice(b,c,W,h,open=1){
 const bar=(hh,d,y,col,o={})=>b.box(W,hh,d,0,y,-d/2,{c:col,...o})
 const row=(sp,fn)=>{const n=Math.max(2,Math.round(W/sp/open));for(let i=0;i<n;i++)fn(-W/2+W*(i+.5)/n,W/n,i)}
 switch(c.k){
 case 'tide': bar(.12,.4,h-.06,c.metal,{bevel:.03});bar(.18,.26,h-.21,c.frame)
   row(.5,(x,p,i)=>b.slab([[-p/2,0],[p/2,0],[p*.3,-.1],[.03,-.15],[0,-.22],[-.03,-.15],[-p*.3,-.1]],.07,x,h-.3,-.29,{c:i%2?c.seat:mix(c.seat,'#8ff0e8',.35)}));break
 case 'star': bar(.1,.44,h-.05,c.metal);bar(.1,.36,h-.15,c.body);bar(.12,.28,h-.26,c.frame);row(.34,(x,p)=>b.box(.07,.17,.05,x,h-.4,-.24,{c:c.metal}));break
 case 'pipe': bar(.14,.34,h-.07,c.dark,{bevel:.03});b.cyl(.09,W,0,h-.28,-.3,{c:c.metal,rz:PI/2,n:8});b.cyl(.04,W,0,h-.45,-.22,{c:c.pop,rz:PI/2,n:6})
   for(const x of [-W*.3,W*.3]){b.cyl(.125,.08,x,h-.28,-.3,{c:c.bronze,rz:PI/2,n:8});b.box(.07,.34,.24,x+.14,h-.27,-.12,{c:c.deep})}break
 case 'dig': bar(.22,.34,h-.11,'#a3653a',{bevel:.04});row(.66,(x,p,i)=>{b.box(.14,.14,.14,x,h-.29,-.24,{c:'#6d4226'});if(i%2===0)for(const [dx,l,a] of [[-.08,.2,2.7],[.03,.3,PI],[.12,.16,3.6]])crystal(b,x+dx+p*.4,h-.2,-.22,.05,l,c.light,a)});break
 case 'yard': bar(.1,.34,h-.05,c.frame,{bevel:.03});for(const y of [h-.17,h-.34])bar(.05,.3,y,c.metal);row(.4,x=>b.box(.11,.3,.14,x,h-.26,-.1,{c:c.deep}));row(.55,(x,p,i)=>b.tri([x-p/2,h-.38,-.2],[x,h-.62,-.2],[x+p/2,h-.38,-.2],{c:i%2?'#e9d3a6':c.seat}));break
 case 'market': bar(.12,.3,h-.06,c.metal,{bevel:.03});row(.36,(x,p,i)=>{const col=i%2?'#f6e0b0':c.seat
     b.slab([[-p/2,.14],[p/2,.14],[p/2,-.05],[p*.3,-.12],[0,-.15],[-p*.3,-.12],[-p/2,-.05]],.04,x,h-.34,-.4,{c:col});b.box(p,.04,.34,x,h-.17,-.26,{c:col,rx:-.42})});break
 case 'clock': bar(.1,.4,h-.05,c.metal);bar(.14,.24,h-.17,c.frame);row(.95,(x,p,i)=>gear(b,x,h-.36,-.27,i%2?.13:.18,8,.04,i%2?c.bronze:c.metal,c.deep,.05));break
 case 'collect': bar(.11,.42,h-.055,c.metal,{bevel:.03});bar(.1,.2,h-.42,c.metal);bar(.28,.08,h-.24,c.deep);row(.3,(x,p)=>{for(const s of [-1,1])b.box(.03,.4,.03,x,h-.24,-.12,{c:c.bronze,rz:s*Math.atan2(p,.28)})});break
 case 'midway': bar(.16,.3,h-.08,c.seat,{bevel:.04});bar(.04,.34,h-.19,c.metal)
   b.bar(Array.from({length:9},(_,i)=>[-W/2+W*i/8,h-.27-.1*sin(PI*((i/8*2)%1)),-.36]),.012,{c:c.deep,n:4,smooth:false})
   for(let i=0;i<6;i++){const u=(i+.5)/6;b.ball(.055,-W/2+W*u,h-.32-.1*Math.abs(sin(tau*u)),-.36,{c:i%2?c.glow:c.pop,glow:true,detail:0})}break
 case 'paper': bar(.08,.4,h-.04,c.bronze,{bevel:.02});row(.42,(x,p)=>{const y=h-.08,z0=-.2,z1=-.38;for(const s of [-1,1]){const col=s<0?'#f3e2bd':'#c9ae84',q=[[x+s*p/2,y,z0],[x,y,z1],[x,y-.3,z1],[x+s*p/2,y-.22,z0]];const o=s<0?[0,1,2,3]:[0,3,2,1];b.tri(q[o[0]],q[o[1]],q[o[2]],{c:col});b.tri(q[o[0]],q[o[2]],q[o[3]],{c:col})}});bar(.05,.3,h-.36,'#e8482f');break
 case 'cloud': bar(.1,.34,h-.05,c.metal,{bevel:.03});row(.42/open,(x,p,i)=>{b.ball(p*.6,x,h-.22-(i%2)*.04,-.2,{c:i%2?c.frame:c.light,detail:1,s:[1,.72,.6]})});break
 case 'orchard': bar(.13,.3,h-.065,'#8a6a45',{bevel:.04});b.bar(Array.from({length:7},(_,i)=>[-W/2+W*i/6,h-.2-(i%2)*.1,-.3]),.035,{c:c.leaf,n:5,seg:14})
   row(.3,(x,p,i)=>leaf(b,x,h-.2-(i%3)*.04,-.33,.24+(i%3)*.06,PI+((i%3)-1)*.55,i%2?c.leaf2:c.leaf,.16));row(1.3,x=>b.ball(.07,x+.1,h-.4,-.34,{c:c.bloom,detail:0}));break
 case 'crew': bar(.16,.3,h-.08,c.metal,{bevel:.07});bar(.2,.2,h-.27,c.light);row(.6,(x,p)=>b.box(p*.5,.07,.03,x,h-.27,-.215,{c:c.body}));break
 default: bar(.14,.3,h-.07,c.light,{bevel:.04});b.cyl(.075,W,0,h-.27,-.22,{c:'#ff7583',rz:PI/2,n:8});b.cyl(.05,W,0,h-.43,-.16,{c:'#4cb6b0',rz:PI/2,n:6})
   row(1.2,x=>{b.box(.08,.4,.07,x,h-.34,-.035,{c:c.deep});b.box(.08,.06,.3,x,h-.37,-.16,{c:c.deep})})
 }
}
// A small crest that sits on an arch crown or a parapet. Radius r.
function crest(b,c,x,y,z,r){
 const d=.07
 switch(c.k){
 case 'tide': b.ball(r*.55,x,y,z,{c:c.pop,gem:true,s:[1,1.4,.6]});for(const s of [-1,1]){leaf(b,x+s*r*.3,y-r*.4,z,r*1.3,s*1.05,c.metal,.14);leaf(b,x+s*r*.2,y-r*.5,z+.01,r*1.2,s*1.9,c.bronze,.14)}break
 case 'star': for(const s of [-1,1])for(let i=0;i<3;i++)b.box(r*(1.5-i*.35),r*.2,d*.6,x+s*r*(1.5-i*.17),y+r*(.35-i*.3),z,{c:c.metal,rz:s*.12});b.slab(star8(r,r*.42),d,x,y,z,{c:c.pop,bevel:.012});break
 case 'pipe': b.ring(r*.75,r*.13,x,y,z,{c:c.pop,n:12,m:4});for(let i=0;i<3;i++)b.box(r*.13,r*1.5,d*.7,x,y,z,{c:c.pop,rz:i*PI/3});b.cyl(r*.24,d+.05,x,y,z,{c:c.metal,rx:PI/2,n:8});break
 case 'dig': for(const [dx,l,a,col] of [[0,1.5,0,c.pop],[-.4,1.05,.6,c.light],[.4,1.1,-.6,c.light]])crystal(b,x+dx*r,y-r*.5,z,r*.28,l*r,col,a);b.box(r*1.6,r*.3,d*2,x,y-r*.55,z,{c:c.bronze});break
 case 'yard': b.cyl(r*.75,d,x,y,z,{c:c.metal,rx:PI/2,n:10});b.cyl(r*.45,d+.03,x,y,z,{c:c.glow,glow:true,rx:PI/2,n:10});for(const s of [-1,1])b.box(r*1.3,r*.22,d,x+s*r*1.3,y,z,{c:c.seat,rz:s*.18});break
 case 'market': for(const [R,col,k] of [[r,c.metal,0],[r*.72,c.seat,1],[r*.42,c.pop,2]])b.cyl(R,d,x,y,z-.02*k,{c:col,rx:PI/2,n:12});for(const s of [-1,1])leaf(b,x,y+r*.8,z-.02,r*.9,s*.9,c.leaf2,.18);break
 case 'clock': gear(b,x,y,z,r,10,.04,c.metal,c.deep,d);b.slab(moon(r*.55),.03,x,y,z-d/2-.04,{c:c.glow,glow:true,rz:-.35});break
 case 'collect': b.cyl(r*.8,d,x,y,z,{c:c.metal,rx:PI/2,n:12,s:[1,1,1.25]});b.cyl(r*.55,d+.03,x,y,z,{c:c.seat,rx:PI/2,n:12,s:[1,1,1.3]});b.ball(r*.25,x,y,z-d,{c:c.glow,glow:true,detail:0});for(const s of [-1,1])b.ball(r*.2,x,y+s*r*1.15,z,{c:c.metal,detail:0});break
 case 'midway': for(let i=0;i<7;i++){const a=-1.35+i*.45;b.slab([[0,0],[-r*.22,r*1.25],[r*.22,r*1.25]],d*.6,x,y-r*.5,z+(i%2)*.012,{c:i%2?c.seat:c.metal,rz:a})}b.ball(r*.3,x,y-r*.45,z-.04,{c:c.glow,glow:true,detail:0});break
 case 'paper': b.slab(star5(r,r*.45),d,x,y,z,{c:'#e8482f',bevel:.012});b.slab(star5(r*.5,r*.22),.02,x,y,z-d/2-.02,{c:'#f3e2bd'});break
 case 'cloud': b.slab(moon(r),d,x,y,z,{c:c.glow,glow:true,rz:-.3});for(const [dx,R] of [[.55,.5],[1,.34]])b.ball(R*r,x+dx*r,y-r*.6,z,{c:c.light,detail:1,s:[1,.7,.45]});break
 case 'orchard': b.ball(r*.55,x,y+r*.1,z,{c:c.bloom,detail:1,s:[.85,1.25,.6]});for(const s of [-1,1]){leaf(b,x,y-r*.6,z-.02,r*1.6,s*1.15,c.leaf2,.18);leaf(b,x,y-r*.5,z,r*1.2,s*.5,c.leaf,.18)}break
 case 'crew': b.box(r*1.8,r*1.8,d,x,y,z,{c:c.metal,bevel:.04});b.cyl(r*.55,d,x,y,z-.03,{c:c.light,rx:PI/2,n:10});break
 default: b.box(r*2.4,r*.9,d,x,y,z,{c:'#ffb845',bevel:.02});for(const s of [-1,1])b.box(r*.25,r*1.05,.02,x+s*r*.5,y,z-d/2-.02,{c:c.deep,rz:-.5})
 }
}
// Trim line round an opening, following the arch and dropping down both jambs.
function trim(b,c,pts,y0,z,r=.038,col=c.metal,glow=false){
 let P=[[pts[0][0],y0],...pts,[pts.at(-1)[0],y0]].map(([x,y])=>new T.Vector2(x,y))
 P=P.filter((p,i)=>!i||p.distanceTo(P[i-1])>.012)
 const n=P.length, dir=i=>P[i+1].clone().sub(P[i]).normalize(), L=[], R=[]
 for(let i=0;i<n;i++){const e=dir(Math.max(0,i-1)),f=dir(Math.min(n-2,i)),m=new T.Vector2(-e.y-f.y,e.x+f.x).normalize(),k=r/Math.max(.55,m.dot(new T.Vector2(-f.y,f.x)))
   L.push(P[i].clone().addScaledVector(m,k));R.push(P[i].clone().addScaledVector(m,-k))}
 // local z is north, so the face we see is the lower z
 const f=z-r, k=z+r, at=(v,zz)=>[v.x,v.y,zz], out=[]
 for(let i=0;i<n-1;i++){const a=L[i],bb=L[i+1],cc=R[i+1],d=R[i]
   out.push(at(d,f),at(cc,f),at(bb,f),at(d,f),at(bb,f),at(a,f))
   out.push(at(a,f),at(bb,f),at(bb,k),at(a,f),at(bb,k),at(a,k))
   out.push(at(cc,f),at(d,f),at(d,k),at(cc,f),at(d,k),at(cc,k))}
 b.tri(...out,{c:col,glow})
}
// Wall face with an arched hole: from y0 up to yt, spanning +-bw.
function spandrel(b,pts,bw,y0,yt,depth,z,col){
 const l=pts[0][0],r=pts.at(-1)[0]
 b.slab([[-bw,y0],[l,y0],...pts,[r,y0],[bw,y0],[bw,yt],[-bw,yt]],depth,0,0,z,{c:col})
}
const head=(c,hw,top,sill)=>{const s=top-Math.min(RISE[c.k]*hw,(top-sill)*.55);return {s,pts:ARCH[c.k](hw,s,top)}}

// ------------------------------------------------------------------ toys (stand on y, about .2-.34 tall)
const TOYS=['#ff8fb0','#5ff0e0','#ffd24a','#b4f53a','#ff7a4d','#c98bff','#fff1c4','#4cb6ff','#e8482f']
function toy(b,n,x,y,z,s,a,d){
 const eye=(dx,dy,r=.026)=>{const u=x+dx*s,v=y+dy*s,q=z-.1*s,w=r*.6*s,h=r*.9*s;b.tri([u-w,v,q],[u+w,v,q],[u,v+h,q],{c:'#140c22'});b.tri([u-w,v,q],[u,v-h,q],[u+w,v,q],{c:'#140c22'})}
 const turned=(pts,o={})=>b.lathe(pts,x,y,z,{n:6,s,...o})
 switch(n){
 case 0: b.ball(.1*s,x,y+.09*s,z,{c:a,detail:0,s:[1.05,.95,.9]});b.ball(.082*s,x,y+.22*s,z,{c:a,detail:0,s:[1.25,.9,1]})
   for(const [k,h] of [[-1,.1],[1,.14]]){b.tri([x+k*.02*s,y+.27*s,z],[x+k*.06*s,y+.27*s,z],[x+k*(.05+h*.4)*s,y+(.27+h)*s,z],{c:d});b.tri([x+k*.02*s,y+.27*s,z],[x+k*(.05+h*.4)*s,y+(.27+h)*s,z],[x+k*.06*s,y+.27*s,z],{c:d});b.ball(.024*s,x+k*(.05+h*.4)*s,y+(.27+h)*s,z,{c:d,gem:true})}
   eye(-.035,.23);eye(.035,.23);break
 case 1: turned([[0,0],[.11,.01],[.1,.08],[.075,.09],[.07,.16],[.04,.17],[0,.25]],{c:[a,d]});break
 case 2: b.box(.2*s,.17*s,.14*s,x,y+.085*s,z,{c:a});b.box(.045*s,.176*s,.146*s,x,y+.088*s,z,{c:d});for(const k of [-1,1])b.tri([x,y+.172*s,z],[x+k*.09*s,y+.23*s,z],[x+k*.05*s,y+.172*s,z-.01],{c:d});break
 case 3: turned([[0,0],[.085,.01],[.1,.14],[.05,.22],[.06,.29],[0,.29]],{c:[d,a]});break
 case 4: turned([[0,.03],[.06,.04],[.065,.22],[0,.36]],{c:[a,'#fff1c4']});for(const k of [-1,1])b.slab([[0,0],[k*.08,-.02],[0,.13]].map(([p,q])=>[p*s,q*s]),.02,x+k*.055*s,y+.02*s,z,{c:d});break
 case 5: turned([[0,0],[.12,.02],[.12,.1],[.08,.18],[0,.2]],{c:a});eye(-.04,.1,.035);eye(.04,.1,.035);b.ball(.035*s,x,y+.23*s,z,{c:d,gem:true});break
 case 6: b.slab([[-.15,.07],[.15,.07],[.09,0],[-.09,0]].map(([p,q])=>[p*s,q*s]),.11*s,x,y,z,{c:a});b.box(.012,.2*s,.012,x,y+.17*s,z,{c:'#e2ac4f'});b.tri([x+.015,y+.11*s,z],[x+.13*s,y+.12*s,z],[x+.015,y+.29*s,z],{c:d});break
 default: b.box(.15*s,.15*s,.12*s,x,y+.075*s,z,{c:a});b.box(.12*s,.11*s,.11*s,x+.015*s,y+.205*s,z,{c:d,ry:.45})
 }
}
function shelfRow(b,R,x0,x1,y,z,max=4,scale=1){
 const n=Math.max(2,Math.min(max,Math.floor((x1-x0)/.34)))
 for(let i=0;i<n;i++){
   const x=x0+(x1-x0)*(i+.5)/n+(R()-.5)*.06, kind=R()*8|0, a=TOYS[R()*TOYS.length|0]; let d=TOYS[R()*TOYS.length|0]; if(d===a)d='#2a1d3d'
   toy(b,kind,x,y,z,(.88+R()*.4)*scale,a,d)
 }
}

// ------------------------------------------------------------------ bay furniture shared by the wall kinds
const seedOf=c=>Object.keys(LANDS).indexOf(c.k)*13+3
const topOf=h=>Math.min(h-.62,3.45)
function base(b,c,W,h,back=c.body){
 b.box(W,h-.04,.03,0,(h-.04)/2,-.015,{c:[back,mix(back,c.deep,.25)]})
 b.box(W,.16,.36,0,.08,-.18,{c:c.deep});b.box(W,.2,.3,0,.26,-.15,{c:c.body});b.box(W,.045,.33,0,.38,-.165,{c:c.metal})
 cornice(b,c,W,h)
}
// Plain stretch of wall above an opening, when the wall is tall: a clerestory panel with a lamp.
function upper(b,c,W,h,y){
 const room=h-.55-y; if(room<.5)return
 const hw=W/2-.3,{pts}=head(c,hw*.7,y+room-.08,y+.12)
 b.box(W-.24,.08,.16,0,y+.06,-.08,{c:c.frame,bevel:.02})
 trim(b,c,pts,y+.14,-.06,.03,c.bronze);crest(b,c,0,y+room*.42,-.08,Math.min(.24,room*.22))
}

// ------------------------------------------------------------------ the six wall kinds
// The back of a lit case: a warm pool behind the large piece, darker towards the rim. Mean light stays that of a plain ramp.
function glowBack(b,c,hw,sill,s,top,x,y){
 const z=-.042,X=[-hw,(x-hw)*.5,x,(x+hw)*.5,hw],Y=[sill,(sill+y)*.5,y,(y+s)*.5,s,top].sort((a,b)=>a-b)
 for(let i=0;i<4;i++)for(let j=0;j<5;j++){const p=[X[i],Y[j],z],q=[X[i+1],Y[j],z],r=[X[i+1],Y[j+1],z],t=[X[i],Y[j+1],z];b.tri(p,r,t,p,q,r,{c:c.glow,glow:true})}
 const low=new T.Color(mix(c.dark,c.glow,.12)),mid=new T.Color(mix(c.dark,c.glow,.34)),high=new T.Color(mix(c.dark,c.glow,.62)),dark=new T.Color(c.dark),warm=new T.Color(c.glow),o=new T.Color()
 const ramp=v=>v<s?o.copy(low).lerp(mid,(v-sill)/(s-sill)):o.copy(mid).lerp(high,(v-s)/(top-s))
 return g=>{const P=g.glow.attributes.position.array,C=g.glow.attributes.color.array,at=[]
  for(let i=0;i<P.length;i+=3)if(Math.abs(-P[i+2]-z)<1e-4)at.push(i)
  const light=()=>{let n=0,m=0;for(let k=0;k<at.length;k+=3){const [i,j,q]=at.slice(k,k+3),A=Math.abs((P[j]-P[i])*(P[q+1]-P[i+1])-(P[q]-P[i])*(P[j+1]-P[i+1]));n+=A;for(const v of[i,j,q])m+=A*(.2126*C[v]+.7152*C[v+1]+.0722*C[v+2])/3}return m/n}
  for(const i of at){ramp(P[i+1]).toArray(C,i)}const want=light()
  for(const i of at){const d=Math.min(1,Math.hypot((P[i]-x)/(hw*1.15),(P[i+1]-y)/((top-sill)*.72))),k=1-d*d*(3-2*d);ramp(P[i+1]).lerp(dark,.62*(1-k)).lerp(warm,.4*k).toArray(C,i)}
  const f=want/light();for(const i of at)for(let k=0;k<3;k++)C[i+k]*=f}
}
function niche(b,c,W,h,v,_,n=v){
 const R=rng(v*31+seedOf(c)+(W*10|0)), hw=W/2-.27, sill=.52, top=topOf(h), {s,pts}=head(c,hw,top,sill)
 const rows=(s+(top-s)*.35-sill)/3<.42?2:3, gap=(s+(top-s)*.35-sill)/rows, own=goodsFor(c.k,n,rows)
 const tall=i=>own?(i===own.row?1.2:rows<3?.8:.9):1, at=i=>{let y=sill+.03;for(let k=0;k<i;k++)y+=gap*tall(k);return y}   // the large piece has the tallest shelf
 base(b,c,W,h,c.deep)
 const paint=glowBack(b,c,hw,sill,s,top,own?own.x*hw:0,at(own?own.row:1)+gap*.5)
 spandrel(b,pts,W/2-.06,sill,Math.min(h-.3,top+.22),.24,-.17,[c.body,c.frame])
 trim(b,c,pts,sill,-.305,.04,c.metal)
 b.box(2*hw+.14,.09,.34,0,sill-.02,-.17,{c:c.frame,bevel:.02})
 for(let i=0;i<rows;i++){const y=at(i)
   if(i){b.box(2*hw,.045,.22,0,y,-.145,{c:c.frame});b.box(2*hw,.03,.02,0,y,-.258,{c:c.metal})
     b.box(2*hw-.2,.02,.03,0,y-.034,-.22,{c:c.glow,glow:true})}
   if(own)goods(b,c.k,n,i,{hw:hw-.06,y:y+(i?.022:0),rows,room:i===rows-1?Math.min(gap*tall(i),top-.42-y):gap*tall(i)-(i?.07:.05),z:-.15,c})
   else shelfRow(b,R,-hw+.05,hw-.05,y+(i?.022:.03),-.17,i===1?2:3,clamp(gap/.48,.95,1.45))
 }
 const ly=top-.3
 b.box(.014,top-ly,.014,0,(top+ly)/2,-.15,{c:c.bronze});cup(b,c,0,ly,-.15,.1)
 if(v===1)crest(b,c,0,Math.min(h-.5,top+.07),-.32,.13)
 upper(b,c,W,h,top+.26)
 return paint
}
function shop(b,c,W,h,v,story=false){
 const R=rng(v*17+seedOf(c)+(W*10|0)), hw=W/2-.24, sill=.78, top=Math.min(h-1.05,2.85), {s,pts}=head(c,hw,top,sill+.6)
 base(b,c,W,h,c.deep)
 if(!story)b.box(2*hw,top-sill,.012,0,(sill+top)/2,-.036,{c:[mix(c.dark,c.glow,.08),mix(c.dark,c.glow,.5)],glow:true})
 spandrel(b,pts,W/2-.06,sill,top+.14,.26,-.19,[c.body,c.frame])
 trim(b,c,pts,sill,-.335,.045,c.metal)
 // deep sill on two brackets
 b.box(2*hw+.3,.11,.42,0,sill,-.21,{c:c.frame,bevel:.03});b.box(2*hw+.22,.03,.02,0,sill-.075,-.4,{c:c.metal})
 for(const k of [-1,1])b.slab([[0,0],[0,-.26],[-.09,0]],.08,k*(hw-.12),sill-.05,-.27,{c:c.bronze,ry:PI/2})
 b.box(2*hw-.36,.3,.03,0,.57,-.31,{c:c.mid,bevel:.008});crest(b,c,0,.57,-.34,.085)
 // the stage: a story from windows.mjs, or a stepped plinth holding one hero toy between two smaller sets
 if(!story){
 b.cyl(.34,.1,0,sill+.1,-.17,{c:c.seat,n:10,s:[1,1,.55]});b.cyl(.23,.11,0,sill+.2,-.17,{c:c.metal,n:10,s:[1,1,.65]})
 toy(b,[0,5,4][v%3],0,sill+.26,-.17,2.2,TOYS[(v*2)%9],TOYS[(v*2+4)%9])
 for(const k of [-1,1]){b.box(hw*.5,.12+(k>0?.12:0),.2,k*hw*.66,sill+.11+(k>0?.06:0),-.15,{c:c.seatd,bevel:.02});shelfRow(b,R,k*hw*.66-hw*.28,k*hw*.66+hw*.28,sill+.17+(k>0?.12:0),-.15,2,1.35)}
 }
 // glazing: two thin glints, so the stage stays clear
 for(const [x,w] of [[-hw*.72,.11],[-hw*.5,.045]]){const q=[[x,sill+.1,-.29],[x+w,sill+.1,-.29],[x+w+.3,s-.04,-.29],[x+.3,s-.04,-.29]];b.tri(q[0],q[1],q[2],{c:'#e6f6ff',glass:true});b.tri(q[0],q[2],q[3],{c:'#e6f6ff',glass:true})}
 if(!story)b.box(2*hw,.035,.035,0,s,-.29,{c:c.metal});if(!story)for(const k of [-1,1])b.box(.035,s-sill,.035,k*hw*.36,(s+sill)/2,-.29,{c:c.metal})
 // header board, blank for the sign system
 const hy=(top+.2+h-.55)/2, hh=Math.min(.55,h-.6-top-.16)
 if(hh>.2){b.box(W-.5,hh,.1,0,hy,-.09,{c:c.metal,bevel:.02});b.box(W-.62,hh-.1,.04,0,hy,-.165,{c:c.deep});for(const k of [-1,1])b.ball(.055,k*(W/2-.19),hy,-.17,{c:c.pop,gem:true})}
}
// Which habits each land grows: broad pads, arching fronds, trailing strands, rosettes, crystals, puffs, blades.
const PLANTS={tide:['blade','pad','strand'],star:['pad','frond','rosette'],pipe:['pad','strand','pad'],dig:['crystal','rosette','crystal'],yard:['rosette','blade','rosette'],market:['pad','frond','strand'],
 clock:['frond','strand','blade'],collect:['pad','frond','strand'],midway:['frond','rosette','strand'],paper:['rosette','blade','pad'],cloud:['puff','strand','puff'],orchard:['pad','frond','strand'],crew:['pad','rosette','frond'],under:['pad','strand','frond']}
function plant(b,c,R,x,y,how,col){
 const z=-.11-R()*.09
 switch(how){
 case 'pad': for(let k=0;k<4;k++){const a=R()*tau,px=x+(R()-.5)*.28,py=y+(R()-.5)*.24,q=z-k*.018,r=.08+R()*.06
     b.slab([[0,r*1.25],[r*.85,r*.35],[r*.6,-r*.7],[0,-r*.95],[-r*.6,-r*.7],[-r*.85,r*.35]],.015,px,py,q,{c:k%2?col:mix(col,'#000000',.18),rz:(R()-.5)*1.6,rx:-.3})}break
 case 'frond': for(const k of [-1,0,1]){const bx=x+k*.04,ex=x+k*(.22+R()*.08),ey=y+(k?-.04:.24),mx=x+k*.14,my=y+.2
     let px=bx,py=y-.08;for(let i=1;i<=3;i++){const t=i/3,qx=(1-t)*(1-t)*bx+2*(1-t)*t*mx+t*t*ex,qy=(1-t)*(1-t)*(y-.08)+2*(1-t)*t*my+t*t*ey,a=Math.atan2(qx-px,qy-py),len=.15-t*.07
       for(const s of [-1,1])leaf(b,qx,qy,z-.02,len,a+s*1.1,s<0?col:mix(col,'#000000',.15),.16,.02);px=qx;py=qy}
     leaf(b,px,py,z-.02,.09,k*1.3,col,.16,.02)}break
 case 'strand': for(let k=0;k<2;k++){const sx=x+(k-.5)*.16+(R()-.5)*.05,n=3+(R()*3|0);let py=y+.14
     for(let i=0;i<n;i++){const px=sx+sin(i*1.7+k)*.035;leaf(b,px,py,z-.01*k,.11-.008*i,PI+(i%2?.8:-.8),i%2?col:mix(col,'#ffffff',.14),.26,.02);py-=.075}}break
 case 'rosette': for(let k=0;k<6;k++)leaf(b,x,y,z,.19,k*tau/6+.2,k%2?col:mix(col,'#ffffff',.16),.2,.07)
   for(let k=0;k<4;k++)leaf(b,x,y,z-.05,.11,k*tau/4,mix(col,'#ffffff',.28),.2,.07);break
 case 'blade': for(let k=0;k<5;k++)leaf(b,x+(k-2.5)*.04,y-.16,z-(k%2)*.02,.3+R()*.18,(k-2.5)*.16+(R()-.5)*.2,k%2?col:mix(col,'#000000',.2),.07,.03);break
 case 'crystal': for(let k=0;k<4;k++)crystal(b,x+(R()-.5)*.16,y-.08,z+.03,.045+R()*.035,.17+R()*.2,[c.light,c.pop,c.mid,c.light][k],(k-1.5)*.5);break
 default: for(const [dx,dy,r] of [[0,0,.13],[-.13,-.04,.09],[.13,-.03,.1],[.04,.09,.08]])b.ball(r,x+dx,y+dy,z+.03,{c:dy>0?c.bloom:mix(col,'#ffffff',.2),detail:1,s:[1,.85,.55]})
 }
}
function living(b,c,W,h,v){
 const R=rng(v*7+11), top=Math.min(h-.62,3.3), y0=.62, x0=-W/2+.18, x1=-x0
 base(b,c,W,h,c.deep)
 // trough
 b.box(W-.2,.26,.34,0,.5,-.22,{c:c.frame,bevel:.04});b.box(W-.26,.04,.28,0,.645,-.22,{c:'#2a1a22'})
 // felt wall with staggered planting pockets
 b.box(W-.28,top-y0,.06,0,(y0+top)/2,-.06,{c:mix(c.leaf,'#05060a',.55)})
 const cols=W>2.7?4:3,rows=3,dx=(x1-x0)/cols,dy=(top-y0-.1)/rows
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=x0+dx*(i+.5+(j%2?.2:-.2))+(R()-.5)*.14, y=y0+dy*(j+.5)+(R()-.5)*.14, pick=(R()*5|0)
   const col=[c.leaf,c.leaf2,mix(c.leaf,c.leaf2,.5),c.leaf2,mix(c.leaf2,'#ffffff',.18)][R()*5|0]
   b.at(x,y,0,0,()=>plant(b,c,R,0,0,PLANTS[c.k][pick%3],col),1.45)
   if((i*3+j*2+v)%6===0){const fx=x+(R()-.5)*.2,fy=y-.08;for(let k=0;k<5;k++)leaf(b,fx,fy,-.24,.11,k*tau/5+i,c.bloom,.24,.03);b.ball(.035,fx,fy,-.27,{c:c.glow,glow:true,detail:0})}
 }
 for(let i=0;i<5;i++)b.ball(.17+R()*.1,x0+(x1-x0)*R(),y0+.1+(top-y0-.3)*R(),-.085,{c:mix(c.leaf,i%2?c.leaf2:'#05060a',.3),detail:0,s:[1.35,1,.4]})
 // drip rail with droplets
 b.cyl(.04,W-.24,0,top+.1,-.3,{c:c.metal,rz:PI/2,n:6})
 for(const k of [-1,1])b.box(.06,.06,.3,k*(W/2-.22),top+.1,-.16,{c:c.bronze})
 for(let i=0;i<4;i++){const x=x0+(x1-x0)*(i+.5)/4;b.cyl(.018,.05,x,top+.04,-.3,{c:c.bronze,n:5});b.ball(.02,x,top-.08-R()*.18,-.3,{c:'#9fe8ff',glow:true,gem:true,s:[1,1.9,1]})}
 upper(b,c,W,h,top+.22)
}
const UP=new T.Vector3(0,1,0)
// Tilt for a cylinder lying from p to q (local x, y, back).
const along=(p,q)=>{const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP,new T.Vector3(q[0]-p[0],q[1]-p[1],p[2]-q[2]).normalize()),'YXZ');return {rx:e.x,ry:e.y,rz:e.z}}
const pipeRun=(b,pts,r,col,flange)=>{for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],m=p.map((v,k)=>(v+q[k])/2),turn=along(p,q),len=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
   b.cyl(r,len,...m,{c:col,n:8,open:true,...turn});b.cyl(r*1.4,r*.8,...m,{c:flange,n:8,...turn})}
 for(let i=1;i<pts.length-1;i++)b.ball(r*1.18,...pts[i],{c:col,detail:0})}
const lantern=(b,c,x,y,z,r=.1)=>cup(b,c,x,y,z,r*1.5,[c.bronze,c.metal])
function works(b,c,W,h,v){
 const top=Math.min(h-.62,3.3), x=W/2-.3
 base(b,c,W,h,c.body)
 b.box(W-.24,top-.42,.04,0,(top+.42)/2,-.05,{c:[c.deep,mix(c.dark,c.mid,.55)]})
 for(const [px,py] of [[-x+.05,.55],[x-.05,.55],[-x+.05,top-.12],[x-.05,top-.12]])b.cyl(.035,.04,px,py,-.085,{c:c.bronze,rx:PI/2,n:6})
 switch(c.k){
 case 'tide': // a bucket wheel lifting water between two copper risers
   b.ring(.68,.045,0,1.65,-.22,{c:c.metal,n:20,m:4});b.ring(.34,.03,0,1.65,-.22,{c:c.bronze,n:14,m:4})
   for(let i=0;i<10;i++){const a=i*tau/10+v*.2;b.box(.03,.68,.03,.34*cos(a),1.65+.34*sin(a),-.21,{c:c.bronze,rz:a-PI/2});b.lathe([[.0,0],[.08,.04],[.1,.16]],.7*cos(a),1.56+.7*sin(a),-.27,{c:c.seat,n:6})}
   b.cyl(.12,.2,0,1.65,-.22,{c:c.pop,rx:PI/2,n:8})
   b.lathe([[.3,0],[.42,.1],[.46,.3],[.4,.32]],0,.4,-.18,{c:c.frame,n:8,s:[1.9,1,.5]});b.box(1.55,.02,.34,0,.68,-.18,{c:'#39d8e6',glow:true})
   for(const k of [-1,1])pipeRun(b,[[k*x,.45,-.18],[k*x,top-.45,-.18],[k*(x-.45),top-.1,-.2],[k*.15,top-.1,-.2]],.055,c.metal,c.bronze);break
 case 'star': // pneumatic post tubes with capsules
   for(const [y,k] of [[top-.4,1],[1.35,-1]]){b.cyl(.17,W-.3,0,y,-.24,{c:'#bfe8ff',glass:true,rz:PI/2,n:10,open:true})
     for(const u of [-.7,0,.7]){b.cyl(.19,.08,u*x,y,-.24,{c:c.metal,rz:PI/2,n:10});b.box(.08,.1,.14,u*x,y-.2,-.1,{c:c.bronze})}
     b.cyl(.11,.34,k*x*.34,y,-.24,{c:c.pop,rz:PI/2,n:8});for(const s of [-1,1])b.cyl(.125,.06,k*x*.34+s*.17,y,-.24,{c:c.seatd,rz:PI/2,n:8})}
   pipeRun(b,[[x,top-.4,-.22],[x,1.35,-.22]],.11,c.metal,c.bronze)
   b.box(.7,.56,.2,-.2,2.05,-.17,{c:c.seat,bevel:.05});for(let i=0;i<3;i++){b.cyl(.07,.04,-.42+i*.22,2.15,-.29,{c:'#fff1c4',rx:PI/2,n:8});b.box(.015,.07,.01,-.42+i*.22,2.17,-.316,{c:c.deep,rz:i-1})}
   b.box(.5,.05,.06,-.2,1.92,-.29,{c:c.metal});b.box(.6,.45,.3,-.2,.65,-.2,{c:c.metal,bevel:.06});b.box(.4,.06,.02,-.2,.74,-.36,{c:c.deep});break
 case 'pipe': {
   pipeRun(b,[[-x,.4,-.26],[-x,2.35,-.26],[-.15,2.35,-.26],[-.15,top-.14,-.26],[x+.2,top-.14,-.26]],.13,c.metal,c.bronze)
   pipeRun(b,[[x,.4,-.18],[x,1.15,-.18],[.05,1.15,-.18],[.05,1.75,-.18],[x+.2,1.75,-.18]],.085,c.bronze,c.metal)
   b.ring(.27,.035,-x+.0,1.35,-.43,{c:c.pop,n:14,m:4});for(let i=0;i<3;i++)b.box(.035,.52,.03,-x,1.35,-.43,{c:c.pop,rz:i*PI/3+v});b.cyl(.06,.2,-x,1.35,-.36,{c:c.deep,rx:PI/2,n:6})
   b.cyl(.2,.09,.42,2.3,-.12,{c:c.metal,rx:PI/2,n:10});b.cyl(.16,.11,.42,2.3,-.12,{c:'#fff1c4',rx:PI/2,n:10});b.box(.02,.14,.01,.45,2.34,-.19,{c:'#c0392b',rz:-.7})
   lantern(b,c,.5,1.42,-.2,.09);for(let i=0;i<3;i++)b.ball(.03+i*.008,-.15,1.98-i*.22,-.3,{c:c.pop,glow:true,gem:true,s:[1,1.7,1]})
   break}
 case 'dig': {
   for(const k of [-1,1])b.box(.16,top-.4,.18,k*x,(top+.4)/2,-.17,{c:'#a3653a',bevel:.03})
   b.box(2*x+.3,.2,.24,0,top-.16,-.19,{c:'#a3653a',bevel:.04});for(const k of [-1,1])b.box(.13,.9,.14,k*(x-.3),top-.52,-.17,{c:'#6d4226',rz:k*.75})
   // ore tub on rails, heaped with crystal
   b.box(2*x,.05,.07,0,.44,-.3,{c:c.metal})
   b.slab([[-.55,.5],[.55,.5],[.44,0],[-.44,0]],.3,.1,.62,-.22,{c:'#6d4226',bevel:.02});for(const u of [-.4,.4]){b.box(.06,.52,.34,.1+u,.86,-.22,{c:c.bronze,rz:-u*.22});b.cyl(.13,.34,.1+u*.82,.55,-.22,{c:c.deep,rx:PI/2,n:8})}
   const R=rng(v+2);for(let i=0;i<9;i++)crystal(b,-.3+i*.1,1.08,-.22+(i%2)*.06,.06+R()*.035,.2+R()*.26,[c.light,c.pop,c.mid][i%3],(R()-.5)*1.1)
   lantern(b,c,-.55,2.25,-.22,.11);b.box(.015,top-2.5,.015,-.55,(top+2.35)/2,-.22,{c:c.deep})
   for(const [u,y,k] of [[.45,1.9,1],[.6,2.3,.7],[-.1,2.0,.55]])for(const a of [-.7,0,.65])crystal(b,u,y,-.11,.07*k,.34*k,a?c.mid:c.light,a)
   break}
 case 'yard': {
   for(const y of [1.0,2.0]){b.box(W-.3,.06,.12,0,y,-.2,{c:c.metal});for(let i=0;i<5;i++)b.box(.1,.22,.06,-x+i*x/2,y-.04,-.1,{c:'#6d4226'})}
   for(const [u,y,r] of [[-x*.5,1.35,.3],[x*.35,2.33,.28]]){b.ring(r,.06,u,y,-.24,{c:c.frame,n:14,m:5});b.ring(r*.8,.025,u,y,-.24,{c:c.metal,n:14,m:4});for(let i=0;i<4;i++)b.box(.05,r*1.7,.05,u,y,-.24,{c:c.metal,rz:i*PI/4});b.cyl(.08,.14,u,y,-.27,{c:c.seat,rx:PI/2,n:8})}
   b.box(.66,.08,.05,0,1.72,-.3,{c:c.bronze,rz:.82})
   for(const k of [-1,1]){b.cyl(.085,.24,x*.62+k*.18,.62,-.24,{c:c.metal,rx:PI/2,n:8});b.cyl(.14,.07,x*.62+k*.18,.62,-.38,{c:c.seat,rx:PI/2,n:10})}
   b.box(.62,.24,.2,x*.62,.62,-.14,{c:c.seatd,bevel:.03})
   for(let i=0;i<7;i++){const u=-x+i*x/3;b.tri([u-.13,top-.14,-.11],[u,top-.46,-.11],[u+.13,top-.14,-.11],{c:i%2?'#e9d3a6':c.pop})}b.box(W-.3,.02,.02,0,top-.13,-.11,{c:c.deep});break}
 case 'market': { // rope hoist with baskets of fruit
   b.cyl(.04,W-.3,0,top-.14,-.22,{c:c.bronze,rz:PI/2,n:6})
   for(const [u,y] of [[-x*.55,1.85],[x*.05,1.05],[x*.65,1.5]]){b.ring(.13,.03,u,top-.14,-.22,{c:c.metal,n:10,m:4});b.box(.018,top-.14-y-.34,.018,u,(top-.14+y+.34)/2,-.22,{c:'#e9d3a6'})
     for(const k of [-1,1])b.box(.014,.46,.014,u+k*.13,y+.14,-.22,{c:'#e9d3a6',rz:k*.55})
     b.lathe([[.1,0],[.22,.05],[.29,.2],[.3,.24],[.25,.24]],u,y-.3,-.22,{c:c.metal,n:8,s:[1,1,.75]})
     for(let i=0;i<5;i++)b.ball(.09,u-.16+i*.08,y-.02+(i%2)*.07,-.24+(i%3)*.03,{c:[c.pop,'#ffb845','#ff7583','#86c95d'][i%4],detail:0})}
   break}
 case 'clock': {
   gear(b,-x*.38,1.3,-.2,.6,12,.08,c.metal,c.deep,.09);gear(b,x*.45,2.02,-.15,.42,10,.07,c.bronze,c.deep,.08);gear(b,x*.6,1.0,-.24,.26,8,.05,c.metal,c.bronze,.07)
   b.box(.04,1.0,.02,.0,top-.62,-.3,{c:c.metal,rz:.25});b.cyl(.14,.05,-.13,top-1.12,-.3,{c:c.glow,glow:true,rx:PI/2,n:10});break}
 case 'collect': { // the archive's drawers and a turned winding wheel
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){const u=-x+.22+i*.38,y=.68+j*.4;b.box(.34,.35,.16,u,y,-.12,{c:(i+j+v)%4?'#62412f':'#7a4f34',bevel:.02});b.ball(.028,u,y-.04,-.23,{c:c.metal,detail:0});b.box(.12,.05,.01,u,y+.08,-.21,{c:'#e9d3a6'})}
   b.ring(.42,.045,x*.5,1.8,-.24,{c:c.metal,n:16,m:5});for(let i=0;i<6;i++){const a=i*PI/3;b.cyl(.022,.42,x*.5+.21*cos(a),1.8+.21*sin(a),-.22,{c:c.bronze,rz:a-PI/2,n:5});b.ball(.055,x*.5+.47*cos(a),1.8+.47*sin(a),-.24,{c:c.metal,detail:0})}
   pipeRun(b,[[x*.5,2.3,-.14],[x*.5,top-.2,-.14],[-x,top-.2,-.14]],.03,c.metal,c.bronze);for(const u of [-.6,-.1])toy(b,(v+u*10|0)%2?3:5,u,2.2,-.16,1.1,TOYS[(v+3)%9],c.seat);b.box(1.2,.05,.24,-.4,2.18,-.14,{c:'#62412f'});break}
 case 'midway': {
   b.cyl(.55,.3,-x*.35,1.3,-.2,{c:c.seat,rx:PI/2,n:12});for(const r of [.55,.4])b.ring(r,.04,-x*.35,1.3,-.36,{c:c.metal,n:16,m:4});for(let i=0;i<8;i++){const a=i*PI/4;b.ball(.045,-x*.35+.47*cos(a),1.3+.47*sin(a),-.38,{c:i%2?c.glow:c.pop,glow:true,detail:0})}
   b.slab(star8(.24,.09),.05,-x*.35,1.3,-.38,{c:'#e9d3a6'})
   for(let i=0;i<4;i++){const u=.2+i*.2;b.cyl(.07,top-1.1-i*.22,u,(top+.5-i*.22)/2,-.16,{c:i%2?c.metal:c.seatd,n:8});b.ball(.095,u,top-.54-i*.22,-.16,{c:i%2?c.pop:c.glow,glow:true,detail:0})}
   b.box(.9,.34,.22,.5,.68,-.18,{c:c.bronze,bevel:.04})
   b.bar([[-x,2.45,-.2],[-.4,2.0,-.3],[.1,2.3,-.3],[.5,.85,-.3]],.03,{c:c.deep,n:5,seg:14});break}
 case 'paper': { // print rollers feeding a long sheet
   for(const [y,col] of [[top-.3,'#f3e2bd'],[1.05,'#e8482f']]){b.cyl(.22,2*x-.2,0,y,-.23,{c:col,rz:PI/2,n:10});for(const k of [-1,1]){b.cyl(.27,.07,k*(x-.08),y,-.23,{c:c.bronze,rz:PI/2,n:10});b.cyl(.07,.1,k*(x+.02),y,-.23,{c:c.metal,rz:PI/2,n:6});b.box(.09,.3,.3,k*x,y-.2,-.15,{c:c.deep})}}
   b.box(W-1,top-1.6,.02,0,(top+.6)/2,-.3,{c:'#f3e2bd'});for(const [u,y,r] of [[-.45,1.85,.2],[.2,1.6,.15],[.45,2.2,.13]])b.slab(star5(r,r*.45),.02,u,y,-.325,{c:'#e8482f'})
   for(const y of [1.45,2.45])b.bar([[-.6,y,-.32],[-.2,y+.14,-.32],[.2,y-.06,-.32],[.62,y+.1,-.32]],.025,{c:'#2f8a8a',n:4,seg:10});break}
 case 'cloud': { // puff bellows and soft ducts
   for(let i=0;i<5;i++)b.box(1.0-i%2*.22,.13,.3,-x*.3,.62+i*.13,-.2,{c:i%2?c.bronze:'#c9808f',bevel:.04})
   b.box(1.06,.09,.34,-x*.3,1.3,-.21,{c:c.metal,bevel:.02});b.box(.07,.5,.07,-x*.3,1.55,-.21,{c:c.metal});b.ring(.16,.035,-x*.3,1.9,-.21,{c:c.metal,n:12,m:4})
   pipeRun(b,[[x*.2,.75,-.2],[x*.75,.75,-.2],[x*.75,2.1,-.2],[x*.1,2.1,-.2]],.11,c.frame,c.metal)
   for(const [u,y,r] of [[-.1,2.18,.24],[-.34,2.28,.3],[-.62,2.18,.22],[-.4,2.5,.2]])b.ball(r,u,y,-.2,{c:'#f2dfd0',detail:1,s:[1,.8,.55]})
   b.slab(moon(.2),.07,.55,2.55,-.14,{c:c.glow,glow:true,rz:-.3});break}
 case 'orchard': { // seed drying: trellis, pods, watering copper
   for(let i=0;i<4;i++)b.box(.04,top-.5,.04,-x+.1+i*(2*x-.2)/3,(top+.5)/2,-.1,{c:'#9a6a48'});for(const y of [1.2,1.9,2.6])if(y<top)b.box(2*x,.05,.06,0,y,-.13,{c:'#9a6a48'})
   const R=rng(v+4);for(const [u,y] of [[-.7,2.55],[-.25,1.85],[.3,2.55],[.72,1.85],[.05,1.2]]){const yy=Math.min(y,top-.2);b.box(.012,.2,.012,u,yy-.1,-.2,{c:'#e9d3a6'});b.lathe([[0,0],[.1,.09],[.13,.2],[.07,.34],[0,.4]],u,yy-.58,-.2,{c:[c.bloom,'#ffcf7a'],n:6});for(const k of [-1,1])leaf(b,u,yy-.19,-.23,.18,k*1.7,c.leaf2,.2)}
   for(const u of [-.5,.45]){b.lathe([[.12,0],[.2,.06],[.24,.3],[.2,.38],[.23,.42]],u,.42,-.2,{c:c.bronze,n:8});for(let k=0;k<5;k++)leaf(b,u,.82,-.2-(k%2)*.04,.3+R()*.15,(k-2)*.5,k%2?c.leaf:c.leaf2,.15)}break}
 case 'crew': { // pegboard of bright tools
   b.box(2*x,top-.9,.05,0,(top+.5)/2,-.09,{c:c.light,bevel:.01})
   b.box(.09,.7,.06,-.7,1.9,-.15,{c:c.metal,bevel:.015});b.ring(.13,.05,-.7,2.34,-.15,{c:c.metal,arc:tau*.75,rz:-PI/4,n:10,m:5})
   b.box(.07,.6,.06,-.3,1.82,-.15,{c:'#62412f'});b.box(.36,.17,.11,-.3,2.17,-.17,{c:c.body,bevel:.03})
   b.ring(.24,.055,.25,2.0,-.17,{c:'#ffd54a',n:14,m:5});b.ring(.17,.04,.25,1.98,-.2,{c:'#ffd54a',n:12,m:4})
   b.box(.22,.34,.2,.72,2.1,-.19,{c:'#4cb6b0',bevel:.06});b.cyl(.05,.3,.72,1.78,-.19,{c:c.body,n:6})
   for(let i=0;i<3;i++){const u=-.6+i*.6;b.box(.5,.34,.3,u,.62,-.2,{c:[c.metal,'#4cb6b0','#ffd54a'][i],bevel:.07});b.box(.2,.05,.03,u,.68,-.36,{c:c.deep})}
   b.box(2*x,.06,.28,0,1.15,-.18,{c:c.body,bevel:.02});break}
 default: { // bracketed services with coloured bands
   for(const [y,r,col] of [[top-.25,.14,c.light],[1.75,.09,'#ffb845'],[1.4,.06,'#4cb6b0']]){b.cyl(r,W-.24,0,y,-.24,{c:col,rz:PI/2,n:8});for(const k of [-1,1]){b.cyl(r*1.2,.1,k*.5,y,-.24,{c:c.deep,rz:PI/2,n:8});b.box(.07,.07,.2,k*x,y-r-.02,-.15,{c:c.bronze})}}
   b.box(.8,.75,.24,-x*.35,.85,-.17,{c:c.frame,bevel:.05});for(let i=0;i<4;i++)b.box(.56,.045,.02,-x*.35,.65+i*.11,-.3,{c:c.deep});b.ball(.05,-x*.35+.26,1.14,-.3,{c:'#ff7583',glow:true,detail:0})
   pipeRun(b,[[x*.55,.42,-.18],[x*.55,top-.5,-.18],[x*.1,top-.5,-.18]],.08,c.frame,c.deep)}
 }
 upper(b,c,W,h,top+.14)
}
// One big faceted picture, different in every land.
function picture(b,c,w,y0,y1){
 const cy=(y0+y1)/2, H=y1-y0, r=Math.min(w/2,H/2)*.86, z=-.13
 const S=(pts,x,y,col,d=.07,dz=0,o={})=>b.slab(pts,d,x,y,z+dz,{c:col,bevel:.018,...o})
 const disc=(x,y,R,col,dz=0,n=10,o={})=>b.cyl(R,.05,x,y,z+dz,{c:col,rx:PI/2,n,...o})
 const hill=(pts,col,dz)=>S(pts.map(([u,v])=>[u*w/2,v*H]),0,y0,col,.05,dz)
 switch(c.k){
 case 'tide': for(const [k,col,v] of [[0,c.seatd,.34],[1,c.seat,.23],[2,'#39b8c6',.12]])S([[-w/2,0],[w/2,0],...Array.from({length:9},(_,i)=>[w/2-w*i/8,H*v+(i%2?.11:0)])],0,y0,col,.05,.06-k*.04)
   S([[0,r],[r*.34,r*.45],[r*.55,0],[r*.48,-r*.34],[0,-r*.56],[-r*.48,-r*.34],[-r*.55,0],[-r*.34,r*.45]],0,cy+.08,c.pop,.08,-.03)
   b.ball(r*.24,-r*.16,cy+.02,z-.1,{c:'#ffe3ee',gem:true,s:[1,1.5,.4]})
   for(const k of [-1,1]){b.ring(r*.75,.028,0,cy-.05,z-.02,{c:c.metal,arc:PI*.55,rz:k>0?-PI*.28:PI*.72,n:10,m:4});for(let i=0;i<3;i++)b.ball(.09-i*.02,k*(r*.85+i*.07),cy+.3+i*.24,z,{c:'#8ff0e8',gem:true,s:[1,1.4,.5]})}break
 case 'star': for(let i=0;i<16;i++){const a=i*tau/16;S([[0,0],[r*1.02,-r*.09],[r*1.02,r*.09]],0,cy,i%2?c.seatd:c.mid,.03,.08,{rz:a,bevel:0})}
   S(star8(r*.82,r*.3),0,cy,c.metal,.07,0);S(star8(r*.5,r*.2),0,cy,c.pop,.07,-.06,{rz:PI/8});disc(0,cy,r*.14,'#fff1c4',-.11,8)
   for(const k of [-1,1])for(let i=0;i<3;i++)b.box(r*(.6-i*.12),r*.09,.05,k*(r*.98-i*.06),cy+r*(.2-i*.17),z-.02,{c:'#fff1c4',rz:k*.14});break
 case 'pipe': disc(0,cy,r*.9,c.bronze,.04,12);disc(0,cy,r*.72,c.deep,.01,12);b.ring(r*.62,r*.11,0,cy,z-.04,{c:c.pop,n:18,m:5})
   for(let i=0;i<3;i++)b.box(r*.1,r*1.24,.05,0,cy,z-.05,{c:c.pop,rz:i*PI/3+.3});disc(0,cy,r*.19,c.metal,-.08,8)
   for(let i=0;i<10;i++){const a=i*tau/10;b.ball(r*.055,r*.81*cos(a),cy+r*.81*sin(a),z,{c:c.metal,detail:0})}
   for(const [u,v,s] of [[.93,-.55,1],[1.0,-.8,.7],[-.95,.62,.8]])b.ball(r*.09*s,u*r,cy+v*r,z-.02,{c:c.pop,glow:true,gem:true,s:[1,1.6,.6]});break
 case 'dig': for(const [k,col,v] of [[0,'#4a2a50',.95],[1,'#7a4a68',.6],[2,'#a8683a',.34],[3,'#d08a43',.18]])hill([[-1,0],[1,0],[1,v*.7],[.45,v],[0,v*.78],[-.5,v*.92],[-1,v*.66]],col,.09-k*.025)
   for(const [u,l,a,col] of [[0,1.55,0,c.light],[-.3,1.05,.5,c.mid],[.32,1.15,-.45,c.pop],[-.55,.6,.95,c.light],[.6,.65,-1,c.mid],[.1,.7,-.15,'#ffe3ff']])crystal(b,u*r,y0+H*.22,z-.03,r*.17*Math.min(1,l),r*l,col,a);break
 case 'yard': disc(w*.14,cy+H*.14,r*.4,'#ffcf6e',.08,14);for(let i=0;i<9;i++)b.box(.045,r*.2,.02,w*.14+r*.56*cos(i*PI/8),cy+H*.14+r*.56*sin(i*PI/8),z+.09,{c:'#ffcf6e',rz:i*PI/8-PI/2})
   hill([[-1,0],[1,0],[1,.62],[.7,.62],[.62,.4],[.3,.4],[.2,.24],[-.2,.24],[-.32,.5],[-.42,.72],[-.78,.72],[-.84,.46],[-1,.46]],c.seatd,.04)
   hill([[-1,0],[1,0],[1,.34],[.55,.34],[.45,.2],[-.45,.18],[-.6,.36],[-1,.36]],c.light,0)
   for(const k of [-1,1])b.bar([[k*w*.36,y0+.04,z-.07],[k*w*.05,y0+H*.26,z-.07]],.03,{c:c.metal,n:4});for(let i=1;i<6;i++){const t=i/7;b.box(w*.72*(1-t*.86),.035,.03,0,y0+.04+(H*.26-.04)*t,z-.06,{c:c.deep})}
   b.box(.5,.3,.07,0,y0+H*.34,z-.06,{c:c.pop,bevel:.05});for(const k of [-1,1])disc(k*.16,y0+H*.22,.08,c.deep,-.09,8);break
 case 'market': for(let i=0;i<12;i++){const a=i*tau/12;disc(r*.74*cos(a),cy+r*.74*sin(a),r*.24,i%2?'#f6c766':c.seat,.07,8)}
   disc(0,cy,r*.74,c.metal,.04,14)
   for(const [u,v,R,col] of [[-.3,-.05,.34,'#ff7583'],[.32,0,.32,'#ffb845'],[0,.3,.3,c.pop]])b.ball(R*r,u*r,cy+v*r,z-.02,{c:col,detail:1,s:[1,1,.45]})
   S([[-r*.62,0],[r*.62,0],[r*.34,-r*.34],[-r*.34,-r*.34]],0,cy-r*.2,c.seatd,.1,-.1);for(const k of [-1,1])leaf(b,k*r*.06,cy+r*.45,z-.13,r*.5,k*.9,'#86c95d',.18);break
 case 'clock': S(moon(r*.95),-r*.1,cy,'#f6e7bd',.08,.02,{rz:-.25});gear(b,r*.3,cy-r*.18,z-.02,r*.5,12,.05,c.metal,c.deep);gear(b,r*.5,cy+r*.48,z,r*.28,8,.04,c.bronze,c.deep)
   for(const k of [-1,1])for(let i=0;i<4;i++)leaf(b,k*w*.44,y0+.1+i*H*.2,z-.03,r*.55,-k*(.5+(i%2)*.5),i%2?c.leaf2:c.leaf,.1)
   for(const [u,v] of [[-.15,.55],[.05,.75],[-.7,.62]])S(star8(r*.1,r*.04),u*r,cy+v*r,'#f2d6ff',.03,0);break
 case 'collect': disc(0,cy,r*.82,c.metal,.05,14,{s:[1,1,1.12]});disc(0,cy,r*.72,'#e9d3a6',.02,14,{s:[1,1,1.12]})
   b.lathe([[.0,0],[.3,.04],[.12,.16],[.2,.24],[.0,.26]],0,cy-r*.66,z-.02,{c:c.metal,n:8,s:[r*1.1,r*1.1,r*.3]})
   S([[-r*.3,-r*.34],[r*.3,-r*.34],[r*.12,r*.14],[-r*.12,r*.14]],0,cy,c.seat,.06,-.04);b.ball(r*.27,0,cy+r*.34,z-.05,{c:c.seat,detail:1,s:[1.35,.85,.4]})
   for(const [u,h,a] of [[-.3,.2,.6],[0,.28,0],[.3,.2,-.6]]){b.box(.022,r*h,.022,u*r,cy+r*(.54+h*.35),z-.05,{c:c.seatd,rz:a});disc(u*r*(1.25),cy+r*(.54+h*.85),r*.055,c.seat,-.05,6);disc(u*r*.55,cy+r*.34,r*.045,'#fff0b8',-.17,6)}
   for(const k of [-1,1])for(let i=0;i<5;i++)leaf(b,k*r*(.86+.07*sin(i*.8)),cy-r*.7+i*r*.3,z,r*.34,k*(.35-i*.12),c.leaf2,.2);break
 case 'midway': S([[-w*.4,0],[w*.4,0],[w*.32,H*.46],[-w*.32,H*.46]],0,y0+.06,'#e9d3a6',.05,.05)
   for(const u of [-.3,-.1,.1,.3])S([[-w*.05,0],[w*.05,0],[w*.035,H*.45],[-w*.035,H*.45]],u*w,y0+.065,c.seat,.05,.02)
   for(let i=0;i<6;i++){const a=-w*.44+i*w*.88/6,q=a+w*.88/6;S([[0,H*.43],[a,0],[q,0]],0,y0+H*.48,i%2?c.seat:'#e9d3a6',.07,.01)}
   S([[-w*.1,0],[w*.1,0],[0,H*.34]],0,y0+.07,c.deep,.05,-.02);b.box(.03,H*.12,.03,0,y0+H*.94,z,{c:c.metal});b.tri([0,y0+H,z-.02],[0,y0+H*.93,z-.02],[w*.14,y0+H*.965,z-.02],{c:c.pop})
   for(let i=0;i<9;i++)b.ball(.04,-w*.44+i*w*.11,y0+H*.48,z-.08,{c:i%2?c.glow:c.pop,glow:true,detail:0});break
 case 'paper': for(let i=0;i<5;i++){const u=-w/2+i*w/5;S([[0,0],[w/5,0],[w/5,H*(i%2?.3:.24)],[w/10,H*(i%2?.44:.36)],[0,H*(i%2?.24:.3)]],u,y0,i%2?c.mid:'#2f8a8a',.04,.07)}
   S(star5(r*.8,r*.36),0,cy+r*.1,'#f3e2bd',.06,.01);S(star5(r*.6,r*.27),0,cy+r*.1,'#e8482f',.07,-.04);S(star5(r*.24,r*.11),0,cy+r*.1,'#ffd24a',.05,-.1)
   for(const [u,v,s] of [[-.95,.6,.16],[.9,.7,.2],[.8,-.1,.11]])S(star5(r*s,r*s*.45),u*r,cy+v*r,'#f3e2bd',.03,0);break
 case 'cloud': S(moon(r*.8),-r*.05,cy+r*.18,'#ffe8b5',.08,.02,{rz:-.35})
   for(const [u,v,R] of [[-.62,-.55,.3],[-.25,-.46,.42],[.2,-.52,.38],[.6,-.6,.28]])b.ball(R*r,u*r,cy+v*r,z-.02,{c:'#f2dfd0',detail:1,s:[1,.82,.35]})
   for(const [u,v,s] of [[.45,.5,.2],[.72,.1,.12],[-.8,.45,.14],[-.55,.75,.09]]){S(star5(r*s,r*s*.5),u*r,cy+v*r,c.pop,.03,0);b.box(.012,H/2-v*r,.012,u*r,(cy+v*r+y1)/2,z+.05,{c:c.metal})}break
 case 'orchard': b.bar([[0,y0+.05,z],[.06,cy-r*.2,z],[-.04,cy+r*.25,z]],t=>.07-.04*t,{c:'#9a6a48',n:5,seg:8})
   for(let i=0;i<4;i++)for(const k of [-1,1])leaf(b,k*.02,y0+H*(.14+i*.17),z+.02-(i%2)*.02,r*(.8-i*.08),k*(1.25-i*.17),i%2?c.leaf2:c.leaf,.17,.09)
   S([[0,r*.5],[r*.28,r*.14],[r*.24,-r*.22],[0,-r*.34],[-r*.24,-r*.22],[-r*.28,r*.14]],0,cy+r*.45,c.bloom,.09,-.05);b.ball(r*.12,0,cy+r*.42,z-.13,{c:c.glow,glow:true,detail:0,s:[1,1.6,.5]})
   for(const [u,v] of [[-.65,.4],[.7,.12],[.45,.7]]){b.ball(r*.13,u*r,cy+v*r,z-.02,{c:'#ffcf7a',detail:0,s:[1,1,.5]})}break
 case 'crew': for(const [u,v,wd,hh,col] of [[-.4,-.45,.8,.55,c.metal],[.45,-.45,.7,.55,'#4cb6b0'],[-.2,.15,.75,.55,'#ffd54a'],[.55,.2,.5,.55,c.light],[.05,.7,.6,.45,'#c9808f']]){b.box(wd*r,hh*r,.09,u*r,cy+v*r,z,{c:col,bevel:.04});disc(u*r,cy+v*r,Math.min(wd,hh)*r*.22,c.deep,-.055,8)}break
 default: for(let k=0;k<4;k++)b.ring(r*(1-k*.2),.06,0,y0+H*.2,z+.04-k*.015,{c:[c.light,'#ff7583','#4cb6b0','#ffb845'][k],arc:PI,n:12,m:4})
   b.box(w*.9,.1,.08,0,y0+H*.2,z,{c:c.deep});S([[-r*.3,0],[0,r*.34],[r*.3,0],[r*.12,0],[r*.12,-r*.26],[-r*.12,-r*.26],[-r*.12,0]],0,y0+H*.18-r*.0,'#ffc93f',.07,-.06)
 }
}
function relief(b,c,W,h,v){
 const top=Math.min(h-.62,3.4), hw=W/2-.25, y0=.72, {s,pts}=head(c,hw,top,y0)
 base(b,c,W,h,c.body)
 b.box(2*hw,top-y0,.02,0,(y0+top)/2,-.045,{c:[mix(c.deep,c.mid,.2),mix(c.deep,c.mid,.55)]})
 picture(b,c,2*hw-.14,y0+.08,s+(top-s)*.45)
 spandrel(b,pts,W/2-.06,y0,Math.min(h-.3,top+.18),.2,-.15,[c.body,c.frame])
 trim(b,c,pts,y0,-.265,.048,c.metal)
 b.box(2*hw+.18,.13,.36,0,y0-.04,-.18,{c:c.frame,bevel:.035});b.box(hw*1.2,.14,.03,0,y0-.22,-.305,{c:c.metal,bevel:.01})
 // two picture lights on stalks
 for(const k of [-1,1]){const x=k*hw*.55;b.bar([[x,y0,-.3],[x,y0+.02,-.42],[x,y0+.1,-.42]],.014,{c:c.bronze,n:4,smooth:false});b.cyl(.05,.07,x,y0+.12,-.4,{c:c.bronze,r2:.03,n:6,rx:.6});b.ball(.03,x,y0+.16,-.385,{c:c.glow,glow:true,detail:0})}
 upper(b,c,W,h,top+.22)
}
// The lamp stands behind its shield and washes the wall: a warm round of paint light, never the bulb.
function sconce(b,c,y){
 const z=-.25,Y=y+.2,on=PI/2,lamp=(r0,r,k)=>b.lathe([[r0,0],[r,0]],0,Y,-.144,{c:mix(c.mid,c.glow,k),glow:true,rx:-on,n:8})
 lamp(.2,.32,.1);lamp(0,.2,.3)
 b.bar([[0,y-.02,-.12],[0,y-.05,-.2],[0,y+.06,z]],.022,{c:c.bronze,n:5})
 switch(c.k){
 case 'tide': case 'orchard': for(let k=-2;k<=2;k++)leaf(b,0,y+.02,z-.04+Math.abs(k)*.025,.34,k*.42,c.k==='tide'?c.metal:c.leaf2,.2);b.ball(.05,0,y+.02,z-.05,{c:c.k==='tide'?c.pop:c.bloom,gem:true});break
 case 'star': b.slab(star8(.26,.15),.03,0,Y,z,{c:c.metal});b.slab(star8(.14,.07),.03,0,Y,z-.03,{c:c.seat});break
 case 'paper': b.slab([[0,-.16],[.24,.06],[.2,.15],[.1,.11],[0,.2],[-.1,.11],[-.2,.15],[-.24,.06]],.02,0,Y,z,{c:c.light});for(const k of [-.6,0,.6])b.box(.012,.3,.02,.11*k,Y,z-.02,{c:'#e8482f',rz:-k*.6});break
 case 'clock': gear(b,0,Y,z,.21,9,.05,c.metal,c.deep,.04);break
 case 'cloud': b.ball(.17,0,Y,z,{c:[c.frame,c.light],s:[1,.85,.4]});for(const k of [-1,1])b.ball(.11,k*.16,Y-.06,z,{c:[c.frame,c.light],s:[1,.85,.5]});break
 case 'dig': case 'pipe': case 'yard': b.lathe([[.15,-.13],[.1,.12],[.06,.15]],0,Y,z+.02,{c:[c.bronze,c.metal],n:6});b.box(.26,.03,.05,0,Y+.02,z-.1,{c:c.k==='dig'?'#6d4226':c.seat});break // an upturned bucket
 default: b.lathe([[.03,-.17],[.13,-.08],[.16,.05],[.13,.14]],0,Y,z+.02,{c:[c.seatd,c.seat],n:8});b.lathe([[.17,.03],[.17,.07]],0,Y,z+.02,{c:c.metal,n:8});b.ball(.04,0,Y-.19,z+.02,{c:c.metal,gem:true})
 }
}
function plain(b,c,W,h,v){
 base(b,c,W,h,c.body)
 const pw=W-.56, y0=.6, y1=Math.min(h-.72,2.9)
 // kick plate
 b.box(pw,.09,.04,0,.27,-.315,{c:c.bronze});for(const k of [-1,1])b.ball(.025,k*(pw/2-.08),.27,-.34,{c:c.metal,detail:0})
 // framed panel with chamfered corners, inner field, dado rail
 const oct=(w,y,yy,k)=>[[-w/2+k,y],[w/2-k,y],[w/2,y+k],[w/2,yy-k],[w/2-k,yy],[-w/2+k,yy],[-w/2,yy-k],[-w/2,y+k]]
 b.slab(oct(pw,y0,y1,.16),.07,0,0,-.065,{c:c.frame,bevel:.014})
 b.slab(oct(pw-.24,y0+.12,y1-.12,.14),.03,0,0,-.12,{c:c.mid})
 b.box(W,.09,.14,0,1.05,-.07,{c:c.metal,bevel:.022})
 if(v%2===0)sconce(b,c,Math.min(1.85,y1-.6))
 else crest(b,c,0,(1.1+y1)/2,-.16,.17)
 upper(b,c,W,h,y1+.06)
}
// Only the plinth, the wall and the cornice: gallery.mjs hangs the rest.
const gallery=(b,c,W,h)=>base(b,c,W,h,c.deep)
const KINDS={niche,shop,works,living,relief,plain,gallery}

// No story here: the hall between Sky Gate and the Spring gets the portrait gallery, and a kitchen wall hides the wall of the freight cabin on the Loop.
const BARE=(land,a,b)=>a[1]===72.6&&b[1]===80||a[1]===76.1&&b[1]===71.5||land==='market'&&a[0]===-31.8&&a[1]===13
const seen={}
// One window of the shops: its story is built to the real width, so nothing in it is stretched. One story of a land has a moving piece, the first time it is told.
export const windows={tris:0,most:0,list:[]}
function story(c,pile,level,F,u,bw,nom,y,H){
 const n=seen[c.k]=(seen[c.k]??-1)+1,hw=(nom/2-.24)*bw/nom,top=Math.min(H-1.05,2.85),[x,z]=F.at(u),b=builder()
 const move=(X,Y,Z,build,step)=>{const [px,pz]=F.at(u+X,-Z);windows.tris+=mover('window of '+c.k,'walls'+level,[px,y+Y,pz],build,(o,t)=>{o.rotation.set(0,F.ang,0,'YXZ');o.position.y=y+Y;step(o,t)}).children.reduce((s,q)=>s+q.geometry.attributes.position.count/3,0)}
 scene(b,c.k,n,{hw,y0:.835,top,move});const g=trimHidden(b.done(false)),k=stamp(g,pile,x,y,z,F.ang)
 windows.tris+=k;windows.most=Math.max(windows.most,k);windows.list.push([c.k,n,k]);return k
}
const cases={}   // lit cases built so far in each land, so that neighbours differ
export function wall({land,level='0',y=0,h=4.2,a,b,kind='plain'}){
 const c=pal(land),F=frame(a,b),pile=c.k+'|'+level,H=Math.round(h*10)/10,fn=KINDS[kind]||plain
 if(F.L<.4)return 0
 const n=Math.max(1,clamp(Math.round(F.L/2.7),Math.ceil(F.L/3.2-1e-6),Math.max(1,Math.floor(F.L/2.2+1e-6))))
 const bw=F.L/n, nom=bw<2.7?2.45:2.95; let tris=0
 for(let i=0;i<n;i++){
   const v=kind==='plain'?i%2:i%3,[x,z]=F.at(bw*(i+.5)),told=kind==='shop'&&STORIES[c.k]&&!BARE(land,a,b)
   if(told)tris+=story(c,pile,level,F,bw*(i+.5),bw,nom,y,H)
   const k=kind==='niche'?(cases[c.k]=(cases[c.k]??-1)+1)%12:v
   tris+=stamp(part(`w|${c.k}|${kind}|${H}|${nom}|${told?'story':v+'.'+k}`,g=>fn(g,c,nom,H,v,told,k)),pile,x,y,z,F.ang,bw/nom)
 }
 const P=part(`p|${c.k}|${H}`,g=>post(g,c,H))
 for(let i=0;i<=n;i++){const u=i===0?.17:i===n?F.L-.17:bw*i,[x,z]=F.at(u);tris+=stamp(P,pile,x,y,z,F.ang)}
 return tris
}

// ------------------------------------------------------------------ service cores
const PROUD=.04
// Disguise used for risers in each land.
const DISGUISE={tide:'trunk',star:'clock',pipe:'tank',dig:'tank',yard:'tank',market:'tank',clock:'clock',collect:'books',midway:'clock',paper:'books',cloud:'books',orchard:'trunk',crew:'tank',under:'tank'}
const SIGNAL={body:'#e9d9b4',ink:'#1d1530',up:'#ffd54a'}
// One face of a core: local x along the face, wall plane at z=0, dressing out to -.2.
function face(b,c,L,h,kind,dw,seed){
 // on the guest side only a hatch's door face wears crew blue; the other sides belong to the land they stand in
 const freight=kind==='freight'&&(!!dw||['crew','under'].includes(c.k)), body=freight?'#2c4560':c.body, frameCol=freight?'#5d7f9a':c.frame
 b.box(L,h,PROUD,0,h/2,-PROUD/2,{c:[body,mix(body,'#000000',.18)]})
 // base and cornice
 b.box(L+.08,.34,.17,0,.17,-.085,{c:freight?'#1d2a3c':c.deep,bevel:.025});b.box(L+.08,.06,.19,0,.37,-.095,{c:freight?'#ff9a52':c.metal})
 b.box(L+.1,.16,.2,0,h-.08,-.1,{c:freight?'#5d7f9a':c.frame,bevel:.04});b.box(L+.06,.06,.17,0,h-.19,-.085,{c:c.metal});b.box(L,.2,.1,0,h-.34,-.05,{c:freight?'#1d2a3c':c.deep})
 const n=Math.max(2,Math.round((L-.4)/1.1));for(let i=0;i<n;i++)b.box(.1,.12,.05,-L/2+.2+(L-.4)*(i+.5)/n,h-.33,-.12,{c:freight?'#ff9a52':c.metal})
 const half=dw?dw/2+.34:0, dh=Math.min(h-.95,freight?2.9:2.55)
 if(h>4.6){const y=3.95,hh=h-y-.55
   b.box(L,.12,.15,0,y-.06,-.075,{c:freight?'#5d7f9a':c.frame,bevel:.03});b.box(L,.04,.12,0,y-.15,-.06,{c:freight?'#ff9a52':c.metal})
   const m=Math.max(1,Math.round((L-.4)/2.2)),pw=(L-.4)/m
   for(let i=0;i<m;i++){const x=-L/2+.2+pw*(i+.5);b.box(pw-.16,hh,.05,x,y+hh/2+.07,-.06,{c:freight?'#46668a':c.frame,bevel:.012});b.box(pw-.32,hh-.16,.03,x,y+hh/2+.07,-.09,{c:freight?'#1d2a3c':c.deep})
     if(!freight){if(i%2===0)b.box(.09,hh-.36,.02,x,y+hh/2+.07,-.11,{c:mix(c.dark,c.glow,.6),glow:true});else b.box(pw-.6,.07,.02,x,y+hh/2+.07,-.11,{c:c.metal})}}}
 // panels in whatever width the door leaves
 const spans=dw?[[-L/2+.22,-half],[half,L/2-.22]]:[[-L/2+.22,L/2-.22]]
 for(const [x0,x1] of spans){
   const w=x1-x0; if(w<.45)continue
   const m=Math.max(1,Math.round(w/(freight?4.5:2.6)))
   for(let i=0;i<m;i++){
     const pw=w/m, x=x0+pw*(i+.5), ptop=Math.min(h-.62,3.4)
     if(freight){ // a ribbed apron, and a riveted plate with the Wheel stencilled on it
       const ph=ptop-2,py=(ptop+2)/2,r=Math.min(pw*.36,ph*.4),k=Math.max(2,Math.round((pw-.3)/.24))
       b.box(pw-.14,.95,.04,x,.95,-.06,{c:'#5d7f9a',bevel:.012});for(let j=0;j<k;j++)b.box(.07,.78,.035,x-(pw-.34)/2+(pw-.34)*j/(k-1),.95,-.09,{c:'#6f92ac',bevel:.008})
       b.box(pw-.14,ph,.04,x,py,-.06,{c:['#3c5876','#4c6f94'],bevel:.012})
       for(const sx of [-1,1])for(const sy of [-1,1])b.ball(.026,x+sx*(pw/2-.15),py+sy*(ph/2-.08),-.085,{c:'#c9dde0',detail:0})
       if(r>.16){b.ring(r,.028,x,py,-.085,{c:'#c9dde0',n:20,m:4});b.ring(r*.72,.014,x,py,-.085,{c:'#c9dde0',n:16,m:3});for(let j=0;j<4;j++)b.box(.026,r*1.94,.014,x,py,-.088,{c:'#c9dde0',rz:j*PI/4});for(let j=0;j<8;j++)b.box(r*.26,r*.2,.02,x+r*1.02*cos(j*PI/4),py+r*1.02*sin(j*PI/4),-.1,{c:'#ff9a52',bevel:.006});b.cyl(r*.2,.03,x,py,-.1,{c:'#ff9a52',rx:PI/2,n:8})}
       continue}
     const hw=Math.min(pw/2-.1,1.05),top=Math.min(ptop,3.3),{s,pts}=head(c,hw,top,.6),scene=hw>.55&&h>3.2&&(seed+i)%3<2
     // a blind arch, never an empty one: the land's own picture in most of them, its crest between two bands in the rest
     b.at(x,0,0,0,()=>{b.slab([[-hw,.62],[hw,.62],...pts.slice().reverse()],.03,0,0,-.055,{c:hw>.55?[mix(c.deep,c.mid,.12),mix(c.deep,c.mid,.5)]:mix(c.dark,c.deep,.35)});trim(b,c,pts,.62,-.09,.04,c.metal)
       if(scene)picture(b,c,2*hw-.16,.72,s+(top-s)*.4)
       else if(hw>.3){const y=Math.min(1.85,ptop-.6),r=Math.min(.36,hw*.42);crest(b,c,0,y,-.11,r)
         if(hw>.55)for(const [y0,k] of [[y-r-.34,1],[y+r+.34,-1]]){b.box(hw*1.5,.03,.03,0,y0,-.085,{c:c.metal});for(const q of [-.5,0,.5])b.box(.09,.09,.03,q*hw*1.1,y0+k*.09,-.085,{c:c.light,rz:PI/4,bevel:.01})}}})
     
   }
 }
 if(dw)({lift:liftDoor,stair:stairDoor,freight:freightDoor}[kind]||stairDoor)(b,c,dw,dh,h)
}
function callPlate(b,x){ // one body everywhere, at 0.9 m
 b.box(.2,.34,.07,x,.9,-.155,{c:SIGNAL.body,bevel:.015})
 b.cyl(.045,.04,x,.95,-.195,{c:SIGNAL.ink,rx:PI/2,n:8});b.cyl(.028,.05,x,.95,-.198,{c:SIGNAL.up,rx:PI/2,n:8,glow:true});b.box(.1,.03,.02,x,.82,-.198,{c:SIGNAL.ink})
}
function liftDoor(b,c,dw,dh,h){
 const hw=dw/2
 // deep surround: jambs, head and threshold
 for(const k of [-1,1]){b.box(.26,dh+.1,.2,k*(hw+.13),(dh+.1)/2,-.1,{c:c.frame,bevel:.035});b.box(.06,dh,.19,k*(hw+.01),dh/2,-.1,{c:c.metal})
   b.box(.32,.44,.22,k*(hw+.13),.22,-.11,{c:c.deep,bevel:.03})}
 b.box(dw+.56,.24,.2,0,dh+.12,-.1,{c:c.frame,bevel:.035});b.box(dw+.1,.04,.24,0,.02,-.12,{c:c.metal})
 // two leaves with a dark seam, a light lower panel and a tall slot window each
 b.box(.02,dh,.05,0,dh/2,-.065,{c:'#100a1c'})
 for(const k of [-1,1]){const x=k*(hw/2+.005),w=hw-.02
   b.box(w,dh-.02,.07,x,dh/2,-.075,{c:[mix(c.bronze,c.deep,.15),mix(c.metal,c.bronze,.35)],bevel:.01})
   b.box(w-.2,.86,.02,x,.63,-.118,{c:c.metal,bevel:.006});b.box(.14,dh-1.55,.02,k*.2,(dh+1.1)/2,-.116,{c:mix(c.dark,c.glow,.4),glow:true})
   b.box(.19,dh-1.49,.015,k*.2,(dh+1.1)/2,-.11,{c:c.metal});b.ball(.07,k*w*.62,1.55,-.125,{c:c.light,gem:true})}
 // the raised ring round the door: bronze bed with a glowing line on it
 const top=Math.min(h-.66,dh+.46),{pts}=head(c,hw+.34,top,dh*.55)
 const P=c.k==='clock'?head({...c,k:'collect'},hw+.34,top,dh*.55).pts:pts
 trim(b,c,P,.44,-.15,.075,c.bronze);trim(b,c,P,.44,-.218,.026,c.glow,true)
 // floor dial above the door
 const dy=Math.min(h-.82,top+.16), r=.3
 b.cyl(r+.05,.06,0,dy,-.18,{c:c.metal,rx:PI/2,n:10});b.cyl(r,.08,0,dy,-.182,{c:SIGNAL.body,rx:PI/2,n:10})
 for(let i=0;i<4;i++){const a=PI*(.82-i*.213);b.box(.05,.075,.02,r*.7*cos(a),dy+r*.7*sin(a),-.23,{c:SIGNAL.ink,rz:a-PI/2})}
 b.box(.035,r*.62,.025,.075,dy+.07,-.242,{c:'#e8482f',rz:-.82});b.cyl(.05,.04,0,dy,-.245,{c:SIGNAL.ink,rx:PI/2,n:8})
 callPlate(b,hw+.46)
}
function stairDoor(b,c,dw,dh,h){
 const hw=dw/2,top=Math.min(h-.6,dh+.3),{pts}=head(c,hw+.04,top,1.2)
 // dark way through, with the flight showing as lit treads
 b.slab([[-hw,0],[hw,0],...pts.slice().reverse()],.02,0,0,-.05,{c:'#0d0818'})
 for(let i=0;i<6;i++){const y=.16+i*.2,x0=-hw*.05+i*hw*.14;b.box(hw-x0,.03,.02,(x0+hw)/2,y,-.07,{c:mix(c.glow,'#0d0818',.25+i*.09),glow:true});b.box(hw-x0,.16,.015,(x0+hw)/2,y-.1,-.064,{c:mix(c.deep,c.mid,.45-i*.06)})}
 b.bar([[-hw*.05,1.05,-.1],[hw*.8,2.0,-.1]],.022,{c:c.glow,n:4,glow:true,smooth:false})
 // surround following the land's arch
 spandrel(b,pts,hw+.26,0,Math.min(h-.46,top+.14),.14,-.11,[c.frame,c.frame]);trim(b,c,pts,.36,-.19,.04,c.metal)
 // one leaf held open
 const lw=hw*.82, x=-hw+lw/2
 b.box(lw,dh-.1,.07,x,(dh-.1)/2+.03,-.12,{c:c.seat,bevel:.02});b.box(lw-.18,.62,.02,x,.47,-.165,{c:c.seatd,bevel:.006})
 b.cyl(lw*.3,.02,x,1.62,-.162,{c:mix(c.glow,c.seat,.2),glow:true,rx:PI/2,n:14});b.ring(lw*.31,.045,x,1.62,-.17,{c:c.metal,n:16,m:4})
 b.box(.03,lw*.6,.02,x,1.62,-.175,{c:c.metal});b.box(.06,.34,.06,x+lw/2-.12,1.05,-.18,{c:c.metal,bevel:.01})
 // running strip at the sill and up the jambs
 b.box(dw,.03,.2,0,.015,-.12,{c:c.glow,glow:true})
 for(const k of [-1,1])for(let i=0;i<8;i++)b.box(.04,.16,.02,k*(hw+.15),.5+i*.26,-.19,{c:c.glow,glow:true})
 crest(b,c,0,Math.min(h-.62,top+.2),-.2,.16)
}
function freightDoor(b,c,dw,dh){
 const hw=dw/2,or='#ff9a52',dk='#1d2a3c'
 for(const k of [-1,1]){b.box(.22,dh+.06,.18,k*(hw+.11),(dh+.06)/2,-.09,{c:'#5d7f9a',bevel:.04});b.box(.26,.8,.2,k*(hw+.11),.4,-.1,{c:dk,bevel:.05})}
 // roll-up slats
 b.box(dw,dh,.03,0,dh/2,-.045,{c:dk})
 const n=Math.round(dh/.2);for(let i=0;i<n;i++)b.box(dw-.04,dh/n-.025,.05,0,dh/n*(i+.5),-.075,{c:i%2?'#7d99ac':'#8faabb',bevel:.012})
 b.box(.5,.3,.02,0,1.55,-.105,{c:dk});b.box(.4,.2,.02,0,1.55,-.115,{c:'#c9dde0'})
 // chevron band over the door
 const by=dh+.24;b.box(dw+.5,.36,.14,0,by,-.07,{c:dk,bevel:.02})
 const m=Math.floor((dw+.3)/.34);for(let i=0;i<m;i++){const x=-(m-1)*.17+i*.34;for(const [s,o] of [[1,-1],[-1,1]])b.box(.09,.19,.02,x,by+o*.07,-.15,{c:or,rz:s*.75})}
 // bumper rails on stubs
 for(const k of [-1,1])for(const y of [.32,.92]){b.cyl(.05,.5,k*(hw+.42),y,-.15,{c:or,rz:PI/2,n:8});for(const s of [-1,1])b.box(.06,.08,.16,k*(hw+.42)+s*.2,y,-.08,{c:dk})}
 callPlate(b,-hw-.5)
}
function cornerPost(b,c,h,kind){
 if(kind==='trunk'){const lo=c.k==='tide'?'#4a2c3c':'#62412f',hi=c.k==='tide'?'#a87868':'#b88660'
   b.bar([[0,0,0],[.02,h*.3,.01],[-.02,h*.65,-.01],[0,h,0]],t=>.19-.07*t+.025*sin(t*13),{c:[lo,hi],seg:9});return}
 const freight=kind==='freight'
 b.box(.34,.5,.34,0,.25,0,{c:freight?'#1d2a3c':c.deep,bevel:.05})
 b.box(.24,h-.5,.24,0,.5+(h-.5)/2,0,{c:freight?'#5d7f9a':c.frame,bevel:.05})
 b.box(.31,.2,.31,0,h-.1,0,{c:freight?'#ff9a52':c.metal,bevel:.04})
 if(freight)for(let i=0;i<3;i++)b.box(.27,.12,.27,0,.7+i*.26,0,{c:'#ff9a52'})
 else{b.box(.29,.07,.29,0,1.05,0,{c:c.metal});b.box(.29,.07,.29,0,h-.62,0,{c:c.metal})
   // every side carries a sunk strip and a row of studs, so the post still reads from half a metre
   b.around(4,()=>{b.box(.14,h-1.95,.02,0,(h+.43)/2,-.118,{c:[c.deep,c.body]});for(const s of [-1,1])b.box(.014,h-1.95,.03,s*.075,(h+.43)/2,-.12,{c:c.metal});for(let y=1.4;y<h-.8;y+=.42)b.box(.055,.055,.02,0,y,-.13,{c:c.metal,rz:PI/4})})}
}
// The silhouette over the shops. Footprint w x d (local centre), base at y=0.
function crownTop(b,c,w,d){
 const r=Math.min(w,d)/2*.92
 const drum=(n,R,hh,y,col,o={})=>b.cyl(R,hh,0,y,0,{c:col,n,...o})
 b.box(w+.04,.14,d+.04,0,.07,0,{c:c.body,bevel:.04})
 const finial=(y,x=0)=>{switch(c.k){
   case 'tide': b.ball(.2,x,y+.18,0,{c:c.pop,gem:true,s:[1,1.5,1]});break
   case 'star': for(const ry of [0,PI/2])b.slab(star8(.42,.16),.06,x,y+.36,0,{c:c.pop,ry});break
   case 'clock': gear(b,x,y+.3,0,.3,10,.05,c.metal,c.deep,.09);break
   case 'midway': b.cyl(.02,.5,x,y+.2,0,{c:c.metal,n:5});b.tri([x,y+.46,0],[x,y+.26,0],[x+.4,y+.36,0],{c:c.pop});b.tri([x,y+.46,0],[x+.4,y+.36,0],[x,y+.26,0],{c:c.pop});break
   case 'cloud': b.slab(moon(.34),.1,x,y+.32,0,{c:c.glow,glow:true,rz:-.3});break
   case 'paper': b.slab(star5(.32,.14),.08,x,y+.3,0,{c:'#e8482f'});break
   default: b.cyl(.04,.2,x,y+.1,0,{c:c.metal,n:6});b.ball(.14,x,y+.3,0,{c:c.glow,glow:true,detail:0})
 }}
 switch(c.k){
 case 'tide': drum(8,r*.8,.3,.29,c.frame);b.lathe([[r*.8,0],[r*.9,.3],[r*.7,.65],[r*.3,.95],[.04,1.3]],0,.44,0,{c:[c.seat,mix(c.seat,'#8ff0e8',.4)],n:8})
   b.around(8,()=>b.bar([[0,.3,-r*.82],[0,.75,-r*1.02],[0,1.15,-r*.7],[0,1.0,-r*.62]],t=>.06-.04*t,{c:c.metal,n:4,seg:8}));finial(1.68);break
 case 'star': for(const [k,y] of [[.92,.29],[.66,.59],[.42,.89]])b.box(w*k,.3,d*k,0,y,0,{c:k===.66?c.frame:c.mid,bevel:.06}),b.box(w*k+.06,.05,d*k+.06,0,y+.15,0,{c:c.metal})
   for(const x of [-1,1])for(const z of [-1,1])b.box(.12,.55,.12,x*w*.4,.42,z*d*.4,{c:c.metal,bevel:.03});finial(1.05);break
 case 'pipe': case 'yard': case 'crew': case 'under': { const col=c.k==='crew'?c.metal:c.k==='under'?c.frame:c.k==='yard'?c.seat:c.bronze
   for(const x of [-1,1])for(const z of [-1,1])b.box(.1,.5,.1,x*r*.55,.39,z*r*.55,{c:c.deep})
   drum(10,r*.82,.85,1.05,col);for(const y of [.72,1.38])drum(10,r*.87,.09,y,c.metal);b.lathe([[r*.86,0],[r*.5,.22],[.05,.36]],0,1.47,0,{c:c.k==='yard'?c.seatd:c.frame,n:10});finial(1.78)
   b.bar([[r*.82,1.0,0],[r*.98,1.0,0],[r*.98,.14,0]],.07,{c:c.metal,n:6,smooth:false});break}
 case 'dig': for(const x of [-1,1])for(const z of [-1,1])b.box(.16,1.2,.16,x*r*.62,.72,z*r*.62,{c:'#a3653a',bevel:.03,rz:x*.08})
   for(const z of [-1,1])b.box(r*1.6,.16,.16,0,1.36,z*r*.62,{c:'#6d4226',bevel:.03});for(const x of [-1,1])b.box(.16,.16,r*1.7,x*r*.55,1.5,0,{c:'#a3653a',bevel:.03})
   for(const z of [-1,1]){b.ring(.34,.05,0,1.05,z*r*.62,{c:c.metal,n:12,m:4});for(let i=0;i<3;i++)b.box(.04,.66,.04,0,1.05,z*r*.62,{c:c.metal,rz:i*PI/3})}
   for(const [u,l,a,col] of [[0,1.0,0,c.light],[-.4,.65,.5,c.pop],[.4,.7,-.5,c.mid]])crystal(b,u*r,.14,0,.2,l,col,a);break
 case 'market': case 'midway': { const two=c.k==='midway'?['#e9d3a6',c.seat]:['#f6e0b0',c.seat]
   for(const x of [-1,1])for(const z of [-1,1])b.cyl(.06,.5,x*r*.66,.39,z*r*.66,{c:c.metal,n:6})
   for(let i=0;i<12;i++){const a=i*tau/12,q=(i+1)*tau/12,R=r*1.02,p=j=>[R*sin(j),.62,-R*cos(j)];b.tri(p(a),p(q),[0,1.55,0],{c:two[i%2]});b.tri([R*sin(a),.62,-R*cos(a)],[R*sin((a+q)/2),.44,-R*cos((a+q)/2)],[R*sin(q),.62,-R*cos(q)],{c:two[(i+1)%2]})}
   drum(12,r*1.02,.04,.62,c.metal);finial(1.52);break}
 case 'clock': drum(8,r*.78,.55,.41,c.frame);for(let i=0;i<8;i++){const a=i*PI/4;b.box(.09,.62,.09,r*.8*sin(a),.44,r*.8*cos(a),{c:c.metal})}
   b.lathe([[r*.92,0],[r*.86,.28],[r*.6,.55],[r*.26,.72],[.05,.8]],0,.68,0,{c:[c.seatd,c.frame],n:8});drum(8,r*.95,.08,.7,c.metal);finial(1.46);break
 case 'collect': drum(8,r*.66,.45,.36,c.frame);b.ball(r*.72,0,.95,0,{c:'#cfeaff',glass:true,n:10,s:[1,1.05,1]});b.lathe([[0,0],[.3,.1],[.18,.35],[.0,.5]],0,.6,0,{c:c.glow,glow:true,n:6})
   for(let i=0;i<4;i++)b.ring(r*.73,.03,0,.95,0,{c:c.metal,ry:i*PI/4,n:16,m:3});drum(8,r*.7,.08,.6,c.metal);finial(1.68);break
 case 'paper': for(const [k,y] of [[1,.14],[.66,.8]]){const hw=w/2*k,hd=d/2*k,t=y+.55,ex=.14
     const P=[[-hw-ex,y,-hd-ex],[hw+ex,y,-hd-ex],[hw+ex,y,hd+ex],[-hw-ex,y,hd+ex]],Q=[[-hw*.5,t,-hd*.5],[hw*.5,t,-hd*.5],[hw*.5,t,hd*.5],[-hw*.5,t,hd*.5]]
     for(let i=0;i<4;i++){const j=(i+1)%4,col=i%2?'#c9ae84':'#f3e2bd';b.tri(P[i],P[j],Q[j],{c:col});b.tri(P[i],Q[j],Q[i],{c:col})}
     b.tri(Q[0],Q[1],Q[2],{c:'#e8482f'});b.tri(Q[0],Q[2],Q[3],{c:'#e8482f'});b.box(2*hw+2*ex,.07,2*hd+2*ex,0,y,0,{c:'#e8482f'})}
   finial(1.3);break
 case 'cloud': for(const [x,y,z,R] of [[-.45,.4,-.2,.62],[.4,.42,.15,.66],[0,.78,0,.7],[-.2,.34,.45,.5],[.3,.3,-.45,.5]])b.ball(R*r,x*r,y,z*r,{c:'#f2dfd0',detail:1,s:[1.1,.8,1]});finial(1.25);break
 case 'orchard': { const R=r*.95;for(let i=0;i<4;i++)b.at(0,0,0,i*PI/4,()=>b.bar([[-R,.14,0],[-R*.82,.95,0],[0,1.45,0],[R*.82,.95,0],[R,.14,0]],.05,{c:'#8a6a45',n:5,seg:12}))
   b.lathe([[R*.96,0],[R*.85,.6],[R*.55,1.05],[.03,1.28]],0,.14,0,{c:'#bfeee0',glass:true,n:8})
   b.cyl(.06,.6,0,.44,0,{c:'#62412f',n:6});for(let k=0;k<10;k++)b.at(0,0,0,k*tau/10,()=>leaf(b,0,.7,0,r*.7,(k%3)*.5+.3,k%2?c.leaf2:c.leaf,.18))
   b.ball(.18,0,.95,0,{c:c.bloom,detail:1,s:[1,1.3,1]});finial(1.45);break}
 default: finial(.14)
 }
}
// Riser disguises: one face of the box.
function disguise(b,c,L,h,how,seed){
 const R=rng(seed)
 b.box(L,h,PROUD,0,h/2,-PROUD/2,{c:c.deep})
 if(how==='tank'){
   const col=c.k==='crew'?'#5d7f9a':c.k==='under'?c.mid:c.k==='market'?'#a8683a':c.k==='dig'?'#8a5436':c.bronze
   const n=Math.max(3,Math.round(L/.7));for(let i=0;i<n;i++){const w=L/n;b.cyl(w*.54,h-.5,-L/2+w*(i+.5),.25+(h-.5)/2,-.01,{c:i%2?col:mix(col,'#ffffff',.13),n:8,s:[1,1,.3]})}
   for(const y of [.55,h*.38,h*.68,h-.4]){b.box(L+.08,.11,.19,0,y,-.095,{c:c.metal,bevel:.03});for(const k of [-1,1])b.ball(.03,k*L*.3,y,-.2,{c:c.deep,detail:0})}
   b.box(L+.06,.25,.2,0,.125,-.1,{c:c.deep,bevel:.04});b.box(L+.06,.25,.2,0,h-.125,-.1,{c:c.frame,bevel:.05})
   b.cyl(.24,.08,0,h*.53,-.15,{c:c.metal,rx:PI/2,n:12});b.cyl(.18,.09,0,h*.53,-.152,{c:'#fff1c4',rx:PI/2,n:12});b.box(.02,.15,.01,.04,h*.53+.05,-.2,{c:'#c0392b',rz:-.6})
   if(seed%3!==1){for(const k of [-1,1])b.box(.04,h-.4,.04,-L*.26+k*.16,(h-.4)/2+.2,-.175,{c:c.deep});for(let y=.5;y<h-.3;y+=.32)b.box(.32,.035,.035,-L*.26,y,-.175,{c:c.metal})}
   b.bar([[L*.32,.4,-.18],[L*.32,h*.3,-.18]],.035,{c:c.pop,n:5});b.ring(.12,.022,L*.32,1.0,-.19,{c:c.pop,n:10,m:4})
 }else if(how==='trunk'){
   // bark, not cloth: ridges of uneven girth that pinch and swell, broken by knots and limbs
   const lo=c.k==='tide'?'#4a2c3c':'#62412f',hi=c.k==='tide'?'#a87868':'#b88660'
   b.box(L,h,.02,0,h/2,-.05,{c:'#2a1822'})
   const n=Math.max(3,Math.round(L/.6));for(let i=0;i<n;i++){const w=L/n,x=-L/2+w*(i+.5),j=(R()-.5)*.3,fat=.34+R()*.2
     b.bar([[x+j*.3,.02,-.07],[x+j,h*(.22+R()*.12),-.06],[x-j*.6,h*(.5+R()*.12),-.07],[x+j*.8,h*(.74+R()*.1),-.05],[x,h-.05,-.04]],t=>w*(fat+.14*sin(t*11+i*2)-.1*t),{c:i%2?[lo,hi]:[lo,mix(hi,lo,.4)],seg:12})
     if(i%2===0)b.bar([[x,.8,-.07],[x+j,.25,-.13],[x+j*2,.02,-.16]],t=>w*(.42-.22*t),{c:lo,n:5,seg:4})}
   for(const [k,y] of [[-1,h*.5],[1,h*.68]]){const x=k*L*.3;b.bar([[x*.3,y-.5,-.08],[x,y-.1,-.14],[x+k*.22,y+.3,-.16]],t=>.12-.07*t,{c:hi,seg:6})
     for(let q=0;q<5;q++)leaf(b,x+k*.22,y+.32,-.18-q*.006,.34,(q-2)*.75,q%2?c.leaf2:c.leaf,.2)}
   for(const k of [-1,0,1]){const x=k*L*.33;b.bar([[x*.6,1.25,-.07],[x,.45,-.11],[x*1.25,.1,-.14],[x*1.4,0,-.16]],t=>.17-.11*t,{c:hi,n:6,seg:8})}
   for(let k=0;k<3;k++){const x=(R()-.5)*L*.6,y=1+k*1.15+R()*.3;if(y>h-.6)break
     if(k===1){b.ball(.24,x,y,-.1,{c:'#140c22',detail:1,s:[.8,1.3,.3]});b.ring(.22,.055,x,y,-.14,{c:hi,n:12,m:4,s:[.85,1.35,1]});b.ball(.06,x,y-.12,-.17,{c:c.glow,glow:true,detail:0})}
     else{for(let i=0;i<3;i++){const yy=y+i*.2,xx=x+(i-1)*.14;b.cyl(.14-i*.02,.05,xx,yy,-.14,{c:c.bloom,n:8,s:[1,1,.5]});b.cyl(.04,.08,xx,yy-.05,-.11,{c:'#e9d3a6',n:6})}}}
   for(let i=0;i<Math.round(L*6);i++)leaf(b,-L/2+L*R(),h-.1-R()*.45,-.12-R()*.07,.26+R()*.2,PI+(R()-.5)*2,R()>.5?c.leaf2:c.leaf,.17)
 }else if(how==='books'){
   const wood=['#4a2b36','#62412f'];b.box(L+.06,.34,.2,0,.17,-.1,{c:wood[0],bevel:.03});b.box(L+.06,.18,.2,0,h-.09,-.1,{c:wood[1],bevel:.04})
   for(const k of [-1,1])b.box(.12,h-.5,.18,k*(L/2-.06),.34+(h-.52)/2,-.09,{c:wood[1],bevel:.02})
   const sh=Math.floor((h-.55)/.62),gh=(h-.52)/sh
   for(let j=0;j<sh;j++){const y=.34+gh*j;b.box(L-.2,.06,.19,0,y+.03,-.095,{c:wood[1]})
     let x=-L/2+.16;while(x<L/2-.22){const w=.13+R()*.13,hh=gh*(.55+R()*.33),col=['#e8482f','#434184','#f3e2bd','#2f8a8a','#e8c57c','#8f2742'][R()*6|0]
       if(R()<.1){toy(b,R()*8|0,x+.16,y+.06,-.11,1.1,TOYS[R()*9|0],'#2a1d3d');x+=.34;continue}
       const f=-.14-R()*.04,a=y+.06,t=a+hh
       b.tri([x,a,f],[x+w,a,f],[x+w,t,f],[x,a,f],[x+w,t,f],[x,t,f],{c:col});b.tri([x,t,f],[x+w,t,f],[x+w,t,-.04],[x,t,f],[x+w,t,-.04],[x,t,-.04],{c:mix(col,'#000000',.3)});x+=w+.014}}
 }else{ // clock tower: rusticated shaft and a lit dial near the top
   for(let j=0;j<Math.floor((h-2)/.42);j++)b.box(L-.1,.36,.1,0,.62+j*.42,-.05,{c:j%2?c.body:c.frame,bevel:.025})
   b.box(L+.08,.34,.2,0,.17,-.1,{c:c.deep,bevel:.04});b.box(L+.08,.16,.2,0,h-.08,-.1,{c:c.frame,bevel:.04})
   const r=Math.min(L*.4,.72),y=h-.3-r
   b.box(L-.04,2*r+.2,.07,0,y,-.07,{c:c.deep});b.ring(r,.07,0,y,-.13,{c:c.metal,n:24,m:5});b.cyl(r,.05,0,y,-.105,{c:mix(c.glow,'#ffffff',.3),glow:true,rx:PI/2,n:24})
   for(let i=0;i<12;i++){const a=i*PI/6;b.box(.04,i%3?.08:.15,.015,r*.8*cos(a),y+r*.8*sin(a),-.14,{c:c.deep,rz:a-PI/2})}
   b.box(.055,r*.5,.02,-r*.16,y+r*.14,-.155,{c:c.deep,rz:.85});b.box(.035,r*.75,.02,r*.2,y+r*.2,-.17,{c:c.deep,rz:-.8});b.cyl(.06,.04,0,y,-.18,{c:c.metal,rx:PI/2,n:8})
   const {pts}=head(c,Math.min(L*.3,.5),2.1,.6);b.slab([[pts[0][0],.62],[pts.at(-1)[0],.62],...pts.slice().reverse()],.02,0,0,-.11,{c:'#0d0818'});trim(b,c,pts,.62,-.13,.045,c.metal)
   b.box(.04,.7,.02,0,1.45,-.135,{c:c.metal});b.cyl(.16,.04,0,1.05,-.15,{c:c.metal,rx:PI/2,n:12})
 }
}
function doorMap(doors){
 const out={}; if(!doors)return out
 if(Array.isArray(doors))for(const d of doors){if(typeof d==='string')out[d]=true;else if(Array.isArray(d))out[d[0]]=d[1]||true;else out[d.side||d.s]=d.w||d.width||true}
 else Object.assign(out,doors)
 return out
}
export function core({land,level='0',y=0,h=5.5,box:[x,z,w,d],kind='riser',doors,tag='',crown=true}){
 const c=pal(land),pile=c.k+'|'+level,H=Math.round(h*10)/10,D=doorMap(doors),seed=[...String(tag)].reduce((n,ch)=>n*31+ch.charCodeAt(0)|0,7)&255
 const sides={S:[[x,z],[x+w,z]],E:[[x+w,z],[x+w,z+d]],N:[[x+w,z+d],[x,z+d]],W:[[x,z+d],[x,z]]}; let tris=0
 for(const [side,[a,b]] of Object.entries(sides)){
   const F=frame(a,b),[mx,mz]=F.at(F.L/2),L=Math.round(F.L*10)/10
   let dw=D[side]; if(dw===true)dw={lift:1.8,stair:2.2,freight:2.4}[kind]||1.2; if(dw)dw=Math.round(Math.min(dw,F.L-(kind==='stair'?.7:1.15))*10)/10
   const how=DISGUISE[c.k]
   const g=kind==='riser'?part(`r|${c.k}|${L}|${H}|${seed%3}`,q=>disguise(q,c,L,H,how,seed%3+2))
     :part(`f|${c.k}|${kind}|${L}|${H}|${dw||0}|${seed%3}`,q=>face(q,c,L,H,kind,dw||0,seed%3))
   tris+=stamp(g,pile,mx,y,mz,F.ang,F.L/L)
 }
 const post_=kind==='riser'&&DISGUISE[c.k]==='trunk'?'trunk':kind==='freight'&&!['crew','under'].includes(c.k)?'lift':kind
 const P=part(`cp|${c.k}|${post_}|${H}`,q=>cornerPost(q,c,H,post_),true,false)
 for(const [px,pz] of [[x,z],[x+w,z],[x+w,z+d],[x,z+d]])tris+=stamp(P,pile,px,y,pz)
 if(crown){
   // long boxes (stairs) get one crown in the middle rather than a stretched one
   const cw=Math.min(w,d*1.25),cd=Math.min(d,w*1.25)
   const tree=kind==='riser'&&DISGUISE[c.k]==='trunk'
   const K=part(`cr|${c.k}|${kind==='freight'?'f':tree?'t':''}|${cw.toFixed(1)}|${cd.toFixed(1)}`,q=>kind==='freight'?freightCrown(q,cw,cd):tree?canopy(q,c,cw,cd):crownTop(q,c,cw,cd),false,false)
   tris+=stamp(K,pile,x+w/2,y+h,z+d/2)
   // a long box keeps a flat lid either side of the crown
   if(Math.max(w,d)>Math.min(w,d)*1.25)tris+=stamp(part(`lid|${c.k}|${w}|${d}`,q=>q.box(w,.1,d,0,.05,0,{c:c.deep}),false,false),pile,x+w/2,y+h,z+d/2)
 }
 return tris
}
function canopy(b,c,w,d){
 const R=rng(5),r=Math.max(w,d)/2
 for(let i=0;i<5;i++){const a=i*tau/5;b.bar([[0,0,0],[cos(a)*r*.45,.45,sin(a)*r*.45],[cos(a)*r*.8,.7,sin(a)*r*.8]],t=>.15-.09*t,{c:'#62412f',n:5,seg:6})}
 for(const [x,y,z,q] of [[0,1.2,0,.8],[-.75,.82,-.15,.55],[.72,.9,.2,.6],[.1,.8,-.75,.55],[-.15,.85,.75,.55],[.35,1.6,-.1,.5]])b.ball(q*r*.75,x*r,y,z*r,{c:[c.leaf,c.leaf2],detail:0,s:[1.15,.7,1.15]})
 for(let i=0;i<16;i++){const a=R()*tau,q=r*(.55+R()*.55);leaf(b,cos(a)*q,.55+R()*.95,sin(a)*q-.1,.3,PI+(R()-.5)*2.4,R()>.5?c.leaf2:c.leaf,.18)}
 for(let i=0;i<9;i++){const a=i*tau/9;b.ball(.09,cos(a)*r*.86,.75+(i%3)*.3,sin(a)*r*.86,{c:c.bloom,detail:0})}
}
function freightCrown(b,w,d){ // a quiet winch head, no lamp to draw a queue
 b.box(w*.9,.3,d*.9,0,.15,0,{c:'#2c4560',bevel:.08})
 for(const x of [-1,1]){b.box(.14,.7,.14,x*w*.28,.6,0,{c:'#5d7f9a',bevel:.03});b.box(.1,.1,d*.6,x*w*.28,.5,0,{c:'#1d2a3c'})}
 b.cyl(.3,w*.5,0,.95,0,{c:'#ff9a52',rz:PI/2,n:10});for(const x of [-1,1])b.cyl(.4,.08,x*w*.22,.95,0,{c:'#1d2a3c',rz:PI/2,n:10})
 b.box(w*.72,.12,.12,0,1.38,0,{c:'#ff9a52',bevel:.03})
}

// ------------------------------------------------------------------ gate between two lands
// One face of the gate, front at z=0 reaching to -.3; opening w x h; total width W.
function gateFace(b,c,w,h,LW,named){
 const hw=w/2, W=w+2*LW, top=h, {s,pts}=head(c,hw,top,0), yl=h+.55
 // spandrel over the legs, proud frame and lit order line
 spandrel(b,pts,W/2,0,yl,.16,-.08,[c.body,c.frame])
 trim(b,c,pts,.0,-.17,.075,c.metal)
 const inner=head(c,hw+.17,top+.17,0).pts;trim(b,c,inner,0,-.165,.035,c.bronze)
 for(const k of [-1,1]){const x=k*(hw+LW*.58)
   b.at(x,0,-.04,0,()=>post(b,c,yl-.05,.34))
   b.box(LW*.95,.3,.34,x-k*LW*.02,.15,-.17,{c:c.deep,bevel:.05})}
 // entablature with the land's cornice, a blank sign board and a crown
 b.box(W+.06,.6,.3,0,yl+.3,-.15,{c:c.mid,bevel:.04})
 if(!named){b.box(Math.min(w*.8,3.4),.46,.08,0,yl+.3,-.34,{c:c.metal,bevel:.02});b.box(Math.min(w*.8,3.4)-.14,.34,.04,0,yl+.3,-.39,{c:c.deep})}
 cornice(b,c,W+.2,yl+.98,2.6)
 crest(b,c,0,yl+1.33,-.24,.36)
 for(const k of [-1,1])crest(b,c,k*(W/2-.22),yl+1.17,-.22,.19)
}
export function gate({from,to,level='0',y=0,x,z,ang=0,w=5,h=3.6,depth=1.4,names}){
 const A=pal(to),B=pal(from),LW=clamp(w*.16,.7,1.1),W=w+2*LW,D=Math.max(1.2,depth),hw=w/2
 const nx=sin(ang),nz=-cos(ang), put=(g,pal_,off,turn=0)=>stamp(g,pal_.k+'|'+level,x+nx*off,y,z+nz*off,ang+turn)
 let tris=0
 // the front (towards `from`, seen while walking into `to`) and the back
 tris+=put(part(`g|${A.k}|${w}|${h}|${!!names}`,q=>gateFace(q,A,w,h,LW,!!names),true,false),A,D/2)
 tris+=put(part(`g|${B.k}|${w}|${h}|${!!names}`,q=>gateFace(q,B,w,h,LW,!!names),true,false),B,-D/2,PI)
 // the passage: darker than both streets, ceiling lower than the arch's crown
 const shade=(k)=>mix(k,'#06030c',.62)
 tris+=put(part(`gp|${A.k}|${B.k}|${w}|${h}|${D}`,q=>{
   const soffit=h*.93, yl=h+.55
   for(const k of [-1,1]){
     q.box(LW,yl,D-.3,k*(hw+LW/2),yl/2,0,{c:[shade(A.body),shade(A.mid)]})
     for(const [y0,col] of [[.14,shade(A.deep)],[1.05,A.bronze],[h*.6,A.bronze]])q.box(.06,y0<.5?.28:.07,D-.3,k*(hw-.03),y0,0,{c:col})
     for(const dz of [-.22,.22]){q.box(.08,h*.62,.1,k*(hw-.03),h*.31,dz*D,{c:shade(A.frame),bevel:.02});q.ball(.055,k*(hw-.09),h*.66,dz*D,{c:mix(A.glow,'#06030c',.2),glow:true,detail:0})}
   }
   q.box(w,yl-soffit,D-.3,0,(yl+soffit)/2,0,{c:shade(B.body)})
   for(const dz of [-.24,.24]){const {pts}=head(A,hw-.02,soffit,0);trim(q,A,pts,0,dz*D,.07,shade(dz<0?A.metal:dz>0?B.metal:'#8a6a50'))}
   q.box(W+.04,.2,D-.2,0,yl+.7,0,{c:shade(A.mid),bevel:.04});q.box(W-.3,.14,D-.3,0,yl+.54,0,{c:shade(A.deep)})
 },false,false),A,0)
 return tris
}

// ------------------------------------------------------------------ edge of an upper floor
// One piece of fascia W long, top at y=0, face towards -z.
function fascia(b,c,W){
 b.box(W,.55,.05,0,-.275,-.025,{c:c.body})
 b.box(W,.09,.12,0,-.045,-.06,{c:c.frame,bevel:.02});b.box(W,.05,.09,0,-.52,-.045,{c:c.metal})
 const n=Math.round(W/.4),p=W/n
 for(let i=0;i<n;i++){const x=-W/2+p*(i+.5),y=-.3,z=-.075
   switch(c.k){
   case 'tide': b.slab([[0,.16],[.09,0],[.07,-.08],[0,-.11],[-.07,-.08],[-.09,0]],.04,x,y,z,{c:i%2?c.seat:'#39b8c6'});b.bar([[x-p/2,y-.14,z],[x,y-.18,z],[x+p/2,y-.14,z]],.018,{c:c.metal,n:4});break
   case 'star': b.slab(star8(.13,.055),.04,x,y,z,{c:i%2?c.metal:c.pop});b.box(.04,.34,.03,x+p/2,y,z,{c:c.bronze});break
   case 'pipe': b.cyl(.07,p,x,y,z-.02,{c:c.metal,rz:PI/2,n:6});b.cyl(.095,.06,x+p/2,y,z-.02,{c:c.bronze,rz:PI/2,n:8});b.ball(.03,x,y+.14,-.06,{c:c.bronze,detail:0});break
   case 'dig': b.box(p*.9,.14,.06,x,y,-.06,{c:'#a3653a',bevel:.015});b.box(.09,.34,.09,x+p/2,y,-.07,{c:'#6d4226'});if(i%2)crystal(b,x,y-.04,-.1,.05,.2,c.light,PI);break
   case 'yard': b.slab([[-p/2,.14],[0,-.14],[p/2,.14]],.03,x,y,z,{c:i%2?'#e9d3a6':c.seat});b.box(p,.04,.05,x,y+.15,z,{c:c.metal});break
   case 'market': b.slab([[-p/2,.18],[p/2,.18],[p/2,-.02],[p*.3,-.11],[0,-.14],[-p*.3,-.11],[-p/2,-.02]],.05,x,y,z-.01,{c:i%2?'#f6e0b0':c.seat});break
   case 'clock': gear(b,x,y,z,i%2?.11:.15,8,.03,i%2?c.bronze:c.metal,c.deep,.04);break
   case 'collect': for(const s of [-1,1])b.box(.025,.5,.03,x,y+.02,-.065,{c:c.metal,rz:s*.72});b.ball(.04,x,y+.02,-.09,{c:c.seat,gem:true});break
   case 'midway': b.slab([[-p/2,.18],[p/2,.18],[0,-.14]],.04,x,y,z,{c:i%2?c.seat:'#e9d3a6'});b.ball(.035,x,y+.11,-.11,{c:c.pop,glow:true,detail:0});break
   case 'paper': for(const s of [-1,1])b.box(p/2+.02,.3,.02,x+s*p/4,y,-.08,{c:s<0?'#f3e2bd':'#c9ae84',ry:s*.35});b.box(p,.04,.04,x,y-.17,-.08,{c:'#e8482f'});break
   case 'cloud': b.ball(p*.5,x,y-.04-(i%2)*.04,-.06,{c:i%2?c.frame:c.light,detail:1,s:[1,.75,.45]});break
   case 'orchard': for(const s of [-1,0,1])leaf(b,x,y+.2,-.09-Math.abs(s)*.01,.3+(s?0:.08),PI+s*.65,(i+s)%2?c.leaf2:c.leaf,.17);if(i%3===0)b.ball(.04,x+.05,y-.05,-.12,{c:c.bloom,detail:0});break
   case 'crew': b.box(p*.7,.22,.06,x,y,-.06,{c:i%2?c.light:c.metal,bevel:.02});break
   default: b.box(p*.55,.3,.03,x,y,-.06,{c:i%2?'#ffb845':c.deep,rz:-.55})
   }
 }
 for(const x of [-W/4,W/4]){b.box(.11,.09,.09,x,-.59,-.06,{c:c.bronze});b.box(.07,.006,.05,x,-.633,-.06,{c:c.glow,glow:true})}
}
export function edge({land,level='1',y=0,path,closed=false}){
 const c=pal(land),pile=c.k+'|'+level,pts=closed?[...path,path[0]]:path; let tris=0
 let flip=false
 if(closed){let A=0;for(let i=0;i<path.length;i++){const p=path[i],q=path[(i+1)%path.length];A+=p[0]*q[1]-q[0]*p[1]}flip=A>0}
 const G=part(`e|${c.k}`,g=>fascia(g,c,1.6),false)
 for(let i=1;i<pts.length;i++){
   const F=frame(flip?pts[i]:pts[i-1],flip?pts[i-1]:pts[i]); if(F.L<.05)continue
   const n=Math.max(1,Math.round(F.L/1.6)),p=F.L/n
   for(let k=0;k<n;k++){const [x,z]=F.at(p*(k+.5));tris+=stamp(G,pile,x,y,z,F.ang,p/1.6)}
 }
 return tris
}

// Other modules may add parts in a land's own shapes. They join the same mesh, so they cost no extra draw.
export {pal,head,trim,spandrel,crest,cornice}
// Parts that stand on a crew floor lose the faces that look straight down below seat height: no eye gets under them.
function trimUnder(g){
 if(g.under)return g;g.under=true
 for(const k of ['solid','glow'])if(g[k]){const P=g[k].attributes.position.array,C=g[k].attributes.color.array,p=[],c=[]
  for(let i=0;i<P.length;i+=9){const ax=P[i+3]-P[i],ay=P[i+4]-P[i+1],az=P[i+5]-P[i+2],bx=P[i+6]-P[i],by=P[i+7]-P[i+1],bz=P[i+8]-P[i+2],nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,a=Math.hypot(nx,ny,nz)
   if(a<4e-5||(ny/a<-.95&&Math.max(P[i+1],P[i+4],P[i+7])<.75)||(Math.abs(ny/a)<.2&&Math.max(P[i+1],P[i+4],P[i+7])<.2&&Math.max(P[i+1],P[i+4],P[i+7])-Math.min(P[i+1],P[i+4],P[i+7])<.026))continue // undersides, and the edges of floor paint
   for(let j=0;j<9;j++){p.push(P[i+j]);c.push(C[i+j])}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.computeVertexNormals();g[k]=q}
 g.tris=['solid','glow','glass'].reduce((s,k)=>s+(g[k]?g[k].attributes.position.count/3:0),0);return g
}
// Crew pieces that hang flat on a wall also lose their backs.
const HUNG=/^(wel|wash|recv|mural|bk\|(notice|freezers|flow|permit|sleep|sketch|mirror|hooks|orders)|st\|(lost|ours|holes)|tide\|end|shift\|wall|mt\|parts)/
export const fit=(key,build,land,level,x,y,z,ang=0,ground=true)=>{const g=part(key,build,ground,HUNG.test(key));if((land==='crew'||land==='under')&&ctx.P&&Math.abs(y-ctx.P.levels[level])<.3)trimUnder(g);return stamp(g,pal(land).k+'|'+level,x,y,z,ang)}

// ------------------------------------------------------------------ review sheet
export const SHEET={lands:['tide','star','pipe','dig','yard','market','clock','collect','midway','paper','cloud','orchard','crew','under'],kinds:['niche','shop','works','living','relief','plain']}
export function sheet(){
 const {lands,kinds}=SHEET
 const figure=(x,z)=>{const g=part('fig',b=>{b.cyl(.2,1.2,0,.6,0,{c:'#8d8d8d',r2:.14,n:8});b.ball(.17,0,1.53,0,{c:'#b9b9b9',detail:1})});stamp(g,'fig|0',x,0,z)}
 // walls: one row per land (z = -14*i), one 12 m run of each kind side by side (x = 14*k)
 lands.forEach((l,i)=>kinds.forEach((k,j)=>{const z=-14*i,x=14*j;wall({land:l,level:'0',y:0,h:4.2,a:[x,z],b:[x+12,z],kind:k});figure(x+1.2,z-.9)}))
 // cores: east block. columns lift, stair, freight, riser
 const ck=[['lift',[3.6,3.4],{S:1.8}],['stair',[4.5,4],{S:2.2}],['freight',[3.4,3.6],{S:2.3}],['riser',[2,3],null]]
 lands.forEach((l,i)=>ck.forEach(([k,[w,d],doors],j)=>{const x=100+8*j,z=-14*i;core({land:l,level:'0',h:5.5,box:[x,z,w,d],kind:k,doors,tag:l+k});figure(x-.7,z-.9)}))
 // gates
 ;[['star','tide'],['dig','clock'],['market','orchard'],['pipe','cloud'],['midway','paper'],['yard','collect'],['crew','under']].forEach(([from,to],i)=>{gate({from,to,x:150,z:-18*i,w:i%2?4:5.5,h:i%2?3.2:3.8});figure(150-1,-18*i-1.6)})
 // edges: a closed opening at y=4 per land
 lands.forEach((l,i)=>{const x=180,z=-14*i;edge({land:l,y:4,path:[[x,z],[x+6,z],[x+6,z+5],[x,z+5]],closed:true})})
 SHEET.kinds.forEach((k,j)=>{wall({land:'tide',h:3.2,a:[14*j,28],b:[14*j+7.3,28],kind:k});wall({land:'clock',h:5.5,a:[14*j,14],b:[14*j+10,17],kind:k});figure(14*j+1,26.8)})
 finishWalls()
}
