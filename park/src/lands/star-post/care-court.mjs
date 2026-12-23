// The care court: fronts for First aid and the Calm room, and the meeting star that everyone can find.
import {LANDS} from '../../style/lands.mjs'
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {hero} from '../loop.mjs'
import {star} from './post-office.mjs'
import {ctx} from '../../core/scene-context.mjs'
const Y=.08, INK='#1b1633', TEAL='#157a80', DEEP='#0d4a54', [GOLD,DIM]=LANDS.star.metal, CREAM='#fff2d4', MINT='#8ff5d8', WARM='#ffe39a', PEACH='#ffc08a', PLUM='#4a3a72', LILAC='#7a62a8'
const Z=7.74, H=5.0
// One front, drawn looking south from the court: x runs west to east, everything stands proud to the north.
function porthole(b,x,y,r,glow,cloth){
 b.at(x,y,Z+.14,PI,()=>{
   b.cyl(r,.05,0,0,-.02,{c:glow,glow:true,n:20,rx:PI/2});b.ring(r+.03,.075,0,0,-.08,{c:GOLD,n:24,m:6});b.ring(r+.13,.03,0,0,-.04,{c:DIM,n:24,m:5})
   for(let i=0;i<8;i++)b.ball(.03,(r+.03)*cos(i*tau/8),(r+.03)*sin(i*tau/8),-.16,{c:CREAM,detail:0})
   // two gathered curtains and a rail
   for(const s of [-1,1])for(let i=0;i<4;i++){const u=r*(.95-.2*i),h=Math.sqrt(Math.max(.02,r*r-u*u*.86));b.lathe([[.06+.012*i,-h*.92],[.045,-h*.1],[.055,h*.86]],s*u,0,-.06,{c:mix(cloth,'#ffffff',i%2*.16),n:5})}
   b.box(r*1.7,.03,.03,0,r*.62,-.1,{c:GOLD})
 })
}
function front(b,x0,x1,door,A,B,acc,glow,cloth){
 const w=x1-x0,c=(x0+x1)/2,dw=1.62,dh=2.42
 const slab=(u0,u1,y0,y1,z,d,o)=>b.box(u1-u0,y1-y0,d,(u0+u1)/2,Y+(y0+y1)/2,Z+z,o)
 for(const [u,v] of [[x0,door-dw/2],[door+dw/2,x1]]){
   slab(u,v,0,H,.07,.14,{c:[A,B]});slab(u,v,0,.42,.13,.22,{c:mix(A,'#000000',.35),bevel:.03});slab(u,v,.42,.48,.15,.24,{c:GOLD});slab(u,v,1.0,1.05,.15,.06,{c:mix(B,'#ffffff',.2)})
 }
 slab(door-dw/2,door+dw/2,dh,H,.07,.14,{c:[A,B]})
 // door frame: two posts, a round head with a lit fan, a mat of light
 for(const s of [-1,1]){b.chamfer(.17,dh+.05,.3,door+s*(dw/2+.02),Y+dh/2,Z+.14,{c:[DIM,GOLD],r:.04});b.box(.035,dh-.3,.03,door+s*(dw/2-.08),Y+dh/2,Z+.3,{c:acc,glow:true});b.ball(.1,door+s*(dw/2+.02),Y+dh+.08,Z+.16,{c:GOLD})}
 b.at(door,Y+dh,Z+.12,PI,()=>{
   b.box(dw+.3,.12,.3,0,.04,-.04,{c:GOLD,bevel:.03})
   for(let i=0;i<7;i++){const a=PI*(i+.5)/7,e=PI/14*.86;b.tri([.12*cos(a-e),.1+.12*sin(a-e),-.08],[.12*cos(a+e),.1+.12*sin(a+e),-.08],[.66*cos(a),.1+.66*sin(a),-.08],{c:i%2?acc:mix(acc,'#ffffff',.5),glow:true});b.tri([.12*cos(a+e),.1+.12*sin(a+e),-.08],[.12*cos(a-e),.1+.12*sin(a-e),-.08],[.66*cos(a),.1+.66*sin(a),-.08],{c:acc,glow:true})}
   b.ring(.74,.06,0,.1,-.08,{c:GOLD,arc:PI,n:20,m:6});b.ball(.13,0,.1,-.12,{c:GOLD})
 })
 // cornice, frieze of stars, corner posts
 slab(x0-.02,x1+.02,3.92,4.04,.17,.34,{c:GOLD,bevel:.03});slab(x0,x1,4.04,H,.13,.2,{c:mix(A,'#000000',.15)});slab(x0-.02,x1+.02,H-.12,H,.18,.38,{c:DIM,bevel:.03})
 for(let i=0,n=Math.round(w/.62);i<n;i++)star(b,i%2?.15:.21,x0+w*(i+.5)/n,Y+4.46,Z+.25,{c:i%2?acc:GOLD,ry:PI})
 for(const x of [x0+.09,x1-.09]){b.chamfer(.2,H,.32,x,Y+H/2,Z+.14,{c:[mix(A,'#000000',.2),B],r:.05});for(const y of [.5,1.05,3.98])b.chamfer(.27,.08,.38,x,Y+y,Z+.15,{c:GOLD,r:.02})}
}
function rooms(b){
 front(b,13.94,17.9,15.9,DEEP,TEAL,MINT,'#d8fff0','#2f9a8c');front(b,17.9,21.86,19.9,PLUM,LILAC,PEACH,'#ffd9a0','#b06a8c')
 porthole(b,17.32,Y+1.95,.36,'#d8fff0','#2f9a8c');porthole(b,18.48,Y+1.95,.36,'#ffc98a','#a35a86');porthole(b,21.25,Y+1.95,.3,'#ffc98a','#a35a86')
 // first aid drop in a round frame, crescent for the calm room
 b.at(14.52,Y+1.95,Z+.14,PI,()=>{b.cyl(.33,.06,0,0,-.03,{c:CREAM,n:18,rx:PI/2});b.ring(.35,.05,0,0,-.05,{c:GOLD,n:20});const P=[];for(let i=0;i<=14;i++){const a=-PI*.78+PI*1.56*i/14;P.push([.18*sin(a),-.07-.18*cos(a)])}P.push([.04,.15],[0,.25],[-.04,.15]);b.slab(P.reverse(),.05,0,0,-.08,{c:'#17935a',glow:true});star(b,.09,0,-.065,-.112,{c:CREAM,d:.012})})
 // lamps on brackets beside each door
 for(const [x,c] of [[14.86,MINT],[16.94,MINT],[18.86,PEACH],[20.94,PEACH]]){
   b.bar([[x,Y+2.72,Z+.16],[x,Y+2.86,Z+.36],[x,Y+2.74,Z+.46]],.025,{c:GOLD,n:5});b.lathe([[.03,-.26],[.11,-.14],[.12,.02],[.05,.12]],x,Y+2.55,Z+.46,{c:[mix(c,'#ffffff',.2),'#fff8e6'],n:7,glow:true});b.cyl(.1,.05,x,Y+2.69,Z+.46,{c:GOLD,n:7,r2:.04})}
 // inside the doors: a warm floor lamp, a rug and a shelf end that can be seen from the court
 for(const [x,c,k] of [[15.9,'#2f9a8c',MINT],[19.9,'#8a5a9a',PEACH]]){b.cyl(.62,.02,x,Y+.03,Z-1.1,{c,n:18});b.ring(.6,.03,x,Y+.04,Z-1.1,{c:GOLD,rx:PI/2,n:20,m:4});b.lathe([[.02,.3],[.24,.1],[.26,0],[.05,-.04]],x,Y+2.45,Z-1.3,{c:k,glow:true,n:10})}
 // west side of First aid, east side of Calm
 b.box(.08,2.1,5.1,13.96,Y+4,5.15,{c:DEEP});b.box(7.9,2.1,.1,17.9,Y+4,2.5,{c:DEEP})
}
function meeting(b){
 b.at(16.9,Y,12.45,0,()=>{
   // step, flower bed, seat ring with four ways in
   b.lathe([[1.82,0],[1.82,.05],[1.76,.09],[.4,.09]],0,0,0,{c:DIM,n:24});b.ring(1.79,.02,0,.09,0,{c:WARM,glow:true,rx:PI/2,n:32,m:4})
   for(let k=0;k<4;k++)b.at(0,0,0,k*PI/2+PI/4,()=>{
     const n=5,a0=-.6,at=(r,a)=>[r*sin(a),r*cos(a)]
     for(let i=0;i<n;i++){const a=a0+1.2*(i+.5)/n,[x,z]=at(1.42,a);b.at(x,0,z,-a,()=>{b.chamfer(.36,.34,.36,0,.26,0,{c:[DEEP,TEAL],r:.03});b.chamfer(.365,.1,.44,0,.48,.02,{c:i%2?'#1d8f92':TEAL,r:.035});b.box(.36,.02,.02,0,.16,.19,{c:WARM,glow:true});b.chamfer(.36,.34,.07,0,.72,-.19,{c:[TEAL,'#4db3b0'],r:.02,rx:.12});b.box(.37,.04,.09,0,.9,-.215,{c:GOLD})})}
     for(const s of [-1,1]){const [x,z]=at(1.42,s*.66);b.chamfer(.09,.62,.46,x,.38,z,{c:GOLD,r:.03,ry:-s*.66});}
     // planting behind the seats
     for(let i=0;i<4;i++){const a=-.45+.3*i,[x,z]=at(1.02,a);b.lathe([[.17,0],[.2,.22],[.15,.24]],x,.09,z,{c:DIM,n:7});for(let j=0;j<3;j++){const q=j*2.1+i;b.bar([[x,.3,z],[x+.08*cos(q),.6,z+.08*sin(q)],[x+.17*cos(q),.78+.06*j,z+.17*sin(q)]],t=>.035-.025*t,{c:['#1c6f6a','#57b98c','#2f8f7a'][j],n:4,seg:4})}b.ball(.075,x,.92+.05*(i%2),z,{c:['#ffd98a','#ff8fb0','#ffd98a','#8ff5d8'][i],gem:true,s:[1,1.4,1]})}
   })
   // four slim posts carry a lantern star over the mascot
   for(let k=0;k<4;k++){const a=k*PI/2+PI/4,x=.78*sin(a),z=.78*cos(a)
     b.lathe([[.09,.09],[.05,.3],[.04,2.6],[.07,2.75]],x,0,z,{c:[DIM,GOLD],n:8});for(const y of [.5,1.5,2.5])b.ring(.06,.02,x,y,z,{c:CREAM,rx:PI/2,n:8,m:4})
     b.bar([[x,2.7,z],[x*.9,3.1,z*.9],[x*.4,3.4,z*.4],[0,3.5,0]],.035,{c:GOLD,n:6});b.ball(.07,x,2.86,z,{c:WARM,glow:true})}
   b.ring(1.02,.05,0,2.95,0,{c:GOLD,rx:PI/2,n:28,m:6});b.lathe([[1.0,2.9],[1.04,3.0],[.96,3.02]],0,0,0,{c:TEAL,n:24});for(let i=0;i<16;i++)b.ball(.035,1.05*cos(i*tau/16),2.9,1.05*sin(i*tau/16),{c:WARM,glow:true,detail:0})
   for(const ry of [0,PI/2])star(b,.62,0,4.05,0,{c:WARM,glow:true,d:.05,ry});star(b,.3,0,4.05,0,{c:'#fffdf0',glow:true,d:.12,ry:PI/4});b.cyl(.03,.5,0,3.62,0,{c:GOLD,n:6});b.ring(.5,.022,0,4.05,0,{c:GOLD,n:24,m:4,ry:PI/4})
 })
}
// The way into the Pond baths, between the clock tower and the stair: a water line overhead with lilies hanging down from it,
// and the pond wall that you see behind the door, from the court.
function pond(b){
 const JADE='#1f7f83', LILY=['#ff8fb0','#ffc6d8','#ffe39a']
 b.at(26.58,Y,10.5,-PI/2,()=>{   // header, z 9 to 12, facing the court; local x runs north to south
   b.box(3,1.75,.12,0,4.72,.06,{c:[DEEP,TEAL]});b.box(3.02,.09,.24,0,3.82,0,{c:GOLD,bevel:.03});b.box(3.02,.07,.2,0,5.5,0,{c:GOLD,bevel:.02});b.box(2.9,.025,.04,0,3.76,-.08,{c:'#7dffe0',glow:true})
   const top=[],n=24;for(let i=0;i<=n;i++){const u=-1.46+2.92*i/n;top.push([u,4.62+.1*sin(u*4.2)+.05*sin(u*9)])}b.slab([[1.46,3.88],[-1.46,3.88],...top],.03,0,0,-.03,{c:JADE});b.bar(top.map(([u,y])=>[u,y,-.06]),.022,{c:'#b8fff0',glow:true,n:5,smooth:false})
   for(let i=0;i<5;i++){const u=-1.15+i*.57,y=4.72+.1*sin(u*4.2)+.05*sin(u*9);b.cyl(.23,.025,u,y,-.13,{c:i%2?'#3fa86a':'#5cc07a',n:11});if(i%2===0)for(let k=0;k<7;k++){const a=k*tau/7;b.slab([[-.045,0],[0,.19],[.045,0]],.015,u+.05*cos(a),y+.03,-.13+.05*sin(a),{c:LILY[(i/2+k%2)%3],ry:a,rx:-.5})}if(i%2===0)b.ball(.05,u,y+.08,-.13,{c:WARM,glow:true,detail:1})
     const h=[.5,.8,.62,.9,.55][i];b.bar([[u,3.82,-.05],[u+.05,3.82-h*.5,-.05],[u-.02,3.82-h*.6,-.05]],.01,{c:'#3fa86a',n:4,seg:6});if(i!==1&&i!==3)b.ball(.055,u-.02,3.8-h*.66,-.05,{c:LILY[i%3],glow:true,gem:true,s:[1,1.4,1]})}
 })
 b.at(26.72,Y,9.54,-PI/2,()=>{   // the back of the first cubicle, z 8.6 to 10.48
   b.box(2.0,2.16,.05,0,1.12,.0,{c:'#14506a'});b.box(2.06,.07,.1,0,2.2,-.02,{c:GOLD,bevel:.02});b.box(2.06,.12,.09,0,.06,-.02,{c:INK})
   for(let r=0;r<5;r++)for(let i=0;i<8;i++){const x=-.875+i*.25+(r%2?.125:0);if(x>.95)continue;b.cyl(.135,.03,x,.24+r*.17,-.035-.004*(5-r),{c:[JADE,'#2a9d8c','#1b6f86'][(r*3+i)%3],n:9,rx:PI/2})}
   for(let i=0;i<6;i++){const x=-.8+i*.31,h=[.75,.5,.9,.62,.82,.45][i];b.bar([[x,1.0,-.05],[x+.06,1.0+h*.5,-.07],[x-.02,1.0+h,-.06]],.014,{c:'#5cc07a',n:5,seg:8});b.lathe([[.01,-.09],[.04,-.05],[.045,.05],[.015,.1]],x-.02,1.03+h,-.06,{c:i%2?'#ffc08a':'#ff8fb0',n:7,glow:i%2===1})}
   for(let i=0;i<9;i++)b.ball(.022+.014*(i%3),-.75+.19*i,1.35+.09*((i*5)%7),-.06,{c:'#c8fff4',glow:true,gem:true})
   // a budling peeps over the tiles: a closed bud with one eye and a collar of petals
   b.at(.42,1.06,-.08,0,()=>{for(let i=0;i<7;i++){const a=-1.5+i*.5;b.slab([[0,0],[.06,.1],[0,.23],[-.06,.1]],.02,.05*sin(a),.0,.02,{c:LILY[i%3],rz:-a})}b.lathe([[.05,-.04],[.13,.03],[.15,.12],[.1,.24],[.03,.34],[0,.4]],0,0,0,{c:['#ffb45a','#ffe08a'],n:9,s:[1,1,.7]});b.cyl(.062,.02,0,.13,-.1,{c:CREAM,n:14,rx:PI/2});b.cyl(.03,.02,.008,.13,-.113,{c:INK,n:10,rx:PI/2});b.bar([[0,.38,0],[.05,.47,-.02],[.12,.46,-.03]],.012,{c:'#5cc07a',n:4});b.ball(.03,.13,.455,-.03,{c:'#c8fff4',glow:true,gem:true})})
 },[.91,1,1])
}
export function frontCare(){
 hero('Care court · way to the Pond','props0',pond)
 hero('Care court · fronts','props0',rooms);hero('Care court · meeting star','props0',meeting)
 ctx.group('props0');const {sign}=ctx
 sign('THE POND',26.46,Y+5.08,10.5,1.7,.36,'#0a3138',-PI/2,'#b8fff0')
 sign('FIRST AID',15.9,Y+3.62,Z+.16,1.9,.34,'#0b5c33',PI,'#eafff0');sign('CALM ROOM',19.9,Y+3.62,Z+.16,1.9,.34,'#2a1d4a',PI,'#ffd9b0')
 for(const [a,x,z] of [[0,16.9,11.38],[PI,16.9,13.52],[-PI/2,15.83,12.45],[PI/2,17.97,12.45]])sign('MEET HERE',x,Y+2.95,z,1.15,.2,'#1b1633',a,'#ffe39a')
}
