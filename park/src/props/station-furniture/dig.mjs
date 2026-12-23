// Street furniture of the Diggings at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {shade,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {HOLE,HOLE,disc,flat,rod,curl,crystal,leaf,openFlap,sorting,cartBase} from './kit.mjs'

export function digFurniture(L){
 const [bz,bzd]=L.metal,[wood,wood2]=L.seat,[dk,pur,lilac]=L.wall,glow=L.glow,teal=L.pop,[lf,bloom,peach]=L.leaf,iron='#4a3a48',agate=['#6b43a5','#c98bff','#f0d4c8','#ff9e6b','#8a4fb8']
 const rock=(b,x,y,z,r,s,c,ry=0)=>b.ball(r,x,y,z,{c,detail:0,s,ry})
 // Lantern hanging from the point (x,y,z).
 const lantern=(b,x,y,z,s=1,hat=true)=>{rod(b,[x,y,z],[x,y-.07*s,z],.015*s,bz,3)
  if(hat){const w=Math.min(1.35,.36/s/.2);shade(b,x,y,z,[[.2*w*s,-.38*s],[.16*w*s,-.2*s],[.05*s,-.06*s]],[wood,bz],glow,{n:8,up:-.12*s,r:.06*s});flat(b,.2*w*s,.014*s,x,y-.38*s,z,{c:bz,n:8});b.box(.05*s,.12*s,.05*s,x,y-.13*s,z-.13*s,{c:iron});return}
  b.lathe([[.14*s,-.14*s],[.04*s,-.07*s],[0,-.06*s]],x,y,z,{n:6,c:bz})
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
  lantern(b,.47,3.06,0,1.15,false)
  cluster(b,-.13,.05,-.1,.6,teal,'#a8fff0')
 },
 pendant(b){
  b.box(.5,.1,.14,0,-.05,0,{c:wood,bevel:.02});for(const x of [-.18,.18])b.box(.05,.13,.17,x,-.05,0,{c:iron})
  for(let i=0;i<4;i++)b.ring(.04,.01,0,-.14-i*.065,0,{c:bz,n:6,m:3,ry:i%2*PI/2})
  lantern(b,0,-.38,0,1.9)
  for(const [x,l] of [[-.2,.34],[.2,.46]]){rod(b,[x,-.1,0],[x,-l,0],.006,iron,3);crystal(b,x,-l,0,.045,.2,x<0?teal:lilac,{rz:PI})}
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
