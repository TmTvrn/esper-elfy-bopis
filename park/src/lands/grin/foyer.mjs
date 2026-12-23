// The Grin's foyer on the Clockwork Garden walk (ticket desk under the sign, three playbills, a coat rail), and brass telescopes at the rails.
import {mix,PI,sin,cos} from '../../core/prop-kit.mjs'
import {gatherStillModel,BR,BR2,setLandMetal} from '../../motion/merged-models.mjs'
import {TOP} from '../../core/place-model.mjs'
const PLUM='#2a0f3d',VIO='#6c1f7d',PINK='#d44bb0',WINE='#7a1f3a',RED='#e8304a',CREAM='#fff0d0',WARM='#ffd9a0',TEAL='#5ff0e0'
const cup=(x,r,y0)=>Array.from({length:13},(_,i)=>{const a=PI+PI*i/12;return [x+r*cos(a),y0+r*.62*sin(a)]})
function desk(b){
 b.at(-28.8,TOP,58.5,0,()=>{
  // bowed velvet front in quilted panels, with the grin across it
  const R=3.2,seg=9
  for(let i=0;i<seg;i++){const a=(i-(seg-1)/2)*.092,x=R*sin(a),z=R-R*cos(a);b.at(x,0,z,-a,()=>{b.box(.3,.86,.12,0,.55,0,{c:i%2?[WINE,'#b52c50']:[PLUM,VIO],bevel:.02});b.box(.305,.14,.17,0,.07,-.01,{c:BR2});b.ball(.022,0,.8,-.07,{c:BR,detail:0})})}
  b.bar(Array.from({length:11},(_,i)=>{const a=(i-5)*.085;return [R*sin(a),1.0,R-R*cos(a)-.02]}),.05,{c:BR,n:6,seg:20})
  const S=[-1,-.6,-.2,.2,.6,1].map(u=>{const a=u*.27;return [R*sin(a),.5+.2*u*u,R-R*cos(a)-.09]});b.bar(S,.035,{c:'#ff6f7d',n:6,seg:16});for(let i=0;i<9;i++){const u=(i-4)/4.6,a=u*.27;b.box(.12,.15-.06*u*u,.03,R*sin(a),.59+.2*u*u,R-R*cos(a)-.085,{c:CREAM,ry:-a,bevel:.01})}
  // top and what stands on it
  b.chamfer(2.66,.07,.62,0,1.05,.36,{c:[BR2,'#c98a4a'],r:.02});b.box(2.3,.9,.05,0,.55,.62,{c:PLUM})
  b.lathe([[.1,0],[.09,.02],[.08,.08],[.0,.1]],.55,1.09,.12,{n:12,c:[BR2,BR]});b.ball(.02,.55,1.2,.12,{c:RED,detail:0})
  b.cyl(.09,.07,-.2,1.18,.2,{c:'#ffd15a',n:14,rx:PI/2});b.slab([[0,0],[.3,0],[.33,.02],[.3,.04],[.33,.06],[0,.06]],.004,-.12,1.09,.12,{c:'#ffd15a',rx:-1.3})
  b.box(.34,.26,.08,.1,1.22,.3,{c:PLUM,bevel:.02,rx:-.25});b.box(.28,.19,.02,.1,1.225,.255,{c:TEAL,glow:true,rx:-.25});for(let i=0;i<4;i++)b.box(.16,.012,.22,-.62,1.095+i*.013,.2,{c:[RED,CREAM,'#1f8f86','#ffd15a'][i],ry:.1*i})
  for(const s of [-1,1]){b.bar([[s*1.16,1.08,.3],[s*1.16,1.42,.3],[s*1.05,1.52,.24]],.018,{c:BR,n:5,seg:9});b.lathe([[.15,0],[.1,.13],[.03,.17]],s*1.02,1.42,.22,{n:9,c:[WINE,'#ff8fb0']});b.ball(.075,s*1.02,1.42,.22,{c:WARM,glow:true})}
  // two rope posts lead the way to it
  for(const s of [-1,1]){b.lathe([[.17,0],[.15,.04],[.03,.1],[.03,.9],[.07,.95],[.0,1.02]],s*1.5,0,-.75,{n:9,c:[BR2,BR]});b.bar([[s*1.5,.9,-.75],[s*1.52,.62,-.3],[s*1.4,.92,.12]],.028,{c:RED,n:6,seg:12})}
 })
}
// three playbills in brass frames: the Lantern Opera, Mab's Moon, the Night of Masks
function bills(b){
 for(const [x,k] of [[-22.95,0],[-21.75,1],[-20.55,2]])b.at(x,TOP+2.05,59.86,0,()=>{
  b.box(.98,1.36,.06,0,0,0,{c:[BR2,BR],bevel:.02});b.box(.84,1.22,.02,0,0,-.04,{c:[['#1c3f8a','#58b8d8'],['#5a1a6a','#ff7fa8'],['#c8501e','#ffd15a']][k]})
  if(k===0){for(let i=0;i<3;i++){const X=-.24+i*.24,Y=.28-.12*(i%2);b.bar([[X,.58,-.055],[X,Y+.14,-.055]],.006,{c:CREAM,n:3});b.lathe([[.03,-.12],[.09,-.03],[.09,.06],[.03,.13]],X,Y,-.06,{n:7,c:['#ff9a3c',CREAM],s:[1,1,.3]})}b.slab(cup(0,.3,-.12),.015,0,0,-.06,{c:PLUM});for(const s of [-1,1])b.ball(.035,s*.1,-.17,-.075,{c:TEAL,detail:0})}
  if(k===1){b.cyl(.26,.02,0,.2,-.055,{c:CREAM,n:20,rx:PI/2});b.cyl(.21,.02,.1,.26,-.062,{c:'#a8408a',n:20,rx:PI/2});b.lathe([[.18,0],[.1,.18],[.05,.3],[.0,.31]],0,-.38,-.06,{n:9,c:[PLUM,'#7a4bd8'],s:[1,1,.3]});b.ball(.075,0,-.03,-.065,{c:'#ffd6e4',s:[1.1,.9,.4]});for(const s of [-1,1])b.bar([[s*.04,.02,-.07],[s*.13,.13,-.07]],.01,{c:'#ffd6e4',n:3})}
  if(k===2)for(const [X,Y,c,r] of [[-.17,.24,CREAM,-.2],[.17,.0,PLUM,.2]]){b.slab([[-.17,.12],[0,.17],[.17,.12],[.14,-.1],[0,-.22],[-.14,-.1]],.02,X,Y,-.06,{c,rz:r});for(const s of [-1,1])b.slab([[-.05,0],[0,.03],[.05,0],[0,-.025]],.01,X+s*.075,Y+.02,-.076,{c:c===PLUM?'#ffd15a':PLUM});b.bar([[X-.07,Y-.1,-.075],[X,Y-.13+(c===PLUM?.05:0),-.08],[X+.07,Y-.1,-.075]],.011,{c:RED,n:4})}
  // lines of lettering kept as plain bars, and a picture lamp
  b.box(.66,.1,.012,0,-.42,-.055,{c:CREAM});b.box(.4,.045,.012,0,-.53,-.055,{c:WARM});b.bar([[0,.68,0],[0,.84,-.16]],.018,{c:BR,n:5});b.box(.4,.05,.1,0,.82,-.19,{c:[BR2,BR],bevel:.015});b.box(.34,.012,.07,0,.79,-.19,{c:CREAM,glow:true})
 })
}
function coats(b){
 b.at(-24.45,TOP,59.35,0,()=>{
  for(const s of [-1,1]){b.bar([[s*.66,.06,0],[s*.66,1.55,0]],.03,{c:BR,n:6});b.bar([[s*.66,.05,-.28],[s*.66,.09,0],[s*.66,.05,.28]],.028,{c:BR2,n:5});b.ball(.055,s*.66,1.6,0,{c:BR})}
  b.bar([[-.66,1.5,0],[.66,1.5,0]],.024,{c:BR,n:6});b.box(1.3,.03,.3,0,1.68,.05,{c:BR2,bevel:.01})
  const C=['#1f6f8a','#c8641e','#5a8a3a','#a83a7a','#3a3f9a']
  C.forEach((c,i)=>{const x=-.5+i*.25,l=[.95,.8,1.02,.7,.88][i];b.bar([[x,1.5,0],[x,1.42,0]],.01,{c:'#d8d2e6',n:3});b.lathe([[.19,-l],[.15,-.4],[.13,-.12],[.05,0]],x,1.42,0,{n:8,c:[mix(c,'#1a1030',.45),c],s:[.55,1,1.25]});b.bar([[x-.0,1.34,-.17],[x-.02,1.42-l*.72,-.22]],.02,{c:mix(c,'#ffffff',.35),n:4})})
  // hats above, forgotten boots below, a ticket on a string
  b.lathe([[.2,0],[.19,.02],[.1,.03],[.09,.14],[.0,.17]],-.4,1.7,.05,{n:10,c:[WINE,'#ff8fb0']});b.lathe([[.13,0],[.14,.08],[.06,.2],[.02,.34]],.05,1.7,.05,{n:8,c:['#1f8f86',TEAL]});b.lathe([[.17,0],[.12,.03],[.11,.1],[.0,.13]],.44,1.7,.05,{n:10,c:['#5a4a1a','#ffd15a']})
  for(const s of [0,.14])b.at(.32+s,0,-.05,.2,()=>{b.box(.09,.1,.24,0,.05,-.03,{c:'#ff9a3c',bevel:.02});b.cyl(.05,.16,0,.15,.05,{c:'#ffb35a',n:7})})
 })
}
// a telescope that a grown-up or, from its step, a child can reach. front (-z) is where it looks
function scope(b,x,z,ang,tilt=.18){setLandMetal('tide');
 b.at(x,TOP,z,ang,()=>{
  b.lathe([[.24,0],[.22,.06],[.08,.14],[.06,.7],[.09,.95],[.05,1.05]],0,0,0,{n:9,c:[BR2,BR]});b.box(.4,.16,.3,0,.08,.4,{c:['#1f5a6a','#3fb0b8'],bevel:.02});b.box(.36,.02,.26,0,.17,.4,{c:'#1a1430'})
  for(const s of [-1,1])b.bar([[s*.05,.95,0],[s*.15,1.08,0],[s*.13,1.24,0]],.024,{c:BR,n:5});b.cyl(.03,.32,0,1.24,0,{c:BR2,rz:PI/2,n:7})
  const rx=PI/2-tilt,T=(r0,r1,l,d,c)=>b.cyl(r0,l,0,1.24+sin(tilt)*d*-1,-cos(tilt)*d,{r2:r1,c,rx:-rx,n:10})
  T(.075,.085,.5,.1,['#1f5a6a','#3fb0b8']);T(.1,.12,.3,.46,[BR2,BR]);T(.05,.055,.26,-.24,BR2);T(.07,.05,.06,-.38,'#1a1430');T(.1,.1,.02,.62,TEAL)
  b.box(.09,.13,.03,.13,.78,-.07,{c:BR,bevel:.01});b.box(.012,.06,.01,.13,.79,-.09,{c:'#1a1430'})
 })
}
export function buildGrinFoyer(){setLandMetal('midway');
 gatherStillModel('Loop · foyer and telescopes','props1',b=>{desk(b);bills(b);coats(b)
  // the ring rail looks down on the spring; the two outer rails look at the canyon
  for(const a of [-.72,-2.42,.62])scope(b,14.75*cos(a),28+14.75*sin(a),Math.atan2(cos(a),sin(a)),.3)
  scope(b,15.62,64.1,PI/2,.08);scope(b,39.25,28.9,PI/2,.05)})
}
