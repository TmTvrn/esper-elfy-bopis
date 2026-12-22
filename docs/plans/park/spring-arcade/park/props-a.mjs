// Street furniture for tide, star, pipe, dig, yard, crew and under. Each land has its own silhouettes; only the
// three sorting openings (round, slot, flap) and their marker colours are the same everywhere, so people can find them.
import {define,place,mix,PI,tau,sin,cos} from './kit.mjs'
import {LANDS} from './lands.mjs'

export const LAND_KEYS_A=['tide','star','pipe','dig','yard','crew','under']
const HOLE='#140e1e', MARK=['#39d8e6','#ffd24a','#8fdc4c']

// ---------- shared small parts ----------
const disc=(b,r,d,x,y,z,o={})=>b.cyl(r,d,x,y,z,{n:8,...o,rx:PI/2})
const flat=(b,R,r,x,y,z,o={})=>b.ring(R,r,x,y,z,{n:10,m:3,...o,rx:PI/2})          // ring lying level
const rod=(b,p,q,r,c,n=5)=>b.bar([p,q],r,{c,n,smooth:false,seg:1})
const curl=(b,pts,r,c,seg,n=5)=>b.bar(pts,r,{c,n,seg})
const gem=(b,r,h,x,y,z,o={})=>b.ball(r,x,y,z,{...o,gem:true,s:[1,h/r,1]})
const crystal=(b,x,y,z,r,h,c,o={})=>b.lathe([[0,0],[r,h*.18],[r*.82,h*.72],[0,h]],x,y,z,{n:5,c,...o})
// Eight-point star, long points on the axes.
const star=(b,x,y,z,R,d,c,o={})=>b.slab(Array.from({length:16},(_,i)=>{const a=PI/2+i*PI/8,r=i%2?R*.24:i%4?R*.55:R;return[cos(a)*r,sin(a)*r]}),d,x,y,z,{c,...o})
// Folded diamond leaf from base p to tip q, seen from both sides.
function leaf(b,p,q,w,c,lift=.06){
 const dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz),sx=l>.01?-dz/l*w:w,sz=l>.01?dx/l*w:0
 const m=[p[0]+dx*.45,p[1]+(q[1]-p[1])*.45+lift,p[2]+dz*.45],L=[m[0]+sx,m[1],m[2]+sz],R=[m[0]-sx,m[1],m[2]-sz]
 b.tri(p,L,q,{c});b.tri(p,q,R,{c});b.tri(p,q,L,{c});b.tri(p,R,q,{c})
}
// Arched shell running east-west: width w, depth d, springing at y, rising `rise`, thickness t.
function vault(b,w,d,x,y,z,rise,t,c,n=8){
 const pt=(r,i)=>[cos(PI*i/n)*r,sin(PI*i/n)*(rise-(r<d/2?t:0))]
 const pts=[...Array.from({length:n+1},(_,i)=>pt(d/2,i)),...Array.from({length:n+1},(_,i)=>pt(d/2-t,n-i))]
 b.slab(pts,w,x,y,z,{c,ry:PI/2})
}
const arch=(w,h,n=6)=>[[-w/2,0],[w/2,0],...Array.from({length:n+1},(_,i)=>[w/2*cos(PI*i/n),h-w/2+w/2*sin(PI*i/n)])]
// Number pips: how crew and service things are told apart without lettering.
const pips=(b,n,x,y,z,c,r=.022)=>{for(let i=0;i<n;i++)disc(b,r,.015,x+(i-(n-1)/2)*r*2.8,y,z,{c,n:5})}

// The three openings, centred on a front face at depth z. rim is the land's metal.
function openRound(b,x,y,z,rim,r=.11){disc(b,r-.005,.03,x,y,z-.012,{c:HOLE,n:10});b.ring(r+.008,.026,x,y,z-.024,{c:rim,n:10,m:3})}
function openSlot(b,x,y,z,rim,w=.36){b.box(w,.15,.04,x,y,z-.005,{c:rim});b.box(w-.07,.065,.02,x,y,z-.025,{c:HOLE});b.box(w-.05,.02,.05,x,y+.052,z-.035,{c:rim})}
function openFlap(b,x,y,z,rim,face,s=.27){b.box(s,s,.04,x,y,z-.005,{c:rim});b.box(s-.07,s-.07,.02,x,y,z-.022,{c:HOLE});b.box(s-.085,s*.5,.018,x,y+.005,z-.055,{c:face,rx:-.3});rod(b,[x-s*.36,y+s*.31,z-.035],[x+s*.36,y+s*.31,z-.035],.014,rim)}
function sorting(b,xs,y,z,rim,face){
 openRound(b,xs[0],y,z,rim);openSlot(b,xs[1],y,z,rim);openFlap(b,xs[2],y,z,rim,face)
 xs.forEach((x,i)=>b.box(.24,.05,.025,x,y-.23,z-.008,{c:MARK[i]}))
}

// ---------- per-land families ----------
const F={}

F.tide=L=>{
 const [gold,bronze]=L.metal,[teal,deep]=L.seat,[dk,mid,lt]=L.wall,pink=L.pop,glow=L.glow,[lf,lf2,bloom]=L.leaf
 const drop=(b,x,y,z,r,o={})=>b.lathe([[0,-r*1.5],[r*.75,-r*.8],[r,0],[r*.75,r*.6],[0,r*.95]],x,y,z,{n:6,...o})
 return{
 bin(b){
  b.box(1.5,.1,.55,0,.05,0,{c:bronze})
  for(const i of [-1,0,1]){const x=i*.49,h=i?0:.07
   b.lathe([[.2,.08],[.25,.35],[.25,.82+h],[.2,1.02+h],[0,1.13+h]],x,0,0,{n:8,c:[dk,lt]})
   flat(b,.21,.024,x,1.02+h,0,{c:gold,n:8})
   gem(b,.04,.07,x,1.18+h,0,{c:pink})
   b.box(.42,.52,.05,x,.74,-.235,{c:mid})}
  sorting(b,[-.49,0,.49],.82,-.262,gold,teal)
 },
 bin1(b){
  b.lathe([[.19,0],[.23,.05],[.17,.14],[.27,.45],[.275,.7],[.23,.88]],0,0,0,{n:8,c:[dk,lt]})
  b.lathe([[.25,.86],[.2,1],[0,1.12]],0,0,0,{n:8,c:teal})
  flat(b,.25,.022,0,.88,0,{c:gold,n:8});flat(b,.2,.018,0,.14,0,{c:gold,n:8})
  drop(b,0,1.17,0,.045,{c:pink,rz:PI});openRound(b,0,.68,-.272,gold,.095)
 },
 bench(b){
  b.box(2.05,.09,.52,-.02,.385,-.03,{c:bronze})
  for(const x of [-.68,0,.68]){b.box(.66,.08,.5,x-.02,.46,-.05,{c:teal,bevel:.03})
   b.slab([[-.2,0],[.2,0],[.33,.16],[.25,.3],[0,.4],[-.25,.3],[-.33,.16]],.07,x-.02,.47,.23,{c:deep,bevel:.012,rx:-.1})
   b.slab([[0,.05],[.07,.21],[0,.31],[-.07,.21]],.02,x-.02,.47,.172,{c:pink,rx:-.1})}
  for(const x of [-.92,.9]){curl(b,[[x,.4,-.25],[x,.2,-.2],[x,.07,-.27],[x,.04,-.22]],.035,gold,8);curl(b,[[x,.4,.2],[x,.18,.22],[x,.04,.28]],.035,gold,6)}
  curl(b,[[1.01,.4,.2],[1.04,.66,.16],[1.04,.68,-.18],[1.02,.6,-.28],[1.01,.53,-.21]],.033,gold,14)
  gem(b,.045,.07,0,.93,.25,{c:gold})
 },
 perch(b){
  b.lathe([[.17,0],[.19,.05],[.08,.14],[.09,.3],[.2,.37]],0,0,0,{n:8,c:[bronze,gold]})
  b.lathe([[.19,.36],[.25,.4],[.23,.44],[0,.46]],0,0,0,{n:8,c:teal});flat(b,.245,.014,0,.4,0,{c:gold,n:8})
 },
 lamp(b){
  b.lathe([[.22,0],[.22,.06],[.14,.12],[.1,.3],[.05,.42]],0,0,0,{n:8,c:[bronze,gold]})
  curl(b,[[0,.35,0],[.05,1.3,0],[-.04,2.3,0],[-.02,3.0,0],[.13,3.27,0],[.34,3.22,0],[.4,3.08,0]],t=>.052-.028*t,gold,24,6)
  curl(b,[[-.02,2.55,0],[-.2,2.75,0],[-.22,2.95,0],[-.12,2.93,0]],.018,bronze,9)
  b.lathe([[.19,-.02],[.12,.09],[.03,.12]],.4,2.96,0,{n:8,c:bronze})
  drop(b,.4,2.92,0,.14,{c:glow,glow:true,n:8})
  for(let i=0;i<5;i++){const a=tau*i/5;leaf(b,[.4+cos(a)*.14,2.97,sin(a)*.14],[.4+cos(a)*.2,2.74,sin(a)*.2],.055,pink,0)}
  leaf(b,[.02,1.2,0],[.34,1.55,-.05],.09,lf2);leaf(b,[0,1.75,0],[-.3,2.05,.05],.08,lf)
 },
 pendant(b){
  disc(b,.01,.01,0,0,0,{c:bronze,n:3});b.lathe([[.1,-.05],[.03,0]],0,0,0,{n:8,c:gold})
  rod(b,[0,-.03,0],[0,-.55,0],.016,gold)
  b.lathe([[.36,-.72],[.26,-.6],[.08,-.54],[0,-.53]],0,0,0,{n:8,c:[gold,bronze]});flat(b,.36,.018,0,-.72,0,{c:gold,n:8})
  drop(b,0,-.9,0,.17,{c:glow,glow:true,n:8})
  for(let i=0;i<6;i++){const a=tau*i/6;leaf(b,[cos(a)*.3,-.7,sin(a)*.3],[cos(a)*.4,-1.02,sin(a)*.4],.08,i%2?pink:teal,0)
   if(i%2){rod(b,[cos(a)*.22,-.7,sin(a)*.22],[cos(a)*.22,-1.1,sin(a)*.22],.005,gold,3);gem(b,.028,.05,cos(a)*.22,-1.14,sin(a)*.22,{c:'#8fe8f0'})}}
  gem(b,.045,.1,0,-1.2,0,{c:pink})
 },
 sconce(b){
  b.slab([[-.07,-.22],[.07,-.22],[.19,0],[.16,.16],[0,.24],[-.16,.16],[-.19,0]],.04,0,0,-.02,{c:bronze,bevel:.008})
  curl(b,[[0,-.18,-.04],[0,-.2,-.18],[0,-.1,-.23]],.022,gold,8)
  b.lathe([[0,-.1],[.11,-.02],[.12,0]],0,0,-.22,{n:8,c:gold});drop(b,0,.11,-.22,.085,{c:glow,glow:true,rz:PI,n:8})
  for(const s of [-1,1])leaf(b,[0,-.08,-.05],[s*.25,.06,-.08],.045,teal,0)
 },
 planter(b){
  b.lathe([[.82,0],[.86,.08],[.79,.14],[.9,.48],[.96,.56],[.86,.55],[.8,.48]],0,0,0,{n:14,c:[dk,mid],s:[.93,1,.36]})
  flat(b,.93,.028,0,.555,0,{c:gold,n:14,s:[.95,.37,1]})
  b.lathe([[.85,.49],[0,.51]],0,0,0,{n:14,c:'#2a1c3a',s:[.93,1,.36]})
  for(const x of [-.5,0,.5]){gem(b,.05,.09,x,.3,-.34,{c:gold})}
  for(const [x,h,s] of [[-.55,1.25,1],[.12,1.45,-1],[.6,1.05,1]]){
   curl(b,[[x,.45,0],[x-.05*s,h*.75,.02],[x+.05*s,h,0],[x+.17*s,h-.02,0]],.018,bronze,10,4)
   drop(b,x+.18*s,h-.11,0,.07,{c:bloom})}
  for(let i=0;i<14;i++){const x=-.66+i*.101,f=i%2?1:-1;leaf(b,[x,.48,f*.05],[x+sin(i*2.3)*.2,.82+(i*7%5)*.08,f*.27],.08,i%3?lf2:lf)}
 },
 tree(b){
  b.lathe([[.62,0],[.66,.08],[.6,.14],[.66,.36],[.75,.4],[.75,.46],[.6,.47],[.57,.42],[0,.44]],0,0,0,{n:14,c:[dk,lt]})
  flat(b,.75,.022,0,.43,0,{c:gold,n:14})
  for(let i=0;i<7;i++){const a=tau*i/7;gem(b,.05,.09,cos(a)*.66,.25,sin(a)*.66,{c:i%2?gold:pink})}
  for(const s of [0,PI])curl(b,[0,1,2,3,4,5].map(i=>{const a=s+i*1.1,r=.13-.012*i;return[cos(a)*r,.35+i*.46,sin(a)*r]}),t=>.085-.035*t,bronze,15,5)
  for(const [x,y,z,r] of [[0,3.25,0,.5],[-.66,2.75,.1,.36],[.68,2.9,-.05,.38],[.1,2.8,-.55,.3],[-.1,2.95,.55,.3]]){
   curl(b,[[0,2.4,0],[x*.5,y-.05,z*.5],[x,y,z]],.035,bronze,4,4)
   b.lathe([[0,-r*.3],[r*.55,-r*.12],[r*.42,r*.1],[0,r*.2]],x,y,z,{n:6,c:[deep,teal]})
   for(let i=0;i<7;i++){const a=tau*i/7+r*9;leaf(b,[x+cos(a)*r*.3,y-r*.1,z+sin(a)*r*.3],[x+cos(a)*r*1.15,y+r*.55,z+sin(a)*r*1.15],r*.34,i%2?lf2:teal,-r*.2)}
   for(let i=0;i<4;i++){const a=tau*i/4+r*5;leaf(b,[x+cos(a)*r*.15,y,z+sin(a)*r*.15],[x+cos(a)*r*.5,y+r*.85,z+sin(a)*r*.5],r*.24,bloom,0)}
   gem(b,r*.14,r*.3,x,y+r*.55,z,{c:glow,glow:true})}
  for(const [x,y,z] of [[-.6,2.3,.1],[.7,2.45,-.05],[.1,2.4,-.55],[-.3,2.75,-.3]]){rod(b,[x,y+.25,z],[x,y,z],.006,gold,3);gem(b,.065,.11,x,y-.02,z,{c:pink})}
 },
 rail(b){
  b.box(2,.86,.04,0,.52,.02,{c:dk})
  b.box(2,.08,.1,0,.08,0,{c:bronze});b.box(2,.045,.07,0,.93,0,{c:bronze})
  for(let i=0;i<4;i++){const x=-.75+i*.5
   curl(b,[[x-.24,.12,-.015],[x-.19,.62,-.015],[x,.88,-.015],[x+.19,.62,-.015],[x+.24,.12,-.015]],.02,gold,6,3)
   gem(b,.045,.08,x,.5,-.01,{c:pink})}
  rod(b,[-1,1.07,0],[1,1.07,0],.042,gold,6);for(const x of [-.5,0,.5])rod(b,[x,.93,0],[x,1.06,0],.018,gold,4)
  this.railpost(b,-1)
 },
 railpost(b,x=0){
  b.lathe([[.09,0],[.09,.1],[.055,.16],[.055,.98],[.08,1.02],[.08,1.08],[0,1.1]],x,0,0,{n:6,c:[bronze,gold]})
  gem(b,.055,.09,x,1.18,0,{c:pink})
 },
 queue(b){
  b.lathe([[.17,0],[.16,.04],[.05,.1],[.032,.2],[.032,.82],[.06,.86],[0,.89]],0,0,0,{n:8,c:[bronze,gold]})
  gem(b,.045,.07,0,.93,0,{c:pink})
  curl(b,[[0,.83,0],[.75,.66,0],[1.5,.83,0]],.026,teal,8,4);disc(b,.035,.04,1.48,.82,0,{c:gold,n:6})
 },
 stall(b){
  cartBase(b,[dk,mid],gold,teal,bronze,'petal')
  for(let i=0;i<4;i++){const x=-.78+i*.52;curl(b,[[x-.22,.36,-.6],[x,.66,-.6],[x+.22,.36,-.6]],.018,gold,6,3);gem(b,.04,.07,x,.45,-.59,{c:pink})}
  for(const x of [-1.1,1.1])for(const z of [-.52,.55])curl(b,[[x,.8,z],[x*1.04,1.7,z],[x*.96,2.4,z],[x*.82,2.66,z]],.035,gold,10,5)
  b.lathe([[1.28,2.66],[1.02,2.76],[.55,2.85],[0,2.89]],0,0,0,{n:12,c:teal,s:[1,1,.58]});b.lathe([[0,2.66],[1.28,2.66]],0,0,0,{n:12,c:deep,s:[1,1,.58]})
  for(let i=0;i<12;i++){const a=tau*i/12,c=tau*(i+1)/12,m=(a+c)/2,p=a=>[sin(a)*1.28,2.665,cos(a)*.742],q=[sin(m)*1.31,2.5,cos(m)*.76],col=i%2?pink:gold
   b.tri(p(a),p(c),q,{c:col});b.tri(p(c),p(a),q,{c:col})}
  drop(b,0,3.0,0,.08,{c:pink,rz:PI})
  for(const x of [-.6,.6]){rod(b,[x,2.66,-.55],[x,2.42,-.55],.008,bronze,3);drop(b,x,2.34,-.55,.07,{c:glow,glow:true})}
 }}
}

