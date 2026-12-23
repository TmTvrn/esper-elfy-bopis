// Walls between the big rooms of the Attic. Each one is meant to be read three times: a shape from across the floor, a thing with a
// use from five metres, and something small that rewards a guest who stops in front of it.
import {ctx} from '../../core/scene-context.mjs'
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {hangingVine,addFlower} from '../../props/small-plants.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {lerp} from '../../core/curves.mjs'
const F=12.08,GOLD='#e8ae48',PALE='#ffe3a6',WOOD=['#5a3520','#8a5a34'],W=-PI/2
const both=(b,P,Q,R,o)=>{b.tri(P,Q,R,o);b.tri(P,R,Q,o)}
const quad=(b,A,B,C,D,o)=>{both(b,A,B,C,o);both(b,A,C,D,o)}
const sheet=(b,x0,y0,x1,y1,z,o)=>quad(b,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],o)
const eyes=(b,x,y,z,s,n=2)=>{for(let i=0;i<n;i++){const u=x+(i-(n-1)/2)*.075*s;b.ball(.032*s,u,y,z,{c:'#fff8e2',glow:true,detail:0});b.ball(.017*s,u,y,z-.024*s,{c:'#1a1024',detail:0})}}

// The back of the charm counter: the button cabinet. A peacock of cut opal over thirty small drawers, one of them left open.
function buttons(b){
 const x0=-14.24,x1=-10.92,cx=(x0+x1)/2,OP=['#ff9ad8','#8fe9ff','#ffe08a','#b79bff','#9ff5cf']
 b.at(cx,F,3.29,0,()=>{
  const w=(x1-x0)/2;sheet(b,-w,1.32,w,2.56,-.01,{c:'#4a1c5a'});for(const [y,h] of [[2.55,.09],[1.32,.07],[.62,.07]])b.box(2*w,h,.12,0,y,-.05,{c:GOLD});for(const s of [-1,1])b.box(.08,1.95,.1,s*(w-.04),1.58,-.04,{c:GOLD})
  // three rows of feathers, each a folded kite, the eye of every feather a set stone
  for(const [r0,r1,n,z] of [[.62,1.16,13,-.03],[.4,.82,10,-.07],[.16,.5,7,-.11]])for(let i=0;i<n;i++){const a0=PI*i/n,a1=PI*(i+1)/n,m=(a0+a1)/2,k=1.32,q=(a,r,d)=>[Math.max(-w+.06,Math.min(w-.06,k*r*cos(a))),1.36+r*sin(a),d],c=OP[(i+n)%5]
   const A=q(a0,r0,z),B=q(a1,r0,z),T=q(m,r1,z),M=q(m,lerp(r0,r1,.55),z-.05),L=q(a0+.02,lerp(r0,r1,.6),z),R=q(a1-.02,lerp(r0,r1,.6),z)
   both(b,A,M,L,{c:mix(c,'#3a1a5a',.35)});both(b,L,M,T,{c});both(b,B,R,M,{c:mix(c,'#3a1a5a',.15)});both(b,R,T,M,{c:mix(c,'#ffffff',.25)});both(b,A,B,M,{c:mix(c,'#3a1a5a',.5)});if(r1>.6)b.ball(.034,M[0],M[1],z-.06,{c:i%2?'#fff2c8':'#7ff0ea',gem:true,glow:true,s:[1,1.3,.5]})}
  b.ball(.15,0,1.42,-.11,{c:['#ffcf6a','#fff2c8'],gem:true,s:[1,1.1,.5]})
  const N=10,u=(2*w-.16)/N;for(let j=0;j<3;j++)for(let i=0;i<N;i++){const x=-w+.08+u*(i+.5),y=.75+j*.19,open=i===6&&j===1,c=['#7a3a86','#8c4a9a','#6a2f78'][(i*2+j)%3]
   if(open){b.box(u-.03,.16,.15,x,y,-.1,{c:'#c07ad0'});for(let k=0;k<7;k++)b.cyl(.026,.014,x-.1+.034*k,y+.09+.012*(k%2),-.13+.04*(k%3),{c:OP[k%5],n:6,rx:.5*(k%2)});eyes(b,x,y+.13,-.06,.75,3)}
   else b.box(u-.03,.16,.035,x,y,-.03,{c});b.ball(.02,x,y-(open?.01:0),open?-.19:-.06,{c:OP[(i+j*3)%5],gem:true,detail:0})}
  // a tape measure hangs out of the top row, marked in thumbs
  b.bar([[-1.1,.66,-.09],[-1.08,.4,-.2],[-.95,.16,-.2],[-.8,.12,-.21]],.02,{c:'#ffd45c',n:4,smooth:false})
 })
 ctx.group('trail2');ctx.sign('Buttons by mood',cx,F+.655,3.17,.9,.075,'#3a1a4a',0,'#ffe3a6')
}
// The back of the wand stand: ribbons on their reels, tails hanging, one reel being wound by somebody small.
function ribbons(b){
 b.at(-9.7,F,2.8,W,()=>{
  sheet(b,-.68,.14,.68,2.56,-.005,{c:'#3a2560'});for(const s of [-1,1])b.box(.05,2.44,.06,s*.68,1.35,-.03,{c:GOLD});for(const y of [.14,2.57])b.box(1.4,.06,.08,0,y,-.03,{c:GOLD})
  const C=['#ff7fb4','#ffc857','#5fd0c8','#a48be0','#ff8a5a','#8fe07a']
  for(let j=0;j<3;j++){const y=2.16-j*.72;b.box(1.26,.035,.05,0,y+.17,-.03,{c:WOOD[1]});for(let i=0;i<3;i++){const x=-.42+i*.42,c=C[(i*2+j)%6],l=.32+.16*randomAt2Offset(i,j+4);b.cyl(.13,.09,x,y,-.09,{c:[c,mix(c,'#ffffff',.3)],rx:PI/2,n:9});b.cyl(.045,.11,x,y,-.1,{c:PALE,rx:PI/2,n:6})
   const P=[[x+.12,y,-.09],[x+.13,y-l*.5,-.13],[x+.1+.05*(i-1),y-l,-.08]];for(let k=0;k<2;k++){const a=P[k],d=P[k+1];quad(b,[a[0]-.035,a[1],a[2]],[a[0]+.035,a[1],a[2]],[d[0]+.035,d[1],d[2]],[d[0]-.035,d[1],d[2]],{c:mix(c,'#2a1040',k*.18)})}}}
  b.ball(.085,-.13,.86,-.1,{c:['#5fbf9a','#a8f0c8'],s:[1,1.15,.8]});eyes(b,-.13,.9,-.17,.9);b.bar([[-.07,.83,-.13],[0,.8,-.17],[.06,.76,-.15]],.014,{c:'#5fbf9a',n:3})
 })
}
// End of Paper Lane: a town cut from five sheets under the window, and beside it a honeycomb of rolled papers with one tenant.
function paper(b){
 b.at(20.85,F,.02,PI,()=>{const w=1,C=['#38306e','#6a3f86','#b0506e','#e8835a','#ffd9a0']
  for(let k=0;k<5;k++){const z=-.03-.035*k,top=i=>{const h=[2.45,2.05,1.6,1.12,.62][k];return h+(.16*sin(i*1.7+k*2)+(i%2?.16:-.06))*(k<4?1:.4)},n=8;for(let i=0;i<n;i++){const a=lerp(-w,w,i/n),c=lerp(-w,w,(i+1)/n);quad(b,[a,.04,z],[c,.04,z],[c,top(i+1),z],[a,top(i),z],{c:mix(C[k],'#ffffff',i%2?.06:0)})}
   if(k&&k<4)for(let i=0;i<4;i++){const x=-.78+.5*i+.12*(k%2),y=[0,1.5,1.05,.68][k]+.12*randomAt2Offset(i,k);sheet(b,x-.045,y,x+.045,y+.15,z-.006,{c:'#ffe08a',glow:true})}}
  b.ring(.2,.018,.45,2.62,-.05,{c:GOLD,n:12});for(let i=0;i<9;i++){const a=tau*i/9;both(b,[.45,2.62,-.05],[.45+.19*cos(a),2.62+.19*sin(a),-.05],[.45+.19*cos(a+.55),2.62+.19*sin(a+.55),-.08],{c:i%2?'#fff3da':'#ffd98c',glow:i%3===0})}
  // two neighbours on the lowest roof share one umbrella
  for(const [x,c] of [[-.3,'#38a8b0'],[-.17,'#a8364f']]){b.lathe([[.055,0],[.03,.1],[0,.13]],x,.7,-.2,{n:5,c});b.ball(.035,x,.85,-.2,{c:'#fff3da',detail:0})}b.bar([[-.235,.78,-.2],[-.235,1.02,-.2]],.007,{c:GOLD,n:3});b.lathe([[.15,0],[.08,.07],[0,.1]],-.235,.98,-.2,{n:7,c:['#ffc857','#f0683c']})
 })
 b.at(21.93,F,2.4,PI/2,()=>{const C=['#fff3da','#ffcf7a','#f0683c','#38a8b0','#a8364f','#c9a4ff'],r=.13
  b.box(1.5,.06,.24,0,.52,-.1,{c:WOOD[1]});for(const s of [-1,1])b.box(.06,.4,.2,s*.66,.3,-.08,{c:WOOD[0]})
  for(let j=0;j<8;j++)for(let i=0;i<(j%2?5:6);i++){const x=(i-(j%2?2:2.5))*.25,y=.68+j*.217;if(y>2.1&&Math.abs(x)>.45)continue;const home=j===4&&i===2,c=C[Math.floor(randomAt2Offset(i+3,j)*6)],d=home?.05:.06+.14*randomAt2Offset(j,i),P=k=>[x+r*cos(PI/6+k*PI/3),y+r*sin(PI/6+k*PI/3)]
   for(let k=0;k<6;k++){const A=P(k),B=P(k+1),q=.62,a=[x+(A[0]-x)*q,y+(A[1]-y)*q],e=[x+(B[0]-x)*q,y+(B[1]-y)*q];quad(b,[...A,0],[...B,0],[...B,-d],[...A,-d],{c:mix(c,'#5a2a40',.18+.05*k)});quad(b,[...A,-d],[...B,-d],[...e,-d],[...a,-d],{c:mix(c,'#ffffff',.2)});both(b,[...a,-d],[...e,-d],[x,y,-d+.05],{c:home?'#ffb765':mix(c,'#3a1a30',.5),glow:home})}
   if(home){b.ball(.055,x,y-.03,-.07,{c:['#c9a4ff','#e8d8ff']});eyes(b,x,y,-.12,.6);b.box(.09,.05,.01,x+.02,y-.07,-.13,{c:'#fff3da',rx:-.5})}}
 })
 ctx.group('trail2');ctx.sign('Paper by the armful',21.93-.23,F+.52,2.4,.8,.075,'#a8364f',W,'#fff3da')
}
// Beside the roof door it already smells of outside: cans on their rail, a weather glass, seedlings, vines that came in on their own.
function garden(b){
 b.at(-40.17,F,49.45,W,()=>{ // the watering rack
  for(const y of [1.0,1.78])b.box(2.2,.1,.05,0,y,-.05,{c:WOOD});for(const x of [-.98,0,.98])b.box(.09,1.7,.05,x,1.12,-.025,{c:WOOD[0]})
  const can=(x,y,c,s)=>{b.lathe([[.0,0],[.14,0],[.12,.24],[.1,.25],[.07,.18]],x,y,-.24,{n:9,c:[mix(c,'#1a1a2a',.3),c]});b.bar([[x+s*.1,y+.06,-.24],[x+s*.26,y+.22,-.24],[x+s*.31,y+.29,-.24]],.02,{c,n:5});b.cyl(.045,.03,x+s*.32,y+.3,-.24,{c:GOLD,n:7,rz:-s*.8});b.ring(.105,.013,x-s*.1,y+.18,-.24,{c:GOLD,n:9});b.bar([[x,y+.34,-.06],[x,y+.3,-.2],[x,y+.25,-.2]],.012,{c:GOLD,n:4})}
  ;[['#ff8a5a',-.78,1.36],['#4fc0a0',-.02,1.38],['#ffc857',.72,1.36],['#a48be0',-.4,.6],['#5fb0e0',.36,.6]].forEach(([c,x,y],i)=>can(x,y,c,i%2?-1:1))
  for(let k=0;k<3;k++)b.ring(.24-.035*k,.025,.92,.78,-.09-.035*k,{c:k%2?'#3f8f5a':'#57b070',n:14}) // the hose
  b.ball(.05,-.02,1.76,-.24,{c:['#ff93c0','#ffd0e2']});eyes(b,-.02,1.79,-.29,.7) // somebody bathes in the green one
 })
 b.at(-40.17,F,51.86,W,()=>{ // the weather glass
  b.lathe([[.4,0],[.44,.05],[.36,.09]],0,1.52,0,{n:16,c:['#8d5a2b',GOLD],rx:-PI/2});b.cyl(.36,.02,0,1.52,-.06,{c:'#fff3da',rx:PI/2,n:16});const C=['#5fb0e0','#8fd0e8','#c9d8e8','#ffe08a','#ffc257'];for(let i=0;i<5;i++){const a=PI*1.1-i*PI*1.2/5,e=a-PI*1.2/5+.04,q=(t,r)=>[r*cos(t),1.52+r*sin(t),-.075];quad(b,q(a,.2),q(e,.2),q(e,.33),q(a,.33),{c:C[i],glow:i>2})}
  both(b,[-.03,1.5,-.09],[.03,1.53,-.09],[.2,1.76,-.09],{c:'#d23a3a'});b.ball(.03,0,1.52,-.09,{c:GOLD});b.cyl(.035,.62,0,.78,-.06,{c:'#ffe9cc',n:6});b.cyl(.02,.4,0,.68,-.09,{c:'#ff5a5a',glow:true,n:5});b.ball(.07,0,.44,-.07,{c:'#ff5a5a',gem:true,glow:true});b.box(.3,.9,.03,0,.78,-.02,{c:WOOD})
 })
 b.box(.34,.05,3.0,-40.36,F+.24,50,{c:WOOD[1]});for(const z of [48.6,50,51.4])b.box(.28,.24,.06,-40.34,F+.12,z,{c:WOOD[0]});for(let i=0;i<8;i++){const z=48.68+i*.38,c=['#c2603a','#e0854a'][i%2];b.lathe([[.06,0],[.085,.13],[.095,.15]],-40.37,F+.265,z,{n:7,c});addFlower(b,-40.37,F+.38,z,.75+.4*randomAt2Offset(i,2),['#ff9ec4','#ffc857','#c9a4ff'][i%3])}
 for(const [z,l,s] of [[48.35,1.1,1],[50.75,1.7,2],[51.25,1.2,3],[52.3,1.9,4]])hangingVine(b,-40.46,F+2.36,z,l,s)
 for(const z of [52.42]){b.box(.05,.5,.05,-40.5,F+2.05,z,{c:GOLD});b.ball(.1,-40.58,F+1.86,z,{c:'#ffe2a0',gem:true,glow:true,s:[1,1.5,1]})}
 ctx.group('trail2');ctx.sign('Full left. Empty right.',-40.26,F+1.0,49.45,.9,.08,'#5a3520',W,'#ffe3a6');ctx.sign('Garden weather',-40.27,F+1.03,51.86,.42,.07,'#5a3520',W,'#ffe3a6')
}
// The outer wall of the Orchard shop: the range at dusk, cut in wood, over the shelf where walkers leave ropes, lamps and boots.
function gear(b){
 b.at(28.72,F,51.99,PI,()=>{const w=1.52
  sheet(b,-w,1.95,w,5.0,-.012,{c:'#6a3f86'});const L=[['#ffb27a',3.9,.5],['#e0708a',3.45,.6],['#8a3f7c',2.95,.55],['#3a5a6e',2.45,.4],['#2f7a5c',2.15,.18]]
  L.forEach(([c,h,a],k)=>{const n=7,z=-.03-.035*k,Y=i=>h+a*(((i+k)%2)?1:.1)*(.6+.5*randomAt2Offset(i,k+2));for(let i=0;i<n;i++){const x=lerp(-w,w,i/n),X=lerp(-w,w,(i+1)/n);quad(b,[x,1.95,z],[X,1.95,z],[X,Y(i+1),z],[x,Y(i),z],{c:mix(c,'#2a1040',i%2?.14:0)})}})
  b.ball(.27,.62,4.45,-.05,{c:['#ffd98c','#fff2c8'],glow:true,s:[1,1,.25]});b.ring(.42,.022,.62,4.45,-.06,{c:GOLD,n:18,s:[1,1,1]});for(let i=0;i<9;i++)b.ball(.028,-1.3+i*.3,4.55+.3*randomAt2Offset(i,8),-.03,{c:'#fff2c8',glow:true,detail:0})
  for(const [y,h] of [[5.02,.1],[1.93,.09]])b.box(2*w+.1,h,.14,0,y,-.06,{c:WOOD});for(const s of [-1,1])b.box(.1,3.1,.12,s*w,3.45,-.05,{c:WOOD})
  // a lit path of pins climbs the range
  for(const [i,[x,y]] of [[-1.2,2.25],[-.8,2.55],[-.35,2.5],[.05,2.85],[.45,3.1],[.3,3.5]].entries())b.ball(.03,x,y,-.2,{c:i===5?'#ff7f8f':'#ffe28a',glow:true,gem:true})
  // pegs: ropes in three colours, two lamps
  for(let i=0;i<5;i++){const x=-1.2+i*.6;b.cyl(.022,.16,x,1.74,-.08,{c:GOLD,rx:PI/2,n:5});if(i%2){b.bar([[x,1.74,-.12],[x,1.6,-.12]],.01,{c:GOLD,n:3});b.lathe([[.0,0],[.08,.03],[.09,.18],[.04,.25]],x,1.34,-.13,{n:6,c:['#ffcf6a','#fff2c8'],glow:true});b.lathe([[.1,0],[.05,.07],[0,.09]],x,1.56,-.13,{n:6,c:'#8a5a34'})}else for(let k=0;k<3;k++)b.ring(.15-.012*k,.018,x,1.56,-.07-.035*k,{c:['#ff8a5a','#5fd0c8','#ffc857'][i/2],n:10,s:[1,1.25,1]})}
  // the boot shelf, and the one boot that has been let
  b.box(2.9,.06,.32,0,.56,-.16,{c:WOOD});b.box(2.9,.06,.32,0,.12,-.16,{c:WOOD});for(const s of [-1.4,0,1.4])b.box(.07,.56,.28,s,.3,-.15,{c:WOOD[0]})
  const boot=(x,y,c,s)=>{b.lathe([[.075*s,0],[.07*s,.2*s],[.085*s,.24*s],[.06*s,.23*s]],x,y,-.13,{n:7,c:[mix(c,'#1a1024',.3),c]});b.ball(.085*s,x,y+.055*s,-.13-.09*s,{c,s:[.85,.62,1.3]});b.box(.15*s,.025,.3*s,x,y+.01,-.13-.05*s,{c:'#2a1a24'})}
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){const y=j?.59:.15,x=-1.22+i*.49,c=['#d2694a','#4f9a8a','#e0a84a','#8a5fb0','#c0506e'][(i+j*2)%5],s=.8+.4*randomAt2Offset(i,j+5);if(j&&i===3){boot(x,y,'#e0a84a',1.35);b.ball(.075,x,y+.36,-.13,{c:['#8fd86a','#d0f0a0']});eyes(b,x,y+.38,-.2,.9,3);for(const q of [-1,1])b.bar([[x+q*.03,y+.42,-.13],[x+q*.07,y+.5,-.13]],.008,{c:'#8fd86a',n:3})}else for(const d of [-.085,.085])boot(x+d,y,c,s)}
 })
 ctx.group('trail2');ctx.sign('Dry boots walk further',28.72,F+1.1,51.99+.035,1.1,.075,'#5a3520',PI,'#ffe3a6')
 // outside the rail the pier of the house wears a fall of blossom
 for(let i=0;i<9;i++){const z=52.25+i*.27;hangingVine(b,39.8,F+2.6+.25*(i%3),z,1.1+1.3*randomAt2Offset(i,6),i*1.7);if(i%2)b.ball(.09,39.72,F+1.7+.5*randomAt2Offset(i,3),z,{c:i%4===1?'#ff93c0':'#ffd0e2',gem:true,s:[1,1.4,1]})}
 b.bar([[39.8,F+2.62,52.1],[39.76,F+2.9,53.2],[39.8,F+2.7,54.6]],.05,{c:WOOD[1],n:5})
}
// The dial sign's back carries the tide it tells.
function dial(b){b.at(-13.86,F,11.35,0,()=>{b.box(.8,.86,.012,0,2.16,-.004,{c:'#17304e'});b.ring(.33,.03,0,2.18,-.03,{c:GOLD,n:16});for(let k=0;k<3;k++)for(let i=0;i<6;i++){const x=-.27+i*.09,h=.1+.07*((i+k)%2),y=1.94+k*.1,z=-.02-.012*k;quad(b,[x,y,z],[x+.09,y,z],[x+.09,y+.1+.07*((i+k+1)%2),z],[x,y+h,z],{c:['#8fe9ff','#3f9fd0','#2a6aa8'][k]})}b.ball(.055,.1,2.36,-.04,{c:'#ffe08a',glow:true,gem:true})})}
// Hushery is looked after: a scarf, a darned place, a pocket for notes nobody reads aloud.
function hushery(b){
 const F=12.24 // on a cushion of moss
 b.lathe([[1.2,-.16],[1.05,-.03],[.9,.0],[0,.0]],-29.4,F,3.1,{n:14,c:['#1f6a5c','#3f9a7a']})
 const C=['#ff9ab0','#ffd98c','#8fe0cf']
 for(let k=0;k<5;k++)b.lathe([[.2,0],[.262,.03],[.2,.062]],-29.87,F+1.0+k*.055,3.37,{n:9,c:C[k%3],s:[1,1,1.02]})
 b.at(-29.82,F,3.66,PI,()=>{for(let k=0;k<6;k++)b.box(.13,.06,.035,.012*k,.98-k*.062,-.02-.012*k,{c:C[k%3]});for(let i=0;i<4;i++)b.bar([[.02+i*.033,.62,-.085],[.025+i*.036,.53,-.09]],.007,{c:'#fff3da',n:3,smooth:false})})
 b.at(-28.87,F+1.42,3.47,PI,()=>{sheet(b,-.1,-.13,.1,.12,-.012,{c:'#e0708a'});sheet(b,-.05,-.04,.07,.07,-.018,{c:'#ffc857'});for(const s of [-1,1])for(let i=0;i<5;i++){b.box(.045,.012,.012,s*.1,-.11+i*.052,-.018,{c:'#fff3da'});if(i<4)b.box(.012,.045,.012,-.075+i*.05,s*.125,-.018,{c:'#fff3da'})}})
 b.at(-29.4,F,4.03,PI,()=>{both(b,[-.2,.56,-.0],[.2,.56,-.0],[0,.25,-.05],{c:'#6a4ab0'});both(b,[-.2,.56,0],[-.13,.3,-.03],[0,.25,-.05],{c:'#5a3a9a'});both(b,[.2,.56,0],[.13,.3,-.03],[0,.25,-.05],{c:'#7d5cc4'});b.box(.4,.035,.03,0,.565,-.012,{c:'#ffd98c'});for(const [x,r,c] of [[-.08,.2,'#fff3da'],[.05,-.15,'#ffd0e2']])b.box(.13,.16,.008,x,.63,.005,{c,rz:r});b.ball(.03,0,.33,-.055,{c:GOLD,gem:true});b.ball(.045,.16,.62,-.03,{c:['#c9a4ff','#f0e4ff']});eyes(b,.16,.64,-.07,.5)})
}
// Above the roof door: a fan of canes for the climbers, and the kite that got away from Paper Lane.
function canes(b){
 b.at(-40.44,F,50.1,W,()=>{const q=(t,r,z=-.05)=>[2.75*r*cos(t),2.72+2.45*r*sin(t),z],G=['#2f7f4f','#4fae62','#8fd06a','#ff93c0']
  for(let i=0;i<11;i++){const t=PI*(i+.5)/11;b.bar([q(t,.12),q(t,1)],.028,{c:WOOD,n:4,seg:1})}
  for(const r of [.42,.72,1])b.bar(Array.from({length:13},(_,i)=>q(PI*(.045+.91*i/12),r,-.085)),.022,{c:WOOD[1],n:4,seg:16});b.box(5.7,.08,.1,0,2.66,-.05,{c:WOOD})
  for(let i=0;i<66;i++){const r=i<24?.72:i<50?1:.42,t=PI*(.05+.9*randomAt2Offset(i,1)),p=q(t+.03*sin(i),r+.09*(randomAt2Offset(i,2)-.5),-.12);b.ball(.075+.06*randomAt2Offset(i,3),...p,{c:G[i%9===4?3:i%3],gem:true,s:[1.1,1.5,.6]})}
  const K=[-1.35,4.05,-.24],k=(x,y,z=0)=>[K[0]+x*.9-y*.35,K[1]+y*.9+x*.35,K[2]+z],T=k(0,.72),L=k(-.46,.18,.04),R=k(.46,.18,.04),B=k(0,-.75),M=k(0,.18,-.1)
  for(const [P,Q,c] of [[T,L,'#ff7a55'],[R,T,'#ffcf5a'],[L,B,'#ffe9c4'],[B,R,'#e8583c']])both(b,P,Q,M,{c});b.bar([B,k(.25,-1.05),k(-.05,-1.35),k(.3,-1.7),k(.05,-2)],.012,{c:'#ffe3a6',n:3,seg:10})
  for(const [x,y,c] of [[.2,-1.02,'#8fd6d0'],[0,-1.38,'#ffb7c4'],[.26,-1.72,'#8fd6d0']]){const o=k(x,y,-.02);for(const e of [-1,1])both(b,o,[o[0]+e*.15,o[1]+.08,o[2]],[o[0]+e*.15,o[1]-.08,o[2]],{c})}
 })
}
// The Atelier workshop seen through its window: three gowns on their stands against the lamp, and the smallest seamstress at the sill.
function workshop(b){
 b.at(-10,F,.44,PI,()=>{
  const w=.8,y0=.78,y1=2.95,M=GOLD,INK='#4a2358',arch=[];for(let i=0;i<=10;i++){const a=PI*i/10;arch.push([w*cos(a),y1-.5+.5*sin(a)])}
  // lamplit pane in four steps, pale in the middle
  const pane=(k,z,c)=>{const P=[[w*k,y0+.04],...arch.map(([x,y])=>[x*k,lerp(y0+1,y,.4+.6*k)]),[-w*k,y0+.04]];for(let i=1;i<P.length-1;i++)both(b,[...P[0],z],[...P[i],z],[...P[i+1],z],{c})}
  sheet(b,-.86,.12,.86,3.1,.0,{c:'#5a2a74'});pane(1,-.01,'#ffb27a');pane(.82,-.014,'#ffc48a');pane(.6,-.018,'#ffd9a4')
  // gowns as cut shapes: a bell, a comet, a tower of puffs, each on one leg
  const cut=(cx,z,s,pts)=>{const P=[...pts,...pts.slice().reverse().map(([x,y])=>[-x,y])];for(let i=0;i<pts.length-1;i++){const [r0,h0]=pts[i],[r1,h1]=pts[i+1];quad(b,[cx-r0*s,y0+h0*s,z],[cx+r0*s,y0+h0*s,z],[cx+r1*s,y0+h1*s,z],[cx-r1*s,y0+h1*s,z],{c:INK})}b.box(.02,.34*s,.01,cx,y0+.17*s,z,{c:INK});b.box(.2*s,.02,.01,cx,y0+.05,z,{c:INK})}
  cut(.46,-.03,1.08,[[.27,.3],[.22,.5],[.07,.95],[.13,1.22],[.045,1.34],[.045,1.4],[.21,1.55],[.0,1.48]])
  cut(-.05,-.045,1.2,[[.12,.28],[.1,.7],[.065,.95],[.12,1.18],[.04,1.3],[.05,1.36],[.0,1.36]]);both(b,[-.12,y0+.95,-.045],[-.42,y0+.3,-.045],[-.16,y0+.34,-.045],{c:INK});for(const q of [-1,1])b.bar([[-.05+q*.1,y0+1.4,-.045],[-.05+q*.24,y0+1.62,-.045],[-.05+q*.17,y0+1.78,-.045]],.014,{c:INK,n:4,seg:3})
  cut(-.53,-.03,1,[[.18,.3],[.21,.42],[.12,.56],[.17,.68],[.1,.82],[.13,.94],[.06,1.02],[.12,1.2],[.04,1.32],[.0,1.32]])
  b.bar([[.12,y1-.02,-.03],[.12,2.62,-.03]],.008,{c:INK,n:3,seg:1});b.lathe([[.13,-.02],[.05,.1],[.02,.13]],.12,2.52,-.04,{n:7,c:INK});b.ball(.045,.12,2.5,-.05,{c:'#fff4cf',glow:true,detail:0})
  // frame, glazing bars and a deep sill
  b.bar([[w,y0,-.05],[w,y1-.5,-.05],...arch.slice(1,-1).map(p=>[...p,-.05]),[-w,y1-.5,-.05],[-w,y0,-.05]],.045,{c:M,n:5,seg:22,smooth:false});for(const x of [-.27,.27])b.box(.024,1.9,.03,x,y0+.95,-.05,{c:M});b.box(2*w,.024,.03,0,y0+1.02,-.05,{c:M})
  b.box(1.76,.06,.24,0,y0-.03,-.11,{c:['#e8c8b4','#fff0e2']});for(const s of [-1,1])b.box(.07,.2,.16,s*.6,y0-.15,-.08,{c:M})
  // on the sill: reels, a pincushion fruit, and a worm with a thimble hat threading a needle
  for(const [x,c] of [[.62,'#ff7fb4'],[.5,'#5fd0c8']]){b.cyl(.045,.09,x,y0+.05,-.14,{c,n:8});for(const y of [0,.095])b.cyl(.055,.014,x,y0+y+.005,-.14,{c:'#fff0c8',n:8})}
  b.ball(.075,-.56,y0+.06,-.14,{c:['#c23a5a','#ff7f8f'],detail:1,s:[1,.8,1]});for(let i=0;i<5;i++)b.bar([[-.56,y0+.06,-.14],[-.56+.1*cos(i*1.3),y0+.17,-.14+.06*sin(i*1.3)]],.004,{c:'#ffffff',n:3,seg:1})
  b.bar([[.2,y0+.02,-.15],[.1,y0+.05,-.15],[.04,y0+.13,-.15],[.03,y0+.2,-.15]],t=>.034-.004*t,{c:['#7fc8ff','#c9ecff'],n:6,seg:7});b.lathe([[.045,0],[.036,.05],[0,.06]],.03,y0+.225,-.15,{n:7,c:M});eyes(b,.03,y0+.19,-.18,.62,3);b.bar([[-.06,y0+.03,-.17],[-.1,y0+.26,-.17]],.006,{c:'#ffffff',n:3,seg:1})
  // the lower wall: a smocked panel, so the plain part under the sill has a hand in it
  for(let i=0;i<8;i++)for(let j=0;j<3;j++){const x=-.77+.22*i,y=.16+.17*j,d=(i+j)%2;both(b,[x-.11,y+.085,-.012],[x,y,-.05],[x+.11,y+.085,-.012],{c:d?'#8a4aa0':'#9d5cb4'});both(b,[x-.11,y+.085,-.012],[x,y+.17,-.05],[x+.11,y+.085,-.012],{c:d?'#7a3a90':'#b070c4'})}
 })
 ctx.sign('Sewn tonight, worn tomorrow',-10,F+.745,.69,.9,.055,'#5a2a74',PI,'#ffe3a6')
}
// The back of the Lamp Studio: a fruit tree trained flat along wires, in a tub somebody has moved into.
function espalier(b){
 b.at(27.45,F,47.13,PI,()=>{
  const tx=.72,M=GOLD,G=['#2f7f4f','#4fae62','#8fd06a'];for(const y of [1.5,2.05,2.6]){b.bar([[-.98,y,-.05],[.98,y,-.05]],.007,{c:M,n:3,seg:1});for(const s of [-1,1])b.ball(.022,s*.98,y,-.05,{c:M,detail:0})}
  b.lathe([[.17,0],[.23,.36],[.25,.38],[.22,.4]],tx,0,-.27,{n:9,c:['#b5522f','#e88a4a']});b.ball(.2,tx,.37,-.27,{c:'#3a2436',detail:1,s:[1,.25,1]})
  b.bar([[tx,.36,-.24],[tx+.03,1,-.12],[tx-.02,1.8,-.07],[tx,2.72,-.06]],t=>.05*(1-.55*t),{c:WOOD,n:6,seg:12})
  for(const [y,l] of [[1.5,.55],[2.05,1.55],[2.6,1.62]]){b.bar([[tx,y-.14,-.08],[tx-.16,y-.01,-.07],[tx-l,y+.01,-.06]],t=>.03*(1-.6*t),{c:WOOD,n:5,seg:7});b.bar([[tx,y-.12,-.08],[tx+.12,y,-.07],[tx+.24,y+.02,-.06]],.018,{c:WOOD,n:4,seg:4})
   const n=Math.round(l/.085);for(let i=0;i<n;i++){const x=tx+.22-(l+.2)*(i+.5)/n,u=randomAt2Offset(i,y*7),a=(i%2?1:-1)*(.5+.6*u),L=.17+.07*u,c=G[i%3],q=[x+L*sin(a),y+.02+L*cos(a)*(i%3?1:-.8)],m=[(x+q[0])/2,(y+q[1])/2],d=[(q[1]-y)*.32,-(q[0]-x)*.32],z=-.075-.05*u;both(b,[x,y,z],[m[0]+d[0],m[1]+d[1],z-.035],[...q,z-.02],{c});both(b,[x,y,z],[...q,z-.02],[m[0]-d[0],m[1]-d[1],z-.03],{c:mix(c,'#133a2c',.3)})}
   for(let i=0;i<Math.round(l*2.6);i++){const x=tx-.1-(l-.1)*(i+.6)/Math.round(l*2.6),c=['#ff8a4a','#ff5f7a','#ffcf5a'][(i+Math.round(y*3))%3];b.bar([[x,y,-.07],[x,y-.1,-.11]],.007,{c:WOOD[0],n:3,seg:1});b.ball(.068,x,y-.17,-.12,{c:[mix(c,'#8a2030',.3),c],detail:1,s:[1,1.15,.9]})}}
  // the tub's tenant, a tiny lamp, and a wicker tray with two windfalls
  eyes(b,tx-.04,.44,-.46,.8,3);b.ball(.05,tx-.04,.42,-.42,{c:'#6fbf8a',detail:1});b.bar([[tx+.14,.4,-.33],[tx+.16,.6,-.38],[tx+.09,.62,-.42]],.008,{c:M,n:3,seg:4});b.ball(.028,tx+.09,.585,-.42,{c:'#ffe3a0',glow:true,detail:0})
  b.at(tx-.42,0,-.3,.3,()=>{b.lathe([[.12,0],[.17,.09],[.15,.09],[.11,.02]],0,0,0,{n:9,c:['#a5703a','#d9a25a']});for(const s of [-1,1])b.ball(.055,s*.055,.075,.02*s,{c:s>0?'#ff8a4a':'#ffcf5a',detail:1})})
 })
 ctx.sign('Windfalls are for whoever bends down',26.95,F+1.24,47.2,.62,.07,'#5a2f22',PI,'#ffe3a6')
}
export function buildWallCorners(){const b=builder();buttons(b);ribbons(b);paper(b);garden(b);gear(b);dial(b);hushery(b);workshop(b);espalier(b);canes(b);addTopFloorMeshes(b,'wall corners')}
