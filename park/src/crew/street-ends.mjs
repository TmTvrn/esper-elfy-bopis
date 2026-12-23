// The rooms and street ends nobody had dressed: backstage of Grin, the fire pump room, the east street downstairs,
// the shore where the tide runs out, the portholes of the lagoon plant and the backs of the dock lifts.
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
import {fit} from '../style/walls.mjs'
import {LANDS} from '../style/lands.mjs'
import {define,geometry,solid,lit,mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {crest} from '../props/guest-amenities.mjs'
import {board} from '../style/signage.mjs'
import {every} from '../core/clock.mjs'
import {since} from '../motion/turn-of-the-tide.mjs'
import {liquid,pool} from '../render/water.mjs'
import {costume} from './costume-wardrobe.mjs'
const NAVY='#2c4560',BLUE='#5d7f9a',INK='#1c1826',ORANGE='#ff9a52',POP='#ffd54a',PALE='#c9dde0',STEEL='#b7bfc7',STEEL2='#77818e',WARM='#ffe4a6',PLUM='#4a2347',ROSE='#a8446a',WOOD='#c08a5a',WOOD2='#7a5038',RED='#d9433f',RED2='#9a2a28',SEA='#1fa3b4',CREAM='#fff4da'
const rnd=n=>{const s=sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)}
const eye=(b,x,y,z,r,c)=>{b.ball(r,x,y,z,{c:'#fff8e8',detail:1});b.ball(r*.55,x,y,z-r*.62,{c,detail:0})}
const W_=-PI/2,E_=PI/2