// The vendor cart shared chassis: counter at 0.9, two empty display steps behind it. Everything above is per land.
function cartBase(b,body,trim,top,dark,wheel){
 b.box(2.3,.52,1.15,0,.56,0,{c:body,bevel:.05})
 b.box(2.42,.07,1.28,0,.32,0,{c:trim,bevel:.02})
 b.box(2.6,.08,.62,0,.86,-.4,{c:trim,bevel:.025});b.box(2.45,.015,.48,0,.905,-.42,{c:top})
 b.box(2.2,.22,.4,0,.97,.1,{c:body});b.box(2.24,.035,.44,0,1.095,.1,{c:trim})
 b.box(2.2,.44,.32,0,1.04,.45,{c:body});b.box(2.24,.035,.36,0,1.277,.45,{c:trim})
 for(const x of [-.88,.88])for(const z of [-.66,.66]){
  if(wheel==='block'){b.box(.22,.3,.14,x,.15,z*.86,{c:dark,bevel:.04});continue}
  disc(b,.23,.1,x,.23,z,{c:dark,n:10});disc(b,.08,.13,x,.23,z,{c:trim,n:6})
  if(wheel==='petal')b.ring(.17,.018,x,.23,z+(z<0?-.055:.055),{c:trim,n:10,m:3})
 }
 for(const x of [-.88,.88])rod(b,[x,.23,-.62],[x,.23,.62],.03,dark,5)
}

