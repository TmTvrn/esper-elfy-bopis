// First aid: a small warm room where a frightened child calms down. A low bed under a slow mobile, a painted friend with the
// same patch, a chair for whoever came along, and everything the crew needs along the two side walls.
// The room is x 14.12 to 17.68, z 2.62 to 7.55; the door is in the middle of the north side.
import {mix,PI,tau,sin,cos,place} from '../../core/prop-kit.mjs'
import {starPlate} from '../../core/star-plate.mjs'
import {INK,TEAL,DEEP,CREAM,WARM,GOLD,DIM} from './palette.mjs'
import {addStillModel,addMovingModel} from '../../core/place-model.mjs'
const Y=.08, MINT='#8ff5d8', PEACH='#ffb98a', ROSE='#ff6f91', SEA='#2fb7a8', LILAC='#8d7ad0'
const WOOD=['#9c6238','#d49a5c'], E=PI/2, W=-PI/2
// The park's own sign for first aid: a leaf-shaped drop with a small star in it.
const drop=(b,r,x,y,z,o={},st=CREAM)=>{const P=[];for(let i=0;i<=14;i++){const a=-PI*.78+PI*1.56*i/14;P.push([r*.72*sin(a),-r*.28-r*.72*cos(a)])}P.push([.16*r,.62*r],[0,r*1.02],[-.16*r,.62*r]);b.slab(P.reverse(),o.d||.03,x,y,z,o);starPlate(b,r*.36,x,y-r*.26,z-(o.d||.03)/2-.006,{c:st,d:.012,ry:o.ry||0})}
const eye=(b,r,x,y,z)=>{b.cyl(r,.03,x,y,z,{c:'#fffaf0',n:18,rx:PI/2});b.cyl(r*.6,.03,x+r*.12,y-r*.1,z-.012,{c:'#24476a',n:14,rx:PI/2});b.cyl(r*.34,.03,x+r*.12,y-r*.1,z-.022,{c:INK,n:12,rx:PI/2});b.cyl(r*.17,.03,x-r*.12,y+r*.22,z-.03,{c:'#ffffff',glow:true,n:8,rx:PI/2})}

