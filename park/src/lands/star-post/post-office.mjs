// The Post Office and Collect: the self-pay ring, the helper's post, the send-home desk, the guest care hatch, wall bodies.
import {LANDS} from '../../style/lands.mjs'
import * as T from 'three'
import {builder,solid,lit,mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {every} from '../../core/clock.mjs'
import {hero} from '../loop.mjs'
import {ctx} from '../../core/scene-context.mjs'
const Y=.08, INK='#1b1633', TEAL='#157a80', DEEP='#0d4a54', [GOLD,DIM]=LANDS.star.metal, CREAM='#fff2d4', MINT='#5cf0e4', WARM='#ffe39a', ROSE='#ff5c8a'
export const star=(b,r,x,y,z,o={})=>{const P=[];for(let i=0;i<16;i++){const a=i*PI/8,q=i%4===0?r:i%2===0?r*.55:r*.24;P.push([q*sin(a),q*cos(a)])}b.slab(P,o.d||.03,x,y,z,o)}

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
 b.box(3,1.4,4.7,-5.33,.75,8.9,{c:'#1a1430'})   // solid all through: the works of the parcel lift, nobody walks in there
 b.box(.5,5,5.2,3.95,2.55,8.75,{c:['#0d4a54','#157a80']})
 b.box(4.1,5,.14,6.3,2.55,7.8,{c:DEEP});b.box(.1,5,1.4,12.06,2.55,7.2,{c:[DEEP,TEAL]})
 for(const z of [6.5,7.85])b.box(.2,5,.12,12.06,2.55,z,{c:GOLD})
 // Behind Comet Capsules: the comet itself flies over the shelf and points the way in. The shelf gets a finished end.
 b.at(-6.93,Y,8.9,-PI/2,()=>{
   const W=4.84,NIGHT=['#1c1d50','#43338f']
   b.box(W,.32,.07,0,.16,-.02,{c:INK});b.box(W,.05,.1,0,.345,-.03,{c:GOLD,bevel:.012});b.box(W,2.3,.03,0,3.54,-.01,{c:NIGHT})
   for(const y of [2.4,4.68])b.box(W,.07,.1,0,y,-.03,{c:GOLD,bevel:.016});for(const s of [-1,1])b.box(.07,2.3,.1,s*(W/2-.035),3.54,-.03,{c:GOLD,bevel:.016})
   const tail=(len,amp,turn,w,dy,c,z,glow)=>{const top=[],low=[];for(let i=0;i<=14;i++){const t=i/14,x=-1.4+len*t,y=3.72+dy*t+amp*sin(turn+t*4.2)*t,h=w*(1-t)*(.55+.45*sin(PI*Math.min(1,.35+t)));top.push([x,y+h]);low.unshift([x,y-h])}b.slab(top.concat(low),.03,0,0,z,{c,glow})}
   tail(3.55,.3,.4,.36,.42,ROSE,-.03);tail(3.62,.26,2.2,.3,-.5,'#1fb3ad',-.045);tail(3.3,.2,1.2,.25,.05,GOLD,-.06);tail(2.7,.16,1.2,.1,.05,CREAM,-.078,true)
   star(b,.66,-1.42,3.72,-.09,{c:GOLD,d:.05});b.at(-1.42,3.72,-.1,0,()=>star(b,.46,0,0,0,{c:MINT,d:.05,rz:PI/8}));b.ball(.25,-1.42,3.72,-.13,{c:CREAM,glow:true,detail:1,s:[1,1,.5]})
   for(const [x,y,r] of [[-2.1,4.38,.09],[-.75,4.42,.13],[.1,4.3,.06],[.75,4.44,.09],[1.95,2.72,.08],[-2.12,2.95,.12],[-.55,2.78,.07],[.35,2.7,.11],[-1.35,2.66,.06],[2.18,3.75,.07]])star(b,r,x,y,-.045,{c:r>.1?GOLD:CREAM,glow:r<.08})
   b.ball(.2,1.62,4.3,-.05,{c:['#7a5cff','#ff8fb0'],detail:1,s:[1,1,.4]});b.ring(.32,.022,1.62,4.3,-.07,{c:GOLD,rx:1.15,rz:.3,n:20,m:4})
   b.box(.62,1.56,.04,-1.99,1.32,-.015,{c:GOLD,bevel:.012});b.box(.54,1.48,.03,-1.99,1.32,-.035,{c:NIGHT});[.12,.17,.24].forEach((r,i)=>star(b,r,-1.99,.88+i*.44,-.06,{c:[MINT,ROSE,GOLD][i]}))
 })
 b.at(-7.41,Y,10.52,PI,()=>{
   b.box(.9,2.14,.05,0,1.07,0,{c:[DEEP,TEAL]});b.box(.9,.14,.07,0,.07,-.005,{c:INK});for(const y of [.17,2.12])b.box(.92,.05,.08,0,y,-.01,{c:GOLD,bevel:.012});for(const s of [-1,1])b.box(.05,1.95,.07,s*.435,1.14,-.01,{c:GOLD,bevel:.012})
   b.ring(.3,.02,0,1.35,-.035,{c:GOLD,n:20,m:4});star(b,.27,0,1.35,-.04,{c:MINT});b.ball(.075,0,1.35,-.06,{c:CREAM,glow:true,s:[1,1,.5]});for(const [x,y] of [[-.24,1.86],[.24,1.86],[-.24,.7],[.24,.7]])star(b,.06,x,y,-.03,{c:GOLD})
 })
 // Over that door, two of the Keel's portholes look out to the front hall.
 b.at(-5.33,Y,6.45,0,()=>{
   b.box(3.2,.1,.14,0,2.98,-.04,{c:GOLD,bevel:.02});b.box(3.2,.1,.14,0,4.82,-.04,{c:GOLD,bevel:.02});b.box(3.1,.02,.03,0,4.74,-.09,{c:WARM,glow:true})
   for(const [x,c] of [[-.85,MINT],[.85,WARM]]){b.cyl(.52,.05,x,3.9,-.02,{c:GOLD,n:18,rx:PI/2});b.cyl(.43,.06,x,3.9,-.03,{c,n:18,rx:PI/2,glow:true});b.ring(.47,.05,x,3.9,-.05,{c:GOLD,n:20,m:5});for(const r of [0,PI/2])b.box(.86,.045,.04,x,3.9,-.07,{c:GOLD,rz:r});for(let i=0;i<6;i++)b.ball(.035,x+.47*cos(i*PI/3+.5),3.9+.47*sin(i*PI/3+.5),-.1,{c:CREAM,detail:0})}
   b.slab([[0,.42],[.17,.05],[.14,-.16],[0,-.26],[-.14,-.16],[-.17,.05]],.05,0,3.88,-.04,{c:['#1fb3ad','#8ff5ea']});for(const s of [-1,1])b.slab([[0,-.12],[s*.34,.2],[s*.2,-.16],[0,-.3]],.04,0,3.72,-.03,{c:ROSE})
 })
 // The pier beside the Keel holds the parcel lift's works. A closed crew door in its south face says so.
 b.at(-4.42,Y,6.03,0,()=>{
   for(const s of [-1,1])b.box(.1,2.3,.1,s*.56,1.15,-.04,{c:GOLD,bevel:.02});b.box(1.22,.1,.12,0,2.33,-.04,{c:GOLD,bevel:.02});b.box(1.02,2.24,.04,0,1.14,-.02,{c:[DEEP,TEAL]})
   b.box(.8,.5,.02,0,.42,-.045,{c:GOLD});b.box(.74,.44,.02,0,.42,-.055,{c:DEEP});for(let i=0;i<4;i++)b.box(.62,.025,.03,0,.29+i*.09,-.065,{c:DIM,rx:.4})
   b.cyl(.19,.05,0,1.62,-.045,{c:GOLD,n:14,rx:PI/2});b.cyl(.15,.055,0,1.62,-.05,{c:'#ffd98f',n:14,rx:PI/2,glow:true});star(b,.12,0,1.62,-.085,{c:DEEP})
   b.bar([[.38,.92,-.05],[.38,.92,-.12],[.38,1.22,-.12],[.38,1.22,-.05]],.018,{c:GOLD,n:7});b.box(.1,.15,.03,-.4,1.12,-.05,{c:INK});b.box(.05,.05,.012,-.4,1.14,-.07,{c:MINT,glow:true})
   b.box(1.1,.02,.3,0,.012,-.2,{c:INK})
 })
 // Front of the Collect counter and the lit header over it, both facing the door.
 b.at(8.4,Y,3.7,-PI/2,()=>{
   b.box(5,.1,.06,0,.06,-.04,{c:INK});b.box(5.06,.06,.12,0,1.0,-.04,{c:GOLD,bevel:.02});b.box(4.9,.025,.02,0,.93,-.05,{c:WARM,glow:true});b.box(4.9,.03,.03,0,.17,-.03,{c:GOLD})
   for(const x of [-2.4,-.62,.62,2.4]){b.box(.07,.86,.05,x,.52,-.03,{c:GOLD});b.ball(.05,x,.98,-.09,{c:CREAM,detail:0})}
   for(const x of [-2.1,0,2.1])star(b,.2,x,.32,-.03,{c:x?MINT:GOLD})
   b.box(5,.95,.24,0,3.72,.3,{c:[DEEP,TEAL],bevel:.05});b.box(5.1,.08,.36,0,3.22,.28,{c:GOLD,bevel:.02});b.box(5.1,.08,.36,0,4.2,.28,{c:GOLD,bevel:.02});b.box(4.8,.03,.04,0,3.16,.14,{c:WARM,glow:true})
   for(const s of [-1,1]){b.bar([[s*2.3,4.24,.3],[s*2.3,5.1,.3]],.03,{c:DIM,n:6});star(b,.3,s*2.05,3.72,.15,{c:GOLD});star(b,.3,s*1.55,3.72,.15,{c:MINT})}
 })
 // Late post on the first aid side wall: pigeonholes for late, wrong and cancelled orders, with a label rail and a lamp bar.
 b.at(13.96,Y,3.52,-PI/2,()=>{
   b.box(2,2.5,.05,0,1.5,-.03,{c:INK});for(let i=0;i<=4;i++)b.box(.05,2.5,.3,-1+i*.5,1.5,-.16,{c:GOLD,bevel:.015});for(let j=0;j<=5;j++)b.box(2.04,.045,.32,0,.27+j*.49,-.17,{c:j%5?DEEP:GOLD,bevel:.012})
   for(let i=0;i<4;i++)for(let j=0;j<5;j++){const v=(i*7+j*11+i*j)%9,x=-.75+i*.5,y=.3+j*.49;b.box(.24,.06,.012,x,y+.4,-.33,{c:v%3?CREAM:MINT});if(v<2)continue
     const w=.2+.03*(v%4),h=.14+.035*(v%5),c=[ROSE,'#ffcf3a','#2fd6c4','#7a5cff','#ff8a3a','#5b7cff'][v%6];b.box(w,h,.22,x,y+h/2,-.17,{c,bevel:.015});b.box(.035,h+.006,.226,x,y+h/2,-.17,{c:CREAM});b.box(w+.005,.03,.226,x,y+h*.55,-.17,{c:CREAM})}
   b.box(2.1,.24,.34,0,2.92,-.17,{c:TEAL,bevel:.04});star(b,.17,0,2.92,-.35,{c:GOLD});b.box(1.85,.025,.05,0,2.78,-.3,{c:WARM,glow:true})
 })
 b.at(13.96,Y,5.75,-PI/2,()=>{ // coats and a trolley hook board by the switch
   b.box(1.3,.18,.05,0,1.75,-.03,{c:GOLD,bevel:.02});for(let i=0;i<4;i++)b.bar([[-.45+i*.3,1.75,-.05],[-.45+i*.3,1.7,-.14],[-.45+i*.3,1.77,-.17]],.014,{c:INK,n:5})
   for(const [x,c] of [[-.45,TEAL],[.15,ROSE]]){b.lathe([[.05,.62],[.13,.5],[.17,.05],[.19,0],[.01,0]],x,1.08,-.16,{c,n:8,s:[1,1,.55]});b.box(.05,.4,.02,x,1.35,-.27,{c:GOLD})}
 })
 // The rest of that wall: a poster over the coats, a chart to measure children against, and the bandage shelf round the corner.
 b.at(13.985,Y,6.13,-PI/2,()=>{b.box(3.16,2.92,.03,0,1.5,0,{c:[DEEP,TEAL]});b.box(3.16,.07,.05,0,2.96,-.01,{c:GOLD,bevel:.012})})
 b.at(13.96,Y,5.75,-PI/2,()=>{
   b.box(1.16,.82,.04,0,2.42,-.02,{c:GOLD,bevel:.015});b.box(1.06,.72,.02,0,2.42,-.05,{c:'#3a1f66'})
   for(let i=0;i<9;i++){const a=PI*i/8,p=[.3*cos(a),2.2+.3*sin(a)];b.slab([[0,-.05],[.26,0],[0,.05]],.012,p[0]*.9,p[1]-.0,-.065,{c:i%2?'#ffb84a':'#ff7f8f',rz:a})}b.ball(.2,0,2.2,-.06,{c:'#ffe39a',glow:true,detail:1,s:[1,1,.25]});b.box(1.06,.14,.03,0,2.13,-.075,{c:TEAL})
   b.ball(.15,.0,2.28,-.1,{c:'#7a4fd0',detail:1,s:[1,1.05,.4]});for(const s of [-1,1]){b.cyl(.052,.02,s*.065,2.32,-.165,{c:CREAM,n:10,rx:PI/2});b.cyl(.024,.02,s*.06,2.315,-.175,{c:INK,n:8,rx:PI/2});b.slab([[0,0],[.12,.13],[.14,-.02]],.02,s>0?.1:-.24,2.36,-.09,{c:'#ff8fb0'})}
   b.box(.13,.045,.02,.08,2.42,-.16,{c:CREAM,rz:.5});for(const s of [-1,1])b.box(.022,.05,.012,.08+s*.02,2.42,-.172,{c:ROSE,rz:.5})
 })
 b.at(13.96,Y,6.78,-PI/2,()=>{
   b.box(.44,1.9,.03,0,1.0,-.015,{c:CREAM,bevel:.012});b.box(.5,.05,.05,0,1.97,-.025,{c:GOLD});b.box(.5,.05,.05,0,.05,-.025,{c:GOLD})
   for(let i=0;i<=17;i++){const y=.1+i*.1;b.box(i%5?.09:.2,.014,.01,-.2+(i%5?.045:.1),y,-.035,{c:i%5?TEAL:ROSE})}
   // A reed that grows up the chart, with a face for every half metre.
   b.bar([[.1,.06,-.04],[.14,.5,-.045],[.06,1,-.045],[.13,1.5,-.045],[.1,1.8,-.045]],.014,{c:'#3fa86a',n:5,seg:14});for(let i=0;i<4;i++){const y=.5+i*.42,x=[.13,.06,.12,.1][i];b.ball(.075,x,y,-.06,{c:['#7ff0e4','#ffcf3a','#ff8fb0','#b88aff'][i],detail:1,s:[1,.95,.45]});for(const s of [-1,1])b.cyl(.014,.012,x+s*.028,y+.015,-.098,{c:INK,n:7,rx:PI/2});b.slab([[0,0],[.1,.05],[.03,-.03]],.012,x,y-.17,-.045,{c:'#5cc07a',rz:i%2?PI-.5:0})}
 })
 b.at(15.5,Y,2.5,0,()=>{
   b.box(2.3,1.5,.04,0,1.65,-.02,{c:DEEP,bevel:.02});for(const y of [1.15,1.6,2.05]){b.box(2.2,.04,.24,0,y,-.13,{c:GOLD,bevel:.012});b.box(2.2,.05,.012,0,y+.04,-.25,{c:DIM})}b.box(2.3,.14,.28,0,2.46,-.13,{c:TEAL,bevel:.03});b.box(2.1,.022,.04,0,2.37,-.2,{c:MINT,glow:true})
   for(let i=0;i<8;i++)b.cyl(.075+.012*(i%3),.11,-.98+i*.2,1.225,-.13,{c:i%3?CREAM:'#ffd3dc',n:10,...(i%2?{}:{rx:PI/2})});for(let i=0;i<5;i++)b.box(.24,.16+.03*(i%2),.18,-.92+i*.31,1.71,-.13,{c:[CREAM,MINT,ROSE][i%3],bevel:.012});for(let i=0;i<5;i++)b.box(.12,.035,.01,-.92+i*.31,1.71,-.226,{c:i%3===2?CREAM:TEAL})
   for(let i=0;i<6;i++){b.cyl(.05,.18,-.95+i*.2,2.16,-.13,{c:['#7ff0e4','#ffb45a','#b88aff'][i%3],n:8,glass:false});b.cyl(.035,.05,-.95+i*.2,2.27,-.13,{c:CREAM,n:8})}
   b.box(.42,.3,.2,.82,1.77,-.13,{c:'#e8482f',bevel:.03});b.box(.2,.05,.012,.82,1.78,-.236,{c:CREAM});b.box(.05,.2,.012,.82,1.78,-.237,{c:CREAM});b.bar([[.7,1.93,-.13],[.82,2.0,-.13],[.94,1.93,-.13]],.012,{c:INK,n:5})
 })
 // Guest care hatch: counter, folded shutter, awning light.
 b.at(10.2,Y,7.66,PI,()=>{
   b.chamfer(4.2,.9,.55,0,.47,.02,{c:[DEEP,TEAL],r:.05});b.box(4.2,.09,.6,0,.05,0,{c:INK});b.chamfer(4.3,.07,.76,0,.98,-.02,{c:GOLD,r:.02});b.chamfer(4.2,.04,.68,0,1.03,-.02,{c:'#3b2554',r:.015})
   for(let i=0;i<7;i++)star(b,.13,-1.8+i*.6,.52,-.27,{c:i%2?MINT:GOLD});b.box(4.1,.025,.02,0,.89,-.28,{c:WARM,glow:true})
   b.box(4.3,2.75,.34,0,3.65,.1,{c:[TEAL,DEEP],bevel:.05});b.box(4.4,.09,.44,0,3.62,.06,{c:GOLD,bevel:.02});for(let i=0;i<5;i++)star(b,.32,-1.64+i*.82,4.3,-.09,{c:i%2?MINT:GOLD});b.box(4.4,.07,.5,0,2.28,.02,{c:GOLD,bevel:.02});b.box(4.1,.03,.05,0,2.23,-.12,{c:WARM,glow:true})
   for(let i=0;i<9;i++)b.slab([[-.24,0],[.24,0],[.24,-.18],[.12,-.28],[-.12,-.28],[-.24,-.18]],.04,-1.96+i*.49,2.28,-.3,{c:i%2?CREAM:ROSE,rx:-.25})
   for(const s of [-1,1])b.chamfer(.16,4.9,.4,s*2.1,2.45,.05,{c:[DIM,GOLD],r:.03})
   b.chamfer(.4,.28,.2,-1.3,1.19,0,{c:INK,r:.03});b.box(.33,.2,.01,-1.3,1.2,-.105,{c:'#123a5e',glow:true});b.lathe([[.1,0],[.1,.03],[.07,.08],[.02,.1]],.4,1.05,-.15,{c:GOLD,n:10});b.chamfer(.5,.2,.35,1.35,1.15,0,{c:'#ff8a3a',r:.03})
 },[.857,1,1])
 // Half door between the two counters: the crew step through here to serve. It stands folded back along the hatch.
 b.at(8.8,Y,6.72,-PI/2,()=>{for(const s of [-1,1]){b.box(.1,1.08,.16,s*.58,.54,-.3,{c:GOLD,bevel:.02});b.ball(.08,s*.58,1.15,-.3,{c:CREAM,detail:1})}b.box(1.05,.012,.5,0,.012,-.1,{c:'#ff9a3a'});for(let i=0;i<3;i++)b.slab([[-.12,0],[0,-.1],[.12,0],[0,-.05]],.01,0,.026,.02-.14*i,{c:CREAM,rx:PI/2})})
 b.at(9.75,Y,7.18,0,()=>{b.box(.96,.82,.05,0,.56,0,{c:[DEEP,TEAL],bevel:.02});b.box(.98,.06,.09,0,.99,0,{c:GOLD,bevel:.015});star(b,.16,0,.6,-.03,{c:GOLD});for(const y of [.3,.85])b.cyl(.03,.09,-.49,y,0,{c:DIM,n:7})})
}
// Parcels really travel in two of the glass tubes; the curves are the ones art-starpost.mjs draws the glass along.
const TUBES=[[[[-19.72,4.12,7.62],[-18.4,4.08,7.75],[-16.6,4,8.5],[-14.6,4.02,8.15],[-12.6,4.08,7.1],[-11.2,4.2,7],[-10.2,4.4,7.3],[-10.1,4.6,7.4]],.13,3,.055],
 [[[-20.84,4.1,6.78],[-21.55,3.914,6.63],[-22.16,3.81,6.98],[-22.76,4.077,7.19],[-23.38,4.16,7.21]],.1,2,.11]]
