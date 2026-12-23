// Street furniture of the Switchyard at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {mix,shade,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {disc,flat,rod,curl,leaf,vault,arch,openRound,sorting,cartBase} from './kit.mjs'

export function yardFurniture(L){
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
  for(const s of [1,-1]){disc(b,.2,.05,0,2.96,-s*.04,{c:teal,n:10});disc(b,.165,.03,0,2.96,-s*.075,{c:mix(glow,'#5a2a14',.62),n:10,glow:true})}
   for(const s of [-1,1])b.box(.2,.014,.13,s*.12,2.674,0,{c:glow,glow:true});for(const z of [-.085,.085])b.box(.7,.13,.02,0,2.66,z,{c:teald})
  b.box(.05,.06,.05,0,3.34,0,{c:teald})
  lens(b,0,2.35,-.07,.065,lime,false)
  rod(b,[0,2.1,0],[.4,2.1,0],.015,teald,4);flags(b,.07,.42,2.09,0,3)
 },
 pendant(b){
  b.cyl(.09,.05,0,-.025,0,{c:teald,n:8});rod(b,[0,-.03,0],[0,-.62,0],.022,iron,5)
  b.ring(.38,.05,0,-.9,0,{c:teal,n:14,m:5,rx:PI/2});shade(b,0,0,0,[[.37,-1.14],[.35,-.92],[.12,-.66]],[clay,mustard],glow,{up:-.72,r:.13,n:8})
  for(let i=0;i<4;i++){const a=i*PI/2;rod(b,[0,-.62,0],[cos(a)*.37,-.87,sin(a)*.37],.012,iron,4)}
  b.cyl(.13,.07,0,-.66,0,{c:red,n:8})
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