function walls(b){
 // Two side walls and the inside of the front: round tiles below, a brass line, a soft evening above.
 const side=(x,ry)=>b.at(x,Y,5.08,ry,()=>{
   b.box(4.94,1.08,.03,0,.56,.0,{c:[DEEP,TEAL]});b.box(4.94,1.62,.03,0,1.99,0,{c:['#ffd9b4','#c79ad0']})
   for(let r=0;r<4;r++)for(let i=0;i<16;i++){const u=-2.31+i*.3+(r%2?.15:0);if(u<2.4)b.cyl(.168,.022,u,.27+r*.25,-.02-.004*(4-r),{c:[TEAL,'#1d8f92','#2a9d9a',SEA][(r*5+i*3)%4],n:9,rx:PI/2})}
   b.box(4.94,.16,.05,0,.08,-.03,{c:INK});b.box(4.94,.07,.1,0,1.17,-.03,{c:GOLD,bevel:.015});b.box(4.94,.05,.07,0,2.72,-.02,{c:GOLD,bevel:.012})
   for(let k=0;k<3;k++){const P=[[2.46,1.2]];P.push([-2.46,1.2]);for(let i=0;i<=22;i++){const u=-2.46+4.92*i/22;P.push([u,1.62-.13*k+.12*sin(u*1.7+k*2.1)+.05*sin(u*4+k)])}b.slab(P,.012,0,0,-.022-.012*k,{c:['#b58fcf','#7f9fd0','#58b7b4'][k]})}
   for(let i=0;i<9;i++)starPlate(b,.05+.03*(i%3),-2.15+i*.53,2.18+.3*sin(i*2.3),-.03,{c:i%3?CREAM:WARM,glow:i%3===0,d:.012})
 })
 side(14.14,E);side(17.66,W)
 b.at(15.9,Y,7.53,0,()=>{for(const s of [-1,1]){b.box(.94,1.08,.03,s*1.29,.56,0,{c:[DEEP,TEAL]});b.box(.94,1.62,.03,s*1.29,1.99,0,{c:['#ffd9b4','#c79ad0']});b.box(.94,.07,.08,s*1.29,1.17,-.03,{c:GOLD,bevel:.015})}
   b.box(1.66,.36,.03,0,2.62,0,{c:'#c79ad0'});for(let i=0;i<5;i++)starPlate(b,.08,-.6+i*.3,2.6,-.03,{c:i%2?CREAM:WARM,d:.015})
   // a wall of brave faces and drops, one sticker for everybody who was here
   b.box(.76,1.0,.03,-1.29,1.86,-.03,{c:INK,bevel:.01});b.box(.7,.94,.03,-1.29,1.86,-.04,{c:CREAM});for(let i=0;i<20;i++){const u=-1.55+.17*(i%4)+.03*sin(i*3),v=1.5+.18*(i/4|0)+.02*cos(i*5),c=[ROSE,SEA,LILAC,'#ffb845','#5b9cff'][i*3%5];if(i%3===0)starPlate(b,.07,u,v,-.062,{c,d:.012});else if(i%3===1)drop(b,.07,u,v,-.062,{c,d:.012});else b.cyl(.058,.012,u,v,-.062,{c,n:12,rx:PI/2})}
   // pegs with a very small rucksack
   b.box(.76,.08,.05,1.29,1.62,-.04,{c:WOOD,bevel:.012});for(let i=0;i<3;i++){b.cyl(.018,.1,1.04+.25*i,1.6,-.1,{c:GOLD,n:7,rx:PI/2});b.ball(.028,1.04+.25*i,1.6,-.155,{c:CREAM,detail:1})}
   b.at(1.29,1.28,-.17,0,()=>{b.chamfer(.27,.32,.14,0,0,0,{c:[ROSE,PEACH],r:.05});b.chamfer(.2,.13,.05,0,-.06,-.09,{c:'#ffcf5a',r:.02});eye(b,.03,-.05,.07,-.075);eye(b,.03,.05,.07,-.075);for(const s of [-1,1])b.lathe([[.03,0],[.02,.07],[.001,.1]],s*.09,.15,0,{c:ROSE,n:7});b.ring(.05,.012,0,.21,.02,{c:INK,n:10,m:4})})
 })
 // Ceiling: a round lamp like a moon with rays, and small stars.
 b.cyl(.62,.05,16.05,2.84,4.9,{c:GOLD,n:26});b.cyl(.54,.05,16.05,2.815,4.9,{c:'#fff3cf',glow:true,n:26});b.ring(.76,.025,16.05,2.82,4.9,{c:GOLD,n:28,m:5,rx:PI/2})
 for(let i=0;i<12;i++){const a=i*tau/12,r=.98+.1*(i%2);b.at(16.05+r*sin(a),2.84,4.9+r*cos(a),a,()=>b.chamfer(.06,.03,.24+.12*(i%2),0,0,0,{c:i%2?MINT:PEACH,r:.01}))}
}
function mural(b){
 // The south wall: evening hills, and a round soft one who looks over them at the bed. It wears the same patch.
 b.at(15.9,Y,2.64,PI,()=>{
   b.box(3.54,2.74,.03,0,1.4,0,{c:['#ffcf9a','#7b6fc4']})
   b.cyl(.5,.02,1.05,2.12,-.02,{c:'#ffe9b0',glow:true,n:26,rx:PI/2});b.ring(.6,.02,1.05,2.12,-.025,{c:WARM,n:28,m:4});b.cyl(.42,.02,1.2,2.2,-.03,{c:'#a08ad0',n:24,rx:PI/2})
   for(let i=0;i<15;i++){const u=-1.65+i*.24,v=2.3+.3*sin(i*1.9);if(Math.abs(u-1.05)>.6&&Math.abs(u+.15)>.7)starPlate(b,.035+.03*(i%3),u,v,-.025,{c:CREAM,glow:i%2===0,d:.012})}
   const hill=(c,y,a,f,z)=>{const P=[[1.76,.02],[-1.76,.02]];for(let i=0;i<=24;i++){const u=-1.76+3.52*i/24;P.push([u,y+a*sin(u*f+y*7)])}b.slab(P,.03,0,0,z,{c})}
   hill('#8a7fd2',1.5,.12,2.2,-.03);hill('#4f9fc0',1.28,.1,2.9,-.05)
   // the friend
   b.ball(1,-.15,1.42,-.05,{c:['#38c9b4','#9af0c8'],n:22,s:[.74,.8,.13]});b.ball(1,-.15,1.27,-.12,{c:'#d9ffe6',n:18,s:[.46,.46,.09]})
   for(const s of [-1,1]){b.bar([[-.15+s*.24,2.08,-.08],[-.15+s*.36,2.3,-.1],[-.15+s*.56,2.36,-.1]],t=>.05-.02*t,{c:'#38c9b4',n:7});b.ball(.075,-.15+s*.6,2.35,-.1,{c:WARM,glow:true,detail:1});b.bar([[-.15+s*.66,1.36,-.1],[-.15+s*.6,1.14,-.19],[-.15+s*.36,1.1,-.2]],t=>.1-.02*t,{c:'#38c9b4',n:8});eye(b,.125,-.15+s*.23,1.76,-.17);b.cyl(.07,.02,-.15+s*.46,1.56,-.15,{c:'#ff9fa8',n:12,rx:PI/2})}
   eye(b,.09,-.15,1.97,-.14);b.bar([[-.3,1.56,-.185],[-.15,1.49,-.2],[0,1.56,-.185]],.02,{c:INK,n:5})
   // the patch, a cream band with a drop on it
   b.at(.2,1.33,-.225,0,()=>{b.chamfer(.36,.17,.02,0,0,0,{c:CREAM,r:.008,rz:.5});drop(b,.075,0,.01,-.018,{c:ROSE,d:.012,rz:.5})})
   hill('#2f9a94',1.02,.09,2.4,-.24);hill(TEAL,.86,.07,3.6,-.27)
   for(let i=0;i<11;i++){const u=-1.6+i*.32,h=.12+.05*(i%3);b.bar([[u,.9,-.3],[u+.02,.98+h,-.3]],.01,{c:'#0f5a60',n:4});b.lathe([[.01,0],[.05,.03],[.045,.07],[.01,.1]],u+.02,.97+h,-.3,{c:[ROSE,PEACH,WARM][i%3],n:7,glow:i%3===2})}
   b.box(3.54,.05,.08,0,2.76,-.02,{c:GOLD,bevel:.012})
 })
}
function bed(b){
 // Low bed along the south wall, head to the west; one side is open to sit on.
 b.at(15.32,Y,3.4,PI,()=>{   // local x runs west, front looks north
   b.chamfer(2.12,.24,.86,0,.2,0,{c:WOOD,r:.03});b.box(2.0,.07,.76,0,.05,0,{c:INK})
   for(let i=0;i<3;i++){b.chamfer(.62,.17,.03,-.68+i*.68,.2,-.435,{c:['#e0ad70','#f0c890'],r:.012});b.ball(.028,-.68+i*.68,.2,-.465,{c:GOLD,detail:1})}
   b.chamfer(2.06,.17,.82,0,.4,0,{c:[CREAM,'#fffaf0'],r:.05});b.chamfer(1.3,.06,.88,-.38,.475,0,{c:['#3fb8ac','#7fe0cc'],r:.025});b.chamfer(.16,.075,.9,.3,.48,0,{c:CREAM,r:.03})
   for(let i=0;i<7;i++)for(const v of [-.24,.02,.28])if((i+(v>0))%2===0)starPlate(b,.055,-.93+i*.17,.509,v,{c:i%4?CREAM:WARM,rx:-PI/2,d:.006})
   b.chamfer(.42,.13,.62,.78,.54,.02,{c:[mix(PEACH,'#ffffff',.3),'#fff0e0'],r:.06});b.chamfer(.3,.1,.42,.76,.63,.06,{c:ROSE,r:.05,rz:.12})
   for(const s of [-1,1]){b.chamfer(.08,s>0?.95:.55,.92,s*1.08,s>0?.47:.28,0,{c:WOOD,r:.03});for(const v of [-.42,.42])b.ball(.055,s*1.08,s>0?.98:.6,v,{c:GOLD,detail:1})}
   b.bar([[1.02,.52,-.42],[1.02,.78,-.42],[.2,.78,-.42],[.2,.52,-.42]],.024,{c:GOLD,n:7,smooth:false});for(let i=0;i<4;i++)b.cyl(.012,.24,.36+i*.17,.66,-.42,{c:CREAM,n:5})
   // the toy that lives here, tucked in
   b.at(.42,.62,.22,.4,()=>{b.ball(.13,0,0,0,{c:[LILAC,'#c9b8ff'],n:10,s:[1,.95,.8]});eye(b,.028,-.045,.04,-.1);eye(b,.028,.045,.04,-.1);for(const s of [-1,1])b.ball(.05,s*.11,.1,0,{c:LILAC,detail:1});b.chamfer(.09,.045,.012,.02,-.04,-.108,{c:CREAM,r:.004,rz:-.4})})
 })
 // step up to the bed, with a star that glows
 b.at(15.72,Y,4.05,0,()=>{b.chamfer(.5,.16,.3,0,.09,0,{c:WOOD,r:.03});b.box(.44,.012,.24,0,.176,0,{c:SEA});starPlate(b,.09,0,.186,0,{c:WARM,glow:true,rx:-PI/2,d:.008})})
 // the same patch round the shin of the small guest who sits there
 b.at(15.72,Y+.06,3.62,PI,()=>{b.chamfer(.16,.15,.15,.09,.35,-.3,{c:CREAM,r:.02});drop(b,.05,.09,.36,-.383,{c:ROSE,d:.012})})
 // lamp on an arm from the west wall
 b.at(14.17,Y,3.72,E,()=>{b.chamfer(.13,.3,.05,0,1.42,-.02,{c:GOLD,r:.015});b.bar([[0,1.45,-.06],[.04,1.72,-.26],[-.03,1.62,-.56]],.02,{c:GOLD,n:6,smooth:false});b.ball(.035,.04,1.72,-.26,{c:CREAM,detail:1});b.at(-.03,1.56,-.6,0,()=>{b.lathe([[.03,.1],[.07,.07],[.15,-.05],[.16,-.06]],0,0,0,{c:[SEA,TEAL],n:14});b.cyl(.135,.02,0,-.05,0,{c:'#fff3cf',glow:true,n:14})})})
 // curtain rail round the bed; the curtain is drawn back to the wall
 b.bar([[14.16,Y+2.36,4.42],[16.4,Y+2.36,4.42],[16.72,Y+2.36,4.1],[16.72,Y+2.36,2.7]],.018,{c:GOLD,n:6,smooth:false});for(const [x,z] of [[15.4,4.42],[16.72,3.5]])b.cyl(.01,.42,x,Y+2.57,z,{c:GOLD,n:5})
 for(let i=0;i<9;i++){const x=14.2+i*.066,z=4.42+.045*(i%2?1:-1);b.lathe([[.052,0],[.06,.25],[.036,1.0],[.05,1.5],[.034,2.12]],x,Y+.2,z,{c:i%2?['#ff9f8f','#ffd0b0']:['#ff7f86','#ffbfa0'],n:6});b.ring(.026,.007,x,Y+2.36,4.42,{c:CREAM,n:8,m:4,ry:PI/2})}
 b.bar([[14.17,Y+1.2,4.5],[14.5,Y+1.14,4.54],[14.8,Y+1.2,4.42]],.022,{c:GOLD,n:6})
}
function west(b){
 // Hand basin with a round mirror; towels and a lidded can beside it.
 b.at(14.18,Y,5.55,E,()=>{
   b.chamfer(.96,.62,.4,0,.34,-.2,{c:WOOD,r:.03});for(const s of [-1,1]){b.chamfer(.42,.48,.03,s*.23,.34,-.41,{c:['#e0ad70','#f0c890'],r:.012});b.ball(.025,s*.06,.42,-.44,{c:GOLD,detail:1})}
   b.chamfer(1.04,.06,.48,0,.69,-.21,{c:CREAM,r:.02});b.lathe([[.1,-.02],[.2,.03],[.26,.12],[.25,.14],[.17,.05],[.001,.03]],0,.72,-.24,{c:['#bfeee2','#ffffff'],n:18});b.cyl(.2,.01,0,.79,-.24,{c:'#7fe8f0',glow:true,n:16})
   b.bar([[0,.72,-.03],[0,1.04,-.03],[0,1.07,-.16],[0,.98,-.2]],.02,{c:GOLD,n:7});for(const s of [-1,1])b.ball(.03,s*.1,.77,-.06,{c:s<0?ROSE:'#5b9cff',detail:1})
   b.cyl(.36,.03,0,1.72,-.03,{c:'#b9e6ee',n:26,rx:PI/2});b.ring(.37,.035,0,1.72,-.05,{c:GOLD,n:26,m:6});b.ring(.43,.014,0,1.72,-.035,{c:'#fff3cf',glow:true,n:28,m:4});for(const s of [-.12,.02])b.box(.03,.4,.008,s,1.74,-.05,{c:'#e8fbff',rz:-.6})
   b.lathe([[.045,0],[.05,.08],[.02,.12],[.015,.16]],.36,.72,-.2,{c:[ROSE,PEACH],n:9});b.chamfer(.09,.025,.03,.36,.89,-.22,{c:GOLD,r:.006});for(let i=0;i<4;i++)b.chamfer(.2,.045,.15,-.37,.745+i*.047,-.2,{c:[CREAM,'#ffc9b0','#9fe8d8'][i%3],r:.018})
 })
 b.at(14.42,Y,6.42,E,()=>{b.lathe([[.16,0],[.18,.04],[.16,.42],[.17,.44]],0,0,0,{c:[TEAL,SEA],n:14});b.lathe([[.18,.44],[.15,.52],[.03,.56]],0,0,0,{c:GOLD,n:14});b.chamfer(.12,.03,.1,0,.05,-.2,{c:INK,r:.01});drop(b,.07,0,.27,-.18,{c:CREAM,d:.02},SEA)})
 // measuring post for small and tall, three ears included
 b.at(14.17,Y,6.95,E,()=>{b.chamfer(.24,1.5,.03,0,1.42-.35,-.05,{c:[ROSE,WARM],r:.01});for(let i=0;i<13;i++)b.box(i%3?.07:.14,.012,.01,.05,.42+i*.11,-.07,{c:INK});b.chamfer(.36,.05,.16,0,1.35,-.12,{c:SEA,r:.02})})
}
function east(b){
 // Glass cabinet with neat boxes, each with its picture; the lamp inside makes it the second thing you see.
 b.at(17.64,Y,5.2,W,()=>{
   b.chamfer(1.36,.7,.42,0,.4,-.21,{c:[DEEP,TEAL],r:.03});b.box(1.3,.08,.36,0,.05,-.2,{c:INK});for(let i=0;i<3;i++){b.chamfer(.4,.52,.03,-.44+i*.44,.4,-.43,{c:[TEAL,'#1d8f92'],r:.012});b.box(.14,.022,.03,-.44+i*.44,.56,-.46,{c:GOLD})}
   b.chamfer(1.44,.05,.48,0,.78,-.22,{c:CREAM,r:.015})
   b.box(1.3,1.34,.03,0,1.5,-.03,{c:['#fff0c8','#ffe0a8'],glow:true});for(const s of [-1,1])b.chamfer(.06,1.42,.34,s*.67,1.51,-.18,{c:[GOLD,DIM],r:.015});b.chamfer(1.44,.1,.38,0,2.24,-.18,{c:GOLD,r:.03});for(let i=0;i<5;i++)starPlate(b,.06,-.5+i*.25,2.24,-.38,{c:CREAM,d:.015})
   const pic=[ROSE,SEA,LILAC,'#ffb845','#5b9cff',PEACH]
   for(let r=0;r<3;r++){b.box(1.28,.025,.28,0,.98+r*.42,-.17,{c:DIM});for(let i=0;i<5;i++){const h=.2+.07*((i*3+r)%3),u=-.5+i*.25,c=pic[(i*2+r*3)%6];if((i+r)%4===3){b.lathe([[.07,0],[.08,.03],[.075,.17],[.05,.2]],u,.995+r*.42,-.17,{c:[c,mix(c,'#ffffff',.4)],n:10});b.cyl(.055,.05,u,1.22+r*.42,-.17,{c:CREAM,n:10})}
     else{b.chamfer(.19,h,.2,u,.995+r*.42+h/2,-.16,{c:[c,mix(c,'#ffffff',.25)],r:.012});b.box(.13,.1,.008,u,.995+r*.42+h/2,-.265,{c:CREAM});if(i%2)drop(b,.036,u,1+r*.42+h/2,-.272,{c,d:.008});else starPlate(b,.04,u,.995+r*.42+h/2,-.272,{c,d:.008})}}}
   for(const s of [-1,1]){b.box(.6,1.28,.012,s*.315,1.5,-.35,{c:'#d9fff4',glass:true});for(const v of [-1,1]){b.box(.62,.035,.03,s*.315,1.5+v*.64,-.35,{c:GOLD});b.box(.035,1.28,.03,s*.315+v*.295,1.5,-.35,{c:GOLD})}b.box(.02,.2,.03,s*.05,1.45,-.385,{c:CREAM})}
 })
 // small refrigerator for the cool packs; on it a jar of stickers and a bell
 b.at(17.62,Y,6.45,W,()=>{
   b.chamfer(.62,.84,.5,0,.46,-.25,{c:['#7fd8d0','#c8fff0'],r:.07});for(const s of [-1,1])b.cyl(.03,.06,s*.22,.03,-.3,{c:INK,n:7});b.cyl(.2,.03,0,.52,-.505,{c:'#d6fbff',glow:true,n:20,rx:PI/2});b.ring(.21,.028,0,.52,-.515,{c:GOLD,n:22,m:6});b.chamfer(.03,.24,.04,-.25,.52,-.53,{c:GOLD,r:.01})
   for(let i=0;i<3;i++)b.chamfer(.1,.055,.012,-.08+.08*i,.45+.07*(i%2),-.525,{c:['#4f9be8','#7fc6ff','#3a78c8'][i],r:.01,rz:.2*(i-1)});b.lathe([[.04,-.02],[.04,.02]],.22,.78,-.5,{c:MINT,glow:true,n:6,rx:PI/2})
   b.lathe([[.1,0],[.13,.03],[.14,.2],[.1,.25],[.1,.27]],.1,.89,-.24,{c:'#d9fff4',n:14,glass:true});for(let i=0;i<14;i++){const a=i*2.4,r=.075*((i%3)/2);b.at(.1+r*cos(a),.93+.014*i,-.24+r*sin(a),a,()=>starPlate(b,.038,0,0,0,{c:[ROSE,WARM,SEA,LILAC,'#ffb845'][i%5],rx:-1.1,d:.008}))}b.lathe([[.11,.0],[.115,.04],[.04,.07],[.03,.11],[.001,.12]],.1,1.16,-.24,{c:ROSE,n:12})
   b.lathe([[.06,0],[.062,.012],[.052,.045],[.01,.065]],-.18,.89,-.3,{c:GOLD,n:12});b.ball(.013,-.18,.965,-.3,{c:CREAM,detail:0})
 })
 // chair for whoever came along: low, round, with a blanket over the arm
 b.at(17.18,Y,3.25,-2.3,()=>{b.lathe([[.3,.06],[.36,.1],[.37,.34],[.34,.38]],0,0,0,{c:['#7a5fc0',LILAC],n:16,s:[1,1,.92]});b.chamfer(.54,.12,.5,0,.42,-.05,{c:['#b7a4ec','#d9ccff'],r:.05})
   for(let i=0;i<7;i++){const a=(i-3)*.42,r=.34;b.at(r*sin(a),0,r*cos(a)*.95,a,()=>b.chamfer(.17,.52-.035*Math.abs(i-3),.12,0,.62-.02*Math.abs(i-3),0,{c:['#7a5fc0','#a48fe0'],r:.05}))}
   b.chamfer(.13,.05,.32,.36,.75,-.0,{c:WARM,r:.02});b.chamfer(.03,.3,.3,.43,.6,-.0,{c:[ROSE,WARM],r:.01});for(const [x,z] of [[-.22,-.2],[.22,-.2],[0,.24]])b.cyl(.03,.08,x,.04,z,{c:GOLD,n:7})})
 // side table with a mug for the grown-up and a picture book
 b.at(17.42,Y,4.12,W,()=>{b.lathe([[.14,0],[.15,.02],[.03,.05],[.025,.46],[.19,.5],[.19,.53],[.001,.53]],0,0,0,{c:WOOD,n:14});b.lathe([[.035,0],[.045,.02],[.045,.09],[.036,.09],[.034,.03]],-.07,.53,-.03,{c:[SEA,MINT],n:10});b.chamfer(.17,.025,.13,.06,.545,.02,{c:ROSE,r:.006,ry:.3})})
 // stool on wheels
 b.at(15.18,Y,4.92,0,()=>{for(let i=0;i<5;i++){const a=i*tau/5;b.bar([[0,.12,0],[.2*cos(a),.07,.2*sin(a)]],.02,{c:GOLD,n:5});b.ball(.032,.21*cos(a),.035,.21*sin(a),{c:INK,detail:1})}b.cyl(.025,.34,0,.27,0,{c:GOLD,n:8});b.lathe([[.17,0],[.2,.03],[.19,.09],[.001,.1]],0,.43,0,{c:[ROSE,PEACH],n:16})})
 // rug with a path of drops from the door to the bed
 b.cyl(.72,.014,15.9,Y+.012,5.1,{c:'#e98f7f',n:28});b.cyl(.6,.016,15.9,Y+.014,5.1,{c:'#ffd9b4',n:28});b.cyl(.3,.018,15.9,Y+.016,5.1,{c:SEA,n:22});for(let i=0;i<10;i++){const a=i*tau/10;starPlate(b,.09,15.9+.46*cos(a),Y+.03,5.1+.46*sin(a),{c:i%2?ROSE:LILAC,rx:-PI/2,d:.006})}
}
// Five small things that go round over the bed.
function mobile(b){
 b.ring(.36,.016,0,0,0,{c:GOLD,n:24,m:5,rx:PI/2});for(let i=0;i<2;i++)b.box(i?.02:.72,.016,i?.72:.02,0,0,0,{c:GOLD});b.ball(.05,0,.02,0,{c:CREAM,detail:1})
 for(let i=0;i<5;i++){const a=i*tau/5,l=.2+.08*(i%3),x=.36*cos(a),z=.36*sin(a);b.cyl(.004,l,x,-l/2,z,{c:CREAM,n:4});b.at(x,-l-.08,z,-a,()=>{
   if(i===0)drop(b,.12,0,0,0,{c:ROSE,d:.04});else if(i===1){b.lathe([[.001,-.05],[.08,-.03],[.13,.02],[.12,.03]],0,0,0,{c:[SEA,MINT],n:10,s:[1,1,.6]});b.slab([[0,.02],[.1,.05],[0,.19]],.012,0,0,0,{c:CREAM})}
   else if(i===2)starPlate(b,.13,0,0,0,{c:WARM,glow:true,d:.04});else if(i===3){b.ball(.09,0,0,0,{c:[LILAC,'#d9ccff'],n:10});b.ring(.14,.014,0,0,0,{c:GOLD,n:16,m:4,rx:1.2})}else for(let k=0;k<3;k++)b.ball(.06+.02*(k===1),-.07+.07*k,.012*(k===1),0,{c:'#ffffff',detail:1})})}
}
export function buildFirstAidRoom(){
 addStillModel('First aid · walls','props0',walls);addStillModel('First aid · mural','props0',mural);addStillModel('First aid · bed','props0',bed);addStillModel('First aid · room','props0',b=>{west(b);east(b)})
 addStillModel('First aid · mobile hook','props0',b=>{b.cyl(.012,.36,15.1,Y+2.6,3.45,{c:GOLD,n:5});b.cyl(.06,.02,15.1,Y+2.77,3.45,{c:GOLD,n:10})})
 addMovingModel('First aid · mobile','props0',[15.1,Y+2.42,3.45],mobile,(o,t)=>{o.rotation.y=t*.22})
 // the patient on the edge of the bed, and the one who came along
 place('guest_frill_child_sit','0',15.72,Y+.06,3.62,PI,1,'#ffb845');place('guest_frill_adult_sit','0',17.12,Y+.02,3.32,-2.3+0,1,'#3a5fd0')
}
