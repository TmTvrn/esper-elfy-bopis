// What frames the spring: the Falls table on the Loop with its little viaduct, and the lit display arches at the root columns.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {solid,lit,glass,mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {builder} from '../core/lean-builder.mjs'
import {fall} from '../render/water.mjs'
import {randomAt2Offset} from '../core/random.mjs'
import {lerp} from '../core/curves.mjs'
import {leafBlade} from './spring/plants.mjs'
const CZ=28,GOLD='#e8ae48',BRONZE='#8d5a2b',PLUM='#2f2350',VIOLET='#4f3a7d',LILAC='#7d62ad',NIGHT='#171345'
const rad=d=>d*PI/180
function put(b,name,group,moving){const g=b.done(false),out=new T.Group();out.name=name;if(moving)out.userData.moving=true;for(const [k,m] of [['solid',solid],['glow',lit],['glass',glass]])if(g[k]){const o=new T.Mesh(g[k],m);o.name=name;out.add(o)}ctx.group(group).add(out);return out}

// ---- the Falls table: five boats ride under five arches, water falls through the sixth ---------------------------------
const Y1=6.08,TZ=13.1,W=4.5
// a point on the tilted top: u along it, v up the slope, w above it
const S0=[.7,-.4],S1=[1.3,.36],L=Math.hypot(S1[0]-S0[0],S1[1]-S0[1]),tilt=Math.atan2(S1[0]-S0[0],S1[1]-S0[1])
const P=(u,v,w=0)=>[u,Y1+S0[0]+v*sin(tilt)+w*cos(tilt),TZ+S0[1]+v*cos(tilt)-w*sin(tilt)]
const Q=(b,a,c,d,e,o)=>{b.tri(a,d,c,o);b.tri(a,e,d,o)}       // corners clockwise as seen from outside
// a box on the slope
function brick(b,u0,u1,v0,v1,w0,w1,o){const p=(i,j,k)=>P(i?u1:u0,j?v1:v0,k?w1:w0);Q(b,p(0,0,1),p(0,1,1),p(1,1,1),p(1,0,1),o);Q(b,p(0,0,0),p(0,0,1),p(1,0,1),p(1,0,0),o);Q(b,p(1,1,0),p(1,1,1),p(0,1,1),p(0,1,0),o);Q(b,p(0,1,0),p(0,1,1),p(0,0,1),p(0,0,0),o);Q(b,p(1,0,0),p(1,0,1),p(1,1,1),p(1,1,0),o)}
function fallsTable(){
 const b=builder(),h=W/2
 // carved base: a night stone chest on a gold plinth, arched like the pool's own rim
 b.chamfer(W+.24,.12,.98,0,Y1+.06,TZ,{c:[BRONZE,GOLD],r:.03});b.chamfer(W+.06,.56,.84,0,Y1+.4,TZ,{c:[PLUM,VIOLET],r:.05})
 for(const s of [-1,1]){Q(b,[-h-.1,Y1+.66,TZ-.46],[-h-.1,Y1+1.28,TZ+.42],[h+.1,Y1+1.28,TZ+.42],[h+.1,Y1+.66,TZ-.46],{c:PLUM})
  const x=s*(h+.1),A=[x,Y1+.6,TZ-.46],B=[x,Y1+.66,TZ-.46],C=[x,Y1+1.28,TZ+.42],D=[x,Y1+.6,TZ+.42];s>0?Q(b,A,B,C,D,{c:VIOLET}):Q(b,A,D,C,B,{c:VIOLET})}
 Q(b,[-h-.1,Y1+.6,TZ-.46],[-h-.1,Y1+.66,TZ-.46],[h+.1,Y1+.66,TZ-.46],[h+.1,Y1+.6,TZ-.46],{c:GOLD});Q(b,[h+.1,Y1+.6,TZ+.42],[h+.1,Y1+1.28,TZ+.42],[-h-.1,Y1+1.28,TZ+.42],[-h-.1,Y1+.6,TZ+.42],{c:VIOLET})
 for(const f of [-1,1])for(let i=0;i<7;i++){const x=lerp(-h+.36,h-.36,i/6),z=TZ+f*.43;b.bar([[x-.3,Y1+.16,z],[x-.26,Y1+.36,z],[x,Y1+.54,z],[x+.26,Y1+.36,z],[x+.3,Y1+.16,z]],.018,{c:GOLD,n:4,seg:10});b.ball(.055,x,Y1+.3,z,{c:i%2?'#ffd27a':'#39d8e6',gem:true,glow:true,s:[.8,1.5,.5]})}
 // panel: a night field in a double gold frame
 brick(b,-h,h,0,L,-.01,.012,{c:NIGHT});for(const [v0,v1] of [[-.02,.03],[L-.03,L+.02]])brick(b,-h-.03,h+.03,v0,v1,0,.045,{c:GOLD});for(const u of [-h,h])brick(b,u-.03,u+.03,-.02,L+.02,0,.045,{c:GOLD})
 brick(b,-h+.08,h-.08,.07,.08,.01,.02,{c:'#ffe3a6',glow:true})
 for(let i=0;i<46;i++){const u=lerp(-h+.12,h-.12,randomAt2Offset(i,1)),v=.6*L+.36*L*randomAt2Offset(i,2);b.ball(.007+.008*randomAt2Offset(i,3),...P(u,v,.016),{c:'#fff4cf',glow:true,detail:0})}
 for(const s of [-1,1])for(let j=0;j<2;j++)b.ball(.035,...P(s*(h-.09),j?L-.09:.1,.03),{c:'#ffd98a',gem:true,glow:true,detail:0})
 // viaduct: six arches in high relief
 const n=6,x0=-h+.2,w=(W-.4)/n,vb=.12,vt=.53,spring=.3
 for(let i=0;i<=n;i++){const u=x0+w*i;brick(b,u-.05,u+.05,vb,vt,.0,.12,{c:[GOLD,'#d3973a'][i%2]});brick(b,u-.075,u+.075,vb-.02,vb+.03,0,.14,{c:BRONZE});brick(b,u-.07,u+.07,spring-.015,spring+.02,0,.135,{c:'#ffe0a0'})}
 for(let i=0;i<n;i++){const u=x0+w*(i+.5),r=w/2-.05,arc=[];for(let k=0;k<=8;k++){const a=PI*k/8;arc.push([u-r*cos(a),spring+.17*sin(a)])}
   for(let k=0;k<8;k++){const [a,c]=arc[k],[d,e]=arc[k+1];Q(b,P(a,c,.1),P(a,vt,.1),P(d,vt,.1),P(d,e,.1),{c:k%2?'#dca044':GOLD});Q(b,P(a,c,0),P(a,c,.1),P(d,e,.1),P(d,e,0),{c:BRONZE})}
   b.bar(arc.map(([a,c])=>P(a,c,.105)),.012,{c:'#ffe9b0',n:4,seg:12})
   if(i<5){ // a petal boat with its seed, moored in the arch
     const c=['#ff5fa8','#ff8a5c','#b06cf0','#ffc14d','#39cdb6'][i],K=8,R=.19,v0=.27,up=[],lo=[];for(let k=0;k<=K;k++){const a=PI*k/K;up.push([u-R*cos(a),v0-.035*sin(a)]);lo.push([u-R*cos(a),v0-.12*sin(a)])}
     for(let k=0;k<K;k++){const d=j=>.03+.09*sin(PI*j/K);Q(b,P(...lo[k],.012),P(...up[k],d(k)),P(...up[k+1],d(k+1)),P(...lo[k+1],.012),{c:mix(c,k%2?'#ffffff':'#5a1a5e',.14),glow:true})}
     b.ball(.05,...P(u,v0-.005,.07),{c:'#ffb44a',glow:true,s:[1,1.1,1]});b.ball(.016,...P(u,v0+.055,.075),{c:'#fff3b0',glow:true,detail:0});for(const s of [-1,1])b.bar([P(u+s*R,v0,.04),P(u+s*(R+.025),v0+.04,.045),P(u+s*(R-.005),v0+.06,.045)],.008,{c:'#ffe3a6',n:4,seg:4})
     for(const v of [.14,.165])b.bar([P(u-.22,v,.02),P(u-.08,v+.012,.02),P(u+.08,v-.008,.02),P(u+.22,v,.02)],.006,{c:'#54d9f0',glow:true,n:3,seg:6})}
 }
 // the sixth arch lets the water through, from a slot under the rails into a small bowl on the ledge
 {const u=x0+w*5.5;for(let k=0;k<3;k++)fall({group:'spring',tone:'spring',from:P(u-.14+.14*k,.46,.05),to:P(u-.17+.17*k,.03,.14),w:.13,speed:1.1,bow:.5});for(let k=0;k<9;k++)b.ball(.022+.016*randomAt2Offset(k,4),...P(u-.24+.06*k,.03+.02*randomAt2Offset(k,6),.13),{c:'#eaffff',glow:true,detail:0})}
 // deck and rails, running on over the gap
 brick(b,-h+.12,h-.12,vt,vt+.035,0,.15,{c:'#ffd27a'});for(let i=0;i<48;i++){const u=lerp(-h+.16,h-.16,i/47);brick(b,u-.008,u+.008,vt+.035,vt+.05,.03,.13,{c:BRONZE})}for(const q of [.05,.11])brick(b,-h+.12,h-.12,vt+.05,vt+.06,q-.006,q+.006,{c:'#fff0c8'})
 put(b,'falls-table','spring')
 // the little train: engine and three cars, free to run along the deck
 const t=builder(),V0=vt+.075,car=(u,l,c,eng)=>{brick(t,u,u+l,V0,V0+.115,.02,.14,{c});brick(t,u-.008,u+l+.008,V0+.115,V0+.135,.01,.15,{c:GOLD});for(let k=0;k<(eng?1:3);k++)brick(t,u+l*(eng?.72:(k+.22)/3.1),u+l*(eng?.92:(k+.72)/3.1),V0+.045,V0+.09,.14,.146,{c:'#fff0a8',glow:true});for(const q of [.18,.5,.82])t.ball(.022,...P(u+l*q,V0-.004,.145),{c:'#ffd98a',detail:0})
   if(eng){brick(t,u-.1,u,V0,V0+.075,.035,.125,{c:'#2bb7a6'});brick(t,u-.075,u-.045,V0+.075,V0+.13,.065,.095,{c:GOLD});t.ball(.018,...P(u-.105,V0+.045,.08),{c:'#fff6c8',glow:true,detail:0})}}
 car(-1.55,.24,'#e0563f',true);for(let i=0;i<3;i++)car(-1.27+.4*i,.36,['#1f9d8f','#2f7fd0','#8a57c8'][i]);put(t,'falls-train','spring',true)
 // two cushioned wings along the rail, for a rest with the water at your back or your shoulder
 const s=builder();for(const k of [-1,1]){const A=j=>-PI/2+k*rad(12.2+j*1.55),p=(j,r,y)=>[r*cos(A(j)),Y1+y,CZ+r*sin(A(j))]
   for(let j=0;j<5;j++){for(const [r0,y0,r1,y1,c] of [[15.3,0,15.3,.36,VIOLET],[15.3,.36,14.6,.36,GOLD],[14.6,.36,14.6,0,VIOLET]]){const a=p(j,r0,y0),d=p(j+1,r0,y0),e=p(j+1,r1,y1),f=p(j,r1,y1);k>0?Q(s,a,f,e,d,{c}):Q(s,a,d,e,f,{c})}
     const m=A(j+.5),[x,,z]=p(j+.5,14.95,0);s.chamfer(.385,.13,.62,x,Y1+.43,z,{c:['#3aa9ab','#7a5fc0'][j%2],r:.045,ry:PI/2+m});s.ball(.035,...p(j+.5,15.31,.18),{c:'#ffd27a',gem:true,glow:true,detail:0})}
   for(const j of [0,5]){const [x,,z]=p(j,14.95,0);s.lathe([[.2,0],[.17,.1],[.1,.3],[.15,.52],[0,.58]],x,Y1,z,{n:8,c:[PLUM,LILAC]});s.ball(.09,x,Y1+.68,z,{c:'#ffe9b0',gem:true,glow:true,s:[1,1.4,1]})}}
 put(s,'falls-wings','spring')
}

