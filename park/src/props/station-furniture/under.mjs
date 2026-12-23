// Street furniture of the Underway at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {shade,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {disc,flat,rod,curl,leaf,vault,pips,openSlot,sorting,cartBase} from './kit.mjs'

export function underFurniture(L){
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
  b.box(.6,.03,.14,0,-.875,0,{c:glow,glow:true});for(const z of [-.15,.15])b.box(.78,.24,.025,0,-.95,z,{c:steel})
  for(const x of [-.17,0,.17])b.box(.02,.15,.28,x,-.985,0,{c:amb})
  for(const x of [-.37,.37])b.box(.08,.24,.26,x,-.95,0,{c:iron,bevel:.025})
 },
 sconce(b){
  b.slab(Array.from({length:8},(_,i)=>[cos(PI/8+i*PI/4)*.2,sin(PI/8+i*PI/4)*.2]),.04,0,0,-.02,{c:amb,bevel:.006})
  disc(b,.14,.1,0,0,-.08,{c:iron,n:12});shade(b,0,.04,-.19,[[.15,-.16],[.13,.02],[.05,.1]],[amb,iron],glow,{n:10,up:.05,r:.06})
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