F.star=L=>{
 const [gold,bronze]=L.metal,[teal,deep]=L.seat,[dk,mid,lt]=L.wall,glow=L.glow,pop=L.pop,[lf,lf2,bloom]=L.leaf,cream='#f6e6c0'
 const wing=(b,x,y,z,s,c)=>{for(const d of [-1,1])for(let i=0;i<3;i++){const l=s*(1-i*.22);b.slab([[0,0],[d*l,.02*s],[d*(l-.08*s),-.07*s],[0,-.07*s]],.03,x,y-i*.075*s,z,{c})}}
 return{
 bin(b){
  b.box(1.5,.09,.55,0,.045,0,{c:gold,bevel:.02});b.box(1.42,.9,.48,0,.54,0,{c:[dk,mid],bevel:.04})
  b.box(1.5,.07,.55,0,1.02,0,{c:gold,bevel:.02});b.box(1.0,.08,.4,0,1.09,0,{c:teal,bevel:.02});b.box(.56,.07,.3,0,1.16,0,{c:gold,bevel:.02})
  for(const x of [-.72,-.245,.245,.72]){b.box(.05,.9,.05,x,.54,-.245,{c:gold})}
  sorting(b,[-.48,0,.48],.74,-.245,gold,lt)
  for(const x of [-.48,0,.48])for(const d of [-.05,.05])b.box(.022,.2,.015,x+d,.26,-.245,{c:gold,rz:-d*3})
  star(b,0,1.19,-.17,.13,.03,cream)
 },
 bin1(b){
  b.lathe([[.27,0],[.28,.07],[.23,.1],[.25,.86],[.28,.9],[.28,.96],[.2,.98],[.18,1.05],[.08,1.08],[0,1.1]],0,0,0,{n:8,c:[dk,mid]})
  for(const [r,y] of [[.27,.08],[.275,.93]])flat(b,r,.022,0,y,0,{c:gold,n:8})
  openFlap(b,0,.7,-.235,gold,lt,.25);star(b,0,.36,-.235,.13,.025,gold);star(b,0,1.17,0,.08,.04,gold)
 },
 bench(b){
  for(const x of [-.69,0,.69]){const w=.66
   b.box(w,.09,.52,x-.02,.455,-.05,{c:teal,bevel:.025})
   const fan=(r,c,z,d)=>b.slab(Array.from({length:7},(_,i)=>[cos(PI*i/6)*r,sin(PI*i/6)*r*1.12]),d,x-.02,.49,z,{c})
   fan(.34,gold,.25,.06);fan(.29,deep,.215,.03)
   for(const a of [.6,PI/2,2.54])rod(b,[x-.02,.5,.19],[x-.02+cos(a)*.27,.5+sin(a)*.3,.19],.011,gold,3)
   }
  b.box(2.06,.1,.54,-.02,.36,-.03,{c:gold,bevel:.02})
  for(const x of [-.96,0,.92]){b.box(.14,.2,.42,x,.21,0,{c:deep});b.box(.2,.11,.52,x,.055,0,{c:bronze,bevel:.02})}
  b.box(.09,.34,.1,1.05,.52,-.24,{c:teal});b.box(.12,.06,.5,1.05,.71,-.03,{c:gold,bevel:.02});star(b,1.05,.53,-.3,.08,.025,gold)
 },
 perch(b){
  b.lathe([[.22,0],[.22,.07],[.13,.13],[.13,.33],[.22,.4]],0,0,0,{n:8,c:[deep,teal]})
  flat(b,.215,.02,0,.38,0,{c:gold,n:8})
  b.lathe([[.22,.39],[.22,.43],[.19,.455],[0,.46]],0,0,0,{n:8,c:cream});star(b,0,.462,0,.16,.008,gold,{rx:-PI/2})
 },
 lamp(b){
  b.lathe([[.22,0],[.22,.14],[.17,.16],[.17,.28],[.11,.3],[.1,.55]],0,0,0,{n:8,c:[dk,mid]});flat(b,.215,.022,0,.15,0,{c:gold,n:8})
  b.lathe([[.075,.5],[.055,2.6],[.09,2.64],[.09,2.7],[0,2.72]],0,0,0,{n:8,c:[teal,mid]})
  for(const y of [.55,1.6,2.55])flat(b,.082,.022,0,y,0,{c:gold,n:8})
  wing(b,0,2.7,0,.4,gold)
  rod(b,[0,2.7,0],[0,2.86,0],.03,gold)
  star(b,0,3.04,0,.27,.09,glow,{glow:true});star(b,0,3.04,0,.27,.09,glow,{glow:true,ry:PI/2})
  b.ring(.17,.014,0,3.04,0,{c:gold,n:12,m:3});gem(b,.035,.07,0,3.34,0,{c:gold})
 },
 pendant(b){
  b.lathe([[.14,-.04],[.05,0]],0,0,0,{n:8,c:gold});rod(b,[0,-.02,0],[0,-.6,0],.02,gold);for(const y of [-.25,-.45])gem(b,.04,.05,0,y,0,{c:bronze})
  star(b,0,-.9,0,.4,.07,gold);star(b,0,-.9,0,.4,.07,gold,{ry:PI/2})
  b.ball(.15,0,-.9,0,{c:glow,glow:true,detail:0})
  b.lathe([[.31,-.8],[.24,-.7],[.09,-.6]],0,0,0,{n:12,c:[teal,gold]})                       // hood: the bulb is hidden from the walk
  flat(b,.33,.022,0,-.9,0,{c:teal,n:16});flat(b,.2,.015,0,-.66,0,{c:gold})
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2;rod(b,[0,-.58,0],[cos(a)*.33,-.9,sin(a)*.33],.006,gold,3);gem(b,.03,.06,cos(a)*.33,-1,sin(a)*.33,{c:cream})}
 },
 sconce(b){
  b.box(.14,.42,.035,0,-.04,-.018,{c:teal,bevel:.012});star(b,0,-.14,-.05,.09,.02,gold)
  b.lathe([[0,-.04],[.08,0],[.14,.08],[.16,.14]],0,0,-.17,{n:8,c:[bronze,gold],arc:tau})
  rod(b,[0,0,-.02],[0,-.01,-.17],.025,gold)
  b.lathe([[.14,.13],[.1,.2],[0,.23]],0,0,-.17,{n:8,c:glow,glow:true})
  for(const d of [-.9,-.45,0,.45,.9])b.slab([[-.012,0],[.012,0],[.03,.2],[0,.25],[-.03,.2]],.012,d*.08,.06,-.03,{c:gold,rz:-d})
 },
 planter(b){
  b.box(1.8,.09,.7,0,.045,0,{c:gold,bevel:.02});b.box(1.68,.38,.6,0,.27,0,{c:[dk,mid],bevel:.03});b.box(1.8,.08,.7,0,.5,0,{c:gold,bevel:.025})
  b.box(1.66,.04,.56,0,.535,0,{c:'#24162f'})
  for(const x of [-.82,0,.82])b.box(.1,.46,.66,x,.28,0,{c:teal,bevel:.02})
  for(const x of [-.41,.41]){star(b,x,.28,-.315,.16,.025,gold);for(const s of [-1,1])for(const d of [0,1])b.box(.13,.02,.015,x+s*.25,.31-d*.07,-.305,{c:gold,rz:s*.5})}
  for(const [x,h,n] of [[-.5,1.2,7],[.05,1.45,9],[.58,1.05,7]]){
   for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2.5;leaf(b,[x,.52,0],[x+sin(a)*(h-.5)*.65,.52+cos(a)*(h-.55),(i%2-.5)*.22],.055,i%2?lf2:lf,0)}
   rod(b,[x,.52,0],[x,h-.1,0],.012,bronze,3);star(b,x,h,-.01,.13,.04,bloom)}
 },
 tree(b){
  b.lathe([[.66,0],[.66,.1],[.6,.12],[.6,.34],[.75,.38],[.75,.46],[.56,.46],[.54,.4],[0,.42]],0,0,0,{n:8,c:[dk,mid]})
  for(const [r,y] of [[.66,.1],[.75,.42]])flat(b,r,.022,0,y,0,{c:gold,n:8})
  b.around(4,()=>star(b,0,.23,-.575,.1,.02,gold),PI/8)
  b.lathe([[.2,.4],[.2,.62],[.11,.7],[.085,2.3],[.15,2.4],[.11,2.9],[.19,3.0],[0,3.04]],0,0,0,{n:8,c:[deep,mid]})
  for(const [r,y] of [[.2,.62],[.11,1.5],[.18,2.98]])flat(b,r,.025,0,y,0,{c:gold,n:8})
  wing(b,0,2.35,-.1,.9,gold);wing(b,0,2.88,-.14,.6,teal)
  disc(b,.2,.1,0,2.66,-.1,{c:gold,n:12});disc(b,.13,.12,0,2.66,-.1,{c:cream,n:12})
  star(b,0,3.42,0,.42,.09,gold);star(b,0,3.42,0,.3,.13,cream,{rz:PI/8});flat(b,.46,.016,0,3.1,0,{c:gold,n:16})
  for(let i=0;i<4;i++){const a=i*PI/2;rod(b,[cos(a)*.46,3.1,sin(a)*.46],[cos(a)*.46,2.93,sin(a)*.46],.005,gold,3);star(b,cos(a)*.46,2.85,sin(a)*.46,.09,.025,bloom)}
  for(let i=0;i<7;i++){const a=i*tau/7;leaf(b,[cos(a)*.14,.5,sin(a)*.14],[cos(a)*.52,.78,sin(a)*.52],.09,i%2?lf:lf2)}
 },
 rail(b){
  b.box(2,.82,.05,0,.52,.01,{c:dk});b.box(2,.09,.11,0,.09,0,{c:gold})
  b.box(2,.07,.09,0,.96,0,{c:bronze});b.box(2,.05,.12,0,1.075,0,{c:gold})
  for(const x of [-.5,.5]){disc(b,.13,.04,x,.15,-.02,{c:gold,n:6})
   for(let i=0;i<3;i++){const a=(i-1)*.8;b.box(.045,.6,.03,x+sin(a)*.35,.18+cos(a)*.34,-.025,{c:gold,rz:-a})}
   }
  star(b,0,.78,-.035,.13,.02,cream)
  this.railpost(b,-1)
 },
 railpost(b,x=0){
  b.box(.15,.1,.15,x,.05,0,{c:gold});b.box(.11,1.0,.11,x,.58,0,{c:teal});b.box(.16,.06,.16,x,1.09,0,{c:gold})
  star(b,x,1.22,0,.11,.04,gold)
 },
 queue(b){
  b.lathe([[.18,0],[.17,.06],[.04,.12],[.03,.84],[.055,.88],[0,.91]],0,0,0,{n:8,c:[bronze,gold]})
  star(b,0,.97,0,.09,.035,gold)
  curl(b,[[0,.85,0],[.75,.68,0],[1.5,.85,0]],.026,'#8a2450',7,4)
 },
 stall(b){
  cartBase(b,[dk,mid],gold,cream,bronze,'petal')
  star(b,0,.56,-.595,.22,.03,gold);for(const s of [-1,1])for(let i=0;i<4;i++)b.box(.03,.22,.02,s*(.55+i*.13),.56,-.585,{c:gold,rz:-.55})
  for(const x of [-1.14,1.14])for(const z of [-.55,.55]){b.lathe([[.06,.85],[.04,.95],[.035,2.56],[.065,2.6]],x,0,z,{n:6,c:teal});flat(b,.05,.015,x,1.7,z,{c:gold,n:6})}
  b.box(2.6,.1,1.4,0,2.63,0,{c:gold,bevel:.03});b.box(2.3,.12,1.15,0,2.73,0,{c:teal,bevel:.03});b.box(1.6,.08,.85,0,2.83,0,{c:gold,bevel:.025})
  b.box(2.5,.16,.04,0,2.52,-.68,{c:deep});for(let i=0;i<9;i++){const x=-1.12+i*.28;b.tri([x-.11,2.45,-.705],[x+.11,2.45,-.705],[x,2.33,-.705],{c:gold});b.tri([x+.11,2.45,-.7],[x-.11,2.45,-.7],[x,2.33,-.7],{c:gold})}
  disc(b,.2,.06,0,2.93,-.6,{c:gold,n:12});star(b,0,2.93,-.65,.17,.03,cream);wing(b,0,2.98,-.6,.75,gold)
  for(const x of [-.8,.8])b.ball(.08,x,2.5,-.55,{c:glow,glow:true,detail:0})
 }}
}

