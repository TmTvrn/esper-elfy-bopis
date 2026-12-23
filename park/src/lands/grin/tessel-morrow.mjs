// Tessel Morrow at the way out of the Grin: a lit window at the end of the exit lock. Tessel stands with the back to you.
// Look away and back again, and Tessel has turned round. Nothing moves while you watch, and nothing makes a sound.
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {gatherStillModel,gatherMovingModel} from '../../motion/merged-models.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {every} from '../../core/clock.mjs'
import {LANDS} from '../../style/lands.mjs'
import {board} from '../../style/signage.mjs'
const [MT,MT2]=LANDS.midway.metal
const Y=1.52,X=-21.5,Z=73.02,FL=Y+.34
const SKIN='#cfc9c4',SKIN2='#8a8380',NAVY='#3a4a94',NAVY2='#1a2250',SILVER='#d8d4cc',RED='#e01f2c',RED2='#7c0d1a',BLACK='#1b1a20',INK='#1a0b2c'
// a skin over rings of points: rows[j][i] = [x,y,z], colour by (i,j)
const skin=(b,rows,paint,close=true)=>{for(let j=0;j<rows.length-1;j++){const A=rows[j],B=rows[j+1],n=A.length;for(let i=0;i<(close?n:n-1);i++){const k=(i+1)%n,c=paint(i,j);b.tri(A[i],A[k],B[k],{c});b.tri(A[i],B[k],B[i],{c})}}}
const oval=(n,rx,rz,y,cx=0,cz=0,f=()=>1,a0=0)=>Array.from({length:n},(_,i)=>{const a=a0+i*tau/n,k=f(i,a);return [cx+rx*k*cos(a),y,cz+rz*k*sin(a)]})
function body(b){
 // feet: split toes, a thin heel, a silver strap; the legs stand a stride apart
 for(const [s,fz,ry] of [[-1,-.05,.25],[1,.07,-.3]]){
  b.at(s*.17,0,fz,ry,()=>{
   for(const k of [-1,1])b.bar([[k*.03,.1,.06],[k*.038,.05,-.1],[k*.03,.028,-.21]],t=>.048-.016*t,{c:BLACK,n:6,seg:4})
   b.bar([[0,.13,.07],[0,.0,.1]],t=>.026-.017*t,{c:BLACK,n:5,seg:1});b.cyl(.052,.2,0,.2,.05,{c:BLACK,n:7,r2:.056});b.box(.125,.028,.05,0,.105,-.05,{c:SILVER,rx:-.5})
   b.cyl(.076,.075,0,.305,.05,{c:[SKIN2,SILVER],n:9})})
  // balloon trousers in knife pleats, gathered into the cuff
  const top=[s*.075,.98,.0],foot=[s*.17,.33,fz+.03],P=[[.085,0],[.17,.1],[.205,.28],[.19,.5],[.155,.75],[.13,1]],n=18
  skin(b,P.map(([r,v])=>oval(n,r,r*.95,foot[1]+(top[1]-foot[1])*v,foot[0]+(top[0]-foot[0])*v,foot[2]+(top[2]-foot[2])*v,i=>i%2?1.06:.9)),i=>i%2?NAVY:mix(NAVY2,NAVY,.35))
 }
 // jacket: narrow waist, flared hem that drops to a point on one side
 const n=14,R=[[.215,.86],[.19,.98],[.142,1.12],[.158,1.26],[.19,1.4],[.168,1.47],[.075,1.52]]
 skin(b,R.map(([r,y],j)=>oval(n,r,r*.68,y,0,0,()=>1).map(([x,q,z])=>[x,q-(j===0?.1*Math.max(0,x/r)*(z<0?1:.5):0),z])),(i,j)=>mix(NAVY2,NAVY,j===0?.55:.45+.5*((i*5)%3)/2))
 b.bar(oval(n,.219,.15,.862).map(([x,y,z])=>[x,y-.1*Math.max(0,x/.219)*(z<0?1:.5),z]),.011,{c:SILVER,n:4,closed:true,seg:16})
 // the wrap across the front: two silver lines and a round clasp; a seam down the back
 for(const d of [0,.024])b.bar([[-.07+d,1.5,-.07],[-.02+d,1.36,-.135],[.06+d,1.2,-.115],[.1+d,1.1,-.098]],.0075,{c:SILVER,n:3,seg:6})
 b.cyl(.036,.02,.1,1.1,-.105,{c:[SKIN2,SILVER],n:10,rx:PI/2});b.bar([[-.075,1.5,.06],[0,1.34,.135],[.075,1.5,.06]],.009,{c:SILVER,n:4,seg:6});b.bar([[0,1.34,.135],[0,1.12,.103],[0,.88,.152]],.007,{c:SILVER,n:3,seg:4})
 // sleeves to the elbow with a double line, long grey arms, longer fingers
 const arm=(P,cuff)=>{b.bar(P.slice(0,3),t=>.062+.034*t,{c:[NAVY2,NAVY],n:8,seg:5});b.bar(P.slice(2),t=>.034-.007*t,{c:SKIN,n:6,seg:6});const [x,y,z]=P[2];b.ball(.098,x,y,z,{c:NAVY2,s:[1,.32,1]});b.at(x,y-.01,z,0,()=>b.ring(.094,.01,0,0,0,{c:SILVER,rx:cuff,n:10,m:4}))}
 arm([[-.17,1.43,0],[-.27,1.27,.02],[-.32,1.12,-.0],[-.35,.96,-.03],[-.36,.78,-.08]],PI/2)
 for(const [dx,dz,l] of [[-.05,-.03,.17],[-.02,-.06,.2],[.015,-.055,.19],[.045,-.02,.15],[.03,.03,.1]])b.bar([[-.36,.79,-.08],[-.36+dx,.72,-.08+dz],[-.36+dx*1.5,.79-l*1.05,-.07+dz*.6]],t=>.016-.009*t,{c:SKIN,n:4,seg:4})
 arm([[.17,1.43,0],[.3,1.33,-.02],[.35,1.24,-.09],[.4,1.42,-.15],[.27,1.62,-.17]],PI/2)
 for(const [dx,dy] of [[-.09,.075],[-.115,.03],[-.11,-.02],[-.07,-.06]])b.bar([[.27,1.62,-.17],[.27+dx*.55,1.64+dy,-.215],[.27+dx*1.2,1.62+dy*1.1,-.2]],t=>.017-.009*t,{c:SKIN,n:4,seg:4})
 // scarf round the neck, and its two frayed tails over the back
 b.cyl(.052,.16,0,1.53,0,{c:SKIN2,n:7});for(const [y,r,t] of [[1.5,.092,.2],[1.545,.082,-.18]])b.ring(r,.034,0,y,0,{c:y<1.53?SKIN2:SKIN,rx:PI/2+t,n:12,m:5,s:[1,1,1]})
 for(const [s,l] of [[-1,.78],[1,.62]]){const W=[0,.25,.5,.75,1].map(u=>{const x=s*(.05+.16*u)+.03*sin(u*7),y=1.5-l*u*(.35+.65*u),z=.12+.13*sin(u*2.6),w=.05+.035*u;return [[x-w,y+.01,z],[x,y-.012,z+.022],[x+w,y+.012,z]]})
  skin(b,W,i=>i?SKIN2:mix(SKIN,SKIN2,.4),false);skin(b,W.map(r=>[...r].reverse()),i=>i?SKIN2:mix(SKIN,SKIN2,.55),false);for(let k=0;k<4;k++){const e=W[4][0],x=e[0]+.055*k;b.bar([[x,e[1]+.01,e[2]+.01],[x+.012*s,e[1]-.07-.02*(k%2),e[2]]],.006,{c:SKIN2,n:3})}}
}
// The head turns on its own: a long grey wedge drawn out to a point at one side, the other half a red mask with five flames.
function head(b){
 // rings from chin to crown; x<0 is the grey half
 const H=[[0,.025,.03,0,-.055],[.045,.075,.065,-.005,-.04],[.11,.135,.1,-.02,-.015],[.175,.165,.115,-.035,0],[.235,.14,.105,-.03,.01],[.285,.075,.06,-.01,.015],[.3,.01,.01,0,.015]],n=14
 skin(b,H.map(([y,rx,rz,cx,cz],j)=>oval(n,rx,rz,y,cx,cz,(i,a)=>cos(a)<-.75&&j>1&&j<5?1.42:1)),(i,j)=>{const a=(i+.5)*tau/n;return cos(a)>.12&&sin(a)<.55?mix(RED2,RED,.35+.6*((i+j)%2)):mix(SKIN2,SKIN,.45+.5*((i*3+j)%3)/2)})
 // the grey eye, half shut
 b.ball(.034,-.085,.165,-.098,{c:'#1a1a22',s:[1.5,.75,.5],detail:1});b.ball(.022,-.08,.16,-.115,{c:'#8fc4d8',s:[1,.8,.6]});b.bar([[-.155,.185,-.075],[-.09,.192,-.122],[-.03,.17,-.125]],.013,{c:SKIN,n:4,seg:4})
 // the red eye, and the grin that crosses the seam
 b.ball(.027,.062,.17,-.117,{c:'#ffb09a',glow:true,s:[1.35,.75,.7],rz:.35});b.bar([[.015,.185,-.128],[.07,.205,-.118],[.125,.225,-.08]],t=>.016-.008*t,{c:RED,n:4,seg:4})
 b.bar([[-.07,.062,-.09],[0,.052,-.112],[.06,.075,-.105],[.105,.115,-.075]],.017,{c:'#16060c',n:4,seg:6});for(let i=0;i<7;i++){const u=(i-3)/3;b.box(.013,.026,.012,.02+u*.075,.062+.022*Math.max(0,u)+.004*Math.abs(u),-.119+.03*u*u,{c:'#efe3cc',rz:u*.4})}
 // flames
 for(const [x,y,z,dx,h,g] of [[.03,.285,-.03,.05,.13,0],[.075,.27,-.04,.09,.2,1],[.11,.23,-.03,.13,.19,1],[.12,.17,-.02,.12,.12,0],[.06,.27,.03,.1,.15,0]])b.bar([[x,y-.03,z],[x+dx*.75,y+h*.3,z],[x+dx*.72,y+h*.65,z],[x+dx*1.05,y+h,z+.01]],t=>.032*(1-t*.93),{c:g?['#ff4a35',RED]:[RED2,RED],n:5,seg:6})
 b.ball(.03,.085,.245,-.035,{c:'#ff5a3c',glow:true,s:[1,1.4,.5],detail:0})
}
function window(b){
 const W=2.56,H=2.9,D=.68
 b.at(X,Y,Z,0,()=>{
  // a raised box with a deep sill; its back wall is a night sky round one large pale moon
  b.box(W,.34,1.4,0,.17,0,{c:[INK,'#3a1250']});b.box(W+.06,.09,1.46,0,.3,0,{c:[MT2,MT],bevel:.02});for(let i=0;i<7;i++)b.slab([[-.13,0],[0,.075],[.13,0],[0,-.075]],.02,-1.08+i*.36,.14,-.71,{c:i%2?MT:'#7a2a9c'})
  b.box(W,H,.06,0,.34+H/2,D-.03,{c:['#5a1f7c','#1c0a34']});for(const s of [-1,1])b.box(.07,H,1.36,s*(W/2-.035),.34+H/2,0,{c:['#2c1660','#120828']});b.box(W,.5,1.36,0,.34+H+.25,0,{c:[INK,'#2a1044']})
  b.cyl(.92,.03,.0,1.94,D-.08,{c:'#e8d9ff',glow:true,n:26,rx:PI/2});b.ring(.96,.035,0,1.94,D-.09,{c:MT,n:26,m:4});for(const [x,y,r] of [[-.55,2.3,.13],[.6,1.6,.18],[.5,2.4,.08]])b.cyl(r,.012,x,y,D-.098,{c:'#c9b3ee',glow:true,n:12,rx:PI/2})
  for(let i=0;i<16;i++){const x=-1.16+2.32*((i*.618)%1),y=.7+2.3*((i*.37)%1);if(Math.hypot(x,y-1.94)>1.08)b.ball(.022+.01*(i%3),x,y,D-.08,{c:i%3?'#fff0cc':'#9fe8ff',glow:true,detail:0})}
  // floor of the box: worn boards and a ring where the figure stands
  for(let i=0;i<8;i++)b.box(W/8-.02,.02,1.3,-W/2+W/8*(i+.5),.35,0,{c:i%2?'#5a3a78':'#4a2e68'});b.ring(.46,.016,0,.364,0,{c:'#cfe2ff',glow:true,rx:PI/2,n:22,m:3})
  // front frame with a curtain tied back at each side and a shut lid of teeth above
  for(const s of [-1,1]){b.box(.14,H+.06,.12,s*(W/2-.05),.34+H/2,-D,{c:[MT2,MT],bevel:.02});for(let k=0;k<4;k++)b.bar([[s*(1.17-k*.075),3.2,-.56],[s*(1.18-k*.045),2.3,-.57],[s*(1.2-k*.012),1.6,-.58],[s*(1.19-k*.05),.42,-.57]],.042,{c:k%2?'#8f1838':'#5c0f28',n:5,seg:6});b.ring(.07,.022,s*1.13,1.6,-.6,{c:MT,rx:PI/2,n:9,m:4})}
  b.box(W+.1,.42,.14,0,3.42,-D,{c:[MT2,MT],bevel:.03});for(let i=0;i<13;i++){const h=.15+.07*(i%2);b.slab([[-.085,0],[.085,0],[0,-h]],.05,-1.08+i*.18,3.23,-.69,{c:'#ffeccb'})}
  for(const s of [-1,1])b.box(.035,2.6,.03,s*1.02,1.8,-.55,{c:'#ffd6c0',glow:true})
 })
}
// ---- seen or not: the turn only happens while the window is out of sight
export const tessel=ctx.tessel={turned:false}
const watch=(()=>{let seen=0,away=0;return (dt,cam)=>{
 if(!cam?.matrixWorld)return
 const e=cam.matrixWorld.elements,dx=X-e[12],dy=Y+1.6-e[13],dz=-Z-e[14],d=Math.hypot(dx,dy,dz)
 const inFront=-(dx*e[8]+dy*e[9]+dz*e[10])/d,open=d<16&&-e[14]<Z-.5&&-e[14]>59&&Math.abs(e[13]-3)<3
 const cone=cos(Math.min(1.3,(cam.fov||60)*PI/360*Math.max(1,cam.aspect||1)*1.05))
 if(open&&inFront>cone){away=0;if(d<9)seen+=dt}
 else{away+=dt;if(!tessel.turned&&seen>.7&&away>.25){tessel.turned=true;seen=0}else if(tessel.turned&&away>(seen>.7?9:40)){tessel.turned=false;seen=0}}
}})()
export function buildTesselMorrow(){
 gatherStillModel('Grin · exit window','propsG',window)
 // back to the guest: the front of a figure is south, where the guest comes from
 gatherMovingModel('Tessel Morrow · body','propsG',[X,FL,Z+.02],body,o=>{o.rotation.y=tessel.turned?.12:PI+.22;o.position.z=-(Z+(tessel.turned?-.16:.02))})
 gatherMovingModel('Tessel Morrow · head','propsG',[X,FL+1.6,Z+.02],head,(o,t)=>{const k=tessel.turned;o.rotation.y=k?-.1:PI-.62;o.rotation.z=k?.16:-.06;o.position.z=-(Z+(k?-.18:.02))})
 board({key:'Tessel window',level:'G',x:X,y:Y+.17,z:Z-.735,ang:0,p:{x:0,y:0,w:1.5,h:.17,z:0},bg:INK,px:300,draw:(g,W,H,L)=>{L(g,'TESSEL MORROW',W*.32,H*.54,H*.62,W*.58,'#ffeccb',INK,INK);L(g,'leaves when you do',W*.81,H*.54,H*.44,W*.34,'#ff9f9a',INK,INK)}})
 every((t,dt,v)=>watch(dt||0,v?.cam))
}
