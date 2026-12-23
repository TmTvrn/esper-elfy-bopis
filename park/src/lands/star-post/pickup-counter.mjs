// The Pickup counter, seen by a guest: a rail and a number to wait by, a bench, a table to try things on, a low ledge for
// small guests, a bell to call with; on top the card, stickers and ribbon; behind it an alcove for each size of order.
// Also the seat corner by the door arch, and the picture on the back of the first toy shelf.
import {mix,PI,sin,cos} from '../../core/prop-kit.mjs'
import {starPlate} from '../../core/star-plate.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {INK,TEAL,DEEP,CREAM,WARM,GOLD,DIM} from './palette.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const Y=.08, MINT='#5cf0e4', ROSE='#ff5c8a', PLUM='#4a3a72'
const GIFT=[ROSE,'#ffcf3a','#2fd6c4','#7a5cff','#ff8a3a','#5b7cff']
// A parcel standing on y, with ribbon and bow.
const parcel=(b,x,y,z,w,h,d,c,r=CREAM)=>{b.box(w,h,d,x,y+h/2,z,{c,bevel:.015});b.box(.035,h+.008,d+.008,x,y+h/2,z,{c:r});b.box(w+.008,h+.008,.035,x,y+h/2,z,{c:r});for(const s of [-1,1])b.ring(.04,.013,x+s*.04,y+h+.025,z,{c:r,n:8,m:4,ry:s*.5})}
function rail(b){
 // Lane rail between SCAN (north) and COLLECT (south), with the number board on its near end.
 const z=3.45
 for(const x of [5.55,6.35,7.15]){b.lathe([[.15,0],[.15,.03],[.05,.07],[.035,.9],[.06,.94]],x,Y,z,{c:[DIM,GOLD],n:10});b.ball(.055,x,Y+.99,z,{c:CREAM,detail:1})}
 for(const y of [.5,.86])b.bar([[5.55,Y+y,z],[6.35,Y+y,z],[7.15,Y+y,z]],.026,{c:y>.6?GOLD:TEAL,n:6,smooth:false});for(const x of [5.95,6.75]){starPlate(b,.13,x,Y+.68,z,{c:MINT,d:.03});b.ring(.15,.012,x,Y+.68,z,{c:GOLD,n:14,m:4})}
 b.cyl(.03,.75,5.55,Y+1.27,z,{c:GOLD,n:7})
 b.at(5.55,Y+1.98,z,0,()=>{b.chamfer(.18,.72,1.02,0,0,0,{c:[DEEP,TEAL],r:.04});for(const s of [-1,1]){b.box(.02,.6,.9,s*.09,0,0,{c:'#17122e'});b.box(.025,.02,.86,s*.095,.02,0,{c:MINT,glow:true})}b.box(.2,.05,1.08,0,.37,0,{c:GOLD,bevel:.015});b.box(.2,.05,1.08,0,-.37,0,{c:GOLD,bevel:.015})})
 // Feet on the floor show where to stand, one spot to a party.
 for(const [z0,c] of [[4.55,MINT],[2.3,'#ffb45a']])for(let i=0;i<3;i++){if(!i&&z0>3)continue;const x=7.65-i*.95;b.ring(.26,.02,x,Y+.012,z0,{c,rx:PI/2,n:18,m:4});for(const s of [-1,1])b.chamfer(.17,.012,.085,x+.02,Y+.012,z0+s*.075,{c:CREAM,r:.004})}
}
function counter(b){
 const top=Y+1.06
 b.at(8.4,Y,3.55,-PI/2,()=>{   // low ledge with a step, for small guests and for wheelchairs
   b.chamfer(1.05,.07,.36,0,.66,-.18,{c:GOLD,r:.02});b.chamfer(.98,.03,.31,0,.705,-.18,{c:'#3b2554',r:.01});for(const s of [-1,1])b.bar([[s*.44,.62,-.3],[s*.44,.42,-.12],[s*.44,.4,-.02]],.022,{c:DIM,n:5})
   b.lathe([[.055,0],[.055,.015],[.045,.05],[.014,.065]],.33,.72,-.2,{c:GOLD,n:10});b.ball(.013,.33,.795,-.2,{c:CREAM,detail:0});b.box(.2,.012,.14,-.05,.725,-.18,{c:'#123a5e',glow:true});starPlate(b,.07,-.36,.76,-.18,{c:WARM,glow:true})
 })
 b.at(8.72,top,4.95,-PI/2,()=>{   // call bell on a tile, a pen in its stand
   b.chamfer(.2,.02,.2,0,.01,0,{c:TEAL,r:.006});b.lathe([[.08,0],[.082,.015],[.07,.06],[.03,.085],[.012,.088]],0,.02,0,{c:['#c98b3a','#ffe08a'],n:14});b.ball(.017,0,.118,0,{c:CREAM,detail:1})
   b.lathe([[.035,0],[.03,.03],[.012,.04]],.24,0,.02,{c:DIM,n:8});b.bar([[.24,.04,.02],[.27,.2,.06]],.009,{c:ROSE,n:5})
 })
 b.at(8.76,top,3.05,-PI/2,()=>{   // thank-you cards, one opened, and a roll of star stickers
   for(let i=0;i<5;i++)b.box(.17,.006,.12,.0,.006+.007*i,0,{c:i%2?CREAM:'#ffd3dc',ry:.04*(i-2)});b.box(.16,.13,.008,-.24,.075,-.01,{c:'#ffd3dc',rx:-.2});b.box(.16,.13,.008,-.24,.075,.05,{c:CREAM,rx:.2});starPlate(b,.045,-.24,.08,-.03,{c:ROSE,rx:-.2,d:.01})
   b.at(.27,.1,.02,.3,()=>{b.ring(.07,.028,0,0,0,{c:CREAM,n:18,m:6});b.box(.2,.015,.1,0,-.09,0,{c:DIM});for(const s of [-1,1])b.box(.015,.12,.05,s*.0,-.03,s*.05,{c:GOLD});b.box(.055,.003,.24,0,-.075,-.17,{c:CREAM});for(let i=0;i<4;i++)b.at(0,-.071,-.09-.055*i,0,()=>starPlate(b,.022,0,0,0,{c:GIFT[i],rx:-PI/2,d:.004}))})
 })
 // Ribbon spools on a brass rod at the south end, with tails that hang over the crew side.
 b.at(8.9,top,1.72,-PI/2,()=>{for(const s of [-1,1]){b.box(.035,.42,.12,s*.4,.21,0,{c:GOLD,bevel:.01});b.ball(.03,s*.4,.44,0,{c:CREAM,detail:0})}b.cyl(.014,.84,0,.3,0,{c:DIM,n:6,rz:PI/2})
   for(let i=0;i<6;i++){const x=-.31+i*.124;b.cyl(.085+.012*(i%3),.07,x,.3,0,{c:GIFT[i],n:14,rz:PI/2});for(const s of [-1,1])b.cyl(.115,.008,x+s*.04,.3,0,{c:CREAM,n:14,rz:PI/2});b.bar([[x,.21,.03],[x+.01,.1,.07],[x-.015,.03,.05+.02*(i%2)]],.016,{c:mix(GIFT[i],'#ffffff',.2),n:4,seg:6})}})
}
function alcoves(b){
 // Over the hold racks, z 1.3 to 5.3: four lit alcoves, from an envelope to a rocking toy.
 b.at(11.34,Y,3.3,-PI/2,()=>{
   b.box(4.1,1.36,.05,0,2.86,.3,{c:PLUM});b.box(4.16,.08,.68,0,2.16,0,{c:GOLD,bevel:.02});b.box(4.16,.16,.72,0,3.6,0,{c:[DEEP,TEAL],bevel:.04});b.box(4.1,.03,.05,0,3.5,-.3,{c:WARM,glow:true})
   for(let i=0;i<=4;i++)b.box(.1,1.36,.62,-2.02+i*1.01,2.86,0,{c:i%4?TEAL:GOLD,bevel:.02});for(const x of [-1.6,2.02])b.box(.08,2.12,.1,x,1.06,.28,{c:DIM})   // the north leg stands in, so the way past the staff door stays wide
  
   for(let i=0;i<4;i++){const x=-1.515+i*1.01,P=[[-.455,0]];for(let k=0;k<=10;k++){const a=PI*k/10;P.push([-.455*cos(a),.0-.3+.3*sin(a)])}P.push([.455,0]);b.slab(P,.06,x,3.52,-.28,{c:[GOLD,DIM]});b.cyl(.13,.03,x,2.16,-.355,{c:CREAM,n:16,rx:PI/2})}
   // S, M, L, XL
   for(let j=0;j<3;j++)b.box(.4-.03*j,.03,.28,-1.6+.05*j,2.215+.032*j,-.02,{c:GIFT[j]});b.box(.24,.17,.012,-1.34,2.31,-.1,{c:CREAM,rx:-.2});starPlate(b,.04,-1.34,2.32,-.115,{c:ROSE,rx:-.2,d:.01});b.box(.9,.03,.5,-1.515,2.7,.02,{c:DIM});for(let i=0;i<4;i++)parcel(b,-1.83+i*.21,2.715,-.02,.15,.1+.03*(i%2),.15,GIFT[(i+2)%6])
   parcel(b,-.72,2.2,0,.36,.26,.3,GIFT[2]);parcel(b,-.3,2.2,.02,.3,.36,.3,GIFT[0]);parcel(b,-.7,2.46,.01,.28,.2,.26,GIFT[1],ROSE)
   parcel(b,.5,2.2,0,.68,.56,.42,GIFT[3],'#ffcf3a');parcel(b,.42,2.76,0,.36,.18,.3,GIFT[4])
   // XL: a rocking shell-snail with a tag, too big for any box
   b.at(1.515,2.2,-.02,0,()=>{for(const s of [-1,1])b.bar([[-.4,.12,s*.12],[-.2,.03,s*.12],[.2,.03,s*.12],[.4,.12,s*.12]],.022,{c:DIM,n:5});b.ball(.23,-.06,.38,0,{c:[TEAL,'#2fd6c4'],detail:1,s:[1.1,1,.7]});b.ring(.13,.03,-.06,.38,-.15,{c:GOLD,n:14,m:5});b.chamfer(.6,.13,.2,.02,.14,0,{c:'#ffb45a',r:.05});b.ball(.11,.32,.3,0,{c:'#ffb45a',detail:1});for(const s of [-1,1]){b.bar([[.32,.38,s*.05],[.36,.52,s*.07]],.014,{c:'#ffb45a',n:4});b.ball(.035,.36,.54,s*.07,{c:CREAM,detail:1})}b.bar([[-.08,.62,0],[-.06,.7,-.03],[0,.66,-.05]],.012,{c:ROSE,n:4});b.box(.12,.16,.01,.02,.56,-.17,{c:CREAM,rz:.2})})
 })
}
function tryit(b){
 // Try it here: a round table with a soft rim, a toy out of its box, and the empty box under it.
 b.at(4.95,Y,5.35,0,()=>{b.lathe([[.3,0],[.3,.04],[.08,.09],[.07,.62],[.3,.7]],0,0,0,{c:[DEEP,TEAL],n:14});b.lathe([[.44,.7],[.47,.73],[.44,.77],[.01,.77]],0,0,0,{c:GOLD,n:22});b.cyl(.41,.012,0,.776,0,{c:'#7a5cff',n:22});b.cyl(.018,.95,0,1.2,.35,{c:GOLD,n:6});b.box(.86,.22,.05,0,1.62,.35,{c:DEEP,bevel:.015});for(let i=0;i<8;i++)b.ball(.026,.445*cos(i*PI/4),.735,.445*sin(i*PI/4),{c:WARM,glow:true,detail:0})
   b.lathe([[.1,0],[.13,.03],[.12,.05],[.03,.07],[.03,.16],[.09,.22],[.1,.3],[.05,.38],[.01,.4]],.06,.78,.02,{c:[ROSE,'#ffb45a'],n:12});for(const s of [-1,1])b.slab([[0,0],[.16,.1],[.19,.0],[.05,-.05]],.014,s>0?.13:-.2,1.03,.02,{c:MINT,ry:s>0?0:.2});eyes(b,.06,1.06,-.08)
   b.bar([[-.12,.8,-.16],[-.2,.8,-.24],[-.27,.8,-.14]],.012,{c:CREAM,n:4});b.ring(.03,.01,-.28,.8,-.12,{c:GOLD,rx:PI/2,n:10,m:4});b.box(.32,.2,.26,.36,.1,.26,{c:'#ff8a3a',ry:.5});b.box(.3,.02,.24,.36,.205,.26,{c:'#8f3d1c',ry:.5});b.box(.3,.02,.2,.55,.24,.4,{c:'#ffb45a',ry:.5,rx:.8})
   for(let i=0;i<3;i++)b.cyl(.72-.02*i,.006,0,.006+.004*i,0,{c:['#4d3c8c','#5d4a9e',DEEP][i],n:20})})
}
const eyes=(b,x,y,z)=>{for(const s of [-1,1]){b.cyl(.026,.012,x+s*.036,y,z,{c:CREAM,n:9,rx:PI/2});b.cyl(.012,.012,x+s*.034,y,z-.008,{c:INK,n:7,rx:PI/2})}}
// ---------- the corner between the door arch and the shop window, x 3.95 to 6.55
function corner(b){
 b.at(5.25,Y,.6,PI,()=>{   // faces north; local x runs east to west
   const W=2.6;b.box(W,3.7,.1,0,1.85,.02,{c:[DEEP,TEAL]});b.box(W+.06,.12,.12,0,.06,-.02,{c:INK});b.box(W+.1,.1,.2,0,3.7,-.02,{c:GOLD,bevel:.025});b.box(W-.1,.028,.04,0,3.6,-.1,{c:WARM,glow:true})
   // buttoned back above the stools
   for(let i=0;i<5;i++){const x=-1.04+i*.52;b.chamfer(.49,.72,.1,x,1.05,-.07,{c:i%2?'#5a4596':'#7a5cc8',r:.04});b.ball(.022,x,1.05,-.135,{c:GOLD,detail:0})}b.box(W,.07,.16,0,1.46,-.06,{c:GOLD,bevel:.02});b.box(W,.07,.14,0,.65,-.05,{c:GOLD,bevel:.02})
   // a picture of the road at dusk: hills, the long way home, and one parcel under an arm
   b.at(-.36,.45,-.012,0,()=>{
   b.box(2.1,1.6,.05,0,2.5,-.04,{c:GOLD,bevel:.02});b.box(1.96,1.46,.02,0,2.5,-.075,{c:'#43256e'});b.box(1.96,.5,.012,0,2.35,-.086,{c:'#b8457e'});b.box(1.96,.3,.012,0,2.2,-.09,{c:'#ff8a5a'})
   b.cyl(.27,.012,.42,2.36,-.095,{c:WARM,glow:true,n:20,rx:PI/2});for(const [x,y,r,c] of [[-.62,2.0,.42,'#5a3a8a'],[.1,1.96,.36,'#4a2f7a'],[.68,1.98,.36,'#5a3a8a']])b.slab([[-r,-.2],[-r*.55,r*.35],[-.02,r*.6],[r*.5,r*.3],[r,-.2]],.015,x,y+.0,-.105,{c});b.box(1.96,.24,.015,0,1.89,-.115,{c:DEEP})
   b.slab([[-.16,-.12],[-.02,.12],[.04,.12],[.3,-.12]],.012,.05,1.89,-.125,{c:'#ffd98a'});for(let i=0;i<9;i++)starPlate(b,.03+.012*(i%3),-.85+i*.21,2.86+.12*sin(i*2.3)+.06,-.09,{c:CREAM,glow:i%2===0,d:.008})
   for(const [x,h,c] of [[-.44,.42,'#2fd6c4'],[-.2,.28,'#ffcf3a']]){b.lathe([[.11*h/.4,0],[.08*h/.4,h*.5],[.03,h*.66]],x,1.82,-.14,{c,n:8,s:[1,1,.4]});b.ball(.075*h/.4,x,1.82+h*.78,-.14,{c:mix(c,'#ffffff',.2),detail:1,s:[1,1,.5]})}b.box(.12,.09,.05,-.32,2.0,-.17,{c:ROSE});b.box(.02,.095,.052,-.32,2.0,-.17,{c:CREAM})},.82)
   {const s=-1;b.bar([[s*1.2,2.9,0],[s*1.2,3.0,-.2],[s*1.2,2.86,-.26]],.018,{c:GOLD,n:5});b.ball(.1,s*1.2,2.74,-.26,{c:WARM,glow:true,detail:1,s:[1,1.3,1]});b.lathe([[.15,2.76],[.13,2.85],[.05,2.92]],s*1.2,0,-.26,{c:[DIM,GOLD],n:10})}
 })
 // the inner face of the door arch: brass seams, a run of stars and small lamps, clear of the hull above
 const Z=.985,at=(a,w)=>[(4.45+w)*cos(a),.45+(3.98+w)*sin(a)]
 for(const s of [1,-1]){for(const w of [-.12,.62])b.bar(Array.from({length:14},(_,i)=>{const [x,y]=at(.05+i*.075,w);return [s*x,y,Z]}),.032,{c:GOLD,n:5,smooth:false})
  for(let i=0;i<7;i++){const [x,y]=at(.14+i*.14,.25);if(i%2)b.ball(.07,s*x,y,Z,{c:WARM,glow:true,detail:1,s:[1,1,.6]});else{starPlate(b,.2,s*x,y,Z,{c:[MINT,ROSE,'#ffcf3a',MINT][i/2],d:.04,rz:0});b.ball(.035,s*x,y,Z+.03,{c:CREAM,detail:0})}}}
}
// The hand-wash stand by the door shows its back to everyone who comes in: scales, a drop and two hands' worth of bubbles.
function washback(b){
 b.at(-4.4,Y,.375,0,()=>{b.chamfer(1.62,.92,.03,0,1.03,.0,{c:[DEEP,TEAL],r:.02});b.box(1.62,.05,.06,0,1.47,0,{c:GOLD,bevel:.015});b.box(1.62,.05,.06,0,.59,0,{c:GOLD,bevel:.015})
  for(let j=0;j<4;j++)for(let i=0;i<8;i++)b.slab([[-.1,.09],[.1,.09],[.09,-.02],[0,-.09],[-.09,-.02]],.014,-.72+i*.2+(j%2)*.04,.72+j*.1,-.02-.003*(4-j),{c:mix('#1c6f8c','#2fd6c4',(i*3+j*5)%7/7)})
  b.cyl(.24,.03,0,1.08,-.045,{c:INK,n:22,rx:PI/2});b.ring(.24,.022,0,1.08,-.06,{c:GOLD,n:22,m:5});b.slab([[0,.19],[.05,.09],[.11,-.03],[.08,-.13],[0,-.17],[-.08,-.13],[-.11,-.03],[-.05,.09]],.03,0,1.08,-.07,{c:MINT,glow:true})
  for(const [x,y,r] of [[-.55,1.27,.07],[-.4,1.15,.045],[-.64,1.12,.04],[.5,1.26,.06],[.64,1.14,.05],[.38,1.33,.035]]){b.ring(r,.012,x,y,-.05,{c:CREAM,n:14,m:4});b.ball(r*.22,x-r*.35,y+r*.35,-.055,{c:CREAM,detail:0})}})
}
// ---------- the back of the first toy shelf (x -7.15, z 1.5 to 6.4), which everybody sees on the way in
function fleet(b){
 b.at(-7.1,Y,3.92,PI/2,()=>{   // faces east; local x runs south to north
   const W=4.86,H=2.5;b.box(W,H,.05,0,H/2,.0,{c:'#2c1f5c'});b.box(W,.7,.02,0,1.15,-.03,{c:'#8a3f86'});b.box(W,.4,.02,0,.98,-.04,{c:'#ff8f6a'});b.box(W+.08,.12,.14,0,H,-.01,{c:GOLD,bevel:.03});b.box(W+.06,.1,.12,0,.05,-.02,{c:INK});for(const s of [-1,1])b.box(.1,H,.14,s*W/2,H/2,-.01,{c:GOLD,bevel:.03});b.box(W-.3,.026,.05,0,H-.12,-.06,{c:WARM,glow:true})
   b.cyl(.34,.02,1.5,1.62,-.045,{c:'#fff0b8',glow:true,n:22,rx:PI/2});b.ring(.42,.014,1.5,1.62,-.05,{c:GOLD,n:26,m:4});for(let i=0;i<22;i++)starPlate(b,.025+.02*(i%3),-2.2+i*.205,1.75+.42*((i*7)%10)/10,-.04,{c:CREAM,d:.01,glow:i%3===0})
   for(let k=0;k<4;k++){const P=[];for(let i=0;i<=24;i++){const u=-W/2+.08+(W-.16)*i/24;P.push([u,.82-k*.2+.05*sin(u*3.2+k*1.7)])}b.slab([...P,[W/2-.08,.1],[-W/2+.08,.1]],.03,0,0,-.05-.03*k,{c:['#2fa7b4','#2389a0','#1c6f8c','#175a78'][k]});b.bar(P.map(([x,y])=>[x,y,-.07-.03*k]),.014,{c:'#b8fff0',n:4,smooth:false,glow:k===0})}
   // five boats go out; the sixth keeps her lantern lit at the quay
   for(let i=0;i<6;i++){const last=i===5,x=last?1.95:-2.0+i*.74,y=last?.74:.86+.04*sin(i*2),s=last?1.15:.62+.07*i,c=['#ff5c8a','#ffcf3a','#2fd6c4','#ff8a3a','#b88aff','#b9633a'][i]
     b.slab([[-.32,.1],[.36,.13],[.24,-.1],[-.2,-.1]].map(p=>p.map(v=>v*s)),.07,x,y,-.1,{c:[mix(c,INK,.3),c]});b.box(.02,.62*s,.02,x,y+.36*s,-.1,{c:DIM});if(last){b.ball(.05,x,y+.72*s,-.1,{c:WARM,glow:true,detail:1});for(const u of [-.12,.1])b.cyl(.03,.02,x+u,y+.02,-.145,{c:MINT,glow:true,n:9,rx:PI/2})}else{b.slab([[.03,.1],[.03,.62],[.3,.14]].map(p=>p.map(v=>v*s)),.02,x,y,-.1,{c:CREAM});b.slab([[-.03,.12],[-.03,.54],[-.2,.16]].map(p=>p.map(v=>v*s)),.02,x,y,-.1,{c})}}
 })
}
export function buildPickupCounter(){
 addStillModel('Pickup · lane rail','props0',rail);addStillModel('Pickup · counter things','props0',counter);addStillModel('Pickup · size alcoves','props0',alcoves);addStillModel('Pickup · try it table','props0',tryit);addStillModel('Star Post · seat corner','props0',corner);addStillModel('Keel · wash stand back','props0',washback);addStillModel('Keel · the fleet','props0',fleet)
 ctx.group('props0');const {sign}=ctx
 for(const [x,a] of [[5.435,-PI/2],[5.665,PI/2]]){sign('NOW CALLING',x,Y+2.16,3.45,.78,.14,'#17122e',a,'#8ff5d8');sign('4471',x,Y+1.82,3.45,.7,.3,'#17122e',a,'#ffe39a')}
 ;['S','M','L','XL'].forEach((t,i)=>sign(t,10.965,Y+2.16,4.815-i*1.01,.2,.15,'#fff2d4',-PI/2,'#1b1633'))
 sign('SMALL GUESTS',8.375,Y+.52,3.55,.62,.09,'#0d4a54',-PI/2,'#ffe39a');for(const [z,a] of [[5.65,0],[5.75,PI]])sign('TRY IT HERE',4.95,Y+1.62,z,.8,.16,'#1b1633',a,'#ffe39a')
 sign('FIVE WENT OUT. THE SIXTH KEEPS THE LIGHT.',-7.02,Y+2.3,3.92,3.2,.15,'#2c1f5c',PI/2,'#ffe39a')
}