F.pipe=L=>{
 const [cop,dk2]=L.metal,[wood,wood2]=L.seat.map(c=>mix(c,'#f0c79a',.38)),[dk,brown,rust]=L.wall,glow=L.glow,goo=L.pop,[lf,lf2,bloom]=L.leaf,steel='#6a6c7c',red='#d9542f'
 const flange=(b,x,y,z,r,o={})=>{b.cyl(r,.06,x,y,z,{c:dk2,n:8,...o})}
 const wheel=(b,x,y,z,R,c=red,o={})=>{b.ring(R,R*.14,x,y,z,{c,n:8,m:3,...o});const lv=o.rx?[[R,0,0],[0,0,R]]:[[R,0,0],[0,R,0]];for(const [a,h,d] of lv)rod(b,[x-a,y-h,z-d],[x+a,y+h,z+d],R*.09,c,3);b.ball(R*.2,x,y,z,{c:cop,detail:0})}
 const cage=(b,x,y,z,r,h)=>{b.lathe([[r*.55,-h/2],[r*.75,0],[r*.55,h/2]],x,y,z,{n:6,c:glow,glow:true});b.cyl(r,.035,x,y+h/2+.01,z,{c:dk2,n:6});b.cyl(r*.7,.03,x,y-h/2-.01,z,{c:dk2,n:6})
  for(let i=0;i<3;i++){const a=PI/2+i*tau/3;curl(b,[[x+cos(a)*r*.6,y+h/2,z+sin(a)*r*.6],[x+cos(a)*r*.92,y,z+sin(a)*r*.92],[x+cos(a)*r*.55,y-h/2,z+sin(a)*r*.55]],.008,cop,2,3)}}
 const drip=(b,x,y,z,l,c=goo)=>{rod(b,[x,y,z],[x,y-l,z],.015,c,3);gem(b,.033,.05,x,y-l,z,{c})}
 return{
 bin(b){
  for(const x of [-.6,.6])b.box(.14,.12,.55,x,.06,0,{c:dk2})
  b.box(1.4,.07,.4,0,.15,0,{c:steel})
  for(const i of [-1,0,1]){const x=i*.49
   b.lathe([[.23,.17],[.24,.98],[.17,1.1],[0,1.14]],x,0,0,{n:8,c:[brown,[cop,rust,brown][i+1]]})
   flat(b,.243,.022,x,.99,0,{c:dk2,n:8})
   b.box(.4,.55,.06,x,.71,-.22,{c:steel})
   for(const sx of [-.17,.17])disc(b,.018,.02,x+sx,.95,-.255,{c:cop,n:4})}
  sorting(b,[-.49,0,.49],.78,-.25,cop,rust)
  curl(b,[[-.49,1.1,0],[-.49,1.2,0],[-.4,1.23,0],[.4,1.23,0],[.49,1.2,0],[.49,1.1,0]],.04,cop,7,5);rod(b,[0,1.1,0],[0,1.21,0],.04,cop,6)
  wheel(b,0,1.23,-.07,.09)
  drip(b,-.3,1.22,-.02,.12)
 },
 bin1(b){
  b.lathe([[.23,0],[.28,.45],[.24,.9],[0,.9]],0,0,0,{n:10,c:[brown,rust]})
  for(const [r,y] of [[.285,.45],[.255,.83]])flat(b,r,.022,0,y,0,{c:dk2})
  curl(b,[[0,.88,.02],[0,1.04,.02],[0,1.1,-.06],[0,1.08,-.17]],.1,cop,5,6);b.ring(.1,.025,0,1.078,-.175,{c:dk2,n:8,m:3,rx:-.18});disc(b,.078,.01,0,1.078,-.18,{c:HOLE})
  openFlap(b,0,.62,-.27,steel,cop,.23);drip(b,.16,.86,-.2,.18)
 },
 bench(b){
  for(const x of [-1,1]){curl(b,[[x,.02,-.24],[x,.3,-.25],[x,.38,-.17],[x,.38,.18],[x,.46,.26],[x,.82,.3]],.055,cop,8,6);rod(b,[x,.02,.24],[x,.38,.18],.055,cop,6)
   for(const z of [-.24,.24])flange(b,x,.025,z,.085,{n:6});gem(b,.08,.08,x,.88,.3,{c:dk2})}
  rod(b,[-1,.88,.3],[1,.88,.3],.055,cop,6);rod(b,[-1,.18,.2],[1,.18,.2],.032,dk2,4)
  for(const x of [-.34,.34])b.cyl(.075,.07,x,.88,.3,{c:dk2,rz:PI/2,n:6})
  for(const z of [-.2,-.03,.14])b.box(2.12,.055,.155,0,.435,z,{c:z===-.03?wood2:wood,bevel:.012})
  b.box(1.94,.2,.045,0,.68,.27,{c:wood,bevel:.012,rx:-.1})
  for(const x of [-.85,.85])disc(b,.022,.02,x,.68,.238,{c:steel,n:4})
  curl(b,[[1.06,.4,-.2],[1.08,.62,-.24],[1.08,.69,-.17],[1.08,.69,.2],[1.03,.66,.28]],.038,cop,8,5);wheel(b,1.08,.55,-.29,.085)
 },
 perch(b){
  flange(b,0,.035,0,.19);b.cyl(.075,.34,0,.22,0,{c:cop,n:8})
  b.lathe([[.08,.36],[.2,.4],[.17,.455],[0,.46]],0,0,0,{n:8,c:wood})
  wheel(b,0,.385,0,.235,red,{rx:PI/2})
 },
 lamp(b){
  flange(b,0,.04,0,.22);flange(b,0,.11,0,.16)
  curl(b,[[0,.05,0],[0,1.2,0],[0,2.6,0],[0,3.1,0],[.12,3.28,0],[.34,3.3,0],[.42,3.18,0]],.065,cop,13,5)
  for(const y of [.62,1.9,2.75])flange(b,0,y,0,.1)
  wheel(b,0,1.25,-.12,.11);rod(b,[0,1.25,0],[0,1.25,-.12],.02,dk2,4)
  rod(b,[0,2.45,0],[.33,3.24,0],.018,dk2,4)
  b.lathe([[.2,-.03],[.13,.07],[.04,.11]],.42,3.11,0,{n:8,c:dk2});cage(b,.42,2.96,0,.13,.22);drip(b,.42,2.83,0,.1)
 },
 pendant(b){
  flange(b,0,-.03,0,.13);rod(b,[0,-.03,0],[0,-.45,0],.05,cop,7);flange(b,0,-.45,0,.085)
  curl(b,[[-.3,-.72,0],[-.26,-.55,0],[0,-.5,0],[.26,-.55,0],[.3,-.72,0]],.038,cop,7,5)
  for(const x of [-.3,.3]){b.lathe([[.13,-.02],[.08,.06],[.03,.08]],x,-.76,0,{n:8,c:dk2});cage(b,x,-.91,0,.11,.2)}
  rod(b,[0,-.5,0],[0,-.74,0],.02,dk2,4);gem(b,.07,.07,0,-.74,0,{c:red});drip(b,0,-.82,0,.2)
 },
 sconce(b){
  disc(b,.13,.035,0,-.08,-.018,{c:dk2,n:8});for(const x of [-.085,.085])disc(b,.018,.02,x,-.08,-.04,{c:cop,n:4})
  curl(b,[[0,-.08,-.02],[0,-.08,-.14],[0,-.04,-.2],[0,.03,-.21]],.035,cop,5,5)
  cage(b,0,.15,-.21,.11,.2);gem(b,.03,.04,0,.3,-.21,{c:dk2})
 },
 planter(b){
  for(const x of [-.6,.6]){b.box(.2,.2,.62,x,.1,0,{c:dk2,bevel:.04})}
  const half=Array.from({length:9},(_,i)=>[cos(PI+PI*i/8)*.33,sin(PI+PI*i/8)*.38])
  b.slab(half,1.64,0,.53,0,{c:rust,ry:PI/2})
  for(const x of [-.84,-.28,.28,.84])b.slab(half.map(([x,y])=>[x*1.07,y*1.07]),.07,x,.54,0,{c:x*x>.5?cop:dk2,ry:PI/2})
  for(const z of [-.335,.335])rod(b,[-.88,.54,z],[.88,.54,z],.03,cop,6)
  b.box(1.64,.03,.6,0,.525,0,{c:'#1d1420'})
  for(const [x,z,h,r,c] of [[-.55,0,1.15,.24,bloom],[.08,.04,1.42,.29,lf2],[.6,-.03,.98,.2,bloom],[-.2,-.13,.8,.12,lf2],[.35,.12,.75,.11,bloom]]){
   curl(b,[[x,.5,z],[x+.05,h*.75,z],[x,h-.04,z]],.035,lf,5,5)
   b.lathe([[0,-.02],[r*.8,-.04],[r,.0],[r*.72,r*.45],[0,r*.6]],x,h-.04,z,{n:8,c:c})
   for(const a of [-1,.9,2.6]){rod(b,[x+sin(a)*r*.85,h-.06,z-cos(a)*r*.85],[x+sin(a)*r*.85,h-.14-r*.2,z-cos(a)*r*.85],.012,goo,3)}}
  drip(b,.28,.55,-.35,.2);drip(b,-.34,.55,-.35,.1)
 },
 tree(b){
  b.lathe([[.68,0],[.68,.36],[.75,.39],[.75,.46],[.58,.46],[.56,.4],[0,.42]],0,0,0,{n:12,c:[brown,rust]})
  for(const y of [.07,.3])flat(b,.69,.03,0,y,0,{c:dk2});flat(b,.75,.025,0,.43,0,{c:cop});b.lathe([[.55,.425],[0,.45]],0,0,0,{n:8,c:mix(goo,dk,.55)})
  b.around(6,()=>disc(b,.024,.025,0,.18,-.67,{c:cop,n:5}),PI/12)
  b.cyl(.13,2.1,0,1.45,0,{c:cop,n:9});for(const y of [.5,1.4,2.45])flange(b,0,y,0,.19)
  wheel(b,0,1.4,-.2,.17)
  for(const [dx,dz,y,r,c] of [[0,0,3.55,.5,bloom],[-.72,.05,2.95,.38,lf2],[.74,-.05,3.15,.4,lf2],[.05,-.5,2.8,.26,bloom],[-.05,.55,2.9,.28,bloom]]){
   curl(b,dx||dz?[[0,2.2,0],[dx*.4,2.42,dz*.4],[dx*.9,2.55,dz*.9],[dx,y-.05,dz]]:[[0,2.4,0],[0,y,0]],.07,cop,5,5)
   b.lathe([[0,-.06],[r*.82,-.09],[r,-.02],[r*.7,r*.42],[0,r*.55]],dx,y,dz,{n:8,c:c});flat(b,r*.93,.02,dx,y-.03,dz,{c:goo,n:8})
   for(const a of [-.8,.9])drip(b,dx+sin(a)*r*.9,y-.05,dz-cos(a)*r*.9,.12+r*.25*(1+sin(a*3)))}
  for(let i=0;i<8;i++){const a=i*tau/8;leaf(b,[cos(a)*.2,.45,sin(a)*.2],[cos(a)*.55,.62,sin(a)*.55],.1,lf)}
 },
 rail(b){
  for(let i=0;i<11;i++)b.cyl(.036,.9,-.83+i*.168,.55,0,{c:i%4===2?cop:steel,n:5,open:true})
  b.box(2,.16,.07,0,.1,0,{c:dk2});for(let i=0;i<5;i++)b.box(.11,.15,.015,-.76+i*.38,.1,-.038,{c:'#f0a12b',rz:-.6})
  rod(b,[-1,1.05,0],[1,1.05,0],.058,cop,6);for(const x of [-.34,.34])b.cyl(.078,.07,x,1.05,0,{c:dk2,rz:PI/2,n:6})
  this.railpost(b,-1)
 },
 railpost(b,x=0){flange(b,x,.03,0,.1);b.cyl(.065,1.04,x,.55,0,{c:cop,n:8});flange(b,x,.92,0,.085);b.ball(.095,x,1.08,0,{c:dk2,detail:0})},
 queue(b){
  b.lathe([[.19,0],[.19,.05],[.07,.08],[0,.08]],0,0,0,{n:8,c:dk2});b.cyl(.04,.82,0,.48,0,{c:cop,n:7});b.ball(.07,0,.9,0,{c:red,detail:0})
  curl(b,[[0,.83,0],[.1,.86,0],[1.4,.86,0],[1.5,.78,0],[1.5,.72,0]],.028,steel,8,5);flange(b,.4,.86,0,.042,{rz:PI/2})
 },
 stall(b){
  cartBase(b,[brown,rust],cop,steel,dk2,'pipe')
  for(const x of [-.55,.55]){disc(b,.17,.04,x,.57,-.59,{c:dk2,n:12});wheel(b,x,.57,-.63,.13)}
  for(const x of [-1.18,1.18]){for(const z of [-.55,.55])b.cyl(.045,1.72,x,1.72,z,{c:cop,n:7})
   curl(b,[[x,2.56,-.55],[x,2.72,-.3],[x,2.78,0],[x,2.72,.3],[x,2.56,.55]],.045,cop,6,5)
   flange(b,x,1.7,-.55,.07)}
  vault(b,2.6,1.44,0,2.6,0,.3,.05,rust,7)
  for(const x of [-.78,0,.78])vault(b,.12,1.5,x,2.6,0,.32,.05,dk2,6)
  for(const z of [-.71,.71])rod(b,[-1.3,2.6,z],[1.3,2.6,z],.045,cop,6)
  for(const [x,l] of [[-.95,.14],[-.4,.08],[.5,.18],[1.05,.1]])drip(b,x,2.58,-.73,l)
  for(const x of [-.55,.55]){rod(b,[x,2.6,-.6],[x,2.5,-.6],.012,dk2,3);cage(b,x,2.39,-.6,.09,.17)}
 }}
}

