// Street furniture, set B: market, clock, collect, midway, paper, cloud, orchard.
// Each land: bin_ bin1_ bench_ perch_ lamp_ pendant_ sconce_ planter_ tree_ rail_ railpost_ queue_ stall_.
// Rails run from x=-1 to x=1 with their post at the west end; railpost_ closes a run at x=+1. A queue post stands at its
// origin and its rope runs 1.5 m east. Stalls sell from the south side; the vendor stands to the north.
import {define as defineProp,place,mix,shade,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'

export const LAND_KEYS_B=['market','clock','collect','midway','paper','cloud','orchard']

// The three waste openings keep one colour and one shape in every land, so nobody has to relearn them.
const BOTTLE='#62e2ee', PACK='#ffd65a', LEFT='#a2e26c', HOLE='#0d0816'

// Thin and small things get few sides: it is invisible from a few steps and keeps the set inside its budgets.
function thrifty(b){
 const {ring,bar,cyl,lathe,ball}=b
 b.ring=(R,r,x,y,z,o={})=>ring(R,r,x,y,z,{...o,m:Math.min(o.m||6,r<.026?3:4),n:Math.max(7,Math.min(o.n||18,Math.round(5+R*28)))})
 b.bar=(pts,r,o={})=>{const R=typeof r==='number'?r:r(0),n=Math.min(o.n||6,R<.032?3:R<.06?4:5),seg=o.smooth===false?o.seg:Math.max(2,Math.ceil((o.seg||(pts.length-1)*4)*.6));return bar(pts,r,{...o,n,seg})}
 b.cyl=(r,h,x,y,z,o={})=>cyl(r,h,x,y,z,{...o,n:r<.045?Math.min(o.n||10,5):r<.1?Math.min(o.n||10,7):o.n})
 b.lathe=(p,x,y,z,o={})=>{const R=Math.max(...p.map(q=>q[0]));return lathe(p,x,y,z,o.arc?o:{...o,n:Math.min(o.n||12,R<.075?5:R<.15?8:R<.3?10:R<.55?12:14)})}
 b.ball=(r,x,y,z,o={})=>ball(r,x,y,z,r<.13&&!o.n?{...o,detail:0}:o)
 return b
}
const define=(name,build,opt)=>defineProp(name,b=>build(thrifty(b)),opt)

/* ---------- shapes ---------- */
const rect=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]
const oct=(w,h,k)=>{const x=w/2,y=h/2;return[[-x+k,-y],[x-k,-y],[x,-y+k],[x,y-k],[x-k,y],[-x+k,y],[-x,y-k],[-x,-y+k]]}
const poly=(n,rx,ry=rx,from=PI/2)=>Array.from({length:n},(_,i)=>{const a=from+tau*i/n;return[cos(a)*rx,sin(a)*ry]})
const star=(n,R,r,from=PI/2)=>Array.from({length:n*2},(_,i)=>{const a=from+PI*i/n,q=i%2?r:R;return[cos(a)*q,sin(a)*q]})
// Crescent opening to the right. R outer radius, t the thickest part.
const moon=(R,t,n=9)=>{const p=[];for(let i=0;i<=n;i++){const a=PI*.5+PI*i/n;p.push([cos(a)*R,sin(a)*R])}
 for(let i=n-1;i>0;i--){const a=PI*.5+PI*i/n;p.push([cos(a)*(R-t),sin(a)*R*.97])}return p}
// A valance: flat top, n rounded or pointed tongues below. Origin mid top.
const valance=(w,h,drop,n,pointed)=>{const p=[[-w/2,0],[-w/2,-h]],s=w/n;for(let i=0;i<n;i++){const x=-w/2+s*i
  if(pointed)p.push([x+s/2,-h-drop]);else p.push([x+s*.18,-h-drop*.75],[x+s/2,-h-drop],[x+s*.82,-h-drop*.75]);p.push([x+s,-h])}p.push([w/2,0]);return p}