function parcels(){
 const g=ctx.group('props0')
 TUBES.forEach(([pts,r,n,speed],k)=>{
   const curve=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,y,-z))),at=new T.Vector3(),to=new T.Vector3()
   for(let i=0;i<n;i++){
     const b=builder(),c=[ROSE,'#ffcf3a','#2fd6c4','#7a5cff','#ff8a3a'][k*3+i]
     b.lathe([[.01,-r*1.7],[r,-r*1.3],[r,r*1.3],[.01,r*1.7]],0,0,0,{c,n:8,rx:PI/2});for(const s of [-1,1])b.cyl(r*1.05,r*.3,0,0,s*r*.9,{c:GOLD,n:8,rx:PI/2});b.box(r*.9,r*.1,r*.8,0,r*.98,0,{c:CREAM,glow:true})
     const out=b.done(false),o=new T.Group();for(const [q,m] of [['solid',solid],['glow',lit]])o.add(new T.Mesh(out[q],m))
     o.name='Post Office · parcel in the tube';o.userData.plan=true;g.add(o)
     const pose=t=>{const u=(t*speed+i/n)%1;curve.getPointAt(u,at);curve.getPointAt(Math.min(1,u+.01),to);o.position.copy(at);if(u<.985)o.lookAt(to)};pose(0);every(pose)
   }
 })
}
export function frontPost(){
 hero('Post Office · self pay','props0',ring);hero('Post Office · send home','props0',sendHome);hero('Collect · walls and hatch','props0',collect);parcels()
 ctx.group('props0');const {sign}=ctx
 sign('SEND IT HOME',-16.3,Y+2.8,14.85,2.9,.28,'#1b1633',0,'#ffe39a')
 sign('YOUR ORDERS',8.53,Y+3.72,3.7,2.5,.5,'#0a3138',-PI/2,'#ffe39a')
 sign('GUEST CARE',10.2,Y+3.0,7.84,2.9,.5,'#0d4a54',PI,'#ffe39a')
 for(const [x,z,a] of [[-17.3,5.02,0],[-17.3,7.38,PI],[-18.48,6.2,-PI/2],[-16.12,6.2,PI/2]])sign('PAY HERE',x,Y+2.86,z,1.05,.2,'#1b1633',a,'#7bffb0')
 sign('CREW',9.75,Y+.33,7.15,.5,.11,'#1b1633',0,'#ffe39a')
 sign('LOCKERS 1 TO 30',4.24,2.75,9.7,2.6,.4,'#1b1633',PI/2,'#ffe39a')
}