F.dig=L=>{
 const [bz,bzd]=L.metal,[wood,wood2]=L.seat,[dk,pur,lilac]=L.wall,glow=L.glow,teal=L.pop,[lf,bloom,peach]=L.leaf,iron='#4a3a48',agate=['#6b43a5','#c98bff','#f0d4c8','#ff9e6b','#8a4fb8']
 const rock=(b,x,y,z,r,s,c,ry=0)=>b.ball(r,x,y,z,{c,detail:0,s,ry})
 // Lantern hanging from the point (x,y,z).
 const lantern=(b,x,y,z,s=1)=>{rod(b,[x,y,z],[x,y-.07*s,z],.015*s,bz,3);b.lathe([[.14*s,-.14*s],[.04*s,-.07*s],[0,-.06*s]],x,y,z,{n:6,c:bz})
  b.lathe([[.075*s,-.34*s],[.11*s,-.23*s],[.085*s,-.13*s]],x,y,z,{n:6,c:glow,glow:true});b.lathe([[0,-.41*s],[.09*s,-.37*s],[.09*s,-.34*s],[0,-.34*s]],x,y,z,{n:6,c:bzd})
  for(let i=0;i<3;i++){const a=PI/6+i*tau/3+PI/3;rod(b,[x+cos(a)*.09*s,y-.34*s,z+sin(a)*.09*s],[x+cos(a)*.1*s,y-.13*s,z+sin(a)*.1*s],.009*s,bz,3)}}
 const cluster=(b,x,y,z,s,c,c2=lilac)=>{crystal(b,x,y,z,.09*s,.4*s,c);crystal(b,x-.1*s,y,z+.02,.065*s,.27*s,c2,{rz:.45});crystal(b,x+.1*s,y,z-.02,.06*s,.24*s,c2,{rz:-.5})}
 return{
 bin(b){
  for(const z of [-.2,.2])b.box(1.5,.1,.12,0,.05,z,{c:wood2})
  for(const i of [-1,0,1]){const x=i*.49
   b.slab([[-.18,0],[.18,0],[.23,.9],[-.23,.9]],.45,x,.1,0,{c:[wood2,wood]})
   for(const [y,w] of [[.2,.405],[.95,.495]]){b.box(w,.06,.49,x,y,0,{c:iron});for(const s of [-1,1])disc(b,.018,.02,x+s*(w/2-.035),y,-.252,{c:bz,n:4})}
   rock(b,x,1.01,0,.16,[1.2,.55,1.1],['#56406a','#6b4a70','#4c3858'][i+1],i)}
  sorting(b,[-.49,0,.49],.73,-.232,bz,wood)
  cluster(b,-.24,1,.05,.6,teal,'#a8fff0')
 },
 bin1(b){
  for(const x of [-.17,.17])b.box(.09,.1,.55,x,.05,0,{c:wood2,bevel:.02})
  b.lathe([[.21,.09],[.28,.9]],0,0,0,{n:8,c:[wood2,wood]})
  for(const [r,y] of [[.228,.2],[.274,.84]])flat(b,r,.028,0,y,0,{c:iron,n:8})
  b.lathe([[.3,.9],[.29,.97],[.2,1.02],[0,1.02]],0,0,0,{n:8,c:iron})
  b.cyl(.14,.012,0,1.028,-.02,{c:bz,n:8});b.cyl(.11,.014,0,1.035,-.02,{c:HOLE,n:8})
  openFlap(b,0,.56,-.25,bz,wood,.23);crystal(b,.18,.98,.12,.05,.2,teal,{rz:-.3})
 },
 bench(b){
  for(const x of [-.78,.78]){b.slab([[-.3,0],[.3,0],[.22,.34],[-.22,.34]],.3,x,0,0,{c:'#6a4a78',ry:PI/2,bevel:.015});b.box(.34,.05,.56,x,.37,-.01,{c:wood2,bevel:.012})}
  b.box(2.16,.1,.29,0,.44,-.16,{c:wood,bevel:.02});b.box(2.1,.1,.27,.01,.437,.13,{c:wood2,bevel:.02})
  for(const x of [-.93,.93]){rod(b,[x,.3,.24],[x,.86,.3],.05,wood2,4);for(const z of [-.16,.13])disc(b,.028,.02,x,.44,z-(z<0?.15:-.14),{c:bz,n:6})}
  b.slab([[-1.06,0],[1.06,0],[1.08,.19],[.45,.23],[-.3,.19],[-1.07,.22]],.07,0,.62,.24,{c:wood,bevel:.015,rx:-.09})
  for(const x of [-.93,.93]){b.box(.07,.25,.02,x,.73,.19,{c:iron,rx:-.09});for(const y of [.67,.79])disc(b,.018,.02,x,y,.175-(y<.7?.005:-.005),{c:bz,n:5})}
  rod(b,[1.02,.35,-.23],[1.02,.66,-.23],.055,wood2,4);b.box(.14,.08,.56,1.02,.69,-.01,{c:wood,bevel:.025});b.tri([1.02,.66,-.22],[1.02,.44,.0],[1.02,.66,.02],{c:wood2});b.tri([1.02,.66,.02],[1.02,.44,.0],[1.02,.66,-.22],{c:wood2})
  cluster(b,-1.0,0,-.22,.65,teal,'#a8fff0')
 },
 perch(b){
  b.lathe([[.21,0],[.25,.14],[.19,.3],[.22,.39],[0,.39]],0,0,0,{n:6,c:['#4a3458','#8a62a0']})
  b.lathe([[.2,.385],[.21,.43],[.16,.46],[0,.465]],0,0,0,{n:8,c:wood});flat(b,.205,.012,0,.4,0,{c:bz,n:8})
  crystal(b,.19,0,-.12,.045,.2,teal,{rz:-.35})
 },
 lamp(b){
  rock(b,0,.08,0,.2,[1.05,.75,1],'#5a406c');rock(b,.1,.05,-.08,.1,[1,.8,1],'#6f4f80',1)
  b.box(.13,3.15,.13,-.02,1.65,0,{c:[wood2,wood],bevel:.025})
  b.box(.7,.11,.11,.2,3.18,0,{c:wood,bevel:.02});rod(b,[0,2.72,0],[.34,3.14,0],.04,wood2,4)
  for(const y of [.4,2.72])b.box(.17,.07,.17,-.02,y,0,{c:iron,bevel:.012})
  b.tri([-.02,3.24,-.06],[-.11,3.24,.06],[.07,3.24,.06],{c:wood2});b.box(.17,.06,.17,-.02,3.26,0,{c:bz,bevel:.012})
  curl(b,[[.47,3.13,0],[.47,3.04,0],[.52,3.02,0],[.5,3.09,0]],.012,iron,6,3)
  lantern(b,.47,3.06,0,1.15)
  cluster(b,-.13,.05,-.1,.6,teal,'#a8fff0')
 },
 pendant(b){
  b.box(.5,.1,.14,0,-.05,0,{c:wood,bevel:.02});for(const x of [-.18,.18])b.box(.05,.13,.17,x,-.05,0,{c:iron})
  for(let i=0;i<4;i++)b.ring(.04,.01,0,-.14-i*.065,0,{c:bz,n:6,m:3,ry:i%2*PI/2})
  lantern(b,0,-.38,0,1.9)
  for(const [x,l] of [[-.2,.34],[.2,.46]]){rod(b,[x,-.1,0],[x,-l,0],.006,iron,3);crystal(b,x,-l,0,.045,.2,x<0?teal:lilac,{rz:PI})}
  crystal(b,0,-1.17,0,.04,.12,glow,{rz:PI})
 },
 sconce(b){
  b.box(.14,.46,.05,0,-.02,-.025,{c:wood,bevel:.012});for(const y of [-.19,.16])b.box(.16,.04,.03,0,y,-.052,{c:iron})
  b.box(.07,.06,.32,0,.17,-.18,{c:wood2,bevel:.012});rod(b,[0,-.1,-.05],[0,.15,-.26],.022,wood2,4)
  lantern(b,0,.17,-.26,.85);crystal(b,0,-.36,-.07,.045,.15,teal)
 },
 planter(b){
  b.box(1.72,.42,.62,0,.23,0,{c:'#2c1c38'})
  for(const [y,c] of [[.09,wood2],[.24,wood],[.39,wood2]])for(const z of [-.32,.32])b.box(1.8,.13,.07,0,y,z,{c,bevel:.012})
  for(const x of [-.86,.86]){b.box(.07,.4,.64,x,.24,0,{c:wood,bevel:.012});for(const z of [-.32,.32]){b.box(.13,.55,.11,x,.275,z,{c:wood2});b.box(.14,.05,.12,x,.5,z,{c:iron})}}
  for(const x of [-.56,0,.56])disc(b,.018,.02,x,.39,-.36,{c:bz,n:4})
  for(const [x,z,s,c] of [[-.45,0,2.3,teal],[.3,.05,2.8,lilac],[.65,-.1,1.4,teal]])cluster(b,x,.43,z,s,c,c===teal?'#a8fff0':lilac)
  for(const [x,z] of [[-.7,-.1],[-.12,.12]])for(let i=0;i<5;i++){const a=i*tau/5;leaf(b,[x,.45,z],[x+cos(a)*.25,.62+(i%2)*.18,z+sin(a)*.22],.05,i%2?bloom:lf)}
  for(const [x,z] of [[-.82,-.15],[.15,-.22],[.8,.12]])rock(b,x*.95,.47,z,.11,[1.1,.6,1],peach,x)
 },
 tree(b){
  b.lathe([[.66,0],[.7,.14],[.64,.34]],0,0,0,{n:10,c:['#3d2752','#6a4a80']})
  b.lathe([[.64,.33],[.75,.37],[.75,.46],[.58,.46],[.56,.4],[0,.43]],0,0,0,{n:10,c:wood});flat(b,.75,.018,0,.37,0,{c:iron,n:10})
  // Banded agate trunk.
  const R=[.2,.15,.17,.13,.15,.11,.14],H=[.4,.8,1.15,1.6,1.95,2.45,2.8]
  for(let i=0;i<6;i++)b.lathe([[R[i],H[i]],[R[i+1]+.01,H[i+1]]],0,0,0,{n:7,c:agate[i%5]})
  for(const [x,y,z] of [[-.7,2.9,0],[.68,2.75,.05],[0,3.0,-.4]]){curl(b,[[0,2.4,0],[x*.55,y-.22,z*.55],[x,y,z]],.06,wood2,3,4);cluster(b,x,y,z,1.7,x<0?lilac:x>0?teal:pur,x>0?'#a8fff0':bloom);rock(b,x,y-.03,z,.15,[1.2,.7,1.1],'#4c3060',x*3)}
  rock(b,0,2.85,0,.26,[1.15,.75,1.1],'#4c3060')
  cluster(b,0,2.95,0,2.5,lilac,bloom);crystal(b,.08,2.95,.14,.11,.62,pur,{rx:-.5});crystal(b,-.1,2.95,-.12,.11,.55,peach,{rx:.55,rz:.3})
  lantern(b,-.42,2.55,0,.7);lantern(b,.4,2.45,0,.7);rod(b,[-.42,2.55,0],[-.42,2.73,0],.006,iron,3);rod(b,[.4,2.45,0],[.4,2.62,0],.006,iron,3)
  for(const a of [3.9,5.3])cluster(b,cos(a)*.34,.43,sin(a)*.34,.7,a<3?teal:lilac)
 },
 rail(b){
  const hs=[.96,.9,.98,.93,.95,.89,.97,.92,.95,.9]
  hs.forEach((h,i)=>b.box(.19,h,.05,-.855+i*.19,h/2+.03,0,{c:i%3?wood:wood2,rz:(i%4-1.5)*.004}))
  for(const y of [.22,.72]){b.box(2,.07,.035,0,y,-.04,{c:iron});for(const x of [0])disc(b,.022,.02,x,y,-.065,{c:bz,n:4})}
  b.box(2,.09,.13,0,1.055,0,{c:wood,bevel:.02})
  this.railpost(b,-1)
 },
 railpost(b,x=0){b.box(.14,1.1,.14,x,.55,0,{c:wood2,bevel:.025});b.box(.17,.06,.17,x,.94,0,{c:iron});crystal(b,x,1.09,0,.065,.17,teal)},
 queue(b){
  rock(b,0,.06,0,.17,[1,.55,1],'#5a406c');b.box(.08,.84,.08,0,.5,0,{c:wood,bevel:.015});b.box(.1,.05,.1,0,.82,0,{c:iron});crystal(b,0,.9,0,.045,.13,teal)
  curl(b,[[0,.81,0],[.75,.63,0],[1.5,.81,0]],.024,'#d9a066',8,4)
 },
 stall(b){
  cartBase(b,[wood2,wood],bz,'#c9a89a',iron,'ore')
  for(let i=0;i<5;i++)b.box(.025,.46,.02,-.7+i*.35,.56,-.585,{c:wood2})
  for(const x of [-1,1]){b.box(.1,.56,.03,x,.56,-.59,{c:iron});disc(b,.025,.02,x,.72,-.61,{c:bz,n:5})}
  for(const x of [-1.16,1.16]){for(const z of [-.56,.56])b.box(.11,1.75,.11,x,1.72,z,{c:wood,bevel:.02});b.box(.1,.1,1.24,x,2.57,0,{c:wood2,bevel:.015})
   for(const z of [-.56,.56])rod(b,[x,2.22,z],[x-Math.sign(x)*.3,2.55,z],.035,wood2,4)}
  for(const z of [-.56,.56])b.box(2.5,.12,.11,0,2.58,z,{c:wood2,bevel:.015})
  for(const s of [-1,1])for(let i=0;i<5;i++){const x=-1.04+i*.52;b.box(.5,.05,.82,x,2.75+(i%2)*.012,s*.36,{c:i%2?wood:wood2,rx:s*.34})}
  b.box(2.7,.08,.12,0,2.89,0,{c:iron,bevel:.015})
  for(const x of [-.65,.65])lantern(b,x,2.52,-.6,.9)
  crystal(b,-1.16,2.62,-.56,.07,.28,teal);crystal(b,1.16,2.62,-.56,.07,.28,lilac)
 }}
}