// Half disc with scalloped edge, standing on its flat side.
const fan=(R,n,d=.12)=>{const p=[[R,0]];for(let i=0;i<n;i++){const a=PI*(i+.5)/n,e=PI*(i+1)/n;p.push([cos(a)*R*(1+d),sin(a)*R*(1+d)],[cos(e)*R,sin(e)*R])}return p}
// Chamfered block: 28 triangles.
const ch=(b,w,h,d,x,y,z,r,o)=>b.slab(rect(w-2*r,h-2*r),d-2*r,x,y,z,{...o,bevel:r})
const disc=(b,r,depth,x,y,z,o,n=12)=>b.slab(poly(n,r),depth,x,y,z,o)
// Two empty display steps at the front of a cart: boards for toys on solid risers, one trim line each.
function steps(b,riser,board,trim){
 for(const [h,z] of[[.42,-.36],[.19,-.6]]){b.box(1.96,h,.24,0,h/2,z,{c:riser});ch(b,2.06,.05,.28,0,h+.025,z-.005,.015,{c:board});b.box(1.98,.035,.02,0,h-.06,z-.125,{c:trim})}
}
const band=(b,R,y,c,h=.022,n=12,x=0,z=0)=>b.lathe([[R-.006,-h],[R+.016,0],[R-.006,h]],x,y,z,{c,n})
// Closed convex lump from triangles, wound to face away from its middle.
function hull(b,faces,o){
 const all=faces.flat(),mid=[0,1,2].map(k=>all.reduce((s,p)=>s+p[k],0)/all.length),out=[]
 for(let [p,q,r] of faces){const u=q.map((v,i)=>v-p[i]),w=r.map((v,i)=>v-p[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]
  const c=[0,1,2].map(k=>(p[k]+q[k]+r[k])/3-mid[k]);if(n[0]*c[0]+n[1]*c[1]+n[2]*c[2]>0)[q,r]=[r,q];out.push(p,q,r)}
 b.tri(...out,o)
}
// Faceted leaf from a to tip; lift raises the middle, w is the half width. 8 triangles.
function leaf(b,a,tip,w,c,lift=.08,t=.03){
 const m=a.map((v,i)=>v+(tip[i]-v)*.5);m[1]+=lift
 const dx=tip[0]-a[0],dz=tip[2]-a[2],l=Math.hypot(dx,dz)||1,sx=-dz/l*w,sz=dx/l*w
 const L=[m[0]+sx,m[1],m[2]+sz],R=[m[0]-sx,m[1],m[2]-sz],U=[m[0],m[1]+t,m[2]],D=[m[0],m[1]-t,m[2]]
 hull(b,[[a,L,U],[a,U,R],[L,tip,U],[U,tip,R],[a,D,L],[a,R,D],[L,D,tip],[D,R,tip]],{c})
}
const sprig=(b,x,y,z,n,len,up,c,w=.09,from=0)=>{for(let i=0;i<n;i++){const a=from+tau*i/n+(i%2)*.25,l=len*(1-(i%3)*.13)
 leaf(b,[x,y,z],[x+sin(a)*l,y+up*(1-(i%2)*.35),z+cos(a)*l],w,i%2?c:mix(c,'#ffffff',.12),up*.45+.04)}}
// Five-petal bloom as a shallow faceted star.
const bloom=(b,x,y,z,r,c,heart)=>{const P=star(5,r,r*.5,0).map(([p,q])=>[x+p,y,z+q]),T=[x,y+r*.45,z],B=[x,y-r*.3,z]
 hull(b,P.flatMap((p,i)=>{const q=P[(i+1)%10];return[[p,q,T],[p,B,q]]}),{c});b.ball(r*.28,x,y+r*.4,z,{c:heart,gem:true})}
// Cable or rope swag between two points.
const swag=(b,a,z,sag,r,c,n=8,sides=4)=>b.bar([a,[(a[0]+z[0])/2,Math.min(a[1],z[1])-sag,(a[2]+z[2])/2],z],r,{c,seg:n,o:sides,n:sides})

/* The three openings on an upright face at depth z (negative is the front). rim is the metal that frames them. */
function openings(b,y,z,rim,xs=[-.48,0,.48]){
 // bottles: a round port
 disc(b,.15,.035,xs[0],y,z-.012,{c:rim},12);disc(b,.118,.012,xs[0],y,z-.033,{c:BOTTLE},12);disc(b,.09,.012,xs[0],y,z-.041,{c:HOLE},12)
 // packaging: a wide letter slot
 b.slab(oct(.41,.17,.05),.035,xs[1],y,z-.012,{c:rim});b.slab(oct(.365,.128,.035),.012,xs[1],y,z-.033,{c:PACK});b.box(.31,.064,.012,xs[1],y,z-.041,{c:HOLE})
 // leftovers: a square mouth with its flap hung from the top and standing ajar
 b.box(.29,.29,.035,xs[2],y,z-.012,{c:rim});b.box(.242,.242,.012,xs[2],y,z-.033,{c:LEFT});b.box(.196,.196,.012,xs[2],y,z-.041,{c:HOLE})
 b.box(.19,.15,.016,xs[2],y+.015,z-.072,{c:LEFT,rx:.34});b.box(.08,.022,.025,xs[2],y-.045,z-.101,{c:rim,rx:.34})
}
const rail2=(b,y,c,r=.035,z=0)=>b.cyl(r,2,0,y,z,{c,rz:PI/2,n:6})

/* =============================================================== CANOPY MARKET: scallops, stacked discs, brass, fruit */
{const L=LANDS.market,[tile,tile2]=L.floor,[w0,w1,w2]=L.wall,[br,brd]=L.metal,[sea,sead]=L.seat,[lf,lf2,pink]=L.leaf,cream='#fbe3b4'
const flutes=(b,n,x0,x1,y,h,z,c)=>{for(let i=0;i<n;i++)b.cyl(.036,h,x0+(x1-x0)*i/(n-1),y,z,{c,n:6,open:true})}
define('bin_market',b=>{
 ch(b,1.46,.1,.52,0,.05,0,.025,{c:brd})
 ch(b,1.42,.62,.45,0,.4,0,.03,{c:w0});flutes(b,13,-.63,.63,.4,.56,-.225,w1)
 ch(b,1.5,.06,.55,0,.73,0,.02,{c:br})
 ch(b,1.44,.36,.42,0,.94,.03,.03,{c:cream});openings(b,.93,-.185,brd)
 ch(b,1.5,.06,.52,0,1.15,.02,.02,{c:br})
 b.slab(valance(1.46,.015,.045,9),.025,0,1.125,-.205,{c:w1})
 b.lathe([[.19,0],[.17,.035],[.09,.07],[0,.08]],0,1.18,0,{c:w1,n:8,s:[1.6,1,1]});b.ball(.035,0,1.28,0,{c:br,gem:true})
})
define('bin1_market',b=>{
 b.lathe([[.19,0],[.2,.06],[.14,.09]],0,0,0,{c:brd,n:10})
 b.lathe([[.14,.08],[.25,.2],[.27,.44],[.23,.68],[.19,.74]],0,0,0,{c:[w0,w2],n:10})
 b.lathe([[.23,.73],[.26,.77],[.2,.8]],0,0,0,{c:br,n:10})
 b.lathe([[.19,.79],[.18,.86],[.12,.93],[0,.95]],0,0,0,{c:w1,n:10})
 b.ring(.085,.02,0,.66,-.245,{c:br,m:4,n:10});disc(b,.08,.06,0,.66,-.215,{c:HOLE},10)
 leaf(b,[0,.93,0],[.16,1.06,0],.055,lf2,.05);leaf(b,[0,.93,0],[-.12,1.04,.04],.045,lf,.04)
})
define('bench_market',b=>{
 ch(b,2.16,.12,.56,0,.06,.02,.025,{c:br});ch(b,2.08,.22,.5,0,.23,.03,.03,{c:w0})
 for(const x of[-.68,0,.68]){ch(b,.66,.13,.54,x,.395,-.02,.05,{c:sea});b.slab([[-.32,0],[.32,0],[.32,.3],[.22,.41],[0,.45],[-.22,.41],[-.32,.3]],.09,x,.45,.23,{c:sea,bevel:.022,rx:-.1});for(const d of[-.11,.11])b.box(.03,.3,.02,x+d,.64,.155,{c:mix(sea,'#ffffff',.22),rx:-.1})}
 ch(b,2.14,.07,.14,0,.88,.265,.025,{c:br})
 // arm at the west end: a brass-capped post with a fruit slice facing the street
 b.box(.1,.36,.1,-1.05,.45,-.2,{c:brd});ch(b,.13,.06,.54,-1.05,.67,.03,.022,{c:br});disc(b,.14,.06,-1.05,.57,-.26,{c:br},12);disc(b,.105,.075,-1.05,.57,-.26,{c:w2},12);disc(b,.03,.085,-1.05,.57,-.26,{c:cream},6)
})
define('perch_market',b=>{
 b.lathe([[.19,0],[.2,.04],[.08,.08],[.055,.2],[.1,.25],[.05,.29],[.12,.34]],0,0,0,{c:[brd,br],n:12})
 b.lathe([[.2,.33],[.25,.36],[.245,.42],[.19,.452],[0,.458]],0,0,0,{c:sea,n:14})
})
define('lamp_market',b=>{
 b.lathe([[.21,0],[.22,.08],[.14,.14],[.11,.34],[.14,.4],[.065,.46]],0,0,0,{c:brd,n:10})
 b.cyl(.052,2.3,0,1.6,0,{c:br,r2:.038,n:8})
 for(const [y,r] of[[1.1,.09],[2.3,.085]])b.lathe([[.045,0],[r,.04],[.045,.08]],0,y,0,{c:w2,n:8})
 b.lathe([[.04,2.68],[.2,2.8],[.2,2.84]],0,0,0,{c:br,n:14})
 shade(b,0,0,0,[[.42,2.9],[.36,3.07],[.18,3.2],[0,3.23]],[w1,w2],L.glow,{n:10,up:3.13,r:.13})
 b.ring(.42,.022,0,2.9,0,{c:br,rx:PI/2,m:3,n:10});for(const s of[-1,1])b.bar([[s*.12,2.82,0],[s*.3,3.0,0]],.014,{c:br,n:3,smooth:false})
 b.around(10,(i,a)=>b.ball(.04,0,2.87,.4,{c:i%2?br:pink,gem:true}))
 b.ball(.055,0,3.28,0,{c:br,detail:0})
})
define('pendant_market',b=>{
 b.lathe([[0,-.03],[.09,-.03],[.11,0]],0,0,0,{c:brd,n:10});b.cyl(.016,.7,0,-.36,0,{c:br,n:6});b.ball(.045,0,-.4,0,{c:br,detail:0})
 b.lathe([[.43,-.93],[.42,-.89],[.28,-.8],[.12,-.72],[.03,-.69]],0,0,0,{c:[br,mix(br,'#fff4cc',.3)],n:16})
 b.ring(.425,.018,0,-.925,0,{c:brd,rx:PI/2,m:4,n:16})
 b.lathe([[.03,-.91],[.42,-.925]],0,0,0,{c:w1,n:16})
 shade(b,0,0,0,[[.31,-1.16],[.3,-.9]],[w1,w2],L.glow,{n:14,up:-.94,r:.14})
},{ground:false})
define('sconce_market',b=>{
 disc(b,.11,.04,0,0,-.02,{c:brd},10)
 b.slab(fan(.21,5),.035,0,.02,-.06,{c:br,bevel:.008});b.slab(fan(.13,4),.05,0,.02,-.09,{c:w2});
 b.lathe([[0,-.14],[.09,-.11],[.15,-.02],[.16,.03]],0,0,-.14,{c:[w1,w2],n:10});b.lathe([[0,.0],[.12,.0]],0,.055,-.14,{c:L.glow,glow:true,n:10,rx:PI})
 b.ring(.165,.014,0,.03,-.14,{c:br,rx:PI/2,m:3,n:10});b.ball(.028,0,-.17,-.14,{c:br,gem:true})
},{ground:false})
define('planter_market',b=>{
 ch(b,1.74,.09,.66,0,.045,0,.025,{c:brd});ch(b,1.68,.4,.6,0,.28,0,.05,{c:w0});flutes(b,13,-.75,.75,.29,.34,-.3,w1)
 ch(b,1.8,.08,.7,0,.51,0,.025,{c:br});b.box(1.64,.03,.56,0,.555,0,{c:'#2a1622'})
 b.slab(valance(1.68,.02,.055,8),.02,0,.47,-.34,{c:cream})
 for(const [x,h,i] of[[-.55,.34,0],[0,.5,1],[.55,.3,2]]){b.cyl(.025,h,x,.56+h/2,.03,{c:lf,n:5});sprig(b,x,.58,0,7,.36,.3,lf,.1,i);sprig(b,x,.56+h,.03,5,.25,.18,lf2,.075,i*2)
  bloom(b,x,.66+h,.03,.14,pink,L.glow)}
 for(const x of[-.66,-.28,.28,.66])sprig(b,x,.56,-.14,5,.24,.12,x*x>.2?lf2:lf,.08,x*5)
 bloom(b,-.3,.77,-.2,.09,L.glow,br);bloom(b,.33,.73,-.18,.1,w2,br)
})
define('tree_market',b=>{
 b.lathe([[.68,0],[.73,.06],[.66,.12],[.62,.36],[.68,.4]],0,0,0,{c:[w0,w1],n:16})
 b.lathe([[.68,.39],[.75,.43],[.74,.47],[.62,.49],[.55,.46],[.5,.38]],0,0,0,{c:br,n:16})
 b.lathe([[.52,.38],[.3,.44],[0,.45]],0,0,0,{c:'#2a1622',n:12});sprig(b,0,.45,0,9,.46,.25,lf,.11)
 b.bar([[0,.42,0],[.07,1.2,0],[-.06,2,0],[0,2.7,0],[.02,3.3,0]],t=>.1-.055*t,{c:brd,n:7,seg:12})
 // three scalloped parasol discs, like the canteen's stacked sign
 const tier=(y,R,c,x,z)=>{b.lathe([[.05,-.05],[R*.97,0],[R,.06],[R*.72,.19],[R*.3,.27],[0,.29]],x,y,z,{c:[mix(c,L.wall[0],.3),c],n:14})
  b.around(11,(i,a)=>b.at(x,0,z,0,()=>b.ball(R*.17,0,y+.025,R*.94,{c,detail:0,s:[1,.55,1]})))
  b.lathe([[0,-.09],[R*.45,-.06],[R*.5,-.02]],x,y,z,{c:mix(c,'#ffffff',.35),n:10})}
 tier(2.32,.82,w1,.03,0);tier(2.86,.64,lf2,-.05,.03);tier(3.32,.46,pink,.04,0)
 b.ball(.14,.02,3.7,0,{c:w2,detail:0});leaf(b,[.02,3.8,0],[.3,3.98,0],.09,lf2,.07);leaf(b,[.02,3.8,0],[-.2,3.95,.06],.07,lf,.05)
})
const panel=(b)=>{b.box(2,.1,.09,0,.05,0,{c:brd});b.box(1.94,.82,.04,.02,.51,0,{c:w0});b.box(1.94,.08,.07,.02,.95,0,{c:br})
 for(let i=0;i<3;i++){const x=-.62+i*.64;b.slab(fan(.27,5,.09),.075,x,.14,0,{c:w1});disc(b,.08,.09,x,.22,0,{c:br},6);if(i<2)b.box(.03,.5,.065,x+.32,.62,0,{c:br})}
 rail2(b,1.06,br,.042)}
const post=(b,x)=>{ch(b,.14,.06,.14,x,.03,0,.015,{c:brd});b.cyl(.05,1.04,x,.55,0,{c:br,n:8});b.lathe([[.05,0],[.075,.04],[.04,.08],[.07,.12],[0,.17]],x,1.04,0,{c:br,n:8})}
define('rail_market',b=>{panel(b);post(b,-1)})
define('railpost_market',b=>post(b,0))
define('queue_market',b=>{
 b.lathe([[.17,0],[.175,.03],[.06,.07],[0,.08]],0,0,0,{c:brd,n:10});b.cyl(.028,.78,0,.45,0,{c:br,n:6})
 b.lathe([[.028,.83],[.065,.86],[.03,.89]],0,0,0,{c:br,n:8});b.ball(.055,0,.925,0,{c:L.wall[2],detail:0})
 swag(b,[0,.83,0],[1.5,.83,0],.22,.028,sea,10,5)
})
define('stall_market',b=>{
 for(const x of[-1.17,1.17]){b.ring(.31,.05,x,.36,.15,{c:br,ry:PI/2,m:4,n:16});for(let i=0;i<4;i++)b.box(.05,.6,.045,x,.36,.15,{c:brd,rx:i*PI/4});disc(b,.08,.13,x,.36,.15,{c:br,ry:PI/2},8)}
 ch(b,2.14,.56,.72,0,.55,.14,.06,{c:w0});flutes(b,17,-.96,.96,.55,.5,-.22,w1);ch(b,2.3,.07,.86,0,.865,.12,.025,{c:br});ch(b,2.22,.03,.78,0,.91,.12,.01,{c:cream})
 steps(b,w0,cream,br)
 for(const x of[-1.14,1.14])for(const z of[-.32,.5]){b.cyl(.033,1.75,x,1.77,z,{c:br,n:6});b.ball(.06,x,2.2,z,{c:br,detail:0})}
 // canopy: a ribbed oval awning in two colours
 for(let i=0;i<14;i++){const a=tau*i/14,d=tau*(i+1)/14,c=i%2?w1:cream,P=(t,r,y)=>[cos(t)*1.34*r,y,sin(t)*.75*r+.01]
  hull(b,[[P(a,1,2.6),P(d,1,2.6),P(d,.6,2.84)],[P(a,1,2.6),P(d,.6,2.84),P(a,.6,2.84)],[P(a,.6,2.84),P(d,.6,2.84),[0,2.93,.01]],[P(a,1,2.6),[0,2.55,.01],P(d,1,2.6)]],{c})
  const m=P((a+d)/2,1.01,2.58);b.ball(.14,...m,{c,detail:0,s:[1,.7,.55],ry:(a+d)/2+PI/2})}
 b.lathe([[.14,0],[.1,.06],[.04,.08],[.08,.16],[0,.23]],0,2.91,.01,{c:br,n:8})
 for(const x of[-.7,.7]){b.cyl(.008,.24,x,2.45,-.3,{c:brd,n:4,open:true});b.lathe([[0,-.09],[.09,-.05],[.1,0]],x,2.29,-.3,{c:L.glow,glow:true,n:8});b.lathe([[.14,0],[.03,.06],[0,.07]],x,2.29,-.3,{c:br,n:8})}
})
}

/* =============================================================== CLOCKWORK GARDEN: crescents, gears, keys, springs, long leaves */
{const L=LANDS.clock,[g0,g1,g2]=L.wall,[br,brd]=L.metal,[sea,sead]=L.seat,[lf,lf2,bl]=L.leaf,glassA='#cfe9c8',glassB=L.pop
const gear=(b,R,n,depth,x,y,z,c,o={})=>{const p=[];for(let i=0;i<n;i++){const a=tau*i/n,s=tau/n;for(const [f,r] of[[0,.8],[.28,1],[.62,1]])p.push([cos(a+s*f)*R*r,sin(a+s*f)*R*r])}b.slab(p,depth,x,y,z,{c,...o})}
// wind-up key: stem pointing east with two round lobes
const key=(b,x,y,z,s,c,o={})=>b.at(x,y,z,o.ry||0,()=>{b.cyl(.025*s,.14*s,.07*s,0,0,{c,rz:PI/2,n:6});for(const d of[1,-1])b.ring(.07*s,.024*s,.16*s,d*.082*s,0,{c,m:3,n:7});b.box(.07*s,.07*s,.05*s,.145*s,0,0,{c})})
const coil=(b,x,y0,y1,z,R,turns,r,c,n=8)=>{const p=[];for(let i=0;i<=turns*n;i++){const a=tau*i/n;p.push([x+cos(a)*R,y0+(y1-y0)*i/(turns*n),z+sin(a)*R])}b.bar(p,r,{c,n:4,smooth:false})}
define('bin_clock',b=>{
 for(const x of[-.6,.6]){gear(b,.13,6,.1,x,.12,-.17,brd);b.box(.12,.2,.1,x,.1,.17,{c:brd})}
 ch(b,1.4,.08,.5,0,.2,0,.025,{c:br})
 b.slab([[-.7,0],[.7,0],[.7,.86],[.45,.98],[0,1.03],[-.45,.98],[-.7,.86]],.44,0,.23,0,{c:g0})
 b.slab([[-.63,.06],[.63,.06],[.63,.47],[-.63,.47]],.03,0,.23,-.222,{c:g1})
 for(const x of[-.21,.21])b.box(.03,.41,.05,x,.49,-.23,{c:br})
 openings(b,.93,-.222,br)
 b.bar([[-.72,1.09,-.19],[-.45,1.22,-.19],[0,1.27,-.19],[.45,1.22,-.19],[.72,1.09,-.19]],.032,{c:br,seg:14,n:5})
 b.bar([[-.72,1.09,.19],[-.45,1.22,.19],[0,1.27,.19],[.45,1.22,.19],[.72,1.09,.19]],.032,{c:br,seg:14,n:5})
 gear(b,.11,7,.05,0,.48,-.245,br);disc(b,.04,.07,0,.48,-.25,{c:g2},8)
 key(b,.69,.62,0,.7,br)
})
define('bin1_clock',b=>{
 b.lathe([[.27,0],[.27,.07],[.2,.075]],0,0,0,{c:brd,n:10})
 b.lathe([[.2,.06],[.25,.12],[.25,.58],[.21,.63]],0,0,0,{c:[g0,g1],n:12})
 for(const y of[.16,.52])band(b,.25,y,br,.024,10)
 coil(b,0,.63,.78,0,.16,2,.02,br,7);b.cyl(.09,.16,0,.71,0,{c:HOLE,n:8})
 b.lathe([[.14,.8],[.24,.79],[.26,.83],[.18,.93],[.09,.95],[.08,.9]],0,0,0,{c:br,n:12});b.lathe([[.085,.91],[0,.905]],0,0,0,{c:HOLE,n:12})
 key(b,.23,.38,0,.65,br)
})
define('bench_clock',b=>{
 for(const x of[-.85,.85]){gear(b,.19,8,.1,x,.19,-.16,brd);b.box(.12,.32,.1,x,.16,.2,{c:brd});disc(b,.05,.13,x,.19,-.16,{c:br},6)}
 ch(b,2.14,.09,.56,0,.345,0,.025,{c:br});ch(b,2.06,.08,.54,0,.425,-.02,.035,{c:sea})
 // back of long curved leaves fanning from the middle
 const blade=(x,h,lean,c,z)=>b.slab([[-.07,0],[.07,0],[.11+lean*.5,h*.55],[lean*1.35,h],[-.09+lean*.45,h*.5]],.05,x,.47,z,{c,rx:-.12,bevel:.008})
 for(let i=0;i<9;i++){const u=(i-4)/4;blade(u*.86,.44-Math.abs(u)*.1,u*.12,i%2?g1:g2,.23+(i%2)*.012)}
 b.bar([[-1.02,.74,.27],[-.5,.87,.3],[0,.91,.31],[.5,.87,.3],[1.02,.74,.27]],.03,{c:br,seg:16,n:5})
 for(const x of[-1.02,1.02])b.cyl(.028,.4,x,.56,.27,{c:br,n:6})
 b.box(.07,.3,.07,-1.06,.5,-.18,{c:brd});b.box(.07,.3,.07,-1.06,.5,.2,{c:brd})
 ch(b,.11,.055,.52,-1.06,.66,0,.02,{c:br});b.slab(moon(.19,.09,8),.07,-1.04,.67,-.25,{c:br,rz:-.35})
})
define('perch_clock',b=>{
 b.lathe([[.21,0],[.2,.05],[.06,.08],[.05,.3]],0,0,0,{c:brd,n:8});coil(b,0,.1,.31,0,.11,2,.024,br,7)
 gear(b,.25,8,.06,0,.36,0,br,{rx:PI/2});b.lathe([[.21,.38],[.19,.44],[0,.46]],0,0,0,{c:sea,n:10})
})
define('lamp_clock',b=>{
 gear(b,.22,10,.08,0,.04,0,brd,{rx:PI/2});b.lathe([[.16,.07],[.1,.16],[.07,.42],[.09,.47],[.05,.52]],0,0,0,{c:br,n:8})
 b.bar([[0,.5,0],[0,1.6,0],[-.03,2.5,0],[-.04,3,0]],t=>.052-.018*t,{c:br,n:6,seg:10})
 for(const [y,s] of[[1.05,1],[1.45,-1]])leaf(b,[0,y,0],[s*.24,y+.42,0],.07,lf2,.02)
 gear(b,.1,8,.07,0,1.75,0,brd)
 b.slab(moon(.33,.14,10),.07,.06,2.99,0,{c:br,bevel:.012})
 shade(b,.13,2.97,0,[[.19,-.17],[.15,.02],[.05,.17]],[g1,br],L.glow,{n:10,up:.06,r:.07});b.ring(.19,.014,.13,2.8,0,{c:br,rx:PI/2,m:3,n:10})
 b.cyl(.012,.12,.13,3.2,0,{c:br,n:4});b.ball(.035,.13,2.79,0,{c:br,gem:true})
 b.ball(.04,.06,3.34,0,{c:br,gem:true})
})
define('pendant_clock',b=>{
 gear(b,.13,8,.04,0,-.02,0,brd,{rx:PI/2})
 for(let i=0;i<3;i++)b.ring(.06,.014,0,-.12-i*.15,0,{c:br,ry:i%2*PI/2,m:3,n:7,s:[.7,1.4,1]})
 gear(b,.2,8,.05,0,-.57,0,br,{rx:PI/2});b.cyl(.05,.12,0,-.66,0,{c:br,n:8})
 b.around(8,(i)=>{const c=i%2?glassA:L.glow,a=tau/16
  hull(b,[[[0,-.66,0],[sin(a)*.26,-.82,cos(a)*.26],[-sin(a)*.26,-.82,cos(a)*.26]],[[sin(a)*.26,-.82,cos(a)*.26],[0,-1.08,.4],[-sin(a)*.26,-.82,cos(a)*.26]],[[sin(a)*.26,-.82,cos(a)*.26],[sin(a)*.3,-1,cos(a)*.3],[0,-1.08,.4]],[[-sin(a)*.26,-.82,cos(a)*.26],[0,-1.08,.4],[-sin(a)*.3,-1,cos(a)*.3]],[[0,-.66,0],[0,-1,0],[sin(a)*.26,-.82,cos(a)*.26]],[[0,-.66,0],[-sin(a)*.26,-.82,cos(a)*.26],[0,-1,0]],[[0,-1,0],[0,-1.08,.4],[sin(a)*.3,-1,cos(a)*.3]],[[0,-1,0],[-sin(a)*.3,-1,cos(a)*.3],[0,-1.08,.4]]],{c,glow:true})
  b.bar([[0,-.64,.03],[sin(a)*.27,-.815,cos(a)*.27],[sin(a)*.31,-1.01,cos(a)*.31]],.011,{c:br,smooth:false,n:3})})
 b.ball(.09,0,-1.14,0,{c:L.glow,glow:true,detail:0});b.lathe([[0,-1.3],[.035,-1.23],[0,-1.2]],0,0,0,{c:br,n:6})
},{ground:false})
define('sconce_clock',b=>{
 gear(b,.13,7,.04,0,0,-.02,brd);b.cyl(.022,.18,0,-.02,-.12,{c:br,rx:PI/2,n:6})
 b.slab(moon(.19,.09,8),.04,0,0,-.2,{c:br,rz:PI/2,bevel:.006})
 shade(b,0,0,-.22,[[.13,-.14],[.1,.02],[.03,.11]],[g1,br],L.glow,{up:.03,r:.05});b.ball(.028,0,.13,-.22,{c:br,gem:true})
},{ground:false})
define('planter_clock',b=>{
 for(const x of[-.72,.72]){gear(b,.1,6,.09,x,.09,-.24,brd);b.box(.1,.16,.09,x,.08,.24,{c:brd})}
 ch(b,1.74,.38,.62,0,.34,0,.05,{c:g0});ch(b,1.8,.07,.7,0,.54,0,.025,{c:br});b.box(1.64,.02,.54,0,.575,0,{c:'#21160f'})
 for(const x of[-.52,0,.52]){b.ring(.17,.018,x,.2,-.32,{c:br,m:3,n:10,arc:PI});b.box(.026,.24,.026,x,.3,-.32,{c:br});b.box(.3,.026,.026,x,.19,-.32,{c:br})}
 const blade=(x,z,tx,h,c)=>leaf(b,[x,.56,z],[tx,h,z-.05],.14,c,.22,.025)
 for(const [x,h] of[[-.5,1.28],[.08,1.5],[.55,1.18]]){blade(x,0,x-.3,h-.2,lf);blade(x,.08,x+.3,h-.12,lf2);blade(x,-.1,x+.05,h-.36,g2);blade(x,.14,x-.06,h,lf)
  blade(x,-.16,x-.26,.78,lf2);blade(x,-.16,x+.28,.74,lf)}
 for(const x of[-.62,-.2,.24,.66])sprig(b,x,.57,.02,5,.26,.16,x>0?lf:lf2,.09,x*4)
 for(const [x,y] of[[-.32,1],[.34,1.14],[.7,.84]]){coil(b,x,.56,y-.06,-.14,.028,2,.012,br,5);gear(b,.09,7,.04,x,y,-.14,bl);b.box(.04,.04,.06,x,y,-.14,{c:br,rz:PI/4})}
})
define('tree_clock',b=>{
 b.lathe([[.66,0],[.72,.08],[.64,.14],[.62,.36],[.68,.4]],0,0,0,{c:[g0,g1],n:16});b.lathe([[.68,.39],[.75,.42],[.74,.47],[.6,.48],[.55,.38]],0,0,0,{c:br,n:16})
 b.lathe([[.56,.39],[0,.45]],0,0,0,{c:'#21160f',n:12});for(let i=0;i<8;i++){const a=tau*i/8;leaf(b,[0,.44,0],[sin(a)*.52,.62+(i%2)*.18,cos(a)*.52],.09,i%2?lf:lf2,.18,.02)}
 b.cyl(.11,1.7,0,1.3,0,{c:brd,r2:.075,n:8});coil(b,0,.5,1.9,0,.13,4,.026,br,8)
 gear(b,.2,10,.1,0,2.15,0,br)
 // a great crescent holding a wheel, crowned with long leaves
 b.slab(moon(.82,.3,14),.14,0,2.98,0,{c:br,rz:PI*.28,bevel:.02});b.slab(moon(.74,.13,12),.18,0,2.98,0,{c:L.wall[2],rz:PI*.28})
 gear(b,.34,12,.07,.14,3.05,0,brd);b.ring(.2,.035,.14,3.05,-.04,{c:br,m:4,n:14});b.ball(.11,.14,3.05,-.06,{c:L.glow,glow:true,detail:1})
 for(let i=0;i<4;i++)b.box(.42,.035,.03,.14,3.05,-.045,{c:br,rz:i*PI/4})
 for(const [tx,ty,tz,c] of[[-1,2.6,.1,lf],[1.05,2.75,-.1,lf2],[-.85,3.55,0,lf2],[.95,3.62,.1,lf],[.25,3.95,0,lf2],[-.3,3.8,-.1,lf]])leaf(b,[tx*.12,2.3+(ty-2.6)*.2,.1],[tx,ty,.1+tz],.13,c,.25,.025)
 for(const [x,y] of[[-.62,2.35],[.7,2.42]]){b.cyl(.007,.26,x,y+.13,-.02,{c:br,n:4,open:true});b.ball(.07,x,y-.03,-.02,{c:bl,detail:0})}
 key(b,.09,1.45,0,1.6,br)
})
const panel=b=>{b.box(2,.09,.09,0,.045,0,{c:brd});b.box(1.94,.86,.04,.02,.5,0,{c:g0})
 for(let i=0;i<3;i++){const x=-.62+i*.64;b.bar([[x-.25,.66,-.03],[x-.18,.82,-.03],[x,.89,-.03],[x+.18,.82,-.03],[x+.25,.66,-.03]],.022,{c:br,smooth:false});for(const d of[-.25,.25])b.box(.04,.54,.07,x+d,.39,0,{c:br});if(i==1)gear(b,.13,7,.07,x,.58,0,br);else disc(b,.08,.07,x,.58,0,{c:br},6)}
 b.box(1.94,.06,.07,.02,.96,0,{c:g2});rail2(b,1.065,br,.04)}
const post=(b,x)=>{b.lathe([[.09,0],[.08,.05],[0,.06]],x,0,0,{c:brd,n:6});b.box(.09,1.03,.09,x,.54,0,{c:br});b.ball(.06,x,1.12,0,{c:L.pop,detail:0})}
define('rail_clock',b=>{panel(b);post(b,-1)})
define('railpost_clock',b=>{post(b,0)})
define('queue_clock',b=>{
 b.lathe([[.17,0],[.16,.05],[0,.07]],0,0,0,{c:brd,n:8});b.cyl(.028,.76,0,.43,0,{c:br})
 key(b,0,.86,0,.55,br,{});b.cyl(.02,.1,0,.85,0,{c:br,n:6})
 b.cyl(.022,1.44,.75,.77,0,{c:br,rz:PI/2,n:6});b.ball(.055,.75,.77,0,{c:L.pop,detail:0})
})
define('stall_clock',b=>{
 for(const x of[-1.19,1.19]){gear(b,.36,10,.09,x,.36,.14,br,{ry:PI/2});disc(b,.18,.11,x,.36,.14,{c:brd,ry:PI/2},8);disc(b,.06,.14,x,.36,.14,{c:br,ry:PI/2},6)}
 ch(b,2.18,.57,.72,0,.555,.14,.07,{c:g0});for(const x of[-.7,0,.7]){b.slab([[-.24,-.2],[.24,-.2],[.24,.06],[.16,.17],[0,.22],[-.16,.17],[-.24,.06]],.03,x,.55,-.225,{c:g1});gear(b,.1,6,.04,x,.55,-.245,br)}
 ch(b,2.32,.07,.86,0,.865,.12,.025,{c:br});ch(b,2.2,.03,.76,0,.91,.12,.01,{c:g2})
 steps(b,g0,g2,br)
 for(const x of[-1.16,1.16]){b.cyl(.035,1.7,x,1.75,.46,{c:br,n:6});b.bar([[x,.88,-.26],[x,1.9,-.34],[x,2.6,-.5]],.032,{c:br,n:5,seg:6});gear(b,.09,8,.07,x,1.9,-.34,brd)}
 // canopy: a stained-glass barrel of leaf panes
 for(let i=0;i<8;i++){const x0=-1.3+i*.325,x1=x0+.325,c=[g2,glassA,g1,L.glow][i%4]
  for(const [z0,y0,z1,y1] of[[-.72,2.6,-.36,2.8],[-.36,2.8,.08,2.88],[.08,2.88,.5,2.8],[.5,2.8,.76,2.6]])
   hull(b,[[[x0,y0,z0],[x1,y0,z0],[x1,y1,z1]],[[x0,y0,z0],[x1,y1,z1],[x0,y1,z1]],[[x0,y0-.025,z0],[x1,y1-.025,z1],[x1,y0-.025,z0]],[[x0,y0-.025,z0],[x0,y1-.025,z1],[x1,y1-.025,z1]]],{c})}
 for(let i=0;i<=4;i++){const x=-1.3+i*.65;b.bar([[x,2.6,-.72],[x,2.81,-.36],[x,2.89,.08],[x,2.81,.5],[x,2.6,.76]],.022,{c:br,smooth:false,n:4})}
 for(const z of[-.72,.76])b.cyl(.032,2.62,0,2.6,z,{c:br,rz:PI/2,n:6})
 b.slab(valance(2.6,.02,.09,10,true),.025,0,2.58,-.72,{c:br})
 b.cyl(.02,.2,0,2.95,.08,{c:br});b.slab(moon(.22,.1,8),.05,0,3.13,.08,{c:br,rz:-PI/2})
 key(b,1.09,.62,.14,1.5,br)
})
}

/* =============================================================== COLLECTORS' QUARTER: theatre plinths, turned brass, lattice, lobed lanterns */
{const L=LANDS.collect,[gr0,gr1,gr2]=L.wall,[br,brd]=L.metal,[red,redd]=L.seat,[lf,lf2,bl]=L.leaf,ivory='#f1dfb4',ink='#2a1224'
// gilt sunburst: flat spokes under one arc
const rays=(b,x,y,z,R,n,c)=>{for(let i=0;i<n;i++){const a=PI*(i+.5)/n;b.tri([x-sin(a)*.022,y+cos(a)*.022,z-.012],[x+sin(a)*.022,y-cos(a)*.022,z-.012],[x+cos(a)*R,y+sin(a)*R,z-.012],{c})}
 b.ring(R,.018,x,y,z,{c,arc:PI,m:3,n:8})}
// six-lobed lantern, centre at y. small: the same outline without the ribs.
const lantern=(b,x,y,z,s,small)=>b.at(x,y,z,0,()=>{
 if(small){b.lathe([[.06,-.19],[.2,-.06],[.21,.06],[.11,.17]],0,0,0,{c:L.glow,glow:true,n:6});b.lathe([[0,.28],[.19,.17],[.1,.15]],0,0,0,{c:br,n:6});b.lathe([[0,-.28],[.04,-.22],[.09,-.18]],0,0,0,{c:br,n:6});band(b,.2,0,br,.016,6);return}
 b.lathe([[.06,-.19],[.19,-.08],[.21,.06],[.11,.17]],0,0,0,{c:L.glow,glow:true,n:6})
 b.around(6,i=>b.bar([[0,-.2,.06],[0,-.08,.198],[0,.063,.218],[0,.18,.11]],.014,{c:br,smooth:false,n:3}))
 b.lathe([[0,.24],[.05,.22],[.17,.18],[.15,.16],[.1,.16]],0,0,0,{c:br,n:6,s:1});b.lathe([[0,-.27],[.035,-.24],[.02,-.21],[.085,-.19],[.06,-.17]],0,0,0,{c:br,n:6});b.ball(.035,0,.27,0,{c:br,gem:true})},s)
define('bin_collect',b=>{
 ch(b,1.5,.09,.55,0,.045,0,.025,{c:brd});ch(b,1.42,.07,.5,0,.125,0,.02,{c:br})
 ch(b,1.34,.54,.44,0,.43,0,.04,{c:red});for(const x of[-.44,0,.44]){rays(b,x,.26,-.23,.17,5,br)}
 for(const x of[-.69,.69]){b.lathe([[.06,0],[.04,.07],[.055,.3],[.035,.48],[.06,.54]],x,.16,-.19,{c:br,n:8})}
 ch(b,1.48,.07,.54,0,.735,0,.02,{c:br})
 ch(b,1.42,.37,.42,0,.955,.02,.04,{c:gr0});openings(b,.945,-.195,br)
 ch(b,1.48,.055,.5,0,1.165,.02,.018,{c:br})
 b.slab(fan(.19,7,.1),.05,0,1.19,-.14,{c:red});rays(b,0,1.19,-.17,.14,5,br)
 for(const x of[-.62,.62])b.lathe([[.05,0],[.025,.03],[.05,.07],[0,.11]],x,1.19,-.12,{c:br,n:8})
})
define('bin1_collect',b=>{
 ch(b,.5,.1,.5,0,.05,0,.03,{c:brd})
 b.lathe([[.14,.09],[.09,.14],[.2,.24],[.265,.44],[.24,.66],[.16,.74],[.2,.79]],0,0,0,{c:[redd,mix(red,'#ffffff',.1)],n:12})
 for(const [r,y] of[[.262,.44],[.165,.735]])band(b,r,y,br,.02,10)
 b.lathe([[.2,.79],[.245,.83],[.22,.87],[.16,.87],[.14,.81]],0,0,0,{c:br,n:12});b.lathe([[.145,.82],[0,.82]],0,0,0,{c:HOLE,n:12})
 b.slab(poly(8,.09,.13),.02,0,.49,-.265,{c:br});b.slab(poly(8,.065,.102),.02,0,.49,-.28,{c:ivory})
})
define('bench_collect',b=>{
 for(const x of[-.99,.99])for(const z of[-.21,.23])b.lathe([[.06,0],[.065,.04],[.028,.08],[.05,.2],[.035,.28],[.06,.3]],x,0,z,{c:br,n:6})
 ch(b,2.18,.1,.56,0,.335,0,.02,{c:brd});ch(b,2.08,.09,.54,0,.415,-.02,.035,{c:red})
 for(const x of[-.69,0,.69]){b.slab([[-.33,0],[.33,0],[.33,.22],[.24,.33],[.1,.39],[0,.41],[-.1,.39],[-.24,.33],[-.33,.22]],.1,x,.46,.235,{c:red,rx:-.11,bevel:.012})
  b.ball(.028,x,.67,.14,{c:br,gem:true});for(const d of[-.14,.14])b.ball(.022,x+d,.58,.16,{c:br,gem:true})}
 for(const x of[-1.04,-.345,.345,1.04])b.cyl(.03,.46,x,.67,.27,{c:br,n:6,rx:-.11});
 for(const x of[-1.04,-.345,.345,1.04])b.ball(.048,x,.915,.3,{c:br,detail:0})
 b.lathe([[.045,0],[.03,.05],[.055,.13],[.028,.22],[.04,.25]],-1.07,.42,-.2,{c:br,n:8});ch(b,.12,.075,.52,-1.07,.69,.02,.03,{c:br});b.cyl(.05,.05,-1.07,.69,-.255,{c:ivory,rx:PI/2,n:8})
})
define('perch_collect',b=>{
 b.lathe([[.22,0],[.23,.05],[.17,.1],[.09,.17],[.09,.27],[.19,.32]],0,0,0,{c:[brd,br],n:12})
 b.lathe([[.21,.32],[.25,.34],[.25,.37],[.22,.38]],0,0,0,{c:br,n:12})
 b.lathe([[.22,.375],[.235,.41],[.19,.445],[.08,.46],[0,.45]],0,0,0,{c:red,n:12});b.ball(.028,0,.455,0,{c:br,gem:true})
})
define('lamp_collect',b=>{
 b.lathe([[.22,0],[.225,.07],[.16,.1],[.18,.16],[.09,.26],[.12,.38],[.055,.48]],0,0,0,{c:brd,n:10})
 b.lathe([[.05,.46],[.035,1],[.07,1.08],[.035,1.16],[.045,1.3],[.028,2.3],[.065,2.38],[.028,2.46],[.04,2.7],[.11,2.74],[.05,2.78]],0,0,0,{c:br,n:8})
 b.cyl(.03,.3,0,2.9,0,{c:br,n:6});shade(b,0,0,0,[[.33,2.9],[.29,3.1],[.12,3.24],[.04,3.28]],[gr1,gr2],L.glow,{n:10,up:3.13,r:.12});b.ring(.33,.016,0,2.9,0,{c:br,rx:PI/2,m:3,n:10});b.lathe([[.05,0],[.07,.05],[.0,.15]],0,3.27,0,{c:br,n:6})
 b.around(10,i=>b.ball(.026,0,2.86,.325,{c:i%2?br:L.pop,gem:true,s:[1,1.6,1]}))
 for(const s of[-1,1]){b.bar([[0,2.3,0],[s*.2,2.42,0],[s*.36,2.6,0],[s*.3,2.72,0]],.018,{c:br,seg:10,n:5});shade(b,s*.3,2.6,0,[[.1,-.12],[.085,.02],[.02,.1]],[gr1,gr2],L.glow,{n:6,up:.02,r:.035})}
})
define('pendant_collect',b=>{
 b.lathe([[0,-.035],[.1,-.03],[.12,0]],0,0,0,{c:brd,n:8});b.cyl(.012,.55,0,-.3,0,{c:br,n:4});for(const y of[-.2,-.42])b.ball(.032,0,y,0,{c:br,gem:true})
 lantern(b,0,-.92,0,1.3)
 b.ring(.36,.016,0,-.78,0,{c:br,rx:PI/2,m:3,n:12})
 b.around(6,i=>{b.bar([[0,-.6,.02],[0,-.68,.22],[0,-.78,.36]],.012,{c:br,n:3});b.ball(.04,0,-.86,.36,{c:L.pop,gem:true,s:[1,1.7,1]})})
},{ground:false})
define('sconce_collect',b=>{
 b.slab(poly(10,.14,.2),.035,0,0,-.018,{c:br,bevel:.006});b.slab(poly(10,.105,.163),.03,0,0,-.04,{c:red})
 b.bar([[0,-.1,-.04],[0,-.2,-.14],[0,-.13,-.24]],.016,{c:br,seg:6,n:5})
 shade(b,0,.02,-.24,[[.13,-.13],[.11,.02],[.03,.1]],[gr1,gr2],L.glow,{up:.03,r:.05})
},{ground:false})
define('planter_collect',b=>{
 ch(b,1.8,.09,.7,0,.045,0,.025,{c:brd});ch(b,1.7,.38,.6,0,.28,0,.04,{c:gr0});ch(b,1.8,.07,.7,0,.51,0,.025,{c:br});b.box(1.64,.02,.56,0,.55,0,{c:'#1c1208'})
 for(const x of[-.63,-.21,.21,.63]){b.ring(.14,.02,x,.28,-.31,{c:br,m:3,n:12,s:[1,1.2,1]});b.slab(poly(10,.065,.09),.02,x,.28,-.305,{c:gr2})}
 for(const x of[-.42,0,.42]){b.ball(.035,x,.4,-.31,{c:br,gem:true});b.ball(.035,x,.16,-.31,{c:br,gem:true})}
 // fiddlehead spirals and broad leaves
 const frond=(x,z,h,s,c)=>{const p=[[x,.54,z],[x+s*.04,h*.75,z],[x+s*.14,h-.02,z]];for(let i=1;i<=9;i++){const a=PI*.5-i*.6,r=.13*(1-i/13);p.push([x+s*(.16+cos(a)*r),h-.15+sin(a)*r,z])}b.bar(p,t=>.035-.02*t,{c,n:4,seg:14})}
 frond(-.55,.05,1.35,-1,lf2);frond(.1,.12,1.5,1,lf2);frond(.62,0,1.2,1,lf2)
 for(const [x,i] of[[-.45,0],[.02,1],[.48,2]])sprig(b,x,.55,0,7,.33,.36,lf,.11,i)
 for(const [x,y,z] of[[-.2,.86,-.15],[.3,.94,-.1],[-.72,.78,-.08]]){b.cyl(.012,y-.55,x,(y+.55)/2,z,{c:lf,n:4,open:true});b.ball(.06,x,y,z,{c:bl,detail:0,s:[1,1.3,1]})}
})
define('tree_collect',b=>{
 b.lathe([[.7,0],[.74,.07],[.64,.11],[.66,.16],[.62,.36],[.68,.4]],0,0,0,{c:[redd,red],n:14});b.lathe([[.68,.39],[.75,.42],[.74,.47],[.6,.48],[.55,.38]],0,0,0,{c:br,n:14})
 b.lathe([[.56,.39],[0,.45]],0,0,0,{c:'#1c1208',n:10});sprig(b,0,.45,0,8,.5,.3,lf,.13)
 b.lathe([[.19,.42],[.11,.75],[.08,1.6],[.075,2.2],[.14,2.55]],0,0,0,{c:[mix(gr0,'#000000',.15),gr1],n:8})
 b.ring(.11,.025,0,1.3,0,{c:br,rx:PI/2,m:4,n:8})
 // lattice vault crown: ribs that bloom out and curl, webbed with rings
 b.around(6,(i)=>{const c=i%2?gr1:gr2
  b.bar([[0,2.2,.06],[0,2.6,.22],[0,2.95,.62],[0,3.35,.92],[0,3.55,1.12],[0,3.42,1.26],[0,3.27,1.16]],t=>.07-.045*t,{c,n:4,seg:14})
  b.ring(.17,.032,0,3.04,.62,{c,rx:-.75,m:3,n:7});b.ring(.11,.026,0,3.5,.7,{c:gr2,rx:-1.35,m:3,n:6})
  b.at(0,0,0,PI/6,()=>{b.ring(.2,.032,0,3.35,.78,{c:i%2?gr2:gr1,rx:-.95,m:3,n:7});b.ball(.055,0,3.07,.8,{c:L.glow,glow:true,gem:true,s:[1,1.5,1]});b.box(.012,.22,.012,0,3.21,.8,{c:br})})})
 b.ring(.62,.028,0,3.0,0,{c:br,rx:PI/2,m:3,n:18})
 lantern(b,0,3.55,0,.9);b.cyl(.04,.8,0,2.9,0,{c:br,n:6})
})
const panel=b=>{b.box(2,.09,.09,0,.045,0,{c:brd});b.box(1.94,.86,.035,.02,.5,0,{c:gr0})
 for(let i=0;i<3;i++){const x=-.62+i*.64;b.ring(.19,.028,x,.5,0,{c:gr2,m:3,n:8,s:[1,1.6,1.2]});b.ball(.055,x,.5,-.02,{c:br,gem:true});if(i<2)b.box(.05,.66,.06,x+.32,.5,0,{c:br})}
 b.box(1.94,.07,.08,.02,.9,0,{c:br});b.box(1.94,.07,.06,.02,.975,0,{c:red});rail2(b,1.065,br,.042)}
const post=(b,x)=>{ch(b,.13,.1,.13,x,.05,0,.02,{c:brd});b.lathe([[.055,.09],[.038,.4],[.06,.55],[.04,1.05],[.075,1.09],[0,1.17]],x,0,0,{c:br,n:6})}
define('rail_collect',b=>{panel(b);post(b,-1)})
define('railpost_collect',b=>post(b,0))
define('queue_collect',b=>{
 b.lathe([[.18,0],[.17,.03],[.05,.08],[.028,.45],[.028,.82],[.055,.86],[0,.9]],0,0,0,{c:br,n:8})
 b.ball(.05,0,.925,0,{c:br,detail:0})
 swag(b,[0,.85,0],[1.5,.85,0],.24,.036,red,10,6);for(const x of[.08,1.42])b.cyl(.045,.06,x,.79,0,{c:br,n:6,rz:x<1?.9:-.9})
})
define('stall_collect',b=>{
 for(const x of[-1.1,1.1])for(const z of[-.1,.42]){disc(b,.14,.1,x,.14,z,{c:brd,ry:PI/2},10);disc(b,.05,.12,x,.14,z,{c:br,ry:PI/2},6)}
 ch(b,2.3,.08,.8,0,.27,.14,.02,{c:br});ch(b,2.2,.52,.72,0,.57,.14,.05,{c:red})
 for(const x of[-.72,0,.72]){b.slab(oct(.56,.36,.08),.025,x,.55,-.225,{c:gr0});rays(b,x,.43,-.245,.21,5,br)}
 ch(b,2.34,.07,.86,0,.865,.12,.025,{c:br});ch(b,2.22,.03,.76,0,.91,.12,.01,{c:ivory})
 steps(b,redd,ivory,br)
 // little proscenium: turned columns, scalloped pediment, velvet valance
 for(const x of[-1.16,1.16])for(const z of[-.3,.5])b.lathe([[.06,.9],[.03,1.02],[.045,1.5],[.028,1.75],[.035,2.5],[.07,2.6]],x,0,z,{c:br,n:6})
 ch(b,2.6,.1,1.2,0,2.64,.1,.025,{c:br});ch(b,2.46,.07,1.06,0,2.72,.1,.02,{c:gr0})
 b.slab(valance(2.5,.1,.14,7),.04,0,2.6,-.47,{c:red});b.slab(valance(2.5,.02,.03,14),.05,0,2.5,-.475,{c:br})
 b.slab(fan(.52,9,.07),.07,0,2.73,-.42,{c:red,s:[1.3,.72,1]});rays(b,0,2.74,-.465,.34,7,br)
 for(const x of[-1.2,1.2])b.lathe([[.09,0],[.05,.05],[.085,.12],[0,.22]],x,2.7,-.4,{c:br,n:8})
 for(const s of[-1,1]){b.slab([[0,0],[.3,0],[.14,-.28],[.07,-.7],[.0,-.75]].map(([p,q])=>[s*p,q]),.04,-s*1.19,2.55,-.34,{c:redd});b.ball(.045,-s*1.12,1.93,-.37,{c:br,gem:true})}
 for(const x of[-.65,.65]){b.cyl(.006,.18,x,2.3,-.28,{c:br,n:3,open:true});lantern(b,x,2.1,-.28,.45,true)}
})
}

/* =============================================================== THE MIDWAY: drums, striped tents, bulb strings, fans, neon */
{const L=LANDS.midway,[m0,m1,m2]=L.wall,[br,brd]=L.metal,[pk,pkd]=L.seat,[pu,or,am]=L.leaf,neon=L.floor[3],aqua=L.pop,cream='#ffe9c4'
const bulbs=(b,a,z,n,r=.032)=>{for(let i=0;i<n;i++){const t=(i+.5)/n;b.ball(r,...a.map((v,k)=>v+(z[k]-v)*t),{c:L.glow,glow:true,gem:true})}}
// striped round drum: n facets alternating two colours
const stripes=(b,r0,r1,y0,y1,x,z,n,A,B)=>{for(let i=0;i<n;i++)b.lathe([[r0,y0],[r1,y1]],x,y0*0,z,{c:i%2?B:A,n:1,arc:tau/n,ry:tau*i/n})}
const zig=(b,R,y0,y1,x,z,n,c)=>{const p=[];for(let i=0;i<=n*2;i++){const a=tau*i/(n*2);p.push([x+sin(a)*R,i%2?y1:y0,z+cos(a)*R])}b.bar(p,.013,{c,smooth:false,n:3})}
define('bin_midway',b=>{
 ch(b,1.48,.1,.54,0,.05,0,.03,{c:brd})
 ch(b,1.4,.62,.44,0,.41,0,.04,{c:m1})
 for(let i=0;i<7;i++)b.box(.1,.54,.02,-.6+i*.2,.41,-.228,{c:cream})
 ch(b,1.5,.055,.55,0,.745,0,.02,{c:br})
 ch(b,1.42,.36,.42,0,.945,.02,.05,{c:m0});openings(b,.945,-.195,br)
 b.bar([[-.72,.76,-.22],[-.72,1.06,-.22],[-.56,1.17,-.22],[0,1.2,-.22],[.56,1.17,-.22],[.72,1.06,-.22],[.72,.76,-.22]],.022,{c:neon,glow:true,seg:22,n:5})
 b.slab(fan(.28,5,.16),.08,0,1.13,.04,{c:pk,s:[1.5,.5,1]});bulbs(b,[-.5,.745,-.285],[.5,.745,-.285],8,.026)
})
define('bin1_midway',b=>{
 b.lathe([[.22,0],[.27,.03],[.27,.1],[.24,.12]],0,0,0,{c:br,n:12});stripes(b,.24,.24,.11,.68,0,0,12,pk,cream)
 b.lathe([[.24,.67],[.275,.7],[.275,.77],[.22,.79]],0,0,0,{c:br,n:12});b.lathe([[.23,.785],[.19,.9],[.11,.97],[.09,.93]],0,0,0,{c:[m1,m2],n:12})
 b.lathe([[.095,.94],[0,.93]],0,0,0,{c:HOLE,n:12});b.ring(.105,.02,0,.97,0,{c:aqua,glow:true,rx:PI/2,m:4,n:14})
 zig(b,.255,.14,.64,0,0,6,brd)
})
define('bench_midway',b=>{
 for(const x of[-.82,.82]){b.lathe([[.21,0],[.22,.03],[.2,.06]],x,0,.02,{c:br,n:10});stripes(b,.195,.195,.05,.28,x,.02,10,m0,cream);b.lathe([[.22,.27],[.22,.31],[.19,.32]],x,0,.02,{c:br,n:10})}
 ch(b,2.16,.07,.56,0,.34,0,.02,{c:br});ch(b,2.08,.09,.54,0,.415,-.02,.038,{c:pk})
 // three music-hall fans
 for(const x of[-.7,0,.7]){b.slab(fan(.33,7,.1),.08,x,.45,.24,{c:pk,rx:-.1,s:[1.05,1.25,1]});for(let i=0;i<3;i++){const a=PI*(i+.5)/3;b.box(.27,.028,.02,x+cos(a)*.15,.47+sin(a)*.19,.18+sin(a)*.018,{c:cream,rz:a})}
  disc(b,.07,.05,x,.49,.175,{c:br},10)}
 b.bar([[-1.04,.42,-.24],[-1.09,.58,-.23],[-1.06,.71,-.1],[-1.04,.7,.1],[-1.04,.55,.24]],.042,{c:br,seg:14,n:6});b.ball(.06,-1.08,.66,-.19,{c:aqua,detail:0})
 bulbs(b,[-1,.34,-.29],[1,.34,-.29],10,.025)
})
define('perch_midway',b=>{
 b.lathe([[.21,0],[.245,.02],[.245,.08],[.21,.1]],0,0,0,{c:br,n:12});stripes(b,.215,.215,.09,.34,0,0,12,pk,m0)
 zig(b,.228,.1,.33,0,0,5,cream)
 b.lathe([[.215,.33],[.25,.35],[.25,.41],[.22,.43]],0,0,0,{c:br,n:12});b.lathe([[.22,.425],[.17,.455],[0,.46]],0,0,0,{c:cream,n:12})
})
define('lamp_midway',b=>{
 b.lathe([[.22,0],[.22,.1],[.15,.14],[.14,.32],[.17,.36],[.07,.44]],0,0,0,{c:br,n:10})
 stripes(b,.055,.04,.42,2.6,0,0,6,cream,pk)
 b.bar([[0,.45,0],[0,2.6,0]],.02,{c:br,smooth:false,n:4})
 b.lathe([[.05,2.55],[.11,2.62],[.06,2.68]],0,0,0,{c:br,n:8})
 // lyre loop holding a glowing drum
 for(const s of[-1,1]){b.bar([[s*.03,2.64,0],[s*.29,2.76,0],[s*.33,3.03,0],[s*.24,3.25,0],[s*.08,3.27,0]],.035,{c:m2,seg:14,n:6});b.ball(.055,s*.08,3.27,0,{c:br,detail:0})}
 shade(b,0,0,0,[[.235,2.82],[.2,2.94],[.03,3.16]],pk,L.glow,{n:10,up:2.97,r:.08});for(let i=0;i<5;i++)b.lathe([[.21,2.945],[.035,3.17]],0,0,0,{c:cream,n:1,arc:tau/10,ry:tau*i/5})
 b.ring(.235,.014,0,2.82,0,{c:br,rx:PI/2,m:3,n:10});b.around(10,i=>b.ball(.026,0,2.79,.23,{c:i%2?L.glow:L.pop,glow:true,gem:true}));b.cyl(.012,.14,0,3.2,0,{c:br,n:4})
})
define('pendant_midway',b=>{
 b.lathe([[0,-.03],[.09,-.025],[.1,0]],0,0,0,{c:brd,n:8});b.cyl(.012,.5,0,-.27,0,{c:br,n:4})
 b.lathe([[.04,-.5],[.08,-.54],[.03,-.58]],0,0,0,{c:br,n:6})
 for(let i=0;i<10;i++)b.lathe([[.42,-.87],[.2,-.76],[.03,-.56]],0,0,0,{c:i%2?cream:pk,n:1,arc:tau/10,ry:tau*i/10})
 b.around(10,i=>b.at(0,0,0,PI/10,()=>{b.slab([[-.13,0],[.13,0],[0,-.11]],.02,0,-.87,.4,{c:i%2?pk:cream});b.ball(.032,0,-1.0,.39,{c:L.glow,glow:true,gem:true})}))
 b.ring(.415,.016,0,-.87,0,{c:br,rx:PI/2,m:4,n:20})
 b.lathe([[.01,-.87],[.4,-.86]],0,0,0,{c:pkd,n:10})
 shade(b,0,0,0,[[.24,-1.1],[.22,-.87]],[pk,pkd],L.glow,{n:10,up:-.9,r:.1});b.ring(.24,.012,0,-1.1,0,{c:br,rx:PI/2,m:3,n:10})
},{ground:false})
define('sconce_midway',b=>{
 b.slab(fan(.2,5,.14),.04,0,-.06,-.03,{c:pk,bevel:.008});b.slab(fan(.12,4,.12),.03,0,-.06,-.065,{c:br})
 for(let i=0;i<5;i++){const a=PI*(i+.5)/5;b.ball(.028,cos(a)*.175,-.06+sin(a)*.175,-.07,{c:L.glow,glow:true,gem:true})}
 shade(b,0,0,-.14,[[.12,-.17],[.1,-.03],[.0,.03]],[pk,br],L.glow,{up:-.05,r:.045})
},{ground:false})
define('planter_midway',b=>{
 // three drums lashed into one trough
 ch(b,1.8,.08,.7,0,.04,0,.025,{c:brd});ch(b,1.68,.4,.6,0,.29,0,.1,{c:m1})
 for(let i=0;i<8;i++)b.box(.105,.36,.02,-.74+i*.21,.29,-.31,{c:i%2?pk:cream})
 ch(b,1.8,.07,.7,0,.52,0,.025,{c:br});b.box(1.64,.02,.56,0,.56,0,{c:'#14081c'})
 const p=[];for(let i=0;i<=16;i++)p.push([-.82+i*.1025,i%2?.45:.13,-.33]);b.bar(p,.012,{c:br,smooth:false,n:3})
 for(const [x,h,c] of[[-.52,1.1,or],[.04,1.38,pk],[.55,.98,am]]){b.cyl(.024,h-.5,x,(h+.6)/2-.02,.03,{c:pu,n:5,open:true});sprig(b,x,.57,0,7,.34,.28,pu,.1,x*4)
  b.ball(.11,x,h+.04,.03,{c,detail:1});b.ring(.16,.014,x,h+.04,.03,{c:neon,glow:true,rx:1.25,rz:x,m:3,n:14})
  sprig(b,x,h-.25,.03,4,.2,.13,or,.06,x)}
 for(const [x,y] of[[-.25,.82],[.32,.9]]){b.bar([[x,.56,-.15],[x+.04,y-.1,-.17],[x+.1,y,-.17],[x+.04,y+.05,-.17]],.016,{c:or,n:4,seg:8});b.ball(.035,x+.04,y+.05,-.17,{c:aqua,gem:true})}
})
define('tree_midway',b=>{
 b.lathe([[.68,0],[.74,.04],[.72,.11],[.64,.13]],0,0,0,{c:br,n:16});stripes(b,.64,.64,.12,.38,0,0,16,m1,cream)
 b.lathe([[.66,.36],[.75,.4],[.74,.47],[.62,.48],[.55,.38]],0,0,0,{c:br,n:16});b.lathe([[.56,.39],[0,.46]],0,0,0,{c:'#14081c',n:10})
 for(let i=0;i<5;i++){const a=tau*i/5;sprig(b,sin(a)*.34,.45,cos(a)*.34,5,.22,.24,i%2?pu:or,.07,a)}
 stripes(b,.09,.06,.42,2.45,0,0,8,cream,pk);b.cyl(.04,2,0,1.45,0,{c:br,n:6})
 // crown: a striped big-top cap, a spray of neon-edged blades and bulb swags
 b.lathe([[.06,2.3],[.2,2.42],[.08,2.52]],0,0,0,{c:br,n:10})
 for(let i=0;i<12;i++)b.lathe([[.95,2.6],[.5,2.78],[.12,3.12]],0,0,0,{c:i%2?cream:pk,n:1,arc:tau/12,ry:tau*i/12})
 b.lathe([[.1,2.45],[.93,2.6]],0,0,0,{c:pkd,n:12})
 b.around(12,i=>b.at(0,0,0,PI/12,()=>{b.slab([[-.245,0],[.245,0],[0,-.17]],.03,0,2.6,.915,{c:i%2?pk:cream});b.ball(.045,0,2.37,.92,{c:L.glow,glow:true,gem:true})}))
 b.ring(.93,.022,0,2.6,0,{c:br,rx:PI/2,m:3,n:24})
 for(const [a,h,c] of[[-1.05,.72,m2],[-.55,.9,aqua],[0,1.0,pk],[.55,.9,aqua],[1.05,.72,m2]]){
  b.at(0,3.05,0,0,()=>{const tip=[sin(a)*h*.9,cos(a)*h*.95,0];b.bar([[0,0,0],[sin(a*.55)*h*.5,cos(a*.55)*h*.55,0],tip],t=>.085-.06*t,{c:c===aqua?m2:c,n:5,seg:8});b.ball(.075,...tip,{c:L.glow,glow:true,gem:true})
   b.bar([[0,0,-.085],[sin(a*.55)*h*.5,cos(a*.55)*h*.55,-.07],[tip[0],tip[1],-.02]],.012,{c:neon,glow:true,n:3,seg:8})})}
 b.ball(.14,0,3.12,0,{c:br,detail:1})
})
const panel=b=>{b.box(2,.09,.09,0,.045,0,{c:brd});for(let i=0;i<10;i++)b.box(.195,.87,.04,-.88+i*.196,.51,0,{c:i%2?m1:m0})
 for(const x of[-.47,.53]){b.slab(fan(.3,6,.08),.07,x,.34,0,{c:pk,s:[1.25,1.35,1]});disc(b,.08,.09,x,.4,0,{c:br},8)}
 b.box(1.94,.07,.08,.02,.965,0,{c:br});rail2(b,1.06,br,.04);b.box(1.94,.02,.02,.02,.92,-.05,{c:neon,glow:true})}
const post=(b,x)=>{ch(b,.14,.08,.14,x,.04,0,.02,{c:brd});b.box(.09,1.02,.09,x,.57,0,{c:br});b.ball(.065,x,1.14,0,{c:L.glow,glow:true,detail:0})}
define('rail_midway',b=>{panel(b);post(b,-1)})
define('railpost_midway',b=>post(b,0))
define('queue_midway',b=>{
 b.lathe([[.175,0],[.175,.05],[.06,.09],[0,.1]],0,0,0,{c:br,n:10});stripes(b,.033,.033,.08,.84,0,0,6,pk,cream)
 b.lathe([[.033,.83],[.06,.86],[.03,.89]],0,0,0,{c:br,n:8});b.ball(.055,0,.93,0,{c:L.glow,glow:true,detail:0})
 swag(b,[0,.84,0],[1.5,.84,0],.2,.024,m2,10,5);for(const t of[.25,.5,.75])b.ball(.038,1.5*t,.84-.4*4*t*(1-t)/2-.012,0,{c:neon,glow:true,gem:true})
})
define('stall_midway',b=>{
 for(const x of[-1.17,1.17]){disc(b,.32,.1,x,.33,.14,{c:br,ry:PI/2},16);for(let i=0;i<8;i++)b.slab([[0,0],[cos(tau*i/8)*.25,sin(tau*i/8)*.25],[cos(tau*(i+1)/8)*.25,sin(tau*(i+1)/8)*.25]],.12,x,.33,.14,{c:i%2?pk:cream,ry:PI/2});disc(b,.06,.15,x,.33,.14,{c:br,ry:PI/2},8)}
 ch(b,2.18,.56,.72,0,.55,.14,.09,{c:m1});for(let i=0;i<9;i++)b.box(.12,.5,.02,-.94+i*.235,.55,-.228,{c:i%2?pk:cream})
 ch(b,2.32,.07,.86,0,.865,.12,.025,{c:br});ch(b,2.2,.03,.76,0,.91,.12,.01,{c:cream})
 steps(b,m1,cream,pk)
 b.box(2,.022,.022,0,.36,-.483,{c:neon,glow:true});b.box(2,.022,.022,0,.13,-.733,{c:aqua,glow:true})
 for(const x of[-1.15,1.15])for(const z of[-.34,.52]){b.cyl(.033,1.75,x,1.77,z,{c:br,n:6})}
 // striped tent roof, two peaked
 const P=(x,z,y)=>[x,y,z]
 for(let i=0;i<10;i++){const x0=-1.32+i*.264,x1=x0+.264,c=i%2?cream:pk,peak=x=>2.98-Math.abs(Math.abs(x)-.6)*.28
  for(const [z0,y0,z1,y1a,y1b] of[[-.68,2.62,.09,peak(x0),peak(x1)]]){b.tri([x0,y0,z0],[x1,y1b,z1],[x1,y0,z0],[x0,y0,z0],[x0,y1a,z1],[x1,y1b,z1],[x0,y0,.76],[x1,y0,.76],[x1,y1b,z1],[x0,y0,.76],[x1,y1b,z1],[x0,y1a,z1],{c})}
  b.tri([x0,2.62,-.68],[x1,2.62,-.68],[x1,peak(x1),.09],[x0,2.62,-.68],[x1,peak(x1),.09],[x0,peak(x0),.09],{c:pkd})
  for(const z of[-.69,.77])b.slab([[-.132,0],[.132,0],[0,-.13]],.02,x0+.132,2.62,z,{c:i%2?pk:cream})}
 for(const z of[-.69,.77])b.box(2.66,.04,.04,0,2.63,z,{c:br})
 for(const x of[-1.31,1.31])b.slab([[-.72,0],[.72,0],[0,.16]],.03,x,2.62,.04,{c:m1,ry:PI/2})
 for(const x of[-.6,.6]){b.cyl(.012,.22,x,3.08,.09,{c:br,n:4});b.slab([[0,0],[.22,-.06],[0,-.12]],.015,x,3.2,.09,{c:aqua})}
 bulbs(b,[-1.3,2.66,-.72],[1.3,2.66,-.72],13,.034)
 for(const [x0,x1] of[[-1.15,0],[0,1.15]]){swag(b,[x0,2.45,-.34],[x1,2.45,-.34],.22,.008,brd,8,3);for(const t of[.2,.5,.8])b.ball(.038,x0+(x1-x0)*t,2.45-.44*2*t*(1-t)-.04,-.34,{c:L.glow,glow:true,gem:true})}
})
}

/* =============================================================== PAPER LANE: timber frames, pleats, scrolls, ink drops, stars */
{const L=LANDS.paper,[n0,n1,cr]=L.wall,[br,brd]=L.metal,[pa,pad]=L.seat,[lf,sand,red]=L.leaf,teal='#2f9a96',timber=n0,cord=L.pop
// rolled scroll lying along x: cream roll, red bands, brass pins
const scroll=(b,len,r,x,y,z,o={})=>b.at(x,y,z,o.ry||0,()=>{b.cyl(r,len,0,0,0,{c:o.c||pa,rz:PI/2,n:o.n||10});for(const s of[-1,1]){b.cyl(r*1.08,len*.1,s*len*.4,0,0,{c:red,rz:PI/2,n:o.n||10,open:true});disc(b,r*.55,.02,s*(len/2+.006),0,0,{c:br,ry:PI/2},8);b.cyl(r*.16,.07,s*(len/2+.04),0,0,{c:brd,rz:PI/2,n:5})}})
const sta=(b,R,d,x,y,z,c=red,o={})=>b.slab(star(5,R,R*.46),d,x,y,z,{c,...o})
const drop=(b,x,y,z,r,c,o={})=>b.lathe([[0,-r],[r*.75,-r*.68],[r,0],[r*.62,r*.8],[0,r*2]],x,y,z,{c,n:6,...o})
// pleated strip: zigzag in depth, hanging from y
const pleats=(b,x0,x1,y,h,z,n,c1,c2,drop_=.0)=>{const s=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+s*i,m=a+s/2,e=a+s
 b.tri([a,y,z],[a,y-h,z],[m,y-h-drop_,z-.05],[a,y,z],[m,y-h-drop_,z-.05],[m,y,z-.05],{c:c1});b.tri([m,y,z-.05],[m,y-h-drop_,z-.05],[e,y-h,z],[m,y,z-.05],[e,y-h,z],[e,y,z],{c:c2})}}
define('bin_paper',b=>{
 for(const x of[-.7,.7]){for(const z of[-.21,.21]){b.box(.09,1.14,.09,x,.57,z,{c:timber})}b.box(.14,.06,.55,x,.03,0,{c:brd})}
 b.box(1.34,.58,.4,0,.43,0,{c:pa})
 for(const y of[.15,.74])ch(b,1.46,.07,.5,0,y,0,.015,{c:timber})
 for(const x of[-.23,.23])b.box(.045,.56,.04,x,.44,-.205,{c:timber})
 sta(b,.15,.03,0,.44,-.21);for(const x of[-.46,.46])b.bar([[x-.14,.34,-.21],[x-.04,.48,-.21],[x+.04,.4,-.21],[x+.14,.54,-.21]],.022,{c:teal,n:4,seg:9})
 b.box(1.34,.38,.4,0,.965,.01,{c:n1});openings(b,.955,-.195,br)
 ch(b,1.5,.07,.55,0,1.19,0,.02,{c:timber})
 pleats(b,-.72,.72,1.175,.04,-.24,8,cr,sand,.035)
 scroll(b,1.1,.055,0,1.28,.02)
})
define('bin1_paper',b=>{
 ch(b,.5,.07,.5,0,.035,0,.02,{c:timber})
 b.lathe([[.22,.06],[.23,.1],[.23,.76],[.22,.8]],0,0,0,{c:pa,n:14})
 for(const y of[.13,.72])b.lathe([[.232,-.045],[.245,-.03],[.245,.03],[.232,.045]],0,y,0,{c:red,n:14})
 b.lathe([[.22,.8],[.26,.83],[.25,.88],[.15,.89],[.13,.82]],0,0,0,{c:timber,n:14});b.lathe([[.135,.83],[0,.83]],0,0,0,{c:HOLE,n:14})
 b.ring(.145,.012,0,.892,0,{c:br,rx:PI/2,m:3,n:14})
 // the loose end of the roll
 b.bar([[-.17,.45,-.17],[0,.5,-.24],[.14,.4,-.2]],.02,{c:teal,n:4,seg:8});sta(b,.085,.025,.02,.33,-.232)
})
define('bench_paper',b=>{
 for(const x of[-.96,0,.96]){for(const z of[-.21,.23])b.box(.09,.37,.09,x,.185,z,{c:timber});b.box(.07,.07,.44,x,.12,.01,{c:timber})}
 ch(b,2.16,.08,.58,0,.36,0,.015,{c:timber})
 for(const x of[-.66,0,.66])ch(b,.645,.08,.53,x,.425,-.02,.035,{c:pa})
 for(const x of[-1.04,1.04])b.box(.08,.52,.08,x,.65,.26,{c:timber,rx:-.08})
 ch(b,2.2,.07,.09,0,.9,.29,.015,{c:timber});b.box(2.06,.045,.05,0,.56,.255,{c:timber})
 for(let i=0;i<12;i++){const x=-.99+i*.172,d=i%2?.028:0;b.box(.176,.28,.02,x+.04,.72,.265+d*.6,{c:i%2?sand:pa,ry:i%2?.3:-.3})}
 for(const x of[-.66,0,.66]){disc(b,.095,.035,x,.73,.23,{c:cr},10);sta(b,.085,.02,x,.73,.205)}
 b.box(.07,.22,.07,-1.06,.5,-.19,{c:timber});b.box(.07,.22,.07,-1.06,.5,.14,{c:timber});scroll(b,.47,.085,-1.07,.65,0,{ry:PI/2})
})
define('perch_paper',b=>{
 b.lathe([[.21,0],[.22,.03],[.19,.05]],0,0,0,{c:timber,n:8})
 for(let i=0;i<16;i++){const a=tau*i/16,c=tau*(i+1)/16,r=i%2?.215:.155,q=i%2?.155:.215,P=(t,R,y)=>[sin(t)*R,y,cos(t)*R]
  b.tri(P(a,r,.04),P(a,r,.37),P(c,q,.37),P(a,r,.04),P(c,q,.37),P(c,q,.04),{c:i%2?pa:pad})}
 b.lathe([[.14,.36],[.25,.365],[.25,.41],[.21,.415]],0,0,0,{c:timber,n:12});b.lathe([[.22,.41],[.2,.45],[0,.462]],0,0,0,{c:pa,n:12});sta(b,.085,.012,0,.463,0,red,{rx:-PI/2})
})
const lantern=(b,y,s)=>b.at(0,y,0,0,()=>{
 b.lathe([[.13,-.22],[.23,-.04],[.23,.05],[.13,.2]],0,0,0,{c:L.glow,glow:true,n:6,ry:PI/6})
 for(let i=0;i<6;i++){const a=PI/6+tau*i/6;b.bar([[sin(a)*.135,-.22,cos(a)*.135],[sin(a)*.235,-.04,cos(a)*.235],[sin(a)*.235,.05,cos(a)*.235],[sin(a)*.135,.2,cos(a)*.135]],.014,{c:timber,smooth:false,n:3})}
 b.lathe([[0,-.27],[.14,-.25],[.15,-.21],[.12,-.2]],0,0,0,{c:red,n:6,ry:PI/6});b.lathe([[.12,.19],[.17,.2],[.1,.27],[0,.3]],0,0,0,{c:red,n:6,ry:PI/6})},s)
define('lamp_paper',b=>{
 ch(b,.42,.12,.42,0,.06,0,.035,{c:brd});ch(b,.25,.3,.25,0,.26,0,.03,{c:timber})
 b.box(.1,2.75,.1,0,1.72,0,{c:timber});for(const y of[.45,2.55])b.box(.14,.07,.14,0,y,0,{c:br})
 // bracket arm and hanging lantern, one side only, like a shop sign
 b.box(.55,.08,.07,.15,3.14,0,{c:timber});b.bar([[0,2.72,0],[.12,2.95,0],[.3,3.1,0]],.022,{c:timber,n:4,seg:5})
 b.cyl(.009,.14,.29,3.06,0,{c:br,n:4,open:true});shade(b,.29,0,0,[[.29,2.66],[.17,2.82],[.2,2.84],[.06,3.0]],[pa,cr],L.glow,{n:8,up:2.86,r:.08})
 b.at(.29,0,0,0,()=>b.around(8,()=>b.bar([[0,2.67,.288],[0,2.83,.17]],.01,{c:red,n:3,smooth:false})))
 b.lathe([[.09,3.09],[.02,3.24],[0,3.26]],0,0,0,{c:red,n:4,ry:PI/4});sta(b,.07,.03,0,3.3,0,br)
})
define('pendant_paper',b=>{
 ch(b,.2,.04,.2,0,-.02,0,.01,{c:timber});b.cyl(.008,.4,0,-.22,0,{c:br,n:4})
 b.lathe([[0,-.37],[.13,-.39],[.14,-.45],[.1,-.46]],0,0,0,{c:red,n:12})
 const prof=[];for(let i=0;i<=10;i++){const t=i/10,r=.1+.3*sin(PI*(.08+.84*t))-.0;prof.push([r*(i%2?1:.86),-1.04+t*.59])}
 b.lathe(prof,0,0,0,{c:L.glow,glow:true,n:12})
 for(const i of[3,7])b.ring(prof[i][0]*.99,.008,0,prof[i][1],0,{c:pad,rx:PI/2,m:3,n:12})
 b.lathe([[.09,-1.03],[.15,-1.05],[.13,-1.11],[0,-1.12]],0,0,0,{c:red,n:12})
 b.cyl(.008,.08,0,-1.15,0,{c:br,n:4});b.lathe([[0,-1.3],[.055,-1.29],[.022,-1.19],[0,-1.17]],0,0,0,{c:cord,n:6})
},{ground:false})
define('sconce_paper',b=>{
 ch(b,.1,.34,.03,0,0,-.015,.008,{c:timber})
 // a folded fan
 const n=8,P=(i,r)=>{const a=PI*(.06+.88*i/n);return[cos(a)*r,-.12+sin(a)*r,i%2?-.09:-.045]}
 for(let i=0;i<n;i++){b.tri([0,-.12,-.07],P(i,.3),P(i+1,.3),{c:i%2?cr:sand});b.bar([[0,-.12,-.08],P(i,.31)],.006,{c:timber,smooth:false,n:3})}
 b.ball(.07,0,-.13,-.12,{c:L.glow,glow:true,detail:1});b.box(.16,.025,.06,0,-.2,-.1,{c:br});sta(b,.045,.02,0,-.12,-.195,red)
},{ground:false})
define('planter_paper',b=>{
 for(const x of[-.85,.85])for(const z of[-.3,.3])b.box(.1,.56,.1,x,.28,z,{c:timber})
 b.box(1.68,.36,.56,0,.3,0,{c:n1});pleats(b,-.8,.8,.48,.36,-.285,10,pa,sand)
 for(const y of[.1,.52])ch(b,1.8,.06,.7,0,y,0,.015,{c:timber});b.box(1.64,.02,.56,0,.555,0,{c:'#2a1410'})
 // alien reeds with ink-drop heads, and pinwheel stars
 for(const [x,z,h,c] of[[-.66,.05,1.12,lf],[-.5,-.08,.9,red],[-.14,.08,1.38,teal],[.12,-.05,1.05,lf],[.52,.06,1.22,red],[.7,-.08,.86,teal]]){
  b.bar([[x,.54,z],[x+.04,(h+.54)/2,z],[x-.01,h,z]],.014,{c:timber,n:4,seg:5});drop(b,x-.01,h+.04,z,.075,c)}
 for(const [x,i] of[[-.55,0],[.03,1],[.57,2]])for(let k=0;k<5;k++){const a=tau*k/5+i;leaf(b,[x,.56,0],[x+sin(a)*.3,.76+(k%2)*.12,cos(a)*.26],.07,k%2?lf:teal,.09,.012)}
 for(const [x,y] of[[-.33,1.02],[.34,.92]]){b.cyl(.01,y-.54,x,(y+.54)/2,-.12,{c:br,n:4,open:true});sta(b,.12,.035,x,y,-.12,sand);disc(b,.03,.05,x,y,-.12,{c:red},6)}
})
define('tree_paper',b=>{
 b.lathe([[.68,0],[.7,.05],[.64,.08]],0,0,0,{c:timber,n:12})
 for(let i=0;i<24;i++){const a=tau*i/24,c=tau*(i+1)/24,r=i%2?.68:.6,q=i%2?.6:.68,P=(t,R,y)=>[sin(t)*R,y,cos(t)*R]
  b.tri(P(a,r,.07),P(a,r,.39),P(c,q,.39),P(a,r,.07),P(c,q,.39),P(c,q,.07),{c:i%2?pa:pad})}
 b.lathe([[.6,.38],[.75,.4],[.74,.47],[.62,.48],[.55,.39]],0,0,0,{c:timber,n:12});b.lathe([[.56,.39],[0,.46]],0,0,0,{c:'#2a1410',n:10});sprig(b,0,.46,0,8,.45,.24,teal,.09)
 // timber gantry with two great rolls and a star crown
 for(const x of[-.2,.2]){b.box(.1,2.75,.1,x,1.8,0,{c:timber});b.box(.14,.08,.14,x,.62,0,{c:br})}
 b.box(.5,.07,.09,0,1.95,0,{c:timber})
 for(const y of[2.42,2.98]){scroll(b,y<2.5?1.6:1.3,y<2.5?.2:.17,0,y,0,{n:12});for(const x of[-.2,.2])b.box(.12,.14,.14,x,y,0,{c:br})}
 // ink strokes across the rolls
 for(const [y,r] of[[2.42,.21],[2.98,.18]]){b.bar([[-.42,y-.05,-r+.01],[-.2,y+.05,-r-.04],[.14,y-.06,-r-.04],[.42,y+.03,-r+.01]],.022,{c:teal,n:4,seg:10});sta(b,.085,.02,-.05,y,-r-.065)}
 b.box(.66,.08,.14,0,3.22,0,{c:timber});for(const s of[-1,1]){b.box(.36,.06,.14,s*.46,3.27,0,{c:timber,rz:s*.38});b.cyl(.006,.26,s*.56,3.19,0,{c:br,n:3,open:true});b.at(s*.56,2.98,0,0,()=>b.lathe([[0,-.14],[.1,-.07],[.1,.06],[0,.11]],0,0,0,{c:L.glow,glow:true,n:6}))}
 disc(b,.34,.07,0,3.6,0,{c:cr},16);sta(b,.33,.13,0,3.6,0,red,{bevel:.012});sta(b,.15,.19,0,3.6,0,br)
})
const panel=b=>{b.box(2,.08,.09,0,.04,0,{c:brd});b.box(1.94,.9,.03,.02,.52,0,{c:pa})
 for(const x of[-.35,.3])b.box(.05,.92,.07,x,.52,0,{c:timber});b.box(1.94,.05,.065,.02,.3,0,{c:timber})
 for(const [x,c] of[[-.67,teal],[.65,teal]])b.bar([[x-.24,.55,-.022],[x-.08,.75,-.022],[x+.08,.56,-.022],[x+.24,.74,-.022]],.026,{c,n:3,seg:9})
 disc(b,.2,.045,-.02,.65,0,{c:cr},10);sta(b,.17,.065,-.02,.65,0)
 b.box(1.94,.07,.08,.02,.96,0,{c:timber});ch(b,2,.07,.11,0,1.065,0,.02,{c:timber})}
const post=(b,x)=>{ch(b,.14,.07,.14,x,.035,0,.015,{c:brd});b.box(.095,1.05,.095,x,.555,0,{c:timber});b.lathe([[.1,0],[0,.07]],x,1.09,0,{c:red,n:4,ry:PI/4})}
define('rail_paper',b=>{panel(b);post(b,-1)})
define('railpost_paper',b=>post(b,0))
define('queue_paper',b=>{
 ch(b,.34,.06,.34,0,.03,0,.02,{c:brd});b.box(.065,.8,.065,0,.45,0,{c:timber});b.box(.09,.05,.09,0,.84,0,{c:br});sta(b,.085,.04,0,.945,0,red,{bevel:.006})
 swag(b,[0,.8,0],[1.5,.8,0],.16,.018,cord,10,4)
 for(const t of[.18,.34,.5,.66,.82]){const y=.8-.32*2*t*(1-t)-.015;b.slab([[-.055,0],[.055,0],[0,-.14]],.012,1.5*t,y,0,{c:t==.34||t==.66?teal:pa})}
})
define('stall_paper',b=>{
 for(const x of[-1.17,1.17]){b.ring(.3,.045,x,.35,.14,{c:timber,ry:PI/2,m:4,n:14});for(let i=0;i<5;i++)b.box(.04,.04,.58,x,.35,.14,{c:br,rx:i*PI/5});disc(b,.07,.12,x,.35,.14,{c:red,ry:PI/2},8)}
 b.box(2.1,.54,.66,0,.56,.14,{c:n1});for(const x of[-1.07,-.36,.36,1.07])for(const z of[-.2,.48])b.box(.09,.66,.09,x,.54,z,{c:timber})
 for(const x of[-.715,0,.715]){b.box(.6,.4,.02,x,.56,-.195,{c:pa});sta(b,.14,.03,x,.56,-.21,x?teal:red)}
 ch(b,2.32,.07,.86,0,.865,.12,.02,{c:timber});ch(b,2.2,.03,.76,0,.91,.12,.01,{c:pa})
 steps(b,n1,pa,red)
 for(const x of[-1.15,1.15])for(const z of[-.3,.5])b.box(.08,1.75,.08,x,1.77,z,{c:timber})
 // pleated roof with a scroll along its ridge
 const n=12;for(let i=0;i<n;i++){const x0=-1.32+i*2.64/n,m=x0+1.32/n,x1=x0+2.64/n
  for(const [z0,s] of[[-.66,1],[.76,-1]]){const A=[x0,2.6,z0],M=[m,2.66,z0],B=[x1,2.6,z0],C=[x0,2.82,.1],D=[m,2.9,.1],E=[x1,2.82,.1]
   hull(b,[[A,M,D],[A,D,C],[A,C,[x0,2.56,z0]]],{c:pa});hull(b,[[M,B,E],[M,E,D],[B,[x1,2.56,z0],E]],{c:s>0?sand:pa})}}
 pleats(b,-1.32,1.32,2.6,.08,-.66,12,red,L.floor[1],.08)
 b.box(2.66,.05,.06,0,2.59,.76,{c:timber})
 scroll(b,2.64,.1,0,2.92,.1);sta(b,.2,.05,0,3.19,.1,red,{bevel:.008});disc(b,.07,.09,0,3.19,.1,{c:br},8)
 for(const x of[-.75,.75]){b.cyl(.007,.22,x,2.45,-.28,{c:br,n:3,open:true});b.at(x,2.2,-.28,0,()=>{b.lathe([[.06,-.13],[.12,-.02],[.12,.03],[.06,.13]],0,0,0,{c:L.glow,glow:true,n:6});for(const s of[-1,1])b.lathe([[.075,-.02],[.075,.02],[0,.035]],0,s*.14,0,{c:red,n:6})})}
})
}

