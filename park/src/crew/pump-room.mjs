// The fire pump room and its pair of pumps.
import {fit} from '../style/walls.mjs'
import {E_,RED2,RED,POP,INK,NAVY,STEEL,ORANGE,CREAM,WOOD,W_} from './street-kit.mjs'
import {cos,PI,sin,mix} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'

// ---- Fire pump room: the west side had no wall. Riser, a red reel, spare hose and the zone plan of the building.
export function buildPumpRoom({level='0',y=0}){
 fit('fire|west',b=>b.at(-49.36,0,5.5,E_,()=>{
   b.box(10.9,5.3,.1,0,2.65,.06,{c:['#34414f','#5f7484']});b.box(10.9,1.1,.13,0,.55,.04,{c:[RED2,RED]});b.box(10.9,.09,.16,0,1.14,.02,{c:POP});for(const u of[-5.35,-3.1,-.85,2.35,5.35])b.box(.2,5.3,.24,u,2.65,-.02,{c:[INK,NAVY],bevel:.03})
   // sprinkler riser with branches, check valve and gauges
   b.bar([[-4.2,0,-.28],[-4.2,4.9,-.28]],.17,{c:[RED2,RED],n:10});for(const h of[.9,2.2,3.5,4.7])b.cyl(.25,.1,-4.2,h,-.28,{c:RED2,n:10});b.bar([[-4.2,4.4,-.28],[0,4.4,-.28],[5.2,4.4,-.28]],.11,{c:RED,n:8,smooth:false});for(let i=0;i<5;i++){b.bar([[-2.8+i*1.8,4.4,-.28],[-2.8+i*1.8,4.0,-.34]],.05,{c:RED,n:6});b.slab(Array.from({length:12},(_,k)=>{const r=k%2?.05:.11;return[r*cos(k*PI/6),r*sin(k*PI/6)]}),.02,-2.8+i*1.8,3.97,-.34,{c:'#e2b45c',rx:PI/2})}
   const wheel=(u,h,r,c)=>{b.ring(r,r*.16,u,h,-.62,{c,n:14});for(let k=0;k<3;k++)b.box(r*.13,r*1.9,.04,u,h,-.62,{c,rz:k*PI/3});b.cyl(.045,.3,u,h,-.45,{c:STEEL,rx:PI/2,n:7})};wheel(-4.2,1.5,.3,POP);wheel(-4.2,2.8,.22,ORANGE)
   for(const [u,h,q] of[[-3.55,1.75,.5],[-3.55,2.3,-.6]]){b.cyl(.2,.09,u,h,-.12,{c:'#e2b45c',rx:PI/2,n:14});b.cyl(.165,.1,u,h,-.13,{c:CREAM,rx:PI/2,n:14});b.box(.022,.15,.02,u+.03*sin(q),h+.03,-.2,{c:RED,rz:-q})}
   // hose reel
   b.box(1.35,1.5,.22,-2.05,1.95,-.05,{c:[RED2,RED],bevel:.05});b.cyl(.55,.1,-2.05,1.95,-.2,{c:INK,rx:PI/2,n:18});for(let k=0;k<4;k++)b.ring(.5-k*.09,.045,-2.05,1.95,-.28,{c:k%2?'#e8d9b8':'#d9c49a',n:18,m:4});b.cyl(.13,.14,-2.05,1.95,-.28,{c:'#e2b45c',rx:PI/2,n:10});b.bar([[-1.55,1.8,-.3],[-1.5,1.3,-.34],[-1.62,1.05,-.36]],.04,{c:'#d9c49a',n:5});b.lathe([[.03,0],[.07,.22]],-1.62,.84,-.36,{c:'#e2b45c',n:7})
   // zone plan
   b.box(2.9,2.1,.09,.75,2.3,-.02,{c:[INK,NAVY],bevel:.03});b.box(3.0,.09,.14,.75,3.4,-.06,{c:POP});
   // helmets and coats for the volunteer crew, whose heads are not all the same size
   b.box(2.5,.08,.34,3.85,2.62,-.16,{c:WOOD});[[.2,RED],[.27,POP],[.17,'#4cb6b0'],[.24,RED]].forEach(([r,c],i)=>{b.lathe([[r*1.35,0],[r*1.25,.04],[r,.06],[r*.85,r*.75],[.001,r]],2.98+i*.6,2.67,-.17,{c:[mix(c,INK,.3),c],n:10});b.box(.05,r*.9,r*1.6,2.98+i*.6,2.67+r*.7,-.17,{c:CREAM});b.cyl(.025,.12,2.98+i*.6,2.3,-.1,{c:STEEL,rx:PI/2,n:5});b.slab([[-.2,0],[.2,0],[.27,-1.0],[-.27,-1.0]],.16,2.98+i*.6,2.3,-.17,{c:[['#8a6a1e','#e8b93a'],['#1f4a5a','#4c86a0']][i%2]});for(const h of[-.5,-.82])b.box(.5,.07,.18,2.98+i*.6,2.3+h,-.17,{c:'#d9ff9a'})})
   for(const u of[2.7,3.4,4.1,4.8]){b.lathe([[.17,0],[.19,.26]],u,.02,-.34,{c:[RED2,RED],n:9});b.cyl(.18,.02,u,.28,-.34,{c:'#c9a26a',n:9});b.ring(.15,.014,u,.36,-.34,{c:STEEL,n:9,m:4})}
 }),'crew',level,0,y,0,0,false)
 board({key:'zones',level,x:-49.36,y,z:5.5,ang:E_,p:{x:.75,y:2.3,w:2.7,h:1.9,z:-.08},bg:'#0f2436',px:170,draw:(g,W,H,L)=>{const C=['#ff7583','#ffd54a','#4cb6b0','#8b6fd6','#ff9a52','#86c95d'],cw=W*.2,ch=H*.2,X=i=>W*.1+i*cw,Z=j=>H*.6-j*ch;L(g,'Sprinkler zones',W/2,H*.1,H*.11,W*.9,'#fff4da','#0f2436','#0f2436');for(let i=0;i<4;i++)for(let j=0;j<3;j++){g.fillStyle=C[(i+j*2)%6];g.fillRect(X(i)+W*.006,Z(j)+H*.008,cw-W*.012,ch-H*.016);L(g,String(i*3+j+1),X(i)+cw*.5,Z(j)+ch*.52,H*.12,cw*.6,'#0f2436',C[(i+j*2)%6],C[(i+j*2)%6])}g.fillStyle='#ff2a3a';g.beginPath();g.arc(X(0)+cw*.82,Z(0)+ch*.3,H*.03,0,7);g.fill();L(g,'you are here · keep valve 4 OPEN',W/2,H*.94,H*.075,W*.9,'#ffd54a','#0f2436','#0f2436')}})
}
// Two proper pumps in the open middle of the pump room, where a visitor on the walk can see them working.
export function buildPumpPair({level='0',y=0}){
 fit('fire|pair',b=>{for(const [i,z] of[2.6,6.2].entries())b.at(-45.9,0,z,W_,()=>{b.chamfer(2.3,.22,1.15,0,.11,0,{c:[INK,NAVY],r:.04});for(const u of[-.9,.9])b.box(.16,.3,.9,u,.32,0,{c:INK})
   // motor with fins
   b.cyl(.4,1.0,-.5,.75,0,{c:[RED2,RED],rz:PI/2,n:14});for(let k=0;k<6;k++)b.cyl(.45,.05,-.92+k*.17,.75,0,{c:RED2,rz:PI/2,n:14});b.cyl(.3,.14,-1.08,.75,0,{c:INK,rz:PI/2,n:12});b.box(.4,.2,.3,-.5,1.2,0,{c:'#e0a040',bevel:.03})
   b.cyl(.14,.4,.16,.75,0,{c:STEEL,rz:PI/2,n:8});for(let k=0;k<3;k++)b.cyl(.2,.03,.05+k*.1,.75,0,{c:POP,rz:PI/2,n:10})
   // snail-shell pump
   b.ring(.36,.2,.68,.8,0,{c:[RED2,RED],n:16,m:7});b.cyl(.34,.3,.68,.8,0,{c:RED,rx:PI/2,n:14});b.cyl(.16,.12,.68,.8,-.24,{c:'#e0a040',rx:PI/2,n:10});b.bar([[1.0,.86,0],[1.04,1.4,0],[1.04,2.0,0]],.15,{c:RED,n:9});b.cyl(.23,.08,1.04,1.95,0,{c:STEEL,n:10});b.bar([[1.04,2,0],[1.04,4.3,0]],.13,{c:RED,n:9})
   b.ring(.26,.04,1.04,1.5,-.32,{c:POP,n:14});for(let k=0;k<3;k++)b.box(.03,.5,.03,1.04,1.5,-.32,{c:POP,rz:k*PI/3});b.cyl(.03,.3,1.04,1.5,-.18,{c:STEEL,rx:PI/2,n:6})
   b.cyl(.19,.08,.4,1.62,0,{c:'#e0a040',rx:PI/2,n:14});b.cyl(.155,.1,.4,1.62,0,{c:CREAM,rx:PI/2,n:14});b.box(.02,.14,.02,.43,1.65,-.06,{c:RED,rz:-.6});b.cyl(.025,.55,.4,1.3,0,{c:STEEL,n:6})
   b.cyl(.2,.04,-.5,1.72,0,{c:INK,rx:PI/2,n:14});b.cyl(.17,.06,-.5,1.72,0,{c:i?'#7dff9a':POP,glow:true,rx:PI/2,n:14});b.cyl(.02,.4,-.5,1.45,0,{c:STEEL,n:5})
   for(let k=0;k<10;k++)for(const q of[-1,1])b.box(.2,.01,.09,-1.15+k*.255,.05,q*.78,{c:k%2?POP:INK})})},'crew',level,0,y,0,0,false)
}
