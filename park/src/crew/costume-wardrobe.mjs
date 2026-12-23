// The costume wall at the end of the rehearsal hall: four bulb-lit alcoves with a whole character waiting in each, a mirror
// between them, drawers below and hats on top.
import {fit} from '../style/walls.mjs'
import {mix,PI,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {crest} from '../props/guest-amenities.mjs'
const NAVY='#2c4560',INK='#1c1826',ORANGE='#ff9a52',POP='#ffd54a',PALE='#c9dde0',WARM='#ffe4a6',PLUM='#4a2347',ROSE='#a8446a'
const eye=(b,x,y,z,r,c='#1c1826')=>{b.ball(r,x,y,z,{c:'#fff8e8',detail:1});b.ball(r*.55,x,y,z-r*.62,{c,detail:0})}
// four invented characters: a moth conductor, a reef diver, a clockwork cook, a comet
const CAST=[
 b=>{b.lathe([[.5,0],[.42,.5],[.26,1.0],[.2,1.2]],0,0,0,{c:['#5a2f7a','#a766d8'],n:10});for(const s of[-1,1]){b.slab([[0,0],[s*.7,.35],[s*.62,-.4],[s*.2,-.75]],.05,0,1.05,.12,{c:['#ff9ac0','#ffd08a']});b.ball(.09,s*.42,1.0,.06,{c:POP,detail:0})}b.ball(.34,0,1.52,0,{c:['#7d4fae','#d1a0f2'],detail:1});for(const s of[-1,1]){eye(b,s*.17,1.58,-.26,.12,'#3a1a5a');b.bar([[s*.1,1.8,0],[s*.24,2.05,0],[s*.42,2.1,-.05]],.028,{c:'#5a2f7a',n:5});b.ball(.06,s*.44,2.1,-.05,{c:POP,glow:true,gem:1})}b.box(.05,.9,.05,.5,1.0,-.2,{c:PALE,rz:-.3})},
 b=>{b.lathe([[.36,0],[.4,.4],[.34,.95],[.22,1.15]],0,0,0,{c:['#0f5f68','#2fb8b0'],n:10});for(let i=0;i<4;i++)b.ring(.4-.03*i,.03,0,.25+i*.22,0,{c:POP,rx:PI/2,n:12,m:4});b.ball(.42,0,1.5,0,{c:'#a6f4ee',glass:true,detail:2});b.ball(.28,0,1.46,0,{c:['#ff7583','#ffb08a'],detail:1});for(const s of[-1,1]){eye(b,s*.12,1.54,-.23,.09,'#0f3f48');b.bar([[s*.34,.95,0],[s*.52,.6,-.05],[s*.44,.3,-.1]],.08,{c:'#1f8f90',n:6})}b.ring(.36,.06,0,1.18,0,{c:ORANGE,rx:PI/2,n:14});for(const k of[-1,0,1])b.slab([[-.05,0],[.05,0],[0,.26]],.05,k*.12,1.88,0,{c:'#ff7583',rz:-k*.4})},
 b=>{b.chamfer(.72,.86,.5,0,.5,0,{c:['#7a3d2a','#d2693f'],r:.1});b.cyl(.2,.06,0,.56,-.27,{c:POP,rx:PI/2,n:8});b.chamfer(.6,.44,.46,0,1.36,0,{c:['#c9a25a','#ffe0a0'],r:.1});for(const s of[-1,1]){eye(b,s*.14,1.4,-.24,.1);b.bar([[s*.36,.8,0],[s*.56,.62,-.06],[s*.5,.36,-.12]],.07,{c:PALE,n:6});b.cyl(.09,.06,s*.32,1.36,0,{c:ORANGE,rz:PI/2,n:8})}b.lathe([[.26,0],[.28,.1],[.4,.26],[.34,.42],[.001,.46]],0,1.58,0,{c:'#fff4ec',n:9});b.box(.3,.04,.03,0,1.2,-.24,{c:INK})},
 b=>{b.lathe([[.44,0],[.3,.55],[.24,1.05]],0,0,0,{c:['#1f2d6a','#5a7af0'],n:8});for(let i=0;i<9;i++)b.ball(.035,.3*cos(i*2.4),.2+i*.09,-.3+.02*i,{c:WARM,glow:true,gem:1});b.ball(.34,0,1.42,0,{c:['#ffb845','#fff0b0'],detail:1});for(let i=0;i<7;i++){const a=(i-3)*.42;b.slab([[-.1,.24],[.1,.24],[0,.78]],.06,0,1.42,.06,{c:i%2?ORANGE:'#ffd98a',rz:-a})}for(const s of[-1,1])eye(b,s*.14,1.46,-.28,.1,'#1f2d6a');b.slab([[-.5,-.9],[.5,-.9],[.24,0],[-.24,0]],.04,0,1.1,.2,{c:['#ff7583','#ffd08a']})}]
export function buildCostumeAlcoves({level='1',x,z,y=0,ang=0,W=9.4,H=5.2}){
 fit('costume|'+W,b=>{
   const n=4,bw=W/n
   b.box(W,H,.14,0,H/2,.12,{c:[PLUM,'#6e3a68']});b.chamfer(W,.42,.95,0,.21,-.3,{c:[INK,PLUM],r:.05});b.box(W,.06,1.0,0,.44,-.3,{c:ORANGE})
   for(let i=0;i<=n;i++){const u=-W/2+i*bw;b.chamfer(.24,H-.4,.6,Math.max(-W/2+.12,Math.min(W/2-.12,u)),(H-.4)/2,-.16,{c:[INK,ROSE],r:.05});b.ball(.12,Math.max(-W/2+.12,Math.min(W/2-.12,u)),3.45,-.5,{c:WARM,glow:true,detail:1})}
   for(let i=0;i<n;i++)b.at(-W/2+(i+.5)*bw,0,0,0,()=>{
     const w=bw-.3,r=w/2-.12,arch=[[-r,.46],[r,.46],[r,2.4]];for(let k=1;k<9;k++){const a=k*PI/9;arch.push([r*cos(a),2.4+r*.75*sin(a)])}arch.push([-r,2.4])
     b.slab(arch,.05,0,0,.03,{c:[['#1a1030','#2a4a6a'],['#0f2a34','#1f6a70'],['#2f1a14','#7a4a2a'],['#141a3a','#3a4a9a']][i]})
     for(let k=0;k<=12;k++){const a=k*PI/12;b.ball(.052,(r+.06)*cos(a),2.42+(r*.75+.06)*sin(a),-.03,{c:WARM,glow:true,gem:1})}for(const s of[-1,1])for(let k=0;k<6;k++)b.ball(.052,s*(r+.06),.72+k*.3,-.03,{c:WARM,glow:true,gem:1})
     b.cyl(.52,.12,0,.52,-.28,{c:[INK,NAVY],n:12});b.ring(.52,.025,0,.58,-.28,{c:POP,rx:PI/2,n:16,m:4});b.at(0,.58,-.26,(i-1.5)*-.12,()=>CAST[i](b))
     for(const s of[-1,1]){b.box(w/2-.06,.24,.05,s*w/4,.2,-.8,{c:[ROSE,'#d2693f']});b.ball(.035,s*w/4,.2,-.84,{c:POP,gem:1})}
     // hats on the shelf above
     b.box(bw,.07,.55,0,3.72,-.16,{c:ORANGE});const h=u=>b.at(u,3.76,-.18,0,()=>{});h(0)
     b.lathe([[.34,0],[.34,.04],[.2,.05],[.17,.34],[.001,.36]],-.55,3.76,-.18,{c:[NAVY,'#5a7af0'],n:9});b.lathe([[.24,0],[.2,.2],[.05,.5],[.001,.56]],.05,3.76,-.18,{c:[['#ff7583','#ffd08a'],['#4cb6b0','#c9f5e0'],['#ffd54a','#fff0b0'],['#8b6fd6','#e0c8ff']][i],n:8});b.ball(.07,.05,4.34,-.18,{c:POP,gem:1});b.ball(.21,.6,3.94,-.18,{c:['#86c95d','#d2563f','#fff4ec','#2fb8b0'][i],detail:1,s:[1,.8,1]});for(const s of[-1,1])b.bar([[.6+s*.1,4.06,-.18],[.6+s*.2,4.26,-.18]],.03,{c:INK,n:5})
   })
   b.box(W,.3,.5,0,H-.25,-.14,{c:[ROSE,PLUM],bevel:.06});b.box(W-.3,.05,.06,0,H-.44,-.4,{c:WARM,glow:true})
 },'crew',level,x,y,z,ang)
}
// ---- The wardrobe: every land's costumes on the rails, each land under its own sign, and the table where they are made.
const RAILS=[[44,['star','tide','pipe','dig']],[45.8,['yard','orchard','market','clock']],[47.6,['collect','midway','paper','cloud']]]
// One costume on a hanger. The rail is at 0 and everything hangs below it. cut 0 long coat, 1 bell dress, 2 cape and tunic.
export function buildCostume(b,L,cut,n){
 const M=L.metal[0],A=cut===1?L.wall[2]:cut?L.seat[0]:L.wall[1],D=mix(A,INK,.45),T=n%2?L.glow:L.pop,sleeve=(s,p,r,c,q)=>{b.bar(p.map(([x,y,z])=>[s*x,y,z]),r,{c,n:5,smooth:false});b.cyl(r*1.25,.06,s*p.at(-1)[0],p.at(-1)[1]+.02,p.at(-1)[2],{c:q,n:7})}
 b.bar([[0,.03,0],[.03,-.02,0],[0,-.07,0]],.012,{c:'#d9c08a',n:4});b.bar([[-.19,-.15,0],[0,-.07,0],[.19,-.15,0]],.018,{c:'#a8703f',n:4,smooth:false})
 if(cut===0){
   b.slab([[-.22,-.17],[-.08,-.11],[.08,-.11],[.22,-.17],[.16,-.56],[.26,-1.28],[-.26,-1.28],[-.16,-.56]],.17,0,0,0,{c:[D,A]})
   for(const s of[-1,1]){b.slab([[0,-.42],[s*.03,-.12],[s*.13,-.14],[s*.12,-.28]].map(p=>p),.03,0,0,-.1,{c:T});sleeve(s,[[.2,-.19,0],[.29,-.48,-.02],[.27,-.76,-.06]],.058,mix(A,INK,.12),M);b.ball(.085,s*.21,-.17,0,{c:M,detail:0,s:[1.1,.55,1.2]});for(let k=0;k<3;k++)b.ball(.021,s*.05,-.46-k*.11,-.1,{c:M,gem:1});b.box(.11,.03,.03,s*.13,-.74,-.1,{c:T})}
   b.box(.35,.05,.2,0,-.57,0,{c:M});b.slab([[-.262,-1.28],[.262,-1.28],[.252,-1.2],[-.252,-1.2]],.185,0,0,0,{c:T});b.box(.02,.64,.02,0,-.9,-.09,{c:D})
 }else if(cut===1){
   b.lathe([[.31,-1.24],[.27,-.98],[.2,-.74],[.12,-.54],[.155,-.3],[.09,-.13]],0,0,0,{c:[D,A],n:8,s:[1,1,.62]});for(const [r,h,c] of[[.315,-1.22,T],[.265,-.95,M],[.2,-.74,T]])b.ring(r,.024,0,h,0,{c,rx:PI/2,n:8,m:3,s:[1,.62,1]})
   b.box(.27,.06,.19,0,-.54,0,{c:M});b.slab([[-.1,0],[0,.03],[.1,0],[.06,-.13],[0,-.05],[-.06,-.13]],.03,.05,-.55,-.11,{c:T});for(const s of[-1,1]){b.ball(.095,s*.17,-.2,0,{c:mix(A,'#ffffff',.18),detail:0});sleeve(s,[[.2,-.25,0],[.24,-.46,-.03]],.036,A,T)}
   b.ring(.085,.022,0,-.13,0,{c:M,rx:PI/2,n:10,m:4});for(let k=0;k<5;k++)b.ball(.026,-.2+k*.1,-1.1+.03*(k%2),-.18,{c:L.glow,gem:1})
 }else{
   b.slab([[-.24,-.16],[.24,-.16],[.4,-1.16],[.2,-1.06],[0,-1.2],[-.2,-1.06],[-.4,-1.16]],.035,0,0,.09,{c:[mix(L.wall[0],INK,.1),L.wall[2]]})
   b.slab([[-.19,-.16],[-.07,-.11],[.07,-.11],[.19,-.16],[.16,-.52],[.21,-.86],[-.21,-.86],[-.16,-.52]],.15,0,0,-.02,{c:[D,A]});b.slab([[-.05,-.12],[.05,-.12],[.07,-.86],[-.07,-.86]],.02,0,0,-.1,{c:T})
   for(const s of[-1,1]){b.slab([[0,0],[s*.17,.05],[s*.22,-.07],[s*.05,-.09]],.16,s*.1,-.16,0,{c:M});for(let k=0;k<3;k++)b.ball(.024,s*(.17+.045*k),-.24,-.05,{c:L.glow,gem:1});sleeve(s,[[.2,-.2,0],[.27,-.46,-.03]],.055,mix(A,INK,.12),M)}
   b.box(.36,.055,.18,0,-.54,-.02,{c:M});b.cyl(.055,.03,0,-.54,-.12,{c:L.glow,rx:PI/2,n:8});b.at(0,-.33,-.115,0,()=>b.ball(.05,0,0,0,{c:M,gem:1}))
 }
}
const hat=(b,x,y,z,k,c,t)=>{if(k===0){b.lathe([[.2,0],[.2,.025],[.11,.04],[.12,.2],[.001,.21]],x,y,z,{c,n:10});b.ring(.115,.02,x,y+.06,z,{c:t,rx:PI/2,n:10,m:4})}else if(k===1){b.lathe([[.17,0],[.15,.05],[.03,.36],[.001,.4]],x,y,z,{c,n:9,rz:.12});b.ball(.045,x-.04,y+.4,z,{c:t,detail:0})}else if(k===2){b.lathe([[.15,0],[.17,.08],[.12,.17],[.001,.2]],x,y,z,{c,n:9});for(let i=0;i<5;i++)b.slab([[-.03,0],[.03,0],[0,.18]],.03,x+(i-2)*.055,y+.15,z,{c:t,rz:(2-i)*.25})}else{b.ball(.15,x,y+.1,z,{c,detail:1,s:[1.15,.9,1.1]});for(const s of[-1,1])b.ball(.09,x+s*.14,y+.05,z,{c:t,detail:0})}}
export function buildCostumeRails({level='1',y=0}){
 fit('wardrobe|rails',b=>{RAILS.forEach(([z,keys],r)=>{
   b.cyl(.032,6.9,-49.9,1.86,z,{c:'#e2b45c',rz:PI/2,n:8});for(const x of[-53.3,-49.9,-46.5]){b.cyl(.036,1.86,x,.93,z,{c:['#a8742f','#e2b45c'],n:8});b.box(.7,.05,.09,x,.05,z,{c:'#a8742f',ry:PI/2})}
   b.box(6.6,.05,.4,-49.9,.12,z,{c:[ '#6b3f5c','#8d5577']})
   keys.forEach((k,i)=>{const L=LANDS[k],x0=-53.15+i*1.66
     for(let j=0;j<2;j++)b.at(x0+.3+j*.74,1.84,z,(j-.5)*.24+(r%2?PI:0)+.28,()=>buildCostume(b,L,(j+i+r)%3,i+j))
     // the land's own sign stands on the rail; shoe boxes or boots below
     b.at(x0+.78,2.16,z,0,()=>{b.box(.05,.3,.04,0,-.16,0,{c:L.metal[1]});for(const f of[0,PI])b.at(0,.08,f?.03:-.03,f,()=>{b.cyl(.25,.05,0,0,0,{c:L.metal[0],rx:PI/2,n:16});b.cyl(.215,.06,0,0,0,{c:L.wall[0],rx:PI/2,n:12});if(!f===!(r%2))b.at(0,0,-.03,0,()=>crest(b,k,0,-.03,0,.72))})})
     for(let j=0;j<2;j++)if((i+j+r)%3){b.box(.36,.17,.28,x0+.3+j*.74,.235,z,{c:j%2?L.wall[1]:L.seat[0]});b.box(.37,.04,.29,x0+.3+j*.74,.32,z,{c:L.metal[0]})}else for(const s of[-1,1]){b.box(.09,.2,.1,x0+.3+j*.74+s*.08,.26,z+.03,{c:L.wall[0]});b.box(.1,.08,.2,x0+.3+j*.74+s*.08,.19,z-.03,{c:L.metal[1]})}
   })})},'crew',level,0,y,0,0)
 fit('wardrobe|table',b=>{
   // hat trees either side of the way in to costume care
   for(const [x,z,q] of[[-53.0,48.95,0],[-46.1,48.95,3]]){b.lathe([[.32,0],[.28,.05],[.05,.1],[.04,1.95],[.001,2.0]],x,0,z,{c:['#8a5b3a','#e2b45c'],n:9});for(let k=0;k<8;k++){const a=k*PI/2+(k>3?.8:0),h=k>3?.82:1.42,L=LANDS[Object.keys(LANDS)[(k+q)%12]];b.bar([[x,h-.12,z],[x+.26*cos(a),h,z+.26*sin(a)]],.02,{c:'#e2b45c',n:4});hat(b,x+.3*cos(a),h,z+.3*sin(a),(k+q)%4,[L.wall[0],L.wall[2]],L.glow)}hat(b,x,1.98,z,1,['#a8446a','#ff9ab8'],POP)}
   // sewing table: treadle, machine with a hand wheel, lamp, cloth running off the end, spools and a pin cushion
   b.at(-48,0,50.7,0,()=>{b.chamfer(2.5,.08,.95,0,.82,0,{c:['#a8703f','#e0a868'],r:.025});for(const s of[-1,1]){b.bar([[s*1.05,.78,-.35],[s*.92,.4,0],[s*1.08,.03,-.36]],.035,{c:ROSE,n:5});b.bar([[s*1.05,.78,.35],[s*.92,.4,0],[s*1.08,.03,.36]],.035,{c:ROSE,n:5})}b.ring(.24,.025,-.1,.38,0,{c:'#e2b45c',n:14});b.box(.6,.04,.34,-.1,.12,-.05,{c:INK,rx:.2});b.box(1.9,.04,.04,0,.4,0,{c:ROSE})
     b.box(.74,.07,.26,-.2,.9,0,{c:[INK,'#3a2348'],bevel:.02});b.box(.13,.34,.17,.08,1.08,0,{c:[PLUM,ROSE],bevel:.03});b.bar([[.1,1.24,0],[-.18,1.27,0],[-.42,1.2,0]],.075,{c:ROSE,n:7});b.box(.09,.24,.12,-.44,1.09,0,{c:[PLUM,ROSE],bevel:.02});b.box(.015,.14,.015,-.44,.97,0,{c:'#e8eef2'});b.cyl(.13,.04,.2,1.16,0,{c:'#e2b45c',rz:PI/2,n:14});b.cyl(.03,.09,-.04,1.36,0,{c:POP,n:7});for(const u of[-.3,-.1])b.ball(.025,u,1.24,-.08,{c:POP,gem:1})
     b.box(.9,.02,.5,-.78,.87,-.05,{c:'#2fb8b0'});b.box(.02,.5,.5,-1.25,.64,-.05,{c:['#1c7d80','#2fb8b0']});b.box(.3,.02,.52,-1.4,.4,-.05,{c:'#2fb8b0',rz:.3});b.box(.9,.022,.06,-.78,.872,-.28,{c:POP})
     b.lathe([[.1,0],[.03,.03],[.025,.42]],.98,.86,.28,{c:'#e2b45c',n:8});b.bar([[.98,1.27,.28],[.86,1.44,.12],[.62,1.38,-.02]],.02,{c:'#e2b45c',n:5});b.lathe([[.15,0],[.07,.13],[.03,.15]],.6,1.24,-.03,{c:'#a8446a',n:9});b.ball(.075,.6,1.25,-.03,{c:WARM,glow:true,detail:0})
     for(let k=0;k<6;k++)b.cyl(.036,.12,.5+k*.095,.92,-.32,{c:['#ff7583','#4cb6b0',POP,'#8b6fd6','#86c95d',ORANGE][k],n:7});b.ball(.075,.32,.9,-.3,{c:'#d2363c',detail:0,s:[1,.75,1]});for(let k=0;k<5;k++)b.ball(.013,.32+.05*cos(k*1.26),.96,-.3+.05*sin(k*1.26),{c:'#fff4da',gem:1})
     b.lathe([[.2,0],[.17,.08],[.17,.38],[.21,.42]],.1,.02,-.95,{c:['#1f6a6f','#4cb6b0'],n:9});b.cyl(.21,.05,.1,.46,-.95,{c:ORANGE,n:9})})
   // the form: a coat half made, one sleeve still missing, a tape round its neck
   b.at(-45.7,0,50.7,.7,()=>{b.lathe([[.26,0],[.2,.05],[.035,.1],[.03,.85]],0,0,0,{c:['#8a5b3a','#e2b45c'],n:8});b.lathe([[.14,.8],[.2,1.0],[.13,1.22],[.19,1.45],[.14,1.62],[.05,1.68],[.05,1.76],[.001,1.8]],0,0,0,{c:'#ead7c4',n:10,s:[1,1,.75]});b.slab([[-.24,1.6],[-.06,1.6],[-.04,.7],[-.34,.66],[-.17,1.2]],.32,0,0,0,{c:['#5a2f7a','#8b6fd6']});b.bar([[-.22,1.56,0],[-.36,1.3,-.03],[-.33,1.0,-.08]],.06,{c:'#8b6fd6',n:6});b.ball(.09,-.22,1.58,0,{c:POP,detail:0});for(const s of[-1,1])b.bar([[s*.03,1.68,-.06],[s*.1,1.5,-.17],[s*.12,1.2,-.16]],.014,{c:POP,n:4})})
   // three-way mirror with bulbs over a round step, on the west side
   b.at(-53.4,0,51.0,PI/2,()=>{for(const [u,a,v] of[[-.82,.5,-.16],[0,0,0],[.82,-.5,-.16]])b.at(u,0,v,a,()=>{const w=a?.72:.95,h=a?2.1:2.4;b.box(w,h,.08,0,h/2+.08,0,{c:['#a8742f','#e2b45c'],bevel:.02});b.box(w-.14,h-.16,.03,0,h/2+.08,-.045,{c:['#4a6a9a','#cfe6f4']});for(const q of[-.12,.02])b.slab([[-.03-.18,-.7],[.03-.18,-.7],[.03+.18,.7],[-.03+.18,.7]],.01,q,h/2+.1,-.065,{c:'#f2fbff'});for(let k=0;k<7;k++)for(const s of[-1,1])b.ball(.045,s*(w/2-.035),.35+k*(h-.45)/6.4,-.06,{c:WARM,glow:true,gem:1})})
     b.lathe([[.5,0],[.5,.1],[.46,.14],[.001,.14]],0,0,-.95,{c:[PLUM,ROSE],n:14});b.ring(.48,.02,0,.12,-.95,{c:'#e2b45c',rx:PI/2,n:18,m:4})})
 },'crew',level,0,y,0,0)
 // back of the costume lockers, seen from the show control side
 fit('wardrobe|back',b=>{const W=6.4
   b.box(W,2.25,.05,0,1.12,.02,{c:[PLUM,'#6e3a68']});for(let i=0;i<=5;i++)b.box(.1,2.25,.1,-W/2+.05+i*(W-.1)/5,1.12,-.02,{c:[INK,ROSE],bevel:.02});b.box(W,.12,.12,0,2.28,-.03,{c:'#e2b45c'});b.box(W,.2,.12,0,.1,-.03,{c:INK})
   b.box(W,.1,.24,0,2.62,-.05,{c:'#77818e'});for(const [k,c] of[ORANGE,'#7ef3ff',POP,'#86c95d'].entries())b.cyl(.026,W,0,2.69,-.13+k*.055,{c,rz:PI/2,n:5});for(const u of[-2.6,0,2.6])b.box(.06,.4,.06,u,2.46,0,{c:INK})
   // cork board with the running order, coats on hooks, folded stage maps in a pocket
   b.box(1.14,1.0,.04,-1.9,1.35,-.03,{c:'#b98a5a'});for(let k=0;k<9;k++)b.box(.26,.2+.05*(k%2),.012,-2.28+.36*(k%3),1.66-.3*(k/3|0),-.06,{c:['#fff4da','#ffd54a','#9fe8e0','#ffb0c4'][k%4],rz:(k%3-1)*.06});for(let k=0;k<9;k++)b.ball(.02,-2.28+.36*(k%3),1.75-.3*(k/3|0),-.075,{c:'#ff5f6e',gem:1})
   b.box(2.35,.1,.04,.55,1.92,-.03,{c:'#e0a868'});[['star',0],['paper',2],['orchard',0],['midway',1]].forEach(([k,c],i)=>{b.bar([[-.3+i*.56,1.92,-.05],[-.3+i*.56,1.94,-.16]],.018,{c:'#e2b45c',n:4});b.at(-.3+i*.56,1.9,-.17,(i-1.5)*.1,()=>buildCostume(b,LANDS[k],c,i))})
   b.box(1.05,.5,.16,2.52,.95,-.06,{c:['#1f6a6f','#4cb6b0'],bevel:.03});for(let k=0;k<5;k++)b.cyl(.04,.6,2.16+k*.18,1.24,-.06,{c:['#fff4da','#ffd9a0'][k%2],n:7,rz:(k-2)*.04});b.box(.96,.6,.04,2.52,1.86,-.03,{c:['#8a5b3a','#c79a66'],bevel:.01});for(let k=0;k<5;k++)b.box(.13,.2+.05*(k%2),.02,2.16+k*.18,1.88,-.06,{c:['#fff4da','#ff9ac0','#7ee0d4',POP,'#c98bff'][k],rz:.07*(k%3-1)});b.box(.8,.03,.05,2.52,2.2,-.06,{c:WARM,glow:true})
 },'crew',level,-53.03,y,39.2,-PI/2)
}
