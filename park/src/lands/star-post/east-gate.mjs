// East Gate: the claim desk and its hatch, two staffed tills, two pay posts and the arch out to the Rail.
import {LANDS} from '../../style/lands.mjs'
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {define,place} from '../../core/prop-kit.mjs'
import {hero,lean} from '../../core/lean-builder-flat.mjs'
const TE='#157a80',TE1='#0d4a54',TE3='#4db3b0',[GO,GO2]=LANDS.star.metal,WARM='#ffe39a',PLUM='#362752',PLUM2='#6d5597',CORAL='#e0664e',AQ='#8effe6'
const star=(r,k=.42,n=8)=>Array.from({length:n*2},(_,i)=>{const t=PI/2+i*PI/n,q=i%2?r*k:r;return [q*cos(t),q*sin(t)]})
const parcel=(b,x,y,z,w,h,d,c,ry=0)=>b.at(x,y,z,ry,()=>{b.chamfer(w,h,d,0,h/2,0,{c:[mix(c,'#3a2038',.25),c],r:.012});b.box(w+.004,.03,d*.22,0,h-.012,0,{c:'#ffe9c0'});b.box(.1,.07,.01,w*.18,h*.55,-d/2-.004,{c:'#fff6e0'});b.box(.05,.02,.012,w*.18,h*.6,-d/2-.006,{c:CORAL})})
const BOX=['#c98a52','#d9a066','#b5734a','#7a5fae','#2f8f94']
// Counter with its public side at +z back; draw it facing the guests (north), so callers turn it by PI.
function body(b,w,d){
 b.chamfer(w,.14,d,0,.07,0,{c:[TE1,'#0a333a'],r:.03});b.chamfer(w-.06,.84,d-.1,0,.55,0,{c:[TE1,TE],r:.05});b.chamfer(w+.1,.07,d+.08,0,1.0,0,{c:[PLUM,PLUM2],r:.03});b.box(w+.12,.025,d+.1,0,.955,0,{c:GO})
 const n=Math.max(1,Math.round(w/.55));for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n;b.slab([[-.2,0],[.2,0],[.2,.4],[0,.56],[-.2,.4]],.03,x,.24,-d/2+.03,{c:[TE,TE3]});b.slab(star(.12),.035,x,.5,-d/2+.0,{c:i%2?GO:WARM,glow:i%2===0})}
 b.box(w-.1,.03,.02,0,.17,-d/2+.0,{c:WARM,glow:true})
}
const screen=(b,x,y,z,a,w=.34,h=.24)=>b.at(x,y,z,a,()=>{b.bar([[0,-.24,.03],[0,0,.03]],.02,{c:GO2,n:6,smooth:false});b.chamfer(w,h,.035,0,0,0,{c:'#1b1830',r:.01});b.box(w-.04,h-.04,.01,0,0,-.02,{c:['#0f5f68','#49d6cf'],glow:true});for(let i=0;i<3;i++)b.box((w-.12)*(1-.25*i),.018,.01,-.03*i,.05-.05*i,-.027,{c:'#fff6da',glow:true})})
define('north_till',b=>{lean(b);
 body(b,1.5,.8)
 b.box(.62,.02,.5,.25,1.04,-.02,{c:'#1b1830'});for(let i=0;i<6;i++)b.box(.56,.015,.05,.25,1.055,-.22+i*.08,{c:'#5a5478'});b.box(.3,.02,.2,-.18,1.05,-.05,{c:AQ,glow:true})
 screen(b,-.48,1.36,.12,PI);screen(b,-.48,1.34,-.06,0,.24,.18)
 b.chamfer(.12,.18,.07,-.1,1.12,-.3,{c:'#2a2440',rx:-.5,r:.01});b.box(.08,.06,.01,-.1,1.16,-.335,{c:AQ,glow:true,rx:-.5})
 // bag stand and folded paper bags
 b.bar([[.62,1.03,.25],[.62,1.5,.25],[.62,1.5,-.12]],.015,{c:GO,n:5,smooth:false});b.box(.3,.34,.2,.6,1.21,.02,{c:['#c98a52','#e8b478']});b.slab(star(.07),.01,.6,1.24,-.09,{c:CORAL})
 for(let i=0;i<4;i++)b.box(.26,.02,.34,.6,.6+.02*i,.3,{c:'#d9a066'})
 // small things to add at the last minute, on two stepped trays
 for(let j=0;j<2;j++){b.box(.7,.03,.14,-.33,.42+.24*j,-.5+.05*j,{c:GO});for(let i=0;i<5;i++)b.ball(.055,-.6+i*.135,.49+.24*j,-.5+.05*j,{c:[CORAL,'#ffd24a',TE3,'#b49ae0','#ff9ab4'][(i+j*2)%5],detail:0,s:[1,1.25,1]})}
})
define('north_selfpay',b=>{lean(b);b.lathe([[.3,0],[.28,.05],[.1,.12],[.09,.8],[.16,.9]],0,0,0,{c:[TE1,TE],n:8});b.chamfer(.62,.08,.46,0,.93,0,{c:[PLUM,PLUM2]});b.box(.3,.015,.24,-.08,.98,-.04,{c:AQ,glow:true});b.bar([[.0,.95,.17],[.0,1.6,.17]],.035,{c:GO,n:6,smooth:false})
 b.at(0,1.42,.1,0,()=>{b.chamfer(.42,.54,.06,0,0,0,{c:'#1b1830',r:.02,rx:.12});b.box(.36,.46,.01,0,0,-.037,{c:['#0f5f68','#49d6cf'],glow:true,rx:.12});b.slab(star(.08),.01,0,.09,-.05,{c:'#fff6da',glow:true});b.box(.22,.05,.01,0,-.12,-.045,{c:'#ffd24a',glow:true,rx:.12})})
 b.chamfer(.1,.16,.06,.24,1.02,-.12,{c:'#2a2440',rx:-.5});b.ball(.07,0,1.78,.17,{c:'#8ee05a',glow:true,detail:1});b.cyl(.075,.03,0,1.7,.17,{c:GO,n:8})})
