// Street furniture of Tide at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {shade,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {disc,flat,rod,curl,gem,leaf,openRound,sorting,cartBase} from './kit.mjs'

export function tideFurniture(L){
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
  shade(b,.4,2.96,0,[[.2,-.26],[.17,-.08],[.03,.12]],[pink,teal],glow,{up:.0,r:.07})                 // a bell flower: the light sits deep in the cup
  for(let i=0;i<5;i++){const a=tau*i/5;leaf(b,[.4+cos(a)*.17,2.84,sin(a)*.17],[.4+cos(a)*.27,2.64,sin(a)*.27],.085,pink,0)}
  leaf(b,[.02,1.2,0],[.34,1.55,-.05],.09,lf2);leaf(b,[0,1.75,0],[-.3,2.05,.05],.08,lf)
 },
 pendant(b){
  disc(b,.01,.01,0,0,0,{c:bronze,n:3});b.lathe([[.1,-.05],[.03,0]],0,0,0,{n:8,c:gold})
  rod(b,[0,-.03,0],[0,-.55,0],.016,gold)
  shade(b,0,0,0,[[.34,-1],[.3,-.76],[.08,-.54]],[pink,teal],glow,{up:-.62,r:.13});flat(b,.34,.018,0,-1,0,{c:gold,n:8})
  for(let i=0;i<6;i++){const a=tau*i/6;leaf(b,[cos(a)*.31,-.9,sin(a)*.31],[cos(a)*.42,-1.14,sin(a)*.42],.1,i%2?pink:teal,0)
   if(i%2)gem(b,.03,.055,cos(a)*.34,-1.07,sin(a)*.34,{c:'#8fe8f0'})}
 },
 sconce(b){
  b.slab([[-.07,-.22],[.07,-.22],[.19,0],[.16,.16],[0,.24],[-.16,.16],[-.19,0]],.04,0,0,-.02,{c:bronze,bevel:.008})
  curl(b,[[0,-.18,-.04],[0,-.2,-.18],[0,-.1,-.23]],.022,gold,8)
  shade(b,0,.05,-.22,[[.13,-.12],[.11,0],[.02,.1]],[pink,gold],glow,{up:.04,r:.05})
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