// ---- Backstage, x -44..-40, z 56..82. The walk stays on the west side, the show leans along the east.
// The kit's +x on a wall that faces east runs along +z times this.
const SIDE=1
// One pair of wind-up jaws: gums, a row of teeth above and below, brass key, two flat feet.
function jaws(b,r,gap){
 for(const s of[-1,1]){b.bar(Array.from({length:7},(_,k)=>{const a=PI*k/6;return[-r*cos(a),s*r*.42,-r*.8*sin(a)*.6]}),r*.2,{c:s>0?'#ff7f8f':'#e2556e',n:6,smooth:false});for(let k=0;k<6;k++){if(gap&&s>0&&k===3)continue;const a=PI*(k+.5)/6;b.box(r*.29,r*.34,r*.14,-r*.95*cos(a),s*r*.2,-r*.8*sin(a)*.6-r*.04,{c:'#fff4e0',ry:(k-2.5)*.18,bevel:r*.03})}}
 b.ball(r*.16,-r*1.05,0,.0,{c:'#e0a040',detail:1});b.ball(r*.16,r*1.05,0,0,{c:'#e0a040',detail:1});b.bar([[r*1.1,0,0],[r*1.42,0,0]],r*.05,{c:'#e0a040',n:5});for(const s of[-1,1])b.ring(r*.15,r*.05,r*1.55,s*r*.15,0,{c:'#e0a040',n:9,m:4});for(const s of[-1,1])b.box(r*.5,r*.16,r*.6,s*r*.42,-r*.85,-r*.25,{c:'#b3203f',bevel:r*.05})
}
export function backstage({level='0',y=0}){
 fit('stage|room',b=>{
   for(let i=0;i<14;i++)b.box(.27,.02,25.6,-43.76+i*.275,.036,69.1,{c:['#6b4a48','#7a5650','#5f4042'][i%3]})
   for(const [x,z,c,a] of[[-43,60,'#ff5fa8',.4],[-42.6,64.6,POP,0],[-43,68.4,'#7ef3ff',.7],[-42.7,73.4,ORANGE,.2],[-43.1,78,'#b4f53a',.5]])for(const s of[-1,1])b.box(.5,.008,.07,x,.05,z,{c,ry:a+s*PI/4})
   for(let i=0;i<12;i++)b.box(.08,.006,.9,-41.95,.05,57+i*2.1,{c:CREAM});for(let i=0;i<5;i++)b.slab([[0,.22],[.18,-.1],[0,-.02],[-.18,-.1]],.006,-43.0,.05,58.4+i*4.6,{c:'#7dff9a',rx:-PI/2})
   // west wall: dado, a rope rail, the paint wall and a long shelf of props
   const CB=76-69.1
   b.at(-43.98,0,69.1,E_,()=>{b.box(25.6,5.1,.06,0,2.55,.02,{c:['#24102c','#4a2a58']});b.box(25.6,1.15,.09,0,.58,0,{c:['#24102c','#4a0f28']});b.box(25.6,.09,.14,0,1.18,-.02,{c:'#e0a040'});for(let i=0;i<=10;i++)b.box(.14,5.1,.16,-12.7+i*2.54,2.55,-.02,{c:['#24102c','#6e1c38']})
     b.box(4.6,.12,.2,-10,1.75,-.12,{c:[WOOD2,WOOD]});b.box(4.6,.12,.2,-10,2.35,-.12,{c:[WOOD2,WOOD]});for(let i=0;i<9;i++){const u=-12+i*.5,c=['#e8d9b8','#d2a56a','#c4633f'][i%3];b.cyl(.025,.5,u,1.85,-.2,{c:'#e0a040',n:6});for(let k=0;k<3;k++)b.ring(.1+.015*k,.028,u,1.68-.07*k,-.24,{c,n:7,m:3});b.bar([[u,1.8,-.2],[u+.05,3.3,-.14],[u,4.85,-.3]],.018,{c,n:4})}
     // call board frame with the red and the green cue lamp over it
     b.box(2.2,1.6,.07,CB,2.5,-.03,{c:['#8d5a2b','#e0a040'],bevel:.02});for(const [s,c] of[[-1,'#ff3a4a'],[1,'#5dff8a']]){b.box(.3,.34,.16,CB+s*.6,3.52,-.06,{c:INK,bevel:.03});b.ball(.1,CB+s*.6,3.52,-.15,{c,glow:true,detail:0})}
     // cloth samples, brushes and dripping pots
     b.at(1,0,0,0,()=>{b.box(3.9,1.7,.05,1.2,2.4,-.04,{c:'#e9e1d0'});Object.values(LANDS).slice(0,12).forEach((L,i)=>{b.box(.42,.5,.03,-.35+(i%6)*.62,2.82-.68*(i/6|0),-.08,{c:[L.wall[0],L.wall[2]],rz:(i%3-1)*.04});b.box(.3,.09,.034,-.35+(i%6)*.62,2.72-.68*(i/6|0),-.085,{c:L.metal[0]})})
     b.box(3.9,.06,.32,1.2,1.42,-.18,{c:WOOD});for(let i=0;i<10;i++){const u=-.5+i*.38,c=['#ff7583',POP,'#4cb6b0','#8b6fd6',ORANGE,'#86c95d'][i%6];b.lathe([[.1,0],[.11,.2],[.12,.21]],u,1.45,-.18,{c:STEEL,n:9});b.cyl(.105,.03,u,1.65,-.18,{c,n:9});b.box(.04,.1+.05*(i%3),.02,u+.05,1.58,-.29,{c});if(i%2)b.bar([[u,1.62,-.18],[u+.05,1.92,-.14]],.014,{c:WOOD,n:4})}})
     // Mab's spare jaws, six pairs, wound down and hung up by size
     b.at(-14.9,0,0,0,()=>{b.box(4.5,2.3,.05,9.2,2.42,-.03,{c:['#4a0f28','#6e1c38'],bevel:.02});for(const h of[1.3,3.56])b.box(4.6,.08,.1,9.2,h,-.06,{c:'#e0a040'})
     for(let i=0;i<6;i++){const row=i<3?0:1,u=(row?7.55:7.75)+(i%3)*1.5,h=row?1.98:3.02,q=i===2?.36:.21+.03*((i*5)%4);b.at(u,h,-.2,(i%3-1)*.14,()=>jaws(b,q,i===2));b.cyl(.022,.2,u,h+q*1.5,-.12,{c:'#e0a040',rx:PI/2,n:6});b.bar([[u,h+q*1.5,-.2],[u,h+q*1.62,-.24]],.02,{c:'#e0a040',n:5});b.at(u+q*.9,h-q*1.15,-.26,0,()=>{b.box(.17,.1,.012,0,0,0,{c:'#fff0d0',rz:-.2+.1*(i%4)});b.box(.1,.012,.014,0,.015,-.004,{c:'#4a0f28',rz:-.2+.1*(i%4)})})}})
   })
   // east wall: dark cloth in deep folds, and in front of it everything waiting for its cue
   b.at(-40.3,0,69,W_,()=>{b.box(17.9,5.1,.05,0,2.55,.05,{c:['#24102c','#4a0f28']});for(let i=0;i<20;i++){const u=-8.65+i*.911;b.cyl(.19,4.7,u,2.45,.02,{c:[i%2?'#4a0f28':'#5c1430',i%2?'#8f1a36':'#b3203f'],n:6})}b.box(17.9,.16,.24,0,4.85,-.05,{c:'#e0a040'})})
   // flats, backs out: pine frames, canvas, a stencil nobody on the other side will ever read
   b.at(-40.75,0,62,W_,()=>{for(let i=0;i<4;i++)b.at(-1.4+i*.75,0,.1-i*.13,.06*(i-1),()=>{const h=[3.7,3.2,3.9,2.9][i],w=1.5;b.box(w-.08,h-.08,.03,0,h/2,.05,{c:['#d9cbb0','#cdbf9f','#e2d6bd','#c9b795'][i],rx:-.09});for(const s of[-1,1])b.box(.1,h,.06,s*(w/2-.05),h/2,0,{c:[WOOD2,WOOD],rx:-.09});for(const q of[.05,.5,.96])b.box(w,.1,.06,0,h*q,.17-h*q*.09,{c:WOOD,rx:-.09});b.box(.08,h*.62,.05,0,h*.28,.09,{c:WOOD2,rx:-.09,rz:.72})})})
   // the way onto the stage: a gold frame, red velvet tied back, a lamp that says wait
   b.at(-40.35,0,79.5,W_,()=>{for(const q of[-1,1]){b.box(.24,3.3,.34,q*1.62,1.65,0,{c:['#8d5a2b','#e0a040'],bevel:.04});for(let k=0;k<4;k++)b.bar([[q*(1.42-k*.1),3.1,-.05],[q*(1.4-k*.09),1.9,-.1],[q*(1.5-k*.02),1.25,-.1],[q*(1.42-k*.05),.1,-.08]],t=>.1-.05*Math.exp(-((t-.55)**2)*60),{c:['#6e1428','#c42a48'],n:6});b.ring(.15,.035,q*1.47,1.27,-.1,{c:'#ffcf82',rx:PI/2,n:10,m:4})}b.box(3.5,.66,.4,0,3.45,0,{c:['#8d5a2b','#e0a040'],bevel:.05});b.box(1.9,.46,.1,0,3.45,-.18,{c:INK});for(const q of[-1,1])b.ball(.12,q*1.25,3.45,-.24,{c:q<0?'#ff3a4a':'#2f7a4c',glow:q<0,detail:1})})
   // Devoura's quick change: four plum gowns, her other head of horns, and a mirror with bulbs
   const GOWN={wall:['#24102c','#4a0f28','#5a2a6e'],metal:['#e0a040','#8d5a2b'],seat:['#4a0f28','#24102c'],glow:'#ffcf82',pop:'#b3203f'}
   b.at(-40.95,0,66.1,W_,()=>{b.cyl(.03,2.1,0,1.86,0,{c:'#e0a040',rz:PI/2,n:8});for(const s of[-1,1]){b.cyl(.032,1.8,s*1.02,.96,0,{c:'#e0a040',n:7});b.box(.08,.06,.7,s*1.02,.09,0,{c:'#8d5a2b'});for(const q of[-1,1])b.cyl(.05,.05,s*1.02,.05,q*.3,{c:INK,rz:PI/2,n:7})}for(let i=0;i<4;i++)b.at(-.75+i*.5,1.84,0,.3*(i%2?1:-1),()=>costume(b,{...GOWN,wall:[GOWN.wall[0],GOWN.wall[1],['#5a2a6e','#6e2f7e','#4a2360','#7a3a86'][i]]},1,i))})
   b.at(-40.8,0,64.6,W_,()=>{b.lathe([[.2,0],[.17,.05],[.035,.1],[.03,1.2]],0,0,0,{c:['#8d5a2b','#e0a040'],n:9});b.lathe([[.08,0],[.16,.14],[.17,.3],[.001,.42]],0,1.2,0,{c:'#e6c9a8',n:9});b.ball(.23,0,1.52,.03,{c:['#24102c','#5a2a6e'],detail:1,s:[1.1,.8,1]});for(const u of[-.16,0,.16]){b.bar([[u,1.64,0],[u*1.5,1.86,.02],[u*1.35,2.05+(u?0:.12),-.03]],t=>.05*(1-t*.85),{c:['#b3203f','#ffcf82'],n:6})}})
   b.at(-40.52,0,68.1,W_,()=>{b.box(.95,1.6,.07,0,1.7,0,{c:['#8d5a2b','#e0a040'],bevel:.02});b.box(.72,1.36,.03,0,1.7,-.04,{c:['#5a4a7a','#cfdcf4']});b.slab([[-.2,-.5],[-.1,-.5],[.24,.5],[.14,.5]],.01,0,1.7,-.06,{c:'#f4f8ff'});for(let k=0;k<6;k++)for(const s of[-1,1])b.ball(.045,s*.42,1.05+k*.26,-.06,{c:'#ffcf82',glow:true,gem:1});for(let k=0;k<3;k++)b.ball(.045,-.25+k*.25,2.44,-.06,{c:'#ffcf82',glow:true,gem:1});b.box(1.0,.05,.3,0,.84,-.14,{c:WOOD});for(const [u,c] of[[-.3,'#b3203f'],[-.14,'#ffcf82'],[.2,'#5a2a6e']])b.cyl(.04,.1,u,.91,-.16,{c,n:7})})
   // the giant head: half still in primer, half already someone
   b.at(-40.98,0,70.7,W_+.3,()=>{b.lathe([[.75,0],[.7,.1],[.14,.2],[.1,.7]],0,0,0,{c:[INK,NAVY],n:12});for(const [a,c] of[[0,'#d8d2c4'],[PI,'#2fb8b0']])b.lathe([[.001,0],[.5,.1],[.8,.45],[.86,.85],[.7,1.3],[.36,1.6],[.001,1.68]],0,.62,0,{c,n:8,arc:PI,ry:a+PI/2})
     for(const s of[-1,1]){b.ring(.23,.05,s*.33,1.62,-.7,{c:s>0?'#d8d2c4':POP,n:12,m:4});b.ball(.2,s*.33,1.62,-.66,{c:s>0?'#eae4d6':'#fff8e8',detail:1});if(s<0)b.ball(.1,s*.33,1.6,-.83,{c:INK,detail:1});b.bar([[s*.3,2.2,0],[s*.52,2.6,-.05],[s*.75,2.66,-.1]],.05,{c:s>0?'#d8d2c4':'#1c7d80',n:6});b.ball(.12,s*.78,2.67,-.1,{c:s>0?'#eae4d6':ORANGE,detail:1})}
     b.bar([[-.36,1.12,-.76],[0,1.0,-.86],[.36,1.12,-.76]],.05,{c:'#ff7583',n:6});for(let k=0;k<5;k++)b.ball(.06,-.62+.06*k,1.25-.09*k,-.55-.05*k,{c:POP,gem:1})
     for(const s of[-1,1]){b.box(.05,1.5,.06,1.1+s*.2,.75,-.35,{c:WOOD,rx:.14});b.box(.05,1.45,.06,1.1+s*.2,.74,.05,{c:WOOD2,rx:-.14})}for(let k=0;k<4;k++)b.box(.42,.04,.16,1.1,.32+k*.34,-.42+k*.045,{c:WOOD});b.lathe([[.12,0],[.13,.2]],1.1,1.44,-.2,{c:STEEL,n:9});b.cyl(.12,.02,1.1,1.64,-.2,{c:'#2fb8b0',n:9})},.78)
   // road cases
   const kase=(x,h,z,w,t,d,c,r=0)=>b.at(x,h,z,r,()=>{b.box(w,t,d,0,t/2,0,{c:[mix(c,INK,.45),c]});for(const q of[.03,t-.03])b.box(w+.03,.05,d+.03,0,q,0,{c:STEEL});for(const s of[-1,1])for(const v of[-1,1]){b.box(.05,t,.05,s*w/2,t/2,v*d/2,{c:STEEL});b.ball(.055,s*w/2,t-.02,v*d/2,{c:STEEL2,gem:1})}b.box(.2,.12,.03,0,t*.55,-d/2-.01,{c:INK});b.cyl(.13,.02,w*.28,t*.55,-d/2-.012,{c:POP,rx:PI/2,n:10})})
   b.at(-40.9,0,73.3,W_,()=>{for(const u of[-.65,.6])for(const s of[-1,1])b.cyl(.06,.06,u+s*.4,.06,-.2,{c:INK,rz:PI/2,n:8});kase(-.65,.12,0,1.15,.9,.75,'#4a0f28');kase(-.6,1.03,0,.9,.45,.65,'#c78a2a',.08);kase(.6,.12,0,1.1,.6,.75,'#5a2a6e');kase(.6,.73,0,.85,.45,.65,'#b3203f',-.08)})
   // the spare house curtain, folded over its trolley
   b.at(-40.9,0,76.1,W_,()=>{b.box(2.5,.12,.72,0,.24,0,{c:[INK,'#8d5a2b']});for(const u of[-1.05,1.05])for(const s of[-1,1])b.cyl(.09,.06,u,.1,s*.27,{c:INK,rz:PI/2,n:10});for(const s of[-1,1])b.bar([[s*1.2,.28,-.3],[s*1.2,1.25,-.3],[s*1.2,1.25,.3],[s*1.2,.28,.3]],.03,{c:'#e0a040',n:6,smooth:false});for(let i=0;i<4;i++)b.chamfer(2.2-.06*i,.24,.62-.03*i,.02*(i%2),.42+i*.21,0,{c:[['#6e1428','#b3203f'],['#8f1a36','#d23a52']][i%2],r:.08});for(let i=0;i<11;i++){b.cyl(.075,.62,-1.0+i*.2,.86,-.33,{c:['#5c1430',i%2?'#b3203f':'#d23a52'],n:6});b.box(.17,.07,.05,-1.0+i*.2,.53,-.36,{c:'#e0a040'});b.ball(.03,-1.0+i*.2,.47,-.37,{c:'#ffcf82',gem:1})}})
   // the curtain keeper's corner: one stool, one kettle, one cup with a chip in it
   b.at(-43.8,0,79.5,E_,()=>{b.box(1.4,.06,.36,0,1.3,-.16,{c:[WOOD2,WOOD]});for(const s of[-1,1])b.bar([[s*.55,1.28,-.28],[s*.55,.98,0]],.022,{c:'#e0a040',n:5});b.lathe([[.13,0],[.16,.06],[.13,.2],[.05,.26],[.03,.3]],-.3,1.33,-.17,{c:['#8f1a36','#d23a52'],n:11});b.bar([[-.42,1.5,-.17],[-.3,1.72,-.17],[-.18,1.5,-.17]],.014,{c:'#e0a040',n:5});b.bar([[-.17,1.42,-.17],[-.06,1.5,-.17],[-.02,1.56,-.17]],.024,{c:'#d23a52',n:5});b.cyl(.05,.1,.12,1.38,-.17,{c:CREAM,n:9});b.lathe([[.07,0],[.08,.15],[.05,.18]],.42,1.33,-.17,{c:'#5a2a6e',n:9})
     b.lathe([[.2,0],[.21,.07]],0,.62,-.42,{c:['#4a0f28','#b3203f'],n:12});for(let k=0;k<3;k++){const a=k*tau/3+.4;b.bar([[.1*cos(a),.62,-.42+.1*sin(a)],[.2*cos(a),.02,-.42+.2*sin(a)]],.024,{c:WOOD,n:5})}b.ring(.15,.014,0,.25,-.42,{c:'#e0a040',rx:PI/2,n:12,m:4});b.lathe([[.14,0],[.05,.12]],.35,2.05,-.2,{c:'#e0a040',n:9});b.ball(.06,.35,2.05,-.2,{c:'#ffcf82',glow:true,detail:0})})
   // the ghost light: always on, so the room is never quite empty
   b.at(-43.45,0,81.35,0,()=>{b.lathe([[.34,0],[.3,.06],[.05,.12],[.035,1.55]],0,0,0,{c:[INK,'#e0a040'],n:10});b.ball(.15,0,1.74,0,{c:'#fff0c0',glow:true,detail:2});for(let k=0;k<6;k++){const a=k*PI/3;b.bar([[.05*cos(a),1.55,.05*sin(a)],[.21*cos(a),1.74,.21*sin(a)],[.04*cos(a),1.97,.04*sin(a)]],.012,{c:'#e0a040',n:4})}})
   // over it all: pipes with drops rolled up, sandbags, and four coloured lamps
   for(let i=0;i<7;i++){const z=58+i*3.7;b.cyl(.04,3.7,-42.15,4.55,z,{c:STEEL,rz:PI/2,n:7});if(i%2)b.cyl(.2,2.9,-42.15,4.3,z,{c:[['#8a2c50','#ff7583'],['#1f6a6f','#7ef3ff'],['#4a3f86','#d98aa8']][(i>>1)%3],rz:PI/2,n:10});else for(const [u,c] of[[-1.1,'#ff7fc0'],[0,'#7ef3ff'],[1.0,'#ffc25a']]){b.cyl(.13,.3,-42.15+u,4.3,z,{c:INK,rx:.7,n:9});b.cyl(.11,.02,-42.15+u,4.18,z-.1,{c,glow:true,rx:.7,n:9})}
     for(const u of[-1.5,1.5]){b.bar([[-42.15+u,4.5,z],[-42.15+u,3.75,z]],.014,{c:'#e8d9b8',n:4});b.lathe([[.001,-.34],[.13,-.22],[.1,-.03],[.03,0]],-42.15+u,3.76,z,{c:'#a8703f',n:7})}}
 },'crew',level,0,y,0,0,false)
 board({key:'onstage',level,x:-40.42,y,z:79.5,ang:W_,p:{x:0,y:3.42,w:1.5,h:.34,z:-.19},bg:'#3a0d16',px:200,draw:(g,W,H,L)=>L(g,'STAGE · QUIET',W/2,H/2,H*.62,W*.92,'#ff9a8a','#3a0d16','#3a0d16')})
 for(let i=0;i<9;i++)board({key:'pin'+(i+1),level,x:-43.98,y,z:57.1+i*.5,ang:E_,p:{x:0,y:2.12,w:.13,h:.13,z:-.235},bg:'#24102c',px:500,draw:(g,W,H,L)=>L(g,String(i+1),W/2,H/2,H*.8,W*.9,'#ffcf82','#24102c','#24102c')})
 board({key:'running',level,x:-43.98,y,z:76,ang:E_,p:{x:0,y:2.5,w:2.0,h:1.4,z:-.08},bg:'#15121f',px:190,draw:(g,W,H,L)=>{L(g,'Tonight',W*.08,H*.14,H*.15,W*.8,'#ffd54a','#15121f','#15121f','left');['1  Doors, soft drums','2  Grin wakes up','3  Tooth dance','4  Head no. 5: DRY?','5  Parade out, east'].forEach((t,i)=>L(g,t,W*.08,H*(.33+i*.145),H*.1,W*.86,i===3?'#ff9a8a':'#e9f2f2','#15121f','#15121f','left'))}})
}

