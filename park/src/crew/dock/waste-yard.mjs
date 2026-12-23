// The waste yard behind the dock hall: a walled court with a compactor, a baler and six sorting chutes under one low roof.
// Everything the park throws away ends here, so each stream has its own colour from the hatch rooms to the truck.
import {fit} from '../../style/walls.mjs'
import {mix,PI} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
const NAVY='#2c4560',BLUE='#5d7f9a',PALE='#c9dde0',ORANGE='#ff9a52',INK='#1c1826',POP='#ffd54a',GO='#7dff9a',STEEL='#b7bfc7',STEEL2='#77818e',GREEN='#34564a',GREEN2='#4a6e5a'
const STREAMS=[['Card','#c79a66'],['Film','#7ef3ff'],['Food','#86c95d'],['Glass','#4cb6b0'],['Goo','#b4f53a'],['Broken toys','#ff7583']]
export function buildWasteYard({level='0',x=-70,z=85,y=0}){
 // origin at the south-west corner; x right to 13, z back to 5.4
 fit('yard|waste',b=>{
   const W=13,D=5.4,H=3.5
   b.box(W,.06,D,W/2,.03,D/2,{c:'#4b5f70'});b.box(W-1,.012,.22,W/2,.066,3.75,{c:INK})
   for(let i=0;i<16;i++)b.box(.4,.012,.16,.7+i*.76,.068,3.52,{c:i%2?POP:INK,ry:.5})
   // north and east walls with buttresses; the west side is a gate to the waste berth
   b.box(W,H,.3,W/2,H/2,D-.15,{c:[GREEN,GREEN2]});b.box(.3,H,D,W-.15,H/2,D/2,{c:[GREEN,GREEN2]})
   for(let i=0;i<=6;i++)b.box(.34,H,.3,.2+i*2.1,H/2,D-.42,{c:NAVY,bevel:.04})
   b.box(W,.28,.2,W/2,.9,D-.36,{c:ORANGE,bevel:.04})
   // roof: a shallow fold with a lit gutter, held under the rail
   for(const s of[0,1])b.box(W+.8,.12,D/2+.5,W/2,H+.24+(s?.02:.02),D*(s?.74:.26),{c:s?GREEN2:NAVY,rx:s?.07:-.07})
   b.box(W+.8,.14,.12,W/2,H+.05,-.1,{c:ORANGE});b.box(W-.6,.04,.16,W/2,H-.02,1.2,{c:'#fff0c8',glow:true});b.box(W-.6,.04,.16,W/2,H-.02,4,{c:'#fff0c8',glow:true})
   for(const u of[.15,4.6,8.1,12.7])b.box(.22,H,.22,u,H/2,.2,{c:NAVY,bevel:.03})
   // ---- compactor: a fat round-backed eater of cardboard. Its feed mouth has teeth, its work lamps are its eyes.
   b.at(4,0,2.05,0,()=>{
     const RED='#c4633f',DRK='#7a3f22';for(let i=0;i<6;i++){const u=-3.2+i*.86,g=i%2;b.cyl(1.22+g*.09,g?.34:.6,u,1.42,0,{c:g?[DRK,'#a8502f']:[RED,'#ee8a55'],rz:PI/2,n:14})}
     b.lathe([[1.22,0],[1.05,.3],[.6,.52],[.001,.6]],-3.55,1.42,0,{c:[DRK,RED],n:14,rz:PI/2});b.chamfer(5.6,.32,2.2,-1.0,.2,0,{c:INK,r:.06});for(const u of[-3,-1.2,.6])b.chamfer(.5,.5,2.3,u,.42,0,{c:[INK,NAVY],r:.05})
     for(let i=0;i<9;i++)b.box(.3,.09,.03,-3.3+i*.5,.28,-1.13,{c:i%2?POP:INK})
     // the round end is what the yard sees: a wheel of three arrows chasing each other
     b.at(-4.05,1.42,0,-PI/2,()=>{b.cyl(.86,.1,0,0,0,{c:INK,rx:PI/2,n:18});b.ring(.86,.06,0,0,-.03,{c:POP,n:20});for(let k=0;k<3;k++){const a=k*PI*2/3,c=['#86c95d','#7ef3ff','#ff9a52'][k],q=(r,t)=>[r*Math.sin(a+t),r*Math.cos(a+t)];b.slab([q(.38,0),q(.66,0),q(.68,.5),q(.66,1.0),q(.8,1.0),q(.52,1.55),q(.24,1.0),q(.38,1.0),q(.4,.5)],.05,0,0,-.07,{c,glow:true})}})
     // head
     b.chamfer(2.3,2.5,2.4,2.5,1.4,0,{c:[NAVY,'#4c7ea0'],r:.28});b.chamfer(1.86,1.16,.16,2.5,1.38,-1.2,{c:ORANGE,r:.1});b.chamfer(1.62,.92,.18,2.5,1.38,-1.22,{c:'#120d1a',r:.08})
     for(let i=0;i<5;i++){const u=1.86+i*.32;b.tri([u-.15,1.84,-1.33],[u,1.54,-1.33],[u+.15,1.84,-1.33],{c:'#fff4da'});b.tri([u+.15,1.84,-1.33],[u,1.54,-1.33],[u-.15,1.84,-1.33],{c:'#fff4da'})}
     for(let i=0;i<4;i++){const u=2.02+i*.32;b.tri([u-.15,.92,-1.33],[u+.15,.92,-1.33],[u,1.2,-1.33],{c:'#fff4da'});b.tri([u+.15,.92,-1.33],[u-.15,.92,-1.33],[u,1.2,-1.33],{c:'#fff4da'})}
     b.chamfer(1.9,.1,.62,2.5,.86,-1.5,{c:POP,r:.03});for(const [u,r,q] of[[2.1,.1,.3],[2.62,.14,-.2],[2.95,.08,.5]])b.box(.42,.32,.36,u,.95+r,-1.45,{c:['#a87c4e','#c79a66'],ry:q,rz:q*.4})
     for(const s of[-1,1]){b.cyl(.3,.34,2.5+s*.55,2.72,-.95,{c:[INK,NAVY],rx:PI/2,n:12});b.ring(.3,.05,2.5+s*.55,2.72,-1.13,{c:ORANGE,n:14});b.ball(.22,2.5+s*.55,2.72,-1.08,{c:'#ffe9a8',glow:true,detail:1});b.ball(.09,2.5+s*.5,2.68,-1.29,{c:INK,detail:0});b.box(.62,.1,.3,2.5+s*.55,3.02,-1.02,{c:RED,rz:s*-.22})}
     b.cyl(.13,.75,3.3,2.95,.5,{c:STEEL2,n:8});b.lathe([[.13,0],[.24,.2]],3.3,3.3,.5,{c:ORANGE,n:8})
     b.chamfer(.44,.62,.14,3.42,1.55,-1.24,{c:PALE,r:.04});b.ball(.07,3.34,1.7,-1.33,{c:GO,glow:true,gem:1});b.ball(.07,3.52,1.7,-1.33,{c:'#ff6a5c',glow:true,gem:1});b.box(.06,.26,.06,3.42,1.44,-1.36,{c:POP,rx:-.5})
   })
   // ---- baler with a bale half out, and strapped bales beside it
   b.at(11.4,0,2.2,0,()=>{
     b.box(2.2,2.5,1.7,0,1.28,.5,{c:['#1f5a56','#14878c'],bevel:.1});b.box(1.5,1.0,.08,0,1.75,-.38,{c:INK});b.box(1.36,.86,.05,0,1.75,-.41,{c:STEEL2})
     for(let i=0;i<4;i++)b.box(1.36,.04,.03,0,1.42+i*.22,-.45,{c:INK})
     b.box(1.36,.8,.9,0,.5,-.5,{c:['#a87c4e','#c79a66'],bevel:.03});for(const q of[-.4,0,.4])b.box(.05,.84,.94,q,.5,-.5,{c:INK})
     b.cyl(.2,.5,0,2.75,.5,{c:STEEL,n:8});b.box(.3,.5,.1,.95,1.4,-.4,{c:POP});b.ball(.05,.95,1.5,-.48,{c:GO,glow:true,gem:1})
   })
   // the way in from the dock stays 1.6 m clear, so finished bales wait by the hose at the west end
   for(const [u,v,h] of[[4.2,4.75,0],[4.2,4.75,.82],[3.0,4.75,0]]){b.box(1.1,.78,.85,u,.46+h,v,{c:['#a87c4e','#c79a66'],bevel:.03});for(const q of[-.3,.3])b.box(.05,.82,.89,u+q,.46+h,v,{c:INK})}
   // ---- six sorting chutes on the back wall
   // each stream comes down its own fat pipe and has its own colour, picture and bin shape
   const mark=[b=>{b.box(.26,.2,.04,0,0,0,{c:'#fff4da'});b.box(.05,.2,.05,0,0,0,{c:INK})},b=>{for(const k of[-1,0,1])b.bar([[-.14,k*.08,0],[-.04,k*.08+.04,0],[.05,k*.08-.04,0],[.14,k*.08,0]],.018,{c:'#0f2a34',n:5})},b=>{b.ball(.11,0,-.02,0,{c:'#fff4da',detail:1,s:[1,1,.4]});b.box(.03,.12,.04,.03,.12,0,{c:INK,rz:-.4})},b=>b.lathe([[.08,-.15],[.09,.02],[.035,.08],[.035,.16]],0,0,0,{c:'#eafffb',n:8,s:[1,1,.4]}),b=>b.lathe([[.001,.17],[.09,-.02],[.06,-.1],[.001,-.13]],0,0,0,{c:'#26450f',n:8,s:[1,1,.4]}),b=>{b.ball(.1,0,0,0,{c:'#fff4da',detail:0,s:[1,1,.4]});for(const k of[-1,1])b.ball(.05,k*.09,.09,0,{c:'#fff4da',gem:1,s:[1,1,.5]});b.box(.02,.2,.09,.01,0,0,{c:INK,rz:.5})}]
   STREAMS.forEach(([,c],i)=>b.at(8.15+i*.78,0,D-.75,0,()=>{
     const L=mix(c,'#ffffff',.22),Q=mix(c,INK,.45);b.lathe([[.27,0],[.35,.12],[.36,.86],[.3,1.02]],0,.02,0,{c:[Q,c],n:i%2?6:12,s:[1,1,.94]});b.cyl(.36,.07,0,1.02,0,{c:INK,n:i%2?6:12});b.lathe([[.32,0],[.22,.13],[.2,.13]],0,1.05,0,{c:L,n:12});b.cyl(.2,.03,0,1.165,0,{c:'#120d1a',n:12})
     b.bar([[0,3.3,.3],[0,2.6,.3],[0,2.3,.16]],.17,{c:[Q,c],n:9});b.ring(.19,.045,0,2.72,.3,{c:ORANGE,rx:PI/2,n:12});b.ring(.19,.05,0,2.31,.17,{c:L,rx:PI/2-.5,n:12})
     b.cyl(.31,.06,0,1.72,.24,{c:INK,rx:PI/2,n:16});b.cyl(.27,.09,0,1.72,.24,{c,rx:PI/2,n:16});b.at(0,1.72,.17,0,()=>mark[i](b))
     b.box(.5,.04,.05,0,.62,-.35,{c:L})
   }))
   b.box(4.7,.05,.1,10.1,2.12,D-.5,{c:'#fff0c8',glow:true})
   // hose reel and drain, because somebody has to wash the goo off
   b.cyl(.34,.16,5.6,1.5,D-.42,{c:ORANGE,rx:PI/2,n:12});b.cyl(.2,.2,5.6,1.5,D-.44,{c:INK,rx:PI/2,n:10});b.bar([[5.85,1.35,D-.5],[6.1,.6,D-.55],[6.6,.1,D-.8],[7.1,.09,D-1.1]],.035,{c:ORANGE,n:5})
 },'crew',level,x,y,z,0,false)
}