// ---- lit display arches ---------------------------------------------------------------------------------------------------
const GEMS=['#ff7fb4','#ffb35c','#7fe9e2','#b79bff','#ffe08a','#8ff0b0','#ff8f7a','#8fc4ff']
function piece(b,k,x,y,z){const c=GEMS[(k*5+3)%8],d=mix(c,'#7a2c6a',.35),t=k%6,s=.85+.3*randomAt2Offset(k,2)
 if(t===0)b.lathe([[.045,0],[.06,.05],[.05,.12],[.018,.16],[.03,.2]],x,y,z,{n:6,c:[d,c],glow:true,s})
 else if(t===1)b.ball(.07,x,y+.1*s,z,{c,gem:true,glow:true,s:[.75,1.5*s,.75]})
 else if(t===2){b.ball(.062,x,y+.09,z,{c,glow:true,detail:1});b.cyl(.045,.03,x,y+.015,z,{c:GOLD,n:7})}
 else if(t===3)b.lathe([[.06,0],[.035,.1],[0,.26*s]],x,y,z,{n:5,c:[d,c],glow:true})
 else if(t===4){b.chamfer(.11,.1,.1,x,y+.05,z,{c:d,r:.015});b.box(.114,.016,.104,x,y+.05,z,{c:'#fff0c0',glow:true});b.ball(.024,x,y+.115,z,{c:'#fff0c0',glow:true,detail:0})}
 else{b.lathe([[.03,0],[.015,.04],[.06,.1],[.07,.15]],x,y,z,{n:7,c:[GOLD,c],glow:true})}
}
// One case with a pointed arch, open on both faces: 1.2 m wide, 2.55 m high.
function arch(b,seed,wd=1.2,H=2.5,k=1){
 const w=wd/2,sp=H-.95,path=[[-w+.1,.38],[-w+.1,sp],[-w*.72,sp+.34],[-w*.34,sp+.56],[0,sp+.7],[w*.34,sp+.56],[w*.72,sp+.34],[w-.1,sp],[w-.1,.38]],D=.21*k
 b.box(wd+.1,.14,.56*k,0,.07,0,{c:[BRONZE,GOLD]});b.chamfer(wd,.28,.48*k,0,.26,0,{c:[PLUM,VIOLET],r:.03});b.box(wd+.02,.03,.5*k,0,.4,0,{c:GOLD})
 b.slab(path,.03,0,0,0,{c:['#7a3d5e','#c07a5a']})                                        // warm back board, lit from above by the lantern
 for(let i=0;i<path.length-1;i++){const [a,c]=path[i],[d,e]=path[i+1],o={c:i%2?'#6a4796':'#5a3b85'};for(const z of [-1,1])Q(b,[a,c,0],[a,c,z*D],[d,e,z*D],[d,e,0],o),Q(b,[d,e,0],[d,e,z*D],[a,c,z*D],[a,c,0],o)}
 // outer body fills from the arch to a stepped gable
 const out=[[-w,.38],[-w,sp+.1],[-w,sp+.52],[-w*.45,H-.1],[0,H],[w*.45,H-.1],[w,sp+.52],[w,sp+.1],[w,.38]]
 for(const z of [-D,D])for(let i=0;i<8;i++){const o={c:i%2?VIOLET:'#5a4490'},A=[...path[i],z],B=[...path[i+1],z],C=[...out[i+1],z],E=[...out[i],z];Q(b,A,B,C,E,o);Q(b,A,E,C,B,o)}
 for(let i=0;i<8;i++){const [a,c]=out[i],[d,e]=out[i+1],o={c:PLUM};Q(b,[a,c,-D],[a,c,D],[d,e,D],[d,e,-D],o)}
 for(const z of [-D-.01,D+.01]){b.bar(path.map(([x,y])=>[x,y,z]),.032,{c:GOLD,n:4,smooth:false});b.bar(path.map(([x,y])=>[x*.95,y-.012,z*.98]),.012,{c:'#ffe9b0',glow:true,n:3,smooth:false});b.bar(out.slice(2,7).map(([x,y])=>[x,y+.02,z]),.022,{c:GOLD,n:4,smooth:false});b.ball(.07,0,H-.17,z,{c:'#39d8e6',gem:true,glow:true,s:[.8,1.4,.5]})}
 for(const f of [-1,1]){
   for(let r=0;r<3;r++){const y=.42+r*.4;if(r){b.box(wd-.22,.022,.17*k,0,y-.012,f*.1*k,{c:'#a86f3a'});b.box(wd-.22,.012,.012,0,y-.006,f*.188*k,{c:'#ffd98c',glow:true})}const m=4;for(let i=0;i<m;i++)piece(b,(seed*7+r*5+i*3+(f>0?11:0))%97,(i-(m-1)/2)*(wd-.34)/m,y,f*.105*k)}
   b.bar([[0,sp+.68,f*.1],[0,sp+.5,f*.1]],.006,{c:GOLD,n:3,seg:2});b.ball(.085,0,sp+.38,f*.1,{c:'#ffd27a',gem:true,glow:true,s:[.8,1.5,.6]})
 }
 // the narrow sides carry a framed panel with a gem
 for(const s of [-1,1]){const x=s*(w+.012),d=D*.68,hh=(sp-.5)/2,y=.45+hh;b.box(.02,hh*2,d*2,x,y,0,{c:['#4a2f86','#7a58b8']});for(const z of [-d,d])b.box(.035,hh*2,.03,x,y,z,{c:GOLD});for(const v of [-hh,hh])b.box(.035,.03,d*2,x,y+v,0,{c:GOLD});b.ball(.07,x,y,0,{c:'#39d8e6',gem:true,glow:true,s:[.4,1.7,1]});for(const v of [-.36,.36])b.ball(.035,x,y+v,0,{c:'#ffd98c',s:[.4,1,1],detail:0})}
 // a planted crown
 for(let i=0;i<10;i++){const t=randomAt2Offset(seed,i),x=lerp(-w,w,t),y=lerp(H,sp+.5,Math.pow(Math.abs(x)/w,1.4))+.03;leafBlade(b,[x,y,(randomAt2Offset(i,seed)-.5)*.3],randomAt2Offset(seed,i+9)*tau,.3+.16*randomAt2Offset(i,seed+2),.095,['#1f7f83','#3fb7a6','#2a8f74'][i%3],.35)
  if(i%2)b.ball(.055,x,y+.08,(randomAt2Offset(i,seed+1)-.5)*.34,{c:['#ff7fb4','#ffc9e0'][i>>1&1],gem:true,s:1.2})}
 const s=seed%2?1:-1;for(let i=0;i<7;i++)b.ball(.055-.004*i,s*(w+.02),sp+.5-i*.13,.08*sin(i),{c:i%3===2?'#ff8fbe':'#2a8f74',s:[1.15,1.6,1],gem:true})
}
// Angle round the spring and side of the column. The lift doors, the stream, the two landings and the view from the gate stay open.
export const ARCHES={0:[[7,1],[33,-1],[33,1],[67,-1],[67,1],[97,1],[127,-1],[127,1],[162,-1],[162,1],[187,1],[217,-1],[217,1],[337,-1],[337,1]],1:[[33,-1],[67,1],[127,-1],[162,-1],[217,1],[244,-1],[307,1],[337,-1]]}
function arches(){for(const l of ['0','1']){const b=builder();ARCHES[l].forEach(([d,s],i)=>{const a=rad(d+s*3.7),r=l==='1'?14.66:14.75;b.at(r*cos(a),l==='1'?6.08:.08,CZ+r*sin(a),PI/2+a,()=>arch(b,i+(l==='1'?40:3),l==='1'?1.04:1.2,l==='1'?2.2:2.5,l==='1'?.72:1))});put(b,'display-arches','trail'+l)}}
export function buildSpringSurrounds(){fallsTable();arches()}