// ---- Fire pump room: the west side had no wall. Riser, a red reel, spare hose and the zone plan of the building.
export function pumpRoom({level='0',y=0}){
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

// ---- East street, x 34..40, z 18..42: cart lane and footpath, and three windows into the workshops behind the wall.
define('lid_pair',b=>{for(const s of[-1,1])b.lathe([[.37,0],[.345,.14],[.22,.31],[.001,.37]],s*.52,0,0,{c:['#6b3f9a','#8f5fc4'],n:12})},{ground:false})
const TOP=[['tide','Tide Court'],['midway','The Midway'],['orchard','Orchard Trail']]
export function eastStreet({level='B',y=0,names=TOP}){
 fit('east|street',b=>{
   b.box(2.5,.012,23.6,35.95,.012,30,{c:'#3d4666'});b.box(1.95,.014,23.6,38.3,.014,30,{c:'#a99a96'});for(let i=0;i<12;i++)b.box(.09,.006,1.0,35.95,.022,19.2+i*2,{c:CREAM});for(const x of[34.74,37.16])b.box(.09,.006,23.6,x,.022,30,{c:'#ffc93f'});for(let i=0;i<30;i++)b.box(.16,.07,.76,37.28,.04,18.6+i*.79,{c:i%2?'#ffc93f':INK})
   for(let i=0;i<6;i++){const z=20.4+i*4;for(const s of[-1,1]){b.cyl(.085,.006,38.3+s*.14,.024,z+s*.16,{c:'#7a6a72',n:7,s:[.8,1,1.6]});for(let k=-1;k<2;k++)b.cyl(.03,.006,38.3+s*.14+k*.05,.024,z+s*.16+.17,{c:'#7a6a72',n:5})}}
   for(const [z,s] of[[23,1],[31,1],[37,1]])for(const q of[0])b.slab([[0,.5],[.24,.05],[.08,.05],[.08,-.5],[-.08,-.5],[-.08,.05],[-.24,.05]],.006,35.35+q,.024,z,{c:CREAM,rx:-PI/2})
   // lines of pennants under the pipes
   for(let i=0;i<7;i++){const z=19.8+i*3.4,ks=Object.values(LANDS);b.bar([[34.1,3.42,z],[37,3.12,z+.15],[39.9,3.42,z]],.012,{c:INK,n:3,seg:6});for(let k=1;k<12;k++){const t=k/12,x=34.1+5.8*t,h=3.42-.3*4*t*(1-t);for(const s of[1,-1])b.tri([x-s*.17,h,z+.15*4*t*(1-t)],[x+s*.17,h,z+.15*4*t*(1-t)],[x,h-.34,z+.15*4*t*(1-t)],{c:ks[(i*5+k)%12].wall[2]})}}
   const bay=(z,w,name,back,fn)=>b.at(34.24,0,z,E_,()=>{b.box(w,2.75,.04,0,1.5,0,{c:back});for(const s of[-1,1])b.box(.2,3.0,.62,s*(w/2+.1),1.5,-.28,{c:[INK,NAVY],bevel:.04});b.box(w+.5,.34,.74,0,3.02,-.32,{c:[NAVY,BLUE],bevel:.05});b.box(w+.5,.06,.78,0,2.83,-.33,{c:'#ffc93f'});b.box(w-.2,.035,.1,0,2.79,-.2,{c:'#fff0c8',glow:true});fn(w)})
   const sill=(w,c)=>{b.box(w,.62,.56,0,.31,-.28,{c});b.box(w+.06,.07,.68,0,.65,-.32,{c:'#ffc93f'})}
   // float garage: the shutter is half up because something inside sleeps with its nose out
   bay(24,4.8,'float',['#170f24','#3a2350'],w=>{for(let i=0;i<5;i++)b.box(w,.17,.1,0,2.66-i*.18,-.5,{c:i%2?STEEL:STEEL2});b.box(w,.1,.14,0,1.8,-.52,{c:'#ffc93f'})
     b.ball(1.15,0,.62,-.02,{c:['#5a2f8a','#a878dc'],detail:2,s:[1.35,.82,.5]});b.ball(.62,0,.38,-.52,{c:['#7a4ab0','#c49af0'],detail:2,s:[1.35,.62,.55]});for(const s of[-1,1]){b.ball(.075,s*.22,.52,-.84,{c:INK,detail:1});b.ball(.31,s*.52,1.06,-.46,{c:'#ffe27a',detail:1});b.box(.07,.36,.03,s*.52,1.06,-.76,{c:INK});b.slab([[0,0],[.42,.5],[.16,.62],[-.1,.2]],.12,s*1.1,1.16,-.2,{c:ORANGE,...(s<0?{ry:PI}:{})})}
     for(let k=0;k<5;k++)b.slab([[-.13,0],[.13,0],[0,.42-.05*Math.abs(k-2)]],.08,(k-2)*.3,1.42-.05*Math.abs(k-2),-.3,{c:[POP,ORANGE,'#ff7583',ORANGE,POP][k]});for(let k=0;k<9;k++)b.ball(.055,-.8+k*.2,.17+.05*Math.abs(k-4)*.5,-.78+.02*Math.abs(k-4),{c:WARM,glow:true,gem:1})
     b.box(1.0,.1,.4,-1.85,.06,-.3,{c:INK});b.cyl(.3,.16,-1.85,.36,-.3,{c:INK,rx:PI/2,n:14});b.cyl(.17,.18,-1.85,.36,-.3,{c:POP,rx:PI/2,n:8});for(const [u,c] of[[1.75,RED],[2.1,'#4cb6b0']])b.lathe([[.16,0],[.17,.42],[.05,.5]],u,.02,-.34,{c,n:9})})
   // scenery paint shop
   bay(30,4.0,'paint',['#2a3f66','#ff9a7a'],w=>{sill(w,[WOOD2,WOOD]);b.cyl(.42,.04,-1.1,1.95,-.05,{c:'#ffe3a0',rx:PI/2,n:18});b.slab([[-2,0],[-1.6,.5],[-1.1,.25],[-.5,.8],[.1,.35],[.7,.6],[1.2,.2],[2,.5],[2,-.6],[-2,-.6]],.05,0,1.3,-.06,{c:['#4a3f86','#8b5aa8']});b.slab([[-2,.1],[-1,.35],[.2,.05],[1.3,.3],[2,.1],[2,-.5],[-2,-.5]],.05,0,1.1,-.1,{c:['#1f6a6f','#4cb6b0']})
     for(let i=0;i<9;i++){const u=-1.75+i*.43,c=['#ff7583',POP,'#4cb6b0','#8b6fd6',ORANGE,'#86c95d'][i%6],h=.18+.07*(i%3);b.cyl(.14,h,u,.69+h/2,-.38,{c:STEEL,n:10});b.cyl(.145,.04,u,.69+h,-.38,{c,n:10});b.box(.05,.12,.02,u+.05,.62+h,-.53,{c})}for(const [u,a] of[[-.4,.3],[1.1,-.35]]){b.box(.05,1.0,.05,u,1.35,-.42,{c:WOOD,rz:a});b.box(.2,.16,.07,u-sin(a)*.55,1.35+cos(a)*.55,-.42,{c:STEEL2,rz:a});b.box(.2,.18,.06,u-sin(a)*.7,1.35+cos(a)*.7,-.42,{c:u<0?'#ff7583':POP,rz:a})}})
   // seed store
   bay(36,2.9,'seed',['#3a2a22','#6b4a34'],w=>{sill(w,[WOOD2,WOOD]);for(let r=0;r<5;r++)for(let k=0;k<6;k++){const u=-1.18+k*.47,h=.92+r*.37;b.box(.43,.33,.12,u,h,-.05,{c:[WOOD2,(r+k)%2?WOOD:'#d6a068']});const c=['#ff9ac0','#86c95d',POP,'#8b6fd6','#7ef3ff'][(r*2+k)%5];b.ball(.085,u,h+.01,-.13,{c,gem:1,s:[.6,1,.4]})}for(let k=0;k<4;k++){b.lathe([[.13,0],[.14,.3],[.09,.38]],-.95+k*.62,.69,-.4,{c:'#c9f0e4',n:9});b.ball(.09,-.95+k*.62,.84,-.4,{c:['#ffb845','#a6f58a','#ff9ac0','#7ef3ff'][k],glow:true,detail:0})}})
 },'under',level,0,y,0,0,false)
 for(const [z,w,t] of[[24,3.6,'Float parking · asleep'],[30,3.2,'Scenery paint'],[36,2.4,'Seed store']])board({key:'bay'+t[0]+t[1],level,x:34.24,y,z,ang:E_,p:{x:z===24?.5:0,y:3.02,w,h:.25,z:-.76},bg:'#26364e',px:200,draw:(g,W,H,L)=>L(g,t,W/2,H/2,H*.72,W*.96,'#fff4da','#26364e','#26364e')})
 // what is upstairs, on the wall by the benches
 names.forEach(([k,t],i)=>{const z=28.15+i*1.85;fit('east|up'+k,b=>{b.box(1.72,1.5,.06,0,1.85,0,{c:[LANDS[k].wall[0],LANDS[k].wall[1]],bevel:.02});b.box(1.78,.07,.1,0,2.62,-.01,{c:LANDS[k].metal[0]});b.box(1.78,.07,.1,0,1.08,-.01,{c:LANDS[k].metal[0]});b.cyl(.42,.05,0,2.08,-.05,{c:LANDS[k].wall[2],rx:PI/2,n:18});b.ring(.43,.035,0,2.08,-.07,{c:LANDS[k].metal[0],n:18});b.at(0,2.0,-.09,0,()=>crest(b,k,0,0,0,1.25))},'under',level,39.74,y,z,W_,false)
  board({key:'up'+k,level,x:39.74,y,z,ang:W_,p:{x:0,y:1.33,w:1.6,h:.36,z:-.04},bg:LANDS[k].wall[0],px:260,draw:(g,W,H,L)=>{L(g,t,W/2,H*.32,H*.46,W*.94,'#fff4da',LANDS[k].wall[0],LANDS[k].wall[0]);L(g,['ground floor','one up','two up'][i],W/2,H*.78,H*.3,W*.9,LANDS[k].glow,LANDS[k].wall[0],LANDS[k].wall[0])}})})
 // the sleeper opens one eye when nobody expects it
 const g=geometry('lid_pair'),m=new T.Mesh(g.solid,solid);m.name='sleeper';m.userData.plan=true;m.position.copy(V(34.24+.44,y+1.06,24));m.rotation.y=E_;ctx.group('walls'+level).add(m);every(t=>{const q=t%19,s=since(34,24),wake=s<0||s>13?0:Math.min(1,s*1.4,(13-s)*.8),o=Math.max(q<1.6?.72*sin(q/1.6*PI):0,wake*(s>5&&s<5.35?.2:.98));m.rotation.x=0;m.scale.set(1,1-o,1);m.position.y=y+1.06+.17*o})(3)
}

// ---- Where the tide runs out: last wave, wet sand, a net with its catch, and a boat the orchard's roots have claimed.
const vy=z=>3+Math.pow(Math.max(0,1-Math.abs(z-13.5)/4.4),.7)
export function tideEnd({level='B',y=0}){
 // everything up here hangs from the inside of the pointed vault, so each strip follows its slope
 const N=22,zs=Array.from({length:N+1},(_,j)=>9.5+j*8/N),wav=(x,a)=>z=>x+.7*sin(z*1.3+a)+.3*sin(z*3.1+a)
 {const e=wav(8.2,.4),p=[],q=[],ed=[],sp=[],at=(x,z,k)=>{const o=V(x,y+vy(z)-.1,z);p.push(o.x,o.y,o.z);q.push(x,z);ed.push(k);sp.push(.3)}
  for(let j=0;j<N;j++)for(let i=0;i<6;i++){const X=(z,k)=>2+(e(z)-2)*k/6,a=zs[j],c=zs[j+1],E=k=>k/6;for(const [z,k] of[[a,i],[a,i+1],[c,i+1],[a,i],[c,i+1],[c,i]])at(X(z,k),z,E(k)>.9?1:.1)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(q,2));G.setAttribute('edge',new T.Float32BufferAttribute(ed,1));G.setAttribute('speed',new T.Float32BufferAttribute(sp,1));G.computeVertexNormals();const m=new T.Mesh(G,liquid('tide'));m.name='water';m.userData.plan=true;ctx.group('water'+level).add(m)}
 fit('tide|end',b=>{
   const S=['#a87a55','#d6a874','#f0cd98'],quad=(x0,x1,z0,z1,h,c)=>{const P=[[x0(z0),vy(z0)-h,z0],[x1(z0),vy(z0)-h,z0],[x1(z1),vy(z1)-h,z1],[x0(z1),vy(z1)-h,z1]];b.tri(P[0],P[1],P[2],{c});b.tri(P[0],P[2],P[3],{c});b.tri(P[2],P[1],P[0],{c});b.tri(P[3],P[2],P[0],{c})}
   const L=[[wav(8.0,.4),wav(8.5,.4),.13,CREAM],[wav(8.4,.4),wav(10.6,1.4),.09,S[0]],[wav(10.4,1.4),wav(12.9,2.7),.075,S[1]],[wav(12.7,2.7),wav(15.2,4),.06,S[2]]]
   for(const [a,c,h,k] of L)for(let j=0;j<N;j++)quad(a,c,zs[j],zs[j+1],h,k)
   for(let i=0;i<34;i++){const x=9+5.4*rnd(i),z=10+7*rnd(i*3+1),H=vy(z)-.12,k=i%4;if(k===0)b.slab(Array.from({length:10},(_,j)=>{const r=j%2?.08:.24;return[r*cos(j*PI/5+i),r*sin(j*PI/5+i)]}),.05,x,H,z,{c:[ORANGE,'#ff7f9f',POP][i%3],rx:PI/2});else if(k===1)b.lathe([[.001,-.14],[.15,.02],[.13,.06]],x,H,z,{c:['#ffe0d0','#f2b8c8'][i%2],n:9});else if(k===2)b.ball(.12+.08*rnd(i+2),x,H,z,{c:['#7a6a72','#a59aa0'][i%2],detail:0,s:[1,.5,1]});else for(let j=0;j<4;j++)b.bar([[x+.05*j,H+.05,z],[x+.06*j+.03,H-.16,z+.03],[x+.08*j,H-.34-.05*j,z]],.02,{c:'#2f7a5c',n:4})}
   // ripple marks along the slope
   for(let i=0;i<9;i++){const x=9.6+i*.55;b.bar(Array.from({length:12},(_,j)=>{const z=10+j*.62;return[x+.16*sin(j*1.7+i),vy(z)-.1,z]}),.02,{c:S[0],n:3,seg:14})}
   // the net
   const nx=i=>16+i*.62,nz=j=>10.6+j*1.05,nh=(i,j)=>vy(nz(j))-.16-.3*sin(PI*i/8)*sin(PI*j/5);for(let j=0;j<6;j++)b.bar(Array.from({length:9},(_,i)=>[nx(i),nh(i,j),nz(j)]),.02,{c:'#e8d9b8',n:3,smooth:false});for(let i=0;i<9;i++)b.bar(Array.from({length:6},(_,j)=>[nx(i),nh(i,j),nz(j)]),.02,{c:'#e8d9b8',n:3,smooth:false});for(let i=0;i<9;i+=2)for(const j of[0,5])b.ball(.14,nx(i),nh(i,j)-.06,nz(j),{c:i%4?ORANGE:CREAM,detail:1})
   for(const [u,v,c] of[[18,11.6,'#7ef3ff'],[19.2,14.9,'#ff9ac0'],[17.4,15.2,POP],[18.6,12.6,'#a6f58a']]){const h=vy(v)-.5;b.ball(.16,u,h,v,{c,glow:true,detail:1,s:[1.3,.8,.8]});for(const f of[0,1]){const P=[[u-.16,h,v],[u-.38,h+.13,v],[u-.38,h-.13,v]];b.tri(...(f?P:P.reverse()),{c})}}
   // the island's red box holds a hose and a bell
   b.at(18,.26,15.2,0,()=>{b.box(1.26,.08,.7,0,1.28,.34,{c:[RED2,RED],bevel:.02});b.box(1.0,.9,.05,0,.68,-.02,{c:RED2,bevel:.02});for(let k=0;k<3;k++)b.ring(.34-k*.09,.045,-.12,.68,-.09,{c:k%2?'#e8d9b8':'#d9c49a',n:16,m:4});b.cyl(.08,.1,-.12,.68,-.09,{c:'#e0a040',rx:PI/2,n:9});b.box(.09,.34,.06,.38,.66,-.08,{c:STEEL});b.ball(.13,0,1.42,.34,{c:'#ff8a5a',glow:true,detail:1})})
   // the boat, seen from underneath
   b.at(26.2,3.3,11.7,.12,()=>{b.ball(1,0,0,0,{c:['#c4433f','#fff0dc'],detail:2,s:[2.4,.56,.82]});b.box(3.6,.16,.09,0,-.52,0,{c:[WOOD2,WOOD]});for(const q of[-.34,-.12,.12])b.ring(1,.018,0,q,0,{c:'#7a2a28',rx:PI/2,n:26,m:3,s:[2.4*Math.sqrt(1-(q/.56)**2),.82*Math.sqrt(1-(q/.56)**2),1]});b.slab([[0,0],[.42,.04],[.36,-.5],[.06,-.42]],.06,-2.42,.1,0,{c:WOOD});for(const s of[-1,1]){b.bar([[-.4,.1,s*.7],[.7,-.28,s*1.15]],.03,{c:WOOD,n:5});b.box(.5,.05,.2,.95,-.36,s*1.24,{c:POP,ry:s*-.38,rz:-.32})}b.ball(.1,1.7,-.3,.2,{c:'#a59aa0',detail:0});b.ball(.13,1.45,-.38,.12,{c:'#8d8088',detail:0})})
   b.bar([[27.4,3.7,12.6],[27.5,3.2,12.7],[27.45,2.98,12.7]],.02,{c:'#e8d9b8',n:4});b.at(27.45,2.75,12.7,.3,()=>{b.box(.06,.5,.06,0,.0,0,{c:STEEL2});b.bar([[-.22,-.08,0],[-.12,-.25,0],[0,-.29,0],[.12,-.25,0],[.22,-.08,0]],.035,{c:STEEL2,n:5});b.box(.3,.05,.05,0,.17,0,{c:STEEL2})})
 },'under',level,0,y,0,0,false)
}

// ---- Lagoon plant: portholes. Behind the walls is the lagoon itself, and it is not empty.
const HOLES=[...[-36.2,-33.2,-30.2,-18.6,-15.6,-12.6,-9.8].map(x=>[x,27.72,0,.56,1.32]),...[19.9,22.4,24.9].map(z=>[-37.82,z,E_,.86,1.75]),...[19.9,22.4,24.9].map(z=>[-8.18,z,W_,.86,1.75])]
// Bobblers: a round body with a rolled cap, three eyes in a row, two mitten paddles and one curl of a tail.
define('swimmer',b=>{
 b.lathe([[0,-.3],[.17,-.25],[.27,-.08],[.28,.07],[.2,.2],[.09,.27]],0,0,0,{c:['#a8a8a8','#ffffff'],n:10,s:[1,1,.42]})
 b.ring(.19,.055,0,.17,0,{c:'#cfcfcf',rx:PI/2,n:10,m:4});b.bar([[0,.24,0],[-.06,.38,0],[.05,.46,0],[.13,.4,0]],.035,{c:'#e6e6e6',n:5});b.ball(.055,.14,.38,0,{c:'#fff3b0',gem:1})
 for(let i=0;i<3;i++){const u=-.02+i*.12;b.ball(.058,u,.03+.02*(i%2),-.115+.01*i,{c:'#fffaf0',detail:0});b.ball(.03,u+.015,.03+.02*(i%2),-.16+.01*i,{c:INK,detail:0})}
 b.slab([[-.05,-.07],[.09,-.11],[.2,-.07],[.09,-.13]],.02,.04,0,-.13,{c:INK})
 for(const u of[-.27,.26])b.slab([[0,.07],[u*.75,.02],[u*.95,-.1],[u*.6,-.17],[0,-.06]],.05,u,-.02,-.03,{c:'#d6d6d6',bevel:.015})
 for(let i=0;i<3;i++)b.box(.4-.07*i,.022,.03,0,-.15-.045*i,-.085+.022*i,{c:'#9a9a9a'})
},{ground:false})
export function portholes({level='B',y=0}){
 const p=[],q=[],e=[],s=[]
 fit('pg|ports',b=>HOLES.forEach(([x,z,a,r,h],i)=>b.at(x,h,z,a,()=>{
   b.cyl(r+.2,.1,0,0,-.02,{c:[INK,'#4a6478'],rx:PI/2,n:20});b.ring(r+.06,.085,0,0,-.09,{c:'#ffb845',n:20,m:4});b.ring(r-.05,.02,0,0,-.12,{c:'#a6fff2',glow:true,n:20,m:3});for(let k=0;k<8;k++){const t=k*PI/4;b.ball(.045,(r+.14)*cos(t),(r+.14)*sin(t),-.08,{c:STEEL,gem:true})}
   if(r>.7){b.cyl(.05,1.5,r+.42,-.1,-.12,{c:'#1fd6c4',glow:true,n:8});for(const w of[-.86,.66])b.box(.22,.1,.2,r+.42,w,-.1,{c:'#ffb845'});for(let k=0;k<6;k++)b.box(.1,.02,.02,r+.56,-.7+k*.24,-.12,{c:CREAM})}
 })),'under',level,0,y,0,0,false)
 for(const [x,z,a,r,h] of HOLES){const n=20,c=cos(a),d=sin(a),at=(u,w)=>{ // same turn as the kit: front is local -z
    const lx=u*r,ly=w*r,lz=-.075,o=V(x,y+h,z);p.push(o.x+lx*c-lz*d*1,o.y+ly,o.z-lx*d-lz*c);q.push(lx+x,ly+z);e.push(Math.hypot(u,w)>.9?.5:.2);s.push(.12)}
  for(let k=0;k<n;k++){at(0,0);at(cos(k*tau/n),sin(k*tau/n));at(cos((k+1)*tau/n),sin((k+1)*tau/n))}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(q,2));G.setAttribute('edge',new T.Float32BufferAttribute(e,1));G.setAttribute('speed',new T.Float32BufferAttribute(s,1));G.computeVertexNormals()
 const m=new T.Mesh(G,liquid('lagoon'));m.name='water';m.userData.plan=true;ctx.group('water'+level).add(m)
 const im=new T.InstancedMesh(geometry('swimmer').solid,solid,HOLES.length),o=new T.Object3D(),col=new T.Color();im.name='swimmers';im.userData.plan=true;im.frustumCulled=false;ctx.group('walls'+level).add(im);HOLES.forEach((_,i)=>im.setColorAt(i,col.set(['#ff9a52','#ffd54a','#ff7f9f','#b48cff','#fff0c8'][i%5])))
 every(t=>{HOLES.forEach(([x,z,a,r,h],i)=>{const T0=9+i%4*2.3,k=((t+i*3.7)%T0)/T0*2,dir=k<1?1:-1,u=(k<1?k:2-k)*2-1,g=Math.sqrt(Math.max(0,1-u*u)),sz=r*.78*Math.min(1,g*1.25),lx=u*r*.8,ly=r*.24*sin(t*.5+i);const f=V(x,y+h,z);o.position.set(f.x+lx*cos(a)+.16*sin(a),f.y+ly,f.z-lx*sin(a)+.16*cos(a));o.rotation.set(0,a,.12*sin(t*1.3+i));o.scale.set(dir*sz+1e-4,sz+1e-4,Math.max(.2,sz));o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true})(0)
}

// ---- Backs of the dock lifts on the lower floor, and the end of the Seed Spur.
export function liftBacks({level='B',y=0}){
 const face=(x,z,a,w,k)=>fit('lb|'+k,b=>{b.box(w,3.3,.08,0,1.68,0,{c:[['#26364e','#3f6a86'],['#3a2a22','#8a5b3a'],['#1f4a4f','#2f8a86'],['#4a2347','#a8446a']][k]});for(const s of[-1,1])b.box(.2,3.4,.24,s*(w/2-.1),1.7,-.06,{c:[INK,NAVY],bevel:.03});b.box(w,.2,.3,0,3.36,-.08,{c:'#ffc93f',bevel:.04});b.box(w-.5,.04,.06,0,3.18,-.12,{c:WARM,glow:true})
   if(k===0){for(let r=0;r<3;r++){b.box(w-.5,.07,.44,0,.42+r*.62,-.2,{c:STEEL2});for(let i=0;i<4;i++){const u=-w/2+.68+i*.68;b.box(.5,.42,.36,u,.68+r*.62,-.22,{c:[INK,['#ffb52e','#4cb6b0'][(i+r)%2]],bevel:.03});b.box(.3,.06,.02,u,.76+r*.62,-.41,{c:(i*3+r)%4?'#7dff9a':'#ff9a52',glow:true});for(const s of[-1,1])b.cyl(.03,.06,u+s*.12,.92+r*.62,-.22,{c:STEEL,n:6})}}b.bar([[-1.2,2.3,-.12],[-.5,2.7,-.14],[.4,2.45,-.12],[1.2,2.75,-.12]],.035,{c:RED,n:5});b.slab([[.1,.4],[-.18,-.05],[0,-.05],[-.1,-.4],[.2,.08],[.02,.08]],.05,0,2.72,-.1,{c:POP})}
   else if(k===1){for(let i=0;i<6;i++){const u=-w/2+.6+i*.45,c=[ORANGE,POP,'#4cb6b0'][i%3];b.box(.36,.9,.02,u,2.25,-.05,{c:'#c79a66'});if(i%3===0){b.box(.07,.6,.05,u,2.15,-.1,{c:WOOD});b.box(.28,.14,.1,u,2.5,-.1,{c:STEEL})}else if(i%3===1){b.box(.06,.75,.04,u,2.22,-.1,{c:STEEL});b.ring(.1,.03,u,2.58,-.1,{c:STEEL,n:9,m:4})}else{b.cyl(.13,.1,u,2.4,-.12,{c,rx:PI/2,n:12});b.box(.09,.5,.05,u,2.1,-.1,{c})}}
     b.box(w-.5,.08,.62,0,.95,-.3,{c:[WOOD2,WOOD]});for(const s of[-1,1])b.box(.1,.9,.5,s*(w/2-.4),.46,-.28,{c:NAVY});for(let i=0;i<5;i++)b.box(.42,.3,.4,-1.0+i*.5,1.14,-.28,{c:[INK,[ORANGE,'#4cb6b0',POP,'#8b6fd6','#86c95d'][i]],bevel:.03})}
   else{for(let i=0;i<5;i++)b.slab([[-w/2+.3,0],[w/2-.3,0],[w/2-.3,.16],[-w/2+.3,.16]],.03,0,.5+i*.5,-.05,{c:mix(k===2?'#1f6a6f':'#6e2544',CREAM,i*.12)});b.slab([[-.42,-.5],[.42,-.5],[.42,.1],[.75,.1],[0,.95],[-.75,.1],[-.42,.1]],.07,0,1.6,-.08,{c:POP});b.slab([[-.3,-.4],[.3,-.4],[.3,.2],[.48,.2],[0,.72],[-.48,.2],[-.3,.2]],.08,0,1.6,-.1,{c:ORANGE})}
 },'under',level,x,y,z,a,false)
 face(-50.1,59.92,PI,3.3,0);face(-46.3,59.92,PI,3.3,1);face(-44.5,58,E_,3.4,2);face(-51.9,58,W_,3.4,3);face(-38.28,14.5,W_,2.8,3);face(35.28,13.5,E_,2.8,2)
}
export function spurEnd({level='B',y=0}){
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
export function partsRack({level='B',y=0}){
 fit('mt|parts',b=>{for(let s=0;s<3;s++)for(let i=0;i<5;i++){const z=36.5+i*.92,h=.45+s*.7,k=(i*2+s*3)%5,c=[ORANGE,POP,'#4cb6b0','#8b6fd6','#86c95d'][(i+s)%5];b.at(-59.1,h,z,E_,()=>{
   if(k===0){b.chamfer(.74,.4,.5,0,.2,0,{c:[mix(c,INK,.4),c],r:.04});b.box(.8,.06,.56,0,.4,0,{c:mix(c,CREAM,.3),bevel:.02});for(const q of[-1,1]){b.box(.3,.16,.02,0,.22,q*.26,{c:CREAM});b.box(.18,.03,.03,0,.24,q*.265,{c:INK})}}
   else if(k===1){b.cyl(.23,.5,0,.24,0,{c:'#c79a66',rx:PI/2,n:12});for(const q of[-1,1])b.cyl(.27,.05,0,.27,q*.24,{c,rx:PI/2,n:14});for(let m=0;m<4;m++)b.ring(.235,.03,0,.25,-.15+m*.1,{c:RED,n:12,m:4})}
   else if(k===2){b.box(.7,.42,.5,0,.21,0,{c:['#a87c4e','#d6a970'],bevel:.02});b.box(.1,.43,.51,0,.21,0,{c:CREAM});for(const q of[-1,1])b.box(.2,.14,.02,.22,.26,q*.255,{c})}
   else if(k===3){for(const u of[-.2,.2]){b.ring(.17,.06,u,.24,-.08,{c:INK,n:14});b.cyl(.09,.08,u,.24,-.08,{c,rx:PI/2,n:8});b.ring(.17,.06,u,.24,.12,{c:INK,n:14});b.cyl(.09,.08,u,.24,.12,{c:STEEL,rx:PI/2,n:8})}}
   else for(let m=0;m<3;m++){b.lathe([[.1,0],[.11,.24],[.12,.25]],-.25+m*.25,0,.08*(m%2),{c:STEEL,n:9});b.lathe([[.09,.25],[.001,.34]],-.25+m*.25,0,.08*(m%2),{c,n:9});b.bar([[-.25+m*.25,.3,.08*(m%2)],[-.2+m*.25,.46,.08*(m%2)]],.02,{c:STEEL2,n:5})}
 })}},'under',level,0,y,0,0,false)
}
// ---- North face of the changing block, on the crew's main walk: hooks, notices, a photo wall and a mural by the night shift.
export function shiftWall({level='0',y=0}){
 fit('shift|wall',b=>b.at(-66.75,0,41.99,PI,()=>{b.box(6.3,3.6,.06,0,1.8,.02,{c:['#26364e','#3a4f86']});b.box(6.3,.95,.1,0,.48,0,{c:[NAVY,BLUE]});b.box(6.3,.08,.14,0,.98,-.02,{c:ORANGE});b.box(6.3,.12,.18,0,3.58,-.03,{c:ORANGE});for(const u of[-3.1,3.1])b.box(.16,3.6,.2,u,1.8,-.03,{c:INK,bevel:.03})
   // mural: the wheel at dawn with everyone on it, painted with whatever was left in the tins
   b.slab([[-1.5,0],[1.5,0],[1.5,.35],[.9,.75],[.3,.4],[-.4,.9],[-1.0,.45],[-1.5,.7]],.03,-1.45,1.08,-.03,{c:['#4a3f86','#a8446a']});b.cyl(.5,.03,-1.45,2.5,-.02,{c:'#ffb845',rx:PI/2,n:20});b.ring(.78,.05,-1.45,2.3,-.08,{c:CREAM,n:24,m:4});for(let k=0;k<8;k++){const a=k*PI/4+.2,c=['#ff7583','#4cb6b0',POP,'#8b6fd6'][k%4];b.bar([[-1.45,2.3,-.08],[-1.45+.78*cos(a),2.3+.78*sin(a),-.08]],.02,{c:CREAM,n:4});b.at(-1.45+.8*cos(a),2.3+.8*sin(a),-.1,0,()=>{b.ball(.115,0,0,0,{c,detail:1,s:[1,1,.4]});for(const q of[-1,1])b.ball(.025,q*.04,.03,-.05,{c:INK,detail:0})})}
   for(const q of[-1,1])b.slab([[-.05,0],[.05,0],[.02,1.2],[-.02,1.2]],.03,-1.45+q*.3,1.12,-.07,{c:CREAM,rz:q*-.24*-1})
   // photo wall
   for(let i=0;i<8;i++){const u=.55+(i%4)*.42,h=2.75-.52*(i/4|0),c=['#7ee0d4','#ffb0c4','#ffe08a','#c8b0ff'][i%4];b.at(u,h,-.05,0,()=>{b.box(.35,.43,.03,0,0,0,{c:CREAM,rz:.05*((i*7)%3-1)});b.box(.29,.29,.034,0,.04,-.002,{c});b.ball(.09,0,.0,-.02,{c:['#8b6fd6','#4cb6b0',ORANGE,'#86c95d','#ff7583'][i%5],detail:0,s:[1,1.15,.3]});for(const q of[-1,1]){b.ball(.022,q*.035,.02,-.05,{c:INK,detail:0});if(i%3)b.bar([[q*.05,.08,-.02],[q*.1,.16,-.02]],.012,{c:INK,n:4})}})}b.bar([[.3,3.05,-.06],[1.2,2.98,-.06],[2.1,3.05,-.06]],.01,{c:INK,n:3})
   // hooks: a coat, a cap, a satchel, an umbrella, one empty
   b.box(2.5,.12,.06,1.35,1.78,-.04,{c:[WOOD2,WOOD]});for(let i=0;i<5;i++)b.bar([[.35+i*.5,1.78,-.07],[.35+i*.5,1.74,-.17],[.35+i*.5,1.82,-.2]],.018,{c:POP,n:5});b.slab([[-.17,0],[.17,0],[.24,-.72],[-.24,-.72]],.13,.35,1.72,-.16,{c:['#1f6a6f','#4cb6b0']});b.box(.42,.05,.15,.35,1.1,-.16,{c:POP});b.lathe([[.2,0],[.14,.03],[.12,.13],[.001,.16]],.85,1.62,-.17,{c:RED,n:10,rx:.5});b.box(.36,.28,.14,1.35,1.3,-.15,{c:['#8a4a2a',ORANGE],bevel:.03});b.bar([[1.2,1.42,-.15],[1.35,1.76,-.18],[1.5,1.42,-.15]],.016,{c:'#8a4a2a',n:4});b.lathe([[.001,-.6],[.07,-.1],[.05,0]],1.85,1.7,-.16,{c:'#8b6fd6',n:8})
 }),'crew',level,0,y,0,0,false)
 board({key:'shiftphotos',level,x:-66.75,y,z:41.99,ang:PI,p:{x:1.2,y:3.25,w:2.4,h:.3,z:-.05},bg:'#26364e',px:200,draw:(g,W,H,L)=>L(g,'Faces of the month · all of them',W/2,H/2,H*.72,W*.96,'#ffd54a','#26364e','#26364e')})
}

// ---- What eight shifts a day do to a floor: pale patches where people stand, dark arcs where wheels turn.
export function wear({level='0',y=0,at=[]}){
 fit('wear|'+level,b=>{for(const [k,x,z,h,a=0,r=1.2] of at){
   if(k==='stand')for(let i=0;i<3;i++)b.slab(Array.from({length:11},(_,j)=>{const t=j*tau/11,q=(1-.24*i)*(.85+.25*rnd(j+i*7+x));return[.95*r*.6*q*cos(t),.5*r*.6*q*sin(t)]}),.004,x,h+.003*i,z,{c:['#6f7a8e','#8a94a4','#a5adb8'][i],rx:-PI/2,ry:0})
   else if(k==='path')for(let i=0;i<14;i++)b.slab(Array.from({length:9},(_,j)=>{const t=j*tau/9,q=.8+.4*rnd(j+i*9);return[.42*q*cos(t),1.35*q*sin(t)]}),.004,x+.18*sin(i*1.9),h+.001*(i%3),z+i*2.1,{c:i%2?'#565c80':'#50557a',rx:-PI/2})
   else for(const s of[-.32,.32])for(const q of[0,.09])b.bar(Array.from({length:7},(_,j)=>{const t=a+j*PI/12,R=r+s+q;return[x+R*cos(t),h,z+R*sin(t)]}),.02,{c:'#1a1824',n:3,s:[1,.2,1]})}
 },'crew',level,0,y,0,0,false)
}

// ---- The back of the crossroads map: a big painted postcard of the street above, so the corner has two good sides.
export function boardBack({level='B',y=0}){
 fit('cross|back',b=>b.at(-31.5,0,34.93,PI*.75,()=>{b.box(2.6,1.55,.06,0,2.0,-.02,{c:['#26364e','#5a7fc0'],bevel:.02});for(const h of[1.2,2.8])b.box(2.7,.09,.14,0,h,-.03,{c:POP});for(const u of[-1.32,1.32])b.box(.09,1.6,.14,u,2,-.03,{c:POP})
   b.slab([[-1.25,-.35],[1.25,-.35],[1.25,.0],[.8,.3],[.35,.05],[-.2,.45],[-.7,.1],[-1.25,.25]],.03,0,1.6,-.06,{c:['#4a3f86','#8b6fd6']});b.ring(.42,.035,-.55,2.12,-.09,{c:CREAM,n:22,m:4});for(let k=0;k<8;k++){const a=k*PI/4;b.bar([[-.55,2.12,-.09],[-.55+.42*cos(a),2.12+.42*sin(a),-.09]],.014,{c:CREAM,n:4});b.ball(.065,-.55+.45*cos(a),2.12+.45*sin(a),-.1,{c:['#ff7583',POP,'#4cb6b0',ORANGE][k%4],gem:1})}
   b.cyl(.2,.03,.75,2.45,-.06,{c:'#ffb845',rx:PI/2,n:16});for(const [u,h,c] of[[.35,.5,'#c4433f'],[.72,.68,'#2f8a86'],[1.05,.42,ORANGE]]){b.box(.28,h,.04,u,1.26+h/2,-.09,{c:[mix(c,INK,.3),c]});b.slab([[-.2,0],[.2,0],[0,.24]],.05,u,1.26+h,-.09,{c:POP});for(let k=0;k<2;k++)b.box(.07,.09,.03,u-.06+k*.12,1.2+h*.75,-.12,{c:WARM,glow:true})}
 }),'under',level,0,y,0,0,false)
}
// The crew's game cabinets show their backs and ends to the Wardrobe walk: painted sides, vents, and stickers nobody will own up to.
export function cabinetSides({level='1',y=0}){
 fit('cab|sides',b=>{for(let i=0;i<6;i++){const z=38.8+i,c=['#ffd54a','#ff7583','#7ef3ff','#b4f53a','#ff9a52','#c98bff'][i];b.at(-54.88,0,z,E_,()=>{b.box(.74,1.6,.03,0,.95,0,{c:[INK,'#3a2350'],bevel:.01});for(let k=0;k<4;k++)b.box(.44,.03,.03,0,.3+k*.08,-.03,{c:STEEL2});b.slab(Array.from({length:10},(_,k)=>{const r=k%2?.13:.27;return[r*cos(k*PI/5+i),r*sin(k*PI/5+i)]}),.03,0,1.3,-.03,{c});b.ball(.09,0,1.3,-.05,{c:CREAM,detail:0,s:[1,1,.5]});b.ball(.04,.02,1.3,-.1,{c:INK,detail:0})})}
   b.at(-55.3,0,38.35,0,()=>{b.box(.76,1.7,.03,0,.95,0,{c:[INK,'#4a2f7a'],bevel:.01});for(let k=0;k<3;k++)b.slab([[-.3,0],[.0,.18],[.3,0],[.3,.12],[0,.3],[-.3,.12]],.03,0,.45+k*.34,-.03,{c:[ORANGE,POP,'#7ef3ff'][k]});b.box(.26,.2,.02,.12,1.6,-.03,{c:CREAM,rz:.1})})},'crew',level,0,y,0,0,false)
}
// Two proper pumps in the open middle of the pump room, where a visitor on the walk can see them working.
export function pumpPair({level='0',y=0}){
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
// ---- Small signs of life round the dock and the bays: a tap with a drain, umbrellas for runners, a patient, a count on a board.
export function corners({level='0',y=0}){
 fit('corners',b=>{
   b.at(-83,-.07,58.6,0,()=>{b.cyl(.55,.05,0,.03,-.35,{c:INK,n:12});for(let k=0;k<5;k++)b.box(.8,.03,.05,0,.065,-.6+k*.12,{c:STEEL2});b.box(.2,1.15,.2,0,.58,.1,{c:['#1f6a6f','#4cb6b0'],bevel:.03});b.bar([[0,1.0,0],[0,1.05,-.2],[0,.92,-.28]],.035,{c:STEEL,n:7});b.ring(.08,.02,0,1.2,.05,{c:RED,rx:PI/2,n:9});b.lathe([[.15,0],[.19,.3]],0,.06,-.35,{c:[ORANGE,POP],n:10});b.cyl(.175,.02,0,.33,-.35,{c:'#7ef3ff',n:10});for(let k=0;k<3;k++)b.ring(.2-.03*k,.03,.3,.85-.02*k,.1,{c:'#86c95d',n:12,m:4})})
   b.at(-70.45,-.07,4.5,W_,()=>{b.lathe([[.26,0],[.3,.08],[.24,.5],[.28,.56]],0,0,0,{c:[INK,NAVY],n:10});b.ring(.27,.03,0,.56,0,{c:ORANGE,rx:PI/2,n:14});['#ff7583',POP,'#4cb6b0','#8b6fd6',ORANGE].forEach((c,i)=>{const a=i*tau/5,u=.13*cos(a),v=.13*sin(a);b.lathe([[.02,0],[.075,.55],[.02,.62]],u,.35,v,{c:[mix(c,INK,.3),c],n:7});b.bar([[u,.95,v],[u*1.3,1.2,v*1.3],[u*1.9,1.24,v*1.9],[u*2.1,1.14,v*2.1]],.018,{c:WOOD,n:5})})})
   // a soft toy on a damaged case, waiting for its stitches
   b.at(-65.5,.78,67.2,.4,()=>{b.ball(.2,0,.2,0,{c:['#5a2f8a','#a878dc'],detail:1,s:[1,1.05,.9]});b.ball(.17,0,.48,0,{c:['#7a4ab0','#c49af0'],detail:1});eye(b,-.07,.52,-.12,.055,INK);b.box(.11,.025,.03,.07,.52,-.15,{c:INK,rz:.7});b.box(.11,.025,.03,.07,.52,-.15,{c:INK,rz:-.7});b.ring(.165,.03,0,.56,0,{c:CREAM,rx:1.3,n:12,m:4});for(const q of[-1,1]){b.bar([[q*.15,.25,0],[q*.3,.14,-.08]],.05,{c:'#a878dc',n:6});b.ball(.075,q*.12,.04,-.14,{c:'#7a4ab0',gem:1});b.bar([[q*.08,.62,0],[q*.14,.76,0]],.02,{c:POP,n:5});b.ball(.04,q*.14,.78,0,{c:ORANGE,gem:1})}})
   b.at(-69.6,0,71.0,E_,()=>{for(const q of[-1,1])b.box(.9,1.25,.04,0,.62,q*.16,{c:[WOOD2,WOOD],rx:q>0?.2:0});b.box(.76,.95,.02,0,.68,-.19,{c:'#1c2a26'})})
 },'crew',level,0,y,0,0,false)
 board({key:'dropcount',level,x:-69.6,y,z:71.0,ang:E_,p:{x:0,y:.76,w:.74,h:.6,z:-.215},bg:'#1c2a26',px:300,draw:(g,W,H,L)=>{L(g,'Boxes dropped today',W/2,H*.3,H*.3,W*.92,'#fff4da','#1c2a26','#1c2a26');L(g,'2, both soft',W/2,H*.7,H*.34,W*.9,'#ffd54a','#1c2a26','#1c2a26')}})
}

// ---- The signpost at the crossroads: six arms, a readable face on both sides of each, the point always at the free end.
const ARMS=[['Tide Way','3','#ffb845','#3a2205',0,-1],['Spine Street','2','#3b82e8','#ffffff',-1,-.08],['Crew Row','1','#2fc4a4','#06281f',-.92,-.4],['Dock lifts','5','#4cb84c','#062806',-.9,.45],['Works Walk','4','#e05fc8','#2a0622',-.7,.72],['Seed Spur','6','#9a67e6','#ffffff',-.45,.9]]
export function signpost({level='B',y=0}){
 const X=-35.4,Z=34.4 // clear of the two boards on the compass
 fit('cross|post',b=>{b.lathe([[.42,0],[.36,.1],[.16,.2],[.1,.3]],0,0,0,{c:['#7a2430','#ff5a4d'],n:10});b.cyl(.075,3.4,0,1.75,0,{c:[INK,NAVY],n:8});for(const h of[.6,1.0,1.4])b.cyl(.09,.14,0,h,0,{c:CREAM,n:8});b.lathe([[.1,0],[.22,.08],[.24,.2],[.1,.42]],0,3.45,0,{c:WARM,glow:true,n:10});b.lathe([[.27,0],[.06,.2],[.001,.32]],0,3.66,0,{c:POP,n:10})},'under',level,X,y,Z,0,false)
 ARMS.forEach(([t,n,c,ink,dx,dz],i)=>{const a=Math.atan2(dz,dx),h=2.14+i*.24
   fit('cross|arm'+n,b=>{b.slab([[.05,-.13],[1.62,-.13],[1.84,0],[1.62,.13],[.05,.13]].map(([u,v])=>[u,v*.88]),.07,0,0,0,{c});b.box(.2,.3,.16,.02,0,0,{c:NAVY,bevel:.03});for(const s of[-1,1])b.ball(.025,.18,0,s*.045,{c:POP,gem:1})},'under',level,X,y+h,Z,a,false)
   for(const f of[0,1])board({key:'arm'+n+f,level,x:X,y:y+h,z:Z,ang:a+(f?PI:0),p:{x:f?-.92:.92,y:0,w:1.36,h:.22,z:-.045},bg:c,px:300,draw:(g,W,H,L)=>{ // f 0: the point is on the reader's right. f 1: on the left
     const q=f?-1:1,m=f?H*.62:W-H*.62;g.fillStyle=ink;g.beginPath();g.moveTo(m+q*H*.42,H/2);g.lineTo(m-q*H*.02,H*.12);g.lineTo(m-q*H*.02,H*.36);g.lineTo(m-q*H*.42,H*.36);g.lineTo(m-q*H*.42,H*.64);g.lineTo(m-q*H*.02,H*.64);g.lineTo(m-q*H*.02,H*.88);g.closePath();g.fill()
     L(g,t,f?W-H*.2-(W-H*1.4)/2:H*.2+(W-H*1.4)/2,H/2,H*.6,W-H*1.5,ink,c,c)}})})
}
define('basket_under',b=>{const c='#ffb845';b.cyl(.016,.75,0,.72,0,{c:INK,n:4});b.lathe([[.16,-.2],[.3,-.05],[.33,.1],[.3,.12]],0,0,0,{c:[WOOD2,WOOD],n:10});for(let i=0;i<5;i++){const a=i*tau/5;b.bar([[.17*cos(a),-.19,.17*sin(a)],[.33*cos(a),.09,.33*sin(a)]],.016,{c:WOOD2,n:3,seg:1,smooth:false})}b.ring(.33,.035,0,.11,0,{c,rx:PI/2,n:10,m:3});b.cyl(.29,.05,0,.1,0,{c:WARM,glow:true,n:10});b.cyl(.15,.03,0,-.21,0,{c:WARM,glow:true,n:8});for(let i=0;i<7;i++){const a=i*2.4,r=i?.17:0;b.ball(.1,r*cos(a),.17+.03*(i%2),r*sin(a),{c:i%3?'#fff0c8':c,glow:true,detail:0})}for(let i=0;i<3;i++){const a=i*tau/3;b.bar([[.32*cos(a),.12,.32*sin(a)],[0,.42,0]],.01,{c:INK,n:3,seg:1,smooth:false})}},{ground:false})
// ---- Light for the three dim streets: woven baskets of lit seeds over the kerbs and a warm strip under each ledge.
export function streetLight({level='B',y=0}){
 // [x,z,length,along z?,which way is the room]
 const strip=(x,z,L,ns)=>{const n=Math.max(1,Math.round(L/2.4)),l=L/n;for(let i=0;i<n;i++){const q=(i+.5)*l-L/2;fit('sl|strip'+l.toFixed(2),b=>{b.chamfer(l-.14,.1,.2,0,.06,0,{c:[INK,NAVY],r:.03});b.box(l-.24,.05,.14,0,0,0,{c:'#ffe4a6',glow:true});for(const s of[-1,1])b.box(.09,.13,.24,s*(l/2-.1),.05,0,{c:'#ffc93f'})},'under',level,x+(ns?0:q),y+2.98,z+(ns?q:0),ns?PI/2:0,false)}}
 strip(39.55,30,22.6,true);for(const [a,b,z] of[[1,12.4,47.45],[23.6,33.4,47.45],[1,7.4,56.55],[14.6,23.4,56.55],[30.6,39.4,56.55]])strip((a+b)/2,z,b-a,false)
 for(const x of[8.45,13.55])strip(x,65.6,14.4,true);strip(8.45,78.6,6.6,true);strip(13.55,77.8,8,true)
}
