// Show control: one wall that shows the whole day, and the desk where somebody gives the go.
// The half ring runs from sunrise to midnight, and a sun on a long arm stands at the park's own hour. Round it every land has a
// window of its own. Below the horizon hang the cues: done, now, next. The GO button on the desk starts the Turn of the Tide.
// Local frame: the wall stands at z 0, x runs along it, the room lies in front (minus z) and opens onto the crew street.
import {parkHour} from '../core/park-hour.mjs'
import {addTouchable} from '../core/touchables.mjs'
import {fit} from '../style/walls.mjs'
import {mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'
import {turn,turnOn} from '../motion/turn-of-the-tide.mjs'
import {cue} from '../sound/index.mjs'
import {LANDS} from '../core/lands.mjs'
import {crest} from '../style/crests.mjs'
import {addMovingModel,addInstancedModel} from '../core/place-model.mjs'
const NIGHT='#191440',INDIGO='#2c2468',VIOLET='#54409c',INK='#120f2c',GOLD='#f0b95a',DIM='#a8742f',CREAM='#fff2d4',WARM='#ffe4a6',CYAN='#58e6e6',GREEN='#74f59a',AMBER='#ffb845',ROSE='#ff6f91',ORANGE='#ff9a52',STEEL='#b7bfc7'
const F=.035,CY=1.74,R0=.86,R1=1.6,RW=2.13,RB=2.5
const RING=['star','tide','pipe','dig','yard','orchard','market','clock','collect','midway','paper','cloud']
// two hours each, from six in the morning to midnight
const SKY=['#e07f6c','#e0b062','#84b9d6','#4fa3d4','#3f8fc4','#dba84e','#de6f3c','#6f3fa6','#28247a']
const pol=(r,a)=>[r*cos(a),CY+r*sin(a)]
const arc=(r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>pol(r,a0+(a1-a0)*i/n))
const star=(r,k=.45,n=5)=>Array.from({length:n*2},(_,i)=>{const t=PI/2+i*PI/n,q=i%2?r*k:r;return [q*cos(t),q*sin(t)]})
/** Where the arm points at an hour. Between midnight and six it swings back underneath. */
const angle=h=>h>=6?PI-(h-6)/18*PI:-h/6*PI
const angleOf=i=>PI-.13-i*(PI-.26)/11

// Seven cues of one day, drawn about 0.4 m wide.
const CUES=[
 b=>{b.ring(.15,.024,0,.01,0,{c:CREAM,arc:PI,n:10,m:4});for(const s of[-1,1])b.box(.045,.16,.04,s*.15,-.07,0,{c:CREAM});b.ball(.05,0,-.03,0,{c:GOLD,glow:true,detail:1})},
 b=>{b.cyl(.13,.15,0,-.05,0,{c:[ROSE,'#ffb98a'],n:10});for(const y of[-.125,.025])b.ring(.133,.016,0,y,0,{c:CREAM,n:12,m:4,rx:PI/2});for(const s of[-1,1]){b.bar([[s*.04,.05,-.05],[s*.15,.2,-.05]],.014,{c:CREAM,n:4});b.ball(.03,s*.15,.2,-.05,{c:GOLD,detail:0})}},
 b=>{const P=[];for(let i=0;i<=10;i++){const a=PI+PI*i/10;P.push([.17*cos(a),.05+.21*sin(a)])}P.push([.13,.14],[0,.1],[-.13,.14]);b.slab(P,.05,0,0,0,{c:[ '#ffcf6a',CREAM]});for(const s of[-1,1])b.slab([[-.045,0],[0,.035],[.045,0],[0,-.02]],.02,s*.075,.02,-.03,{c:INK});b.bar([[-.08,-.06,-.03],[0,-.11,-.035],[.08,-.06,-.03]],.014,{c:INK,n:5})},
 b=>{b.lathe([[.001,-.16],[.09,-.1],[.1,-.03],[.05,.08],[.001,.2]],0,0,0,{c:['#2bd3d6','#d8fffb'],n:8,glow:true});for(const s of[-1,1])b.bar([[s*.13,-.13,0],[s*.19,-.03,0],[s*.16,.08,0]],.016,{c:CREAM,n:5})},
 b=>{b.lathe([[.05,-.15],[.11,-.08],[.12,.02],[.05,.11]],0,0,0,{c:['#ff8f3c','#ffe08a'],n:8,glow:true});b.cyl(.06,.025,0,.12,0,{c:GOLD,n:8});b.cyl(.055,.025,0,-.16,0,{c:GOLD,n:8});b.ring(.05,.01,0,.17,0,{c:GOLD,n:10,m:4});b.bar([[0,-.17,0],[0,-.22,0]],.01,{c:ROSE,n:4})},
 b=>{b.ball(.13,0,.05,0,{c:['#8d5cf0','#d7a6ff'],detail:2,s:[1,1.12,.6]});b.lathe([[.03,0],[.001,.03]],0,-.125,0,{c:'#8d5cf0',n:6});b.bar([[0,-.12,0],[.03,-.17,0],[-.02,-.23,0]],.009,{c:CREAM,n:4})},
 b=>{for(let i=0;i<9;i++){const a=i*tau/9,r=i%2?.15:.2;b.bar([[.05*cos(a),.05*sin(a),0],[r*cos(a),r*sin(a),0]],t=>.008+.012*t,{c:[GOLD,ROSE,CYAN][i%3],n:4,glow:true});b.ball(.024,r*cos(a),r*sin(a),0,{c:CREAM,glow:true,detail:0})}b.ball(.035,0,0,0,{c:CREAM,glow:true,detail:0})},
]
const STATE=['done','done','done','now','next','later','later']

function wall(b){
 // the flat: a tall round head on a straight foot, with a sunburst behind it
 for(let i=0;i<15;i++){const a=PI*(i+.5)/15,w=.05;b.slab([pol(RB-.1,a+w),pol(RB+(i%2?.2:.32),a),pol(RB-.1,a-w)],.06,0,F,.1,{c:i%2?[VIOLET,'#7a5fd0']:[DIM,GOLD]})}
 b.slab([[-2.92,0],[2.92,0],[2.92,CY-.12],...arc(RB,-.0,PI,30),[-2.92,CY-.12]],.12,0,F,.05,{c:[NIGHT,INDIGO]})
 b.bar(arc(RB,0,PI,30).map(([x,y])=>[x,y+F,-.03]),.045,{c:GOLD,n:6,smooth:false})
 for(let i=0;i<=26;i++){const [x,y]=pol(RB,PI*i/26);b.ball(.034,x,y+F,-.085,{c:WARM,glow:true,detail:0})}
 // the day, nine pieces of two hours
 SKY.forEach((c,i)=>{const a=PI-i*PI/9,e=PI-(i+1)*PI/9
   b.slab([...arc(R0,a,e,3),...arc(R1,e,a,3)],.03,0,F,-.03,{c,glow:true});if(i)b.bar([[...pol(R0,a)],[...pol(R1,a)]].map(([x,y])=>[x,y+F,-.055]),.014,{c:DIM,n:4})})
 for(const [r,w] of [[R0,.035],[R1,.04]])b.bar(arc(r,0,PI,24).map(([x,y])=>[x,y+F,-.05]),w,{c:[DIM,GOLD],n:6,smooth:false})
 const on=(i,fn)=>{const [x,y]=pol(1.24,PI-(i+.5)*PI/9);b.at(x,y+F,-.065,0,()=>fn())},S=(r,n)=>{b.cyl(r,.03,0,0,0,{c:CREAM,n:12,rx:PI/2,glow:true});for(let k=0;k<n;k++){const a=k*tau/n;b.bar([[r*1.35*cos(a),r*1.35*sin(a),0],[r*1.9*cos(a),r*1.9*sin(a),0]],.014,{c:CREAM,n:4,glow:true})}}
 const puff=(x,y,s)=>{for(const [u,v,r] of [[-.1,0,.07],[0,.04,.09],[.1,0,.07]])b.ball(r*s,x+u*s,y+v*s,0,{c:['#c9dcec','#ffffff'],detail:1,s:[1,.85,.4]})}
 on(0,()=>S(.055,6));on(1,()=>puff(0,0,1));on(2,()=>S(.065,8));on(3,()=>{puff(.02,.05,.8);puff(-.04,-.1,.6)});on(4,()=>S(.085,10));on(5,()=>puff(0,0,.9))
 on(6,()=>S(.075,8));on(7,()=>{for(const [x,y,r] of [[-.08,.07,.07],[.09,-.02,.05],[-.02,-.11,.04]])b.slab(star(r),.02,x,y,0,{c:CREAM,glow:true})})
 on(8,()=>{b.slab([...Array.from({length:9},(_,k)=>{const a=.6+k*(tau-1.7)/8;return [.12*cos(a),.12*sin(a)]}),...Array.from({length:7},(_,k)=>{const a=.6+(6-k)*(tau-1.7)/6;return [.045+.085*cos(a),.03+.085*sin(a)]})],.03,0,0,0,{c:CREAM,glow:true});b.slab(star(.04),.02,.13,-.09,0,{c:CREAM,glow:true})})
 // inside the ring: the mountain with its wheel, and lights in the windows
 b.slab([...arc(R0-.03,0,PI,18)],.02,0,F,-.03,{c:['#3b2f8a','#1d1850']})
 const hill=(P,z,c)=>b.slab(P.map(([x,y])=>[x,CY+y]),.03,0,F,z,{c})
 hill([[-.8,.01],[-.62,.3],[-.48,.22],[-.26,.56],[-.12,.4],[.06,.66],[.26,.38],[.44,.46],[.66,.2],[.8,.01]],-.055,['#5b46b4','#8d74e0']);hill([[-.82,.01],[-.58,.16],[-.36,.1],[-.1,.26],[.14,.12],[.4,.22],[.82,.01]],-.085,['#1f6f78','#39b39a'])
 b.slab([[-.03,.1],[.03,.1],[.06,.32],[-.06,.32]].map(([x,y])=>[x+.36,CY+y]),.02,0,F,-.095,{c:DIM});b.ring(.17,.014,.36,CY+.4+F,-.11,{c:GOLD,n:18,m:4});for(let k=0;k<8;k++){const a=k*tau/8;b.bar([[.36,CY+.4+F,-.11],[.36+.17*cos(a),CY+.4+F+.17*sin(a),-.11]],.007,{c:GOLD,n:4});b.ball(.022,.36+.17*cos(a),CY+.4+F+.17*sin(a),-.125,{c:k%2?ROSE:CYAN,glow:true,detail:0})}
 for(const [x,y] of [[-.4,.2],[-.3,.3],[-.16,.18],[.02,.34],[.1,.2],[-.02,.46],[-.54,.12],[.6,.1]])b.box(.03,.045,.012,x,CY+y+F,-.105,{c:WARM,glow:true})
 // twelve windows, one for every land
 RING.forEach((k,i)=>{const L=LANDS[k],[x,y]=pol(RW,angleOf(i))
   b.cyl(.225,.05,x,y+F,-.02,{c:[mix(L.wall[0],INK,.25),L.wall[1]],n:18,rx:PI/2});b.ring(.235,.03,x,y+F,-.05,{c:L.metal[0],n:20,m:5});crest(b,k,x,y+F-.155,-.1,.92)})
 // the horizon: a shelf that carries the ring
 b.chamfer(5.9,.1,.26,0,CY-.03+F,-.06,{c:[DIM,GOLD],r:.03});b.box(5.7,.02,.02,0,CY-.1+F,-.16,{c:CYAN,glow:true})
 // the cues of the day
 CUES.forEach((draw,i)=>{const s=STATE[i],big=s==='now'?1.18:1,x=-2.42+i*.807,y=1.255+F,g={done:['#28305e','#3d4a86'],now:['#0d6a52','#1fae7c'],next:['#8a4a1c','#d98a35'],later:[INDIGO,VIOLET]}[s]
   b.chamfer(.68*big,.58*big,.07,x,y,-.06-.03*(big>1),{c:g,r:.035});b.box(.6*big,.5*big,.012,x,y,-.1-.03*(big>1),{c:mix(g[0],INK,.35)})
   b.at(x,y,-.15-.03*(big>1),0,()=>draw(b),big*1.02);if(s==='done'||s==='later')b.chamfer(.3,.04,.05,x,y+.32,-.08,{c:s==='done'?'#5a6cae':'#6a55b4',r:.012})
   if(s==='done')b.bar([[x+.17,y-.19,-.13],[x+.21,y-.23,-.13],[x+.28,y-.14,-.13]],.014,{c:GREEN,n:4,smooth:false})})
 // foot: patch bays with their cables, and flat drawers for the cue sheets
 b.chamfer(5.86,.86,.36,0,.43+F,-.16,{c:[INK,NIGHT],r:.03});b.box(5.92,.05,.42,0,.86+F,-.16,{c:VIOLET,bevel:.012});b.box(5.8,.09,.03,0,.05+F,-.35,{c:INK})
 for(const s of[-1,1])b.at(s*1.98,.48+F,-.35,0,()=>{b.box(1.62,.56,.03,0,0,0,{c:['#3a3a5e','#5a5a86'],bevel:.01})
   for(let r=0;r<3;r++)for(let k=0;k<9;k++){const u=-.68+k*.17,v=.16-r*.16;b.cyl(.036,.02,u,v,-.025,{c:STEEL,n:8,rx:PI/2});b.cyl(.02,.02,u,v,-.032,{c:INK,n:6,rx:PI/2})}
   for(let k=0;k<7;k++){const a=-.68+.17*((k*4)%9),e=-.68+.17*((k*4+3+k%3)%9),v=.16-.16*(k%3),w=.16-.16*((k+1)%3),c=LANDS[RING[(k*5+(s>0?2:0))%12]].pop;b.bar([[a,v,-.04],[a+(e-a)*.2,Math.min(v,w)-.16,-.12],[a+(e-a)*.75,Math.min(v,w)-.18,-.12],[e,w,-.04]],.014,{c,n:4});for(const [u,q] of [[a,v],[e,w]])b.cyl(.022,.05,u,q,-.05,{c,n:6,rx:PI/2})}})
 for(let r=0;r<4;r++)for(const s of[-1,1]){b.box(1.04,.16,.03,s*.54,.18+r*.18+F,-.35,{c:[VIOLET,'#6b55b8'],bevel:.01});b.box(.24,.03,.03,s*.54,.18+r*.18+F,-.375,{c:GOLD})}
}
// The street side of the flat, for whoever waits at the lift: what the audience never sees, tidied up.
function behind(b){
 b.at(0,F,.13,PI,()=>{b.box(5.8,1.6,.03,0,.82,0,{c:[NIGHT,INDIGO]});for(const u of[-2.7,-1.9,-1.1])b.box(.09,2.7,.07,u,1.5,-.05,{c:['#8a5a34','#c08a52']});for(const y of[.5,1.6,2.75])b.box(1.8,.08,.05,-1.9,y,-.06,{c:'#a8713f'})})
}
// On the side wall: the small things that go on tonight, two rows of three.
function props(b){
 b.at(-2.98,F,-1.22,PI/2,()=>{b.box(1.56,1.3,.04,0,2.1,.0,{c:[NIGHT,INDIGO],bevel:.01});for(const y of[1.5,2.12])b.chamfer(1.6,.045,.27,0,y,-.13,{c:[DIM,GOLD],r:.012});b.chamfer(1.62,.2,.06,0,2.76,-.03,{c:[INK,VIOLET],r:.02});for(const u of[-.78,.78])b.box(.05,1.3,.06,u,2.1,-.03,{c:[DIM,GOLD]})
   b.at(-.48,1.67,-.13,.2,()=>CUES[1](b),.82);b.at(0,1.72,-.13,-.1,()=>CUES[4](b),.8);b.at(.48,1.69,-.12,0,()=>CUES[2](b),.85)
   b.at(-.48,2.3,-.13,0,()=>CUES[3](b),.75);b.at(.02,2.145,-.13,.15,()=>{b.cyl(.13,.012,0,.006,0,{c:[INK,VIOLET],n:14});b.lathe([[.085,.01],[.09,.17],[.001,.175]],0,0,0,{c:[INK,VIOLET],n:12});b.cyl(.09,.03,0,.03,0,{c:ROSE,n:12})})
   b.at(.48,2.145,-.13,0,()=>{for(const [u,q,c] of [[-.07,.12,CYAN],[.03,0,GOLD],[.1,-.18,ROSE]]){b.bar([[u,0,0],[u+q*.35,.2,0]],.01,{c:CREAM,n:4});b.slab(star(.055),.02,u+q*.42,.24,0,{c,glow:true})}b.lathe([[.1,0],[.13,.1],[.1,.1]],.01,0,0,{c:[DIM,GOLD],n:9})})})
}

// ---- the desk: a horseshoe round two chairs. Its middle is (0, -4.2); r counts from there, f turns to the right.
const MZ=-4.2,seat=(b,f,r,fn)=>b.at(r*sin(f),F,MZ+r*cos(f),-f,fn),top=z=>.964+z*.3634,SL=.3486 // height and tilt of the slope in the middle of one of its five sides
function desk(b){
 const bow=(p,o)=>b.lathe(p,0,F,MZ,{n:5,arc:2,ry:PI-1,...o})
 bow([[3.34,0],[3.36,1.06],[3.44,1.08],[3.44,1.13],[3.28,1.13],[3.28,1.06]],{c:[INK,INDIGO]});bow([[3.28,1.06],[2.55,.8]],{c:['#32285f','#463a86']});bow([[2.55,.8],[2.5,.79],[2.5,.73],[2.62,.7],[2.9,.68],[2.94,0]],{c:[INK,VIOLET]})
 bow([[2.497,.775],[2.497,.745]],{c:CYAN,glow:true});bow([[3.45,1.115],[3.45,1.095]],{c:GOLD});bow([[3.45,1.09],[3.45,1.12],[3.27,1.137],[3.27,1.12]],{c:[DIM,GOLD]});bow([[2.93,.16],[2.93,.1]],{c:CYAN,glow:true})
 for(const s of[-1,1])seat(b,s*1.0,2.95,()=>b.at(s*.02,0,0,PI/2,()=>{b.slab([[-.47,0],[.49,0],[.51,1.16],[-.47,.84]],.09,0,0,0,{c:[INK,VIOLET],bevel:.015});b.slab(star(.13),.12,.04,.55,0,{c:GOLD})}))
 // middle: the button that starts it all, the open cue book and a talkback microphone
 seat(b,0,2.95,()=>{
   b.at(.22,top(-.1),-.1,0,()=>{b.cyl(.17,.05,0,.02,0,{c:[DIM,GOLD],n:18,rx:SL});b.ring(.15,.018,0,.05,0,{c:ORANGE,n:18,m:4,rx:SL+PI/2})})
   b.at(-.27,top(-.1)+.025,-.1,0,()=>{b.box(.62,.025,.42,0,0,0,{c:'#7a2f4c',rx:SL});for(const s of[-1,1]){b.box(.29,.02,.38,s*.148,.02,0,{c:CREAM,rx:SL,rz:s*.05});for(let i=0;i<6;i++){const v=.13-i*.052;b.box(.21-.045*((i*2)%3),.008,.016,s*.148-.012,.036+v*.3634,v,{c:[ROSE,'#5a6cae','#1fae7c','#5a6cae',GOLD,'#5a6cae'][i],rx:SL})}}b.bar([[.2,.02,-.17],[.36,.05,-.08]],.011,{c:AMBER,n:5})})
   for(const i of[0,1,2,6])b.chamfer(.085,.03,.06,-.4+i*.135,top(.26)+.014,.26,{c:LANDS[RING[i]].pop,glow:i<3,r:.008,rx:SL})
   b.bar([[.5,1.1,.34],[.54,1.34,.3],[.42,1.46,.12],[.3,1.42,-.02]],.013,{c:STEEL,n:5});b.ball(.04,.29,1.41,-.04,{c:INK,detail:1});b.cyl(.05,.02,.5,1.1,.34,{c:INK,n:10})})
 // left and right of it: long faders, a lamp on each, meters on the ledge
 for(const s of[-1,1])seat(b,s*.4,2.95,()=>{
   b.box(1.04,.012,.5,0,top(-.05)+.006,-.05,{c:'#1e1a48',rx:SL});for(let i=0;i<10;i++){const x=-.45+i*.1;b.box(.014,.006,.36,x,top(-.07)+.016,-.07,{c:INK,rx:SL});b.ball(.014,x,top(.17)+.02,.17,{c:i%3?GREEN:AMBER,glow:true,detail:0})}
   for(let i=0;i<5;i++)b.cyl(.026,.03,-.4+i*.2,top(.27)+.015,.27,{c:[INK,STEEL],n:8,rx:SL})
   b.chamfer(.9,.12,.08,0,1.18,.44,{c:[INK,INDIGO],r:.02});for(let i=0;i<12;i++)b.box(.045,.02+.06*Math.abs(sin(i*1.9+s)),.012,-.38+i*.069,1.145+.03*Math.abs(sin(i*1.9+s)),.395,{c:i%4===3?AMBER:CYAN,glow:true})})
 // the ends: pads for the lamps on one side, round meters and a telephone on the other
 seat(b,-.8,2.95,()=>{for(let r=0;r<4;r++)for(let i=0;i<7;i++)b.chamfer(.11,.03,.085,-.42+i*.14,top(-.26+r*.125)+.014,-.26+r*.125,{c:LANDS[RING[(i*2+r*5)%12]][i%2?'pop':'glow'],glow:(i*3+r*2)%5<3,r:.01,rx:SL})
   b.bar([[-.3,1.1,.4],[-.34,1.42,.34],[-.18,1.56,.16]],.014,{c:GOLD,n:5});b.lathe([[.12,0],[.07,.07],[.02,.1]],-.16,1.47,.12,{c:[ORANGE,GOLD],n:10,rx:-.5});b.ball(.045,-.16,1.48,.115,{c:WARM,glow:true,detail:1})})
 seat(b,.8,2.95,()=>{for(let i=0;i<3;i++){const x=-.36+i*.24;b.cyl(.1,.03,x,top(.08)+.016,.08,{c:GOLD,n:14,rx:SL});b.cyl(.085,.034,x,top(.08)+.018,.08,{c:CREAM,n:14,rx:SL});b.at(x,top(.08)+.04,.08,0,()=>b.box(.012,.006,.075,.02*(i-1),0,.01,{c:'#d8362c',rx:SL,ry:.5*(i-1)}))}
   for(let i=0;i<5;i++)b.chamfer(.09,.03,.07,-.4+i*.13,top(-.22)+.014,-.22,{c:[ROSE,GOLD,GREEN,CYAN,VIOLET][i],glow:i!==4,r:.01,rx:SL})
   b.chamfer(.2,.07,.26,.38,top(-.02)+.04,-.02,{c:['#b8402f',ORANGE],r:.03,rx:SL});b.bar([[.38,top(-.02)+.12,-.14],[.38,top(-.02)+.17,-.02],[.38,top(-.02)+.16,.1]],.022,{c:'#b8402f',n:6});for(const z of[-.15,.11])b.ball(.042,.38,top(z)+.11,z,{c:'#b8402f',detail:1})
   b.cyl(.045,.1,-.1,1.19,.4,{c:[ROSE,'#ffb98a'],n:10});b.ring(.03,.009,-.05,1.19,.4,{c:ROSE,n:8,m:4})
   // somebody's small friend keeps an eye on the ledge
   b.at(.24,1.14,.4,.2,()=>{b.lathe([[.07,0],[.085,.06],[.06,.13],[.001,.17]],0,0,0,{c:['#2fa88f','#a6f0cf'],n:8});for(const u of[-.028,.028]){b.ball(.022,u,.1,-.062,{c:'#ffffff',detail:1});b.ball(.011,u,.1,-.08,{c:INK,detail:0})}for(const u of[-1,1])b.bar([[u*.02,.15,0],[u*.05,.21,0]],.008,{c:GOLD,n:4})})})
 // a stand with two headsets
 seat(b,.36,3.37,()=>{});seat(b,-.18,3.36,()=>{b.cyl(.06,.02,0,1.14,0,{c:INK,n:10});b.cyl(.012,.26,0,1.26,0,{c:STEEL,n:6});b.ring(.085,.013,0,1.32,0,{c:VIOLET,arc:PI,n:12,m:4});for(const u of[-.085,.085])b.cyl(.036,.035,u,1.31,0,{c:ORANGE,n:8,rz:PI/2})})
}
// The button is pressed standing up, so the middle of the horseshoe stays free: 1.6 m between the two chairs.
function chairs(b){for(const [f,c,a] of [[-.62,ROSE,0],[.62,'#2fb8b0',-.5]])seat(b,f,2.02,()=>b.at(0,0,0,a,()=>{
  for(let i=0;i<5;i++){const q=i*tau/5;b.bar([[0,.09,0],[.27*sin(q),.05,.27*cos(q)]],.022,{c:STEEL,n:5});b.ball(.03,.27*sin(q),.03,.27*cos(q),{c:INK,detail:0})}
  b.cyl(.03,.3,0,.24,0,{c:STEEL,n:8});b.lathe([[.1,.36],[.24,.39],[.26,.44],[.22,.47],[.001,.475]],0,0,0,{c:[mix(c,INK,.35),c],n:12})
  b.bar([[0,.4,-.2],[0,.5,-.28],[0,.72,-.27]],.02,{c:STEEL,n:5});b.slab([[-.2,-.13],[.2,-.13],[.23,.06],[.12,.17],[-.12,.17],[-.23,.06]],.06,0,.82,-.25,{c:[mix(c,INK,.3),c],bevel:.02,rx:-.1})}))}
// The front of the room: a small stage opening onto the crew street, a low rail left and right, a floor that carries the day on.
function front(b){
 b.at(0,F,-3.42,0,()=>{
   for(const s of[-1,1]){b.chamfer(.2,3.35,.2,s*2.86,1.68,0,{c:[INK,VIOLET],r:.04});for(const y of[.12,1.02,3.2])b.box(.25,.07,.25,s*2.86,y,0,{c:[DIM,GOLD],bevel:.015})
     b.chamfer(1.36,.09,.12,s*2.08,.98,0,{c:[DIM,GOLD],r:.02});b.chamfer(1.36,.16,.1,s*2.08,.1,0,{c:[INK,INDIGO],r:.02});b.box(1.3,.76,.02,s*2.08,.56,0,{c:'#8fd8f0',glass:true});for(let i=0;i<3;i++)b.slab(star(.1+.03*(i%2)),.03,s*(1.66+.42*i),.52+.1*(i%2),0,{c:CREAM})
     b.chamfer(.13,1.04,.13,s*1.4,.52,0,{c:[INK,VIOLET],r:.03});b.ball(.085,s*1.4,1.11,0,{c:WARM,glow:true,detail:1})
     if(s<0){b.chamfer(.72,.27,.05,-2.86,2.42,-.075,{c:[DIM,GOLD],r:.02});b.cyl(.09,.05,-2.86,2.66,-.1,{c:[DIM,GOLD],n:10})}
     // curtain tied back
     for(let i=0;i<5;i++)b.bar([[s*(2.7-.1*i),3.2,.05],[s*(2.72-.055*i),1.9,.05],[s*(2.74-.03*i),1.28,.05],[s*(2.72-.07*i),.36,.05]],.055,{c:i%2?'#6b2f8a':'#8a45a8',n:5});b.ring(.13,.03,s*2.68,1.3,.05,{c:GOLD,rx:PI/2,n:12,m:5})}
   const H=[[-2.96,3.3],[2.96,3.3],[2.96,3.66]];for(let i=0;i<=14;i++){const x=2.5-5*i/14;H.push([x,3.74+.32*cos(x/2.5*PI/2)])}H.push([-2.96,3.66])
   b.slab(H,.16,0,0,0,{c:[NIGHT,VIOLET],bevel:.02});b.box(5.94,.07,.24,0,3.33,0,{c:[DIM,GOLD],bevel:.02})
   for(let i=0;i<=16;i++){const x=-2.7+i*.3375;for(const v of[-1,1])b.ball(.036,x,3.42,v*.115,{c:WARM,glow:true,detail:0})}
 })
 // light of the day on the floor, dawn on the left and night on the right
 SKY.forEach((c,i)=>{b.lathe([[3.28,.012],[1.0,.012]],0,F,0,{c:mix(c,INK,.62),n:3,arc:PI/9-.012,ry:-PI/2+i*PI/9});b.lathe([[3.28,.02],[3.22,.02]],0,F,0,{c:mix(c,INK,.15),n:3,arc:PI/9-.012,ry:-PI/2+i*PI/9})})
 // a rail of lamps over the desk, one for every other land
 b.bar(Array.from({length:9},(_,i)=>{const f=-1+i*.25;return [2.6*sin(f),3.55,MZ+2.6*cos(f)]}),.03,{c:INK,n:6});for(let i=0;i<7;i++){const f=-.9+i*.3,x=2.6*sin(f),z=MZ+2.6*cos(f);b.bar([[x,3.55,z],[x,3.42,z]],.012,{c:STEEL,n:4});b.lathe([[.1,-.14],[.08,-.02],[.04,.02]],x,3.4,z,{c:[INK,VIOLET],n:8,rx:-.5});b.cyl(.075,.02,x,3.3,z+.06,{c:LANDS[RING[i*2%12]].glow,glow:true,n:8,rx:-.5})}
 for(const s of[-1,1])b.bar([[s*2.0,3.55,MZ+2.6*cos(.88)],[s*2.0,4.4,MZ+2.6*cos(.88)]],.012,{c:INK,n:4})
}

export function buildShowControlWall({level='1',x,z,y=0,ang=0}){
 fit('cue|wall',wall,'crew',level,x,y,z,ang);fit('cue|behind',behind,'crew',level,x,y,z,ang);fit('cue|props',props,'crew',level,x,y,z,ang);fit('cue|desk',b=>{desk(b);chairs(b)},'crew',level,x,y,z,ang);fit('cue|front',front,'crew',level,x,y,z,ang)
 // local to park metres
 const out=(u,v)=>[x+u*cos(ang)-v*sin(ang),z+u*sin(ang)+v*cos(ang)],on=(f,r,u,v)=>out(r*sin(f)+u*cos(f)+v*sin(f),MZ+r*cos(f)-u*sin(f)+v*cos(f)),group='props'+level
 const hour=()=>parkHour()??19.3
 // the arm: a sun in front, a moon that pulls the other way
 const [ax,az]=out(0,-.2)
 addMovingModel('Show control · hour hand',group,[ax,y+CY+F,az],b=>{
   b.bar([[0,0,0],[1.36,0,0]],.022,{c:[DIM,GOLD],n:6});b.cyl(.075,.06,0,0,0,{c:GOLD,n:16,rx:PI/2});b.cyl(.04,.08,0,0,0,{c:ROSE,n:12,rx:PI/2})
   b.at(1.5,0,0,0,()=>{b.cyl(.125,.05,0,0,-.01,{c:'#ffd45a',glow:true,n:18,rx:PI/2});b.ring(.14,.016,0,0,-.02,{c:ORANGE,n:18,m:4});for(let i=0;i<10;i++){const a=i*tau/10;b.slab([[.15,-.03],[.225,0],[.15,.03]],.03,0,0,0,{c:i%2?ORANGE:GOLD,rz:a})}})
   b.at(-.69,0,.152,0,()=>{b.cyl(.105,.012,0,0,0,{c:['#cfd4ff','#ffffff'],glow:true,n:18,rx:PI/2});for(const [u,v,r] of [[.03,.04,.022],[-.04,-.02,.03],[.02,-.055,.016]])b.cyl(r,.014,u,v,-.002,{c:'#a9aee0',n:8,rx:PI/2})})
 },o=>o.rotation.set(0,ang,angle(hour()),'YXZ'))
 // one lamp beside every window, passing the word round
 addInstancedModel('Show control · land lamps',group,12,b=>b.ball(.042,0,0,0,{c:GREEN,glow:true,gem:1}),(i,t)=>{const a=angleOf(i),[u,v]=out((RW-.3)*cos(a),-.09);return [u,y+F+CY+(RW-.3)*sin(a),v,ang,0,turnOn()?.8+1.3*Math.max(0,sin(t*5-i*.52)):.75+.5*Math.max(0,sin(t*1.6-i*.52))]})
 // faders that move by themselves
 addInstancedModel('Show control · faders',group,20,b=>{b.chamfer(.055,.045,.085,0,.02,0,{c:[VIOLET,CREAM],r:.012,rx:SL});b.box(.056,.006,.012,0,.044,-.012,{c:ROSE,rx:SL})},(i,t)=>{const s=i<10?-1:1,k=i%10,v=-.07+.13*sin(t*.32*(1+.3*(k%3))+k*1.7+s),[u,w]=on(s*.4,2.95,-.45+k*.1,v);return [u,y+F+top(v)+.018,w,ang-s*.4,0,1]})
 // the button
 const [gx,gz]=on(0,2.95,.22,-.1),G=addMovingModel('Show control · go',group,[gx,y+F+top(-.1)+.035,gz],b=>{b.lathe([[.125,0],[.125,.045],[.1,.085],[.05,.105],[.001,.11]],0,0,0,{c:['#1fae5c','#8dffb0'],glow:true,n:16,rx:SL})},(o,t)=>{o.rotation.y=ang;o.scale.set(1,turnOn()?.45:1+.08*Math.max(0,sin(t*2.4)),1)})
 ;addTouchable({name:'The GO button',verb:'Press it',level,x:gx,y:y+.7,z:gz,r:.32,h:.6,mesh:G,act:()=>{if(turnOn()){cue('bell');return {title:'Show control',text:'One show at a time. This one is still running.'}}turn();cue('bell');return {title:'Go!',text:'Down at the spring the water stands up. Its light runs through every land.'}}})
 const [lx,lz]=out(-2.86,-3.52);addMovingModel('Show control · show lamp',group,[lx,y+2.68+F,lz],b=>b.ball(.085,0,.04,0,{c:'#ff5a6e',glow:true,gem:1}),(o,t)=>o.scale.setScalar(turnOn()?1.15+.2*sin(t*7):.55))
 // words
 const say=(key,text,p,fg,bg,k=.58,turned=0)=>{const [u,v]=out(p.x,p.z);board({key:'cue|'+key,level,x:u,y,z:v,ang:ang+turned,p:{...p,x:0,z:0},bg,px:320,draw:(g,W,H,L)=>L(g,text,W/2,H/2,H*k,W*.92,fg,bg,bg)})}
 say('now','Now',{x:-2.42+3*.807,y:1.572+F,z:-.2,w:.46,h:.12},'#0d3b2e',GREEN,.8);say('next','Next',{x:-2.42+4*.807,y:1.572+F,z:-.2,w:.46,h:.12},'#4a2408',AMBER,.8)
 say('go','GO',{x:.22,y:top(.06)+F+.14,z:MZ+2.95+.1,w:.2,h:.11},'#0d3b2e',GREEN,.86)
 say('tonight','For tonight',{x:-2.98+.064,y:2.76+F,z:-1.22,w:1.1,h:.15},'#ffe4a6','#241d5a',.8,PI/2);say('live','Show live',{x:-2.86,y:2.42+F,z:-3.42-.106,w:.62,h:.17},'#ffe4a6','#5a1638',.72)
 say('name','Show control',{x:0,y:3.76+F,z:-3.42-.106,w:2.5,h:.36},'#ffe4a6','#241d5a',.8)
}