// Dock office: a glazed box for the dock lead, with a hatch for drivers, a kettle, a window seat and a washroom door.
export function buildDockOffice({level='0',x,z,y=0}){
 fit('yard|office',b=>{
   const W=4.4,D=3.3,H=2.9
   b.box(W,.1,D,W/2,.05,D/2,{c:'#6f8796'});b.box(W+.3,.22,D+.3,W/2,H+.1,D/2,{c:NAVY,bevel:.06});b.box(W+.34,.07,D+.34,W/2,H+.02,D/2,{c:ORANGE})
   b.box(W-.4,.04,.24,W/2,H-.04,D/2,{c:'#fff0c8',glow:true})
   b.box(W,H,.1,W/2,H/2,D-.05,{c:[NAVY,BLUE]});b.box(.1,H,D,W-.05,H/2,D/2,{c:[NAVY,BLUE]})
   for(const [u,v,w,d] of[[1.3,.06,2.6,.12],[.06,D/2,.12,D]]){b.box(w,1.0,d,u,.5,v,{c:[NAVY,'#3f6a86']});b.box(w+.02,.08,d+.12,u,1.02,v,{c:ORANGE});b.box(w-.1,1.6,.04+(w>d?0:d-.1),u,1.9,v,{c:'#bfeef0',glass:true})}
   for(const [u,v] of[[.08,.08],[1.35,.08],[2.6,.08],[3.7,.08],[.08,1.65],[.08,D-.1],[W-.1,.08]])b.box(.13,H,.13,u,H/2,v,{c:NAVY,bevel:.02})
   b.box(1.6,.85,.6,1.35,.42,.75,{c:['#8a6440','#c4935c'],bevel:.04});b.box(.5,.36,.05,1.1,1.12,.9,{c:INK});b.box(.44,.3,.03,1.1,1.12,.86,{c:'#9eeee4',glow:true})
   b.box(1.9,.42,.6,1.3,.31,D-.45,{c:[mix(ORANGE,INK,.35),ORANGE],bevel:.07});b.box(1.9,.5,.16,1.3,.78,D-.2,{c:ORANGE,bevel:.06})
   b.box(.9,.9,.5,3.7,.45,D-.4,{c:PALE,bevel:.04});b.lathe([[.1,0],[.13,.12],[.07,.24],[.02,.27]],3.55,.9,D-.4,{c:'#d2363c',n:8});for(const k of[0,1,2])b.cyl(.045,.1,3.85+k*.1,.95,D-.45,{c:['#ff7583','#ffd54a','#4cb6b0'][k],n:7})
   b.box(1.2,.7,.05,2.2,1.85,D-.13,{c:'#e9e1d0',bevel:.02});for(let k=0;k<7;k++)b.box(.26,.2,.02,1.78+.29*(k%4),2.0-.28*(k>3),D-.17,{c:['#ffd54a','#7ef3ff','#ff9a52','#7fc58a'][k%4]})
 },'crew',level,x,y,z,0,false)
}