/* =============================================================== CLOUD GARDEN: quilting, scroll arms, puffs, crescents on chains, geodes */
{const L=LANDS.cloud,[pl0,pl1,pl2]=L.wall,[br,brd]=L.metal,[cr,crd]=L.seat,[lf,lf2,bl]=L.leaf,aqua=L.pop,velvet='#6d2f62',velvetD='#4c2048'
const puff=(b,x,y,z,r,c,d=1,s=1)=>b.ball(r,x,y,z,{c:c===br?c:[mix(c,pl2,.5),mix(c,'#ffffff',.32)],detail:d,s:s===1?1:[1,s,1],ry:x*3})
const button=(b,x,y,z,c=br)=>b.ball(.022,x,y,z,{c,gem:true})
// quilt: diamond studs and seams on an upright face
const quilt=(b,x0,x1,y0,y1,z,nx)=>{const s=(x1-x0)/nx;for(let i=0;i<nx;i++){const a=x0+s*i;b.bar([[a,y0,z],[a+s,y1,z]],.009,{c:pl2,smooth:false,n:3});b.bar([[a,y1,z],[a+s,y0,z]],.009,{c:pl2,smooth:false,n:3});button(b,a+s/2,(y0+y1)/2,z-.012);if(i)button(b,a,y0,z-.008)}}
const spiral=(b,x,y,z,R,r,c,dir=1,turns=1.6,ry=0,n=18)=>{n=Math.min(n,13);const p=[];for(let i=0;i<=n;i++){const t=i/n,a=-PI/2+dir*t*turns*tau,q=R*(1-t*.7);p.push([x+cos(a)*q*(ry?0:1),y+sin(a)*q,z+cos(a)*q*(ry?1:0)])}b.bar(p,u=>r*(1-u*.45),{c,n:5,seg:n})}
const chain=(b,x,y0,y1,z,c)=>{const n=Math.max(1,Math.round((y0-y1)/.11));for(let i=0;i<n;i++)b.ring(.032,.009,x,y0-(i+.5)*(y0-y1)/n,z,{c,ry:i%2*PI/2,m:3,n:6,s:[.75,1.35,1]})}
const crescent=(b,x,y,z,R,o={})=>b.slab(moon(R,R*.55,9),R*.3,x+R*.35,y,z,{c:L.glow,glow:true,rz:.45,...o})
const tassel=(b,x,y,z,c=br)=>{b.ball(.035,x,y,z,{c,detail:0});b.lathe([[.055,-.14],[.02,-.02],[0,0]],x,y,z,{c:crd,n:7})}
define('bin_cloud',b=>{
 for(const x of[-.63,.63])for(const z of[-.18,.18])puff(b,x,.06,z,.075,br,0)
 ch(b,1.46,.6,.48,0,.41,0,.11,{c:velvet});quilt(b,-.63,.63,.22,.62,-.25,4)
 ch(b,1.5,.06,.55,0,.74,0,.022,{c:br})
 ch(b,1.44,.36,.42,0,.945,.02,.09,{c:cr});openings(b,.945,-.195,brd)
 for(const [x,y,r] of[[-.57,1.15,.13],[-.35,1.19,.15],[-.08,1.17,.12],[.14,1.21,.16],[.4,1.17,.13],[.6,1.13,.1]])puff(b,x,y,.06,r,cr,r>.125?1:0,.72)
})
define('bin1_cloud',b=>{
 b.lathe([[.17,0],[.19,.05],[.13,.08]],0,0,0,{c:br,n:12})
 b.lathe([[.13,.07],[.24,.14],[.28,.32],[.27,.52],[.22,.66],[.19,.7]],0,0,0,{c:[velvetD,velvet],n:12})
 b.around(5,i=>{b.bar([[0,.1,.19],[0,.32,.285],[0,.53,.273],[0,.69,.2]],.012,{c:pl2,seg:5});button(b,0,.4,.29)})
 band(b,.19,.7,br,.022,10)
 b.lathe([[.18,.71],[.26,.75],[.25,.82],[.17,.85],[.12,.83]],0,0,0,{c:cr,n:10})
 b.lathe([[.12,.83],[0,.84]],0,0,0,{c:HOLE,n:10});band(b,.125,.845,br,.012,10)
})
define('bench_cloud',b=>{
 for(const x of[-.9,0,.9])for(const z of[-.18,.2])puff(b,x,.07,z,.085,br,0)
 ch(b,2.14,.24,.56,0,.24,.01,.08,{c:velvet});quilt(b,-1,1,.16,.32,-.28,5)
 for(const x of[-.68,0,.68])ch(b,.67,.13,.56,x,.395,-.02,.062,{c:cr})
 // back of soft lobes
 for(const [x,h,w] of[[-.68,.36,.68],[0,.47,.72],[.68,.36,.68]]){b.slab([[-w/2,0],[w/2,0],[w/2,h*.55],[w*.36,h*.86],[w*.14,h],[-w*.14,h],[-w*.36,h*.86],[-w/2,h*.55]],.09,x,.44,.24,{c:velvet,bevel:.035,rx:-.1})
  for(const d of[-.14,.14])button(b,x+d,.63,.16);button(b,x,.74,.17)}
 // scroll arm at the west end, stitched cream
 b.box(.11,.3,.42,-1.07,.44,0,{c:crd});b.cyl(.085,.5,-1.07,.62,-.01,{c:cr,rx:PI/2,n:10});spiral(b,-1.07,.62,-.275,.09,.022,br,1,1.7)
 b.cyl(.065,.4,1.06,.52,.02,{c:cr,rx:PI/2,n:8});button(b,1.06,.52,-.2)
})
define('perch_cloud',b=>{
 b.lathe([[.18,0],[.21,.03],[.17,.07]],0,0,0,{c:br,n:12})
 b.lathe([[.17,.06],[.235,.14],[.21,.22],[.235,.31],[.2,.34]],0,0,0,{c:velvet,n:12});band(b,.212,.22,br,.016,10)
 b.lathe([[.21,.33],[.25,.37],[.23,.43],[.14,.465],[.03,.45],[0,.445]],0,0,0,{c:cr,n:12});button(b,0,.458,0)
})
define('lamp_cloud',b=>{
 b.lathe([[.21,0],[.22,.06],[.12,.11]],0,0,0,{c:brd,n:10});b.lathe([[.12,.1],[.19,.15],[.17,.21],[.08,.23],[.12,.27],[.05,.32]],0,0,0,{c:cr,n:10})
 b.bar([[0,.1,0],[0,1.4,0],[-.02,2.55,0],[.02,3,0],[.16,3.23,0],[.36,3.22,0],[.45,3.08,0]],t=>.055-.028*t,{c:br,n:6,seg:22})
 spiral(b,-.07,2.83,0,.11,.016,br,-1,1.4)
 chain(b,.45,3.09,2.98,0,br);shade(b,.45,0,0,[[.25,2.66],[.24,2.82],[.1,2.99]],[cr,pl2],L.glow,{n:9,up:2.88,r:.08});for(let i=0;i<6;i++)puff(b,.45+.235*sin(i*tau/6),2.68,.235*cos(i*tau/6),.095,cr,0,.8);b.slab(moon(.09,.05,6),.02,.45,2.55,0,{c:br,rz:.45})
 b.ring(.05,.018,0,1.1,0,{c:br,rx:PI/2,m:4,n:8})
})
define('pendant_cloud',b=>{
 b.lathe([[0,-.03],[.09,-.025],[.11,0]],0,0,0,{c:brd,n:8});chain(b,0,-.02,-.36,0,br)
 for(const [x,y,z,r] of[[0,-.48,0,.17],[-.19,-.53,.03,.13],[.2,-.54,-.02,.13],[.05,-.52,.14,.11],[-.04,-.53,-.14,.11]])puff(b,x,y,z,r,cr,r>.15?1:0,.85)
 chain(b,-.02,-.62,-.82,0,br);crescent(b,-.07,-1.03,0,.22,{bevel:.014});tassel(b,-.07,-1.14,0)
 for(const [x,y] of[[.27,-.83],[-.29,-.76]]){b.cyl(.004,y*-1-.55,x,(y-.55)/2,0,{c:br,n:3,open:true});b.slab(star(5,.07,.032),.03,x,y,0,{c:L.glow,glow:true,ry:x*2})}
},{ground:false})
define('sconce_cloud',b=>{
 for(const [x,y,r] of[[0,-.1,.09],[-.11,-.12,.065],[.11,-.12,.065],[.04,-.04,.06]])b.ball(r,x,y,-.05,{c:cr,detail:0,s:[1,.85,.55]})
 b.bar([[0,-.05,-.03],[.01,.2,-.1],[.05,.19,-.19],[.06,.13,-.2]],.014,{c:br,n:4,seg:9})
 shade(b,.06,0,-.2,[[.13,-.12],[.11,.02],[.03,.1]],[cr,pl2],L.glow,{up:.03,r:.05})
},{ground:false})
define('planter_cloud',b=>{
 for(const x of[-.76,.76])for(const z of[-.24,.24])puff(b,x,.07,z,.085,br,0)
 ch(b,1.74,.4,.62,0,.31,0,.09,{c:velvet});quilt(b,-.75,.75,.17,.45,-.315,5)
 ch(b,1.8,.07,.7,0,.52,0,.03,{c:br});b.slab(valance(1.74,.03,.075,8),.025,0,.5,-.355,{c:cr})
 b.box(1.66,.06,.52,0,.55,.04,{c:'#2a1838'})
 for(const [x,h,c,r] of[[-.56,1.08,lf2,.2],[.02,1.32,bl,.23],[.56,.96,lf2,.18]]){b.cyl(.026,h-.55,x,(h+.55)/2,.06,{c:lf,n:5,open:true});puff(b,x,h,.06,r,c);puff(b,x-r*.7,h-.08,.02,r*.55,c,0);puff(b,x+r*.7,h-.05,.08,r*.6,c,0)
  sprig(b,x,.57,.04,6,.3,.24,lf,.08,x*3)}
 for(const [x,y] of[[-.27,.92],[.3,.86]]){spiral(b,x,y,-.04,.1,.017,cr,x<0?1:-1,1.4);b.cyl(.012,y-.65,x,(y+.45)/2,-.04,{c:lf,n:4,open:true})}
})
define('tree_cloud',b=>{
 b.lathe([[.62,0],[.72,.1],[.7,.3],[.63,.38]],0,0,0,{c:[velvetD,velvet],n:16});band(b,.71,.2,br,.022,16);b.around(8,i=>button(b,0,.28,.712))
 b.lathe([[.63,.36],[.75,.4],[.74,.46],[.62,.485],[.55,.4]],0,0,0,{c:cr,n:16});b.lathe([[.56,.41],[0,.48]],0,0,0,{c:'#2a1838',n:10});for(let i=0;i<5;i++){const a=tau*i/5;sprig(b,sin(a)*.34,.45,cos(a)*.34,5,.22,.2,i%2?lf:lf2,.08,a)}
 // twisted trunk of two braids
 for(const s of[0,PI]){const p=[];for(let i=0;i<=12;i++){const t=i/12,a=s+t*PI*2.6,r=.09*(1-t*.3);p.push([cos(a)*r,.42+t*2.25,sin(a)*r])}b.bar(p,u=>.075-.025*u,{c:s?pl2:crd,n:5,seg:20})}
 b.ring(.1,.03,0,2.05,0,{c:br,rx:PI/2,m:4,n:10})
 for(const [x,y,z,r,c] of[[0,3.05,0,.55,cr],[-.58,2.82,.05,.4,cr],[.6,2.86,-.04,.42,cr],[.22,3.42,.1,.4,cr],[-.34,3.34,-.05,.36,lf2],[.1,2.72,-.28,.34,crd],[-.06,2.78,.34,.34,lf2]])puff(b,x,y,z,r,c,r>.37?1:0,.82)
 spiral(b,.82,2.86,-.1,.23,.07,cr,1,1.4);spiral(b,-.84,2.84,-.04,.22,.065,cr,-1,1.4)
 chain(b,-.62,2.62,2.5,0,br);crescent(b,-.67,2.34,0,.17,{bevel:.012});chain(b,.6,2.62,2.42,-.1,br);b.slab(star(5,.13,.06),.06,.6,2.3,-.1,{c:L.glow,glow:true});tassel(b,.3,2.45,-.3)
})
const panel=b=>{b.box(2,.09,.1,0,.045,0,{c:brd});b.box(1.94,.86,.07,.02,.51,0,{c:velvet})
 for(const x of[-.48,.02,.52]){b.bar([[x,.09,-.04],[x,.92,-.04]],.008,{c:pl2,smooth:false,n:3})}
 for(let i=0;i<4;i++){const x=-.73+i*.5,d=.23;b.bar([[x,.2,-.042],[x+d,.51,-.042],[x,.82,-.042],[x-d,.51,-.042],[x,.2,-.042]],.008,{c:pl2,smooth:false,n:3});b.ball(.028,x,.51,-.05,{c:br,gem:true})}
 b.box(1.94,.04,.09,.02,.95,0,{c:br});b.cyl(.075,2,0,1.03,0,{c:cr,rz:PI/2,n:8})}
const post=(b,x)=>{puff(b,x,.05,0,.085,br,0);b.cyl(.05,1,x,.55,0,{c:br,n:8});b.ball(.085,x,1.1,0,{c:cr,detail:0})}
define('rail_cloud',b=>{panel(b);post(b,-1)})
define('railpost_cloud',b=>post(b,0))
define('queue_cloud',b=>{
 b.lathe([[.17,0],[.175,.04],[.05,.08]],0,0,0,{c:brd,n:10});b.cyl(.028,.76,0,.44,0,{c:br,n:6});crescent(b,-.035,.89,0,.09,{glow:false,c:br,rz:PI/2})
 b.ball(.045,0,.81,0,{c:br,detail:0})
 swag(b,[0,.8,0],[1.5,.8,0],.2,.038,velvet,10,6);tassel(b,.09,.74,-.04)
})
define('stall_cloud',b=>{
 for(const x of[-1.12,1.12])for(const z of[-.08,.44]){puff(b,x,.15,z,.15,br,0);disc(b,.06,.04,x+Math.sign(x)*.14,.15,z,{c:cr,ry:PI/2},8)}
 ch(b,2.22,.57,.72,0,.555,.14,.14,{c:velvet});quilt(b,-.96,.96,.37,.73,-.23,6)
 ch(b,2.34,.07,.86,0,.865,.12,.028,{c:br});ch(b,2.22,.04,.76,0,.915,.12,.015,{c:cr})
 steps(b,velvetD,cr,br)
 for(const x of[-1.14,1.14])for(const z of[-.3,.48]){b.bar([[x,.88,z],[x,2.2,z],[x*.94,2.55,z],[x*.82,2.66,z]],.03,{c:br,n:5,seg:8})}
 // a velvet tent top under a bank of cloud
 b.lathe([[1,2.62],[.82,2.78],[.45,2.87],[0,2.9]],0,0,.02,{c:[velvetD,velvet],n:14,s:[1.32,1,.73]});b.lathe([[0,2.6],[1,2.62]],0,0,.02,{c:pl0,n:14,s:[1.32,1,.73]})
 b.slab(valance(2.56,.03,.13,8),.03,0,2.63,-.69,{c:pl2});b.slab(valance(2.56,.03,.13,8),.03,0,2.63,.75,{c:pl2});for(const x of[-1.3,1.3])b.slab(valance(1.5,.03,.13,5),.03,x,2.63,.09,{c:pl2,ry:PI/2})
 for(const [x,y,r] of[[-.55,2.93,.22],[-.22,3.02,.3],[.18,3.0,.26],[.5,2.92,.2]])puff(b,x,y,.09,r,cr,1,.75)
 chain(b,.78,2.55,2.4,-.55,br);crescent(b,.73,2.24,-.55,.17,{bevel:.01})
 b.slab(star(5,.15,.07),.06,-.75,2.34,-.56,{c:L.glow,glow:true});chain(b,-.75,2.55,2.47,-.56,br)
 b.slab(moon(.21,.11,9),.07,-.1,3.17,.05,{c:br,rz:-.5})
})
}

