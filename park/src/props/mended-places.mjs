// Old damage, mended by hand. One place per land: something broke long ago and somebody who lives there put it right with
// what they had. The same big cross-sewn button is left on every repair. Nothing here is on a ride, a stair or a railing.
// Press a button and the thing it holds does one small silly thing for a second. The passport keeps the buttons; the twelve
// that guests can reach sew the last patch into the star quilt in Tumble Grove (north-tumble.mjs). The two crew ones are extra.
import * as T from 'three'
import {fit,pal} from '../style/walls.mjs'
import {PI,tau,sin,cos,mix,builder,solid} from '../core/prop-kit.mjs'
import {ctx} from '../core/scene-context.mjs'
import {every} from '../core/clock.mjs'
import {cue} from '../sound/index.mjs'
import {addTouchable} from '../core/touchables.mjs'
const E_=PI/2,W_=-PI/2,N_=PI,GOLD='#ffcf6a',CREAM='#fff1d2',DARK='#120d1c',STEEL='#b9c3d2',STEEL2='#7d889c',WOOD='#b98350',WOOD2='#7c5233'

// a broken line: P [[x,y,half width]..] at depth z, a dark gap between two light lips
const side=(P,k)=>P.map(([x,y,w],i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)],L=Math.hypot(c[0]-a[0],c[1]-a[1]);return[x-(c[1]-a[1])/L*w*k,y+(c[0]-a[0])/L*w*k]})
function crack(b,P,z,lip){
 const A=side(P,1),B=side(P,-1)
 b.slab([...B,...A.slice().reverse()],.012,0,0,z-.006,{c:DARK})
 for(const q of[A,B])b.bar(q.map(([x,y])=>[x,y,z-.008]),.017,{c:lip,n:4,smooth:false})
}
// cord across a broken line at the given shares of its length: crossed, through studs on both sides, with a bow at the end
function lace(b,P,z,at,c,o={}){
 const {off=.13,r=.017,stud=GOLD,bow=true}=o,len=[0];for(let i=1;i<P.length;i++)len.push(len[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))
 const L=len.at(-1),pt=t=>{let i=1;while(i<P.length-1&&len[i]<t*L)i++;const f=(t*L-len[i-1])/(len[i]-len[i-1]);return[0,1].map(k=>P[i-1][k]+(P[i][k]-P[i-1][k])*f)}
 const a=P[0],e=P.at(-1),nx=-(e[1]-a[1]),ny=e[0]-a[0],nl=Math.hypot(nx,ny),H=at.map(t=>{const [x,y]=pt(t);return[1,-1].map(k=>[x+nx/nl*off*k,y+ny/nl*off*k])})
 for(const h of H)for(const [x,y] of h)b.cyl(.036,.03,x,y,z-.012,{c:stud,rx:PI/2,n:6})
 const line=(p,q)=>b.bar([[...p,z-.03],[(p[0]+q[0])/2,(p[1]+q[1])/2,z-.05],[...q,z-.03]],r,{c,n:4,smooth:false})
 for(let i=1;i<H.length;i++){line(H[i-1][0],H[i][1]);line(H[i-1][1],H[i][0])}
 if(bow){const [[x0,y0],[x1,y1]]=H.at(-1),x=(x0+x1)/2,y=(y0+y1)/2;line(H.at(-1)[0],H.at(-1)[1])
  for(const s of[-1,1]){b.bar([[x,y,z-.06],[x+s*.16,y+.09,z-.07],[x+s*.19,y-.03,z-.07],[x,y,z-.06]],r,{c,n:4,seg:7});b.bar([[x,y,z-.06],[x+s*.08,y-.12,z-.06],[x+s*.07,y-.25,z-.05]],r,{c,n:4,seg:4})}
  b.ball(.034,x,y,z-.065,{c,detail:0})}
}
// the mender's button
function button(b,x,y,z,c,thread){
 b.cyl(.115,.035,x,y,z-.018,{c,rx:PI/2,n:12});b.ring(.1,.016,x,y,z-.036,{c:mix(c,'#ffffff',.35),n:12,m:4})
 for(const r of[PI/4,-PI/4])b.box(.125,.02,.014,x,y,z-.044,{c:thread,rz:r})
}
const blob=(n,rx,ry,wob=0,k=5)=>Array.from({length:n},(_,i)=>{const a=tau*i/n,r=1+wob*sin(k*a+.7);return[rx*r*cos(a),ry*r*sin(a)]})
const plate=(w,h,cut)=>[[-w/2+cut,-h/2],[w/2-cut,-h/2],[w/2,-h/2+cut],[w/2,h/2-cut],[w/2-cut,h/2],[-w/2+cut,h/2],[-w/2,h/2-cut],[-w/2,-h/2+cut]]
const rope=(b,x,y,z,w,d,c,n=4)=>{for(let i=0;i<n;i++)b.box(w,.032,d,x,y+(i-(n-1)/2)*.037,z,{c:i%2?c:mix(c,'#000000',.18),rz:.05})}

