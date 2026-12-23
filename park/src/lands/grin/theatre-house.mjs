// The Grin hall, level G: lift doors that open into the house, a padded wall round the seats, lamps along the aisles,
// lit ways out and the lamp that stays burning on the empty stage. What must be found in the dark is on the safety circuit.
import * as T from 'three'
import {builder,PI,tau,sin,cos,lit,solid as mat} from '../../core/prop-kit.mjs'
import {hero} from '../../motion/merged-models.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {LANDS} from '../../style/lands.mjs'
import {stats} from '../../core/hero-models.mjs'
const Y=1.52,ST=2.12,[BR,BR2]=LANDS.midway.metal,RED='#b3203f',WINE='#4a0f28',WARM='#ffcf82',CREAM='#fff0cc',OUT='#8dffb0',PLUM='#24102c'
const safe=lit.clone();safe.userData.safe=true
// Lamps on the safety circuit. The lamp glows on when the house is off.
function lamps(name,build){
 const b=builder();build(b);const out=b.done(false);stats[name]=out.tris
 for(const [k,m] of [['solid',mat],['glow',safe]])if(out[k]){const o=new T.Mesh(out[k],m);o.name=name+' · '+k;o.userData.plan=true;ctx.group('propsG').add(o)}
}
const drape=(b,x,z,w,h,y,n,c1,c2)=>{for(let i=0;i<n;i++)b.cyl(w/n*.62,h,x-w/2+w*(i+.5)/n,y+h/2,z,{c:i%2?c1:c2,n:6,s:[1,1,.55]})}
function liftFront(b,x,tag){
 b.at(x,Y,60.3,PI,()=>{ // the doors face the house, a grinning hood over them
  b.box(2.5,3.3,.12,0,1.65,-.04,{c:[PLUM,WINE]});for(const s of [-1,1]){b.box(.72,2.36,.07,s*.37,1.2,-.13,{c:[BR2,BR],bevel:.02});b.slab([[0,-.5],[.24,-.1],[.24,.5],[0,.9],[-.24,.5],[-.24,-.1]],.03,s*.37,1.15,-.18,{c:[WINE,RED]});b.box(.03,2.1,.02,s*.05,1.2,-.18,{c:CREAM})
   b.lathe([[.17,0],[.15,.18],[.1,.3],[.1,2.3],[.17,2.45],[.2,2.6]],s*1.02,0,-.2,{n:9,c:[BR2,BR]});b.ball(.12,s*1.02,2.72,-.2,{c:WARM,glow:true})}
  b.box(1.56,.06,.3,0,.03,-.22,{c:BR});b.box(1.7,.014,1.3,0,.012,-.95,{c:[WINE,RED]});b.box(1.5,.016,1.1,0,.014,-.95,{c:'#6b1633'})
  // hood: upper lip, a row of teeth, two round eyes with lids
  b.bar([[-1.25,2.5,-.3],[-.7,2.86,-.62],[0,2.96,-.74],[.7,2.86,-.62],[1.25,2.5,-.3]],.17,{c:[RED,'#ff6f7d'],n:8,seg:16})
  for(let i=0;i<9;i++){const u=(i-4)/4,h=i%2?.24:.17;b.slab([[-.085,0],[.085,0],[.05,-h],[-.05,-h]],.07,u*.98,2.83-.28*u*u,-.68+.34*u*u,{c:CREAM,bevel:.012})}
  for(const s of [-1,1]){b.ball(.2,s*.46,3.16,-.42,{c:CREAM});b.ball(.1,s*.43,3.13,-.58,{c:'#ff9a2a',glow:true});b.ball(.045,s*.425,3.13,-.67,{c:PLUM,detail:0});b.bar([[s*.24,3.3,-.46],[s*.48,3.42,-.5],[s*.7,3.24,-.4]],.055,{c:RED,n:6})}
 })
}
function house(b){
 // padded wall round the two banks of seats, with a gate at every aisle
 const run=(a,c)=>{const L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(L/.7));b.at((a[0]+c[0])/2,Y,(a[1]+c[1])/2,Math.atan2(c[1]-a[1],c[0]-a[0]),()=>{
  b.box(L,.62,.1,0,.36,0,{c:[PLUM,WINE]});b.box(L,.08,.16,0,.04,0,{c:BR2});b.box(L,.07,.2,0,.72,0,{c:[BR2,BR],bevel:.02})
  for(let i=0;i<n;i++)for(const s of [-1,1]){const x=-L/2+L*(i+.5)/n;b.box(L/n-.05,.48,.07,x,.38,s*.07,{c:[WINE,RED]});b.ball(.025,x,.38,s*.115,{c:BR,detail:0})}
 })}
 for(const s of [-1,1]){const X=-30+s*5.02,A=-30+s*1.6;run([X,63.55],[X,69.5]);run([A,63.55],[X,63.55])
  for(const [x,z] of [[X,63.55],[X,69.5],[A,63.55]]){b.lathe([[.13,0],[.11,.12],[.08,.2],[.08,.72],[.13,.8]],x,Y,z,{n:8,c:[BR2,BR]})}}
 // aprons of cloth over the bare south wall between the lifts and the mouth
 const top=Y+7.35,hang=(x0,x1,y)=>{const w=x1-x0;drape(b,(x0+x1)/2,60.4,w,top-y,y,Math.max(2,Math.round(w/.34)),WINE,'#6e1733')}
 hang(-27.7,-20.15,Y);hang(-39.85,-38.62,Y);hang(-35.98,-35.22,Y);hang(-32.58,-32.1,Y);hang(-38.62,-35.98,Y+3.3);hang(-35.22,-32.58,Y+3.3)
 for(const [x0,x1] of [[-39.9,-32.1],[-27.8,-20.1]])for(const y of [Y+4.75,top-.05]){b.bar([[x0,y,60.56],[x1,y,60.56]],.05,{c:BR,n:7});if(y<top-1)for(let i=0;i<Math.floor((x1-x0)/.68);i++)b.bar([[x0+.68*i,y,60.6],[x0+.68*i+.34,y-.3,60.66],[x0+.68*(i+1),y,60.6]],.045,{c:RED,n:5})}
 // tent roof between the hanging swags: twelve gores, gold seams, and small lamps like a night sky
 const C=[-30,66.5],edge=t=>{const c=cos(t),s=sin(t),k=Math.min(c>0?9.85/c:-9.85/c,s>0?7.6/s:-6.15/s);return [C[0]+c*k,C[1]+s*k]},H=9.0
 for(let i=0;i<24;i++){const p=edge(i*tau/24+.001),q=edge((i+1)*tau/24+.001);b.tri([C[0],H,C[1]],[p[0],H,p[1]],[q[0],H,q[1]],{c:(i>>1)%2?'#3a0d26':'#5c1530'});b.tri([C[0],H,C[1]],[q[0],H,q[1]],[p[0],H,p[1]],{c:(i>>1)%2?'#3a0d26':'#5c1530'})
  if(i%2===0){b.bar([[C[0],H-.03,C[1]],[p[0],H-.03,p[1]]],.022,{c:BR,n:4});for(let k=1;k<6;k++)b.ball(.035,C[0]+(p[0]-C[0])*k/6,H-.09,C[1]+(p[1]-C[1])*k/6,{c:k%2?WARM:CREAM,glow:true,detail:0})}}
 // carpet and brass edges on the ramp to the stage
 {const x0=-24.48,x1=-23.22,z0=66.6,z1=74.4,y0=1.525,y1=2.125,q=(x,u,d=0)=>[x,y0+(y1-y0)*u+d,z0+(z1-z0)*u]
  b.tri(q(x0,0),q(x1,1),q(x1,0),{c:'#5c1530'});b.tri(q(x0,0),q(x0,1),q(x1,1),{c:'#5c1530'});b.tri(q(x0,0),q(x1,0),q(x1,1),{c:'#5c1530'});b.tri(q(x0,0),q(x1,1),q(x0,1),{c:'#5c1530'})
  b.box(1.36,.03,1.5,-23.85,1.6,65.9,{c:[PLUM,'#5c1530']});b.box(1.44,.03,.06,-23.85,1.6,65.16,{c:BR})
  for(const x of [x0,x1])b.bar([q(x,0,.03),q(x,1,.03)],.035,{c:BR,n:5});for(let i=1;i<13;i++)b.bar([q(x0+.1,i/13,.006),q(x1-.1,i/13,.006)],.012,{c:BR2,n:4})}
 // the flat before the entrance shows its painted back to the seats: cloth, brass rails and a closed smile
 drape(b,-30,62.38,5.2,2.86,Y+.08,20,'#3a0d26',WINE);for(const y of [.1,2.98])b.bar([[-32.7,Y+y,62.42],[-27.3,Y+y,62.42]],.06,{c:BR,n:7})
 // (its two lips move, see loop-hour.mjs)
 for(const s of [-1,1]){b.bar([[-30+s*1.2,Y+2.4,62.6],[-30+s*.85,Y+2.58,62.62],[-30+s*.5,Y+2.4,62.6]],.05,{c:BR,n:6});b.ball(.1,-30+s*1.72,Y+2.03,62.62,{c:BR})}
 for(const x of [-39.8,-20.12])b.box(.12,.16,x<-30?13.6:9.2,x,Y+.08,x<-30?67.2:65,{c:BR2})
 // two more playbills on the way to the side door, each under a small lamp
 for(const [z,c] of [[66.6,'#1f6f74'],[68.5,'#c8641e']])b.at(-20.2,Y+1.7,z,-PI/2,()=>{b.box(1.05,1.4,.05,0,0,0,{c:[BR2,BR],bevel:.02});b.box(.92,1.27,.02,0,0,-.035,{c:[PLUM,c]});b.slab(Array.from({length:16},(_,i)=>[(i%2?.16:.36)*sin(i*PI/8),(i%2?.16:.36)*cos(i*PI/8)]),.02,0,.12,-.05,{c:WARM});b.ball(.12,0,.12,-.07,{c:RED,s:[1,1,.5]});for(let i=0;i<2;i++)b.box(.6-.2*i,.07,.015,0,-.38-.13*i,-.05,{c:CREAM});b.bar([[0,.7,0],[0,.88,-.14]],.02,{c:BR,n:5});b.box(.26,.05,.09,0,.86,-.17,{c:WARM,glow:true})})
 // show boards high on that cloth, over the Split Grins stand: three round playbills in brass
 for(let i=0;i<3;i++){const x=-26.2+i*2.2;b.at(x,Y+4.75,60.62,PI,()=>{b.cyl(.72,.07,0,0,0,{c:['#1f6f74','#6c1f7d','#c8641e'][i],n:24,rx:PI/2});b.ring(.74,.06,0,0,-.03,{c:BR,n:24,m:6})
  if(i===0){b.bar([[-.5,.12,-.07],[-.3,-.16,-.1],[0,-.27,-.12],[.3,-.16,-.1],[.5,.12,-.07]],.06,{c:RED,n:6});b.bar([[-.5,.12,-.07],[-.25,.08,-.1],[0,.04,-.12],[.25,.08,-.1],[.5,.12,-.07]],.05,{c:RED,n:6});for(let k=0;k<7;k++){const u=(k-3)/3;b.box(.095,.2-.13*u*u,.03,u*.32,-.07+.09*u*u,-.1,{c:CREAM,bevel:.01})}for(const s of [-1,1])b.ball(.09,s*.22,.32,-.08,{c:'#ffc85a'})}
  if(i===1){for(let k=0;k<5;k++)b.at(0,0,-.05,0,()=>b.bar([[0,0,0],[.5*cos(k*tau/5+.3),.5*sin(k*tau/5+.3),0]],t=>.13*(1-t*.9),{c:k%2?'#ff8fb0':'#ffc85a',n:5}));b.ball(.16,0,0,-.08,{c:CREAM});b.ball(.07,0,0,-.22,{c:PLUM})}
  if(i===2){b.lathe([[.05,-.42],[.3,-.3],[.34,.05],[.2,.3],[.0,.38]],0,0,-.06,{n:10,c:['#ffd15a',CREAM],s:[1,1,.3]});for(const s of [-1,1])b.ball(.06,s*.13,.08,-.17,{c:PLUM,detail:0});b.bar([[-.17,-.13,-.17],[0,-.22,-.19],[.17,-.13,-.17]],.03,{c:RED,n:5})}})}
}
// Steps under the three back rows, 15 cm each, so nobody looks at the back of a head. Bank edges in metres from the middle aisle.
const IN=1.5,EDGE=4.94,TIER=[[63.61,65.28,.45],[65.28,66.78,.3],[66.78,68.28,.15]]
function steps(b){
 for(const s of [-1,1])TIER.forEach(([z0,z1,h],k)=>{
  const a=k===0&&s<0?2.33:IN,g=z1-.44,box=(x0,x1,za,zb,y)=>{b.box(x1-x0,y,zb-za,-30+s*(x0+x1)/2,Y+y/2,(za+zb)/2,{c:k%2?['#3f0d28','#6b1633']:[WINE,'#7c1a3b']})}
  // chairs stand on the whole step; in the gap before them small steps lead up from the aisle
  box(a,EDGE,z0,g,h);box(a+.3*Math.round(h/.15-1),EDGE,g,z1,h);for(let i=1;i<h/.15;i++)box(a+.3*(i-1),a+.3*i,g,z1,.15*i)
  b.box(EDGE-a,.045,.05,-30+s*(a+EDGE)/2,Y+h-.012,z1,{c:[BR2,BR]});b.box(.05,.045,g-z0,-30+s*a,Y+h-.012,(z0+g)/2,{c:[BR2,BR]})
  // riser: a row of little pointed teeth under the metal nose
  const n=Math.round((EDGE-a)/.215);for(let i=0;i<n;i++)b.tri([-30+s*(a+(EDGE-a)*i/n),Y+h-.03,z1+.012],[-30+s*(a+(EDGE-a)*(i+.5)/n),Y+h-.125,z1+.012],[-30+s*(a+(EDGE-a)*(i+1)/n),Y+h-.03,z1+.012],{c:'#e2c9a0'})
 })
 // rail behind the last row, on turned posts
 for(const s of [-1,1]){const a=s<0?2.33:1.6;b.bar([[-30+s*a,Y+1.24,63.58],[-30+s*5.0,Y+1.24,63.58]],.035,{c:BR,n:6});for(let i=0;i<4;i++)b.bar([[-30+s*(a+(5-a)*i/3),Y+.74,63.58],[-30+s*(a+(5-a)*i/3),Y+1.24,63.58]],.024,{c:BR2,n:4})}
 // wheelchair places: a teal mat with a wheel and a small smile, two in front (east bank), one at the back beside the middle aisle
 for(const [x,z] of [[-28.0,68.95],[-26.85,68.95],[-31.88,64.38]]){b.box(.92,.014,1.24,x,Y+.012,z,{c:'#1f8f86'});b.box(.82,.016,1.14,x,Y+.013,z,{c:'#14605e'})
  b.ring(.2,.02,x,Y+.024,z-.05,{c:CREAM,rx:PI/2,n:18,m:3});b.bar([[x-.2,Y+.024,z+.27],[x-.13,Y+.024,z+.38],[x+.13,Y+.024,z+.38],[x+.2,Y+.024,z+.27]],.018,{c:CREAM,n:3,seg:8});for(let i=0;i<4;i++)b.at(x,Y+.022,z-.05,i*PI/4,()=>b.box(.36,.006,.016,0,0,0,{c:CREAM}))}
}
function dark(b){
 // a line of light under the nose of every step
 for(const s of [-1,1])TIER.forEach(([,z1,h],k)=>{const a=k===0&&s<0?2.33:IN;b.box(EDGE-a,.012,.012,-30+s*(a+EDGE)/2,Y+h-.045,z1+.012,{c:WARM,glow:true})})
 // aisle lamps: small brass shells low on the padded wall and on the shelf side, throwing light on the carpet
 const shell=(x,z,a)=>b.at(x,Y,z,a,()=>{b.lathe([[.01,0],[.13,.02],[.09,.1],[.01,.13]],0,.26,-.13,{n:8,c:[BR2,BR]});b.box(.15,.035,.035,0,.225,-.14,{c:WARM,glow:true})})
 for(const z of [64.4,65.9,67.4,68.9]){shell(-35.12,z,-PI/2);shell(-24.88,z,PI/2);if(z>65)shell(-31.62,z,PI/2);if(z<68)shell(-28.38,z,-PI/2)}
 // stage edge lights at the ramp and the way round to the side door
 for(const [x,z,a] of [[-23.1,66.4,-PI/2],[-23.1,67.4,-PI/2]])shell(x,z,a)
 // three ways out: the curtain, the side door, the lifts. Green lantern, running figure is left to the door signs.
 const out=(x,y,z,a)=>b.at(x,y,z,a,()=>{b.chamfer(1.15,.36,.16,0,0,0,{c:PLUM,r:.03});b.ring(.5,.02,0,0,0,{c:BR,n:4,m:4,s:[1,.001,1]});b.box(1.02,.25,.02,0,0,-.09,{c:OUT,glow:true});for(let k=0;k<3;k++)b.slab([[-.06,-.08],[.02,-.08],[.09,0],[.02,.08],[-.06,.08],[.0,0]],.012,-.3+k*.3,0,-.105,{c:'#0f3a2a'});for(const s of [-1,1])b.bar([[s*.4,.18,0],[s*.4,.42,0]],.02,{c:BR,n:5});b.box(1.15,.03,.2,0,-.2,0,{c:OUT,glow:true})})
 out(-30,Y+3.35,61.0,PI);out(-20.75,Y+3.0,71,PI/2);out(-35.6,Y+3.95,60.7,PI)
 // the lamp on the empty stage: a caged bulb on a tall stand
 b.at(-27.7,ST,74.95,0,()=>{b.lathe([[.3,0],[.28,.05],[.08,.1],[.035,.2],[.03,1.55],[.07,1.6],[.05,1.66]],0,0,0,{n:10,c:[BR2,BR]});b.ball(.17,0,1.84,0,{c:'#fff3cf',glow:true,s:[1,1.2,1]});for(let k=0;k<6;k++){const a=k*tau/6;b.bar([[.06*cos(a),1.64,.06*sin(a)],[.2*cos(a),1.8,.2*sin(a)],[.17*cos(a),2.0,.17*sin(a)],[0,2.12,0]],.009,{c:BR,n:4,seg:7})}b.ring(.2,.01,0,1.82,0,{c:BR,rx:PI/2,n:14,m:4});b.ball(.03,0,2.14,0,{c:BR,detail:0})
  b.bar([[.28,.03,0],[.7,.03,.2],[1.1,.03,.05],[1.7,.03,.6]],.018,{c:'#1a1018',n:4})})
}
export function loopGrin(){
 hero('Grin · house','propsG',b=>{liftFront(b,-37.3,'A');liftFront(b,-33.9,'B');house(b)});hero('Grin · steps','propsG',steps)
 lamps('Grin · lamps for the dark',dark)
}