/* =============================================================== ORCHARD TRAIL: greenhouse ribs, roots, seed pods, cloches, river stones */
{const L=LANDS.orchard,[w0,w1,w2]=L.wall,[br,brd]=L.metal,[wd,wdd]=L.seat,[lf,lf2,bl]=L.leaf,stone='#a99492',stoneD='#6f5a62',pale='#e4cfae',soil='#2c1b18',pane='#cfeee6'
const rock=(b,x,y,z,r,c,sy=.55,ry=0)=>b.ball(r,x,y,z,{c,detail:0,s:[1.15,sy,1],ry})
const root=(b,pts,r0,r1,c,n=5,seg)=>b.bar(pts,u=>r0+(r1-r0)*u,{c,n,seg:seg||Math.max(4,pts.length*2)})
// glass bell with a brass rim and a shoot inside
const cloche=(b,x,y,z,r,sh=true)=>{b.lathe([[r,0],[r,r*1.1],[r*.72,r*1.75],[0,r*2.05]],x,y,z,{c:pane,glass:true,n:8});b.ring(r*1.02,.012,x,y+.01,z,{c:br,rx:PI/2,m:3,n:10});b.ball(.02+r*.08,x,y+r*2.12,z,{c:br,gem:true})
 if(sh){b.cyl(.008,r*.9,x,y+r*.45,z,{c:lf,n:4,open:true});leaf(b,[x,y+r*.7,z],[x+r*.65,y+r*1.15,z],r*.24,lf2,.02,.01);leaf(b,[x,y+r*.7,z],[x-r*.6,y+r*1.05,z],r*.22,lf2,.02,.01)}}
// seed pod lantern hanging with its tip down; y is its middle
const pod=(b,x,y,z,s,n=5)=>b.at(x,y,z,0,()=>{b.lathe([[0,-.2],[.12,-.12],[.16,.02],[.11,.14],[.04,.18]],0,0,0,{c:L.glow,glow:true,n:8})
 b.around(n,()=>b.bar([[0,.19,.035],[0,.14,.12],[0,.02,.17],[0,-.12,.128],[0,-.23,.01]],.014,{c:br,n:3,smooth:false}))
 b.around(n,(i,a)=>leaf(b,[0,.2,0],[0,.1+(i%2)*.04,.22],.07,lf,.09,.012),.6)
 b.ball(.045,0,.21,0,{c:brd,detail:0})},s)
define('bin_orchard',b=>{
 for(const [x,z,r,c] of[[-.6,-.12,.17,stone],[-.28,-.15,.16,stoneD],[.05,-.12,.18,stone],[.38,-.15,.15,stoneD],[.63,-.11,.15,stone],[-.45,.12,.18,stoneD],[.4,.12,.19,stone]])rock(b,x,.08,z,r,c,.6,x*4)
 for(let i=0;i<10;i++)b.box(.135,.6,.44,-.63+i*.14,.43,0,{c:i%2?wd:mix(wd,'#000000',.14)})
 for(const y of[.2,.68])ch(b,1.46,.055,.49,0,y,0,.012,{c:br})
 ch(b,1.5,.07,.55,0,.755,0,.025,{c:wdd});ch(b,1.42,.37,.42,0,.965,.02,.07,{c:pale});openings(b,.965,-.195,brd)
 // greenhouse ribs over the top with a living sill
 for(const x of[-.7,-.233,.233,.7])b.bar([[x,1.15,-.2],[x,1.27,-.1],[x,1.31,.03],[x,1.27,.14],[x,1.15,.23]],.017,{c:br,n:4,seg:8})
 b.cyl(.018,1.44,0,1.31,.03,{c:br,rz:PI/2,n:5})
 for(const x of[-.47,0,.47]){leaf(b,[x,1.16,.02],[x+.17,1.29,-.08],.06,lf2,.04);leaf(b,[x,1.16,.02],[x-.15,1.26,.1],.055,lf,.04)}
})
define('bin1_orchard',b=>{
 for(let i=0;i<3;i++){const a=tau*i/3+PI;rock(b,sin(a)*.13,.045,cos(a)*.13,.13,i%2?stone:stoneD,.5,a)}
 b.lathe([[.1,.05],[.23,.18],[.27,.42],[.23,.66],[.18,.75]],0,0,0,{c:[wdd,mix(wd,'#ffffff',.14)],n:10})
 b.around(4,()=>b.bar([[0,.06,.1],[0,.2,.24],[0,.42,.277],[0,.66,.235],[0,.77,.18],[0,.88,.22]],.02,{c:br,smooth:false}),PI/4)
 b.lathe([[.18,.74],[.22,.8],[.19,.84],[.14,.84],[.12,.78]],0,0,0,{c:br,n:10});b.lathe([[.125,.79],[0,.79]],0,0,0,{c:HOLE,n:10})
 b.around(5,(i,a)=>leaf(b,[0,.82,.17],[0,.95+(i%2)*.05,.34],.09,i%2?lf:lf2,.04,.015),.63)
 disc(b,.075,.04,0,.45,-.27,{c:pale},8);leaf(b,[0,.41,-.3],[0,.52,-.3],.03,lf,.0,.008)
})
define('bench_orchard',b=>{
 for(const x of[-.78,.08,.88]){rock(b,x,.1,-.03,.23,stone,.62,x);rock(b,x+.05,.25,0,.17,stoneD,.62,x*3)}
 for(let i=0;i<3;i++)ch(b,2.14,.085,.17,0,.405,-.2+i*.18,.03,{c:i%2?mix(wd,'#ffffff',.12):mix(wd,'#ffffff',.28)})
 for(const x of[-.66,0,.66]){b.slab([[-.29,0],[.29,0],[.31,.14],[.2,.26],[0,.33],[-.2,.26],[-.31,.14]],.06,x,.58,.27,{c:lf,bevel:.012,rx:-.13});b.slab([[0,-.07],[.04,0],[0,.08],[-.04,0]],.02,x,.73,.205,{c:br})}
 for(const x of[-1.0,-.33,.33,1.0])root(b,[[x,.3,.2],[x+.03,.55,.27],[x-.02,.74,.31],[x+.02,.86,.34]],.045,.022,wdd,5,6)
 // one living root climbs out of the ground and bends into the arm
 root(b,[[-.98,0,.3],[-1.1,.3,.2],[-1.08,.62,.14],[-1.06,.69,-.08],[-1.07,.62,-.25],[-1.03,.45,-.24],[-1.09,.0,-.27]],.07,.05,wdd,6,22)
 root(b,[[1.02,0,.22],[.98,.3,.26],[1.04,.5,.28]],.06,.035,wdd,5,5)
 leaf(b,[-1.09,.66,.08],[-1.22,.85,.16],.07,lf2,.04);leaf(b,[-1.07,.67,.05],[-1.2,.74,-.12],.055,lf,.05)
})
define('perch_orchard',b=>{
 rock(b,0,.085,0,.215,stoneD,.55,.4);rock(b,.015,.22,.01,.18,stone,.5,1.4);rock(b,-.01,.32,0,.14,stoneD,.5,2.3)
 b.lathe([[.18,.36],[.25,.39],[.245,.43],[.19,.455],[0,.46]],0,0,0,{c:[wdd,wd],n:11});b.ring(.13,.008,0,.459,0,{c:wdd,rx:PI/2,m:3,n:11});b.ring(.06,.008,0,.461,0,{c:wdd,rx:PI/2,m:3,n:9})
})
define('lamp_orchard',b=>{
 for(let i=0;i<3;i++){const a=tau*i/3+.4;rock(b,sin(a)*.1,.05,cos(a)*.1,.11,i?stone:stoneD,.6,a);root(b,[[sin(a)*.19,.02,cos(a)*.19],[sin(a)*.07,.3,cos(a)*.07],[sin(a+2)*.04,1,cos(a+2)*.04],[sin(a+4)*.04,1.8,cos(a+4)*.04],[sin(a+6)*.02,2.6,cos(a+6)*.02]],.04,.022,i?wd:wdd,5,12)}
 root(b,[[0,2.55,0],[0,3.05,0],[.14,3.27,0],[.34,3.24,0],[.4,3.1,0]],.035,.018,wdd,5,10)
 shade(b,.4,0,0,[[.25,2.72],[.2,2.88],[.13,2.98],[.03,3.08]],[bl,lf2],L.glow,{n:8,up:2.96,r:.08});for(let i=0;i<8;i++){const a=i*tau/8,c=cos(a),d=sin(a),q=.42;b.tri([.4+cos(a-q)*.24,2.725,sin(a-q)*.24],[.4+cos(a+q)*.24,2.725,sin(a+q)*.24],[.4+c*.34,2.63,d*.34],{c:bl});b.tri([.4+cos(a+q)*.24,2.725,sin(a+q)*.24],[.4+cos(a-q)*.24,2.725,sin(a-q)*.24],[.4+c*.34,2.63,d*.34],{c:mix(bl,'#ffffff',.3)})}
 leaf(b,[0,2.7,0],[-.4,2.95,.05],.11,lf,.12);leaf(b,[.05,3.18,0],[-.16,3.3,0],.08,lf2,.06);leaf(b,[0,1.9,0],[.26,2.15,0],.08,lf2,.05)
 b.ring(.06,.016,0,2.5,0,{c:br,rx:PI/2,m:4,n:8});b.ring(.06,.016,0,.95,0,{c:br,rx:PI/2,m:4,n:8})
})
define('pendant_orchard',b=>{
 b.lathe([[0,-.03],[.09,-.025],[.11,0]],0,0,0,{c:brd,n:8});root(b,[[0,0,0],[.04,-.2,0],[-.03,-.4,0],[0,-.55,0]],.016,.014,wdd,4,8)
 b.around(3,(i)=>leaf(b,[0,-.18-i*.1,0],[0,-.2-i*.1,.2],.06,i%2?lf:lf2,.05,.01))
 b.lathe([[.34,-1.08],[.33,-.86],[.24,-.66],[.08,-.56],[0,-.55]],0,0,0,{c:pane,glass:true,n:10})
 b.ring(.345,.022,0,-1.08,0,{c:br,rx:PI/2,m:4,n:20});b.lathe([[.1,-.58],[.09,-.52],[0,-.5]],0,0,0,{c:br,n:8})
 b.around(5,()=>b.bar([[0,-.56,.075],[0,-.66,.245],[0,-.86,.335],[0,-1.08,.345]],.013,{c:br,n:3,smooth:false}))
 b.lathe([[0,-1.12],[.1,-1.04],[.15,-.92],[.09,-.78],[0,-.72]],0,0,0,{c:L.glow,glow:true,n:8})
 b.around(5,()=>leaf(b,[0,-.74,0],[0,-.8,.2],.06,br,.05,.01),.6)
 b.cyl(.008,.14,0,-1.18,0,{c:br,n:4});b.ball(.045,0,-1.255,0,{c:bl,gem:true,s:[1,1.4,1]})
},{ground:false})
define('sconce_orchard',b=>{
 b.slab(poly(9,.09,.14),.04,0,0,-.02,{c:wdd,bevel:.008})
 root(b,[[0,-.1,-.04],[.02,.14,-.1],[0,.2,-.19],[0,.13,-.22]],.022,.012,br,4,8)
 shade(b,0,0,-.22,[[.13,-.14],[.1,.0],[.03,.1]],[bl,lf2],L.glow,{up:.02,r:.05});leaf(b,[0,-.08,-.04],[-.2,.02,-.08],.06,lf2,.04,.01)
},{ground:false})
define('planter_orchard',b=>{
 b.box(1.6,.44,.52,0,.23,0,{c:stoneD})
 let x=-.8;for(const [r,c] of[[.16,stone],[.13,pale],[.18,stone],[.14,stoneD],[.16,pale],[.14,stone]]){rock(b,x+r*.55,.14,-.24,r,c,.85,r*20);x+=r*1.75}
 for(let i=0;i<7;i++)rock(b,-.72+i*.24,.38,-.24+(i%2)*.02,.135,i%3?stone:pale,.7,i*1.7)
 for(const s of[-1,1]){rock(b,s*.8,.15,.05,.17,stone,.9,s);rock(b,s*.79,.38,.02,.14,pale,.7,s*2)}
 ch(b,1.78,.06,.68,0,.515,0,.02,{c:wd});b.box(1.62,.02,.52,0,.55,0,{c:soil})
 cloche(b,-.55,.55,-.07,.16);cloche(b,.5,.55,-.1,.13)
 for(const [x,h,i] of[[-.22,1.2,0],[.2,1.42,1],[.72,.95,2]]){root(b,[[x,.54,.1],[x+.05,h*.75,.08],[x-.02,h,.1]],.026,.012,lf,4,6)
  for(let k=0;k<6;k++){const a=tau*k/6+i,y=.68+(h-.75)*k/6;leaf(b,[x,y,.09],[x+sin(a)*.3,y+.16,.09+cos(a)*.24],.09,k%2?lf:lf2,.07,.014)}
  b.ball(.075,x-.02,h+.04,.1,{c:bl,detail:0,s:[1,1.5,1]});for(const s of[-1,1])leaf(b,[x-.02,h-.03,.1],[x-.02+s*.11,h+.07,.1],.04,lf2,.01,.008)}
 for(const [x,z] of[[-.78,-.2],[.02,-.16],[.3,-.22]])bloom(b,x,.6,z,.085,pale,bl)
})
define('tree_orchard',b=>{
 for(let i=0;i<13;i++){const a=tau*i/13;rock(b,sin(a)*.6,.13,cos(a)*.6,.18,[stone,stoneD,pale][i%3],.85,a)}
 b.lathe([[.62,.2],[.66,.36],[.74,.39],[.75,.44],[.71,.47],[.58,.47],[.54,.4]],0,0,0,{c:[wdd,wd],n:16});b.lathe([[.55,.4],[0,.46]],0,0,0,{c:soil,n:10})
 for(let i=0;i<3;i++){const s=tau*i/3,P=(t,r,y)=>[sin(s+t)*r,y,cos(s+t)*r]
  root(b,[P(0,.52,.42),P(.3,.2,.62),P(1.4,.11,1.2),P(2.6,.09,1.8),P(3.5,.12,2.3),P(3.9,.42,2.75),P(3.9,.66,3.05)],.11,.035,i===1?wd:wdd,6,18)}
 root(b,[[0,2.1,0],[.06,2.8,0],[0,3.3,0]],.09,.03,wd,5,6)
 // canopy: dense clumps under great faceted leaves
 for(const [x,y,z,r,c] of[[0,3.02,0,.6,lf],[-.55,2.72,.12,.42,mix(lf,'#000000',.15)],[.58,2.76,-.1,.44,mix(lf,'#000000',.15)],[.08,2.74,-.52,.4,lf],[-.05,2.78,.55,.4,lf],[.1,3.38,.05,.4,lf2]])b.ball(r,x,y,z,{c,detail:0,s:[1.15,.62,1.15],ry:x*4+z})
 const crown=(y,n,len,up,w,from,c)=>{for(let i=0;i<n;i++){const a=from+tau*i/n;leaf(b,[sin(a)*.12,y,cos(a)*.12],[sin(a)*len,y+up,cos(a)*len],w,i%2?c:mix(c,'#000000',.18),.3,.05)}}
 crown(2.55,7,1.15,-.12,.3,.2,lf);crown(2.95,7,.95,.16,.28,.65,lf2);crown(3.25,6,.66,.3,.22,0,lf);crown(3.32,5,.32,.55,.16,.5,lf2)
 for(const [x,y,z] of[[-.7,2.34,-.3],[.55,2.3,-.55],[.78,2.42,.35],[-.3,2.38,.72],[.12,2.62,-.82]]){b.cyl(.006,.24,x,y+.16,z,{c:br,n:3,open:true});b.lathe([[0,-.13],[.075,-.04],[.065,.05],[0,.09]],x,y,z,{c:bl,n:6});b.lathe([[.06,.04],[.02,.1],[0,.11]],x,y,z,{c:br,n:6})}
 pod(b,-.08,2.24,-.3,.75)
})
const panel=b=>{b.box(2,.14,.12,0,.07,0,{c:stoneD});b.box(1.94,.83,.012,.02,.56,0,{c:pane,glass:true})
 b.box(1.94,.3,.05,.02,.27,0,{c:wd});for(let i=0;i<7;i++)b.box(.012,.3,.06,-.72+i*.25,.27,0,{c:wdd})
 b.box(1.94,.04,.06,.02,.43,0,{c:br})
 for(let i=0;i<4;i++){const x=-.75+i*.5;b.bar([[x-.25,.44,-.012],[x-.2,.74,-.012],[x,.95,-.012],[x+.2,.74,-.012],[x+.25,.44,-.012]],.017,{c:br,n:3,smooth:false});b.box(.026,.56,.04,x+.25,.72,0,{c:br})}
 ch(b,2,.08,.1,0,1.06,0,.025,{c:wdd})}
const post=(b,x)=>{rock(b,x,.07,0,.1,stone,.8,1);b.cyl(.052,1,x,.56,0,{c:wdd,n:6});b.lathe([[.052,0],[.078,.05],[.05,.1],[0,.15]],x,1.04,0,{c:br,n:6})}
define('rail_orchard',b=>{panel(b);post(b,-1)})
define('railpost_orchard',b=>post(b,0))
define('queue_orchard',b=>{
 rock(b,0,.05,0,.15,stoneD,.55,.5);rock(b,.02,.11,0,.09,stone,.6,2)
 root(b,[[0,.08,0],[.025,.35,0],[-.02,.62,0],[0,.86,0]],.035,.027,wdd,6,10);b.ball(.05,0,.9,0,{c:br,detail:0});leaf(b,[0,.9,0],[-.14,.99,0],.045,lf2,.02,.01)
 swag(b,[0,.84,0],[1.5,.84,0],.2,.022,lf,10,4)
 for(const t of[.2,.4,.6,.8]){const y=.84-.4*2*t*(1-t);leaf(b,[1.5*t,y,0],[1.5*t+.11,y+(t%.4<.3?.08:-.09),-.04],.045,lf2,.01,.008)}
})
define('stall_orchard',b=>{
 for(const x of[-1.17,1.17]){b.ring(.29,.06,x,.35,.14,{c:wdd,ry:PI/2,m:4,n:12});for(let i=0;i<3;i++)b.box(.06,.54,.06,x,.35,.14,{c:wd,rx:i*PI/3});disc(b,.09,.14,x,.35,.14,{c:br,ry:PI/2},8)}
 for(let i=0;i<13;i++)b.box(.165,.56,.72,-1.02+i*.17,.55,.14,{c:i%2?wd:mix(wd,'#000000',.14)})
 for(const y of[.34,.76])b.box(2.23,.045,.75,0,y,.14,{c:br})
 ch(b,2.32,.07,.86,0,.865,.12,.025,{c:wdd});ch(b,2.2,.03,.76,0,.91,.12,.01,{c:pale})
 steps(b,wdd,pale,br)
 // glasshouse canopy on brass ribs
 const prof=[[-.68,2.55],[-.45,2.76],[-.12,2.89],[.1,2.91],[.34,2.88],[.56,2.76],[.76,2.55]]
 for(const x of[-1.28,-.64,0,.64,1.28]){b.bar(prof.map(([z,y])=>[x,y,z]),.024,{c:br,n:4,smooth:false})}
 for(const i of[0,3,6]){const [z,y]=prof[i];b.cyl(.026,2.6,0,y,z,{c:br,rz:PI/2,n:5})}
 for(let i=0;i<6;i++){const [z0,y0]=prof[i],[z1,y1]=prof[i+1];b.tri([-1.28,y0,z0],[1.28,y1,z1],[1.28,y0,z0],[-1.28,y0,z0],[-1.28,y1,z1],[1.28,y1,z1],{c:pane,glass:true})}
 for(const x of[-1.17,1.17])for(const [z,h] of[[-.34,2.66],[.5,2.77]])root(b,[[x,.88,z],[x+.035,1.4,z],[x-.03,2,z],[x,h,z]],.042,.03,wdd,5,9)
 // vine along the eave
 for(let i=0;i<11;i++){const x=-1.22+i*.244;leaf(b,[x,2.57,-.68],[x+(i%2?.2:-.18),2.44+(i%3)*.06,-.76],.085,i%2?lf:lf2,.05,.012)
  leaf(b,[x,2.58,-.67],[x+.12,2.74,-.66],.07,i%2?lf2:lf,.03,.012);if(i%3==1){b.cyl(.005,.2,x,2.45,-.72,{c:br,n:3,open:true});b.ball(.05,x,2.33,-.72,{c:bl,detail:0,s:[1,1.4,1]})}}
 b.bar([[-1.28,2.55,-.68],[-.4,2.6,-.71],[.4,2.54,-.71],[1.28,2.56,-.68]],.02,{c:lf,n:4,seg:12})
 pod(b,-.75,2.24,-.3,.65);pod(b,.75,2.24,-.3,.65);for(const x of[-.75,.75])b.cyl(.006,.5,x,2.62,-.3,{c:br,n:3,open:true})
})
}

