// The laundry below the crew wing. Dirty comes down the chute in the west, is sorted into three nets and washed; clean is
// dried, pressed, folded and leaves in the east. The two ways are painted on the floor and never cross.
import * as T from 'three'
import {ctx,V} from '../../core/scene-context.mjs'
import {fit} from '../../style/walls.mjs'
import {LANDS} from '../../style/lands.mjs'
import {builder,solid,mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
import {every} from '../../core/clock.mjs'
import {costume} from '../costume-wardrobe.mjs'
const NAVY='#2c4560',BLUE='#5d7f9a',INK='#1c1826',ORANGE='#ff9a52',POP='#ffd54a',PALE='#c9dde0',STEEL='#b7bfc7',STEEL2='#77818e',WARM='#ffe4a6',CREAM='#fff4da',WOOD='#e0a868',WOOD2='#a8703f',TEAL='#4cb6b0',TEAL2='#1f6a6f',PINK='#ff7583',LILAC='#8b6fd6',BRASS='#e2b45c',MINT='#7dffc0',ROSE='#a8446a'
const SET=[TEAL,PINK,POP,LILAC,ORANGE,'#86c95d',CREAM,'#5a7af0'],W_=-PI/2,E_=PI/2
const rnd=n=>{const s=sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)}
const T1=(g,t,x,y,s,c,al='left',w='900')=>{g.fillStyle=c;g.font=`${w} ${s}px Inter, Arial, sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y)}
const F=.075                                     // floor paint starts here, everything stands on it
const MX=-66.72,MZ=39.62,COL=1.52,ROW=[.86,2.12]  // the machine wall: middle, front face, pitch, heights of the round doors
const doors=[];for(let r=0;r<2;r++)for(let k=0;k<4;k++)doors.push({x:MX+(k-1.5)*COL,h:ROW[r],wet:k<2,k,r})
// One machine front, middle of its door at 0,0; front face at z 0.
function front(b,q,i){
 const c=q.wet?TEAL:ORANGE,d=q.wet?TEAL2:'#a8502a'
 b.chamfer(1.44,1.2,.14,0,0,-.02,{c:q.wet?['#a9d6d6','#e4f6f2']:['#efc79a','#fff0d2'],r:.05})
 b.cyl(.5,.02,0,0,-.1,{c:q.wet?['#1a5a70','#8fe6f0']:['#c4581e','#ffd27a'],rx:PI/2,n:22,glow:true})
 for(let k=0;k<3;k++)b.box(.05,.4,.05,.3*sin(k*tau/3),.3*cos(k*tau/3),-.12,{c:q.wet?'#bfeef0':'#ffdf9a',rz:-k*tau/3})
 b.ring(.54,.1,0,0,-.2,{c:STEEL,n:26,m:8});b.ring(.56,.045,0,0,-.3,{c,n:26,m:6});
 b.chamfer(.1,.3,.1,.62,0,-.24,{c:d,r:.03});b.box(.12,.12,.12,-.6,0,-.2,{c:STEEL2,bevel:.02})
 for(let k=0;k<3;k++)b.tri([-.3+k*.05,.3-k*.03,-.345],[-.24+k*.05,.33-k*.03,-.345],[-.34+k*.05,.08,-.345],{c:'#ffffff',glass:true})
 // controls over the door: soap drawer, dial, three lamps
 b.box(.34,.1,.05,-.48,.53,-.11,{c:d,bevel:.015});b.box(.14,.02,.03,-.48,.53,-.145,{c:STEEL});b.cyl(.06,.05,.62,.52,-.12,{c:INK,rx:PI/2,n:12});b.box(.015,.06,.02,.62,.54,-.15,{c:POP})
 for(let k=0;k<3;k++)b.ball(.024,.36+k*.075,.535,-.1,{c:k<=i%3?(q.wet?MINT:'#ffcf6a'):'#4a5568',glow:k<=i%3,gem:1})
}
const folded=(b,x,y,z,n,s,seed)=>{for(let i=0;i<n;i++){const c=SET[Math.floor(rnd(seed+i*3)*8)];b.chamfer(.42*s,.075,.34*s,x+.015*sin(i*2+seed),y+.04+i*.08,z,{c:[mix(c,INK,.22),c],r:.03,ry:.05*sin(seed+i)});b.box(.06,.078,.345*s,x+.1*s,y+.041+i*.08,z-.002,{c:mix(c,'#ffffff',.55)})}}
export function laundry({level='B',y=0}){
 // ---- floor: aqua tiles, the dirty way in lilac dots, the clean way in mint arrows
 fit('laun|floor',b=>{b.box(6.4,.05,10,-66.8,F-.025,36,{c:'#5fa0a6'})
   for(let i=0;i<8;i++)for(let j=0;j<13;j++)if((i+j)%2)b.box(.76,.006,.74,-69.6+i*.8,F+.004,31.4+j*.767,{c:(i*7+j*3)%5?'#6fb0b4':'#7dbdbd'})
   const way=(p,c,w)=>{for(let i=1;i<p.length;i++){const [ax,az]=p[i-1],[x,z]=p[i],L=Math.hypot(x-ax,z-az);b.box(Math.abs(x-ax)+w,.006,Math.abs(z-az)+w,(x+ax)/2,F+.012+i*.0021,(z+az)/2,{c})}}
   way([[-68.35,32.4],[-68.35,38.75],[-67.0,38.75]],LILAC,.34);for(let i=0;i<9;i++)b.cyl(.09,.006,-68.35,F+.026,32.7+i*.7,{c:CREAM,n:12})
   way([[-65.6,38.75],[-64.72,38.75],[-64.72,31.32]],'#3fcf9a',.34);for(let i=0;i<8;i++)b.slab([[0,-.16],[.13,.08],[0,.02],[-.13,.08]],.006,-64.72,F+.026,37.9-i*.88,{c:CREAM,rx:-PI/2})
   for(const [x,w,c] of[[-66.72,.9,CREAM]])b.box(w,.006,.34,x,F+.012,38.75,{c})
   for(const [x,z,w,d] of[[-66.8,31.04,6.4,.1],[-69.95,36,.1,10]])b.box(w,.008,d,x,F+.014,z,{c:POP})
 },'under',level,0,y,0,0,false)
 // ---- the wall of drums
 fit('laun|drums',b=>b.at(MX,F,MZ,0,()=>{b.box(6.3,2.94,1.15,0,1.47,.64,{c:[INK,NAVY]});b.box(6.34,.14,.2,0,.07,0,{c:INK});b.chamfer(6.5,.3,.5,0,3.02,.12,{c:[NAVY,BLUE],r:.05});b.box(6.3,.04,.06,0,2.86,-.13,{c:WARM,glow:true})
   for(const u of[-3.12,0,3.12])b.box(.14,2.8,.16,u,1.46,-.03,{c:u?ORANGE:POP,bevel:.03});doors.forEach((q,i)=>b.at(q.x-MX,q.h-F,0,0,()=>front(b,q,i)))
   // supply pipes, a lint door, the rolling step for the upper row
   for(let i=0;i<4;i++)b.bar([[-2.9+i*.12,3.1,.2],[-2.9+i*.12,3.5,.2]],.04,{c:i%2?'#4f8fd0':PINK,n:6});b.bar([[2.3,3.1,.2],[2.3,3.36,.2],[2.9,3.4,.2]],.13,{c:STEEL,n:8})
 }),'under',level,0,y,0,0,false)
 board({key:'laundrums',level,x:MX,y:y+F,z:MZ,ang:0,p:{x:0,y:3.02,w:6.2,h:.22,z:-.15},bg:NAVY,px:200,draw:(g,W,H)=>{T1(g,'WASH  ·  cool',W*.25,H*.54,H*.74,'#9ff3f0','center');T1(g,'DRY  ·  warm',W*.75,H*.54,H*.74,'#ffd08a','center')}})
 // ---- west: the chute, the heap, three nets, the odd sock board, soap
 fit('laun|west',b=>{
   b.at(-69.4,F,32.3,E_,()=>{b.cyl(.34,1.75,0,2.95,.02,{c:[STEEL2,STEEL],n:14});b.box(1.25,.38,.06,0,2.62,-.51,{c:INK,bevel:.02});for(const s of[-1,1])b.box(.05,.05,.5,s*.4,2.7,-.28,{c:STEEL2});for(const h of[2.3,2.95,3.6])b.ring(.37,.04,0,h,.02,{c:ORANGE,rx:PI/2,n:16,m:5});b.cyl(.33,.5,0,1.96,-.06,{c:[STEEL2,STEEL],n:14,rx:.3});b.at(0,1.72,-.2,0,()=>{b.lathe([[.33,.12],[.5,-.16],[.52,-.2],[.47,-.2],[.3,.06]],0,0,0,{c:['#c9602a',ORANGE],n:18,rx:.45});b.lathe([[.3,.05],[.001,.05]],0,0,0,{c:INK,n:14,rx:.45})})
     for(let k=0;k<3;k++)b.ball(.15,-.16+k*.16,1.5-.07*(k%2),-.3,{c:SET[(k*3)%8],detail:1,s:[.8,1.15,.7]});b.slab([[-.1,0],[.1,0],[.14,-.5],[.03,-.42],[-.12,-.52]],.03,.04,1.46,-.42,{c:[PINK,ROSE]})
     // a rolling basket under it, full to the brim
     b.lathe([[.4,.18],[.52,.72],[.54,.74],[.5,.74]],0,0,-.3,{c:[WOOD2,WOOD],n:16});for(const h of[.32,.5,.72])b.ring(.4+.12*(h-.18)/.54,.028,0,h,-.3,{c:'#c98f55',rx:PI/2,n:16,m:4});for(const s of[-1,1])for(const t of[-1,1])b.ball(.07,s*.27,.09,-.3+t*.27,{c:INK,detail:1})
     for(let i=0;i<9;i++){const a=i*2.4,r=.1+.3*rnd(i);b.ball(.2,r*cos(a),.76+.12*(1-r*2),-.3+r*sin(a),{c:SET[(i*5)%8],detail:1,s:[1.2,.6,1]})}b.slab([[-.12,0],[.12,0],[.2,-.5],[.02,-.42],[-.16,-.52]],.03,.2,.8,-.82,{c:[ROSE,PINK]})})
   // three nets on hoops
   ;[[34.0,CREAM,['#fff4da','#f3d9e8','#d9efe8']],[35.2,'#ff8a4a',['#ff7583','#ffd54a','#ff9a52']],[36.4,LILAC,['#5a7af0','#8b6fd6','#2f8a86']]].forEach(([z,c,L],n)=>b.at(-69.38,F,z,E_,()=>{for(const s of[-1,1]){b.bar([[s*.5,0,.12],[s*.5,1.12,.12],[s*.42,1.16,-.1]],.03,{c:STEEL2,n:6});b.box(.07,.05,.7,s*.5,.03,-.05,{c:INK})}
     b.ring(.44,.035,0,1.12,-.1,{c,rx:PI/2,n:18});b.lathe([[.05,.2],[.27,.3],[.36,.6],[.38,.86],[.42,1.1]],0,0,-.1,{c:[mix(c,INK,.45),mix(c,INK,.1)],n:10});for(let k=0;k<10;k++){const a=k*tau/10;b.bar([[.43*cos(a),1.1,-.1+.43*sin(a)],[.395*cos(a+.3),.8,-.1+.395*sin(a+.3)],[.34*cos(a),.46,-.1+.34*sin(a)],[.1*cos(a+.3),.2,-.1+.1*sin(a+.3)]],.011,{c:CREAM,n:3,smooth:false})}
     for(let i=0;i<7;i++){const a=i*2.4,r=.26*rnd(i+n*9);b.ball(.17,r*cos(a),1.12+.09*rnd(i),-.1+r*sin(a),{c:L[i%3],detail:1,s:[1.2,.6,1]})}}))
   // odd sock board: a line for each shape of foot
   b.at(-69.86,0,35.3,E_,()=>{b.box(2.7,1.02,.05,0,2.0,0,{c:['#23344a','#2f4a66']});for(const h of[1.48,2.52])b.box(2.8,.08,.1,0,h,-.01,{c:ORANGE});for(const h of[2.24,1.84])b.bar([[-1.28,h,-.06],[0,h-.03,-.07],[1.28,h,-.06]],.01,{c:CREAM,n:3})
     for(let i=0;i<13;i++){const u=-1.16+(i%7)*.385+(i>6?.18:0),h=i>6?1.82:2.22,c=SET[(i*3+1)%8],d=mix(c,'#ffffff',.6);b.at(u,h,-.08,0,()=>{b.box(.04,.06,.03,0,.01,-.01,{c:WOOD});if(i%4===2)for(const q of[-1,0,1])b.slab([[-.03,0],[.03,0],[.045,-.2],[-.045,-.2]],.03,q*.06,-.02,0,{c,rz:q*.35});else b.slab([[-.05,0],[.05,0],[.05,-.17],[.14,-.21],[.13,-.27],[-.05,-.26]],.03,0,-.02,0,{c:[mix(c,INK,.2),c]});b.box(.1,.03,.035,0,-.045,0,{c:d})})}})
   // soap: three glass jars with taps, a scoop, the shift bell
   b.at(-69.68,F,38.35,E_,()=>{b.box(1.5,.06,.44,0,1.12,-.02,{c:[WOOD2,WOOD]});b.box(1.5,.06,.44,0,.42,-.02,{c:[WOOD2,WOOD]});for(const s of[-1,1])b.box(.06,1.15,.42,s*.72,.58,-.02,{c:NAVY})
     ;[[-.48,'#6ee7e0'],[0,'#ffb0d0'],[.48,'#ffd54a']].forEach(([u,c])=>{b.lathe([[.17,0],[.19,.05],[.19,.4],[.11,.52],[.11,.56]],u,1.15,0,{c:'#dff6f6',n:12,glass:true});b.lathe([[.16,.02],[.175,.05],[.175,.34],[.001,.35]],u,1.15,0,{c:[mix(c,INK,.15),c],n:12});b.cyl(.13,.07,u,1.74,0,{c:WOOD2,n:10});b.bar([[u,1.24,-.18],[u,1.24,-.27],[u,1.18,-.28]],.02,{c:BRASS,n:5})})
     for(let i=0;i<4;i++)b.chamfer(.3,.34+.05*(i%2),.3,-.5+i*.34,.64,-.02,{c:[mix(SET[i*2%8],INK,.3),SET[i*2%8]],r:.04})})
   b.at(-69.8,F,33.18,E_,()=>{b.box(.16,.4,.05,0,1.7,0,{c:WOOD2});b.lathe([[.13,0],[.11,.03],[.07,.14],[.02,.17]],0,1.5,-.16,{c:BRASS,n:12});b.bar([[0,1.86,0],[0,1.86,-.16],[0,1.68,-.16]],.018,{c:BRASS,n:5});b.bar([[0,1.5,-.16],[.02,1.28,-.16]],.01,{c:PINK,n:4});b.ball(.03,.02,1.27,-.16,{c:PINK})})
   // a stool with a cushion somebody sewed from odd socks
   b.at(-67.75,F,37.75,0,()=>{for(let k=0;k<3;k++){const a=k*tau/3;b.bar([[.2*cos(a),0,.2*sin(a)],[.12*cos(a),.48,.12*sin(a)]],.025,{c:WOOD2,n:5})}b.lathe([[.2,.46],[.23,.5],[.22,.57],[.001,.6]],0,0,0,{c:[ROSE,PINK],n:12});b.ball(.03,0,.6,0,{c:POP})})
 },'under',level,0,y,0,0,false)
 board({key:'laundirty',level,x:-69.4,y:y+F,z:32.3,ang:E_,p:{x:0,y:2.62,w:1.15,h:.3,z:-.56},bg:ORANGE,px:260,draw:(g,W,H)=>T1(g,'From Wardrobe ↓',W/2,H*.54,H*.42,INK,'center')})
 ;[[34.0,'Light',CREAM,INK],[35.2,'Bright','#ff8a4a',INK],[36.4,'Dark',LILAC,CREAM]].forEach(([z,t,c,f])=>board({key:'laun'+t,level,x:-69.38,y:y+F,z,ang:E_,p:{x:0,y:.86,w:.5,h:.17,z:-.53},bg:c,px:300,draw:(g,W,H)=>T1(g,t,W/2,H*.54,H*.7,f,'center')}))
 board({key:'launsock',level,x:-69.86,y,z:35.3,ang:E_,p:{x:0,y:2.64,w:2.3,h:.17,z:-.04},bg:ORANGE,px:220,draw:(g,W,H)=>T1(g,'Single socks. Some of us have three feet.',W/2,H*.54,H*.62,INK,'center')})
 // ---- the island: press in the south, folding table behind it
 fit('laun|island',b=>{b.at(-66.4,F,32.6,PI,()=>{
     b.chamfer(1.2,.78,.76,0,.4,0,{c:[INK,NAVY],r:.05});b.box(1.0,.05,.03,0,.62,.385,{c:ORANGE});for(let k=0;k<3;k++)b.cyl(.055,.04,-.34+k*.17,.42,.39,{c:[POP,TEAL,PINK][k],rx:PI/2,n:10});b.cyl(.11,.03,.36,.42,.39,{c:CREAM,rx:PI/2,n:14});b.box(.012,.08,.02,.38,.44,.41,{c:PINK,rz:-.5})
     b.chamfer(1.24,.1,.66,0,.86,0,{c:[STEEL,CREAM],r:.04});b.slab([[-.3,0],[.3,0],[.24,.42],[-.24,.42]],.02,0,.925,.1,{c:TEAL,rx:-PI/2});b.at(0,1.02,.34,0,()=>{for(const s of[-1,1])b.bar([[s*.5,-.2,.05],[s*.5,.2,.05],[s*.45,.3,-.05]],.035,{c:STEEL2,n:6});b.chamfer(1.14,.12,.62,0,.42,-.22,{c:['#a8502a',ORANGE],r:.05,rx:-.75});b.chamfer(1.06,.04,.56,0,.37,-.27,{c:PALE,rx:-.75});b.bar([[-.3,.76,-.52],[0,.8,-.56],[.3,.76,-.52]],.03,{c:INK,n:6})},.8)})
   b.at(-66.4,F,35.3,E_,()=>{const L=3.2;b.chamfer(L,.08,1.24,0,.92,0,{c:[WOOD2,WOOD],r:.03});for(let k=0;k<4;k++)b.box(L-.1,.006,.01,0,.964,-.4+k*.27,{c:WOOD2});b.box(L-.3,.05,1.0,0,.26,0,{c:WOOD2});for(const s of[-1,1])for(const t of[-1,1])b.chamfer(.12,.88,.12,s*1.48,.44,t*.5,{c:[INK,NAVY],r:.02});b.box(L-.2,.1,.04,0,.83,-.58,{c:NAVY});b.box(L-.2,.1,.04,0,.83,.58,{c:NAVY})
     // baskets below, stacks on top, a coat half folded, a ruler set in brass
     for(let k=0;k<4;k++){const u=-1.1+k*.73;b.chamfer(.6,.34,.8,u,.46,0,{c:[[TEAL2,TEAL],[ROSE,PINK],['#a8742f',POP],['#5a4a86',LILAC]][k],r:.05,top:[1.06,1.04]});b.box(.66,.05,.88,u,.62,0,{c:CREAM,bevel:.015});for(let i=0;i<3;i++)b.ball(.16,u-.14+i*.14,.67,(i%2-.5)*.4,{c:SET[(k*3+i)%8],detail:1,s:[1.2,.55,1.3]})}
     folded(b,-1.25,.96,.25,5,1,3);folded(b,-.75,.96,.28,3,1,11);folded(b,-1.22,.96,-.3,2,1,21);folded(b,1.2,.96,.26,6,1,31);folded(b,.72,.96,.3,4,1,43);b.box(1.2,.012,.05,-.1,.966,.55,{c:BRASS});for(let k=0;k<12;k++)b.box(.008,.014,.03,-.65+k*.1,.967,.55,{c:INK})
     b.chamfer(.62,.03,.52,.1,.98,-.12,{c:[LILAC,'#b9a4f0'],r:.01});b.chamfer(.3,.05,.5,.28,1.0,-.12,{c:'#9f86e2',r:.02,rz:.1});b.slab([[-.2,0],[.2,0],[.25,-.36],[.1,-.3],[-.02,-.38],[-.24,-.34]],.025,.06,.965,-.65,{c:[LILAC,'#b9a4f0']});for(const u of[-.06,.1])b.ball(.025,u,1.0,-.2,{c:POP,gem:1})
     b.lathe([[.06,0],[.07,.1],[.06,.1],[.001,.02]],-.42,.96,-.42,{c:CREAM,n:9});b.lathe([[.1,0],[.13,.05],[.001,.03]],1.28,.96,-.35,{c:PINK,n:10});for(let i=0;i<5;i++)b.ball(.025,1.28+.05*cos(i*1.3),1.01,-.35+.05*sin(i*1.3),{c:SET[i],gem:1})})
 },'under',level,0,y,0,0,false)
 // ---- east: folded sets by name, open to both sides, and the rail that goes up in the lift
 const N=[['Pell','Mib','Rix','Oona'],['Tamm','Quill','Zib','Arra'],['Vash','Nim','Wim','Obo']]
 fit('laun|east',b=>{b.at(-63.55,F,36.75,W_,()=>{const L=2.7;for(let k=0;k<=4;k++)b.box(.06,2.05,.52,-L/2+k*L/4,1.03,0,{c:[NAVY,BLUE]});for(const h of[.12,.72,1.32,1.92])b.box(L+.06,.05,.54,0,h,0,{c:[WOOD2,WOOD]});b.chamfer(L+.2,.14,.66,0,2.1,0,{c:ORANGE,r:.04});b.box(L-.1,.03,.05,0,2.01,-.29,{c:WARM,glow:true});b.box(L-.1,.03,.05,0,2.01,.29,{c:WARM,glow:true});b.box(L+.06,.1,.54,0,.05,0,{c:INK})
     for(let r=0;r<3;r++)for(let k=0;k<4;k++){if(r===1&&k===2){b.lathe([[.17,0],[.17,.03],[.1,.05],[.11,.2],[.001,.21]],-L/2+(k+.5)*L/4,1.35-.6,0,{c:TEAL,n:10});continue}folded(b,-L/2+(k+.5)*L/4,.15+r*.6,0,2+(r*5+k*3)%4,1.05,r*17+k*7+50)}
     for(let i=0;i<3;i++)b.lathe([[.16,0],[.17,.02],[.17,.2],[.18,.21],[.001,.24]],-.95+i*.5,2.17,0,{c:[[ROSE,PINK],[TEAL2,TEAL],['#a8742f',POP]][i],n:12})
     b.lathe([[.14,0],[.18,.12],[.15,.24]],.95,2.17,0,{c:CREAM,n:10});for(let i=0;i<9;i++){const a=i*2.4;b.slab([[0,0],[.06,.16],[0,.36],[-.05,.16]],.012,.95+.08*cos(a),2.36,.08*sin(a),{c:['#2f8a5a','#86c95d'][i%2],ry:a,rx:.5})}})
   b.at(-63.5,F,32.85,W_,()=>{b.box(1.8,.05,.5,0,.14,0,{c:STEEL2});for(const s of[-1,1]){b.bar([[s*.86,.14,0],[s*.86,1.86,0]],.03,{c:BRASS,n:7});for(const t of[-1,1])b.ball(.07,s*.78,.08,t*.19,{c:INK,detail:1})}b.bar([[-.86,1.86,0],[.86,1.86,0]],.03,{c:BRASS,n:7})
     for(let i=0;i<6;i++)b.at(-.64+i*.255,1.83,0,E_+.12*sin(i*3),()=>costume(b,LANDS[['tide','orchard','dig','collect','cloud','pipe'][i]],i%3,i))})
 },'under',level,0,y,0,0,false)
 N.forEach((row,r)=>{for(const [s,a] of[[1,W_],[-1,E_]])board({key:'launname'+r+s,level,x:-63.55,y:y+F,z:36.75,ang:a,p:{x:0,y:.12+(2-r)*.6,w:2.7,h:.09,z:-.275},bg:NAVY,px:300,draw:(g,W,H)=>(s>0?row:[...row].reverse()).forEach((t,k)=>{g.fillStyle=CREAM;g.fillRect(W*(k+.5)/4-W*.075,H*.1,W*.15,H*.8);T1(g,t,W*(k+.5)/4,H*.55,H*.7,INK,'center')})})})
 for(const [a,z] of[[0,31.05],[PI,31.05]])board({key:'launsign'+(a?1:0),level,x:-66.4,y,z,ang:a,p:{x:0,y:3.05,w:2.6,h:.42,z:-.04},bg:TEAL2,px:200,draw:(g,W,H)=>{T1(g,a?'Clean goes up':'Laundry',W*.56,H*.54,H*.62,CREAM,'center');for(let i=0;i<3;i++){g.strokeStyle=['#9ff3f0','#ffd54a','#ff9ab0'][i];g.lineWidth=H*.07;g.beginPath();g.arc(W*(.07+i*.055),H*(.62-.2*(i%2)),H*.16,0,tau);g.stroke()}}})
 // ---- the costume track under the ceiling: rail, hangers from the beams, a motor
 const TX=-66.4,TZ=35.35,HL=1.55,R=1.45,TY=3.17,P2=4*HL+tau*R
 const on=s=>{s=((s%P2)+P2)%P2;if(s<2*HL)return[TX+R,TZ-HL+s,0];s-=2*HL;if(s<PI*R){const a=s/R;return[TX+R*cos(a),TZ+HL+R*sin(a),a]}s-=PI*R;if(s<2*HL)return[TX-R,TZ+HL-s,PI];s-=2*HL;const a=PI+s/R;return[TX+R*cos(a),TZ-HL+R*sin(a),a]}
 fit('laun|track',b=>{const p=k=>{const [x,z]=on(k*P2/40);return[x,TY,z]};b.bar(Array.from({length:40},(_,k)=>p(k)),.035,{c:BRASS,n:6,closed:true,seg:80});b.bar(Array.from({length:40},(_,k)=>{const q=p(k);return[q[0],TY+.12,q[2]]}),.02,{c:ORANGE,n:4,closed:true,seg:60})
   for(let k=0;k<8;k++){const [x,,z]=p(k*5+2);b.bar([[x,TY,z],[x,3.85,z]],.018,{c:STEEL2,n:4});b.box(.12,.2,.12,x,TY+.08,z,{c:INK,bevel:.02})}b.chamfer(.5,.34,.4,TX,TY+.2,TZ-HL-R,{c:[INK,NAVY],r:.05});b.ball(.05,TX,TY+.16,TZ-HL-R-.22,{c:MINT,glow:true})
   for(const x of[-67.6,-65.2])b.bar([[x,3.25,31.05],[x,3.85,31.05]],.015,{c:INK,n:4});b.box(2.7,.06,.08,-66.4,3.29,31.05,{c:ORANGE});b.box(2.7,.06,.08,-66.4,2.81,31.05,{c:ORANGE})
   for(const z of[34.4,36.3]){b.bar([[TX,3.85,z],[TX,2.62,z]],.014,{c:INK,n:4});b.lathe([[.3,0],[.26,.1],[.1,.24],[.05,.3]],TX,2.4,z,{c:[ORANGE,'#a8502a'],n:14});b.lathe([[.001,-.06],[.18,-.03],[.24,.03]],TX,2.42,z,{c:WARM,n:12,glow:true})}
 },'under',level,0,y,0,0,false)
 // ---- what moves
 const add=(m,name)=>{m.name=name;m.userData.moving=m.userData.plan=true;m.frustumCulled=false;ctx.group('movesB').add(m);return m},o=new T.Object3D(),q=new T.Color()
 const shape=fn=>{const b=builder();fn(b);return b.done(false).solid}
 const cloth=(C,seed)=>shape(b=>{for(let i=0;i<8;i++){const a=PI*(1.02+.96*rnd(seed+i))+.0,r=.2+.17*rnd(seed+i*3);b.ball(.15,r*cos(a),r*sin(a),-.02+.06*rnd(i),{c:C[i%C.length],detail:1,s:[1.35,.75,.55],rz:a})}for(let i=0;i<4;i++){const a=PI*(1.1+.27*i);b.slab([[-.07,0],[.08,.02],[.1,.3],[.02,.25],[-.06,.33]],.03,.2*cos(a),.2*sin(a),-.1,{c:C[(i+2)%C.length],rz:.5-i*.4})}})
 const wet=add(new T.InstancedMesh(cloth(['#ff7583','#5a7af0','#ffd54a','#8b6fd6','#fff4da'],3),solid,4),'washer drums'),dry=add(new T.InstancedMesh(cloth(['#c94a5e','#2f8a86','#fff4da','#e0893a','#6b4fb8'],13),solid,4),'dryer drums')
 const nb=56,suds=add(new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:'#f2fdff'}),nb),'suds'),nq=14,puff=add(new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:'#eafffb',transparent:true,opacity:.35,depthWrite:false}),nq),'press steam')
 const LK=['tide','orchard','clock','midway','market','dig'],kinds=LK.map((k,i)=>add(new T.InstancedMesh(shape(b=>costume(b,LANDS[k],i%3,i)),solid,3),'costume track '+k)),NG=18
 const wd=doors.filter(d=>d.wet),dd=doors.filter(d=>!d.wet)
 every((t,dt,view)=>{const c=view?.cam?.position;if(c&&dt&&(c.y>1||Math.hypot(c.x+66.5,-c.z-35)>34))return
   const spin=(m,L,v)=>{L.forEach((d,i)=>{o.position.copy(V(d.x,y+d.h,MZ-.2));o.rotation.set(0,0,.7*(i-1.5)+(i%2?1:-1)*t*v*(1+.13*i)+.18*sin(t*2.1+i));o.scale.setScalar(1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true};spin(wet,wd,1.5);spin(dry,dd,2.3)
   o.rotation.set(0,0,0);for(let i=0;i<nb;i++){const d=wd[i%4],u=(t*(.1+.06*rnd(i))+rnd(i*3))%1,w=(rnd(i*7)-.5)*.8,h=-.42+u*(.35+.4*rnd(i*5)),k=Math.hypot(w,h)>.44?.44/Math.hypot(w,h):1;o.position.copy(V(d.x+w*k+.02*sin(t*2+i),y+d.h+h*k,MZ-.285));o.scale.setScalar((.025+.04*rnd(i*11))*(1-u*u*u)*Math.min(1,u*7));o.updateMatrix();suds.setMatrixAt(i,o.matrix)}suds.instanceMatrix.needsUpdate=true
   const blow=(t%9)<3.2?sin((t%9)/3.2*PI):0;for(let i=0;i<nq;i++){const u=(t*.45+i/nq)%1,a=i*2.4;o.position.copy(V(-66.4+(rnd(i)-.5)*1.1+.1*sin(a+t),y+.86+u*.9,32.6+.35*cos(a)*(.4+u)));o.scale.setScalar(Math.max(.0001,(.05+.2*u)*(1-u)*2*Math.min(1,u*7)*(.25+.75*blow)));o.updateMatrix();puff.setMatrixAt(i,o.matrix)}puff.instanceMatrix.needsUpdate=true
   for(let i=0;i<NG;i++){const [x,z,a]=on(i*P2/NG+t*.16);o.position.copy(V(x,y+TY-.05,z));o.rotation.set(0,a+PI/2+.0,.05*sin(t*1.7+i));o.scale.setScalar(.8);o.updateMatrix();kinds[i%6].setMatrixAt(i/6|0,o.matrix)}for(const m of kinds)m.instanceMatrix.needsUpdate=true})(0)
}
