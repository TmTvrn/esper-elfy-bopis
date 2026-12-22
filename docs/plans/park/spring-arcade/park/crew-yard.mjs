// The waste yard behind the dock hall: a walled court with a compactor, a baler and six sorting chutes under one low roof.
// Everything the park throws away ends here, so each stream has its own colour from the hatch rooms to the truck.
import {fit} from './walls.mjs'
import {mix,PI} from './kit.mjs'
const NAVY='#2c4560',BLUE='#5d7f9a',PALE='#c9dde0',ORANGE='#ff9a52',INK='#1c1826',POP='#ffd54a',GO='#7dff9a',STEEL='#b7bfc7',STEEL2='#77818e',GREEN='#34564a',GREEN2='#4a6e5a'
export const STREAMS=[['Card','#c79a66'],['Film','#7ef3ff'],['Food','#86c95d'],['Glass','#4cb6b0'],['Goo','#b4f53a'],['Broken toys','#ff7583']]
export function wasteYard({level='0',x=-70,z=85,y=0}){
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
   for(const u of[.15,4.6,8.7,12.7])b.box(.22,H,.22,u,H/2,.2,{c:NAVY,bevel:.03})
   // ---- compactor: a long ribbed body, a ram house and a feed mouth with a drop bar
   b.at(4,0,1.95,0,()=>{
     b.box(5.2,2.2,2.7,-1.1,1.35,0,{c:['#7a3f22','#c4633f'],bevel:.12});b.box(5.4,.24,2.9,-1.1,.2,0,{c:INK})
     for(let i=0;i<6;i++)b.box(.16,2.3,2.84,-3.4+i*.92,1.35,0,{c:'#8c3f30',bevel:.03})
     b.box(2.2,2.7,2.5,2.6,1.4,0,{c:[NAVY,BLUE],bevel:.14});b.box(1.5,1.1,.1,2.6,1.55,-1.28,{c:INK});b.box(1.3,.9,.06,2.6,1.55,-1.32,{c:['#0c0914','#3a2a1c']})
     b.box(1.8,.1,.5,2.6,.92,-1.45,{c:POP,bevel:.03});for(let i=0;i<5;i++)b.box(.16,.02,.5,1.95+i*.32,.98,-1.45,{c:INK})
     b.cyl(.14,1.7,.9,2.72,.5,{c:STEEL,rz:PI/2,n:8});b.cyl(.22,.4,1.7,2.72,.5,{c:ORANGE,rz:PI/2,n:8})
     b.box(.5,.7,.16,3.35,1.6,-1.34,{c:PALE,bevel:.03});b.ball(.06,3.25,1.75,-1.45,{c:GO,glow:true,detail:0});b.ball(.06,3.45,1.75,-1.45,{c:'#ff6a5c',glow:true,detail:0})
     b.cyl(.1,.2,3.3,2.86,-.6,{c:INK,n:8});b.ball(.13,3.3,3.04,-.6,{c:POP,glow:true,detail:0})
   })
   // ---- baler with a bale half out, and strapped bales beside it
   b.at(10.6,0,2,0,()=>{
     b.box(2.2,2.5,1.7,0,1.28,.5,{c:['#1f5a56','#14878c'],bevel:.1});b.box(1.5,1.0,.08,0,1.75,-.38,{c:INK});b.box(1.36,.86,.05,0,1.75,-.41,{c:STEEL2})
     for(let i=0;i<4;i++)b.box(1.36,.04,.03,0,1.42+i*.22,-.45,{c:INK})
     b.box(1.36,.8,.9,0,.5,-.5,{c:['#a87c4e','#c79a66'],bevel:.03});for(const q of[-.4,0,.4])b.box(.05,.84,.94,q,.5,-.5,{c:INK})
     b.cyl(.2,.5,0,2.75,.5,{c:STEEL,n:8});b.box(.3,.5,.1,.95,1.4,-.4,{c:POP});b.ball(.05,.95,1.5,-.48,{c:GO,glow:true,detail:0})
   })
   for(const [u,v,h] of[[12.1,1.2,0],[12.1,1.2,.82],[12.1,2.2,0]]){b.box(1.1,.78,.85,u,.46+h,v,{c:['#a87c4e','#c79a66'],bevel:.03});for(const q of[-.3,.3])b.box(.05,.82,.89,u+q,.46+h,v,{c:INK})}
   // ---- six sorting chutes on the back wall
   STREAMS.forEach(([,c],i)=>b.at(8.15+i*.78,0,D-.75,0,()=>{
     b.box(.7,1.05,.62,0,.55,0,{c:[mix(c,INK,.45),c],bevel:.06});b.box(.74,.1,.7,0,1.1,0,{c:INK});b.cyl(.21,.06,0,1.17,0,{c:mix(c,'#ffffff',.3),n:10});b.cyl(.16,.07,0,1.18,0,{c:INK,n:10})
     b.box(.5,.32,.03,0,1.75,.2,{c:PALE,bevel:.01});b.box(.42,.24,.02,0,1.75,.17,{c})
   }))
   // hose reel and drain, because somebody has to wash the goo off
   b.cyl(.34,.16,5.6,1.5,D-.42,{c:ORANGE,rx:PI/2,n:12});b.cyl(.2,.2,5.6,1.5,D-.44,{c:INK,rx:PI/2,n:10});b.bar([[5.85,1.35,D-.5],[6.1,.6,D-.55],[6.6,.1,D-.8],[7.1,.09,D-1.1]],.035,{c:ORANGE,n:5})
 },'crew',level,x,y,z,0,false)
}

// Dock office: a glazed box for the dock lead, with a hatch for drivers, a kettle, a window seat and a washroom door.
export function dockOffice({level='0',x,z,y=0}){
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
