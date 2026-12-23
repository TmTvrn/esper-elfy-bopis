// The Loop on the hour, and the works that carry it: the Strike over the benches of Clockwork Row (a lit dial, a gallery and
// five jacks that walk round when the wave arrives), the marble run along the same wall, lamps for the dark green walls, a tree
// of records in the Listening Room, and the Grin's stage smile, which grows a lower jaw and opens its six eyes one by one.
import {addTouchable} from '../../core/touchables.mjs'
import * as T from 'three'
import {shade,mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {chime,CHIME,chimes,strike as ring} from '../../motion/chime-post.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {gatherStillModel,gatherMovingModel,gatherMovingCopies,hourActStrength,hourActSeconds,BR,BR2,setLandMetal} from '../../motion/merged-models.mjs'
import {smoothstep} from '../../core/math.mjs'
import {TOP} from '../../core/place-model.mjs'
const DEEP='#173f39',MID='#2f7a68',LEAF='#5fb88c',NIGHT='#1a2358',NIGHT2='#4656b8',WARM='#ffd98a',CREAM='#fff0c8',ROSE='#ff7fa8',TEAL='#66f0df',WINE='#8f2742'
const JACK=['#ff8a5c','#62d8c0','#a48bff','#ffd15a','#ff7fa8']

// ---- the Strike
const SX=-21.6,SZ=41.84
function strike(b){
 b.at(SX,TOP,SZ,0,()=>{
  // gallery floor on two scrolls, with a low rail
  b.chamfer(4.1,.14,.84,0,3.02,-.42,{c:[BR2,BR],r:.03});b.box(4.0,.1,.7,0,2.9,-.36,{c:DEEP});for(let i=0;i<15;i++)b.ball(.045,-1.82+i*.26,2.86,-.72,{c:WARM,glow:true,detail:0})
  for(const s of [-1,1])b.bar([[s*1.5,2.9,-.7],[s*1.42,2.62,-.5],[s*1.5,2.35,-.12],[s*1.38,2.2,-.06]],t=>.075-.035*t,{c:BR,n:6,seg:12})
  for(let i=0;i<9;i++)b.bar([[-1.12+i*.28,3.09,-.78],[-1.12+i*.28,3.26,-.78]],.014,{c:BR,n:4});b.bar([[-1.15,3.27,-.78],[1.15,3.27,-.78]],.022,{c:BR,n:5})
  // painted night behind the jacks
  b.box(2.5,1.0,.08,0,3.58,-.03,{c:[NIGHT2,NIGHT]});for(let i=0;i<13;i++)b.ball(.022+.014*(i%3),-1.1+.185*i,3.35+.62*Math.abs(sin(i*2.3)),-.09,{c:i%3?CREAM:TEAL,glow:true,detail:0});b.bar([[-1.2,3.13,-.1],[1.2,3.13,-.1]],.03,{c:'#ffb35a',glow:true,n:4})
  // a little house at each end; the jacks go in at one and come out of the other
  for(const s of [-1,1])b.at(s*1.6,3.09,-.4,0,()=>{b.box(.76,1.02,.66,0,.51,0,{c:[MID,LEAF],bevel:.03});for(const x of [-.35,.35])b.box(.08,1.04,.7,x,.52,0,{c:BR2});b.lathe([[.6,0],[.34,.3],[.05,.62],[.01,.8]],0,1.02,0,{n:4,c:[WINE,'#ff8f7a'],ry:PI/4});b.ball(.05,0,1.84,0,{c:BR})
   b.slab([[-.17,0],[.17,0],[.17,.4],[0,.6],[-.17,.4]],.02,0,.22,-.34,{c:['#ff9a4a',CREAM],glow:true});b.bar([[0,.22,-.36],[0,.8,-.36]],.014,{c:BR2,n:4});b.slab([[-.24,0],[.24,0],[.24,.55],[0,.8],[-.24,.55]],.03,-s*.375,0,0,{c:'#0c1428',ry:PI/2})})
  // the dial, bright enough to light the benches
  b.cyl(.74,.14,0,4.7,-.12,{c:[BR2,BR],rx:PI/2,n:28});b.ring(.7,.06,0,4.7,-.22,{c:BR,n:28,m:6});b.cyl(.64,.05,0,4.7,-.2,{c:'#ffe7ae',glow:true,rx:PI/2,n:28})
  for(let i=0;i<12;i++){const a=i*tau/12;b.box(i%3?.035:.06,i%3?.09:.16,.02,.52*sin(a),4.7+.52*cos(a),-.235,{c:'#4a2414',rz:-a})}b.ball(.07,0,4.7,-.29,{c:WINE,s:[1,1,.6]})
  // leaves at its sides, and the two bells
  for(const s of [-1,1]){for(let k=0;k<3;k++)b.bar([[s*.72,4.5+k*.2,-.1],[s*(1.0+.1*k),4.62+k*.24,-.2],[s*(1.3-.1*k),4.5+k*.3,-.1]],t=>.06*(1-t*.8),{c:[BR2,LEAF],n:5,seg:8});b.bar([[s*1.45,4.95,0],[s*1.45,5.02,-.4]],.025,{c:BR2,n:5});b.lathe([[.03,0],[.1,-.05],[.15,-.22],[.25,-.38],[.24,-.42],[.02,-.38]],s*1.45,5.0,-.4,{n:12,c:[BR,'#fff0b8']})}
 })
}
const jack=(b,c,i)=>{
 b.cyl(.13,.03,0,.015,0,{c:BR,n:10});b.lathe([[.12,.03],[.15,.12],[.1,.3],[.06,.36]],0,0,0,{n:9,c:[mix(c,'#1a1030',.45),c]});b.ball(.12,0,.45,0,{c:mix(c,'#ffffff',.25),s:i%2?[1.25,.9,1]:[.95,1.15,1]})
 for(const s of i===2?[0]:[-1,1]){b.ball(i===2?.05:.032,s*.05,.47,-.105,{c:CREAM,glow:true,detail:0});b.ball(.02,s*.05,.47,-.145,{c:'#1a1030',detail:0})}
 for(const s of [-1,1])b.bar([[s*.05,.54,0],[s*.1,.66,-.01]],.012,{c,n:4});
 // each carries one thing
 if(i%2)b.bar([[.12,.26,-.02],[.2,.3,-.1],[.2,.62,-.1]],.014,{c:BR2,n:4});else{b.cyl(.09,.08,0,.24,-.17,{c:[WINE,CREAM],n:10,rx:.3});b.bar([[.12,.28,0],[.1,.3,-.17]],.02,{c,n:4})}
 if(i%2)b.lathe([[.04,.58],[.07,.64],[.03,.72]],.2,0,-.1,{n:6,c:['#ff9a4a',CREAM],glow:true});if(i===4||i===0)b.lathe([[.1,.55],[.07,.6],[.06,.72],[.0,.73]],0,0,0,{n:8,c:WINE})
}
// ---- the marble run
const RUN=new T.CatmullRomCurve3([[-15,3.42,41.45],[-16.1,3.1,41.4],[-17.2,2.6,41.4],[-18.1,2.82,41.4],[-19.2,2.62,41.4],[-21.5,2.5,41.35],[-23.6,2.34,41.4],[-24.7,2.2,41.4],
 ...Array.from({length:15},(_,i)=>{const a=PI/2-i*.78;return [-25.2+.3*cos(a),2.12-.075*i,41.35+.3*sin(a)]})].map(p=>new T.Vector3(...p)))
const RUNP=RUN.getSpacedPoints(140).map(p=>[p.x,TOP+p.y,p.z])
function marbles(b){
 // two wires with a hoop every 40 cm, hung from the wall on brass hooks
 for(const s of [-1,1])b.bar(RUNP.filter((_,i)=>i%2===0).map((p,i,A)=>{const q=A[Math.min(A.length-1,i+1)],r=A[Math.max(0,i-1)],dx=q[0]-r[0],dz=q[2]-r[2],l=Math.hypot(dx,dz)||1;return [p[0]-dz/l*s*.05,p[1]-.03,p[2]+dx/l*s*.05]}),.013,{c:BR,n:3,seg:72})
 for(let i=4;i<96;i+=5){const [x,y,z]=RUNP[i];b.bar([[x,y-.05,z-.06],[x,y-.09,z],[x,y-.05,z+.07]],.012,{c:BR2,n:3});if(i%2)b.bar([[x,y-.08,z],[x,y-.02,z+.3],[x,y+.12,41.95]],.018,{c:BR2,n:4})}
 // the lift tube beside the drum, and the basin the marbles fall into
 b.cyl(.09,3.2,-15,TOP+1.75,41.5,{c:'#9fe8d8',glass:true,n:10});for(const y of [.2,1.2,2.2,3.2])b.ring(.1,.022,-15,TOP+y,41.5,{c:BR,rx:PI/2,n:12,m:4});b.bar(Array.from({length:46},(_,i)=>[-15+.055*cos(i*.9),TOP+.2+i*.068,41.5+.055*sin(i*.9)]),.012,{c:BR,n:3,seg:60})
 b.lathe([[.2,0],[.24,.06],[.08,.14],[.08,.6],[.34,.78],[.42,.98],[.38,.98],[.28,.82],[.05,.78]],-25.2,TOP,41.35,{n:14,c:[BR2,BR]});b.bar([[-25.2,TOP+.8,41.35],[-25.2,TOP+2.3,41.35]],.022,{c:BR2,n:5});b.ball(.07,-25.2,TOP+2.34,41.35,{c:ROSE,glow:true})
}
// ---- lamps for the walls
function lamps(b){
 const lamp=(x,z,ang,y=2.7)=>b.at(x,TOP+y,z,ang,()=>{b.slab([[-.1,-.3],[.1,-.3],[.14,.1],[0,.34],[-.14,.1]],.05,0,0,-.03,{c:[BR2,BR],bevel:.01});b.bar([[0,-.1,-.05],[0,.16,-.3],[0,.3,-.36],[0,.22,-.42]],.022,{c:BR,n:5,seg:9});shade(b,0,0,-.42,[[.2,-.16],[.16,.06],[.02,.24]],[BR2,BR],CREAM,{n:8,up:.11,r:.07})})
 for(const x of [-18.9,-24.5])lamp(x,41.92,0,x<-20?3.1:3.5);lamp(-25.92,40.6,PI/2);for(const x of [-20.4,-24.2,-28.4,-33])lamp(x,52.1,PI);lamp(-13.92,44.9,PI/2);lamp(-13.92,46.9,PI/2);lamp(-29.4,34.9,0)
 // the mender's bench: two shaded lamps on one bent brass post
 b.bar([[-18.25,TOP,37.95],[-18.25,TOP+1.6,37.95],[-18.0,TOP+1.95,37.9],[-17.6,TOP+1.92,37.9]],.028,{c:BR2,n:6,seg:14});b.bar([[-18.25,TOP+1.45,37.95],[-18.15,TOP+1.75,37.7],[-18.05,TOP+1.72,37.5]],.022,{c:BR2,n:5,seg:9});b.cyl(.13,.04,-18.25,TOP+.02,37.95,{c:BR2,n:10})
 for(const [x,y,z,r] of [[-17.55,1.7,37.9,.24],[-18.05,1.52,37.45,.17]]){b.lathe([[r,0],[r*.55,.14],[.04,.24]],x,TOP+y,z,{n:10,c:[MID,LEAF]});b.cyl(r*.86,.03,x,TOP+y+.01,z,{c:CREAM,glow:true,n:10})}
}
// ---- the chime tree: shells and bells
const TX=-13,TZ=66.4
// Five hang one above the other: ribbed shells and wide-mouthed bells by turns.
const disc=(b,c,i)=>{
 if(i%2){b.lathe([[.4,-.07],[.33,-.04],[.23,.03],[.17,.07],[.04,.1]],0,0,0,{n:16,c:[mix(c,'#ffffff',.15),c]});b.ring(.4,.018,0,-.07,0,{c:CREAM,glow:true,rx:PI/2,n:20,m:4});b.ball(.07,0,-.09,0,{c:CREAM,glow:true,detail:0});return}
 b.lathe([[.52,-.03],[.45,.02],[.3,.06],[.12,.09],[0,.1]],0,0,0,{n:11,c:[mix(c,'#ffffff',.35),mix(c,'#3a1a50',.25)]})
 for(let k=0;k<11;k++){const a=k*tau/11;b.bar([[0,.105,0],[.3*cos(a),.07,.3*sin(a)],[.54*cos(a),-.025,.54*sin(a)]],.022,{c:CREAM,n:4,seg:4})}
 b.ball(.08,0,.11,0,{c,detail:1})}
function tree(b){
 b.lathe([[.5,.3],[.42,.2],[.12,.1],[.05,0]],TX,TOP+3.6,TZ,{n:14,c:[BR,BR2]});b.bar([[TX,TOP+2.2,TZ],[TX,TOP+3.8,TZ]],.03,{c:BR,n:7});b.lathe([[.02,-.2],[.12,-.1],[.34,0],[.34,.05],[.05,.06]],TX,TOP+2.24,TZ,{n:14,c:[BR2,BR]});b.ball(.08,TX,TOP+2.03,TZ,{c:TEAL,glow:true})
 b.bar([[TX+.86,TOP+3.75,TZ],[TX+.86,TOP+2.5,TZ],[TX+.7,TOP+2.42,TZ-.1],[TX+.36,TOP+2.4,TZ-.24]],.024,{c:BR,n:5,seg:16});b.box(.12,.07,.1,TX+.36,TOP+2.4,TZ-.24,{c:WINE,bevel:.015})
}
export function buildHourShows(){setLandMetal('clock');
 chimes()
 // E at the chime post: a brass handle on a cord shows where to pull, and it swings after a pull
 gatherStillModel('Clock Garden · pull arm','props1',b=>{const [x,z]=CHIME,y=TOP+1.72;b.bar([[x+.05,y-.16,z],[x+.2,y-.02,z],[x+.42,y+.02,z]],.024,{c:BR,n:6});b.ball(.045,x+.42,y+.02,z,{c:ROSE,detail:0})})
 const bell=gatherMovingModel('Clock Garden · pull','props1',[CHIME[0]+.42,TOP+1.62,CHIME[1]],b=>{b.bar([[0,0,0],[0,-.42,0]],.012,{c:CREAM,n:4});b.lathe([[.01,-.62],[.05,-.6],[.055,-.52],[.02,-.43],[.03,-.41]],0,0,0,{n:7,c:[ROSE,CREAM]});b.ring(.05,.012,0,0,0,{c:BR,n:8,m:4})},(o,t)=>{const u=chime.at<0?9:t-chime.at;o.position.y=TOP+1.62-.12*Math.max(0,1-u*2.2);o.rotation.z=.3*Math.exp(-u*.9)*sin(u*6)})
 ;addTouchable({name:'Chime post',verb:'Strike the note',level:'1',x:CHIME[0]+.2,y:TOP,z:CHIME[1],r:.45,h:2,mesh:{parent:ctx.group('props1')},act:()=>ring()?{title:'Chime post',text:'One note. Three marbles go to carry it up the shelf.'}:{title:'Chime post',text:'Let the marbles come home first.'}})
 gatherStillModel('Loop · the Strike and its row','props1',b=>{strike(b);marbles(b);lamps(b);tree(b)})
 const A=()=>hourActStrength(SX,SZ,14),H=()=>hourActSeconds(SX,SZ,14)
 // hands: a full turn of the long hand is one hour of the spring, four minutes long
 for(const [w,l,k] of [[.05,.5,1],[.07,.34,12]])gatherMovingModel('The Strike · hands','props1',[SX,TOP+4.7,SZ-.26-.012*k/6],b=>b.slab([[-w,-.08],[w,-.08],[w*.8,l*.6],[0,l],[-w*.8,l*.6]],.02,0,0,0,{c:'#3a1a10'}),(o,t)=>{o.rotation.z=-(t-45)/240/k*tau})
 JACK.forEach((c,i)=>gatherMovingModel('The Strike · jacks','props1',[SX,TOP+3.09,SZ-.42],b=>jack(b,c,i),(o,t)=>{const h=H(),u=(i/5+.1+(h<0?0:smoothstep(1,12.5,h)))%1;o.visible=u<.66;o.position.x=SX-1.6+3.2*Math.min(u/.62,1);const k=A();o.position.y=TOP+3.09+.05*k*Math.abs(sin(t*6+i));o.rotation.y=.25*sin(t*.7+i)*(1-k)+k*.5*sin(t*3+i)}))
 for(const s of [-1,1])gatherMovingModel('The Strike · hammers','props1',[SX+s*1.9,TOP+4.62,SZ-.4],b=>{b.bar([[0,0,0],[0,.36,0]],.016,{c:BR2,n:4});b.cyl(.05,.16,0,.36,0,{c:WINE,n:8,rz:PI/2});b.ball(.03,0,0,0,{c:BR})},(o,t)=>{const h=H(),u=((h<0?0:h)*1.1+(s>0?.5:0))%1;o.rotation.z=s*(h<0||h>11?-.15:-.35+.75*Math.exp(-u*5))})
 // nine marbles wait in the glass tube; the strike of the chime post lets them go one by one, and the lift brings them back
 gatherMovingCopies('Marble run · marbles','props1',9,b=>b.ball(.055,0,0,0,{c:['#ff8f5a',CREAM],detail:1}),(o,t,i)=>{
  const s=chime.at<0?-1:t-chime.at-1-i*.55,rest=TOP+3.34-.13*i,run=9.5,q=Math.min(1,s/run),e=q*q*(3-2*q)*.35+q*.65
  if(s<0||s>=run+10)o.position.set(-15,rest,-41.5)
  else if(s<run){const k=Math.min(139,Math.floor(e*140)),f=e*140-k,a=RUNP[k],c=RUNP[k+1];o.position.set(a[0]+(c[0]-a[0])*f,a[1]+(c[1]-a[1])*f+.03,-(a[2]+(c[2]-a[2])*f))}
  else if(s<run+4)o.position.set(-25.2+.2*cos(i*2.4),TOP+.86,-41.35+.2*sin(i*2.4))
  else{const u=(s-run-4)/6;o.position.set(-15,TOP+.2+(rest-TOP-.2)*u,-41.5)}
  o.rotation.z=t*5})
 // records: four wait on the spindle, the lowest comes down and plays
 for(let i=0;i<5;i++)gatherMovingModel('Listening Room · records','props1',[TX,TOP+3.4-.15*i,TZ],b=>disc(b,JACK[i],i),(o,t)=>{const h=hourActSeconds(TX,TZ,14),k=h<0?0:smoothstep(.2,1.1,h)*(1-smoothstep(12.2,13.8,h));o.rotation.y=-t*(i===4?.25:.12)-(i===4&&h>0?smoothstep(.8,13,h)*tau*7:0);if(i===4)o.position.y=TOP+2.8-.5*k})
 gatherMovingCopies('Listening Room · rings','props1',3,b=>b.ring(.7,.012,0,0,0,{c:TEAL,glow:true,rx:PI/2,n:36,m:3}),(o,t,i)=>{const h=hourActSeconds(TX,TZ,14),u=(h/2.4+i/3)%1;o.visible=h>1.2&&h<12.4;o.position.set(TX,TOP+2.34+.4*u,-TZ);o.scale.setScalar(.9+2.6*u)})
 grin()
}
// ---- the Grin
function grin(){setLandMetal('midway');
 const CX=-28.55,z=74.86,h=()=>hourActSeconds(CX,72,15)
 // six eyes light in turn, blink together, and go out in turn
 const E=[[3.92,5.03],[4.96,3.71],[5.65,2.26]].flatMap(([x,y])=>[[CX-x,1.5+y],[CX+x,1.5+y]])
 gatherMovingCopies('Grin · eyes','propsG',6,b=>{b.slab(Array.from({length:20},(_,k)=>{const a=k*tau/20;return [.66*cos(a),(.33*(1-.5*Math.abs(cos(a))))*sin(a)+.05*cos(a)**2]}),.02,0,0,0,{c:['#ff7a1a','#fff3b0'],glow:true});b.cyl(.075,.03,0,0,-.02,{c:'#2a0a10',rx:PI/2,n:8,s:[1,1,3.2]})},(o,t,i)=>{const s=h(),k=s<0?0:smoothstep(.6+i*.5,1+i*.5,s)*(1-smoothstep(12+i*.35,12.5+i*.35,s)),blink=s>6.6&&s<6.9||s>9.2&&s<9.5?.12:1;o.visible=k>.02;o.position.set(E[i][0],E[i][1],-z);o.scale.set(k,k*blink,1)})
 // lamps round the smile
 gatherMovingCopies('Grin · lamp chase','propsG',34,b=>b.ball(.06,0,0,0,{c:WARM,glow:true,detail:0}),(o,t,i)=>{const a=.12+(PI-.24)*i/33,k=hourActStrength(CX,72,15);o.position.set(CX+5.42*cos(a),2.14+5.5*sin(a),-z+.02);o.scale.setScalar(.75+k*(.4+1.9*Math.max(0,sin(t*8-Math.abs(i-16.5)*.7))))})
 // the smile grows a lower jaw: eleven teeth rise from the front of the stage
 gatherMovingCopies('Grin · lower teeth','propsG',11,b=>b.lathe([[.3,0],[.33,.25],[.02,.86]],0,0,0,{n:5,c:[CREAM,'#ffffff'],glow:true,s:[1,1,.55]}),(o,t,i)=>{const s=h(),k=s<0?0:smoothstep(3+Math.abs(i-5)*.18,4+Math.abs(i-5)*.18,s)*(1-smoothstep(11,12,s));o.visible=k>.01;o.position.set(CX+(i-5)*.86,1.5+.6*k+.03*sin(t*5+i)*k,-z);o.scale.set(1,.7+.5*Math.abs(i-5)/5,1)})
 // the painted smile on the back of the entrance flat opens too
 const lip=[[-1.7,.25],[-.9,-.25],[0,-.42],[.9,-.25],[1.7,.25]]
 for(const s of [-1,1])gatherMovingModel('Grin · painted lips','propsG',[-30,3.22,62.72],b=>b.bar(lip.map(([x,y])=>[x,y,0]),.1,{c:['#c22040','#ff6f7d'],n:7,seg:18}),(o,t)=>{const k=hourActStrength(-30,62.7,15);o.position.y=3.22+(s>0?.0:0)+s*.02+(s>0?.34:-.3)*k;o.scale.y=s>0?1-.75*k:1+.35*k})
 gatherMovingModel('Grin · painted teeth','propsG',[-30,3.22,62.66],b=>{for(let i=0;i<9;i++){const x=(i-4)*.3;b.box(.25,.5-.045*Math.abs(i-4),.04,x,-.3+.1*(x*x)/1.2,0,{c:['#ffd98a','#fff8e0'],glow:true,bevel:.01})}},(o,t)=>{const k=hourActStrength(-30,62.7,15);o.visible=k>.05;o.scale.y=k})
}