F.yard=L=>{
 const [teal,teald]=L.metal,[org,orgd]=L.seat,[red,clay,sand]=L.wall,glow=L.glow,lime=L.pop,[lf,mustard,coral]=L.leaf,tyre='#2e2a36',cream='#f2e3cc',iron='#514a55'
 const wheel=(b,x,y,z,r,w=.09)=>{disc(b,r,w,x,y,z,{c:tyre,n:10});disc(b,r*.55,w+.025,x,y,z,{c:mustard,n:6})}
 const lens=(b,x,y,z,r,c,on=true)=>{disc(b,r*1.25,.08,x,y,z,{c:teald});disc(b,r,.03,x,y,z-.05,{c,glow:on});b.slab([[-r*1.3,0],[-r*.8,r*.9],[0,r*1.3],[r*.8,r*.9],[r*1.3,0],[r*1.05,0],[0,r*1.05],[-r*1.05,0]],.11,x,y,z-.08,{c:teald})}
 const flags=(b,x0,x1,y,z,n,sag=.08)=>{rod(b,[x0,y,z],[x1,y,z],.006,tyre,3);for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n,w=(x1-x0)/n*.42,c=i%2?tyre:cream;b.tri([x-w,y,z],[x+w,y,z],[x,y-w*2,z],{c});b.tri([x+w,y,z],[x-w,y,z],[x,y-w*2,z],{c})}}
 return{
 bin(b){
  for(const x of [-.56,.56]){wheel(b,x,.14,-.22,.14);disc(b,.14,.09,x,.14,.22,{c:tyre})}
  b.slab([[-.7,0],[.7,0],[.73,.62],[.66,.82],[.45,.94],[-.45,.94],[-.66,.82],[-.73,.62]],.46,0,.18,0,{c:[red,clay],bevel:.02})
  b.box(1.42,.1,.52,0,.29,0,{c:teal})
  for(const s of [-1,1]){disc(b,.07,.08,s*.66,.29,-.27,{c:iron,n:6});b.box(.06,.6,.02,s*.245,.68,-.245,{c:sand})}
  b.slab([[-.5,0],[.5,0],[.42,.09],[0,.14],[-.42,.09]],.5,0,1.1,0,{c:teal})
  sorting(b,[-.48,0,.48],.79,-.245,teal,org)
  for(let i=0;i<5;i++)b.box(.09,.09,.012,-.44+i*.22,.29,-.265,{c:cream,rz:-.55})
  disc(b,.05,.03,0,1.17,-.255,{c:lime,n:6})
 },
 bin1(b){
  b.lathe([[.22,0],[.25,.05],[.25,.86],[0,.86]],0,0,0,{n:10,c:[red,clay]})
  for(const y of [.16,.8])flat(b,.258,.026,0,y,0,{c:teal})
  flat(b,.256,.018,0,.5,0,{c:sand})
  b.lathe([[.27,.86],[.27,.91],[.18,1.04],[0,1.1]],0,0,0,{n:10,c:teal})
  openRound(b,0,.65,-.255,teal,.1);b.ball(.05,0,1.18,0,{c:org,detail:0})
 },
 bench(b){
  for(const x of [-.8,.8]){wheel(b,x,.19,-.2,.19);disc(b,.19,.09,x,.19,.2,{c:tyre});b.box(.12,.18,.3,x,.31,0,{c:teald})}
  b.box(2.06,.08,.3,0,.36,0,{c:teal,bevel:.02})
  for(const z of [-.2,-.02,.16])b.box(2.06,.06,.165,-.02,.43,z,{c:z===-.02?orgd:org,bevel:.012})
  for(const x of [-.94,0,.92]){curl(b,[[x,.38,.2],[x,.62,.27],[x,.82,.29]],.032,teal,3,4)}
  for(const [x,w] of [[-.48,.9],[.46,.9]])b.slab([[-w/2,0],[w/2,0],[w/2,.13],[w*.3,.22],[0,.25],[-w*.3,.22],[-w/2,.13]],.06,x,.6,.24,{c:org,bevel:.012,rx:-.08})
  for(const x of [-.48,.46])b.box(.62,.05,.02,x,.69,.19,{c:cream,rx:-.08})
  curl(b,[[1.02,.36,-.22],[1.035,.6,-.25],[1.035,.68,-.18],[1.035,.68,.12],[.96,.66,.27]],.034,teal,8,5)
  disc(b,.075,.09,1.04,.36,-.27,{c:tyre})
 },
 perch(b){
  b.lathe([[.18,0],[.24,.05],[.24,.15],[.18,.19],[.23,.23],[.23,.32],[.18,.37]],0,0,0,{n:8,c:tyre})
  flat(b,.19,.025,0,.19,0,{c:mustard,n:8});b.lathe([[.18,.36],[.21,.4],[.17,.455],[0,.465]],0,0,0,{n:8,c:org})
 },
 lamp(b){
  b.lathe([[.22,0],[.22,.1],[.15,.22],[.09,.26]],0,0,0,{n:6,c:red})
  b.cyl(.065,2.55,0,1.5,0,{c:teal,n:8});for(let i=0;i<4;i++)b.cyl(.078,.13,0,.5+i*.26,0,{c:i%2?cream:tyre,n:8})
  // Canyon-arch head over a round lens.
  b.slab([[-.34,-.26],[-.24,-.26],[-.24,.05],[-.12,.2],[.12,.2],[.24,.05],[.24,-.26],[.34,-.26],[.34,.1],[.17,.33],[-.17,.33],[-.34,.1]],.15,0,3.0,0,{c:clay,bevel:.012})
  b.box(.7,.08,.17,0,2.72,0,{c:teald})
  for(const s of [1,-1]){disc(b,.2,.05,0,2.96,-s*.04,{c:teal,n:10});disc(b,.165,.03,0,2.96,-s*.075,{c:glow,n:10,glow:true})}
  b.box(.05,.06,.05,0,3.34,0,{c:teald})
  lens(b,0,2.35,-.07,.065,lime,false)
  rod(b,[0,2.1,0],[.4,2.1,0],.015,teald,4);flags(b,.07,.42,2.09,0,3)
 },
 pendant(b){
  b.cyl(.09,.05,0,-.025,0,{c:teald,n:8});rod(b,[0,-.03,0],[0,-.62,0],.022,iron,5)
  b.ring(.38,.05,0,-.9,0,{c:teal,n:14,m:5,rx:PI/2});flat(b,.38,.018,0,-.95,0,{c:glow,n:14,m:3,glow:true})
  for(let i=0;i<4;i++){const a=i*PI/2;rod(b,[0,-.62,0],[cos(a)*.37,-.87,sin(a)*.37],.012,iron,4);rod(b,[0,-.9,0],[cos(a)*.34,-.9,sin(a)*.34],.018,mustard,4)}
  b.lathe([[0,-.12],[.1,-.08],[.14,0],[.08,.09],[0,.1]],0,-.93,0,{n:10,c:glow,glow:true});b.cyl(.1,.07,0,-.82,0,{c:red,n:10})
  b.around(6,()=>{b.tri([-.06,-.95,-.39],[.06,-.95,-.39],[0,-1.13,-.39],{c:cream});b.tri([.06,-.95,-.39],[-.06,-.95,-.39],[0,-1.13,-.39],{c:tyre})},PI/6)
 },
 sconce(b){
  b.slab(arch(.34,.44),.04,0,-.24,-.02,{c:clay,bevel:.008})
  disc(b,.13,.14,0,0,-.1,{c:teal,n:12});lens(b,0,0,-.18,.095,glow)
  for(const s of [-1,1])disc(b,.018,.02,s*.12,-.18,-.045,{c:mustard,n:6})
 },
 planter(b){
  for(const x of [-.6,.6]){wheel(b,x,.15,-.27,.15);wheel(b,x,.15,.27,.15)}
  b.slab([[-.76,0],[.76,0],[.9,.36],[-.9,.36]],.56,0,.18,0,{c:[red,clay],bevel:.02})
  b.box(1.82,.07,.66,0,.555,0,{c:teal,bevel:.02});b.box(1.64,.02,.52,0,.59,0,{c:'#6a3a2a'})
  for(const x of [-.5,0,.5]){b.box(.09,.34,.02,x,.36,-.31,{c:sand,rz:x*-.35});disc(b,.022,.02,x,.56,-.34,{c:mustard,n:5})}
  for(const [x,n,h] of [[-.55,9,.45],[.55,8,.38]])for(let i=0;i<n;i++){const a=i*tau/n,r=i%2?.3:.17;leaf(b,[x,.58,0],[x+cos(a)*r,.6+h*(i%2?.6:1.05),sin(a)*r],.065,i%2?lf:coral,.02)}
  // Ribbed column succulent with coral crown.
  for(const [x,z,h,r] of [[.02,.05,1.38,.13],[-.2,-.08,.98,.085],[.22,-.1,.86,.07]]){b.lathe([[r*.8,.58],[r,h*.7],[r*.85,h-r*.5],[0,h]],x,0,z,{n:7,c:lf})
   for(let i=0;i<5;i++){const a=i*tau/5;leaf(b,[x,h-.03,z],[x+cos(a)*r*1.4,h+.1,z+sin(a)*r*1.4],r*.35,coral,.02)}}
  for(const x of [-.25,.3,.78])b.ball(.08,x,.62,-.15,{c:sand,detail:0,s:[1,.7,1]})
 },
 tree(b){
  b.lathe([[.68,0],[.63,.14],[.7,.24],[.66,.36]],0,0,0,{n:9,c:[red,clay]});flat(b,.65,.02,0,.16,0,{c:sand,n:9})
  b.lathe([[.66,.35],[.75,.38],[.75,.46],[.57,.46],[.55,.4],[0,.43]],0,0,0,{n:12,c:teal})
  for(const a of [.3,2,4.2])b.ball(.17,cos(a)*.3,.48,sin(a)*.3,{c:sand,detail:0,s:[1,.8,1]})
  b.lathe([[.16,.42],[.09,.62],[.07,3.25],[.11,3.28],[0,3.36]],0,0,0,{n:8,c:[teald,teal]})
  for(let i=0;i<3;i++)b.cyl(.098,.14,0,.75+i*.28,0,{c:i%2?cream:tyre,n:8})
  // Wind wheel with canvas blades.
  const y=3.05,R=.68
  b.ring(R,.04,0,y,-.12,{c:org,n:16,m:4});b.ring(R*.3,.03,0,y,-.12,{c:teal,n:10,m:4});disc(b,.11,.2,0,y,-.09,{c:mustard,n:8})
  for(let i=0;i<8;i++){const a=i*tau/8,p=(a,r,z=-.12)=>[cos(a)*r,y+sin(a)*r,z],c=i%2?cream:clay
   rod(b,p(a,.08),p(a,R),.016,teald,3);b.tri(p(a,.2),p(a+.08,R),p(a+.55,R),{c});b.tri(p(a,.2),p(a+.55,R),p(a+.08,R),{c})}
  for(const [s,h] of [[-1,2.22],[1,1.98+.2]]){b.slab([[0,-.07],[s*.5,-.1],[s*.58,0],[s*.5,.1],[0,.07]],.05,0,h,0,{c:s<0?org:lime});disc(b,.05,.09,s*.42,h,0,{c:cream,n:8})}
  lens(b,0,1.9,-.08,.07,glow)
  for(const s of [-1,1]){rod(b,[0,2.12,0],[s*.66,.46,0],.006,tyre,3);for(let i=1;i<3;i++){const t=.04+i*.05,x=s*.66*t,yy=2.12-1.66*t;b.tri([x,yy,0],[x+s*.14,yy-.04,0],[x+s*.02,yy-.14,0],{c:i%2?cream:tyre});b.tri([x+s*.14,yy-.04,0],[x,yy,0],[x+s*.02,yy-.14,0],{c:i%2?cream:tyre})}}
 },
 rail(b){
  b.box(2,.7,.05,0,.5,0,{c:clay})
  for(let i=0;i<3;i++){const x=-.72+i*.54;b.slab([[0,0],[.2,0],[.42,.35],[.25,.7],[.05,.7],[.22,.35]],.02,x,.15,-.032,{c:i%2?cream:org})}
  b.box(2,.09,.12,0,.1,0,{c:teald});b.box(2,.07,.1,0,.88,0,{c:teal})
  rod(b,[-1,1.06,0],[1,1.06,0],.045,teal,6);for(const x of [-.4,.4])b.box(.05,.13,.05,x,.97,0,{c:teald})
  this.railpost(b,-1)
 },
 railpost(b,x=0){b.box(.15,.09,.15,x,.045,0,{c:red});b.box(.1,1.06,.1,x,.56,0,{c:teal,bevel:.022});flat(b,.07,.016,x,.86,0,{c:cream,n:6});b.ball(.075,x,1.13,0,{c:org,detail:0})},
 queue(b){
  wheel(b,0,.17,0,.17,.1);b.box(.09,.66,.09,0,.58,0,{c:teal});b.box(.13,.05,.13,0,.91,0,{c:mustard});b.ball(.045,0,.96,0,{c:org,detail:0})
  curl(b,[[0,.83,0],[.75,.66,0],[1.5,.83,0]],.028,'#e8cf9a',8,4)
 },
 stall(b){
  cartBase(b,[red,clay],teal,cream,tyre,'none')
  for(const x of [-.82,.82])for(const z of [-.7,.7]){wheel(b,x,.3,z,.3,.12)}
  for(let i=0;i<6;i++)b.slab([[0,0],[.14,0],[.3,.42],[.16,.42]],.02,-.82+i*.3,.38,-.588,{c:i%2?cream:org})
  for(const x of [-1.18,1.18])for(const z of [-.55,.55]){b.box(.07,1.74,.07,x,1.72,z,{c:teal,bevel:.012});b.box(.11,.06,.11,x,2.56,z,{c:mustard})}
  // Striped canvas roof on arched ribs.
  for(let i=0;i<8;i++)vault(b,.325,1.46,-1.14+i*.325,2.6,0,.3,.04,i%2?cream:org,5)
  for(const x of [-1.32,1.32])vault(b,.05,1.52,x,2.59,0,.33,.07,teal,6)
  for(const z of [-.72,.72])rod(b,[-1.34,2.6,z],[1.34,2.6,z],.035,teal,5)
  flags(b,-1.28,1.28,2.57,-.74,7)
  for(const x of [-1.18,1.18])lens(b,x,2.3,-.62,.055,glow)
 }}
}

