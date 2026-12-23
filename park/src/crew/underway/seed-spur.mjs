// Seed Spur in the Underway and its parts rack.
import {fit} from '../../style/walls.mjs'
import {INK,rnd,WARM,NAVY,WOOD2,WOOD,CREAM,ORANGE,STEEL,POP,E_,RED,STEEL2} from '../street-kit.mjs'
import {PI,mix} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'

export function buildSpurEnd({level='B',y=0}){
 fit('spur|end',b=>{b.at(11,0,86.86,0,()=>{
   b.box(5.8,2.4,.1,0,1.2,.04,{c:['#141a3a','#4a3f9a']});for(const s of[-1,1])b.box(.26,2.4,.4,s*2.86,1.2,-.08,{c:[INK,'#6b43a5'],bevel:.04});b.box(6,.12,.3,0,2.28,-.12,{c:['#6b43a5','#b078e6'],bevel:.05});for(let i=0;i<24;i++)b.ball(.03+.02*(i%3),-2.5+5*rnd(i),1.5+.6*rnd(i*3+2),-.03,{c:WARM,glow:true,detail:0})
   b.at(0,-.62,0,0,()=>{
   // the platform above, painted: track on trestles, a coach arriving with every window lit, and an arrow for the lift
   b.box(5.4,.12,.05,0,1.5,-.05,{c:'#e2b45c'});for(let i=0;i<8;i++)b.box(.09,1.4,.05,-2.45+i*.7,.78,-.04,{c:'#6d4426',rz:i%2?.12:-.12})
   b.chamfer(2.9,.72,.12,.5,1.98,-.08,{c:['#c4433f','#ff8a5a'],r:.05});b.slab([[0,-.36],[.5,-.36],[.34,.2],[0,.36]],.12,1.94,1.98,-.08,{c:'#ff8a5a'});b.box(3.0,.09,.14,.5,2.38,-.08,{c:'#e2b45c'});for(let i=0;i<5;i++){b.box(.38,.32,.03,-.6+i*.5,2.04,-.15,{c:'#ffe9a8',glow:true});if(i!==2){b.ball(.1,-.6+i*.5,1.98,-.18,{c:['#8b6fd6','#4cb6b0','','#ff7f9f','#86c95d'][i],detail:0,s:[1,1,.3]})}}for(let i=0;i<4;i++)b.cyl(.13,.1,-.55+i*.7,1.6,-.1,{c:INK,rx:PI/2,n:12})})
   // parcel rack for the guard's van, and a hand truck
   b.at(-1.75,0,-.42,0,()=>{for(const s of[-1,1])b.box(.07,1.35,.5,s*.85,.68,0,{c:NAVY});for(const h of[.2,.75,1.3])b.box(1.8,.06,.52,0,h,0,{c:[WOOD2,WOOD]});[[-.55,.23,.5,.36,'#c98f55'],[.1,.23,.6,.28,'#4cb6b0'],[.62,.23,.3,.42,'#ff7583'],[-.5,.78,.55,.3,'#8b6fd6'],[.25,.78,.7,.4,'#e6c08a'],[-.2,1.33,.6,.34,'#ffd54a'],[.5,1.33,.4,.26,'#c98f55']].forEach(([u,h,w,t,c])=>{b.box(w,t,.4,u,h+t/2,0,{c:[mix(c,INK,.3),c],bevel:.02});b.box(.04,t+.01,.41,u,h+t/2,0,{c:CREAM});b.box(w+.01,.04,.41,u,h+t/2,0,{c:CREAM})})})
   b.at(1.9,0,-.5,-.3,()=>{for(const s of[-1,1]){b.bar([[s*.2,.12,0],[s*.2,1.0,.12],[s*.16,1.3,.3]],.028,{c:ORANGE,n:5});b.cyl(.12,.06,s*.26,.12,.06,{c:INK,rz:PI/2,n:10})}b.box(.44,.03,.3,0,.05,-.16,{c:STEEL});b.box(.42,.42,.3,0,.29,-.16,{c:'#e6c08a',bevel:.02})})
 });
   b.at(11,0,82.93,0,()=>{b.box(5.1,.66,.08,0,2.7,0,{c:['#6b43a5','#b078e6'],bevel:.02});for(let i=0;i<17;i++)for(const q of[-1,1])b.ball(.032,-2.4+i*.3,2.7+q*.28,-.06,{c:WARM,glow:true,gem:1});for(const q of[-2.2,0,2.2])b.box(.07,.95,.07,q,3.45,0,{c:INK});b.box(4.6,.035,.12,0,2.3,.6,{c:WARM,glow:true});b.box(4.6,.035,.12,0,2.3,2.4,{c:WARM,glow:true})})
 },'under',level,0,y,0,0,false)
 board({key:'spurplat',level,x:11,y,z:82.93,ang:0,p:{x:0,y:2.7,w:4.7,h:.44,z:-.08},bg:'#1a1440',px:170,draw:(g,W,H,L)=>L(g,'Night Circuit platform · take the lift behind you',W/2,H/2,H*.5,W*.96,'#ffe9a8','#1a1440','#1a1440')})
}
// ---- The parts rack of the workshop: every bin says what is in it by its shape. Seen from both sides.
export function buildPartsRack({level='B',y=0}){
 fit('mt|parts',b=>{for(let s=0;s<3;s++)for(let i=0;i<5;i++){const z=36.5+i*.92,h=.45+s*.7,k=(i*2+s*3)%5,c=[ORANGE,POP,'#4cb6b0','#8b6fd6','#86c95d'][(i+s)%5];b.at(-59.1,h,z,E_,()=>{
   if(k===0){b.chamfer(.74,.4,.5,0,.2,0,{c:[mix(c,INK,.4),c],r:.04});b.box(.8,.06,.56,0,.4,0,{c:mix(c,CREAM,.3),bevel:.02});for(const q of[-1,1]){b.box(.3,.16,.02,0,.22,q*.26,{c:CREAM});b.box(.18,.03,.03,0,.24,q*.265,{c:INK})}}
   else if(k===1){b.cyl(.23,.5,0,.24,0,{c:'#c79a66',rx:PI/2,n:12});for(const q of[-1,1])b.cyl(.27,.05,0,.27,q*.24,{c,rx:PI/2,n:14});for(let m=0;m<4;m++)b.ring(.235,.03,0,.25,-.15+m*.1,{c:RED,n:12,m:4})}
   else if(k===2){b.box(.7,.42,.5,0,.21,0,{c:['#a87c4e','#d6a970'],bevel:.02});b.box(.1,.43,.51,0,.21,0,{c:CREAM});for(const q of[-1,1])b.box(.2,.14,.02,.22,.26,q*.255,{c})}
   else if(k===3){for(const u of[-.2,.2]){b.ring(.17,.06,u,.24,-.08,{c:INK,n:14});b.cyl(.09,.08,u,.24,-.08,{c,rx:PI/2,n:8});b.ring(.17,.06,u,.24,.12,{c:INK,n:14});b.cyl(.09,.08,u,.24,.12,{c:STEEL,rx:PI/2,n:8})}}
   else for(let m=0;m<3;m++){b.lathe([[.1,0],[.11,.24],[.12,.25]],-.25+m*.25,0,.08*(m%2),{c:STEEL,n:9});b.lathe([[.09,.25],[.001,.34]],-.25+m*.25,0,.08*(m%2),{c,n:9});b.bar([[-.25+m*.25,.3,.08*(m%2)],[-.2+m*.25,.46,.08*(m%2)]],.02,{c:STEEL2,n:5})}
 })}},'under',level,0,y,0,0,false)
}
