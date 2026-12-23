// Drive Up, the guest's side: a call post at every bay, three hover cars being loaded, a window over the waiting bench where
// the parcels go by, and an arch that shows the way out. Bays, lanes and the crew's hand-over posts are in dock.mjs.
import {mix,PI,sin,cos,place} from '../core/prop-kit.mjs'
import {starPlate} from '../core/star-plate.mjs'
import {ctx} from '../core/scene-context.mjs'
import {LANDS} from '../core/lands.mjs'
import {addStillModel,addInstancedModel} from '../core/place-model.mjs'
const Y=.02, INK='#1b1633', NAVY='#1d3550', BLUE='#4c7ea0', [GOLD,DIM]=LANDS.star.metal, CREAM='#fff2d4', WARM='#ffe39a', MINT='#5cf0e4', ROSE='#ff5c8a', ORANGE='#ff8a3a'
const BAY=['#3fd0c0','#ffb845','#ff7f6e','#6fb6ff'], GIFT=[ROSE,'#ffcf3a','#2fd6c4','#7a5cff',ORANGE,'#5b7cff'], W=-PI/2
const parcel=(b,x,y,z,w,h,d,c,r=CREAM)=>{b.chamfer(w,h,d,x,y+h/2,z,{c:[c,mix(c,'#ffffff',.2)],r:.015});b.box(.035,h+.008,d+.008,x,y+h/2,z,{c:r});b.box(w+.008,h+.008,.035,x,y+h/2,z,{c:r});for(const s of [-1,1])b.ring(.04,.013,x+s*.04,y+h+.025,z,{c:r,n:8,m:4,ry:s*.5})}
const bag=(b,x,y,z,c)=>{b.chamfer(.26,.32,.17,x,y+.16,z,{c:[c,mix(c,'#ffffff',.3)],r:.02,top:[1.08,1.15]});b.bar([[x-.07,y+.32,z],[x-.05,y+.43,z],[x+.05,y+.43,z],[x+.07,y+.32,z]],.01,{c:CREAM,n:4});starPlate(b,.06,x,y+.17,z-.1,{c:CREAM,d:.012})}
// A turned hull that lies along the car: pairs of [radius, place along the car], nose first.
const hull=(b,P,y,wide,tall,c,n=18)=>b.lathe(P,0,y,0,{c,n,s:[wide,1,tall],rx:-PI/2})
const pads=(b,x,zs,r,c)=>{for(const s of [-1,1])for(const z of zs){b.lathe([[r*.7,0],[r,.06],[r*.92,.15],[r*.5,.2]],s*x,.2,z,{c:[INK,'#4b4270'],n:14});b.ring(r*.8,.03,s*x,.19,z,{c,glow:true,n:16,m:4,rx:PI/2});b.cyl(r*.6,.015,s*x,.205,z,{c:mix(c,'#ffffff',.4),glow:true,n:12})}}

