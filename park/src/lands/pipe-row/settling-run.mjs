// Pipe Row and the Lagoon: the settling run, the filter wheel that turns, and the pool of clean water.
import * as T from 'three'
import {builder,solid,lit,mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {ribbon,pool,fall} from '../../render/water.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {ctx,V} from '../../core/scene-context.mjs'
import {LANDS} from '../../core/lands.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const Y=.08, [CU,DK]=LANDS.pipe.metal, IRON='#34303f', GOO='#b4f53a', BRASS=mix(CU,'#ffffff',.18), JADE='#3fd6a4'
function run(b){
 // Trough along the Sluice wall, z 20.4 to 29: green at the inlet, clear at the far end.
 b.at(-27.54,Y,24.7,0,()=>{
   for(const s of [-1,1])b.chamfer(.16,.5,8.6,s*.38,.25,0,{c:[DK,CU],r:.04});for(const s of [-1,1])b.chamfer(.92,.5,.16,0,.25,s*4.22,{c:[DK,CU],r:.04})
   b.box(.7,.1,8.4,0,.08,0,{c:IRON});for(const s of [-1,1])b.box(.2,.05,8.64,s*.38,.52,0,{c:BRASS,bevel:.015})
   for(let i=0;i<7;i++){const z=-3.9+i*1.3;b.box(.9,.07,.1,0,.47,z,{c:BRASS});for(const s of [-1,1])b.ball(.045,s*.4,.56,z,{c:CU,detail:0})}
   for(let i=0;i<9;i++)b.ball(.035,.47,.28,-4+i,{c:BRASS,detail:0})
   // inlet elbow and its hand wheel
   b.bar([[-.1,2.6,-4.05],[-.1,1.5,-4.05],[-.05,1.05,-3.9],[0,.8,-3.6]],.13,{c:CU,n:8,seg:12});for(const y of [2.4,1.6])b.cyl(.19,.08,-.1,y,-4.05,{c:BRASS,n:8});b.cyl(.09,.3,0,.66,-3.5,{c:GOO,glow:true,n:7})
   b.cyl(.03,.35,.18,1.9,-4.05,{c:IRON,n:6,rz:PI/2});b.ring(.2,.03,.36,1.9,-4.05,{c:'#e8482f',ry:PI/2,n:14});for(let i=0;i<3;i++)b.box(.03,.36,.03,.36,1.9,-4.05,{c:'#e8482f',rx:i*PI/3})
 })
 // Pool of clean water under the reeds, where Countess Driftbell dances. Clear of the way to the baths.
 b.at(-24.3,Y,41.02,-PI/2,()=>{
   for(const s of [-1,1]){b.chamfer(.2,.5,2.7,s*.6,.25,0,{c:['#1f7f83',JADE],r:.05});b.chamfer(1.4,.5,.2,0,.25,s*1.25,{c:['#1f7f83',JADE],r:.05});b.box(.26,.06,2.76,s*.6,.52,0,{c:'#e0a34a',bevel:.02});b.box(1.46,.06,.26,0,.52,s*1.25,{c:'#e0a34a',bevel:.02})}
   b.box(1.1,.08,2.4,0,.06,0,{c:'#145c66'})
   b.bar([[-.62,1.9,-.9],[-.35,1.95,-.75],[-.1,1.75,-.55],[-.02,1.45,-.5]],.08,{c:'#e0a34a',n:7,seg:10});b.lathe([[.05,.42],[.06,.9],[.045,1.45]],-.01,0,-.5,{c:'#c8fff4',n:7,glow:true})
   for(let i=0;i<5;i++)b.ball(.09,-.4+.2*i,.12,.5+.12*(i%2),{c:['#ff8fb0','#ffd27a','#7d62ad',JADE,'#39d8e6'][i],gem:true,glow:i%2===0})
 })
 // The filter house: axle block, chute and catch tray for the wheel.
 b.at(-22.4,Y,24.2,0,()=>{
   for(const s of [-1,1])b.slab([[-.34,0],[.34,0],[.13,2.1],[-.13,2.1]],.1,0,0,s*.36,{c:[IRON,DK]});b.cyl(.14,.95,0,2.02,0,{c:BRASS,n:10,rx:PI/2})
   b.chamfer(3.2,.3,.85,0,.15,0,{c:[IRON,DK],r:.05});b.box(3.0,.04,.6,0,.31,0,{c:'#7fe0b0',glow:true})
   b.bar([[-1.95,4.3,.3],[-1.6,4.2,.1],[-1.25,3.85,0]],.15,{c:CU,n:8,seg:8});b.cyl(.2,.1,-1.9,4.28,.28,{c:BRASS,n:8,rz:PI/2-.2});
 })
}
function wheel(){
 const b=builder(),R=1.52
 for(const z of [-.22,.22]){b.ring(R,.05,0,0,z,{c:CU,n:32,m:6});b.ring(R*.62,.03,0,0,z,{c:BRASS,n:24,m:5});for(let i=0;i<8;i++){const a=i*tau/8;b.box(.07,R,.05,-sin(a)*R/2,cos(a)*R/2,z,{c:i%2?DK:CU,rz:a})}}
 b.cyl(.24,.62,0,0,0,{c:BRASS,n:12,rx:PI/2});b.cyl(.12,.7,0,0,0,{c:'#e8482f',n:8,rx:PI/2})
 for(let i=0;i<16;i++){const a=i*tau/16,x=-sin(a)*R,y=cos(a)*R;b.box(.3,.05,.46,x,y,0,{c:DK,rz:a+PI/2+.35});b.box(.2,.06,.36,x*.97,y*.97,0,{c:i%2?GOO:'#7fe0b0',glow:true,rz:a+PI/2+.35})}
 const out=b.done(false),g=ctx.group('props0'),o=new T.Group()
 for(const [k,m] of [['solid',solid],['glow',lit]]){const q=new T.Mesh(out[k],m);q.name='Pipe Row · filter wheel '+k;o.add(q)}
 o.position.copy(V(-22.4,Y+2.02,24.2));o.userData.plan=true;g.add(o)
 // When the tide passes the wheel stops, runs one and a half turns the other way, and settles back. The extra turn is whole quarters, so it ends where it would have been.
 every(t=>{const s=since(-22.4,24.2),u=s<0?0:Math.min(1,s/13);o.rotation.z=-t*.35+tau*1.5*u*u*(3-2*u)})
}
// Bulkhead lamps low on the iron, and dials with a light behind them: Pipe Row's own light, at the height of the things to look at.
function lamps(b){
 const bulk=(x,y,z,a,s=1)=>b.at(x,Y+y,z,a,()=>{b.cyl(.17,.06,0,0,.0,{c:DK,n:10,rx:PI/2,s:[1.35,1,1]});b.ball(.13,0,0,-.07,{c:['#ffb44f','#fff0c0'],glow:true,detail:1,s:[1.4,.95,.65]})
   for(const k of [-1,1])b.bar([[k*.07,-.15,-.02],[k*.08,0,-.17],[k*.07,.15,-.02]],.014,{c:BRASS,n:5,seg:6});b.bar([[-.21,0,-.03],[0,0,-.175],[.21,0,-.03]],.014,{c:BRASS,n:5,seg:6});b.box(.5,.03,.16,0,.17,-.07,{c:CU,bevel:.01})},s)
 const dial=(x,y,z,a,turn,c='#ffe9b0')=>b.at(x,Y+y,z,a,()=>{b.cyl(.25,.08,0,0,-.02,{c:CU,n:16,rx:PI/2});b.ring(.235,.03,0,0,-.07,{c:BRASS,n:18,m:5});b.cyl(.21,.02,0,0,-.065,{c,glow:true,n:16,rx:PI/2})
   for(let i=0;i<9;i++){const q=-2.2+i*.55;b.box(.014,.05,.01,.16*sin(q),.16*cos(q),-.082,{c:i>6?'#e8482f':'#33254a',rz:-q})}b.box(.022,.17,.012,.055*sin(turn),.055*cos(turn),-.088,{c:'#e8482f',rz:-turn});b.cyl(.03,.02,0,0,-.09,{c:IRON,n:8,rx:PI/2})
   b.cyl(.035,.34,0,-.38,0,{c:CU,n:7});b.cyl(.06,.05,0,-.27,0,{c:BRASS,n:7})})
 for(const z of [19.5,22.05,24.65,27.25])bulk(-27.5,1.0,z,PI/2)
 for(const [z,t] of [[20.9,-.9],[23.4,.5],[25.9,1.2],[28.4,-.3]])dial(-27.5,2.0,z,PI/2,t)
 for(const z of [25.7,28,30.3])bulk(-24.36,1.15,z,-PI/2);for(const z of [28.0])bulk(-20.44,2.2,z,PI/2);for(const x of [-23.7,-21.1])bulk(x,1.9,31.56,PI)
 // The filter house wears a line of light under its cornice and one along its foot, and the brass where hands turn the valve is bright.
 for(const [x,z,a,w] of [[-22.4,31.72,PI,3.5],[-24.5,28,-PI/2,6.7],[-20.3,28,PI/2,6.7]])b.at(x,Y,z,a,()=>{b.box(w,.05,.06,0,3.34,0,{c:CU,bevel:.01});b.box(w-.1,.028,.03,0,3.3,-.035,{c:'#ffc668',glow:true})})
 // Sight glasses at its corners, full of warm light, and polished copper sheets between them.
 for(const [x,z] of [[-20.42,31.58],[-24.38,31.58],[-20.42,24.45]]){b.cyl(.075,2.3,x,Y+1.85,z,{c:['#ff9a3a','#ffd98a'],glow:true,n:8});for(const y of [.62,1.4,2.3,3.08])b.cyl(.12,.09,x,Y+y,z,{c:BRASS,n:9})}
 for(const x of [-23.35,-21.45])b.at(x,Y,31.49,PI,()=>{b.box(1.25,1.0,.03,0,4.45,0,{c:['#a85a32','#d98a4e'],bevel:.015});for(const s of [-1,1])for(const y of [4.03,4.87])b.ball(.03,s*.55,y,-.03,{c:BRASS,detail:0})})
 for(const z of [25.7,30.3])b.at(-20.52,Y,z,PI/2,()=>{b.box(1.25,1.0,.03,0,4.45,0,{c:['#a85a32','#d98a4e'],bevel:.015});for(const s of [-1,1])for(const y of [4.03,4.87])b.ball(.03,s*.55,y,-.03,{c:BRASS,detail:0})})
 for(const [y,q] of [[.19,.4],[-.12,2.6]])b.at(-27.18,Y+1.9,20.65,0,()=>{const P=[];for(let i=0;i<=6;i++){const a=q+i*.16;P.push([.012,.2*sin(a),.2*cos(a)])}b.bar(P,.033,{c:'#ffd9a8',n:7})})
 for(const x of [-27.6,-33.4,-36.6])bulk(x,1.25,16.16,PI);for(const x of [-14.4,-16.8])bulk(x,1.0,15.76,PI)
}
// A line of light behind the reeds, one along the rail above them, and glowing reed heads between the figures.
function reeds(b){
 const wall=(x,z,a,W)=>b.at(x,Y,z,a,()=>{
   b.box(W-.3,.035,.04,0,.70,-.13,{c:'#7dffe0',glow:true});b.box(W-.3,.03,.04,0,3.36,-.16,{c:'#7dffe0',glow:true})
   for(let i=0,n=Math.round(W/1.02);i<n;i++){const u=-W/2+.55+i*(W-1.1)/(n-1),h=[1.5,1.05,1.85,1.25][i%4],d=.12*sin(i*2.7);b.bar([[u,.62,-.3],[u+d*.4,.62+h*.6,-.33],[u+d,.62+h,-.4]],.014,{c:'#3fd6a4',n:5,seg:6});b.lathe([[.012,-.17],[.045,-.13],[.05,.08],[.02,.15]],u+d,.62+h+.1,-.41,{c:['#ffb45a','#fff0c0'],n:7,glow:true})}
 })
 wall(-20,42,0,12);wall(-28,40.32,PI/2,3.25)
}
// A lit board that stands out from the reeds beside the way in, so the baths and the Lagoon show from the ring.
function wayBoard(b){
 b.at(-25.98,Y,41.2,PI/2,()=>{
   b.chamfer(1.46,.96,.1,0,2.72,0,{c:['#0f4f52',JADE],r:.05});b.box(1.34,.84,.115,0,2.72,0,{c:'#10363c'})
   for(const y of [2.27,3.17])b.box(1.4,.03,.13,0,y,0,{c:'#9dfff0',glow:true});for(const x of [-.4,.4])b.bar([[x,3.2,0],[x,3.62,0]],.022,{c:CU,n:7})
   b.bar([[-.72,3.62,0],[.78,3.62,0]],.035,{c:[DK,CU],n:7});for(const s of [-1,1])b.ball(.055,s*.75,3.62,0,{c:'#ffd98f',glow:true,detail:1})
   for(const f of [-1,1])for(let i=0;i<3;i++)b.bar([[-.52+i*.36,2.4,f*.065],[-.43+i*.36,2.45,f*.065],[-.34+i*.36,2.4,f*.065],[-.25+i*.36,2.44,f*.065]],.014,{c:'#5cf0e4',n:5,glow:true})
 })
}
export function buildSettlingRun(){
 addStillModel('Lagoon · board at the way in','props0',wayBoard)
 for(const [x,a,r] of [[-25.91,PI/2,'\u2192'],[-26.05,-PI/2,'\u2190']]){ctx.sign(r==='\u2192'?'Baths '+r:r+' Baths',x,Y+2.93,41.2,1.2,.27,'#10363c',a,'#fff2d4');ctx.sign(r==='\u2192'?'Lagoon '+r:r+' Lagoon',x,Y+2.63,41.2,1.2,.24,'#10363c',a,'#9dfff0')}
 addStillModel('Pipe Row · lamps and dials','props0',lamps);addStillModel('Lagoon · reed lights','props0',reeds)
 // The Sluice: moving goo in the long tank and down from its pipes. The Little Lagoon: water on the shelf, over the lip and in the pool.
 pool({level:'0',y:1.372,outline:[[-39.6,20.2],[-36.44,20.2],[-36.44,35.8],[-39.6,35.8]],tone:'goo',flow:[.05,.3],foam:.35})
 for(const [z,w] of [[27.9,.8],[29.9,.42],[31.6,.42],[33,.7],[34.15,.66],[35.1,.6]])fall({level:'0',from:[-36.8,4.2,z],to:[-36.58,1.38,z],w,speed:1.6,tone:'goo'})
 pool({level:'0',y:.9155,outline:[[-31.62,43.63],[-28.93,43.63],[-28.93,44.03],[-31.62,44.03]],tone:'lagoon',flow:[-.12,.05],foam:.07})
 pool({level:'0',y:.6605,outline:[[-31.62,44.29],[-28.93,44.29],[-28.93,44.98],[-31.62,44.98]],tone:'lagoon',flow:[.1,.04],foam:.09})
 fall({level:'0',from:[-30.1,.93,44.14],to:[-30.1,.665,44.34],w:.28,speed:1,tone:'lagoon'})
 addStillModel('Pipe Row · water works','props0',run);wheel()
 // Green goo at the inlet, clear water by the far end; the pool under the Lagoon arch is clean.
 ribbon({level:'0',y:Y+.42,path:[[-27.54,20.6],[-27.54,25]],w:.6,speed:.5,tone:'goo'});ribbon({level:'0',y:Y+.42,path:[[-27.54,25],[-27.54,28.8]],w:.6,speed:.5,tone:'tide'})
 pool({level:'0',y:Y+.42,outline:[[-25.45,40.5],[-23.15,40.5],[-23.15,41.55],[-25.45,41.55]],tone:'lagoon',flow:[.12,0],foam:.08})
 fall({level:'0',from:[-23.6,Y+3.7,24.2],to:[-23.6,Y+.34,24.2],w:.34,tone:'goo'})
}