const SET={
 // a big pearl shell, split from the rim to the hinge and laced with gold cord
 tide(b,m,press){const c=pal('tide'),z=-.21,n=9,R=.86,rim=[]
  m([0,1.32,0],b=>b.at(0,1.32,0,0,()=>{
   for(let i=0;i<=n;i++){const a=PI*(.02+.96*i/n);rim.push([R*cos(a),R*1.12*sin(a)+.02]);if(i<n){const m=PI*(.02+.96*(i+.5)/n);rim.push([R*1.1*cos(m),R*1.23*sin(m)+.02])}}
   b.slab([[-.2,-.2],[.2,-.2],...rim],.12,0,0,z+.06,{c:['#c97fae','#ffe3ea'],bevel:.015});b.slab(plate(.62,.24,.07),.16,0,-.16,z+.05,{c:c.metal,bevel:.015})
   for(let i=1;i<n;i++){const a=PI*(.02+.96*i/n);if(Math.abs(i-5.5)<1)continue;b.bar([[.12*cos(a),.06,z-.012],[R*.95*cos(a),R*1.07*sin(a)+.02,z-.012]],.018,{c:'#e79cc0',n:4,smooth:false})}
   const P=[[-.2,1.04,.07],[-.05,.8,.055],[-.17,.62,.05],[.03,.4,.04],[-.06,.2,.03],[.02,0,.012]];crack(b,P,z-.014,'#fff6ee');lace(b,P,z-.014,[.06,.24,.42,.6,.78],GOLD,{stud:c.pop})
  }),(w,e,s)=>{const k=Math.abs(sin(tau*s));return{sx:1+.13*k,sy:1+.07*k}})
  press(.5,1.74,z-.014,'#39d8e6',CREAM)
 },
 // a round shield with a deep dent; the dent was hammered into a star, and the hammer still hangs there
 star(b,m,press){const z=-.17
  b.lathe([[.84,0],[.84,.17],[.8,.2],[.6,.2],[.5,.13],[.3,.085],[.001,.075]],0,1.98,z,{c:[STEEL2,'#e4ebf6'],rx:E_,n:20});b.ring(.82,.035,0,1.98,z-.19,{c:'#157a80',n:20,m:5})
  const s=[];for(let i=0;i<16;i++){const a=E_+tau*i/16,r=i%2?.2:i%4?.36:.5;s.push([r*cos(a),r*sin(a)])}
  m([0,1.98,z],b=>{b.slab(s,.05,0,1.98,z-.17,{c:['#e09a2c','#ffe08a'],bevel:.02});b.cyl(.1,.05,0,1.98,z-.21,{c:'#fff3c4',rx:E_,n:8})},(w,e)=>({rz:tau*e,z:-.1*w,s:1+.3*w}))
  for(let i=0;i<14;i++){const a=tau*i/14+.2;b.cyl(.036,.012,(.68+.035*sin(i*5))*cos(a),1.98+(.68+.035*sin(i*5))*sin(a),z-.202,{c:i%2?STEEL2:'#8f9bb2',rx:E_,n:6})}
  b.bar([[.74,1.38,-.1],[.74,1.38,-.37],[.74,1.43,-.39]],.018,{c:GOLD,n:5,smooth:false})
  m([.74,1.4,-.33],b=>b.at(.74,1.36,-.33,0,()=>{b.box(.055,.5,.05,0,-.2,0,{c:[WOOD2,WOOD],bevel:.01});b.cyl(.075,.26,0,.06,0,{c:STEEL2,n:8,rz:E_})}),(w,e,s)=>({rz:1.1*Math.abs(sin(tau*s))*(1-s*.4)}))
  press(-.72,1.42,-.24,'#ffd24a','#7a1f4a')
 },
 // a pipe that swelled up like a snake with a dinner: bandaged, clamped, good as new
 pipe(b,m,press){const c=pal('pipe'),z=-.24,y=1.72
  b.cyl(.13,1.95,0,1.75,z,{c:['#8a4c2e','#d08050'],n:10});
  m([0,y,z],b=>{b.ball(.4,0,y,z,{c:'#c9713f',s:[1,1.12,.52],n:14})
  for(const q of[.86,1.14,2.32,2.62]){b.cyl(.19,.07,0,q,z,{c:c.metal,n:10});for(const s of[-1,1])b.ball(.03,s*.1,q,z-.17,{c:'#dff5e6',detail:0})}
  for(const [q,r] of[[.0,.32],[.17,-.26],[-.18,-.2],[.31,.2]]){const w=.4*Math.sqrt(1-Math.pow(q/.47,2))
   b.bar([[-w,y+q-w*Math.tan(r),z],[-w*.7,y+q-w*.7*Math.tan(r),z-.155],[0,y+q,z-.225],[w*.7,y+q+w*.7*Math.tan(r),z-.155],[w,y+q+w*Math.tan(r),z]],.058,{c:Math.abs(q)<.1?CREAM:'#e8cfa4',n:6,seg:8})}
  b.bar([[-.34,y-.34,z-.12],[-.3,y-.2,z-.16],[-.22,y-.42,z-.13]],.02,{c:CREAM,n:4,seg:5})},(w,e,s)=>({sx:1+.26*w,sy:1+.12*w+.05*sin(s*38)*(1-s)}))
  m([.06,1.98,-.5],b=>{b.ball(.16,.06,1.98,-.5,{c:['#58cfe8','#e6fbff'],n:10});b.ball(.03,.0,2.05,-.63,{c:'#ffffff',detail:0})},(w,e,s)=>s>.18&&s<.96?{s:.15+1.1*e,x:.28*e+.04*sin(s*14),y:.62*e}:{s:0})
  press(.02,y+.02,z-.27,c.pop,'#3b2a63')
 },
 // a signal post with a bad kink, held straight by a plank, four ropes and a good eye
 yard(b,m,press){const z=-.2,P=[[0,.46,z],[0,1.25,z],[.24,1.72,z],[0,2.2,z],[0,3.0,z]]
  b.bar(P,.075,{c:STEEL,n:4,smooth:false});b.bar(P.map(([x,y,q])=>[x-.012,y,q-.075]),.022,{c:'#f1f6fb',n:4,smooth:false})
  b.box(.17,2.2,.07,-.17,1.72,z-.04,{c:[WOOD2,'#d9a463'],bevel:.015});for(const y of[.72,2.7])b.ball(.025,-.17,y,z-.09,{c:STEEL2,detail:0})
  for(const [y,w] of[[.98,.36],[1.32,.42],[2.12,.42],[2.46,.36]])rope(b,-.075,y,z-.035,w,.21,'#f3d79a')
  b.bar([[-.15,1.72,z-.09],[.3,1.78,z-.09],[.3,1.66,z-.09],[-.15,1.7,z-.09]],.018,{c:'#f3d79a',n:4,smooth:false})
  m([0,3.05,z],b=>{b.cyl(.27,.1,0,3.05,z-.02,{c:'#2a3240',rx:E_,n:14});b.ring(.26,.03,0,3.05,z-.075,{c:'#ff9238',n:14,m:4});b.cyl(.18,.02,0,3.05,z-.08,{c:'#d6f04a',rx:E_,n:12})
  b.box(.42,.07,.02,.0,3.05,z-.1,{c:CREAM,rz:.6});b.box(.42,.07,.02,.0,3.05,z-.106,{c:'#ffe0b0',rz:-.6})},w=>({rz:-.4*w}))
  m([.1,2.5,z-.16],b=>{for(let i=0;i<4;i++)b.box(.13,.13,.035,.1,2.5-.07-.13*i,z-.16,{c:i%2?CREAM:'#e8482f'});b.cyl(.06,.05,.1,2.5,z-.18,{c:STEEL2,rx:E_,n:8});b.ball(.08,.1,1.98,z-.16,{c:'#ffb845',s:[1,1,.5],detail:1})},(w,e,s)=>({rz:2.55*Math.min(1,1.5*w)}))
  press(-.17,1.72,z-.075,'#e8482f',CREAM)
 },
 // a hole in the fruit tank, closed with the lid of the biggest pan in the kitchen
 market(b,m,press){const c=pal('market'),z=-.2
  for(const [a,l] of[[.5,.24],[1.5,.2],[2.5,.26],[3.7,.2],[4.5,.16],[5.6,.24]]){const u=cos(a),v=sin(a),R=.42;crack(b,[[u*R,v*R,.05],[u*(R+l*.4)-v*.05,v*(R+l*.4)+u*.05,.03],[u*(R+l*.7)+v*.03,v*(R+l*.7)-u*.03,.02],[u*(R+l),v*(R+l),.006]],z,'#f7c48a')}
  m([0,0,z],b=>{b.lathe([[.45,0],[.46,.04],[.41,.05],[.36,.08],[.2,.13],[.001,.145]],0,0,z,{c:['#c98a2c','#ffe39a'],rx:E_,n:18});b.ring(.43,.028,0,0,z-.05,{c:'#ab7048',n:18,m:4})
  for(let i=0;i<8;i++){const a=tau*(i+.5)/8;b.ball(.036,.385*cos(a),.385*sin(a),z-.075,{c:'#5b2440',detail:0})}
  b.bar([[-.1,.04,z-.13],[-.08,.04,z-.2],[.08,.04,z-.2],[.1,.04,z-.13]],.026,{c:'#1f8f86',n:5,smooth:false})},(w,e,s)=>({rz:.5*sin(s*25)*(1-s),x:.012*sin(s*40)*(1-s)}))
  press(.2,-.19,z-.105,c.pop,'#6e2838')
 },
 // a wheel that lost two teeth: one is a peg now, one is a spoon; the split is held by a spring
 clock(b,m,press){const c=pal('clock'),z=-.25,R=.6,Y=1.86
  m([0,Y,0],b=>b.at(0,Y,0,0,()=>{
   b.cyl(R,.18,0,0,z+.09,{c:['#b9683d','#f2b184'],rx:E_,n:22});b.ring(R-.05,.03,0,0,z-.004,{c:'#ffd9a8',n:22,m:4})
   for(let i=0;i<12;i++){const a=tau*i/12+.13;if(i===2||i===4)continue;b.box(.19,.17,.13,(R+.07)*cos(a),(R+.07)*sin(a),z+.07,{c:'#d98a5c',rz:a-E_,bevel:.02})}
   {const a=tau*2/12+.13;b.box(.13,.42,.1,(R+.02)*cos(a),(R+.02)*sin(a),z-.02,{c:['#d9a463',CREAM],rz:a-E_,bevel:.03})}
   {const a=tau*4/12+.13,p=k=>[k*cos(a),k*sin(a)];b.bar([[...p(.3),z-.04],[...p(R+.12),z-.04]],.026,{c:STEEL,n:5,smooth:false});b.ball(.13,...p(R+.18),z-.04,{c:'#e4ebf6',s:[.8,1.25,.3],n:10});for(const k of[.38,.5])b.box(.16,.035,.06,...p(k),z-.04,{c:'#1f6a56',rz:a-E_})}
   const P=[[-.56,.12,.06],[-.42,-.02,.05],[-.3,.06,.04],[-.13,-.03,.02]];crack(b,P,z,'#ffd9a8')
   const h=[];for(let i=0;i<=30;i++){const t=i/30,a=t*tau*5;h.push([-.47+.055*cos(a),-.2+.4*t,z-.07-.05*sin(a)])}b.bar(h,.015,{c:'#dff7ee',n:4,seg:40})
   for(const y of[-.22,.22])b.ball(.045,-.47,y,z-.03,{c:STEEL2,detail:0})
   b.cyl(.17,.08,0,0,z-.03,{c:'#1f6a56',rx:E_,n:10})}),(w,e,s)=>({rz:-tau*e}))
  press(0,Y,z-.07,c.pop,'#1f6a56')
 },
 // a console that lost a leg to a stack of books, and its vase, glued with gold
 collect(b,m,press){const c=pal('collect'),D=.4,z=-.52,h=.86
  const tip=w=>({rz:-.05*w});m([-.5,0,z],b=>{b.chamfer(1.2,.06,D+.04,0,h+.03,z,{c:CREAM,r:.02});b.box(1.08,.13,D-.05,0,h-.065,z,{c:'#8f2742',bevel:.015});for(const x of[-.3,.3])b.ball(.03,x,h-.065,z-D/2+.01,{c:GOLD,gem:true})
  for(const [x,q] of[[-.5,-.14],[-.5,.14],[.48,.14]])b.lathe([[.03,0],[.045,.05],[.028,.12],[.05,.36],[.03,.5],[.055,.64],[.04,.73]],x,0,z+q,{c:['#5a1a31','#b04058'],n:7})},tip)
  let y=0;[['#e8482f',.3,.11,.1],['#ffd15c',.27,.08,-.14],['#2f9b8f',.31,.12,.05],['#f3e2bd',.24,.06,.3],['#6b43a5',.28,.11,-.08],['#ff8fb0',.25,.09,.16],['#3b7d57',.29,.1,-.2],['#e9a13a',.22,.06,.1]].forEach(([k,w,t,a],i)=>{const Y=y;m([.44,Y,z],b=>b.at(.44,Y+t/2,z-.05,a,()=>{b.box(w,t,.22,0,0,0,{c:k,bevel:.012});b.box(w-.03,t-.035,.02,0,0,.105,{c:CREAM});b.box(.02,t+.004,.224,-w*.32,0,0,{c:GOLD})}),i>2&&i<6?(w,e,s)=>({x:[.17,-.1,.2][i-3]*w}):i>5?w=>({y:-.045*w,rz:.12*w}):null);y+=t})
  const V=[[.09,0],[.11,.03],[.2,.16],[.235,.3],[.19,.44],[.1,.53],[.085,.6],[.14,.68],[.12,.68],[.07,.6]]
  m([-.18,h+.06,z],b=>{b.lathe(V,-.18,h+.06,z,{c:['#2f8f8a','#9ff0dc'],n:14})
  const on=(a,q)=>{let i=1;while(i<7&&V[i][1]<q)i++;const f=(q-V[i-1][1])/(V[i][1]-V[i-1][1]),r=V[i-1][0]+(V[i][0]-V[i-1][0])*f+.004;return[-.18+r*sin(a),h+.06+q,z-r*cos(a)]}
  for(const L of[[[-.5,.02],[-.2,.14],[-.5,.24],[-.1,.34],[-.3,.45],[.05,.52],[-.1,.66]],[[-.1,.34],[.35,.28],[.55,.4],[1.0,.33]],[[-.2,.14],[.3,.12],[.6,.04]],[[-.5,.24],[-.95,.3]]])b.bar(L.map(q=>on(...q)),.013,{c:'#ffd15c',n:4,smooth:false})
  b.bar([[-.18,h+.62,z],[-.2,h+.95,z],[-.12,h+1.12,z]],.016,{c:'#2f6b52',n:4,seg:4});for(let i=0;i<5;i++){const a=tau*i/5;b.ball(.06,-.12+.085*cos(a),h+1.15+.085*sin(a),z-.02,{c:'#e8d37a',s:[1,1,.5],detail:0})}b.ball(.045,-.12,h+1.15,z-.05,{c:'#c94b63',detail:0})},(w,e,s)=>({rz:.2*sin(s*19)*(1-s),y:-.016*w}))
  press(0,h-.065,z-D/2+.02,'#9fce62','#5a1a31')
 },
 // a torn piece of the big tent, sewn shut in one go by somebody in a hurry, with two patches from other tents
 midway(b,m,press){const z=-.27,w=1.76,n=8,y0=.92,y1=2.72,sag=x=>.09*(1-Math.pow(2*x/w,2))
  b.box(w-.06,y1-y0-.1,.1,0,(y0+y1)/2+.02,z+.09,{c:'#3b1140'});b.bar([[-w/2-.1,y1+.03,z],[w/2+.1,y1+.03,z]],.04,{c:GOLD,n:6,smooth:false});for(const s of[-1,1])b.ball(.07,s*(w/2+.12),y1+.03,z,{c:'#5ff0e0',detail:1})
  for(let i=0;i<n;i++){const a=-w/2+w*i/n,e=a+w/n,m=(a+e)/2,k=i%2?.018:0;b.slab([[a,y0+.1-sag(a)],[a+.05,y0+.02-sag(m)],[m,y0-.02-sag(m)],[e-.05,y0+.02-sag(m)],[e,y0+.1-sag(e)],[e,y1],[a,y1]],.03,0,0,z+.015-k,{c:i%2?['#e9b78a','#fff0d0']:['#a81f63','#ff5fa2']})
   b.ring(.045,.012,m,y1+.03,z,{c:CREAM,n:8,m:3,ry:E_})}
  const P=[[-.62,2.5,.015],[-.42,2.28,.055],[-.28,2.22,.075],[-.08,1.96,.085],[.1,1.86,.08],[.26,1.6,.06],[.46,1.5,.045],[.58,1.32,.012]];crack(b,P,z-.022,'#7a1650')
  lace(b,P,z-.022,[.07,.2,.33,.46,.59,.72,.85,.95],'#c9ff4a',{off:.14,r:.02,stud:'#5ff0e0'})
  const patch=(x,y,s,r,k,d)=>{const q=plate(s,s,.05).map(([u,v])=>[x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r)]);b.slab(q,.025,0,0,z-.03,{c:k});if(d)for(const [u,v] of[[-.27,-.27],[.27,-.27],[-.27,.27],[.27,.27],[0,0]])b.cyl(.045,.008,x+s*(u*cos(r)-v*sin(r)),y+s*(u*sin(r)+v*cos(r)),z-.046,{c:d,rx:E_,n:7})
   for(let i=0;i<4;i++)for(const t of[-.28,0,.28]){const a=r+i*E_,u=s/2,X=x+u*cos(a)-t*s*sin(a),Y=y+u*sin(a)+t*s*cos(a);b.box(.1,.02,.014,X,Y,z-.048,{c:CREAM,rz:a})}}
  patch(.5,2.24,.46,.2,'#1fa79a')
  b.ball(.135,.5,2.23,z-.04,{c:CREAM,s:[1.15,1,.22],n:12});b.cyl(.065,.012,.5,2.22,z-.072,{c:'#2b1040',rx:E_,n:9});b.ball(.02,.525,2.245,z-.082,{c:'#ffffff',detail:0})
  m([.5,2.37,z-.09],b=>{b.slab([[-.17,0],[.17,0],[.165,-.13],[.09,-.24],[-.09,-.24],[-.165,-.13]],.02,.5,2.37,z-.09,{c:'#4fd3c4'});for(let i=0;i<4;i++)b.box(.016,.07,.012,.5-.105+.07*i,2.14,z-.09,{c:'#2b1040',rz:-.3+.2*i})},(w,e,s)=>({sy:.16+.84*Math.min(1,w*1.6)}))
  ;patch(-.5,1.42,.38,-.24,'#5b35b0','#ff9ad0');press(-.02,1.2,z-.022,'#ffb84a','#6c1f7d')
 },
 // a big folded sheet, torn right across, put together again with every kind of tape in the drawer
 paper(b,m,press){const z=-.2,w=1.5,n=6,T=x=>1.86+.12*x+.07*sin(9*x)
  const half=(s,dx,dy,r)=>{for(let i=0;i<n;i++){const a=-w/2+w*i/n,e=a+w/n,pt=(x,y)=>[x*cos(r)-(y-1.86)*sin(r)+dx,1.86+x*sin(r)+(y-1.86)*cos(r)+dy],zz=q=>z-(q%2?.055:0)
    const t0=T(a)+.05*(i%2?1:-1)*0,t1=T(e),y=s>0?2.62:1.02,A=pt(a,t0),B=pt(e,t1),C=pt(e,y),D=pt(a,y),za=zz(i),zb=zz(i+1),o={c:i%2?'#e7cf9e':'#fff0cd'}
    if(s>0){b.tri([...A,za],[...B,zb],[...C,zb],o);b.tri([...A,za],[...C,zb],[...D,za],o)}else{b.tri([...D,za],[...C,zb],[...B,zb],o);b.tri([...D,za],[...B,zb],[...A,za],o)}
    b.bar([[...A,za-.004],[...B,zb-.004]],.013,{c:'#ffffff',n:3,smooth:false})}}
  b.box(w+.12,1.86,.1,0,1.83,z+.07,{c:'#28274f'});half(1,.02,.05,.05);half(-1,-.03,-.045,-.03)
  for(const [x,r,k,d,l] of[[-.6,.12,'#e8482f','#fff1d2',.5],[-.33,-.3,'#39a9a0','#ffe07a',.42],[-.03,.2,'#ffc13a','#8a3140',.56],[.3,-.12,'#6d6bd0','#ffd0dc',.46],[.58,.28,'#e8482f','#fff1d2',.5]]){const y=T(x);b.at(x,y,0,0,()=>{b.box(.14,l,.014,0,0,z-.068,{c:k,rz:r});for(const t of[-.36,-.12,.12,.36])b.box(.14,.032,.006,-t*l*sin(r),t*l*cos(r),z-.077,{c:d,rz:r+.0})})}
  // the drawing on it: one star over the hills, cut in two and not quite level any more
  m([.32,2.33,z-.07],b=>{const p=[];for(let i=0;i<10;i++){const a=E_+tau*i/10,r=i%2?.075:.18;p.push([.32+r*cos(a),2.33+r*sin(a)])}b.slab(p,.03,0,0,z-.07,{c:['#c23a22','#ff7a55']})},(w,e)=>({rz:tau*e,z:-.16*w,y:.16*w,s:1+.9*w}))
  b.bar([[-.6,1.3,z-.062],[-.3,1.5,z-.062],[-.05,1.28,z-.062],[.22,1.52,z-.062],[.6,1.26,z-.062]],.02,{c:'#434184',n:4,smooth:false})
  b.bar([[-.42,2.72,z-.07],[-.42,2.42,z-.07],[-.33,2.42,z-.07],[-.33,2.66,z-.07],[-.39,2.66,z-.07],[-.39,2.48,z-.07]],.012,{c:STEEL,n:4,smooth:false})
  press(.52,1.2,z-.06,'#e8c57c','#8a3140')
 },
 // a cushion of the wall that burst; the fluff was pushed back in, nearly all of it
 cloud(b,m,press){const c=pal('cloud'),z=-.38,Y=1.78
  m([0,Y,z],b=>b.at(0,Y,0,0,()=>{
   b.slab(plate(1.36,1.36,.2),.12,0,0,z+.06,{c:['#e79fc0','#ffd3e2'],bevel:.045});b.slab(plate(1.1,1.1,.16),.04,0,0,z-.045,{c:['#f2b4cf','#ffe6ee'],bevel:.03})
   for(let i=0;i<4;i++)for(const t of[-.42,-.14,.14,.42]){const a=i*E_,u=.68,X=u*cos(a)-t*sin(a),V=u*sin(a)+t*cos(a);b.box(.15,.026,.02,X,V,z-.03,{c:'#74d4e8',rz:a})}
   const P=[[-.36,.36,.012],[-.2,.2,.07],[-.04,.1,.095],[.1,-.08,.095],[.26,-.2,.07],[.38,-.38,.03]];crack(b,P,z-.095,'#fff6fa')
   for(const [x,y,r] of[[-.06,.09,.085],[.06,0,.1],[.18,-.12,.085],[.34,-.36,.12],[.44,-.46,.1],[.3,-.5,.11],[.4,-.6,.075]])b.ball(r,x,y,z-.1,{c:'#ffffff',detail:1,s:[1,.9,.6]})
   lace(b,P,z-.12,[.1,.27,.44,.61,.78],'#7b52c4',{off:.15,r:.021,stud:'#ffe08a'});}),(w,e,s)=>({sx:1+.12*w,sy:1-.1*w}))
  for(const [i,x,y] of[[0,-.5,.75],[1,.1,.95],[2,.6,.6]])m([0,Y,z-.12],b=>{for(const [u,v,q] of[[0,0,.1],[.09,.02,.075],[-.08,-.01,.07]])b.ball(q,u,Y+v,z-.12,{c:['#e9dcf6','#ffffff'],detail:1})},(w,e,s)=>s>.06*i&&s<.97?{x:x*e,y:y*sin(PI*.62*e),z:-.1*w,s:.3+1.1*w,rz:x*3*e}:{s:0})
  press(-.36,Y-.36,z-.075,c.pop,'#6b3f86')
 },
 // a root came through the wall; the gardener laced the gap with a living vine, and the vine liked it
 orchard(b,m,press){const c=pal('orchard'),z=-.3
  b.slab([[-.74,.82],[-.5,.78],[.52,.8],[.78,.86],[.7,1.5],[.76,2.1],[.6,2.62],[.2,2.74],[-.16,2.68],[-.6,2.72],[-.78,2.2],[-.68,1.6]],.17,0,0,z+.085,{c:['#6b4630','#a87a4e'],bevel:.02})
  for(const x of[-.52,-.3,.34,.56])b.bar([[x,.86,z-.02],[x+.03,1.5,z-.02],[x-.03,2.1,z-.02],[x+.02,2.6,z-.02]],.012,{c:'#5a3826',n:3,smooth:false})
  const P=[[.05,.8,.1],[-.1,1.12,.1],[.08,1.42,.085],[-.08,1.75,.07],[.07,2.05,.055],[-.03,2.3,.035],[.05,2.56,.008]];crack(b,P,z-.022,'#d9b084')
  m([.14,.78,z],b=>b.bar([[.14,.78,z-.02],[.0,1.02,z-.05],[-.06,1.24,z-.06],[.06,1.46,z-.05],[.0,1.62,z-.03]],t=>.075*(1-.8*t),{c:'#8a5a3c',n:6,seg:10}),(w,e,s)=>({rz:.12*sin(s*25)*(1-s)}))
  lace(b,P,z-.022,[.08,.24,.4,.56,.72,.88],'#4fae5f',{off:.17,r:.022,stud:'#8a6a45',bow:false})
  for(let i=0;i<13;i++){const s=i%2?1:-1,y=.98+i*.125,x=s*(.2+.1*sin(i*2.3));b.ball(.085,x+s*.05,y,z-.06,{c:i%3?'#74c678':'#2f9a68',s:[1.1,.5,.3],detail:0,rz:s*.6})}
  for(const [x,y] of[[.27,1.36],[-.29,1.82],[.24,2.24],[-.2,2.5]])m([x,y,z-.08],b=>{for(let i=0;i<5;i++){const a=tau*i/5+x;b.ball(.052,x+.066*cos(a),y+.066*sin(a),z-.075,{c:'#ff9ac0',s:[1,1,.45],detail:0})}b.ball(.036,x,y,z-.1,{c:'#ffe08a',detail:0})},(w,e)=>({s:1+1.1*w,rz:PI*.8*e*Math.sign(x)}))
  press(.5,1.0,z-.022,c.pop,'#2f6a3c')
 },
 // a wall plate that a cart ran into, split, and laced up like a boot by the crew
 crew(b,m,press){const z=-.27,Y=1.85
  for(const s of[-1,1])b.slab([[s*.05,-.86],[s*.72,-.86],[s*.8,-.78],[s*.8,.78],[s*.72,.86],[s*.13,.86],[s*.07,.5],[s*.14,.2],[s*.06,-.2],[s*.12,-.5]],.17,0,Y,z+.085,{c:s>0?['#8ea5b8','#d3e0e6']:['#7c94aa','#c3d3dc'],bevel:.015,rz:s*.018})
  b.box(.36,1.7,.04,0,Y,z+.05,{c:DARK})
  const P=[[.0,.78,.1],[.0,0,.1],[0,-.76,.1]].map(([x,y,w])=>[x,Y+y,w]);lace(b,P,z-.02,[.03,.19,.35,.51,.67,.83,.97],'#ff9a52',{off:.24,r:.026,stud:'#2c4560'})
  m([0,Y+.12,z-.1],b=>{b.slab([[-.11,0],[.11,0],[.13,-.36],[.09,-.48],[-.09,-.48],[-.13,-.36]],.03,0,Y+.12,z-.1,{c:['#ff6f91','#d63c69'],bevel:.012});b.box(.014,.34,.01,0,Y-.08,z-.13,{c:'#a8264f'})},(w,e,s)=>({sy:w<.02?0:Math.min(1,1.5*w)*(1+.06*sin(s*40)),z:-.02*w}))
  for(const s of[-1,1])b.bar([[s*.3,Y+.76,z-.03],[s*.3,Y-.76,z-.03]],.012,{c:'#365876',n:4,smooth:false})
  for(const [x,y] of[[-.7,.74],[.7,.74],[-.7,-.74],[.7,-.74]])b.cyl(.045,.03,x,Y+y,z-.02,{c:'#ffb845',rx:E_,n:6})
  b.lathe([[.21,0],[.17,.012],[.1,-.0],[.001,-.004]],.54,Y+.28,z-.018,{c:['#8ea5b8','#5d7488'],rx:E_,n:9});for(const r of[0,E_])b.box(.4,.075,.012,.54,Y+.28,z-.036,{c:r?'#ffd54a':'#ffe48a',rz:r+.7})
  press(-.55,Y-.4,z-.018,'#ff7583','#2c4560')
 },
 // the shelf under the cases: one bracket gave up, a wrench and some string do the work now
 crew2(b,m,press){const z=-.27,Y=1.36,X=.64
  m([-X,Y,z],b=>b.box(1.64,.07,.34,0,Y,z+.04,{c:['#c2662c','#ff9a52'],bevel:.02}),(w,e,s)=>({rz:-.045*w+.012*sin(s*44)*(1-s)}));b.box(1.64,.1,.03,0,Y+.08,-.1,{c:'#ffb845',bevel:.01})
  b.slab([[0,0],[0,-.42],[.05,-.42],[.24,-.05],[.24,0]],.06,-X,Y-.035,-.17,{c:'#ff9a52',ry:E_});b.box(.09,.5,.05,-X,Y-.27,-.12,{c:'#ff9a52',bevel:.01})
  m([X,Y+1.05,-.14],b=>{b.at(X-.02,Y-.2,-.24,0,()=>{b.box(.1,.5,.05,0,0,0,{c:[STEEL2,'#e4ebf6'],bevel:.015,rz:.32});for(const s of[1,-1])b.ring(.1,.045,-s*.09,s*.29,0,{c:STEEL,n:9,m:5,arc:tau*.8});rope(b,0,.02,0,.2,.12,CREAM,5)})
  b.bar([[X,Y+1.05,-.14],[X+.14,Y+.04,-.42],[X-.14,Y+.04,-.42],[X,Y+1.05,-.14]],.016,{c:CREAM,n:4,smooth:false})},(w,e,s)=>({rz:.42*sin(s*15.7)*(1-s)}));b.cyl(.06,.07,X,Y+1.05,-.14,{c:GOLD,rx:E_,n:7})
  press(0,Y-.17,-.13,'#6fe0a0','#2c4560')
 },
 // two pit planks bolted over the split in the street bank; the crystal behind them has never minded
 dig(b,m,press){const z=-.33,Y=1.2
  crack(b,[[-.75,.35,.012],[-.52,.16,.05],[-.3,.24,.07],[-.05,-.02,.075],[.2,.08,.06],[.46,-.18,.05],[.74,-.1,.01]].map(([x,y,w])=>[x,Y+y,w]),z,'#ffb65a')
  for(const [x,r] of[[-.34,.22],[.36,-.16]]){b.box(.2,.86,.07,x,Y+.05,z-.035,{c:['#7c5233','#c98f58'],bevel:.015,rz:r});for(const s of[-1,1])b.cyl(.04,.035,x-s*.34*sin(r),Y+.05+s*.34*cos(r),z-.08,{c:'#e9d8b0',rx:E_,n:6})}
  b.box(.92,.17,.06,0,Y,z-.1,{c:['#8a5a38','#d9a463'],bevel:.015,rz:-.05})
  m([.02,Y+.1,z-.05],b=>{for(const [x,h,r,k] of[[-.13,.3,.5,'#55e0d2'],[0,.46,.04,'#c98bff'],[.13,.34,-.42,'#ff9ab8'],[-.05,.24,.2,'#e9dcff']])b.at(.02+x,Y+.08,z-.05,0,()=>b.box(.09,h,.08,-h/2*sin(r),h/2*cos(r),0,{c:[mix(k,'#3d2768',.35),k],bevel:.03,rz:r}))},(w,e,s)=>({s:1+.75*w,rz:.16*sin(s*31)*(1-s)}))
  press(.02,Y,z-.13,'#55e0d2','#3d2768')
 }
}
/** key, land, level, x, z, facing, lift, name, what happens, cue, button color, thread */
export const PLACES=[
 ['tide','tide','0',22.4,24.6,0,0,'Split shell','It takes one deep breath, and then another.','shell'],
 ['star','star','0',-35.5,10.91,E_,0,'Dented shield','The dent takes a bow. The hammer applauds.','bell'],
 ['pipe','pipe','0',-16.75,15.3,N_,0,'Swollen pipe','Burp. It says it feels much better.','tap_thud'],
 ['dig','dig','0',-4.55,56,0,0,'Split rock','Something behind the planks giggles.','tap_stroke'],
 ['yard','yard','0',37.75,52,N_,0,'Bent signal','It salutes. It can only do it sideways.','late'],
 ['market','market','1',-26.6,14.42,E_,1.12,'Fruit tank','The lid rattles. Dinner is not ready yet.','bin'],
 ['clock','clock','1',-24.2,29.59,W_,0,'Old gear','Once round, spoon and all.','wind'],
 ['collect','collect','1',5,54.67,W_,0,'Book leg','It slips. It catches itself. Nobody saw that.','tap_slide'],
 ['midway','midway','1',24.2,26.41,E_,0,'Torn tent','The patch winks at you.','tap_hop'],
 ['paper','paper','2',22,7.75,W_,0,'Torn picture','The star jumps out for a look and folds itself back in.','tap_paper'],
 ['cloud','cloud','2',-26.6,14.5,E_,0,'Burst cushion','Out come three clouds. In they go again.','tap_sit'],
 ['orchard','orchard','2',21.35,51,N_,0,'Laced bark','Every flower looks up at once.','tap_rustle'],
 ['crew','crew','0',-63,32.8,W_,0,'Laced plate','It puts its tongue out. All boots do.','tap_click'],
 ['crew2','crew','1',-42.25,48.9,N_,0,'Wrench shelf','It swings. It holds. It always holds.','tote']]
