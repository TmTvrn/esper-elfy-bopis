// Street furniture of the crew areas at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {mix,shade,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {disc,flat,rod,curl,pips,openFlap,sorting,cartBase} from './kit.mjs'

export function crewFurniture(L){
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
  shade(b,0,0,0,[[.31,2.9],[.27,3.1],[.14,3.24],[0,3.27]],org,glow,{n:10,up:3.17,r:.12});flat(b,.31,.022,0,2.9,0,{c:cream,n:10})
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2;rod(b,[cos(a)*.13,2.8,sin(a)*.13],[cos(a)*.24,3.08,sin(a)*.24],.018,blue,4)}
  soft(b,.24,.3,.06,0,2.3,-.09,org);num(b,2,0,2.3,-.13,.09)
 },
 pendant(b){
  b.cyl(.12,.06,0,-.03,0,{c:blue,n:10});rod(b,[0,-.05,0],[0,-.7,0],.03,blue,6);b.cyl(.055,.09,0,-.35,0,{c:yel,n:8})
  shade(b,0,0,0,[[.4,-1.12],[.38,-.9],[.22,-.72],[.06,-.66]],org,glow,{n:12,up:-.72,r:.17});flat(b,.4,.03,0,-1.12,0,{c:rub,n:12})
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
