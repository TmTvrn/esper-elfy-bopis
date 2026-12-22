// The Post Office and Collect: the self-pay ring, the helper's post, the send-home desk, the guest care hatch, wall bodies.
import {mix,PI,tau,sin,cos} from './kit.mjs'
import {hero} from './land-loop.mjs'
import {ctx} from '../model.mjs'
const Y=.08, INK='#1b1633', TEAL='#157a80', DEEP='#0d4a54', GOLD='#f0bd55', DIM='#94642a', CREAM='#fff2d4', MINT='#5cf0e4', WARM='#ffe39a', ROSE='#ff5c8a'
const star=(b,r,x,y,z,o={})=>{const P=[];for(let i=0;i<16;i++){const a=i*PI/8,q=i%4===0?r:i%2===0?r*.55:r*.24;P.push([q*sin(a),q*cos(a)])}b.slab(P,o.d||.03,x,y,z,o)}

function payPoint(b,low){
 const h=low?.78:.98
 b.chamfer(.5,.12,.44,0,.06,0,{c:INK,r:.03});b.chamfer(.4,h-.12,.34,0,.12+(h-.12)/2,.02,{c:[DEEP,TEAL],r:.05,top:[.86,.9]})
 b.box(.02,h-.4,.02,-.14,h/2+.02,-.17,{c:GOLD});b.box(.02,h-.4,.02,.14,h/2+.02,-.17,{c:GOLD});star(b,.09,0,h*.55,-.175,{c:GOLD})
 b.chamfer(.6,.07,.52,0,h+.02,-.04,{c:GOLD,r:.02});b.chamfer(.54,.05,.46,0,h+.065,-.04,{c:INK,r:.015})
 b.box(.2,.012,.24,-.13,h+.096,-.08,{c:MINT,glow:true});b.box(.17,.02,.2,.15,h+.1,-.08,{c:'#3a3358'})
 b.chamfer(.12,.2,.1,.15,h+.19,.06,{c:ROSE,r:.02});b.box(.07,.03,.01,.15,h+.22,.005,{c:'#fff',glow:true})
 b.at(0,h+.42,.17,0,()=>{
   b.chamfer(.52,.4,.07,0,0,0,{c:GOLD,r:.03,rx:.28});b.box(.45,.33,.012,0,.012,-.042,{c:'#123a5e',glow:true,rx:.28})
   for(let i=0;i<3;i++){b.box(.2,.03,.008,-.09,.1-.07*i,-.058+.02*i-.015,{c:[WARM,CREAM,MINT][i],glow:true,rx:.28});b.box(.07,.03,.008,.15,.1-.07*i,-.073+.02*i,{c:CREAM,glow:true,rx:.28})}
   b.box(.36,.06,.01,0,-.115,-.015,{c:'#3fd07a',glow:true,rx:.28})
 })
 b.box(.05,.3,.05,0,h+.2,.2,{c:DIM});b.cyl(.015,.5,.24,h+.32,.2,{c:DIM,n:5});b.ball(.045,.24,h+.6,.2,{c:'#7bff9a',glow:true})
 b.box(.1,.05,.03,-.2,h*.82,-.18,{c:CREAM});b.box(.08,.11,.004,-.2,h*.82-.07,-.2,{c:'#fffaf0'})
}
function ring(b){
 b.at(-17.3,Y,6.2,0,()=>{
   b.lathe([[1.06,0],[1.06,.05],[1.0,.09],[.4,.09]],0,0,0,{c:DIM,n:16});b.ring(1.02,.022,0,.09,0,{c:WARM,glow:true,rx:PI/2,n:24,m:4})
   b.lathe([[.36,.05],[.36,.3],[.26,.4],[.22,1.6],[.3,1.75],[.24,1.85],[.2,2.55],[.34,2.7]],0,0,0,{c:[DEEP,TEAL],n:8})
   for(let i=0;i<8;i++){const a=i*tau/8+PI/8;b.box(.03,1.05,.03,.25*cos(a),1.0,.25*sin(a),{c:GOLD})}
   for(const y of [.42,1.68,1.86,2.6])b.ring(y===1.68?.3:.25,.03,0,y,0,{c:GOLD,rx:PI/2,n:12,m:4})
   b.around(4,i=>b.at(0,0,-.62,0,()=>payPoint(b,i===1)))
   // canopy: a lit eight-point star under a brass disc
   b.lathe([[.3,2.68],[1.12,2.78],[1.16,2.86],[1.1,2.94],[.2,3.06]],0,0,0,{c:TEAL,n:16});b.ring(1.14,.035,0,2.86,0,{c:GOLD,rx:PI/2,n:24,m:5})
   for(let i=0;i<8;i++){const a=i*tau/8;b.ball(.06,.78*cos(a),2.71,.78*sin(a),{c:WARM,glow:true});b.box(.5,.02,.05,.55*cos(a+PI/8),2.735,.55*sin(a+PI/8),{c:GOLD,ry:-(a+PI/8)*-1})}
   b.ball(.17,0,3.17,0,{c:WARM,glow:true});b.ring(.3,.018,0,3.17,0,{c:GOLD,rx:1.2,n:18,m:4})
 })
 // Helper's post.
 b.at(-20.15,Y,5.6,0,()=>{b.chamfer(.5,.08,.5,0,.04,0,{c:DIM,r:.02});b.chamfer(.4,.9,.36,0,.5,0,{c:[DEEP,TEAL],r:.05});b.chamfer(.54,.06,.48,0,1,0,{c:GOLD,r:.02,rx:.12});star(b,.12,0,.6,-.19,{c:GOLD})
   b.box(.24,.02,.17,.04,1.05,0,{c:'#123a5e',glow:true,rx:.12});b.cyl(.02,.75,-.2,1.4,.15,{c:DIM,n:6});b.ball(.1,-.2,1.84,.15,{c:'#7bff9a',glow:true})})
}
function sendHome(b){
 // Counter to the south, pigeonholes behind it, a glass tube that takes the parcel up and away.
 b.at(-15.5,Y,14.65,0,()=>{
   b.box(5,3.25,.34,0,1.63,.45,{c:[DEEP,'#0f5a64'],bevel:.04});b.box(5.1,.12,.44,0,3.28,.44,{c:GOLD,bevel:.03});b.box(5.1,.1,.44,0,.05,.44,{c:INK})
   b.chamfer(4.9,.85,.55,0,.5,-.33,{c:[DEEP,TEAL],r:.05});b.box(4.9,.08,.5,0,.05,-.3,{c:INK});b.chamfer(5,.07,.68,0,.96,-.32,{c:GOLD,r:.02});b.chamfer(4.9,.04,.6,0,1.01,-.32,{c:'#3b2554',r:.015})
   for(let i=0;i<9;i++){b.box(.02,.62,.02,-2.2+i*.55,.5,-.615,{c:GOLD});if(i<8)star(b,.12,-1.925+i*.55,.52,-.615,{c:i%2?ROSE:GOLD})}
   b.box(4.8,.025,.02,0,.88,-.62,{c:WARM,glow:true})
   for(let i=0;i<8;i++)for(let j=0;j<3;j++){
     const x=-2.05+i*.5,y=1.42+j*.42;if(i>5)continue
     b.box(.45,.37,.02,x,y,.265,{c:INK});b.box(.47,.03,.06,x,y-.2,.25,{c:GOLD});b.box(.025,.42,.06,x-.25,y,.25,{c:DIM})
     const k=(i*7+j*5)%6,c=[ROSE,'#2fd6c4','#ffcf3a','#7a5cff','#ff8a3a','#4aa8ff'][k];if((i+j*3)%5){b.chamfer(.3,.18+.03*(k%3),.1,x,y-.08,.23,{c,r:.015});b.box(.035,.2+.03*(k%3),.11,x,y-.075,.225,{c:CREAM})}
   }
   b.box(3.1,.34,.06,-.8,2.8,.24,{c:INK})
   for(let i=0;i<5;i++)b.cyl(.06,.6,1.1,1.42+i*.16,.18,{c:[ROSE,'#2fd6c4','#ffcf3a','#7a5cff','#ff8a3a'][i],n:8,rz:PI/2})
   b.at(1.95,0,.02,0,()=>{b.cyl(.3,.2,0,1.12,-.2,{c:GOLD,n:14});b.cyl(.25,3.4,0,2.9,-.2,{c:'#a8f4ff',glass:true,n:14,open:true});for(const y of [1.25,2.2,3.2])b.ring(.27,.035,0,y,-.2,{c:GOLD,rx:PI/2,n:16,m:5});b.chamfer(.26,.2,.26,0,1.9,-.2,{c:ROSE,r:.02});b.box(.27,.03,.27,0,1.9,-.2,{c:CREAM});b.ball(.05,0,1.18,-.2,{c:MINT,glow:true})})
   b.chamfer(.4,.1,.32,-1.7,1.08,-.35,{c:DIM,r:.02});b.box(.34,.02,.28,-1.7,1.14,-.35,{c:CREAM});b.chamfer(.3,.22,.24,-1.7,1.27,-.35,{c:'#c98b56',r:.01});b.box(.05,.225,.245,-1.7,1.27,-.35,{c:MINT})
   b.chamfer(.5,.12,.3,-.4,1.09,-.35,{c:'#7a5cff',r:.02});for(let i=0;i<3;i++)b.ring(.05,.022,.35+i*.14,1.055,-.4,{c:[ROSE,GOLD,MINT][i],rx:PI/2,n:10,m:4})
   for(const s of [-1,1]){b.cyl(.03,.3,s*2.3,3.45,.3,{c:GOLD,n:6});star(b,.22,s*2.3,3.6,.3,{c:WARM,glow:true})}
 })
}
function collect(b){
 // Wall bodies behind the shop windows of the Keel and round Collect.
 b.box(3.2,5,4.9,-5.33,2.55,8.9,{c:['#2f2350','#3d2e66']})
 b.box(.5,5,5.2,3.95,2.55,8.75,{c:['#0d4a54','#157a80']})
 b.box(4.1,3.9,.14,6.3,2,7.8,{c:DEEP});b.box(.1,3.6,1.85,12.66,1.85,6.95,{c:[DEEP,TEAL]})
 for(const z of [6.05,7.85])b.box(.2,3.6,.12,12.66,1.85,z,{c:GOLD})
 // Guest care hatch: counter, folded shutter, awning light.
 b.at(10.5,Y,7.55,PI,()=>{
   b.chamfer(4.2,.9,.55,0,.47,.02,{c:[DEEP,TEAL],r:.05});b.box(4.2,.09,.6,0,.05,0,{c:INK});b.chamfer(4.3,.07,.76,0,.98,-.02,{c:GOLD,r:.02});b.chamfer(4.2,.04,.68,0,1.03,-.02,{c:'#3b2554',r:.015})
   for(let i=0;i<7;i++)star(b,.13,-1.8+i*.6,.52,-.27,{c:i%2?MINT:GOLD});b.box(4.1,.025,.02,0,.89,-.28,{c:WARM,glow:true})
   b.box(4.3,1.35,.34,0,2.95,.1,{c:[TEAL,DEEP],bevel:.05});b.box(4.4,.07,.5,0,2.28,.02,{c:GOLD,bevel:.02});b.box(4.1,.03,.05,0,2.23,-.12,{c:WARM,glow:true})
   for(let i=0;i<9;i++)b.slab([[-.24,0],[.24,0],[.24,-.18],[.12,-.28],[-.12,-.28],[-.24,-.18]],.04,-1.96+i*.49,2.28,-.3,{c:i%2?CREAM:ROSE,rx:-.25})
   for(const s of [-1,1])b.chamfer(.16,3.5,.4,s*2.1,1.75,.05,{c:[DIM,GOLD],r:.03})
   b.chamfer(.4,.28,.2,-1.3,1.19,0,{c:INK,r:.03});b.box(.33,.2,.01,-1.3,1.2,-.105,{c:'#123a5e',glow:true});b.lathe([[.1,0],[.1,.03],[.07,.08],[.02,.1]],.4,1.05,-.15,{c:GOLD,n:10});b.chamfer(.5,.2,.35,1.35,1.15,0,{c:'#ff8a3a',r:.03})
 })
}
export function frontPost(){
 hero('Post Office · self pay','props0',ring);hero('Post Office · send home','props0',sendHome);hero('Collect · walls and hatch','props0',collect)
 ctx.group('props0');const {sign}=ctx
 sign('SEND IT HOME',-16.3,Y+2.8,14.85,2.9,.28,'#1b1633',0,'#ffe39a')
 sign('GUEST CARE',10.5,Y+3.0,7.84,2.9,.5,'#0d4a54',PI,'#ffe39a')
 for(const [x,z,a] of [[-17.3,5.02,0],[-17.3,7.38,PI],[-18.48,6.2,-PI/2],[-16.12,6.2,PI/2]])sign('PAY HERE',x,Y+2.86,z,1.05,.2,'#1b1633',a,'#7bffb0')
 sign('LOCKERS 1 TO 30',4.24,2.75,9.7,2.6,.4,'#1b1633',PI/2,'#ffe39a')
}
