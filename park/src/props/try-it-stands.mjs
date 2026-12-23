// Something to try in every room (guide 19.3). Each stand is one creature that is the toy: a grip at .93 m, a second grip
// at .68 m that works the same toy, a plate with the verb in the land's letters, and a rail that grows out of it on both
// sides for whoever is waiting. The body is a plan prop (try_<key>, solid); what moves and the answer to E are made
// here. The bathrooms use their own basins.
import * as T from 'three'
import {builder,define,solid,lit,glass,mix,PI,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {ctx} from '../core/scene-context.mjs'
import {every} from '../core/clock.mjs'
import {cue} from '../sound/index.mjs'
import {board} from '../style/signage.mjs'
import {voice} from '../style/land-letters.mjs'
import {addTouchable} from '../core/touchables.mjs'

const INK='#2b2740',CREAM='#fff1cc',WHITE='#fff8ee',WOOD='#9a6a45'
const ball=(b,r,x,y,z,c,o={})=>b.ball(r,x,y,z,{c,detail:r>.13?1:0,...o})
const disc=(b,r,h,x,y,z,c,o={})=>b.cyl(r,h,x,y,z,{c,n:12,...o})
const rod=(b,pts,r,c,n=5)=>b.bar(pts,r,{c,n})
const lathe=(b,prof,c,x=0,y=0,z=0,o={})=>b.lathe(prof,x,y,z,{c,n:11,...o})
// alien eyes on a front face; lids makes them sleepy, frown makes them cross
function eyes(b,list,r,{lids,frown}={}){for(const [x,y,z] of list){
 b.ball(r,x,y,z,{c:WHITE,detail:r>.05?1:0});if(lids){b.ball(r*1.08,x,y+r*.22,z-r*.1,{c:lids,detail:1,s:[1,.7,1]});b.box(r*1.5,r*.14,r*.2,x,y-r*.3,z-r*.98,{c:INK})}
 else{b.ball(r*.48,x,y-r*.05,z-r*.72,{c:INK,detail:0});ball(b,r*.14,x+r*.18,y+r*.16,z-r*1.16,WHITE,{glow:true})}
 if(frown)b.box(r*2.1,r*.34,r*.4,x,y+r*.92,z-r*.7,{c:INK,rz:x<0?-.42:.42})}}
// a star with n points, flat, facing front
const star=(b,n,r,x,y,z,c,o={})=>{for(let i=0;i<n;i++){const a=PI/2+i*PI*2/n,w=PI/n;b.slab([[0,0],[r*.45*cos(a-w),r*.45*sin(a-w)],[r*cos(a),r*sin(a)],[r*.45*cos(a+w),r*.45*sin(a+w)]],.03,x,y,z,{c,...o})}}
// the rail: one bar that comes up from the floor on one side, passes behind the body and goes down on the other
function rail(b,L){
 rod(b,[[-.57,0,.02],[-.58,.55,.02],[-.56,.9,.05],[-.47,1,.13],[-.25,1.01,.22],[0,1.01,.23],[.25,1.01,.22],[.47,1,.13],[.56,.9,.05],[.58,.55,.02],[.57,0,.02]],.032,L.metal[0],5)
 rod(b,[[0,.9,.02],[0,1.01,.23]],.04,L.metal[0])
 for(const x of[-.57,.57]){disc(b,.07,.035,x,.018,.02,L.metal[1]);ball(b,.05,x,.99+.0,.05,L.seat[0],{s:[.9,.9,1.4]})}
}
const foot=(b,L,r=.26,c=L.wall[1])=>lathe(b,[[.001,0],[r,0],[r*.94,.05],[r*.6,.1]],c)

// Grips: the same two in shape everywhere in one stand, one at .93 for grown hands and one at .68 for small ones.
// kind: lever (swings down), rope (pulls down), crank (turns), paw (waves)
const GRIP={
 lever:{build:(b,L)=>{rod(b,[[0,0,0],[0,.02,-.14]],.022,L.metal[0]);ball(b,.052,0,.03,-.17,L.pop,{detail:1})},move:(w,e,s)=>({rx:-.9*Math.abs(sin(s*5))*w})},
 rope:{build:(b,L)=>{rod(b,[[0,.03,0],[0,.01,-.11],[0,-.09,-.12]],.014,CREAM,5);b.ring(.05,.016,0,-.13,-.12,{c:L.pop,n:12,m:4})},move:(w,e,s)=>({y:-.07*Math.abs(sin(s*5))*w})},
 crank:{build:(b,L)=>{b.ring(.085,.016,0,0,-.05,{c:L.metal[0],n:14,m:4});for(let i=0;i<3;i++){const a=i*PI/3;rod(b,[[-.08*cos(a),-.08*sin(a),-.05],[.08*cos(a),.08*sin(a),-.05]],.008,L.metal[0],4)}ball(b,.033,.085,0,-.08,L.pop);rod(b,[[0,0,0],[0,0,-.05]],.02,L.metal[1])},move:(w,e)=>({rz:-e*PI*6})},
 paw:{build:(b,L)=>{rod(b,[[0,0,0],[0,.01,-.1]],.028,L.seat[0]);ball(b,.055,0,.02,-.13,L.pop,{detail:1,s:[1,1,.7]});for(const x of[-.045,0,.045])ball(b,.022,x,.075-Math.abs(x)*.3,-.14,CREAM)},move:(w,e,s)=>({rz:.6*sin(s*9)*w})},
}

// A flat mat under each stand, the land's floor one tone lighter with a lit edge, and two footprints at its front edge
// where the next one waits. 60 triangles, under 12 mm, the same shape everywhere.
const MAT={r:.72,z:-.14}
function mat(b,L){const floor=mix(L.floor[1],'#ffffff',.22),print=L.floor[2],edge=mix(L.glow,L.floor[1],.2),{r:R,z:Z}=MAT
 const at=(r,i,y,x=0,z=Z,n=16)=>[x+r*cos(i*PI*2/n),y,z+r*sin(i*PI*2/n)]
 for(let i=0;i<16;i++){b.tri([0,.007,Z],at(R-.05,i,.007),at(R-.05,i+1,.007),{c:floor})
  const [a,c,d,e]=[at(R-.05,i,.009),at(R-.05,i+1,.009),at(R,i+1,.004),at(R,i,.004)];b.tri(a,e,d,{c:edge,glow:true});b.tri(a,d,c,{c:edge,glow:true})}
 // alien prints: a round heel and two splayed toes, toes toward the stand
 for(const [x,z] of[[.24,-.68],[.45,-.63]]){const y=.011
  for(let i=1;i<5;i++)b.tri(at(.055,0,y,x,z,6),at(.055,i,y,x,z,6),at(.055,i+1,y,x,z,6),{c:print})
  for(const k of[-1,1]){const p=[x+k*.012,y,z+.045],q=[x+k*.085,y,z+.14],w=[x+k*.052,y,z+.038];b.tri(...(k>0?[p,w,q]:[p,q,w]),{c:print})}}
}

// ---- the twenty-two. land, name, verb (also on the plate), answer, sound; grips [kind, x, y, z] twice; plate [y,z];
// body(b,L) stands still; move: [pivot, build(b,L), motion(w,e,s)] with w=0..1..0 over the go and e=0..1
const TOYS={
 post:{land:'star',name:'Parcel scale',verb:'Weigh a parcel',say:'Two hundred grams of pure hope. It may stay.',cue:'tap_slide',plate:[.45,-.31],grips:[['lever',.3,.93,-.2],['rope',-.33,.7,-.19]],
  body:(b,L)=>{foot(b,L,.24);for(const s of[-1,1])for(const [z,h] of[[-.16,.3],[.12,.34]])rod(b,[[s*.2,.55,z*.6],[s*.4,h+.12,z],[s*.39,.02,z-.02]],.032,L.metal[0])
   b.ball(.3,0,.72,0,{c:L.wall[1],detail:1,s:[1,1.05,.82]});b.ball(.19,0,1.0,-.13,{c:L.wall[2],detail:1});eyes(b,[[-.085,1.06,-.27],[.085,1.06,-.27]],.075)
   for(const s of[-1,1]){rod(b,[[s*.08,1.15,-.12],[s*.17,1.38,-.16],[s*.27,1.41,-.17]],.012,L.metal[0]);star(b,8,.055,s*.29,1.42,-.17,L.pop)}
   disc(b,.11,.03,0,.7,-.25,CREAM,{rx:PI/2});b.ring(.11,.014,0,.7,-.265,{c:L.metal[0],n:12,m:4})},
  move:[[[0,.7,-.28],(b,L)=>{b.box(.016,.09,.008,0,.04,0,{c:'#c22a5c'});ball(b,.016,0,0,0,INK)},(w,e,s)=>({rz:-2.4*w+.15*sin(s*14)*w})],
   [[0,1.12,.12],(b,L)=>{disc(b,.2,.03,0,0,-.04,L.metal[0]);b.chamfer(.27,.19,.21,0,.11,-.04,{c:'#d9a066',r:.025});b.box(.05,.195,.215,0,.11,-.04,{c:L.pop});b.box(.275,.05,.215,0,.11,-.04,{c:L.pop});for(const s of[-1,1])ball(b,.05,s*.04,.23,-.04,L.pop,{s:[1,.6,.6]})},(w,e,s)=>({y:-.1*w+.02*sin(s*12)*w})],
   ...[-1,1].map(s=>[[s*.1,1.0,.14],(b,L)=>{b.slab([[0,0],[s*.1,.3],[s*.3,.34],[s*.36,.16],[s*.24,-.02]],.04,0,0,0,{c:L.seat[0]});for(const [x,y] of[[.17,.2],[.25,.11]])ball(b,.028,s*x,y,-.03,L.pop,{s:[1,1,.4]})},(w)=>({rz:-s*.65*w})])]},
 collect:{land:'collect',name:'Ticket drum',verb:'Turn the drum',say:'Round it goes. Your ticket says: lucky day.',cue:'tap_click',plate:[.45,-.25],grips:[['crank',.36,.93,-.12],['rope',-.3,.7,-.16]],
  body:(b,L)=>{foot(b,L,.28);lathe(b,[[.13,.08],[.22,.3],[.23,.5],[.14,.7],[.09,.8]],[L.wall[0],L.wall[1]]);for(let i=0;i<6;i++){const a=i*PI/3;rod(b,[[.14*cos(a),.12,.14*sin(a)],[.235*cos(a),.4,.235*sin(a)],[.1*cos(a),.79,.1*sin(a)]],.014,L.metal[0],4)}
   for(const s of[-1,1]){rod(b,[[s*.1,.78,0],[s*.34,.86,0],[s*.37,1.12,0]],.04,L.metal[0]);ball(b,.1,s*.39,1.3,-.02,L.wall[2],{detail:1});eyes(b,[[s*.39,1.32,-.1]],.06)}
   b.chamfer(.2,.09,.08,0,.64,-.19,{c:INK,r:.02})},
  move:[[[0,1.12,0],(b,L)=>{disc(b,.25,.56,0,0,0,L.seat[0],{rz:PI/2,n:12});for(let i=0;i<8;i++){const a=i*PI/4;b.box(.5,.06,.06,0,.25*cos(a),.25*sin(a),{c:i%2?L.pop:CREAM,rx:a})}for(const s of[-1,1])b.ring(.25,.025,s*.29,0,0,{c:L.metal[0],ry:PI/2,n:12,m:4})},(w,e)=>({rx:e*PI*8})],
   [[0,.64,-.2],(b,L)=>{b.box(.13,.012,.24,0,0,.08,{c:CREAM});b.box(.08,.014,.03,0,0,-.01,{c:L.pop})},(w,e)=>({z:-.18*Math.min(1,w*2),rx:-.35*w})]]},
 ink:{land:'paper',name:'Little press',verb:'Pull the press lever',say:'Thump. A crooked star, printed by you.',cue:'tap_thud',plate:[.45,-.27],grips:[['lever',.34,.93,-.17],['lever',-.34,.68,-.17]],
  body:(b,L)=>{foot(b,L,.3,L.wall[0]);for(let i=0;i<9;i++){const x=-.24+i*.06;b.box(.055,.6,.3-(i%2)*.06,x,.4,0,{c:i%2?L.wall[2]:L.wall[1]})}
   b.chamfer(.66,.08,.4,0,.74,-.02,{c:L.metal[0],r:.02});b.box(.36,.012,.25,0,.79,-.06,{c:WHITE});star(b,5,.07,0,.8,-.06,L.pop,{rx:PI/2})
   for(const s of[-1,1]){rod(b,[[s*.3,.76,.09],[s*.33,1.2,.09],[s*.26,1.4,.09]],.045,L.metal[1]);b.ring(.07,.03,s*.33,1.45,.09,{c:L.metal[0],n:12,m:4,arc:PI*1.6})}},
  move:[[[0,1.16,.02],(b,L)=>{b.chamfer(.5,.24,.3,0,.04,0,{c:L.seat[0],r:.06});b.chamfer(.38,.06,.24,0,-.1,0,{c:INK,r:.015});eyes(b,[[-.11,.07,-.14],[.11,.07,-.14]],.07);b.box(.18,.025,.02,0,-.04,-.155,{c:INK})
    for(let i=0;i<5;i++)b.box(.08,.16,.02,-.2+i*.1,.23,0,{c:i%2?WHITE:L.seat[0],rz:(i-2)*-.16})},(w,e,s)=>({y:-.3*(s<.3?s/.3:Math.max(0,1-(s-.6)/.5))*(s>0?1:0)})]]},
 game:{land:'midway',name:'Dice tumbler',verb:'Roll the die',say:'A four! The cup looks very pleased with itself.',cue:'tap_capsule',plate:[.45,-.25],grips:[['lever',.36,.93,-.14],['paw',-.33,.68,-.14]],
  body:(b,L)=>{foot(b,L,.3,L.wall[0]);lathe(b,[[.12,.08],[.09,.3],[.17,.55],[.19,.66]],L.wall[1]);
   lathe(b,[[.001,.66],[.21,.68],[.3,1.05],[.34,1.3]],L.wall[2]);for(let i=0;i<7;i++){const a=PI/2+(i-3)*.42;rod(b,[[.215*cos(a),.69,-.215*sin(a)],[.345*cos(a),1.29,-.345*sin(a)]],.026,i%2?CREAM:L.pop,5)}
   b.ring(.34,.032,0,1.3,0,{c:L.metal[0],rx:PI/2,n:14,m:4});eyes(b,[[-.12,1.14,-.3],[.12,1.14,-.3]],.085);b.slab([[-.15,.05],[.15,.05],[.09,-.07],[-.09,-.07]],.06,0,.9,-.27,{c:INK})
   for(const x of[-.08,0,.08]){b.box(.05,.04,.02,x,.93,-.31,{c:WHITE})}},
  move:[[[0,1.42,0],(b,L)=>{b.chamfer(.25,.25,.25,0,0,0,{c:CREAM,r:.05});for(const [x,y] of[[-.06,.06],[.06,-.06],[0,0]])ball(b,.027,x,y,-.127,INK);for(const x of[-.06,.06])ball(b,.027,x,.127,0,L.pop);ball(b,.035,.127,0,0,L.pop)},(w,e,s)=>({y:.3*w,z:-.1*w,rx:e*PI*4,rz:e*PI*2})]]},
 cycle:{land:'yard',name:'Pedal bell',verb:'Spin the wheel',say:'The bell on its head goes with it. Ting, ting.',cue:'bell',plate:[.42,-.2],grips:[['crank',.4,.93,-.1],['rope',-.36,.72,-.1]],
  body:(b,L)=>{for(const s of[-1,1]){rod(b,[[s*.34,.03,-.05],[s*.2,.5,.08],[0,1.06,.1]],.055,L.wall[1],8);disc(b,.09,.06,s*.34,.04,-.05,L.metal[1])}
   b.chamfer(.56,.18,.14,0,.42,-.09,{c:L.wall[0],r:.04});rod(b,[[0,1.06,.1],[0,1.45,.08]],.035,L.metal[0]);for(const s of[-1,1]){rod(b,[[s*.1,.9,.08],[s*.42,.93,-.04]],.03,L.metal[0])}rod(b,[[-.28,.6,.04],[-.36,.72,-.08]],.025,L.metal[0])},
  move:[[[0,1.06,-.03],(b,L)=>{b.ring(.34,.05,0,0,0,{c:INK,n:16,m:4});b.ring(.29,.018,0,0,0,{c:L.pop,n:16,m:4});for(let i=0;i<8;i++){const a=i*PI/4;rod(b,[[0,0,0],[.29*cos(a),.29*sin(a),0]],.012,CREAM,4);ball(b,.03,.34*cos(a),.34*sin(a),-.045,L.glow,{glow:true})}disc(b,.13,.08,0,0,-.02,L.seat[0],{rx:PI/2});eyes(b,[[0,0,-.07]],.085)},(w,e)=>({rz:-e*PI*6})],
   [[0,1.49,.08],(b,L)=>{lathe(b,[[.13,-.08],[.1,-.03],[.08,.06],[.001,.1]],'#ffd166');ball(b,.035,0,-.09,0,INK)},(w,e,s)=>({rz:.55*sin(s*16)*w})]]},
 canyon:{land:'yard',name:'Crawler ramp',verb:'Send the crawler',say:'Down it goes, over every bump.',cue:'tap_slide',plate:[.45,-.25],grips:[['lever',.34,.93,-.16],['lever',-.34,.68,-.16]],
  body:(b,L)=>{for(const [x,h,r] of[[-.33,1.22,.17],[.33,.82,.15]]){lathe(b,[[r,0],[r*.82,h*.3],[r*.95,h*.34],[r*.7,h*.66],[r*.82,h*.7],[r*.6,h],[.001,h+.04]],L.wall[1],x,0,.03,{n:9});for(const t of[.32,.68])b.ring(r*.86,.016,x,h*t,.03,{c:L.wall[2],rx:PI/2,n:12,m:4})}
   eyes(b,[[-.4,1.06,-.11],[-.26,1.06,-.11]],.06);b.slab([[-.36,1.02],[.36,.66],[.36,.6],[-.36,.95]],.24,0,0,-.04,{c:WOOD});for(let i=0;i<6;i++)ball(b,.028,-.27+i*.108,1.0-i*.054,-.04,L.seat[0]);
   rod(b,[[-.33,1.24,.03],[-.33,1.52,.03]],.014,L.metal[0]);b.tri([-.32,1.52,.03],[-.1,1.44,.03],[-.32,1.36,.03],{c:L.pop});b.tri([-.32,1.52,.03],[-.32,1.36,.03],[-.1,1.44,.03],{c:L.pop})
   b.chamfer(.5,.15,.1,0,.45,-.2,{c:L.wall[0],r:.03});rod(b,[[-.3,.45,-.1],[.3,.45,-.1]],.04,L.metal[1])},
  move:[[[-.22,1.08,-.05],(b,L)=>{b.chamfer(.24,.11,.18,0,0,0,{c:L.pop,r:.035});b.chamfer(.13,.09,.14,-.02,.09,0,{c:CREAM,r:.03});eyes(b,[[.04,.12,-.08]],.035);for(const x of[-.09,.09])for(const z of[-.11,.11])disc(b,.055,.045,x,-.06,z,INK,{rx:PI/2})},(w,e,s)=>({x:.48*w,y:-.24*w+.03*Math.abs(sin(s*14))*w,rz:-.45*Math.min(1,w*4)})]]},
 skiff:{land:'yard',name:'Test tank',verb:'Push the skiff',say:'Full sail across a very small sea.',cue:'tap_pour',plate:[.48,-.33],grips:[['lever',.38,.93,-.21],['crank',-.33,.68,-.22]],
  body:(b,L)=>{for(const x of[-.26,.26]){disc(b,.14,.1,x,.14,-.08,INK,{rx:PI/2});disc(b,.06,.12,x,.14,-.08,L.metal[0],{rx:PI/2})}
   b.ball(.34,0,.62,0,{c:L.wall[1],detail:1,s:[1.35,1,.78]});b.chamfer(.86,.1,.44,0,.9,0,{c:L.metal[0],r:.04});b.box(.76,.03,.34,0,.955,0,{c:'#4fb8d8'});for(const z of[-.2,.2])b.box(.86,.09,.04,0,.98,z,{c:L.metal[0]});for(const x of[-.42,.42])b.box(.04,.09,.44,x,.98,0,{c:L.metal[0]})
   eyes(b,[[-.14,.73,-.25],[.14,.73,-.25]],.085);for(const s of[-1,1])b.slab([[0,0],[s*.2,.16],[s*.24,-.02],[s*.14,-.1]],.05,s*.42,.66,.02,{c:L.seat[0]})},
  move:[[[-.22,1.0,0],(b,L)=>{b.chamfer(.3,.08,.14,0,.02,0,{c:L.pop,r:.035});rod(b,[[0,.05,0],[0,.48,0]],.012,INK,4);for(const [a,c] of[[[.012,.47,0],[.2,.12,0]],[[-.012,.4,0],[-.14,.14,0]]]){const d=[a[0],.1,0];b.tri(a,c,d,{c:CREAM});b.tri(a,d,c,{c:CREAM})}},(w,e,s)=>({x:.44*w,y:.025*sin(s*9)*w,rz:.12*sin(s*7)*w})]]},
 skyway:{land:'yard',name:'Hand propeller',verb:'Crank the propeller',say:'Whirr. Ready for takeoff.',cue:'tap_stroke',plate:[.45,-.24],grips:[['crank',.3,.93,-.14],['crank',-.3,.68,-.15]],
  body:(b,L)=>{foot(b,L,.3);lathe(b,[[.22,.08],[.17,.5],[.1,.95],[.13,1.06],[.15,1.2],[.001,1.3]],L.wall[1]);for(const y of[.3,.62,.9])b.ring(.21-y*.11,.022,0,y,0,{c:CREAM,rx:PI/2,n:12,m:4})
   for(const s of[-1,1]){b.slab([[0,0],[s*.26,.1],[s*.3,.2],[s*.04,.16]],.04,s*.1,.72,.04,{c:L.seat[0]});rod(b,[[s*.14,s>0?.9:.66,-.02],[s*.3,s>0?.93:.68,-.12]],.026,L.metal[0])}eyes(b,[[0,1.14,-.13]],.095)
   rod(b,[[0,1.24,0],[0,1.34,-.06]],.04,L.metal[0])},
  move:[[[0,1.29,-.13],(b,L)=>{for(let i=0;i<3;i++){const a=PI/2+i*PI*2/3,p=.27;b.slab([[0,0],[p*cos(a-.28),p*sin(a-.28)],[p*1.16*cos(a),p*1.16*sin(a)],[p*cos(a+.28),p*sin(a+.28)]],.03,0,0,0,{c:i?CREAM:L.pop})}disc(b,.07,.07,0,0,-.03,'#ffd166',{rx:PI/2})},(w,e)=>({rz:-e*PI*10})]]},
 grin:{land:'midway',name:'Thunder sheet',verb:'Shake the thunder',say:'A small storm. The house pretends to be frightened.',cue:'tap_rustle',plate:[.42,-.25],grips:[['rope',.34,.95,-.12],['rope',-.34,.72,-.12]],
  body:(b,L)=>{foot(b,L,.3,L.wall[0]);for(const x of[-.14,0,.14]){rod(b,[[x*1.3,.1,.06],[x*.6,.55,.1],[x,1.28,.14]],.04,'#7a6fa8');}disc(b,.22,.2,0,.42,-.02,L.seat[0]);for(const y of[.32,.52])b.ring(.22,.022,0,y,-.02,{c:L.metal[0],rx:PI/2,n:12,m:4})
   b.at(0,-.11,0,0,()=>{
   for(const [x,y,z,r] of[[0,1.42,.08,.24],[-.27,1.37,.08,.18],[.27,1.37,.08,.18],[-.12,1.55,.1,.15],[.14,1.54,.1,.16]])ball(b,r,x,y,z,'#8d83b8',{detail:1})
   eyes(b,[[-.1,1.45,-.14],[.1,1.45,-.14]],.07,{frown:true});b.box(.16,.025,.02,0,1.32,-.17,{c:INK})})
   for(const s of[-1,1]){rod(b,[[s*.26,1.3,0],[s*.43,1.23,-.08],[s*.3,1.17,-.14]],.035,'#8d83b8');ball(b,.055,s*.29,1.17,-.15,'#c9c1e6');rod(b,[[s*.14,1,.05],[s*.34,.96,-.1]],.025,L.metal[0]);rod(b,[[s*.15,.66,.05],[s*.34,.73,-.1]],.025,L.metal[0])}},
  move:[[[0,1.16,-.16],(b,L)=>{b.box(.6,.5,.015,0,-.26,0,{c:'#c3d0e2'});for(let i=0;i<4;i++)b.box(.6,.018,.028,0,-.08-i*.12,0,{c:'#8b98b0'});b.slab([[-.05,.12],[.1,.12],[.01,-.01],[.08,-.01],[-.08,-.2],[-.02,-.05],[-.08,-.05]],.014,0,-.25,-.02,{c:'#ffd166'})},(w,e,s)=>({rx:.4*sin(s*19)*w,rz:.06*sin(s*27)*w})]]},
 canteen:{land:'market',name:'Pie spinner',verb:'Spin the pie stand',say:'Round come the pies. Choosing is the hard part.',cue:'tap_slide',plate:[.45,-.2],grips:[['crank',.34,.93,-.1],['lever',-.34,.68,-.12]],
  body:(b,L)=>{foot(b,L,.3);lathe(b,[[.16,.08],[.08,.3],[.14,.48],[.08,.66],[.12,.82],[.34,.86],[.36,.9],[.001,.91]],L.wall[1]);for(let i=0;i<10;i++){const a=i*PI/5;ball(b,.055,.34*cos(a),.86,.34*sin(a)*.8,i%2?CREAM:L.seat[0],{s:[1,.8,1]})}
   for(const s of[-1,1])rod(b,[[s*.08,s>0?.72:.6,0],[s*.34,s>0?.93:.68,-.08]],.028,L.metal[1])
   b.cyl(.31,.34,0,1.09,.02,{c:'#dff4ff',glass:true,n:16});b.lathe([[.31,0],[.26,.13],[.15,.21],[.001,.24]],0,1.26,.02,{c:'#dff4ff',glass:true,n:16});b.ring(.31,.018,0,.92,.02,{c:L.metal[0],rx:PI/2,n:14,m:4});ball(b,.08,0,1.5,.02,L.metal[0],{detail:1});eyes(b,[[-.11,1.38,-.24],[.11,1.38,-.24]],.065)},
  move:[[[0,.93,.02],(b,L)=>{for(let i=0;i<4;i++){const a=i*PI/2+.4,x=.16*cos(a),z=.16*sin(a);lathe(b,[[.085,0],[.12,.07],[.001,.12]],'#d9a066',x,0,z,{n:10});ball(b,.035,x,.13,z,['#c22a5c','#6fd6c4','#9b7ede','#8ccf5c'][i])}lathe(b,[[.08,0],[.09,.07],[.001,.14]],'#d9a066',0,.12,0,{n:10})},(w,e)=>({ry:e*PI*4})],
   [[0,.9,-.28],(b,L)=>{b.chamfer(.19,.04,.2,0,0,-.04,{c:'#ff6f91',r:.018});b.chamfer(.19,.14,.04,0,-.07,-.14,{c:'#ff6f91',r:.018});b.box(.015,.02,.18,0,.022,-.04,{c:'#c22a5c'})},(w,e,s)=>({z:-.07*w,rx:-.25*w+.15*sin(s*10)*w,sy:1+.6*w})]]},
 dining:{land:'market',name:'Spice mill',verb:'Turn the mill',say:'It smells of warm orange and something green.',cue:'tap_stroke',plate:[.45,-.29],grips:[['crank',.34,.93,-.16],['lever',-.33,.68,-.17]],
  body:(b,L)=>{foot(b,L,.3);lathe(b,[[.22,.06],[.29,.26],[.27,.5],[.13,.72],[.16,.86],[.25,1.04],[.22,1.18],[.1,1.22]],WOOD);for(const [r,y] of[[.29,.28],[.135,.72],[.25,1.05]])b.ring(r,.026,0,y,0,{c:L.metal[0],rx:PI/2,n:14,m:4})
   eyes(b,[[-.09,1.07,-.23],[.09,1.07,-.23]],.07);b.ball(.06,0,.93,-.2,{c:L.seat[0],detail:1});b.slab([[-.11,.02],[0,-.035],[.11,.02],[0,-.01]],.03,0,.84,-.17,{c:INK});for(const s of[-1,1])rod(b,[[s*.12,s>0?.82:.55,0],[s*.33,s>0?.93:.68,-.13]],.03,L.metal[1])},
  move:[[[0,1.24,0],(b,L)=>{lathe(b,[[.11,0],[.09,.07],[.04,.11]],L.metal[0]);rod(b,[[0,.08,0],[0,.17,0],[.3,.19,0]],.028,L.metal[0]);ball(b,.075,.31,.23,0,L.pop,{detail:1})},(w,e)=>({ry:e*PI*6})],
   [[0,1.3,0],(b,L)=>{for(const [x,y,z,r,c] of[[-.18,.02,-.06,.05,'#ff8f6b'],[.1,.14,-.1,.04,'#8ccf5c'],[-.06,.22,.05,.035,'#ffd166'],[.2,.05,.08,.03,'#ff8f6b']])ball(b,r,x,y,z,c,{glow:true})},(w,e)=>({y:.22*w-.3*(w<.05?1:0),ry:e*5,s:w<.05?.001:w})]]},
 listen:{land:'collect',name:'Chime bars',verb:'Tap the chime bars',say:'Five notes. You may have just written a song.',cue:'tap_song',plate:[.45,-.24],grips:[['rope',.36,.95,-.12],['lever',-.36,.68,-.12]],
  body:(b,L)=>{foot(b,L,.3);lathe(b,[[.18,.08],[.1,.28],[.16,.46],[.07,.66]],L.wall[1]);for(const s of[-1,1]){rod(b,[[0,.6,.04],[s*.34,.8,.04],[s*.42,1.12,.04],[s*.3,1.37,.04],[0,1.46,.04]],.045,L.metal[0]);rod(b,[[s*.3,.78,.02],[s*.37,s>0?.95:.68,-.1]],.026,L.metal[0])}
   ball(b,.11,0,1.48,.02,L.wall[2],{detail:1});eyes(b,[[-.045,1.5,-.07],[.045,1.5,-.07]],.045);b.chamfer(.5,.14,.1,0,.45,-.19,{c:L.wall[0],r:.03});rod(b,[[-.28,1.32,.02],[.28,1.32,.02]],.018,L.metal[1])},
  move:[...[0,1,2,3,4].map(i=>[[-.24+i*.12,1.3,.02],(b,L)=>{const h=.5-i*.06;rod(b,[[0,0,0],[0,-.08,0]],.006,CREAM,4);b.chamfer(.085,h,.04,0,-.08-h/2,0,{c:['#ff8f6b','#ffd166','#8ccf5c','#79b8ff','#9b7ede'][i],r:.018})},(w,e,s)=>({rx:.45*sin(s*11-i*1.1)*w})])]},
 vault:{land:'collect',name:'Show turntable',verb:'Turn the figure',say:'Every side has something to find.',cue:'tap_click',plate:[.45,-.33],grips:[['crank',.37,.93,-.2],['lever',-.35,.68,-.2]],
  body:(b,L)=>{foot(b,L,.34);lathe(b,[[.3,.06],[.26,.2],[.3,.34],[.29,.62],[.36,.82],[.38,.9],[.001,.91]],L.wall[1]);for(let i=0;i<10;i++){const a=i*PI/5;ball(b,.05,.36*cos(a),.82,.36*sin(a)*.78,L.metal[0])}
   for(const s of[-1,1]){b.chamfer(.12,.5,.08,s*.4,1.13,.12,{c:L.seat[0],r:.035});rod(b,[[s*.32,.85,.12],[s*.45,1.3,.12],[s*.22,1.5,.12],[0,1.53,.12]],.03,L.metal[0]);rod(b,[[s*.2,s>0?.8:.6,-.1],[s*.36,s>0?.93:.68,-.18]],.028,L.metal[1])}ball(b,.055,0,1.53,.12,L.glow,{glow:true})},
  move:[[[0,.93,0],(b,L)=>{disc(b,.27,.04,0,0,0,L.seat[0]);b.ball(.17,0,.19,0,{c:'#9b7ede',detail:1});b.ball(.13,0,.42,0,{c:'#9b7ede',detail:1});eyes(b,[[-.055,.45,-.11],[.055,.45,-.11]],.045);for(const s of[-1,1]){rod(b,[[s*.07,.52,0],[s*.17,.65,0]],.022,'#ffd166');ball(b,.04,s*.18,.66,0,'#ffd166');ball(b,.06,s*.16,.2,-.05,'#b9a4ff')}ball(b,.075,0,.18,-.14,CREAM,{detail:0,s:[1,1.2,.5]});b.slab([[-.02,0],[.14,.07],[.14,-.07]],.03,0,.2,.2,{c:L.pop})},(w,e)=>({ry:e*PI*4,y:.06*w})]]},
 midway:{land:'midway',name:'Marble drop',verb:'Drop a marble',say:'Click, click, click, and into its pocket.',cue:'tap_capsule',plate:[.42,-.2],grips:[['lever',.38,.93,-.11],['paw',-.36,.68,-.11]],
  body:(b,L)=>{for(const s of[-1,1]){b.ball(.09,s*.2,.05,-.04,{c:L.pop,detail:1,s:[1.1,.6,1.6]});rod(b,[[s*.2,.06,0],[s*.15,.32,.02],[s*.19,.6,.04]],.04,CREAM);for(const y of[.18,.42])b.ring(.042,.016,s*(y<.3?.18:.17),y,.01,{c:L.seat[0],rx:PI/2,n:10,m:4})}
   disc(b,.36,.14,0,.93,.06,L.wall[2],{rx:PI/2,n:20});b.ring(.36,.035,0,.93,-.02,{c:L.metal[0],n:16,m:4});disc(b,.3,.02,0,.93,-.015,L.wall[0],{rx:PI/2,n:20});for(let i=0;i<4;i++)b.box(.3,.022,.06,i%2?.07:-.07,1.11-i*.12,-.045,{c:L.metal[0],rz:i%2?.22:-.22})
   b.ball(.15,0,1.4,.04,{c:L.seat[0],detail:1});eyes(b,[[-.09,1.44,-.09],[.09,1.44,-.09],[0,1.49,-.07]],.05);lathe(b,[[.1,0],[.001,.12]],L.pop,0,1.47,.06)
   for(const s of[-1,1]){rod(b,[[s*.26,1.16,.06],[s*.46,1.14,0],[s*.45,1.34,-.04]],.032,L.seat[0]);ball(b,.05,s*.45,1.36,-.05,CREAM);rod(b,[[s*.3,s>0?.82:.72,0],[s*.38,s>0?.93:.68,-.09]],.026,L.metal[1])}},
  move:[[[0,1.19,-.06],(b,L)=>{ball(b,.052,0,0,0,'#ffd166',{glow:true,detail:1})},(w,e,s)=>{const u=Math.min(1,s/2);return {x:.17*sin(u*PI*4)*(u<1?1:0),y:-.46*u,s:1+.2*w}}],
   [[0,1.49,-.03],(b,L)=>{for(let i=0;i<3;i++){const a=i*PI*2/3+.3;ball(b,.055,.34*cos(a),.09*sin(a)-.02,0,[L.pop,'#ffd166','#ff8fb0'][i],{detail:1})}},(w,e,s)=>({rz:.5*sin(s*6)*w,y:.07*w})]]},
 cove:{land:'clock',name:'Rain stick',verb:'Turn the rain stick',say:'Soft rain, indoors, for as long as you like.',cue:'tap_pour',plate:[.42,-.24],grips:[['lever',.34,.93,-.14],['rope',-.34,.72,-.14]],
  body:(b,L)=>{foot(b,L,.3);b.ball(.26,0,.45,.03,{c:L.wall[1],detail:1,s:[1.2,1.25,.85]});rod(b,[[0,.66,.08],[-.05,.95,.15],[.02,1.22,.16],[.16,1.28,.1],[.2,1.32,.02]],.07,L.wall[1],6);for(let i=0;i<3;i++)b.ring(.078,.016,[-.035,-.045,-.01,.06][i],.82+i*.16,[.12,.15,.16,.13][i],{c:L.wall[2],rx:PI/2,n:12,m:4})
   b.at(0,-.23,0,0,()=>{
   b.ball(.14,.2,1.55,-.04,{c:L.wall[2],detail:1});eyes(b,[[.15,1.59,-.16],[.27,1.59,-.14]],.055,{lids:L.wall[1]});rod(b,[[.2,1.67,0],[.25,1.78,0],[.34,1.76,0]],.014,L.metal[0]);b.ring(.05,.018,.36,1.73,0,{c:L.pop,n:10,m:4,arc:PI*1.4})})
   for(const s of[-1,1]){rod(b,[[s*.2,.62,.02],[s*.34,s>0?.86:.66,-.04],[s*.34,s>0?.93:.72,-.13]],.04,L.wall[1]);b.ball(.09,s*.2,.08,-.08,{c:L.seat[0],detail:0,s:[1,.7,1.4]})}},
  move:[[[0,1.14,-.13],(b,L)=>{disc(b,.085,.74,0,0,0,WOOD,{rz:PI/2,n:9});for(let i=0;i<6;i++)b.ring(.088,.018,-.3+i*.12,0,0,{c:i%2?L.pop:CREAM,ry:PI/2,n:9,m:3});for(const s of[-1,1])ball(b,.095,s*.38,0,0,L.metal[0],{detail:0,s:[.6,1,1]})},(w,e)=>({rz:e*PI*2+.0})]]},
 opal:{land:'paper',name:'Light prism',verb:'Turn the prism',say:'Colors walk across the floor and back.',cue:'tap_chime',plate:[.45,-.25],grips:[['crank',.38,.93,-.14],['lever',-.36,.68,-.14]],
  body:(b,L)=>{foot(b,L,.3,L.wall[0]);lathe(b,[[.16,.08],[.08,.35],[.12,.55],[.3,.72]],L.wall[1]);
   for(let i=0;i<9;i++){const a=PI*(.06+i*.11),c=i%2?L.wall[2]:L.seat[0];b.slab([[0,0],[.5*cos(a-.19),.17*sin(a-.19)],[.5*cos(a+.19),.17*sin(a+.19)]],.3,0,.84,.0,{c,rx:-1.2});rod(b,[[0,.72,0],[.45*cos(a),.82+.03*sin(a),-.2*sin(a)+.06]],.018,L.metal[0],4)}
   for(const s of[-1,1])rod(b,[[s*.14,s>0?.66:.5,0],[s*.38,s>0?.93:.68,-.12]],.028,L.metal[1]);eyes(b,[[-.08,.62,-.19],[.08,.62,-.19]],.055)},
  move:[[[0,.86,.18],(b,L)=>{for(let i=0;i<9;i++){const a=PI*(.06+i*.11),c=i%2?L.wall[2]:L.seat[0],p=[0,0,0],q=[.46*cos(a-.19),.55*sin(a-.19),-.1],r=[.46*cos(a+.19),.55*sin(a+.19),-.1];b.tri(p,q,r,{c});b.tri(p,r,q,{c});rod(b,[p,[.46*cos(a),.57*sin(a),-.11]],.014,L.metal[0],4)}ball(b,.045,0,.57,-.12,L.glow,{glow:true})},(w)=>({rx:.5*w})],
   [[0,1.07,-.05],(b,L)=>{lathe(b,[[.001,-.2],[.17,0],[.001,.23]],'#cfeaff',0,0,0,{n:6});for(let i=0;i<3;i++){const a=i*PI*2/3;ball(b,.04,.26*cos(a),-.06,.2*sin(a),['#ff8fb0','#8effe6','#ffe39a'][i],{glow:true})}},(w,e)=>({ry:e*PI*4,y:.08*w,z:-.05*w})]]},
 orchard:{land:'orchard',name:'Sleepy bud',verb:'Pull the sleepy bud',say:'It opens, yawns, and closes again.',cue:'tap_hop',plate:[.42,-.24],grips:[['rope',.37,.95,-.12],['paw',-.34,.68,-.13]],
  body:(b,L)=>{foot(b,L,.3,L.wall[1]);for(const x of[-.09,.09])rod(b,[[x*2,.04,0],[x,.45,.04],[x*.4,.9,.08],[0,1.12,.08]],.055,L.leaf[0],7);rod(b,[[0,.1,.04],[0,1.14,.08]],.075,L.leaf[0],9)
   for(const s of[-1,1]){rod(b,[[0,s>0?.7:.5,.04],[s*.3,s>0?.86:.66,-.02],[s*.37,s>0?.95:.68,-.11]],.03,L.leaf[1]);b.slab([[0,0],[s*.18,.13],[s*.36,.08],[s*.2,-.06]],.035,s*.04,s>0?.62:.34,.04,{c:L.leaf[1]})}
   b.ball(.22,0,1.22,.04,{c:'#ffd166',detail:1,s:[1,1,.7]});eyes(b,[[-.09,1.27,-.11],[.09,1.27,-.11]],.068,{lids:'#e8a93f'});b.ring(.038,.015,0,1.13,-.13,{c:INK,n:10,m:4})},
  move:[[[0,1.22,.08],(b,L)=>{for(let i=0;i<8;i++){const a=i*PI/4;b.at(0,0,0,0,()=>b.slab([[.12*cos(a-.5),.12*sin(a-.5)],[.36*cos(a-.24),.36*sin(a-.24)],[.44*cos(a),.44*sin(a)],[.36*cos(a+.24),.36*sin(a+.24)],[.12*cos(a+.5),.12*sin(a+.5)]],.045,0,0,i%2*.03,{c:i%2?'#ffc2dd':'#ff9ac8'}),[.85,.85,1])}},(w,e,s)=>({rz:.5*w,s:1+.2*w})]]},
 nook:{land:'collect',name:'Flip book',verb:'Flick the pages',say:'The little figure does a whole dance.',cue:'tap_paper',plate:[.45,-.25],grips:[['lever',.38,.93,-.15],['lever',-.36,.68,-.15]],
  body:(b,L)=>{for(const s of[-1,1]){rod(b,[[s*.24,.02,-.1],[s*.14,.4,.02],[s*.1,.8,.06]],.055,L.wall[1],7);b.ball(.09,s*.24,.05,-.12,{c:L.seat[0],detail:1,s:[1,.6,1.4]})}
   b.ball(.26,0,.6,.08,{c:L.wall[1],detail:1,s:[1,1.2,.7]});b.chamfer(.82,.06,.4,0,.9,-.04,{c:L.seat[0],r:.02,rx:-.3});for(const s of[-1,1]){b.chamfer(.37,.04,.34,s*.2,.95,-.05,{c:WHITE,r:.01,rx:-.3});rod(b,[[s*.2,s>0?.75:.55,.02],[s*.38,s>0?.93:.68,-.13]],.03,L.wall[1])}
   b.ball(.17,0,1.32,.1,{c:L.wall[2],detail:1});eyes(b,[[-.08,1.36,-.05],[.08,1.36,-.05]],.07);for(const s of[-1,1])b.ring(.085,.012,s*.085,1.36,-.11,{c:L.metal[0],n:14,m:4});rod(b,[[0,1.45,.1],[0,1.53,.1]],.018,L.metal[0]);ball(b,.045,0,1.55,.1,L.glow,{glow:true})
   for(let i=0;i<3;i++)ball(b,.035,.2,.99+i*.035,-.1+i*.07,'#9b7ede',{s:[1,.5,1]})},
  move:[[[0,.99,-.05],(b,L)=>{b.box(.36,.012,.32,-.19,0,0,{c:CREAM});ball(b,.06,-.2,.012,0,L.pop,{s:[1,.25,1.3]});ball(b,.035,-.2,.014,.1,L.pop,{s:[1,.3,1]})},(w,e,s)=>({rz:-PI*((s*2.2)%1)*(w>.02?1:0),rx:-.3})]]},
 stage:{land:'midway',name:'Toy stage',verb:'Raise the toy curtain',say:'The tiny star takes a bow.',cue:'tap_slide',plate:[.69,-.25],grips:[['rope',.45,.95,-.1],['crank',-.42,.68,-.1]],
  body:(b,L)=>{for(const s of[-1,1]){b.ball(.11,s*.22,.06,-.08,{c:INK,detail:0,s:[1,.6,1.6]});rod(b,[[s*.22,.08,0],[s*.17,.34,-.03],[s*.22,.62,.02]],.055,L.wall[1],7);for(const y of[.16,.26])b.ring(.06,.018,s*(y<.2?.21:.19),y,-.01,{c:L.pop,rx:PI/2,n:10,m:4})}
   b.chamfer(.82,.16,.42,0,.69,0,{c:WOOD,r:.03});for(const s of[-1,1]){b.chamfer(.1,.66,.1,s*.37,1.09,-.1,{c:L.seat[0],r:.025});rod(b,[[s*.36,s>0?.82:.66,-.08],[s*.45,s>0?.95:.68,-.1]],.026,L.metal[0])}
   b.chamfer(.84,.14,.12,0,1.45,-.1,{c:L.seat[0],r:.03});for(let i=0;i<5;i++)ball(b,.04,-.3+i*.15,1.45,-.17,'#ffd9a0',{glow:true});b.box(.66,.58,.03,0,1.06,.14,{c:'#241238'})
   b.ball(.13,0,.89,.02,{c:'#8ccf5c',detail:1});b.ball(.1,0,1.09,.02,{c:'#8ccf5c',detail:1});eyes(b,[[-.04,1.11,-.07],[.04,1.11,-.07]],.033);star(b,5,.085,0,1.24,.02,'#ffd166',{glow:true});for(const s of[-1,1])ball(b,.07,s*.34,1.52,-.08,L.pop,{detail:1});eyes(b,[[-.34,1.53,-.15],[.34,1.53,-.15]],.035)},
  move:[[[0,1.38,-.08],(b,L)=>{for(let i=0;i<7;i++)disc(b,.055,.62,-.285+i*.095,-.31,0,i%2?'#a02458':'#c22a5c',{n:5})},(w,e,s)=>({sy:1-.82*Math.min(1,w*1.8)})]]},
 quiet:{land:'cloud',name:'Pebble bowl',verb:'Move a pebble',say:'Nothing happens. It is very nice.',cue:'tap_click',plate:[.44,-.31],grips:[['paw',.38,.93,-.15],['paw',-.38,.68,-.15]],
  body:(b,L)=>{for(const [x,y,z,r] of[[0,.3,.04,.28],[-.24,.22,.02,.2],[.24,.22,.02,.2],[0,.58,.08,.2]])b.ball(r,x,y,z,{c:'#d9c6e8',detail:1,s:[1,.95,.85]})
   b.ball(.19,0,1.22,.17,{c:'#e9dcf4',detail:1});eyes(b,[[-.075,1.24,-.0],[.075,1.24,-.0]],.055,{lids:'#b9a0d0'})
   lathe(b,[[.001,.72],[.2,.74],[.36,.86],[.4,.97],[.35,.97],[.24,.88],[.001,.87]],L.wall[2],0,0,-.04,{n:13});disc(b,.27,.02,0,.89,-.04,'#e8ddc4',{n:13});for(const rr of[.12,.2])b.ring(rr,.006,0,.902,-.04,{c:'#c9b896',rx:PI/2,n:12,m:3})
   for(const s of[-1,1]){rod(b,[[s*.14,.6,.1],[s*.42,s>0?.82:.62,.02],[s*.38,s>0?.93:.68,-.14]],.055,'#d9c6e8',8);ball(b,.075,s*.39,.93,-.09,'#d9c6e8',{detail:0})}
   rod(b,[[0,1.36,.17],[.05,1.5,.16],[.26,1.55,.1],[.3,1.47,.08]],.014,L.metal[0]);b.slab([[0,.1],[-.07,.05],[-.08,-.04],[-.02,-.1],[.06,-.09],[-.01,-.04],[-.02,.03]],.03,.3,1.38,.08,{c:L.glow,glow:true})},
  move:[[[-.12,.93,-.1],(b,L)=>{b.ball(.085,0,0,0,{c:'#5a6280',detail:1,s:[1.2,.7,1]});eyes(b,[[0,.01,-.07]],.028)},(w,e,s)=>({x:.24*w,y:.05*sin(e*PI*3)**2,z:-.02*w,rz:-w*.4})],
   [[.12,.93,.06],(b,L)=>{b.ball(.065,0,0,0,{c:'#b9a4c8',detail:1,s:[1.2,.7,1]})},(w)=>({x:-.18*w,z:-.08*w})]]},
}

for(const [key,t] of Object.entries(TOYS)){const L=LANDS[t.land],[py,pz]=t.plate
 define('try_'+key,b=>{mat(b,L);t.body(b,L);rail(b,L)
  for(const [,gx,gy,gz] of t.grips)rod(b,[[gx*.25,gy-.12,.03],[gx*.9,gy-.04,gz+.07],[gx,gy,gz]],.028,L.metal[0],4)
  b.chamfer(.62,.17,.05,0,py,pz+.035,{c:L.metal[0],r:.02});for(const s of[-1,1])ball(b,.028,s*.33,py,pz+.02,L.pop)
  rod(b,[[0,py,pz+.05],[0,py,0]],.03,L.metal[1])})
}

// guest care already has a low table for trying things: a little star there holds up its wheel
const HELP={land:'star',name:'Welcome wheel',verb:'Spin the welcome wheel',say:'It lands on a wave. Somebody waves back.',cue:'tap_click',plate:[.88,-.3],grips:[],
 move:[[[0,1.24,-.06],(b,L)=>{for(let i=0;i<8;i++){const a=i*PI/4;b.slab([[0,0],[.3*cos(a-PI/8),.3*sin(a-PI/8)],[.3*cos(a+PI/8),.3*sin(a+PI/8)]],.05,0,0,0,{c:[L.pop,CREAM,L.seat[0],'#ff8fb0'][i%4]});ball(b,.026,.3*cos(a),.3*sin(a),-.03,L.metal[0])}disc(b,.06,.08,0,0,-.03,INK,{rx:PI/2})},(w,e)=>({rz:-e*PI*6})],
  [[0,1.54,-.1],(b,L)=>{b.slab([[-.05,.07],[.05,.07],[0,-.06]],.04,0,0,0,{c:'#ffd166'})},(w,e,s)=>({rz:.4*sin(s*22)*w})]]}
define('trytop_help',b=>{const L=LANDS.star
 mat(b,L)
 rod(b,[[0,.8,.08],[0,1.24,.05]],.04,L.metal[0]);disc(b,.2,.04,0,.82,.04,L.wall[1]);b.ball(.1,0,1.5,.08,{c:L.wall[2],detail:1});eyes(b,[[-.04,1.52,0],[.04,1.52,0]],.042)
 for(const s of[-1,1]){b.slab([[0,0],[s*.2,.12],[s*.36,.1],[s*.24,-.02]],.03,s*.08,1.46,.11,{c:L.pop});rod(b,[[s*.07,1.42,.1],[s*.34,1.3,.02],[s*.31,1.2,-.05]],.028,L.wall[2])}
 b.chamfer(.5,.14,.05,0,.9,-.2,{c:L.metal[0],r:.02});rod(b,[[0,.9,-.18],[0,.9,.06]],.024,L.metal[1])})

function part(group,name,build){
 const b=builder();build(b);const out=b.done(false),o=new T.Group();o.name=name;o.userData.plan=true
 for(const [k,m] of [['solid',solid],['glow',lit],['glass',glass]])if(out[k]){const q=new T.Mesh(out[k],m);q.name=name+' · '+k;q.userData.plan=true;q.userData.moving=true;o.add(q)}
 ctx.group(group).add(o);return o
}
export function tryIt(){
 const P=ctx.P
 for(const p of P.props){
  const [name,level,x,z,a=0]=p;if(!/^try(top)?_/.test(name))continue
  const top=name.startsWith('trytop'),key=name.slice(name.indexOf('_')+1),t=top?HELP:TOYS[key];if(!t)continue
  const L=LANDS[t.land],y=(ctx.D.levels[level]??0)+.05,movers=[];let first=null
  const add=([pivot,build,motion],n)=>{const o=part('moves'+level,'try '+key+' '+n,b=>build(b,L)),[px,py,pz]=pivot;first??=o
   // the stand's own right is (cos a, sin a) in the plan and its back (-sin a, cos a)
   movers.push(m=>{const dx=px+(m.x||0),dz=pz+(m.z||0),s=m.s??1
    o.position.set(x+dx*cos(a)-dz*sin(a),y+py+(m.y||0),-(z+dx*sin(a)+dz*cos(a)));o.rotation.set(m.rx||0,a+(m.ry||0),m.rz||0,'YXZ');o.scale.set(s,s*(m.sy??1),s)},)
   movers.at(-1).motion=motion}
  t.move.forEach(add)
  t.grips.forEach(([kind,gx,gy,gz],n)=>add([[gx,gy,gz],GRIP[kind].build,GRIP[kind].move],'grip'+n))
  const pose=s=>{const u=s<0?0:Math.min(1,s/2.4),w=s<0||u>=1?0:sin(PI*u),e=s<0?0:u*u*(3-2*u);for(const m of movers)m(m.motion(w,e,Math.max(0,s)))}
  pose(-1)
  let from=-9,now=0,live=false
  every(s=>{now=s;const d=s-from;if(d<0||d>2.6){if(live){live=false;pose(-1)}return}live=true;pose(d)})
  // the plate, lettered the way the land letters its names
  const [py,pz]=t.plate,v=voice(t.land,t.verb),bg=mix(L.wall[0],'#05060a',.45),w=top?.46:.57
  board({key:'try'+key,level,x,y,z,ang:a,p:{x:0,y:py,w,h:.13,z:pz},bg,px:460,draw:(g,W,H,letters)=>letters(g,v?v.say(t.verb):t.verb,W/2,H/2,H*.56,W*.93,CREAM,bg,bg,'center',v)})
  addTouchable({name:t.name,verb:t.verb,level,x,y,z,r:.45,h:1.6,mesh:first,act:()=>{from=now;cue(t.cue);return {title:t.name,text:t.say}}})
 }
 // the bathrooms: their basins, already built, four taps along each run
 const water=new T.MeshBasicMaterial({color:'#aee6ff'}),bead=new T.IcosahedronGeometry(.018,0)
 for(const i of ctx.D.items||[]){
  if(i.k!=='basins')continue
  const [bx,bz,w,d]=i.b,level=String(i.l),y=ctx.D.levels[level]+.05
  for(let n=0;n<3;n++){
   const x=bx+w*(n+.5)/3,z=bz+d/2,drops=new T.InstancedMesh(bead,water,7),m=new T.Matrix4();drops.name='tap water';drops.userData.moving=true;drops.userData.plan=true;drops.frustumCulled=false;drops.visible=false;ctx.group('moves'+level).add(drops)
   let from=-9,now=0
   every(s=>{now=s;const t=s-from;drops.visible=t>=0&&t<2.8;if(!drops.visible)return
    for(let k=0;k<7;k++){const u=(t*2.4+k/7)%1;m.makeTranslation(x+sin(k*9)*.012,y+1.14-u*u*.28,-z);drops.setMatrixAt(k,m)}drops.instanceMatrix.needsUpdate=true})
   addTouchable({name:'Washbasin',verb:'Wash your hands',level,x,y,z,r:.45,h:1.3,mesh:drops,act:()=>{from=now;cue('tap_foam');return {title:'Washbasin',text:'Soap, water, shake. Fresh hands.'}}})
  }
 }
}
