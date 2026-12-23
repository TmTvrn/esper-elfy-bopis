// Street furniture of Star Post at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {shade,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {disc,flat,rod,curl,gem,star,leaf,openFlap,sorting,cartBase} from './kit.mjs'

export function starFurniture(L){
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
  shade(b,0,0,0,[[.31,-1.02],[.27,-.8],[.09,-.58]],[teal,gold],glow,{up:-.63,r:.11,n:10})     // the light sits high up in the hood
  flat(b,.31,.022,0,-1.02,0,{c:gold,n:10})
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2;gem(b,.03,.06,cos(a)*.31,-1.08,sin(a)*.31,{c:cream})}
 },
 sconce(b){
  b.box(.14,.42,.035,0,-.04,-.018,{c:teal,bevel:.012});star(b,0,-.14,-.05,.09,.02,gold)
  b.lathe([[0,-.04],[.08,0],[.14,.08],[.16,.14]],0,0,-.17,{n:8,c:[bronze,gold],arc:tau})
  rod(b,[0,0,-.02],[0,-.01,-.17],.025,gold)
  b.lathe([[0,.05],[.1,.05]],0,0,-.17,{n:8,c:glow,glow:true,rx:PI})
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