// ---- Everything that tells a driver where to go hangs from the canopy, so nothing stands between the gate and the doors.
// Berth boards on the front edge, the two steps of the job between them, and a lamp on each bracket.
const UP=(b,w,h,c,top)=>{for(const s of[-1,1]){b.box(.1,top-h/2,.1,s*w*.36,(top+h/2)/2,0,{c:NAVY});b.box(.34,.1,.3,s*w*.36,top-.05,0,{c:ORANGE,bevel:.03})}
 b.chamfer(w+.3,h+.24,.2,0,0,0,{c:[INK,NAVY],r:.05});for(const s of[-1,1])b.box(w+.1,.05,.24,0,s*(h/2+.05),0,{c,glow:true})}
export function buildYardSigns({level='0',y=0}){
 const hang=(key,text,x,z,h,w,t,top,c,deep,{num,px=130}={})=>{fit('ys|'+key,b=>UP(b,w,t,c,top),'crew',level,x,y+h,z,-PI/2,false)
   for(const a of[-PI/2,PI/2])board({key:'ys'+key,level,x,y:y+h,z,ang:a,p:{x:0,y:0,w,h:t,z:-.11},bg:deep,px,draw:(g,W,H,L)=>{if(num){g.fillStyle=c;g.beginPath();g.arc(H*.55,H/2,H*.42,0,7);g.fill();L(g,num,H*.55,H/2,H*.62,H*.7,INK,c,c);L(g,text,H*1.12,H/2,H*.52,W-H*1.3,'#fff4da',deep,deep,'left')}else L(g,text,W/2,H/2,H*.62,W*.92,'#fff4da',deep,deep)}})}
 // the canopy's underside runs from 7.75 m at the front edge to 7.0 m over the columns
 hang('b1','Returns',-84.3,65,6.55,3.7,.86,1.1,'#ff5fa8','#6e1040',{num:'1'});hang('b2','Inbound',-84.3,73.5,6.55,3.7,.86,1.1,'#2fc4b2','#103e47',{num:'2'});hang('b3','Inbound',-84.3,80.5,6.55,3.7,.86,1.1,'#2fc4b2','#103e47',{num:'3'})
 hang('un','Unload',-84.3,69.25,6.55,2.5,.62,1.1,'#ffc93f','#1d3550');hang('ct','Count and check',-44.9,65.4,3.55,3.1,.62,.95,'#7dff9a','#123a34');hang('sc','Scan',-77.6,73.5,6.05,2.3,.6,.95,'#7ef3ff','#1d3550');hang('af','Air freight',-73.2,77,6.75,4.6,.8,.85,'#ffc93f','#251e40',{px:110})
 // berth 4 has its board on the waste yard's own gable
 fit('ys|b4',b=>{b.chamfer(3.6,1.0,.14,0,0,0,{c:[INK,NAVY],r:.05});for(const s of[-1,1])b.box(3.4,.05,.18,0,s*.45,0,{c:'#c79a66',glow:true});for(const s of[-1,1])b.box(.12,1.1,.4,s*1.5,-.2,.2,{c:ORANGE})},'crew',level,-70.45,y+4.25,87.7,-PI/2,false)
 board({key:'ysb4',level,x:-70.45,y:y+4.25,z:87.7,ang:-PI/2,p:{x:0,y:0,w:3.3,h:.78,z:-.08},bg:'#4a2f1c',px:130,draw:(g,W,H,L)=>{g.fillStyle='#e0a868';g.beginPath();g.arc(H*.55,H/2,H*.42,0,7);g.fill();L(g,'4',H*.55,H/2,H*.62,H*.7,INK,'#e0a868','#e0a868');L(g,'Waste',H*1.12,H/2,H*.56,W-H*1.3,'#fff4da','#4a2f1c','#4a2f1c','left')}})
 fit('ys|scan',b=>{ // the scan bar over the pallet road: a lit rib under the canopy and two knee-high eyes beside the road
   b.at(-77.6,0,73.5,-PI/2,()=>{b.box(2.9,.2,.34,0,5.45,0,{c:[NAVY,'#4c7ea0'],bevel:.05});b.box(2.7,.05,.2,0,5.34,0,{c:'#7ef3ff',glow:true});for(const s of[-1,1]){b.chamfer(.36,.8,.36,s*1.5,.42,0,{c:[NAVY,'#4c7ea0'],r:.06});b.chamfer(.42,.1,.42,s*1.5,.86,0,{c:POP,r:.03});b.ball(.13,s*1.32,.6,0,{c:'#7ef3ff',glow:true,detail:1})}})
   for(const s of[-1,1])b.box(.46,.07,23,-78.6,6.75+s*.47,72.5,{c:ORANGE});b.box(.05,.05,22,-78.84,6.75,72.5,{c:WARM2,glow:true})
   for(const z of[61,84])for(const s of[-1,1])b.bar([[-78.6,5.0,z],[-78.6,6.4,z+(z<70?1:-1)*1.7]],.09,{c:ORANGE,n:5})
   // bell lamps between the boards, where three masts used to stand
   for(const [x,z] of[[-82.2,62.6],[-82.2,69.25],[-82.2,82.8],[-74.6,67.6],[-74.6,82.4]]){b.cyl(.03,1.0,x,7.0,z,{c:INK,n:5});b.lathe([[.08,.5],[.2,.42],[.5,.06],[.54,0]],x,6.05,z,{c:[NAVY,ORANGE],n:12});b.cyl(.4,.05,x,6.07,z,{c:WARM2,glow:true,n:12})}
 },'crew',level,0,y,0,0,false)
}
const WARM2='#ffe4a6'
// ---- Drive Up: two bell lamps over every bay, each with a ring in the colour of its number.
const BAY=['#3fd0c0','#ffb845','#ff7f6e','#6fb6ff']
export function buildBayLamps({level='0',y=0}){
 const lamp=(c,x,h,z,s=1)=>fit('bl|'+c+s,b=>{b.cyl(.025,.5,0,.62,0,{c:INK,n:5});b.cyl(.13,.05,0,.86,0,{c:ORANGE,n:8});b.lathe([[.06,.42],[.17,.36],[.24,.2],[.46*s,.02],[.5*s,0]],0,0,0,{c:[mix(NAVY,INK,.3),'#3f6a86'],n:9});b.ring(.5*s,.055,0,.0,0,{c,glow:true,rx:PI/2,n:12,m:3});b.lathe([[.001,-.1],[.2*s,-.05],[.33*s,.05]],0,0,0,{c:WARM2,glow:true,n:8})},'crew',level,x,y+h,z,0,false)
 fit('bl|ribs',b=>{for(let k=0;k<4;k++){const y0=3.7-(k%2)*.35-.13,z=k*8+4;for(const x of[-81.6,-76.5,-71.6]){b.box(.22,.12,7.6,x,y0-.06,z,{c:['#3f6a86','#6fa0b4'],bevel:.02});b.box(.07,.03,7.0,x,y0-.13,z,{c:'#ffd9a0',glow:true})}for(const q of[-3.7,0,3.7])b.box(11.6,.09,.16,-76.65,y0-.04,z+q,{c:mix(BAY[k],INK,.35)})}for(let i=0;i<5;i++)b.box(5.2,.1,.18,-92.6,3.4,8.7+i*3.4,{c:mix(BAY[i%4],INK,.35)})},'crew',level,0,y,0,0,false)
 for(let k=0;k<4;k++){const h=3.7-(k%2)*.35-1.02;for(const j of[0,1])for(const x of[-79.4,-73.6])lamp(BAY[k],x,h,k*8+2+j*4)}
 for(let i=0;i<4;i++)for(const x of[-91.4])lamp(BAY[(i+1)%4],x,2.44,10.25+i*3.5,1.15)
}