function claim(b){
 b.at(28.3,.08,17.45,PI,()=>{body(b,2.6,.8);screen(b,-.85,1.36,.1,PI);b.box(.3,.02,.2,.1,1.05,-.1,{c:AQ,glow:true})
  parcel(b,.75,1.035,.02,.46,.3,.34,BOX[0],.15);parcel(b,.72,1.335,.02,.3,.2,.24,BOX[3],-.2);parcel(b,.2,1.035,.18,.26,.16,.22,BOX[4],.4)
  b.lathe([[.1,0],[.1,.02],[.07,.08],[.02,.1],[.02,.13],[.001,.13]],-.4,1.035,-.2,{c:[GO2,GO],n:10})})
 // Wall with the hatch: shelves of ready orders glow behind an open roller.
 b.at(31.05,.08,14.97,PI,()=>{
  b.box(3.1,1.05,.16,0,.52,0,{c:[TE1,TE]});b.box(3.1,2.5,.16,0,3.75,0,{c:[TE,TE1]});for(const s of [-1,1])b.box(.35,1.5,.16,s*1.375,1.8,0,{c:TE})
  b.chamfer(2.7,.1,.5,0,1.06,-.14,{c:[GO2,GO]});b.box(2.4,.1,.1,0,2.5,-.1,{c:GO});for(let i=0;i<5;i++)b.box(2.38,.05,.05,0,2.42-i*.055,-.06,{c:i%2?PLUM2:PLUM})
  b.box(2.4,.04,.05,0,2.08,.1,{c:WARM,glow:true})
  b.box(2.5,1.9,.05,0,1.7,.62,{c:[PLUM,'#4a3568']});for(const y of [1.02,1.42,1.82])b.box(2.4,.04,.42,0,y,.38,{c:GO2})
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)if((i*5+j*3)%7)parcel(b,-1+i*.4,1.04+j*.4,.36,.3-.03*(i%3),.2+.05*((i+j)%3),.28,BOX[(i*2+j)%5],(i%3-1)*.08)
  // winged star over the hatch
  b.slab(star(.42),.09,0,3.35,-.13,{c:[GO2,GO],bevel:.02});b.slab(star(.24),.06,0,3.35,-.2,{c:WARM,glow:true});for(const s of [-1,1])for(let i=0;i<4;i++)b.slab([[0,-.05],[s*(.95-.16*i),.12-.0*i],[s*(.88-.16*i),-.02],[0,-.14]],.06,s*.36,3.5-.15*i,-.1,{c:[TE3,i%2?GO:TE3]})
  for(const y of [2.72,4.3])b.box(3.1,.07,.22,0,y,-.02,{c:GO});for(let i=0;i<9;i++)b.cyl(.05,.05,-1.3+i*.325,4.5,-.1,{c:WARM,glow:true,n:8,rx:PI/2})
 },[.453,1,1])
 // Beside it, an open way for the crew between the desk and the lift hall.
 b.at(29.475,.08,14.97,PI,()=>{for(const s of [-1,1])b.box(.1,2.5,.24,s*.8,1.25,0,{c:GO,bevel:.02});b.box(1.7,.12,.26,0,2.54,0,{c:GO,bevel:.02});b.box(1.75,2.4,.16,0,3.8,0,{c:[TE,TE1]});b.box(1.45,.025,.04,0,2.46,-.1,{c:WARM,glow:true});b.box(1.35,.02,.5,0,.012,0,{c:'#ff9a3a'})})
 // Order board above the queue: number, name initial, ready light
 b.at(28.3,3.05,16.9,PI,()=>{b.chamfer(2.3,.62,.1,0,0,0,{c:[PLUM,PLUM2]});b.box(2.2,.52,.02,0,0,-.055,{c:'#17142c'});for(let i=0;i<4;i++){b.box(.34,.06,.01,-.8+i*.54,.13,-.07,{c:WARM,glow:true});b.box(.26,.05,.01,-.84+i*.54,-.02,-.07,{c:i<2?AQ:'#7d62ad',glow:true});b.ball(.045,-.8+i*.54,-.16,-.07,{c:i<2?'#8ee05a':'#ff8a3c',glow:true,detail:0,s:[1,1,.3]})}for(const s of [-1,1])b.bar([[s*1,.3,0],[s*1,2,0]],.018,{c:GO,n:5,smooth:false})})
}
function arch(b){
 // Way out to the Rail: stepped jambs, a sunrise of blades and a round of platform lamps.
 b.at(39.72,.08,18,-PI/2,()=>{   // centred on the door in the outer wall, between its pillars at z 15 and 21
  for(const s of [-1,1]){for(const [x,w,h,c] of [[2.65,.5,3.2,TE],[3.05,.4,3.7,TE1],[3.4,.35,4.2,TE]])b.chamfer(w,h,.5,s*x,h/2,0,{c:[TE1,c],r:.04});b.chamfer(1.4,.3,.62,s*3,.15,0,{c:[GO2,GO]});b.box(.05,2.7,.04,s*2.65,1.7,-.27,{c:WARM,glow:true});b.chamfer(.6,.12,.6,s*2.65,3.24,0,{c:GO})}
  b.box(5.6,.35,.45,0,3.45,0,{c:[TE1,TE]});b.box(5.6,.05,.5,0,3.28,0,{c:GO})
  for(let i=0;i<13;i++){const t=PI*(i+.5)/13;b.slab([[.62,-.05],[i%2?1.45:1.75,-.1],[i%2?1.45:1.75,.1],[.62,.05]],.1,0,3.62,-.05,{c:i%2?TE3:GO,rz:t})}
  b.cyl(.6,.2,0,3.62,-.08,{c:[GO2,GO],n:20,rx:PI/2});b.cyl(.5,.05,0,3.62,-.2,{c:PLUM,n:20,rx:PI/2})
  // a train head-on: one round face, two lamps
  b.chamfer(.52,.5,.06,0,3.62,-.24,{c:[CORAL,'#ffb45e'],r:.02});b.box(.38,.16,.02,0,3.72,-.28,{c:'#8effe6',glow:true});for(const s of [-1,1])b.ball(.05,s*.16,3.5,-.28,{c:WARM,glow:true,detail:0})
  for(let i=0;i<11;i++)b.ball(.055,-2.5+i*.5,3.45,-.26,{c:WARM,glow:true,detail:0})
 })
}
export function gate(){
 hero('East Gate · claim desk','shell0',claim);hero('East Gate · Rail arch','shell0',arch)
 for(const x of [31.15,33.35])place('north_till','0',x,.08,17.45,PI)
 for(const x of [35.05,36.25])place('north_selfpay','0',x,.08,17.5,PI)
}
