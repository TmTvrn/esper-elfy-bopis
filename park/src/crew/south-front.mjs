// The south front of the crew wing, beside the arrival road. A band of steel windows shows guests their orders being packed;
// the fire pumps stand behind a louvred door; the crew have a door and a lamp of their own; the kitchen upstairs has a bay
// window with somebody always at it. Two signs only: Drive Up and Crew.
import {fit} from '../style/walls.mjs'
import {mix,PI,sin,cos} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'
import {randomAt} from '../core/random.mjs'
const NAVY='#2c4560',BLUE='#5d7f9a',TEAL='#1f6a6f',TEAL2='#3f9a98',INK='#1c1826',ORANGE='#ff9a52',POP='#ffd54a',WARM='#ffe4a6',STEEL='#aeb8c4',STONE=['#4a3866','#6f5888','#5b4677'],WOOD='#c4935c',WOOD2='#8a5b3a',LEAF=['#2f7565','#4f9f6a','#7fc58a','#3b8a78','#9ad07a'],BLOOM=['#ff7f9f','#ffd08a','#8b6fd6','#ff9a52','#7ef3ff']

const shrub=(b,x,z,s,k,y=0)=>{b.ball(.5*s,x,y+.34*s,z,{c:[LEAF[(k+3)%5],LEAF[(k+1)%5]],detail:1,s:[1.15,.85,1]});b.ball(.34*s,x+.42*s,y+.22*s,z-.14*s,{c:LEAF[k%5],detail:0});for(let i=0;i<5;i++)b.ball(.07*s,x+.36*s*cos(i*2.4+k),y+.62*s+.08*s*sin(i*3),z-.2*s+.24*s*sin(i*2.4+k),{c:BLOOM[(k+(i>3?1:0))%5],gem:1})}
const blades=(b,x,z,s,k,y=0)=>{for(let i=0;i<6;i++){const a=i*1.05+k,l=s*(.7+.4*randomAt(i+k)),p=.05*s;for(const f of[1,-1])b.tri([x-f*p*cos(a),y,z+f*p*sin(a)],[x+f*p*cos(a),y,z-f*p*sin(a)],[x+sin(a)*l*.5,y+l,z+cos(a)*l*.5],{c:LEAF[(i+k+(f>0?0:1))%5]})}}
// a goose-neck lamp on the wall
const lamp=(b,x,h)=>{b.cyl(.12,.05,x,h,-.02,{c:ORANGE,rx:PI/2,n:8});b.bar([[x,h,-.05],[x,h+.3,-.3],[x,h+.24,-.6]],.028,{c:INK,n:5});b.lathe([[.06,.22],[.14,.18],[.3,.02],[.32,0]],x,h,-.62,{c:[NAVY,BLUE],n:10});b.cyl(.23,.04,x,h+.02,-.62,{c:WARM,glow:true,n:10})}
const pipe=(b,x)=>{b.box(.34,.26,.26,x,4.62,-.16,{c:ORANGE,bevel:.03});b.cyl(.075,4.4,x,2.4,-.16,{c:TEAL2,n:8});for(const h of[.9,2.4,3.9])b.box(.24,.07,.2,x,h,-.12,{c:INK});b.bar([[x,.3,-.16],[x,.14,-.2],[x,.1,-.42]],.075,{c:TEAL2,n:7})}
export function buildSouthFront({level='0',y=0}){
 const Z=-.16
 fit('front|pack',b=>b.at(-57.5,0,Z,0,()=>{const W=16
   b.box(W,.42,.4,0,.21,-.03,{c:[STONE[0],STONE[1]]});for(let i=0;i<13;i++)b.chamfer(1.1+.2*randomAt(i),.3+.14*randomAt(i+4),.3,-7.4+i*1.23,.17,-.2,{c:[STONE[i%3],mix(STONE[(i+1)%3],'#b7a2b8',.35)],r:.07})
   b.box(W,.72,.22,0,.78,0,{c:[NAVY,TEAL]});for(let i=0;i<32;i++)b.box(.07,.6,.06,-7.75+i*.5,.78,-.13,{c:i%4?TEAL2:NAVY});b.box(W,.09,.5,0,1.17,-.08,{c:ORANGE,bevel:.03})
   // the band: ten bays of steel sash, some lights tinted, two hoppers open
   b.box(W,.16,.26,0,3.72,0,{c:NAVY});b.box(W-.3,.04,.1,0,3.6,-.04,{c:WARM,glow:true})
   for(let i=0;i<=10;i++)b.box(i%5?.09:.2,2.5,i%5?.16:.28,-8+i*1.6+(i===0?.1:i===10?-.1:0),2.46,0,{c:i%5?INK:NAVY,bevel:.02})
   for(const h of[1.95,2.78])b.box(W,.06,.12,0,h,0,{c:INK})
   for(let i=0;i<10;i++){const x=-7.2+i*1.6;b.box(.045,2.45,.1,x,2.46,0,{c:INK});for(const s of[-1,1])for(const [h,t] of[[1.58,.68],[2.36,.78],[3.2,.8]]){const open=h>3&&(i===2||i===7)&&s>0;b.box(.72,t-.02,.02,x+s*.39,h-(open?.04:0),open?-.2:.02,{c:(i*2+s+Math.round(h*3))%7===0?'#ffd9a0':(i+Math.round(h))%5===0?'#7ee0d4':'#cfeef2',glass:true,rx:open?.42:0})}}
   // on the sill inside: a row of the day's odd parcels and one plant that likes tape
   for(const [x,w,h,c] of[[-6.6,.5,.4,'#c98f55'],[-5.2,.34,.52,'#4cb6b0'],[-1.9,.6,.3,'#e6c08a'],[1.1,.4,.44,'#8b6fd6'],[4.4,.55,.36,'#ff7f9f'],[6.7,.4,.3,'#c98f55']]){b.box(w,h,.3,x,1.22+h/2,.3,{c:[mix(c,INK,.3),c],bevel:.02});b.box(.05,h+.01,.31,x,1.22+h/2,.3,{c:'#fff4da'});b.box(w+.01,.05,.31,x,1.22+h/2,.3,{c:'#fff4da'})}blades(b,2.8,.3,.6,3,1.25)
   // cladding above, with louvres, a gutter and its brackets
   b.box(W,1.0,.2,0,4.28,.02,{c:[TEAL,NAVY]});for(let i=0;i<32;i++)b.box(.07,.86,.06,-7.75+i*.5,4.26,-.1,{c:i%4?'#2a8083':NAVY});for(const x of[-5.6,5.6]){b.box(1.7,.66,.1,x,4.27,-.13,{c:INK});for(let k=0;k<5;k++)b.box(1.56,.06,.12,x,4.05+k*.12,-.18,{c:STEEL,rx:.5})}
   for(const x of[-6.4,-3.2,3.2,6.4])lamp(b,x,3.86)
 }),'crew',level,0,y,0,0,false)
 fit('front|pump',b=>b.at(-44.9,0,Z,0,()=>{const W=9.2
   b.box(W,.42,.4,0,.21,-.03,{c:[STONE[0],STONE[1]]});for(let i=0;i<8;i++){const x=-4.2+i*1.2;if(Math.abs(x+1.7)<1.6||Math.abs(x-2.5)<.8)continue;b.chamfer(1.05,.32+.12*randomAt(i),.3,x,.17,-.2,{c:[STONE[i%3],mix(STONE[(i+1)%3],'#b7a2b8',.35)],r:.07})}
   b.box(W,4.4,.2,0,2.6,.02,{c:[NAVY,TEAL]});for(let i=0;i<19;i++)b.box(.07,4.0,.05,-4.5+i*.5,2.6,-.1,{c:i%4?'#2a8083':NAVY});b.box(W,.1,.16,0,3.72,-.1,{c:ORANGE})
   // the louvred pair the pumps breathe through; a stripe of red says fire water
   b.at(-1.7,0,-.12,0,()=>{b.box(3.1,3.2,.16,0,1.6,0,{c:INK,bevel:.03});b.box(3.3,.18,.26,0,3.24,-.03,{c:'#e8432f',bevel:.04});for(const s of[-1,1]){b.box(1.4,2.95,.1,s*.73,1.52,-.09,{c:['#a8261c','#e8432f'],bevel:.02});b.box(1.12,1.9,.04,s*.73,1.86,-.15,{c:INK});for(let k=0;k<11;k++)b.box(1.1,.07,.13,s*.73,1.0+k*.17,-.17,{c:['#c4392b','#ff6a4f'],rx:.55});b.box(1.12,.36,.03,s*.73,.42,-.15,{c:STEEL});b.box(.05,.5,.07,s*.12,1.35,-.19,{c:POP});for(const h of[.5,1.5,2.6])b.cyl(.04,.16,s*1.44,h,-.12,{c:STEEL,n:6})}
     // over it, the pump as a picture: a wheel, a pipe and three drops
     b.cyl(.36,.06,0,3.74,-.06,{c:'#fff4da',rx:PI/2,n:20});b.ring(.36,.05,0,3.74,-.09,{c:'#e8432f',n:20});b.ring(.15,.05,0,3.74,-.12,{c:'#e8432f',n:12});for(let k=0;k<3;k++)b.box(.05,.3,.04,0,3.74,-.12,{c:'#e8432f',rz:k*PI/3});for(let i=0;i<9;i++)b.box(.3,.012,.5,-1.4+i*.35,.012,-.45,{c:i%2?POP:INK})})
   // the crew's own door
   b.at(2.5,0,-.12,0,()=>{b.box(1.5,2.75,.16,0,1.38,0,{c:ORANGE,bevel:.05});b.box(1.16,2.5,.14,0,1.27,-.06,{c:['#14575a',TEAL2],bevel:.03});b.cyl(.27,.05,0,1.86,-.14,{c:ORANGE,rx:PI/2,n:16});b.cyl(.21,.06,0,1.86,-.145,{c:WARM,glow:true,rx:PI/2,n:16});b.box(.06,.36,.08,.42,1.1,-.17,{c:POP});b.box(1.0,.24,.02,0,.24,-.14,{c:STEEL});b.box(1.8,.12,1.0,0,.06,-.5,{c:['#8a94a4','#c9d2da'],bevel:.02});b.box(1.3,.02,.6,0,.13,-.5,{c:'#4a3f56'})
     b.box(.24,.4,.1,1.0,1.35,-.05,{c:INK,bevel:.02});b.ball(.045,1.0,1.44,-.11,{c:'#7dff9a',glow:true,gem:1});for(let k=0;k<4;k++)b.box(.05,.04,.03,.95+(k%2)*.1,1.32-.08*(k>>1),-.11,{c:STEEL})
     b.box(2.1,.1,1.0,0,3.6,-.4,{c:[NAVY,BLUE],bevel:.03,rx:-.12});b.box(2.1,.06,.08,0,3.52,-.9,{c:ORANGE,glow:false});b.box(1.7,.03,.12,0,3.5,-.5,{c:WARM,glow:true});for(const s of[-1,1])b.bar([[s*.9,3.0,0],[s*.9,3.5,-.7]],.03,{c:INK,n:5})})
   // hose tap, meter box and a place to scrape boots
   b.box(.5,.62,.18,4.0,1.2,-.14,{c:[NAVY,BLUE],bevel:.03});b.cyl(.13,.05,4.0,1.28,-.25,{c:'#fff4da',rx:PI/2,n:10});b.box(.02,.1,.02,4.0,1.31,-.28,{c:'#e8432f',rz:-.6});b.bar([[4.0,.9,-.14],[4.0,.5,-.14]],.03,{c:STEEL,n:5});b.box(.4,.18,.08,1.45,.1,-.55,{c:INK});b.box(.42,.03,.02,1.45,.2,-.55,{c:STEEL})
   lamp(b,.6,3.86);lamp(b,-4.0,3.86)
 }),'crew',level,0,y,0,0,false)
 fit('front|foot',b=>{
   b.box(25.5,.2,.26,-52.8,4.82,-.3,{c:ORANGE,bevel:.04});for(let i=0;i<17;i++)b.box(.06,.2,.3,-65.2+i*1.56,4.82,-.3,{c:INK})
   for(const x of[-65.35,-57.5,-49.55,-40.45])b.at(0,0,-.16,0,()=>pipe(b,x))
   // planting: a low curb, dense at the ends, thin in front of the glass so the view stays open
   const bed=(x0,x1)=>{const w=x1-x0,m=(x0+x1)/2;b.box(w,.24,.14,m,.12,-1.5,{c:['#8a94a4','#c9d2da'],bevel:.03});for(const x of[x0,x1])b.box(.14,.24,1.1,x,.12,-.98,{c:'#c9d2da'});b.box(w-.1,.05,1.0,m,.12,-.98,{c:'#4b3340'})
     for(let i=0,x=x0+.45;x<x1-.3;x+=.62,i++){const k=Math.round(x*7+700);(i%4===1?shrub:blades)(b,x,-.95+.25*(randomAt(k)-.5),i%4===1?.62:.42+.3*randomAt(k+2),k%5,.14)}}
   bed(-65.1,-57.8);bed(-57.2,-49.9);bed(-41.4,-40.2)
   // a bench under the glass for whoever is waiting for a crew friend
   b.at(-53.4,0,-2.2,0,()=>{for(const s of[-1,1])b.box(.1,.42,.5,s*.8,.21,0,{c:NAVY,bevel:.02});b.box(2.0,.08,.52,0,.46,0,{c:[WOOD2,WOOD],bevel:.03})})
 },'crew',level,0,y,0,0,false)
 const say=(key,t,x,h,w,H0,z,c,bg,ink)=>{fit('front|s'+key,b=>{b.chamfer(w+.24,H0+.2,.14,0,0,0,{c:[INK,NAVY],r:.05});for(const s of[-1,1])b.box(w+.1,.045,.18,0,s*(H0/2+.045),0,{c,glow:true});for(const s of[-1,1])b.box(.08,.2,.3,s*w*.36,0,.16,{c:ORANGE})},'crew',level,x,y+h,z,0,false)
   board({key:'front'+key,level,x,y:y+h,z,ang:0,p:{x:0,y:0,w,h:H0,z:-.08},bg,px:150,draw:(g,W,H,L)=>L(g,t,W/2,H/2,H*.64,W*.9,ink,bg,bg)})}
 say('drive','Drive Up',-57.5,4.32,4.0,.74,-.5,'#2fd6c4','#10353f','#fff4da');say('crew','Crew',-42.4,4.28,1.9,.56,-.5,ORANGE,'#251e40','#ffdf94')
}
/** The kitchen's window on the road: a bay with blinds, a sill garden and three people who are always just about to go back. */
export function buildKitchenBayWindow({level='1',y=0}){
 fit('front|bay',b=>b.at(-46.5,0,-.1,0,()=>{const W=11.2,D=.75,H=4.5
   b.box(W,4.3,.04,0,2.45,.0,{c:['#5a2f3f','#ffb878']});b.box(W,.5,.03,0,.55,-.03,{c:'#6d4426'})
   // back of the room: shelves of jars, pans, three lamps
   for(const h of[2.7,3.3]){b.box(4.6,.06,.1,-2.6,h,-.06,{c:WOOD});for(let i=0;i<11;i++)b.lathe([[.09,0],[.11,.04],[.11,.24],[.07,.3]],-4.7+i*.43,h+.03,-.09,{c:['#4cb6b0','#ff7f9f',POP,'#8b6fd6','#86c95d'][(i*2+Math.round(h))%5],n:7,s:[1,1,.5]})}
   b.box(3.4,.05,.05,2.9,3.25,-.06,{c:INK});for(let i=0;i<6;i++){b.box(.02,.2,.02,1.5+i*.55,3.14,-.07,{c:INK});b.cyl(.16+.03*(i%3),.06,1.5+i*.55,2.86,-.08,{c:['#c4633f','#e2b45c'][i%2],rx:PI/2,n:12})}
   for(const x of[-3.6,0,3.6]){b.cyl(.012,1.0,x,4.1,-.3,{c:INK,n:4});b.lathe([[.05,.24],[.13,.2],[.27,0]],x,3.42,-.3,{c:ORANGE,n:10});b.ball(.12,x,3.44,-.3,{c:WARM,glow:true,detail:1})}
   // the three at the glass: one eats, one waves, one is asleep on its hand
   const who=(x,c,k)=>{const L=mix(c,'#ffffff',.25);b.lathe([[.34,0],[.4,.3],[.3,.72],[.16,.86]],x,.75,-.34,{c:[mix(c,INK,.35),k===1?'#2f8a86':'#c4633f'],n:9,s:[1,1,.6]});b.ball(.34,x+(k===2?.14:0),1.86-(k===2?.14:0),-.34,{c:[c,L],detail:1,s:[1.1,.92,.75]});const n=k===0?3:2;for(let i=0;i<n;i++){const u=x+(k===2?.14:0)+(i-(n-1)/2)*.2;if(k===2)b.box(.13,.03,.03,u,1.76,-.6,{c:INK});else{b.ball(.075,u,1.92,-.56,{c:'#fff8e8',detail:1});b.ball(.036,u,1.92,-.625,{c:INK,detail:0})}}for(const s of[-1,1]){b.bar([[x+s*.12,2.12,-.34],[x+s*.24,2.42,-.36]],.02,{c:L,n:4});b.ball(.055,x+s*.24,2.45,-.36,{c:POP,gem:1})}
     b.bar(k===1?[[x+.3,1.3,-.4],[x+.55,1.55,-.45],[x+.5,1.95,-.48]]:k===2?[[x+.3,1.2,-.4],[x+.4,1.0,-.5],[x+.2,1.5,-.48]]:[[x+.3,1.3,-.4],[x+.42,1.05,-.5],[x+.12,1.55,-.6]],.055,{c:L,n:5});if(k===0){b.cyl(.13,.1,x+.05,1.1,-.52,{c:'#fff4da',n:10});b.ball(.1,x+.05,1.16,-.52,{c:'#86c95d',detail:0})}}
   who(-3.0,'#8b6fd6',0);who(.7,'#5fb88c',1);who(3.5,'#ff9a7a',2);b.box(W-.4,.07,.44,0,.94,-.38,{c:[WOOD2,WOOD]})
   // glass, frame, mullions and blinds
   for(const s of[-1,1])b.box(.18,H,D,s*(W/2-.04),2.4,-D/2,{c:[NAVY,BLUE],bevel:.03});b.box(W+.3,.26,D+.25,0,.2,-D/2,{c:[TEAL,TEAL2],bevel:.06});b.box(W+.3,.09,D+.3,0,.36,-D/2,{c:ORANGE});b.box(W+.3,.24,D+.25,0,4.62,-D/2,{c:[NAVY,BLUE],bevel:.05});b.box(W+.34,.08,D+.32,0,4.48,-D/2,{c:ORANGE})
   for(let i=0;i<=8;i++)b.box(i%4?.08:.15,4.1,.12,-W/2+.05+i*(W-.1)/8,2.42,-D,{c:NAVY,bevel:.015});for(const h of[1.5,3.5])b.box(W,.06,.1,0,h,-D,{c:NAVY})
   for(let i=0;i<8;i++){const x=-W/2+(i+.5)*W/8,drop=[.5,1.5,.9,.35,1.2,.6,1.7,.8][i],c=['#ffe3b8','#ffd0a0'][i%2],n=Math.max(2,Math.round(drop/.13));if(i%3===1)b.slab([[-.3,-.6],[-.12,-.6],[.34,.7],[.16,.7]],.006,x,1.9,-D+.03,{c:'#fff4e0'});b.box(W/8-.12,.1,.09,x,4.36,-D+.08,{c:ORANGE});for(let k=0;k<n;k++)b.box(W/8-.18,.085,.03,x,4.26-k*.13,-D+.09,{c,rx:-.45});b.box(W/8-.18,.05,.05,x,4.26-n*.13,-D+.09,{c:WOOD});b.box(.012,.5,.012,x+.42,4.0-n*.13,-D+.07,{c:INK})}
   // the garden on the sill
   b.box(W-.2,.34,.34,0,.42,-D-.32,{c:[WOOD2,WOOD],bevel:.03});for(let i=0;i<19;i++){const x=-W/2+.35+i*.58;i%3===1?shrub(b,x,-D-.32,.4,i%5,.55):blades(b,x,-D-.32,.42,i%5,.56)}for(let i=0;i<8;i++)b.bar([[-5+i*1.42,.5,-D-.46],[-4.95+i*1.42,.2,-D-.56],[-5.02+i*1.42,-.25-.2*randomAt(i),-D-.52]],.03,{c:LEAF[i%5],n:4})
 }),'crew',level,0,y,0,0,false)
}
// ---- Drive Up from above: what the train and the Great Wheel see. Moss roofs, vents, edge lamps and a number for every bay.
const BAY=['#3fd0c0','#ffb845','#ff7f6e','#6fb6ff']
export const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'},BAR={a:[0,.9,1,0],b:[.45,.45,0,1],c:[.45,-.45,0,1],d:[0,-.9,1,0],e:[-.45,-.45,0,1],f:[-.45,.45,0,1],g:[0,0,1,0]}
export function buildBayNumberTops({level='0',y=0}){
 // digits read from the west and from above: up is east for bays 1 to 8, so a rider on the line reads them the right way
 const digit=(b,t,x,h,z,s,c)=>[...t].forEach((q,i)=>{const o=(i-(t.length-1)/2)*1.5*s;for(const k of SEG[q]){const [u,v,wide]=BAR[k];b.box(wide?.24*s:1.05*s,.1,wide?1.05*s:.24*s,x+v*s,h,z-(o+u*s),{c})}})
 fit('bt|west',b=>{
   for(let k=0;k<4;k++){const y0=3.7-(k%2)*.35+.13,z=k*8+4,c=BAY[k]
     b.box(12.2,.12,7.7,-76.65,y0+.78,z,{c:[mix('#3b7a5a',INK,.2),k%2?'#5fa06a':'#4f8f62']});for(const s of[-1,1])b.box(12.3,.5,.16,-76.65,y0+.6,z+s*3.84,{c:[NAVY,BLUE]});for(const s of[-1,1])b.box(.18,.52,7.8,-76.65+s*6.1,y0+.6,z,{c:s<0?c:NAVY})
     for(let i=0;i<9;i++)b.ball(.09,-82.72,y0+.92,z-3.5+i*.88,{c:WARM,glow:true,detail:0})
     // cushions of moss and a few flowers, away from the numbers
     for(let i=0;i<16;i++){const x=-82+10.8*randomAt(i*3+k*31),v=z-3.5+7*randomAt(i*7+k*13);if([-1,1].some(q=>Math.hypot(x+78.9,v-z-q*2)<1.55))continue;b.ball(.36+.35*randomAt(i+k),x,y0+.84,v,{c:[LEAF[(i+k)%5],LEAF[(i+k+2)%5]],detail:0,s:[1.3,.42,1]});if(i%4===0)b.ball(.09,x+.2,y0+1.03,v,{c:BLOOM[(i+k)%5],detail:0})}
     for(const j of[0,1]){const v=z-2+j*4;b.box(2.9,.06,2.6,-78.9,y0+.86,v,{c:mix(c,INK,.72),bevel:.02});digit(b,String(k*2+j+1),-78.9,y0+.93,v,.95,c)}
     b.at(-72.6,y0+.84,z,0,()=>{b.chamfer(1.3,.6,1.1,0,.3,0,{c:[NAVY,BLUE],r:.06});b.cyl(.38,.1,0,.63,0,{c:INK,n:12});for(let q=0;q<3;q++)b.box(.68,.05,.1,0,.68,0,{c:STEEL,ry:q*PI/3});b.lathe([[.16,0],[.16,.5],[.28,.56],[.28,.72],[.001,.8]],-1.4,0,1.5,{c:[TEAL,TEAL2],n:9})})}
   const y0=3.65;b.box(5.5,.12,14.7,-92.6,y0+.6,15.5,{c:['#3b7a5a','#5fa06a']});for(const s of[-1,1])b.box(.18,.5,14.8,-92.6+s*2.75,y0+.44,15.5,{c:NAVY});for(const s of[-1,1])b.box(5.6,.5,.18,-92.6,y0+.44,15.5+s*7.35,{c:NAVY})
   for(let i=0;i<14;i++)b.ball(.09,-89.86,y0+.74,8.9+i*1.02,{c:WARM,glow:true,detail:0})
   for(let i=0;i<4;i++){const v=10.25+i*3.5,c=BAY[(i+1)%4];b.box(2.4,.06,2.9,-92.2,y0+.68,v,{c:mix(c,INK,.72)});digit(b,String(i+9),-92.2,y0+.75,v,i?.62:.8,c)}
   for(let i=0;i<20;i++){const v=8.6+13.8*randomAt(i*5),x=i%2?-94.5:-90.35;b.ball(.24+.2*randomAt(i),x,y0+.66,v,{c:LEAF[i%5],detail:0,s:[1,.5,1.3]})}
 },'crew',level,0,y,0,0,false)
}
