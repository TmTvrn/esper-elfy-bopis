// What the northern lands do when the wave from the spring passes them: one act each, 8 to 14 seconds, then back to work.
import {PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {mover} from '../../motion/plan-mover.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {source,cueAt} from '../../sound/index.mjs'
import {ease01} from '../../core/math.mjs'
import {LANDS} from '../../core/lands.mjs'
const [GO,GO2]=LANDS.yard.metal,WARM='#ffe39a',TE='#157a80',TE1='#0d4a54',CREAM='#fff0d0',JADE='#3df0b4'

/** 0 outside the act, 1 in the middle; a and b are the seconds to come and go. */
const env=(s,len,a=.8,b=1.2)=>s<0||s>len?0:Math.min(ease01(s/a),ease01((len-s)/b))
const find=n=>ctx.group('shell0').getObjectByName(n)
export function buildStationNorthTideActs(){
 // Switchyard: the engine blows its stack and the table makes one whole round.
 const turn=find('Switchyard · turntable')
 const puffs=Array.from({length:7},(_,i)=>mover('Switchyard · steam '+i,'shell0',12.8,-9,66.3,i,b=>{for(const [x,y,z,r] of [[0,0,0,.2],[.17,.05,.04,.14],[-.15,.04,-.06,.15],[.02,.14,.1,.13]])b.ball(r,x,y,z,{c:['#d8c8e8','#fff8ee'],detail:1})}))
 // Its stack stands .85 m ahead of the middle of the table.
 every(()=>{const s=since(12.8,66.3),e=env(s,13)
  if(turn&&e)turn.rotation.y+=tau*ease01((s-1)/11)
  puffs.forEach((p,i)=>{const u=((s-.4)/2.4-i/7)%1,on=e>0&&u>0&&s>.4+i*.34;p.visible=on;if(on){const a=turn?turn.rotation.y:0;p.position.set(12.8+.85*sin(a)+.3*u,2.4+2.4*u,-66.3+.85*cos(a));p.scale.setScalar((.35+1.5*u)*Math.min(1,(1-u)*4)*e)}})})
 // Skiff Works: a new hull rides the hook up to the roof under a turning horn lamp.
 const hull=mover('Skiff Works · hull on the hook','shell0',35,4.05,70.9,.3,b=>{
  b.lathe([[.001,-1.05],[.2,-.8],[.34,-.3],[.36,.3],[.26,.8],[.12,.98]],0,0,0,{c:['#1f9aa0','#fff0d0'],n:10,rx:PI/2,s:[1,1,.55]});b.chamfer(.5,.1,.5,0,.2,.1,{c:['#2a1838','#4a2a5c'],r:.04});b.tri([-.24,.24,-.16],[.24,.24,-.16],[0,.5,.02],{c:'#8effe6',glow:true})
  for(const q of [-1,1]){b.slab([[0,-.12],[.62*q,-.2],[.66*q,-.02],[0,.16]],.05,.24*q,0,.15,{c:['#a01f5c','#f0469c'],rx:PI/2});b.cyl(.2,.1,.85*q,-.02,.22,{c:[TE1,TE],n:12});b.cyl(.13,.03,.85*q,-.08,.22,{c:'#8effe6',glow:true,n:12})}
  for(const z of [-.6,.6])b.bar([[0,.24,z],[0,.95,0]],.022,{c:GO,n:5});b.ring(.1,.03,0,1.02,0,{c:GO,n:12});b.chamfer(.34,.2,.3,0,1.24,0,{c:[GO2,GO],r:.04});b.bar([[0,1.3,0],[0,8,0]],.025,{c:'#4a3a48',n:5})})
 const beam=mover('Skiff Works · horn lamp','shell0',35,5.6,70.9,0,b=>{b.cyl(.13,.2,0,0,0,{c:'#ff7a2e',n:10,glow:true});for(const a of [0,PI])b.at(0,0,0,a,()=>{b.lathe([[.06,0],[.2,.34]],0,0,-.1,{c:[GO2,GO],n:10,rx:-PI/2});b.cyl(.17,.03,0,0,-.42,{c:WARM,n:10,rx:PI/2,glow:true})})})
 every(t=>{const s=since(35,70.9),e=env(s,13,3.5,4);hull.position.y=4.05+1.5*e;hull.rotation.y=.3+.12*sin(t*.5)+tau*ease01((s-2)/9)*(e>0?1:0);beam.position.y=5.6+1.5*e;beam.rotation.y=t*(e>0?4.5:0)+hull.rotation.y})
 // Diggings: the crystals along Bright Street light one after the other, and the sleeper opens its eyes.
 const cry=[[-.29,'#d9b0ff'],[.85,'#a8fff0'],[1.99,'#ffd0e6']].map(([x,c],i)=>mover('Understone · crystal light '+i,'shell0',x,.86,56.9,0,b=>{for(let k=0;k<5;k++){const a=-.44+k*.22,l=.62+.4*cos(a*1.8)-.08*(k%2);b.bar([[.08*(k-2),0,-.1],[.08*(k-2)+sin(a)*l,cos(a)*l,-.17]],q=>.112*(1-q*.8),{c,glow:true,n:5,smooth:false})}}))
 const eyes=mover('Understone · open eyes','shell0',5.2,3.2,67.35,-.32,b=>{for(const [x,y] of [[-.3,-.1],[.3,-.16],[.02,-.42]]){b.box(.36*1.22,.36*1.22,.05,x*1.22,y*1.22,-1.12,{c:JADE,rz:PI/4,glow:true});b.box(.13,.13,.05,x*1.22,y*1.22,-1.16,{c:'#eafff6',rz:PI/4,glow:true})}})
 const nut=find('Understone · test piece'),halo=find('Understone · beam')
 every(t=>{const s=since(1,57);cry.forEach((m,i)=>{const e=env(s-i*.7,9,.5,2);m.visible=e>.02;m.scale.setScalar(.6+.42*e+.02*e*sin(t*9+i))})
  const k=since(4,66),e=env(k,10,1.2,1.2),blink=k>4.6&&k<4.85||k>7&&k<7.2?.1:1;eyes.visible=e>.02;eyes.scale.set(1,e*blink,1);eyes.position.y=3.2
  if(e&&nut){nut.rotation.y+=8*ease01(k/9);nut.position.y+=.22*e;halo.scale.x=halo.scale.z=1+1.1*e}})
 // Ink Arcade: the drums race, a flurry of fresh prints comes down and the brush spirit dances.
 const A=find('Ink Arcade · upper drum'),B=find('Ink Arcade · lower drum'),g1=find('Ink Arcade · gear'),g2=find('Ink Arcade · pinion'),K=find('Ink Arcade · brush spirit'),I=find('Ink Arcade · paper imp')
 const sheets=Array.from({length:8},(_,i)=>mover('Ink Arcade · print '+i,'shell0',20,-9,60,i,b=>{const c=['#fff0d0','#ffe39a','#ffd0c0'][i%3];b.tri([-.26,0,-.18],[.26,.05,-.18],[.26,0,.18],{c});b.tri([-.26,0,-.18],[.26,0,.18],[-.26,.05,.18],{c});b.tri([.26,0,.18],[.26,.05,-.18],[-.26,0,-.18],{c});b.tri([-.26,.05,.18],[.26,0,.18],[-.26,0,-.18],{c});for(const y of [.06,-.02])b.cyl(.09,.012,0,y,0,{c:i%2?'#d8362c':'#157a80',n:5})}))
 every(t=>{const s=since(20,60),e=env(s,13);if(e){const r=tau*3*ease01(s/12);A.rotation.z+=r;B.rotation.z-=r;g1.rotation.x+=r*1.25;g2.rotation.x-=r*1.25*16/9;K.position.y+=.35*e*Math.abs(sin(s*3.2));K.rotation.y=(K.userData.a??=K.rotation.y)+tau*ease01((s-3)/5);I.position.y=(I.userData.y??=I.position.y)+.12*e*Math.abs(sin(s*6))}
  sheets.forEach((m,i)=>{const u=(s-.6-i*.75)/5;m.visible=s>0&&u>0&&u<1;if(m.visible)m.position.set(20.6-1.8*u-.5*(i%3)+.35*sin(u*8+i),5.2-4.9*u,-(58.8+.45*(i%6)+.35*cos(u*7+i))),m.rotation.set(.6*sin(u*9+i),i+u*3,.5*cos(u*8+i))})})
 // Tumble Grove: three eggs beside the keeper rock, one hatches a look, and the keeper opens an eye and stretches.
 const M=find('Tumble Grove · keeper'),C=[['#e0664e','#ffb08a'],['#157a80','#8effe6'],['#e0a030','#ffe39a']]
 const eggs=[[35.05,29.95,.27],[35.62,29.72,.21],[34.78,30.5,.22]].map(([x,z,r],i)=>mover('Tumble Grove · egg '+i,'shell0',x,.1,z,-.8,b=>{b.lathe([[.001,0],[.62*r,.12*r],[r,.8*r],[.82*r,1.7*r],[.42*r,2.35*r],[.001,2.55*r]],0,0,0,{c:C[i],n:10});for(let k=0;k<7;k++){const a=k*2.4,y=(.5+k*.25)*r,q=r*(1.0-.12*Math.abs(k-1));b.ball(.13*r+.012,q*sin(a),y,-q*cos(a),{c:CREAM,detail:0,s:[1,1,.6]})}}))
 const look=mover('Tumble Grove · egg eye','shell0',35.05,.1,29.95,-.8,b=>{b.ball(.13,0,.27,-.215,{c:'#fff6e4',detail:2,s:[1.1,1,.55]});b.ball(.07,0,.27,-.275,{c:'#7a48d8',detail:1,s:[1,1,.5]});b.ball(.035,0,.28,-.305,{c:'#160b28',detail:1})})
 const wake=mover('Tumble Grove · keeper eye','shell0',0,0,0,0,b=>{b.ball(.15,.26,1.8,-.5,{c:'#fff6e4',detail:2,s:[1.2,1,.5]});b.ball(.08,.25,1.79,-.57,{c:'#5a9a34',detail:1,s:[1,1,.5]});b.ball(.04,.245,1.795,-.605,{c:'#160b28',detail:1})});if(M)M.add(wake)
 every(t=>{const s=since(35,30),e=env(s,13);eggs.forEach((m,i)=>{const k=env(s-i*.5,11-i*.5);m.rotation.z=.26*k*sin(s*5.2+i*1.9);m.rotation.x=.12*k*sin(s*4.1+i)})
  const p=env(s-4,7,.4,.4),b=s>7.4&&s<7.6?.1:1;look.visible=p>.02;look.rotation.copy(eggs[0].rotation);look.scale.set(1,1,1);look.scale.y=Math.max(.05,p*b);look.position.y=.1+.27*(1-look.scale.y)
  const w=env(s-1.5,9,.6,.6);wake.visible=w>.02;wake.scale.set(1,Math.max(.05,w),1);wake.position.y=1.8*(1-wake.scale.y);if(M&&e){M.scale.y*=1+.07*e;M.scale.x*=1-.03*e}})
 // Game Night: both dice leave the table, spin and come down on six; the lamp star over the room turns all the time.
 const D=['a','b'].map(k=>find('Game Night · die '+k)),star=find('Game Night · lamp star')
 every(t=>{const s=since(0,78.6),e=env(s,9,.1,.1);D.forEach((d,i)=>{if(!d)return;const u=(s-.3-i*.35)/2.6,n=Math.floor(u),f=u-n,on=e&&u>0&&n<3,h=on?[1.15,.7,.3][n]*4*f*(1-f):0;d.position.y=(d.userData.y??=d.position.y)+h;const r=on?ease01(u/3):0;d.rotation.x=tau*4*r;d.rotation.z=tau*2*r});if(star){star.rotation.y=t*.35+tau*2*ease01(s/9)*(e?1:0)}})
 // What you hear: one near sound for each land, and once an hour the sound of its act.
 for(const [id,x,y,z,wait] of [['yard',12.8,1.6,66.3,.4],['skiff',35,4,70.9,1],['dig',4.6,1.4,66,0],['ink',20.6,1.8,60,0],['tumble',35.3,1,30.4,0],['games',.6,1,78.5,.3]]){
  source('near_'+id,x,y,z);let told=true
  every(()=>{const s=since(x,z);if(s<0)told=false;else if(!told&&s>=wait){told=true;if(s<wait+2)cueAt('act_'+id,x,y,z)}})
 }
}
