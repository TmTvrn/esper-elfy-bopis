// What you walk towards in Pipe Row: the great clean-water gauge on the lift housing, tall on the Lagoon side and a second
// dial over the filter wheel. Also the quiet corner of the Pond's family room, and what guest care can do for you, in pictures.
import * as T from 'three'
import {builder,solid,mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {starPlate} from '../../core/star-plate.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {ctx,V} from '../../core/scene-context.mjs'
import {LANDS} from '../../core/lands.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const Y=.08, [CU,DK]=LANDS.pipe.metal, PALE=mix(CU,'#ffffff',.3), INK='#1b1633', CREAM='#fff2d4', GOO='#b4f53a', JADE='#3fd6a4', AQUA='#5cf0e4', WARM='#ffe39a', RED='#e8482f', ROSE='#ff5c8a', [SM]=LANDS.star.metal
const FROM=-2.2, SWEEP=4.4   // the needle runs from lower left over the top to lower right
const on=(r,t)=>{const a=FROM+SWEEP*t;return [r*sin(a),r*cos(a)]}
// A dial of radius r at the present origin, seen from the front (-z).
function dial(b,r){
 b.cyl(r*1.12,.16,0,0,.02,{c:[DK,CU],rx:PI/2,n:36});b.ring(r*1.06,r*.075,0,0,-.08,{c:[CU,PALE],n:40,m:7});b.cyl(r,.03,0,0,-.08,{c:'#173f3c',rx:PI/2,n:36});b.cyl(r*.66,.02,0,0,-.1,{c:CREAM,rx:PI/2,n:32})
 for(let i=0;i<24;i++){const t=(i+.5)/24,c=t<.33?GOO:t<.66?JADE:AQUA;b.slab([on(r*.72,i/24+.004),on(r*.92,i/24+.004),on(r*.92,(i+1)/24-.004),on(r*.72,(i+1)/24-.004)],.025,0,0,-.11,{c:mix(c,INK,.12*(i%2)),glow:true})}
 for(let i=0;i<=12;i++){const t=i/12,[x,y]=on(r*(i%3?.58:.54),t);b.box(r*.022,r*(i%3?.07:.14),.02,x,y,-.115,{c:INK,rz:-(FROM+SWEEP*t)})}
 for(let i=0;i<8;i++){const a=i*tau/8+.2;b.ball(r*.05,r*1.06*sin(a),r*1.06*cos(a),-.15,{c:PALE,detail:0})}
 // the picture under the needle: one drop
 b.slab([[0,.21],[.06,.09],[.115,-.03],[.085,-.13],[0,-.17],[-.085,-.13],[-.115,-.03],[-.06,.09]].map(p=>p.map(v=>v*r)),.02,0,-r*.36,-.115,{c:'#1f9aa0'});b.ball(r*.03,-r*.04,-r*.36,-.13,{c:CREAM,detail:0})
}
function tall(b){
 b.at(-22.4,Y,31.44,PI,()=>{   // north face of the housing; local x runs west
  b.slab([[-1.35,1.35],[1.35,1.35],[1.35,3.35],[1.12,4.35],[.62,4.98],[-.62,4.98],[-1.12,4.35],[-1.35,3.35]],.09,0,0,-.07,{c:['#1d3f3c','#2b5b52']})
  for(const s of [-1,1]){b.bar([[s*1.35,1.35,-.12],[s*1.35,3.35,-.12],[s*1.12,4.35,-.12],[s*.62,4.98,-.12]],.05,{c:CU,n:6,smooth:false});for(let i=0;i<6;i++)b.ball(.03,s*1.22,1.5+i*.36,-.13,{c:PALE,detail:0})}b.box(2.8,.1,.16,0,1.36,-.1,{c:CU,bevel:.025});b.box(1.3,.1,.16,0,4.98,-.1,{c:CU,bevel:.025})
  b.at(0,3.92,-.14,0,()=>dial(b,.84))
  // two sight glasses: what comes in, what goes on to the Lagoon
  for(const s of [-1,1]){const x=s*.62;for(const y of [1.62,2.86]){b.cyl(.2,.13,x,y,-.27,{c:[DK,CU],n:12});b.cyl(.15,.18,x,y,-.27,{c:PALE,n:8});b.box(.12,.1,.24,x,y,-.14,{c:DK})}
   for(const k of [-1,1])b.cyl(.018,1.15,x+k*.17,2.24,-.27,{c:PALE,n:5});b.cyl(.125,1.1,x,2.24,-.2,{c:'#14302e',n:12,s:[1,1,.4]})
   for(let i=0;i<7;i++)b.box(i%3?.08:.14,.016,.02,x+s*.29,1.8+i*.15,-.13,{c:CREAM})
   b.bar([[x,2.92,-.27],[x,3.12,-.27],[s*.9,3.2,-.2],[s*1.02,3.4,-.16]],.055,{c:CU,n:7})
   b.bar([[x,1.56,-.27],[x+s*.1,1.44,-.24],[s*1.06,1.42,-.16],[s*1.12,1.2,-.12],[s*1.12,.12,-.12]],.06,{c:CU,n:7});b.cyl(.1,.06,s*1.12,.75,-.12,{c:PALE,n:8});b.cyl(.13,.08,s*1.12,.06,-.12,{c:DK,n:8})}
  // hand wheel between the glasses
  b.cyl(.05,.2,0,2.28,-.2,{c:PALE,rx:PI/2,n:8});b.ring(.2,.032,0,2.28,-.3,{c:RED,n:18,m:6});for(let i=0;i<3;i++)b.box(.035,.4,.03,0,2.28,-.3,{c:RED,rz:i*PI/3});b.ball(.05,0,2.28,-.33,{c:CREAM,detail:1})
  // pipes up into the ceiling, a hooded lamp over the dial
  for(const s of [-1,1]){b.bar([[s*.95,4.55,-.12],[s*1.12,4.8,-.12],[s*1.12,5.4,-.1]],.075,{c:CU,n:8});b.cyl(.11,.07,s*1.12,4.95,-.11,{c:PALE,n:8})}
  b.bar([[0,5.02,-.1],[0,5.12,-.35],[0,5.06,-.55]],.03,{c:DK,n:6});b.lathe([[.05,.12],[.3,-.04],[.28,-.05],[.05,.06]],0,4.98,-.6,{c:[DK,CU],n:12});b.ball(.1,0,4.95,-.6,{c:WARM,glow:true,detail:1})
 })
 // the side a guest meets first when coming from the Court: three pipes, with their own small dials
 b.at(-20.56,Y,30.0,PI/2,()=>{for(let i=0;i<3;i++){const y=3.55+i*.32;b.bar([[-.75,y,-.12],[1.3,y,-.12]],.07,{c:[CU,mix(CU,GOO,.25),DK][i],n:7});for(const x of [-.7,.3,1.2])b.cyl(.1,.06,x,y,-.12,{c:PALE,rz:PI/2,n:8})}for(const [x,y] of [[-.2,3.87],[.75,3.55]]){b.cyl(.17,.06,x,y,-.22,{c:CREAM,rx:PI/2,n:16});b.ring(.17,.03,x,y,-.25,{c:CU,n:16,m:5});b.box(.018,.13,.02,x+.03,y+.03,-.27,{c:RED,rz:-.7})}})
}
function over(b){   // south face, over the wheel, for guests who come from Star Post
 b.at(-22.4,Y,24.56,0,()=>{b.slab([[-1.25,3.7],[1.25,3.7],[1.05,4.7],[.55,5.02],[-.55,5.02],[-1.05,4.7]],.08,0,0,-.05,{c:['#1d3f3c','#2b5b52']});b.bar([[-1.25,3.7,-.1],[-1.05,4.7,-.1],[-.55,5.02,-.1],[.55,5.02,-.1],[1.05,4.7,-.1],[1.25,3.7,-.1]],.045,{c:CU,n:6,smooth:false})
  b.at(0,4.36,-.12,0,()=>dial(b,.52));for(const s of [-1,1])b.bar([[s*1.5,3.0,-.1],[s*1.5,4.2,-.12],[s*1.2,4.42,-.14],[s*.62,4.4,-.14]],.07,{c:CU,n:8})})
}
function needles(){
 const g=ctx.group('props0'),b=builder(),q=builder();b.slab([[-.05,-.22],[.05,-.22],[.022,.7],[0,.78],[-.022,.7]],.025,0,0,0,{c:RED});b.cyl(.1,.06,0,0,-.01,{c:INK,rx:PI/2,n:14});b.ball(.045,0,0,-.045,{c:PALE,detail:1})
 q.cyl(1,1,0,.5,0,{c:'#ffffff',n:12})
 const A=b.done(false),B=q.done(false),pins=[]
 for(const [x,y,z,s,ry] of [[-22.4,Y+3.92,31.44+.275,1,PI],[-22.4,Y+4.36,24.56-.255,.62,0]]){const o=new T.Group(),i=new T.Mesh(A.solid,solid);i.name='Pipe Row · needle';o.position.copy(V(x,y,z));o.rotation.y=ry;o.scale.set(s,s,s);o.add(i);o.userData.plan=i.userData.moving=true;g.add(o);pins.push(i)}
 const cols=[[-22.4+.62,AQUA],[-22.4-.62,GOO]].map(([x,c])=>{const o=new T.Mesh(B.solid,new T.MeshBasicMaterial({color:c}));o.name='Pipe Row · sight glass';o.position.copy(V(x,Y+1.7,31.71));o.userData.plan=o.userData.moving=true;g.add(o);return o})
 // It shivers as a working gauge does. When the tide comes by it runs right up into the clean end and takes its time to come back.
 every(t=>{const s=since(-22.4,31.4),up=s<0||s>16?0:Math.min(1,s/1.2)*(1-Math.max(0,Math.min(1,(s-8)/8))),v=Math.min(.97,.6+.05*sin(t*.7)+.018*sin(t*5.3)*sin(t*.9)+.36*up),a=FROM+SWEEP*v
  for(const p of pins)p.rotation.z=-a;cols[0].scale.set(.1,.12+.55+.05*sin(t*.7)+.36*up,.1);cols[1].scale.set(.1,.12+.42-.05*sin(t*.7)-.26*up,.1)})
}
// ---------- the family room: x 31.5 to 35.3, z 3.9 to 7.4; its door stands open on the north side
function family(b){
 const L={wood:'#8a5a6e',cloth:'#f58bb5',deep:'#b8567f',leaf:'#2f9d8c'}
 for(const [r,y,c] of [[1.0,.008,'#8fd6c8'],[.8,.013,'#f6e2c8'],[.55,.018,'#8fd6c8']])b.cyl(r,.01,32.55,Y+y,5.35,{c,n:20})
 // a deep chair with high wings, turned to the door
 b.at(32.32,Y,4.75,PI+.42,()=>{b.chamfer(.86,.26,.8,0,.24,0,{c:[L.deep,L.cloth],r:.06});b.chamfer(.64,.16,.66,0,.44,-.06,{c:'#ffc4d8',r:.06});b.chamfer(.8,.86,.2,0,.8,.34,{c:[L.deep,L.cloth],r:.08,rx:-.12})
  for(const s of [-1,1]){b.chamfer(.17,.4,.76,s*.42,.46,-.02,{c:[L.deep,L.cloth],r:.07});b.chamfer(.12,.5,.34,s*.4,.98,.2,{c:L.cloth,r:.05,ry:s*.2});for(const z of [-.3,.3])b.lathe([[.03,0],[.045,.12]],s*.34,0,z,{c:L.wood,n:6})}
  for(let i=0;i<5;i++)b.slab([[0,0],[.07,.13],[0,.28],[-.07,.13]],.03,0,1.0,.2,{c:'#ffe1ec',rz:-.9+.45*i});b.chamfer(.36,.28,.12,.12,.64,.16,{c:L.leaf,r:.05,rx:-.25,rz:.12});b.box(.5,.03,.5,-.36,.68,-.12,{c:'#fff2d4',bevel:.01,rz:.1})})
 b.at(32.8,Y,5.75,.3,()=>{b.chamfer(.46,.16,.36,0,.3,0,{c:[L.deep,L.cloth],r:.06});for(const x of [-.17,.17])for(const z of [-.12,.12])b.cyl(.022,.22,x,.11,z,{c:L.wood,n:6})})
 // half screen: three panels of reeds, shoulder high for someone who sits
 b.at(33.02,Y,4.72,PI/2,()=>{for(let i=-1;i<2;i++)b.at(i*.44,0,i?.07:0,i*-.34,()=>{b.box(.44,1.32,.03,0,.72,0,{c:'#dff3ea'});for(const s of [-1,1])b.box(.035,1.4,.05,s*.21,.72,0,{c:L.wood,bevel:.01});b.box(.46,.045,.06,0,1.41,0,{c:SM,bevel:.012});b.box(.46,.045,.05,0,.1,0,{c:L.wood})
   for(const z of [-.022,.022])for(let k=0;k<3;k++){const x=-.12+k*.12,h=.55+.2*((k+i+3)%3);b.bar([[x,.14,z],[x+.02,.14+h*.6,z],[x-.01,.14+h,z]],.01,{c:L.leaf,n:4});b.ball(.032,x-.01,.17+h,z,{c:k%2?'#ffb45a':L.cloth,detail:0,s:[1,1.6,.6]})}})})
 // table with a shell lamp, water and a book; a shelf of clean things over the changing bench
 b.at(31.85,Y,5.6,0,()=>{b.lathe([[.16,0],[.16,.03],[.03,.06],[.03,.5],[.21,.53],[.21,.56]],0,0,0,{c:[L.wood,SM],n:12});b.lathe([[.06,0],[.02,.05],[.02,.16]],-.04,.56,-.02,{c:SM,n:8});b.lathe([[.13,.12],[.11,.22],[.05,.3]],-.04,.56,-.02,{c:['#ffd9a0','#fff2d4'],n:10,glow:true});b.cyl(.03,.09,.11,.605,.06,{c:'#bff3ee',n:8});b.box(.13,.03,.17,.07,.575,-.11,{c:L.leaf,ry:.3})})
 b.at(35.2,Y,5.25,-PI/2,()=>{b.box(1.9,.05,.26,0,1.62,-.13,{c:SM,bevel:.012});for(const x of [-.8,.8])b.box(.04,.2,.2,x,1.52,-.1,{c:L.wood});for(let i=0;i<4;i++)b.box(.26,.06,.2,-.7+.02*(i%2),1.68+.062*i,-.13,{c:['#fff6e0','#ffc4d8','#a8e6d8'][i%3],bevel:.015});for(let i=0;i<3;i++)b.lathe([[.06,0],[.065,.16],[.04,.2],[.04,.24]],-.2+i*.17,1.645,-.13,{c:[L.leaf,L.cloth,'#ffcf3a'][i],n:9});b.box(.4,.22,.2,.6,1.755,-.13,{c:'#e6c39a',bevel:.02})})
}
// Pictures that need no words: someone in a chair with a little one, and a little one lying on a mat.
// What happens every hour: the spring stands up in a crown of water, and a clock that shows a full hour.
function showBoard(b){
 const [M1,M2]=LANDS.star.metal
 b.at(-10.9,Y,11.62,PI,()=>{
   for(const s of [-1,1]){b.box(.06,1.98,.08,s*.43,.99,0,{c:[M2,M1],bevel:.015});b.box(.1,.06,.34,s*.43,.03,0,{c:'#1b1633',bevel:.015})}
   b.box(.84,1.3,.05,0,1.34,0,{c:['#0d4a54','#157a80'],bevel:.01});b.box(.8,.78,.02,0,1.34,-.035,{c:'#241a4e'})
   for(const y of [.68,2.0])b.box(.94,.05,.12,0,y,0,{c:M1,bevel:.015})
   for(let i=0;i<7;i++){const x=-.24+i*.08,h=.2+.16*(1-Math.abs(i-3)/3);b.bar([[x*.7,1.14,-.05],[x,1.14+h*.7,-.055],[x*1.25,1.14+h,-.05]],.017,{c:i%2?'#5cf0e4':'#d8fff8',n:5,glow:true});b.ball(.026,x*1.3,1.16+h,-.055,{c:'#d8fff8',glow:true,detail:0})}
   for(const [k,c] of [[0,'#157a80'],[1,'#2fb6bf'],[2,'#5cf0e4']])b.bar([[-.36,1.1-k*.055,-.05],[-.18,1.135-k*.055,-.05],[0,1.1-k*.055,-.05],[.18,1.135-k*.055,-.05],[.36,1.1-k*.055,-.05]],.014,{c,n:5})
   b.cyl(.19,.08,0,2.2,0,{c:M1,n:16,rx:PI/2});b.cyl(.155,.09,0,2.2,0,{c:'#fff2d4',n:16,rx:PI/2});b.box(.02,.12,.012,0,2.25,-.052,{c:'#1b1633'});b.box(.02,.08,.012,.025,2.17,-.054,{c:'#ff5c8a',rz:.6});b.ball(.018,0,2.2,-.056,{c:'#1b1633',detail:0})
 })
}
function pictures(b,kind){
 b.cyl(.2,.03,0,0,-.02,{c:'#54305e',rx:PI/2,n:22});b.ring(.2,.018,0,0,-.035,{c:SM,n:22,m:5});const q={c:CREAM,glow:true}
 if(kind==='sit'){b.ball(.042,-.02,.085,-.045,{...q,detail:1,s:[1,1,.4]});b.slab([[-.07,.035],[.02,.035],[.045,-.05],[-.07,-.05]],.012,0,0,-.045,q);b.box(.13,.03,.012,.035,-.065,-.045,q);b.box(.03,.07,.012,.09,-.1,-.045,q);b.box(.025,.17,.012,-.105,-.02,-.045,{c:'#ff9fc4',glow:true});b.box(.2,.022,.012,-.01,-.1,-.045,{c:'#ff9fc4',glow:true});b.ball(.026,.055,-.005,-.055,{c:'#8ff5d8',glow:true,detail:1,s:[1,1,.4]})}
 else{b.ball(.036,-.085,.02,-.045,{...q,detail:1,s:[1,1,.4]});b.slab([[-.04,.04],[.07,.03],[.11,-.0],[.07,-.02],[-.04,-.02]],.012,0,0,-.045,q);b.box(.27,.028,.012,0,-.05,-.045,{c:'#8ff5d8',glow:true});for(const s of [-1,1])b.box(.022,.07,.012,s*.11,-.09,-.045,{c:'#8ff5d8',glow:true});b.bar([[.02,.04,-.045],[.05,.1,-.045]],.012,{...q,n:4})}
}
function marks(b){
 b.at(33.98,Y+2.66,7.36,PI,()=>pictures(b,'mat'));b.at(33.5,Y+2.7,7.36,PI,()=>starPlate(b,.09,0,0,-.03,{c:SM}));b.at(33.02,Y+2.66,7.36,PI,()=>pictures(b,'sit'))
 // Guest care, on the counter front: a toy that comes home, and wheels you can borrow
 const board=w=>{b.chamfer(w,.42,.05,0,0,0,{c:['#0d4a54','#157a80'],r:.03});for(const s of [-1,1])b.box(w+.04,.03,.06,0,s*.21,-.01,{c:SM})}
 b.at(9.42,Y+.6,7.955,PI,()=>{board(1.24)
  b.at(-.42,0,-.05,0,()=>{b.ring(.13,.02,0,0,0,{c:AQUA,glow:true,arc:PI*1.5,n:18,m:4,rz:.4});b.slab([[-.06,0],[.06,0],[0,.08]],.02,.118,.04,0,{c:AQUA,glow:true,rz:.5});b.box(.1,.09,.03,0,-.01,0,{c:ROSE});b.box(.02,.095,.032,0,-.01,0,{c:CREAM})})})
 b.at(10.98,Y+.6,7.955,PI,()=>{board(1.62)
  b.at(-.66,-.02,-.05,0,()=>{for(const x of [-.07,.07])b.ring(.035,.012,x,-.1,0,{c:CREAM,n:10,m:4});b.slab([[-.11,.03],[.11,.03],[.06,-.06],[-.08,-.06]],.02,0,0,0,{c:'#ffcf3a',glow:true});b.bar([[.1,.03,0],[.16,.11,0]],.012,{c:CREAM,n:4});b.slab([[-.11,.03],[-.09,.11],[-.02,.13],[0,.03]],.02,0,0,0,{c:ROSE})})
  b.at(-.4,-.02,-.05,0,()=>{b.ring(.075,.013,0,-.06,0,{c:CREAM,n:14,m:4});b.bar([[-.07,.12,0],[-.05,.0,0],[.06,0,0],[.09,-.1,0]],.014,{c:'#ffcf3a',n:4,glow:true});b.ring(.024,.01,.1,-.11,0,{c:CREAM,n:8,m:4})})})
}
export function buildWaterGauges(){
 addStillModel('Pipe Row · great gauge','props0',tall);addStillModel('Pipe Row · dial over the wheel','props0',over);needles()
 addStillModel('Pond · family room','props0',family);addStillModel('Care · picture signs','props0',marks)
 ctx.group('props0');const {sign}=ctx
 addStillModel('Star Post · show board','props0',showBoard)
 sign('ON THE HOUR',-10.9,Y+.86,11.725,.72,.13,'#1b1633',PI,'#ffe39a');sign('TURN OF THE TIDE',-10.9,Y+1.82,11.725,.76,.13,'#1b1633',PI,'#9dfff0')
 sign('CLEAN WATER',-22.4,Y+2.72,31.62,.9,.17,'#12302e',PI,'#d8fff0')
 sign('RETURNS',9.28,Y+.6,7.99,.74,.2,'#0d4a54',PI,'#fff2d4');sign('STROLLERS AND CHAIRS',10.7,Y+.6,7.99,.98,.17,'#0d4a54',PI,'#fff2d4')
 sign('STROLLERS AND CHAIRS TO BORROW',21.74,Y+1.72,1.42,1.8,.2,'#0d4a54',-PI/2,'#ffe39a')
}