// Bay 3: the family bubble. Round, two colors, one big gate that swings up.
function bubble(b){
 const A='#ff7f6e',L='#ffc2a0'
 pads(b,.74,[-.95,.95],.34,MINT)
 hull(b,[[.02,-1.72],[.42,-1.62],[.74,-1.3],[.93,-.7],[.98,0],[.96,.7]],.66,1,.42,[A,L],22);b.chamfer(1.9,.14,3.0,0,.4,-.05,{c:[INK,'#3a3060'],r:.05})
 b.ball(1,0,.98,-.22,{c:['#1d3a66','#5f9fc8'],n:20,s:[.76,.62,1.02]});b.bar([[0,1.03,-1.24],[0,1.44,-.8],[0,1.625,-.2],[0,1.5,.45],[0,1.36,.78]],.05,{c:CREAM,n:6});b.ring(.79,.045,0,1.0,-.1,{c:CREAM,n:26,m:6,rx:PI/2,s:[1,1.28,1]})
 for(const s of [-1,1]){b.bar([[s*.3,1.5,-.62],[s*.42,1.3,-.92]],.018,{c:'#dff6ff',n:4});b.lathe([[.001,-.1],[.15,-.06],[.17,0],[.13,.05]],s*.48,.72,-1.48,{c:CREAM,n:14,rx:PI/2});b.cyl(.12,.03,s*.48,.72,-1.57,{c:'#fff3cf',glow:true,n:14,rx:PI/2})
   b.chamfer(.09,.52,.95,s*.9,.84,1.12,{c:[A,L],r:.03});b.lathe([[.001,-.26],[.13,-.1],[.15,.1],[.001,.3]],s*.92,1.12,1.3,{c:ROSE,n:9,rx:PI/2});b.cyl(.075,.04,s*.86,.92,1.61,{c:'#ff4f5e',glow:true,n:10,rx:PI/2});b.chamfer(.05,.05,.24,s*.99,.92,-.1,{c:GOLD,r:.015})}
 b.bar([[-.5,.52,-1.6],[0,.44,-1.76],[.5,.52,-1.6]],.05,{c:CREAM,n:6});b.chamfer(1.86,.12,.16,0,.5,1.62,{c:CREAM,r:.04})
 // the load bay, lit from above, and the open gate
 b.box(1.74,.06,.95,0,.6,1.12,{c:'#4b4270'});b.box(1.7,.66,.05,0,.92,.68,{c:[INK,'#4b4270']});b.box(1.5,.03,.05,0,1.24,.72,{c:WARM,glow:true})
 b.at(0,1.42,.86,0,()=>{b.chamfer(1.7,.07,1.0,0,.26,.42,{c:[A,L],r:.03,rx:.5});b.chamfer(1.3,.03,.6,0,.25,.46,{c:'#5f9fc8',r:.01,rx:.5});b.box(.8,.02,.03,0,.42,.83,{c:'#ff4f5e',glow:true});for(const s of [-1,1])b.bar([[s*.8,-.3,.2],[s*.78,.3,.55]],.018,{c:GOLD,n:5})})
 parcel(b,-.5,.63,1.08,.5,.36,.4,GIFT[3]);parcel(b,-.52,1.0,1.06,.34,.22,.3,GIFT[1],ROSE);bag(b,.05,.63,1.2,GIFT[2]);bag(b,.42,.63,1.02,ORANGE)
 b.ball(.07,0,1.7,-.2,{c:WARM,glow:true,detail:1})
}
// Bay 5: the long skiff. Open to the sky, pointed like a boat, a flat deck with a tailgate that lets down.
function skiff(b){
 const A='#2a6fd0',L='#7fd0ff'
 const plan=(w,k)=>[[-w,1.8],[w,1.8],[w*1.02,-.3],[w*.72,-1.2],[.12,-2.05*k],[-.12,-2.05*k],[-w*.72,-1.2],[-w*1.02,-.3]].map(([x,z])=>[x,-z]).reverse()
 b.slab(plan(.8,.96),.18,0,.42,0,{c:[INK,'#3a3060'],rx:-PI/2});b.slab(plan(.93,1),.3,0,.62,0,{c:A,rx:-PI/2,bevel:.05});b.slab(plan(.97,1.02),.05,0,.8,0,{c:CREAM,rx:-PI/2})
 b.slab(plan(.8,.9),.03,0,.832,0,{c:WARM,rx:-PI/2})
 for(let i=0;i<6;i++)b.box(1.5,.012,.02,0,.852,-.9+.52*i,{c:'#c98b4a'})
 for(const s of [-1,1]){const x=s*1.02;b.lathe([[.001,-.7],[.16,-.5],[.2,.1],[.17,.62],[.1,.72]],x,.42,.95,{c:[A,L],n:12,rx:PI/2});b.cyl(.09,.04,x,.42,1.69,{c:MINT,glow:true,n:12,rx:PI/2});b.slab([[-.5,0],[.42,0],[.62,.62],[.36,.56]],.05,x,.56,1.05,{c:[A,L],ry:-PI/2});b.ball(.05,x,1.2,1.66,{c:'#ff4f5e',glow:true,detail:1});b.bar([[s*.9,.84,.1],[s*.9,1.06,.2],[s*.9,1.06,1.55],[s*.9,.84,1.7]],.024,{c:GOLD,n:6,smooth:false});b.cyl(.1,.04,s*.34,.68,-1.72,{c:'#fff3cf',glow:true,n:12,rx:PI/2,ry:s*-.5})
   // seats
   b.chamfer(.52,.14,.5,s*.36,.92,-.45,{c:[ROSE,'#ff9fb8'],r:.05});b.chamfer(.52,.56,.13,s*.36,1.2,-.18,{c:[ROSE,'#ff9fb8'],r:.05,rx:-.14})}
 b.lathe([[.001,-.9],[.24,-.6],[.32,.2],[.24,.9],[.001,1.0]],0,.36,-.25,{c:[INK,'#4b4270'],n:12,rx:PI/2});b.box(.14,.02,2.6,0,.12,0,{c:MINT,glow:true})
 b.slab([[-.72,0],[.72,0],[.56,.46],[-.56,.46]],.03,0,.84,-1.0,{c:'#9fe0f5',rx:-.5});b.bar([[-.74,.84,-1.0],[-.58,1.26,-.76],[.58,1.26,-.76],[.74,.84,-1.0]],.026,{c:GOLD,n:6,smooth:false})
 b.ring(.17,.02,.36,1.14,-.8,{c:INK,n:14,m:5,rx:.5});b.bar([[-.86,.84,.08],[-.78,1.5,.06],[.78,1.5,.06],[.86,.84,.08]],.04,{c:CREAM,n:7,smooth:false});for(let i=0;i<4;i++){b.lathe([[.05,0],[.085,.07]],-.48+.32*i,1.55,-.02,{c:INK,n:9,rx:PI/2});b.cyl(.07,.02,-.48+.32*i,1.55,-.1,{c:WARM,glow:true,n:10,rx:PI/2})}
 b.at(0,.78,1.84,0,()=>{b.chamfer(1.6,.06,.52,0,-.1,.24,{c:[A,L],r:.02,rx:.35});for(const s of [-1,1])b.bar([[s*.8,.24,-.1],[s*.78,-.16,.42]],.012,{c:GOLD,n:4});starPlate(b,.14,0,-.05,.25,{c:CREAM,rx:-PI/2+.35,d:.02})})
 parcel(b,-.4,.85,.78,.62,.52,.62,GIFT[4]);parcel(b,.42,.85,.7,.5,.34,.5,GIFT[2],ROSE);parcel(b,.4,1.2,.72,.34,.26,.34,GIFT[1]);parcel(b,.1,.85,1.4,.46,.24,.36,GIFT[0]);bag(b,.58,.85,1.36,GIFT[3])
 // a long roll strapped across the bar
 b.cyl(.09,1.9,-.62,1.28,.95,{c:['#7a5cff','#b7a4ff'],n:12,rx:PI/2+.14});for(const z of [.4,1.35])b.ring(.095,.02,-.62,1.28+(.95-z)*.14,z,{c:CREAM,n:12,m:4})
}
// Bay 8: the shell camper. Tall and round, a spiral on each side, two doors that open like a cupboard.
function camper(b){
 const A='#6a4fc4',L='#b79cff',R='#ffcf5a'
 pads(b,.78,[-1.05,.95],.32,'#ffb0f0');b.chamfer(1.84,.2,3.5,0,.44,-.02,{c:[INK,'#3a3060'],r:.06})
 b.chamfer(1.8,.62,3.36,0,.8,-.04,{c:[R,'#ffe9a8'],r:.16});b.box(1.83,.05,3.2,0,.86,-.04,{c:CREAM})
 hull(b,[[.5,-.98],[.82,-.86],[.95,-.4],[.98,.3],[.95,1.0],[.9,1.42]],1.38,1,.98,[A,L],22)
 for(const s of [-1,1])b.at(s*.95,1.5,.3,s*PI/2,()=>{const P=[];for(let i=0;i<=34;i++){const a=i*.42,r=.09+.0135*i;P.push([r*cos(a),r*sin(a),-.09+.0025*i])}b.bar(P,t=>.028+.03*t,{c:R,n:6,seg:52});b.cyl(.075,.05,0,0,-.08,{c:CREAM,n:12,rx:PI/2})})
 for(let i=0;i<4;i++){const z=-.55+i*.55;b.ring(.985,.035,0,1.38,z,{c:R,n:26,m:5,arc:PI,s:[1,.99,1]})}
 // cab: a round window with a brow, lamps, a small nose
 b.ball(1,0,1.42,-.82,{c:['#1d3a66','#6fb4d8'],n:18,s:[.7,.5,.62]});b.ring(.7,.05,0,1.38,-1.06,{c:CREAM,n:24,m:6,s:[1,.72,1]});b.ball(.13,0,1.0,-1.74,{c:ROSE,detail:2});for(const s of [-1,1]){b.cyl(.17,.07,s*.56,.92,-1.72,{c:CREAM,n:16,rx:PI/2});b.cyl(.13,.03,s*.56,.92,-1.77,{c:'#fff3cf',glow:true,n:16,rx:PI/2});b.bar([[s*.3,2.2,-.55],[s*.44,2.44,-.72]],.02,{c:R,n:5});b.ball(.055,s*.46,2.48,-.75,{c:WARM,glow:true,detail:1});b.cyl(.07,.04,s*.8,1.0,1.65,{c:'#ff4f5e',glow:true,n:10,rx:PI/2})}
 // roof: a rolled tent, a lantern and a chimney
 b.box(1.0,.05,1.2,0,2.36,.5,{c:GOLD});for(let i=0;i<8;i++)b.cyl(.13,.15,-.525+i*.15,2.5,.3,{c:i%2?CREAM:ROSE,n:12,rz:PI/2});b.chamfer(.5,.22,.4,.1,2.49,.8,{c:['#2fa59a','#7fe0cc'],r:.05});b.lathe([[.06,0],[.06,.2],[.1,.22],[.03,.32]],-.4,2.36,.85,{c:[INK,BLUE],n:9})
 // inside: shelf, lamp, a corner with cushions; doors stand open
 b.box(1.5,1.3,.04,0,1.42,1.43,{c:['#ffcf8a','#ffe9b8'],glow:true});b.ring(.92,.06,0,1.38,1.44,{c:CREAM,n:26,m:6,s:[1,.95,1]});b.box(1.5,.05,.3,0,.86,1.55,{c:DIM});b.box(1.5,.04,.12,0,1.42,1.5,{c:DIM});for(const x of [-.4,.1,.45])b.chamfer(.22,.16+.05*(x>0),.1,x,1.53,1.5,{c:GIFT[x>.3?0:x>0?3:2],r:.02})
 for(const s of [-1,1])b.at(s*.92,1.36,1.46,s*1.9,()=>{b.slab(Array.from({length:14},(_,i)=>{const a=-PI/2+PI*i/13;return [-(.84*cos(a)),.84*sin(a)]}).reverse(),.06,s<0?.84:0,0,0,{c:A});b.cyl(.2,.08,s<0?.5:-.34,.2,0,{c:'#6fb4d8',n:14,rx:PI/2})})
 parcel(b,-.42,.89,1.56,.42,.34,.3,GIFT[5]);bag(b,.08,.89,1.58,GIFT[0]);bag(b,.46,.89,1.56,GIFT[2])
}
// A post you can reach from the seat: the number of the bay and one big button.
function post(b,c,n){
 b.lathe([[.21,0],[.22,.04],[.1,.1],[.07,.2],[.065,.78],[.1,.86]],0,0,0,{c:[NAVY,BLUE],n:12});b.ring(.075,.018,0,.5,0,{c:GOLD,n:12,m:4,rx:PI/2})
 b.chamfer(.5,.72,.22,0,1.2,0,{c:[NAVY,'#33587a'],r:.06});b.chamfer(.56,.07,.28,0,1.58,0,{c:GOLD,r:.025});b.chamfer(.54,.05,.26,0,.85,0,{c:GOLD,r:.02});b.chamfer(.3,.05,.14,0,1.635,0,{c,glow:true,r:.02})
 for(const s of [-1,1])b.box(.02,.62,.225,s*.245,1.2,0,{c,glow:true})
 for(const q of [0,PI])b.at(0,0,0,q,()=>{b.ring(.135,.03,0,1.16,-.115,{c:GOLD,n:20,m:6});b.lathe([[.115,0],[.11,.04],[.07,.07],[.001,.08]],0,1.16,-.11,{c:mix(c,'#ffffff',.35),glow:true,n:18,rx:PI/2});b.cyl(.028,.012,0,1.16,-.195,{c:INK,n:8,rx:PI/2})})
}
const POSTS=[...Array.from({length:8},(_,i)=>[-79.55,i*4+.42,i+1,BAY[i>>1]]),...Array.from({length:4},(_,i)=>[-88.75,8.5+i*3.5+.42,i+9,BAY[(i+1)%4]])]
function waiting(b){
 // The window over the bench: the packing belt goes by behind it, so there is something to watch while you wait.
 b.at(-70.02,0,7.6,W,()=>{const w=2.3
   b.chamfer(w,1.5,.3,0,2.05,-.12,{c:[INK,NAVY],r:.05});b.box(w-.24,1.2,.02,0,2.06,-.275,{c:['#ffb870','#ffe6b8'],glow:true})
   for(let i=0;i<4;i++)b.box(.3,.62,.012,-.78+i*.52,2.24,-.288,{c:['#ff9d5c','#ffd08a']});for(let i=0;i<4;i++)for(let k=0;k<3;k++)b.chamfer(.2,.11+.03*((i+k)%2),.03,-.78+i*.52,2.02+k*.18,-.3,{c:GIFT[(i*2+k)%6],r:.01})
   for(const s of [-1,1])b.chamfer(.12,1.5,.24,s*w/2,2.05,-.36,{c:[DIM,GOLD],r:.03});b.chamfer(w+.24,.13,.36,0,2.84,-.36,{c:ORANGE,r:.04});b.chamfer(w+.3,.09,.42,0,1.29,-.36,{c:GOLD,r:.03})
   b.box(w-.14,.09,.2,0,1.5,-.38,{c:INK});b.box(w-.14,.02,.2,0,1.55,-.38,{c:'#4b4270'});for(let i=0;i<9;i++)b.cyl(.035,.03,-.96+i*.24,1.5,-.49,{c:GOLD,n:9,rx:PI/2})
   for(let i=0;i<8;i++)b.slab([[-.15,0],[.15,0],[.15,-.12],[.07,-.19],[-.07,-.19],[-.15,-.12]],.03,-1.05+i*.3,2.78,-.55,{c:i%2?CREAM:'#3fd0c0',rx:-.2})
   b.lathe([[.03,.16],[.06,.1],[.16,0],[.17,-.01]],0,2.6,-.38,{c:[NAVY,ORANGE],n:12});b.cyl(.13,.02,0,2.585,-.38,{c:'#fff3cf',glow:true,n:12})
 })
 // cushions, a small table and a planter make the bench a place to sit; a lamp marks it from the bays
 b.at(-70.62,0,6.4,W,()=>{for(const [x,c] of [[-.72,'#3fd0c0'],[.76,ROSE]])b.chamfer(.36,.34,.12,x,.72,.03,{c:[c,mix(c,'#ffffff',.3)],r:.05,rx:.25,rz:.08})})
 b.at(-70.55,0,4.72,W,()=>{b.lathe([[.2,0],[.22,.03],[.05,.07],[.04,.5],[.25,.54],[.26,.57],[.001,.58]],0,.01,0,{c:[NAVY,GOLD],n:16});b.lathe([[.04,0],[.05,.02],[.05,.1],[.04,.1]],-.08,.59,-.04,{c:[ROSE,'#ffb0c0'],n:10});b.chamfer(.2,.02,.14,.08,.6,.03,{c:'#5b7cff',r:.005,ry:.4});starPlate(b,.05,.08,.615,.03,{c:WARM,rx:-PI/2,d:.006})})
}
function wayOut(b){
 // Arch over the way out, the brother of the one at the way in: three arrows run to the road.
 for(const z of [1.05,8.0]){b.lathe([[.34,0],[.36,.06],[.17,.14],[.13,.4],[.11,4.0],[.18,4.12]],-89.6,Y,z,{c:[NAVY,BLUE],n:10});b.ring(.16,.04,-89.6,1.2,z,{c:ORANGE,n:12,m:5,rx:PI/2});b.ring(.15,.03,-89.6,2.6,z,{c:MINT,glow:true,n:12,m:4,rx:PI/2});b.ball(.2,-89.6,4.85,z,{c:WARM,glow:true,detail:1})}
 b.chamfer(.34,.74,7.5,-89.6,4.32,4.52,{c:[INK,NAVY],r:.08});for(const y of [3.92,4.72])b.box(.38,.05,7.3,-89.6,y,4.52,{c:MINT,glow:true})
 for(const s of [-1,1])for(let i=0;i<3;i++){const z=4.52+s*(1.9+.42*i);for(const q of [-1,1])b.box(.03,.09,.34,-89.41,4.32+q*.1,z,{c:i===2?CREAM:WARM,glow:true,rx:q*s*.75})}
 // a bold arrow in the lane, standing on the floor paint
 b.at(-86.6,.055,4.5,W,()=>{b.slab([[-.16,-.9],[.16,-.9],[.16,.1],[.5,.1],[0,.85],[-.5,.1],[-.16,.1]],.012,0,0,0,{c:MINT,rx:-PI/2})})
}
export function buildDriveUpGuestSide(){
 const g=ctx.group('Site'),had=new Set(g.children)
 addStillModel('Drive Up · cars','Site',b=>{for(const [i,fn] of [[2,bubble],[4,skiff],[7,camper]])b.at(-77.95-(i===4?.05:0),.045,i*4+2,W,()=>fn(b))})
 // The cars of the picture go home while somebody works a shift: the guests of the shift bring their own (play/index.mjs).
 const cars=g.children.filter(o=>!had.has(o));ctx.parked=on=>{for(const o of cars)o.visible=on}
 addStillModel('Drive Up · call posts','Site',b=>{for(const [x,z,n,c] of POSTS)b.at(x,Y,z,W,()=>post(b,c,n))})
 addStillModel('Drive Up · waiting','Site',waiting);addStillModel('Drive Up · way out','Site',wayOut)
 addInstancedModel('Drive Up · belt','Site',5,b=>{parcel(b,0,0,0,.24,.2,.13,'#ffffff',ROSE)},(i,t)=>{const u=((i/5+t*.035)%1);return [-70.4,1.565,8.6-2*u,W,0,Math.min(1,u*12,(1-u)*12)+.001]})
 ctx.group('Site');const {sign}=ctx
 for(const [x,z,n,c] of POSTS)for(const s of [-1,1]){sign('BAY '+n,x+s*.122,Y+1.43,z,.46,.17,INK,s*PI/2,c);sign("I'M HERE",x+s*.122,Y+.94,z,.46,.12,INK,s*PI/2,CREAM)}
 sign('WAIT HERE',-70.56,2.84,7.6,1.3,.12,INK,W,WARM);sign('WAY OUT',-89.42,4.32,4.52,2.9,.6,INK,PI/2,CREAM)
 // guests: one by the open bubble, one who has just pressed the button with a small one beside
 place('guest_shell_adult_wave','0',-77.1,.055,11.62,PI*.75,1,'#16767d');place('guest_peak_adult_look','0',-79.0,.055,28.95,W,1,'#c22a5c');place('guest_peak_child_look','0',-78.35,.055,28.6,W,1,'#ffb845')
 place('guest_plume_adult_sit','0',-70.62,.01,5.75,W,1,'#3a5fd0')
}