F.crew=L=>{
 const [org,blue]=L.metal,[seat,seatd]=L.seat,[dk,mid,pale]=L.wall,glow=L.glow,yel=L.pop,[lf,lf2,peach]=L.leaf,rub='#2b3444',cream='#f4efe2',green='#4fbf8a'
 const soft=(b,w,h,d,x,y,z,c,o={})=>b.box(w,h,d,x,y,z,{c,bevel:Math.min(.07,h*.4,w*.4,d*.4),...o})
 const num=(b,n,x,y,z,r=.11)=>{disc(b,r,.025,x,y,z,{c:cream});pips(b,n,x,y,z-.02,blue,r*.22)}
 return{
 bin(b){
  for(const x of [-.66,.66])b.box(.16,.1,.52,x,.05,0,{c:rub,bevel:.03})
  const cs=['#4fb6c8',yel,green]
  for(const i of [-1,0,1]){const x=i*.5
   b.box(.47,.92,.5,x,.56,0,{c:[mix(cs[i+1],dk,.45),cs[i+1]]})
   soft(b,.49,.17,.54,x,1.12,0,blue)
   num(b,i+2,x,.34,-.255,.085)}
  sorting(b,[-.5,0,.5],.78,-.25,cream,blue)
  rod(b,[-.62,1.22,.05],[.62,1.22,.05],.03,org,5)
 },
 bin1(b){
  b.box(.5,.09,.5,0,.045,0,{c:rub,bevel:.03});soft(b,.52,.72,.52,0,.45,0,[blue,mid])
  soft(b,.55,.34,.55,0,.98,0,seat);openFlap(b,0,.99,-.275,cream,blue,.24);num(b,1,0,.5,-.265)
  for(const s of [-1,1])b.box(.06,.6,.06,s*.245,.44,-.245,{c:rub,bevel:.022})
 },
 bench(b){
  for(const x of [-.86,.86]){curl(b,[[x,.03,-.24],[x,.3,-.23],[x,.34,-.1],[x,.34,.15],[x,.3,.26],[x,.03,.27]],.045,blue,7,5);for(const z of [-.24,.27])b.cyl(.065,.05,x,.025,z,{c:rub,n:6})}
  b.box(2.12,.08,.54,-.02,.37,0,{c:blue})
  for(const [x,c] of [[-.72,seat],[-.02,yel],[.68,seat]]){soft(b,.68,.11,.53,x,.45,-.04,c);soft(b,.68,.28,.13,x,.71,.24,c,{rx:-.1})}
  for(const x of [-.86,.86])rod(b,[x,.34,.2],[x,.72,.29],.035,blue,6)
  soft(b,.16,.12,.56,1.02,.67,-.03,rub);rod(b,[1.02,.36,-.22],[1.02,.64,-.22],.04,blue,6)
  num(b,3,-.72,.72,.16,.075)
 },
 perch(b){
  b.box(.46,.1,.46,0,.05,0,{c:rub});b.box(.4,.27,.4,0,.22,0,{c:blue,bevel:.05});soft(b,.48,.13,.48,0,.395,0,seat)
  num(b,1,0,.22,-.205,.07)
 },
 lamp(b){
  soft(b,.42,.18,.42,0,.09,0,rub);soft(b,.26,.14,.26,0,.23,0,org)
  b.cyl(.07,2.5,0,1.52,0,{c:blue,n:10});for(const [y,c] of [[.9,yel],[1.05,cream],[2.6,yel]])b.cyl(.095,.1,0,y,0,{c,n:10})
  soft(b,.3,.1,.3,0,2.78,0,blue)
  b.lathe([[.13,2.82],[.2,2.9],[.2,3.1],[.14,3.18]],0,0,0,{n:10,c:glow,glow:true})
  b.lathe([[.14,3.16],[.25,3.18],[.23,3.25],[.1,3.3],[0,3.3]],0,0,0,{n:10,c:org})
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2;rod(b,[cos(a)*.21,2.82,sin(a)*.21],[cos(a)*.21,3.18,sin(a)*.21],.018,blue,4)}
  soft(b,.24,.3,.06,0,2.3,-.09,org);num(b,2,0,2.3,-.13,.09)
 },
 pendant(b){
  b.cyl(.12,.06,0,-.03,0,{c:blue,n:10});rod(b,[0,-.05,0],[0,-.7,0],.03,blue,6);b.cyl(.055,.09,0,-.35,0,{c:yel,n:8})
  b.lathe([[.43,-.92],[.4,-.82],[.22,-.72],[.06,-.69],[0,-.69]],0,0,0,{n:12,c:org})
  flat(b,.42,.035,0,-.93,0,{c:rub,n:12});b.lathe([[0,-1.09],[.2,-1.06],[.33,-.99],[.36,-.93]],0,0,0,{n:12,c:glow,glow:true})
  b.ball(.04,0,-1.11,0,{c:org,detail:0})
 },
 sconce(b){
  soft(b,.34,.42,.06,0,0,-.03,blue)
  soft(b,.22,.28,.16,0,0,-.13,glow,{glow:true})
  for(const y of [-.16,.16])soft(b,.28,.06,.2,0,y,-.14,org)
  rod(b,[0,-.14,-.24],[0,.14,-.24],.012,rub,4)
 },
 planter(b){
  for(const x of [-.72,.72])soft(b,.24,.1,.6,x,.05,0,rub)
  soft(b,1.72,.42,.66,0,.3,0,[blue,mid]);soft(b,1.8,.1,.7,0,.52,0,org);b.box(1.62,.02,.52,0,.575,0,{c:'#3b2c28'})
  num(b,2,-.5,.3,-.34,.1);for(const x of [.1,.3,.5])soft(b,.07,.24,.03,x,.3,-.335,cream)
  for(const [x,y,z,r,c] of [[-.58,.8,0,.27,lf],[-.2,.74,-.1,.2,lf2],[.25,.85,.03,.3,lf2],[.66,.74,-.05,.21,lf]])b.ball(r,x,y,z,{c,s:[1,.95,.95],detail:x>.2||x<-.5?1:0})
  for(const [x,h,r] of [[-.38,1.34,.13],[.12,1.42,.11],[.55,1.16,.12]]){rod(b,[x,.6,.04],[x,h,.04],.018,lf,3);b.ball(r,x,h,.04,{c:peach,detail:0});for(let i=0;i<3;i++){const a=i*tau/3+x;b.ball(.028,x+cos(a)*r*.9,h+.03,.04+sin(a)*r*.9,{c:cream,detail:0})}}
 },
 tree(b){
  b.lathe([[.66,0],[.7,.04],[.7,.3],[.66,.35],[0,.35]],0,0,0,{n:12,c:[blue,mid]})
  b.lathe([[.64,.34],[.75,.36],[.75,.45],[.71,.47],[.58,.47],[.55,.42],[0,.43]],0,0,0,{n:12,c:org})
  flat(b,.7,.03,0,.06,0,{c:rub})
  num(b,3,0,.2,-.71,.1)
  b.lathe([[.17,.4],[.1,.62],[.085,2.4],[.12,2.6],[0,2.62]],0,0,0,{n:9,c:'#9c6a4c'})
  for(const y of [1.2,1.38])b.cyl(.108,.09,0,y,0,{c:y<1.3?yel:cream,n:9})
  for(const [x,y,z,r,c] of [[0,3.25,0,.55,lf2],[-.62,2.8,0,.4,lf],[.64,2.9,.05,.42,lf],[0,2.7,-.42,.32,lf2],[.05,2.8,.5,.34,lf]]){
   if(x||z)curl(b,[[0,2.1,0],[x*.5,y-.4,z*.5],[x,y,z]],.045,'#9c6a4c',5,5)
   b.ball(r,x,y,z,{c,detail:1,s:[1,.86,1]})}
  for(const [x,y,z] of [[-.3,3.25,-.45],[.34,3.55,-.3],[-.75,2.72,-.3],[.8,2.85,-.27],[.1,2.62,-.72],[.35,3.05,-.45]])b.ball(.07,x,y,z,{c:peach,detail:0})
  for(const s of [-1,1]){rod(b,[s*.3,2.6,-.1],[s*.3,2.25,-.1],.007,rub,3);soft(b,.16,.16,.1,s*.3,2.17,-.1,glow,{glow:true,bevel:.04})}
 },
 rail(b){
  b.box(1.92,.8,.08,.02,.52,0,{c:mid});b.box(2,.12,.11,0,.08,0,{c:rub})
  for(const x of [-.55,.05,.65]){disc(b,.21,.1,x,.55,0,{c:cream});disc(b,.15,.12,x,.55,0,{c:blue})}
  for(const x of [-.55,.05,.65])b.box(.3,.06,.015,x,.84,-.045,{c:yel})
  rod(b,[-1,1.05,0],[1,1.05,0],.05,org,6);for(const x of [-.55,.65])rod(b,[x,.9,0],[x,1.04,0],.025,org,4)
  this.railpost(b,-1)
 },
 railpost(b,x=0){b.box(.18,.12,.18,x,.06,0,{c:rub});b.box(.13,1.0,.13,x,.58,0,{c:blue});soft(b,.17,.13,.17,x,1.1,0,org)},
 queue(b){
  b.lathe([[.19,0],[.19,.05],[.15,.09],[0,.09]],0,0,0,{n:8,c:rub});b.cyl(.04,.76,0,.46,0,{c:blue,n:8});soft(b,.13,.13,.13,0,.885,0,org)
  b.box(1.42,.1,.025,.77,.87,0,{c:yel});for(let i=0;i<5;i++)b.box(.09,.102,.03,.25+i*.27,.87,0,{c:blue});b.box(.08,.15,.08,1.48,.87,0,{c:rub})
 },
 stall(b){
  cartBase(b,[blue,mid],org,cream,rub,'block')
  for(const [n,x] of [[1,-.7],[2,0],[3,.7]]){soft(b,.56,.34,.05,x,.56,-.575,[seat,yel,green][n-1]);num(b,n,x,.56,-.61,.09)}
  for(const x of [-1.17,1.17])for(const z of [-.55,.55]){b.cyl(.04,1.72,x,1.72,z,{c:blue,n:7});b.cyl(.065,.12,x,1.3,z,{c:rub,n:6})}
  soft(b,2.6,.16,1.45,0,2.66,0,org);soft(b,2.35,.14,1.2,0,2.8,0,cream)
  for(let i=0;i<7;i++){const x=-1.08+i*.36;disc(b,.17,.07,x,2.58,-.68,{c:i%2?cream:seatd})}
  num(b,2,0,2.76,-.74,.13)
  for(const x of [-.65,.65])soft(b,.34,.1,.16,x,2.54,-.45,glow,{glow:true,bevel:.03})
 }}
}