/** What the passport needs: the color fills in while the walls are drawn, so read it when the page opens. */
export const BUTTONS=PLACES.map(([key,land,,,,,,name])=>({key,land,name,crew:land==='crew',c:'#ffffff',thread:'#241242'}))
const HIGH=1.3 // a child's reach; a button above it gets a cord with a small button on its end
export const tally={}
export function mended(Y){
 const levels={},ease=k=>k*k*(3-2*k)
 let n=0
 PLACES.forEach(([key,land,l,x,z,a,y,name,text,sound],at)=>{
  const parts=[],B=BUTTONS[at];let spot
  const m=(p,build,motion)=>parts.push({p,build,motion})
  const press=(px,py,pz,c,thread)=>{spot=[px,py,pz];Object.assign(B,{c,thread})
   const push=s=>s<.16?s/.16:s<.5?1-(s-.16)/.34*1.0+.25*sin((s-.16)*18)*(.5-s):0
   m([px,py,pz],b=>b.at(0,0,0,0,()=>button(b,px,py,pz,c,thread),1),(w,e,s)=>({z:.03*push(s),s:1-.1*push(s)}))
   if(py+y>HIGH){const q=.98-y,f=Math.min(pz-.05,-.4);m([px,py,pz],b=>{b.bar([[px,py-.1,pz-.03],[px+.03,py-.2,f+.02],[px,(py+q)/2-.05,f],[px,q+.06,f]],.011,{c:CREAM,n:4,seg:8});b.at(px*(1-.7),q*(1-.7),f*(1-.7),0,()=>button(b,px,q,f,c,thread),.7);b.ball(.03,px,q+.1,f,{c:GOLD,detail:0})},(w,e,s)=>({y:-.07*push(s)}))}}
  n+=tally[key]=fit('mended|'+key,b=>SET[key](b,m,press),land,l,x,ctx.P.levels[l]+.05+y,z,a,y<=0)||0
  // the moving parts of one level share one mesh: each keeps its own stretch of corners and is written again only while it moves
  const L=levels[l]??={P:[],N:[],C:[],n:0,acts:[]},place=new T.Matrix4().makeRotationY(a).setPosition(x,ctx.P.levels[l]+.05+y,-z),own=[]
  for(const {p,build,motion} of parts){const b=builder();b.at(-p[0],-p[1],-p[2],0,()=>build(b));const g=b.done(false);if(g.glow||g.glass)console.warn('Mended: only plain parts can move',key)
   const A=g.solid.attributes,P=A.position.array
   L.P.push(P);L.N.push(A.normal.array);L.C.push(A.color.array);own.push({from:L.n,P,N:A.normal.array,motion,p});L.n+=P.length;tally[key]+=P.length/9;n+=P.length/9}
  const act={own,place,since:-9};L.acts.push(act)
  addTouchable({name,verb:'Press the button',level:l,x:x+spot[0]*cos(a)+.3*sin(a),y:ctx.P.levels[l]+.05,z:z+spot[0]*sin(a)-.3*cos(a),r:.4,h:1.7,mesh:{parent:ctx.group('moves'+l)},
   act:()=>{act.since=L.now??0;cue(sound);const book=globalThis.study?.passport,fresh=book?.add('button',key);return {title:name,text:fresh&&complete()&&!B.crew?'That was the last one. In Tumble Grove somebody is threading a needle.':text}}})
 })
 for(const l in levels){const L=levels[l],join=k=>{const o=new Float32Array(L.n);let i=0;for(const a of L[k]){o.set(a,i);i+=a.length}return o}
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(join('P'),3),nor=new T.BufferAttribute(join('N'),3);g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('color',new T.BufferAttribute(join('C'),3))
  const M=new T.Matrix4(),R=new T.Matrix4(),q=new T.Quaternion(),turn=new T.Euler(),v=new T.Vector3(),o=new T.Vector3(),k=new T.Vector3(),NM=new T.Matrix3()
  const pose=(act,s)=>{const w=s<=0||s>=1?0:sin(PI*s),e=s<=0?0:s>=1?1:ease(s)
   for(const u of act.own){const d=u.motion?.(w,e,Math.max(0,Math.min(1,s)))||{},c=Math.max(1e-4,d.s??1)
    M.compose(o.set(u.p[0]+(d.x||0),u.p[1]+(d.y||0),-(u.p[2]+(d.z||0))),q.setFromEuler(turn.set(d.rx||0,d.ry||0,d.rz||0)),k.set(c*(d.sx??1),Math.max(1e-4,c*(d.sy??1)),c)).premultiply(act.place)
    NM.getNormalMatrix(M)
    for(let i=0;i<u.P.length;i+=3){v.fromArray(u.P,i).applyMatrix4(M).toArray(pos.array,u.from+i);v.fromArray(u.N,i).applyMatrix3(NM).normalize().toArray(nor.array,u.from+i)}
   }
   pos.needsUpdate=nor.needsUpdate=true}
  for(const act of L.acts)pose(act,0)
  g.computeBoundingSphere();g.boundingSphere.radius+=1
  const mesh=new T.Mesh(g,solid);mesh.name='mended, what moves '+l;mesh.userData.plan=true;mesh.userData.moving=true;ctx.group('moves'+l).add(mesh)
  every(t=>{L.now=t;for(const act of L.acts){const s=t-act.since;if(s<0){act.since=-9;continue}if(s<=1){act.live=true;pose(act,s)}else if(act.live){act.live=false;pose(act,0)}}})
 }
 const last=patch();globalThis.addEventListener?.('passport',look) // sent by the passport when it opens its book and after every change
 function look(){const on=complete();if(last.visible!==on){last.visible=on;globalThis.study?.reset?.()}}
 return n
}
const complete=()=>{const book=globalThis.study?.passport;return !!book&&BUTTONS.every(q=>q.crew||book.has('button',q.key))}
// The last patch of the star quilt: one more diamond, held by twelve small buttons, a row of big ones along the hem, and a sewn strip over the "One patch to go" tag.
function patch(){
 const Q={x:32.6,y:1.74,z:39.72,k:.92},b=builder(),l=1.15/(8*cos(PI/8)),a=7*PI/4-PI/8,U=[l*cos(a),l*sin(a)],V=[l*cos(a+PI/4),l*sin(a+PI/4)],at=(i,j)=>[i*U[0]+j*V[0],1.4+i*U[1]+j*V[1]]
 const small=(x,y,z,q,k)=>b.at(x,y,z,0,()=>{b.cyl(.03,.016,0,0,0,{c:q.c,rx:E_,n:9});for(const r of[PI/4,-PI/4])b.box(.034,.007,.006,0,0,-.011,{c:q.thread,rz:r})},k)
 const mine=BUTTONS.filter(q=>!q.crew)
 b.at(Q.x,Q.y,Q.z,0,()=>{
  const q=[at(3,3),at(4,3),at(4,4),at(3,4)],m=[(q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2],w=q.map(p=>[m[0]+(p[0]-m[0])*1.12,m[1]+(p[1]-m[1])*1.12])
  b.slab(w,.05,0,0,-.1,{c:['#ffd15c','#fff3c8'],bevel:.02})
  for(let i=0;i<12;i++){const e=i>>2,t=(i%4+.5)/4,A=w[e],B=w[(e+1)%4];small(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,-.155,mine[i],1)}
  b.box(.62,.13,.02,.62,.3,-.115,{c:'#472a58',bevel:.006});for(let i=0;i<7;i++)for(const r of[PI/4,-PI/4])b.box(.07,.013,.008,.62-.24+.08*i,.3,-.13,{c:CREAM,rz:r})
  mine.forEach((q,i)=>small(-1.1+.2*i,.1,-.1,q,2.8)) // and one big one on every square along the hem
 },Q.k)
 const o=new T.Mesh(b.done(false).solid,solid);o.name='star quilt, the last patch';o.userData.plan=true;o.visible=false;ctx.group('moves0').add(o);return o
}