/* ---------- review sheet ---------- */
// One row per land, rows 40 m apart going north. Columns (x): bin -9.6, bin1 -8.2, bench -6.2, perch -4.4, lamp -3.4,
// sconce -2.2 (on a test wall), pendant -.8, planter 1, tree 3.5, rail 5.9 (+post), queue 7.6, stall 11.
export function sheet(){
 define('fb_figure',b=>{b.lathe([[.14,0],[.11,.7],[.2,1.15],[.17,1.35],[.06,1.42]],0,0,0,{c:'#b9b4c4',n:8});b.ball(.14,0,1.56,0,{c:'#b9b4c4',detail:1})})
 define('fb_wall',b=>b.box(1,2.6,.06,0,1.3,.03,{c:'#6a5c84'}))
 define('fb_beam',b=>b.box(1.1,.05,.14,0,.025,0,{c:'#6a5c84'}),{ground:false})
 LAND_KEYS_B.forEach((k,i)=>{const z=i*40,p=(n,x,y=0,dz=0,a=0)=>place(n+'_'+k,'0',x,y,z+dz,a)
  p('bin',-9.6);p('bin1',-8.2);p('bench',-6.2);p('perch',-4.45);p('lamp',-3.55)
  place('fb_wall','0',-2.4,0,z+.3);p('sconce',-2.4,1.9,.3)
  place('fb_beam','0',-1.15,3,z);p('pendant',-1.15,3)
  p('planter',.75);p('tree',3.25);p('rail',5.55);p('railpost',6.55);p('queue',7.05);p('stall',10.4)
  place('fb_figure','0',-7.75,0,z+.45);place('fb_figure','0',8.85,0,z+.35)
 })
}