F.under=L=>{
 const [amb,iron]=L.metal,[seat,seatd]=L.seat,[navy,steel,pale]=L.wall,glow=L.glow,pink=L.pop,[lf,lf2,purp]=L.leaf,mint='#4cd6c5'
 const bracket=(b,x,y,z,c=iron)=>b.box(.09,.05,.09,x,y,z,{c})
 const bulk=(b,x,y,z,r,o={})=>{disc(b,r*1.3,.05,x,y,z,{c:iron,n:10});disc(b,r,.07,x,y,z-.03,{c:glow,glow:true,n:10});rod(b,[x-r*1.1,y,z-.08],[x+r*1.1,y,z-.08],.009,amb,3);rod(b,[x,y-r*1.1,z-.08],[x,y+r*1.1,z-.08],.009,amb,3)}
 return{
 bin(b){
  b.box(1.5,.11,.55,0,.055,0,{c:iron,bevel:.02})
  b.box(1.42,.82,.46,0,.52,0,{c:[navy,steel]})
  vault(b,1.46,.52,0,.93,0,.3,.26,pale,6)
  for(const x of [-.73,-.245,.245,.73]){b.box(.055,.83,.06,x,.52,-.235,{c:iron});vault(b,.07,.56,x,.93,0,.32,.06,amb,5)}
  sorting(b,[-.485,0,.485],.74,-.235,pale,seat)
  for(const [i,x] of [-.485,0,.485].entries()){b.box(.4,.17,.015,x,.29,-.235,{c:amb});pips(b,i+1,x,.29,-.25,iron,.028)}
  b.box(1.46,.07,.5,0,.96,0,{c:iron})
 },
 bin1(b){
  b.lathe([[.27,0],[.245,.1],[.245,.82],[.27,.9],[0,.9]],0,0,0,{n:10,c:[navy,steel]})
  b.lathe([[.26,.9],[.22,1.03],[0,1.12]],0,0,0,{n:10,c:pale})
  b.lathe([[.253,.3],[.253,.44]],0,0,0,{n:10,c:amb});flat(b,.262,.02,0,.87,0,{c:iron})
  openSlot(b,0,.7,-.25,pale,.3);pips(b,2,0,.37,-.262,iron,.028)
  b.ring(.09,.018,0,1.12,0,{c:iron,arc:PI,n:5,m:3})
 },
 bench(b){
  for(const x of [-1.0,.98]){b.slab([[-.27,0],[-.17,0],[-.17,.24],[0,.33],[.15,.24],[.17,0],[.29,0],[.25,.3],[.1,.42],[-.2,.42],[-.27,.33]],.09,x,0,0,{c:iron,ry:-PI/2,bevel:.01})
   rod(b,[x,.36,.18],[x,.83,.29],.038,iron,6);for(const z of [-.22,.23])b.box(.16,.03,.14,x,.015,z,{c:amb})}
  for(let i=0;i<4;i++)b.box(2.06,.055,.11,0,.433,-.24+i*.135,{c:i%2?seatd:seat,bevel:.012})
  for(const [y,z] of [[.61,.245],[.77,.28]])b.box(2.06,.125,.045,0,y,z,{c:seat,bevel:.015,rx:-.2})
  b.box(2.08,.035,.05,0,.855,.3,{c:amb})
  rod(b,[-1,.2,0],[.98,.2,0],.035,pale,6);for(const x of [-.35,.35])b.cyl(.05,.08,x,.2,0,{c:amb,rz:PI/2,n:8})
  curl(b,[[1.04,.4,-.22],[1.05,.64,-.24],[1.05,.7,-.14],[1.05,.7,.14],[1.0,.66,.24]],.034,amb,8,5);pips(b,2,-1.06,.33,-.1,pale)
 },
 perch(b){
  b.lathe([[.21,0],[.18,.07],[.18,.33],[.23,.41]],0,0,0,{n:8,c:[navy,steel]})
  b.lathe([[.19,.17],[.19,.25]],0,0,0,{n:8,c:amb})
  b.lathe([[.23,.405],[.2,.455],[0,.465]],0,0,0,{n:8,c:seat});pips(b,3,0,.21,-.195,iron,.016)
 },
 lamp(b){
  b.box(.4,.07,.4,0,.035,0,{c:iron,bevel:.015});for(const x of [-.15,.15])b.box(.05,.03,.34,x,.085,0,{c:amb})
  b.box(.14,2.78,.14,0,1.46,0,{c:[navy,steel],bevel:.02});b.box(.155,.34,.155,0,.55,0,{c:amb});for(let i=0;i<2;i++)b.box(.165,.06,.165,0,.48+i*.14,0,{c:iron})
  curl(b,[[.1,.1,0],[.11,1.4,0],[.11,2.5,0],[.05,2.75,0]],.028,pink,6,4);for(const y of [.9,1.8])bracket(b,.09,y,0)
  // Vaulted hood over a caged tube lamp.
  b.box(.5,.07,.3,0,2.85,0,{c:iron,bevel:.015})
  b.box(.42,.19,.21,0,2.96,0,{c:glow,glow:true,bevel:.05})
  vault(b,.54,.4,0,3.06,0,.24,.05,steel,6)
  for(const x of [-.12,.12])b.box(.022,.21,.23,x,2.955,0,{c:amb})
  for(const x of [-.245,.245])b.box(.03,.28,.24,x,2.98,0,{c:iron})
  disc(b,.09,.025,0,2.35,-.08,{c:pale,n:10});pips(b,3,0,2.35,-.1,iron,.017)
 },
 pendant(b){
  for(const x of [-.3,.3]){bracket(b,x,-.03,0);rod(b,[x,-.03,0],[x,-.78,0],.018,iron,5)}
  rod(b,[-.4,-.4,0],[.4,-.4,0],.035,pink,6);for(const x of [-.3,.3])b.cyl(.05,.07,x,-.4,0,{c:iron,rz:PI/2,n:8})
  b.box(.82,.1,.3,0,-.82,0,{c:steel,bevel:.03});b.box(.7,.06,.16,0,-.75,0,{c:amb,bevel:.015})
  b.box(.68,.15,.19,0,-.945,0,{c:glow,glow:true,bevel:.05})
  for(const x of [-.37,.37])b.box(.08,.24,.26,x,-.95,0,{c:iron,bevel:.025})
  for(const z of [-.12,.12])rod(b,[-.36,-1.01,z],[.36,-1.01,z],.011,amb,4)
  for(const x of [-.13,.13])curl(b,[[x,-.86,-.12],[x,-1.06,-.07],[x,-1.06,.07],[x,-.86,.12]],.009,amb,6,3)
 },
 sconce(b){
  b.slab(Array.from({length:8},(_,i)=>[cos(PI/8+i*PI/4)*.2,sin(PI/8+i*PI/4)*.2]),.04,0,0,-.02,{c:amb,bevel:.006})
  disc(b,.14,.1,0,0,-.08,{c:iron,n:12});b.lathe([[.11,0],[.09,.06],[0,.09]],0,0,-.12,{n:12,c:glow,glow:true,rx:PI/2})
  for(const a of [0,PI/2])curl(b,[[-cos(a)*.12,-sin(a)*.12,-.13],[0,0,-.23-a*.008],[cos(a)*.12,sin(a)*.12,-.13]],.012,iron,8,4)
  rod(b,[0,.18,-.03],[0,.32,-.03],.022,pink,5)
 },
 planter(b){
  for(const x of [-.72,.72]){b.box(.16,.12,.68,x,.06,0,{c:iron,bevel:.02})}
  b.box(1.74,.4,.64,0,.31,0,{c:[navy,steel],bevel:.025});b.box(1.8,.06,.7,0,.53,0,{c:pale,bevel:.015});b.box(1.64,.02,.54,0,.562,0,{c:'#2c2430'})
  b.box(1.75,.11,.01,0,.34,-.325,{c:amb});for(const x of [-.82,-.28,.28,.82]){b.box(.06,.42,.67,x,.31,0,{c:iron,bevel:.012})}
  pips(b,2,-.55,.34,-.34,iron,.028)
  // Grow lamp on a bent pipe.
  curl(b,[[-.82,.55,.24],[-.82,1.3,.24],[-.7,1.48,.18],[0,1.5,.1],[.7,1.48,.18],[.82,1.3,.24],[.82,.55,.24]],.028,pink,18,5)
  b.box(.7,.07,.16,0,1.45,.08,{c:iron,bevel:.02});b.box(.6,.035,.11,0,1.4,.08,{c:glow,glow:true})
  for(const [x,z,h,r] of [[-.55,-.04,1.1,.17],[-.3,-.12,.85,.11],[.45,-.02,1.18,.19],[.68,-.12,.82,.1]]){rod(b,[x,.56,z],[x,h-.02,z],.028,pale,5);b.lathe([[0,-.03],[r,-.02],[r*.75,r*.55],[0,r*.75]],x,h-.04,z,{n:8,c:purp})}
  for(const x of [-.1,.14])for(let i=0;i<6;i++){const a=(i/5-.5)*2.4;leaf(b,[x,.56,-.06],[x+sin(a)*.34,.6+cos(a)*.52,-.06+(i%2-.5)*.26],.055,i%2?lf2:lf,.03)}
 },
 tree(b){
  b.lathe([[.68,0],[.7,.08],[.66,.1],[.66,.34],[.75,.37],[.75,.46],[.57,.46],[.55,.4],[0,.43]],0,0,0,{n:8,c:[navy,steel]})
  b.lathe([[.665,.16],[.665,.28]],0,0,0,{n:8,c:amb});flat(b,.75,.02,0,.41,0,{c:iron,n:8})
  b.around(8,i=>pips(b,1,0,.22,-.63,iron,.03),PI/8)
  // A riser stack that feeds a crown of vault ribs and fungus.
  b.cyl(.12,2.35,0,1.55,0,{c:steel,n:8});for(const y of [.55,1.55,2.65])b.cyl(.17,.1,0,y,0,{c:iron,n:8})
  b.cyl(.135,.2,0,1.15,0,{c:amb,n:10});curl(b,[[.19,.45,0],[.19,1.6,0],[.17,2.5,0]],.035,pink,6,6);for(const y of [.9,2.1])bracket(b,.15,y,0)
  for(let i=0;i<6;i++){const a=i*tau/6,p=(r,y)=>[cos(a)*r,y,sin(a)*r]
   curl(b,[p(.08,2.65),p(.3,3.15),p(.62,3.2),p(.8,2.9)],.028,amb,6,3)
   b.lathe([[0,-.02],[.2,-.05],[.16,.07],[0,.12]],cos(a)*.62,3.23,sin(a)*.62,{n:6,c:i%2?purp:mint})
   b.ball(.065,cos(a)*.8,2.83,sin(a)*.8,{c:glow,glow:true,detail:0})}
  b.lathe([[0,-.05],[.42,-.02],[.38,.18],[.2,.38],[0,.45]],0,3.25,0,{n:10,c:purp});flat(b,.4,.025,0,3.25,0,{c:pale,n:10})
  for(let i=0;i<9;i++){const a=i*tau/9;leaf(b,[cos(a)*.15,.46,sin(a)*.15],[cos(a)*.55,.72+(i%3)*.08,sin(a)*.55],.08,i%2?lf:lf2)}
 },
 rail(b){
  b.box(2,.74,.03,0,.52,.01,{c:steel})
  for(let i=0;i<7;i++)b.box(.12,.74,.03,-.82+i*.273,.52,-.015,{c:pale})
  b.box(2,.18,.02,0,.5,-.035,{c:amb});for(let i=0;i<3;i++)disc(b,.028,.02,-.07+i*.07,.5,-.05,{c:iron,n:4})
  b.box(2,.12,.09,0,.09,0,{c:iron});b.box(2,.07,.09,0,.91,0,{c:iron})
  rod(b,[-1,1.065,0],[1,1.065,0],.04,pink,6);for(const x of [-.5,.5]){rod(b,[x,.93,0],[x,1.05,0],.022,iron,5)}
  this.railpost(b,-1)
 },
 railpost(b,x=0){b.box(.18,.04,.18,x,.02,0,{c:amb});b.box(.1,1.06,.1,x,.56,0,{c:iron,bevel:.015});b.box(.14,.09,.14,x,1.065,0,{c:amb,bevel:.022})},
 queue(b){
  b.box(.34,.06,.34,0,.03,0,{c:iron});b.cyl(.038,.86,0,.49,0,{c:steel,n:6});b.cyl(.052,.16,0,.55,0,{c:amb,n:6});b.cyl(.06,.06,0,.92,0,{c:iron,n:6})
  rod(b,[0,.87,0],[1.5,.87,0],.03,pink,6);for(const x of [.45,.75,1.05])b.cyl(.036,.09,x,.87,0,{c:pale,rz:PI/2,n:5});b.cyl(.045,.05,1.48,.87,0,{c:iron,rz:PI/2,n:6})
 },
 stall(b){
  cartBase(b,[navy,steel],amb,pale,iron,'trolley')
  b.box(2.31,.18,.015,0,.55,-.585,{c:amb});for(const [n,x] of [[1,-.7],[2,0],[3,.7]]){disc(b,.14,.03,x,.55,-.595,{c:pale,n:12});pips(b,n,x,.55,-.615,iron,.028)}
  for(const x of [-1.18,1.18]){for(const z of [-.55,.55]){b.box(.08,1.75,.08,x,1.72,z,{c:iron,bevel:.012});b.box(.095,.2,.095,x,1.35,z,{c:amb})}}
  vault(b,2.56,1.44,0,2.58,0,.32,.05,steel,9)
  for(const x of [-1.28,-.43,.43,1.28])vault(b,.1,1.5,x,2.58,0,.35,.08,amb,9)
  for(const z of [-.71,.71])b.box(2.66,.08,.07,0,2.6,z,{c:iron,bevel:.015})
  rod(b,[-1.2,2.5,-.6],[1.2,2.5,-.6],.028,pink,6)
  for(const x of [-.6,.6]){bulk(b,x,2.4,-.62,.07)}
 }}
}

const PARTS=['bin','bin1','bench','perch','lamp','pendant','sconce','planter','tree','rail','railpost','queue','stall']
const HUNG=new Set(['pendant','sconce'])
for(const k of LAND_KEYS_A){const fam=F[k](LANDS[k]);for(const p of PARTS)define(p+'_'+k,b=>fam[p](b),HUNG.has(p)?{ground:false}:{})}

// Review layout: one row per land, 8 m apart, west half and east half. A plain 1.7 m figure stands in each half.
export function sheet(){
 define('sheet_figure',b=>{b.lathe([[.18,0],[.2,.5],[.24,1.1],[.14,1.38],[0,1.4]],0,0,0,{n:8,c:'#8d8d99'});b.ball(.16,0,1.54,0,{c:'#b4b4bf'})})
 define('sheet_wall',b=>b.box(.8,1,.06,0,0,.03,{c:'#6b5a86'}),{ground:false})
 define('sheet_beam',b=>b.box(1.2,.06,.5,0,.03,0,{c:'#6b5a86'}),{ground:false})
 define('sheet_back',b=>b.box(23,4.2,.1,0,2.1,0,{c:'#8d7aa6'}),{ground:false})
 LAND_KEYS_A.forEach((k,i)=>{const z=i*14,P=(n,x,y=0,dz=0,a=0)=>place(n+'_'+k,'0',x,y,z+dz,a)
  place('sheet_back','0',0,0,z+3)
  P('bin',-9.6);P('bin1',-8.2);P('bench',-6.4);P('perch',-4.8);P('lamp',-4);P('planter',-2.2);P('tree',-.3)
  place('sheet_figure','0',-5.3,0,z+.2)
  place('sheet_beam','0',2.1,3.3,z);P('pendant',2.1,3.3);place('sheet_wall','0',3.4,2,z);P('sconce',3.4,2)
  P('rail',5);P('railpost',6);P('queue',2,0,-.5)
  P('stall',8.6);place('sheet_figure','0',6.7,0,z)
 })
}
