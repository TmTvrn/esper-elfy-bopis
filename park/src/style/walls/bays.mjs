// The kinds of wall bay, such as niche, shop window or green wall, and how they follow each other along a wall.
import {LANDS} from '../../core/lands.mjs'
import {mix,clamp,PI,tau,cos,sin,builder} from '../../core/prop-kit.mjs'
import {cornice,head,trim,crest,spandrel,post} from './mouldings.mjs'
import {rng,trimHidden,stamp,pal,frame,part} from './stamping.mjs'
import * as T from 'three'
import {goodsFor,goods} from '../wall-case-goods.mjs'
import {shelfRow,toy,TOYS,plant,PLANTS} from './toys-and-plants.mjs'
import {cup,leaf,crystal,gear,star8,star5,moon} from './ornaments.mjs'
import {picture} from './pictures.mjs'
import {scene,STORIES} from '../shop-window-scenes.mjs'
import {addMovingModel} from '../../core/place-model.mjs'

// ------------------------------------------------------------------ bay furniture shared by the wall kinds
const seedOf=c=>Object.keys(LANDS).indexOf(c.k)*13+3
const topOf=h=>Math.min(h-.62,3.45)
function base(b,c,W,h,back=c.body){
 b.box(W,h-.04,.03,0,(h-.04)/2,-.015,{c:[back,mix(back,c.deep,.25)]})
 b.box(W,.16,.36,0,.08,-.18,{c:c.deep});b.box(W,.2,.3,0,.26,-.15,{c:c.body});b.box(W,.045,.33,0,.38,-.165,{c:c.metal})
 cornice(b,c,W,h)
}
// Plain stretch of wall above an opening, when the wall is tall: a clerestory panel with a lamp.
function upper(b,c,W,h,y){
 const room=h-.55-y; if(room<.5)return
 const hw=W/2-.3,{pts}=head(c,hw*.7,y+room-.08,y+.12)
 b.box(W-.24,.08,.16,0,y+.06,-.08,{c:c.frame,bevel:.02})
 trim(b,c,pts,y+.14,-.06,.03,c.bronze);crest(b,c,0,y+room*.42,-.08,Math.min(.24,room*.22))
}
// ------------------------------------------------------------------ the six wall kinds
// The back of a lit case: a warm pool behind the large piece, darker towards the rim. Mean light stays that of a plain ramp.
function glowBack(b,c,hw,sill,s,top,x,y){
 const z=-.042,X=[-hw,(x-hw)*.5,x,(x+hw)*.5,hw],Y=[sill,(sill+y)*.5,y,(y+s)*.5,s,top].sort((a,b)=>a-b)
 for(let i=0;i<4;i++)for(let j=0;j<5;j++){const p=[X[i],Y[j],z],q=[X[i+1],Y[j],z],r=[X[i+1],Y[j+1],z],t=[X[i],Y[j+1],z];b.tri(p,r,t,p,q,r,{c:c.glow,glow:true})}
 const low=new T.Color(mix(c.dark,c.glow,.12)),mid=new T.Color(mix(c.dark,c.glow,.34)),high=new T.Color(mix(c.dark,c.glow,.62)),dark=new T.Color(c.dark),warm=new T.Color(c.glow),o=new T.Color()
 const ramp=v=>v<s?o.copy(low).lerp(mid,(v-sill)/(s-sill)):o.copy(mid).lerp(high,(v-s)/(top-s))
 return g=>{const P=g.glow.attributes.position.array,C=g.glow.attributes.color.array,at=[]
  for(let i=0;i<P.length;i+=3)if(Math.abs(-P[i+2]-z)<1e-4)at.push(i)
  const light=()=>{let n=0,m=0;for(let k=0;k<at.length;k+=3){const [i,j,q]=at.slice(k,k+3),A=Math.abs((P[j]-P[i])*(P[q+1]-P[i+1])-(P[q]-P[i])*(P[j+1]-P[i+1]));n+=A;for(const v of[i,j,q])m+=A*(.2126*C[v]+.7152*C[v+1]+.0722*C[v+2])/3}return m/n}
  for(const i of at){ramp(P[i+1]).toArray(C,i)}const want=light()
  for(const i of at){const d=Math.min(1,Math.hypot((P[i]-x)/(hw*1.15),(P[i+1]-y)/((top-sill)*.72))),k=1-d*d*(3-2*d);ramp(P[i+1]).lerp(dark,.62*(1-k)).lerp(warm,.4*k).toArray(C,i)}
  const f=want/light();for(const i of at)for(let k=0;k<3;k++)C[i+k]*=f}
}
function niche(b,c,W,h,v,_,n=v){
 const R=rng(v*31+seedOf(c)+(W*10|0)), hw=W/2-.27, sill=.52, top=topOf(h), {s,pts}=head(c,hw,top,sill)
 const rows=(s+(top-s)*.35-sill)/3<.42?2:3, gap=(s+(top-s)*.35-sill)/rows, own=goodsFor(c.k,n,rows)
 const tall=i=>own?(i===own.row?1.2:rows<3?.8:.9):1, at=i=>{let y=sill+.03;for(let k=0;k<i;k++)y+=gap*tall(k);return y}   // the large piece has the tallest shelf
 base(b,c,W,h,c.deep)
 const paint=glowBack(b,c,hw,sill,s,top,own?own.x*hw:0,at(own?own.row:1)+gap*.5)
 spandrel(b,pts,W/2-.06,sill,Math.min(h-.3,top+.22),.24,-.17,[c.body,c.frame])
 trim(b,c,pts,sill,-.305,.04,c.metal)
 b.box(2*hw+.14,.09,.34,0,sill-.02,-.17,{c:c.frame,bevel:.02})
 for(let i=0;i<rows;i++){const y=at(i)
   if(i){b.box(2*hw,.045,.22,0,y,-.145,{c:c.frame});b.box(2*hw,.03,.02,0,y,-.258,{c:c.metal})
     b.box(2*hw-.2,.02,.03,0,y-.034,-.22,{c:c.glow,glow:true})}
   if(own)goods(b,c.k,n,i,{hw:hw-.06,y:y+(i?.022:0),rows,room:i===rows-1?Math.min(gap*tall(i),top-.42-y):gap*tall(i)-(i?.07:.05),z:-.15,c})
   else shelfRow(b,R,-hw+.05,hw-.05,y+(i?.022:.03),-.17,i===1?2:3,clamp(gap/.48,.95,1.45))
 }
 const ly=top-.3
 b.box(.014,top-ly,.014,0,(top+ly)/2,-.15,{c:c.bronze});cup(b,c,0,ly,-.15,.1)
 if(v===1)crest(b,c,0,Math.min(h-.5,top+.07),-.32,.13)
 upper(b,c,W,h,top+.26)
 return paint
}
function shop(b,c,W,h,v,story=false){
 const R=rng(v*17+seedOf(c)+(W*10|0)), hw=W/2-.24, sill=.78, top=Math.min(h-1.05,2.85), {s,pts}=head(c,hw,top,sill+.6)
 base(b,c,W,h,c.deep)
 if(!story)b.box(2*hw,top-sill,.012,0,(sill+top)/2,-.036,{c:[mix(c.dark,c.glow,.08),mix(c.dark,c.glow,.5)],glow:true})
 spandrel(b,pts,W/2-.06,sill,top+.14,.26,-.19,[c.body,c.frame])
 trim(b,c,pts,sill,-.335,.045,c.metal)
 // deep sill on two brackets
 b.box(2*hw+.3,.11,.42,0,sill,-.21,{c:c.frame,bevel:.03});b.box(2*hw+.22,.03,.02,0,sill-.075,-.4,{c:c.metal})
 for(const k of [-1,1])b.slab([[0,0],[0,-.26],[-.09,0]],.08,k*(hw-.12),sill-.05,-.27,{c:c.bronze,ry:PI/2})
 b.box(2*hw-.36,.3,.03,0,.57,-.31,{c:c.mid,bevel:.008});crest(b,c,0,.57,-.34,.085)
 // the stage: a story from windows.mjs, or a stepped plinth holding one hero toy between two smaller sets
 if(!story){
 b.cyl(.34,.1,0,sill+.1,-.17,{c:c.seat,n:10,s:[1,1,.55]});b.cyl(.23,.11,0,sill+.2,-.17,{c:c.metal,n:10,s:[1,1,.65]})
 toy(b,[0,5,4][v%3],0,sill+.26,-.17,2.2,TOYS[(v*2)%9],TOYS[(v*2+4)%9])
 for(const k of [-1,1]){b.box(hw*.5,.12+(k>0?.12:0),.2,k*hw*.66,sill+.11+(k>0?.06:0),-.15,{c:c.seatd,bevel:.02});shelfRow(b,R,k*hw*.66-hw*.28,k*hw*.66+hw*.28,sill+.17+(k>0?.12:0),-.15,2,1.35)}
 }
 // glazing: two thin glints, so the stage stays clear
 for(const [x,w] of [[-hw*.72,.11],[-hw*.5,.045]]){const q=[[x,sill+.1,-.29],[x+w,sill+.1,-.29],[x+w+.3,s-.04,-.29],[x+.3,s-.04,-.29]];b.tri(q[0],q[1],q[2],{c:'#e6f6ff',glass:true});b.tri(q[0],q[2],q[3],{c:'#e6f6ff',glass:true})}
 if(!story)b.box(2*hw,.035,.035,0,s,-.29,{c:c.metal});if(!story)for(const k of [-1,1])b.box(.035,s-sill,.035,k*hw*.36,(s+sill)/2,-.29,{c:c.metal})
 // header board, blank for the sign system
 const hy=(top+.2+h-.55)/2, hh=Math.min(.55,h-.6-top-.16)
 if(hh>.2){b.box(W-.5,hh,.1,0,hy,-.09,{c:c.metal,bevel:.02});b.box(W-.62,hh-.1,.04,0,hy,-.165,{c:c.deep});for(const k of [-1,1])b.ball(.055,k*(W/2-.19),hy,-.17,{c:c.pop,gem:true})}
}
function living(b,c,W,h,v){
 const R=rng(v*7+11), top=Math.min(h-.62,3.3), y0=.62, x0=-W/2+.18, x1=-x0
 base(b,c,W,h,c.deep)
 // trough
 b.box(W-.2,.26,.34,0,.5,-.22,{c:c.frame,bevel:.04});b.box(W-.26,.04,.28,0,.645,-.22,{c:'#2a1a22'})
 // felt wall with staggered planting pockets
 b.box(W-.28,top-y0,.06,0,(y0+top)/2,-.06,{c:mix(c.leaf,'#05060a',.55)})
 const cols=W>2.7?4:3,rows=3,dx=(x1-x0)/cols,dy=(top-y0-.1)/rows
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=x0+dx*(i+.5+(j%2?.2:-.2))+(R()-.5)*.14, y=y0+dy*(j+.5)+(R()-.5)*.14, pick=(R()*5|0)
   const col=[c.leaf,c.leaf2,mix(c.leaf,c.leaf2,.5),c.leaf2,mix(c.leaf2,'#ffffff',.18)][R()*5|0]
   b.at(x,y,0,0,()=>plant(b,c,R,0,0,PLANTS[c.k][pick%3],col),1.45)
   if((i*3+j*2+v)%6===0){const fx=x+(R()-.5)*.2,fy=y-.08;for(let k=0;k<5;k++)leaf(b,fx,fy,-.24,.11,k*tau/5+i,c.bloom,.24,.03);b.ball(.035,fx,fy,-.27,{c:c.glow,glow:true,detail:0})}
 }
 for(let i=0;i<5;i++)b.ball(.17+R()*.1,x0+(x1-x0)*R(),y0+.1+(top-y0-.3)*R(),-.085,{c:mix(c.leaf,i%2?c.leaf2:'#05060a',.3),detail:0,s:[1.35,1,.4]})
 // drip rail with droplets
 b.cyl(.04,W-.24,0,top+.1,-.3,{c:c.metal,rz:PI/2,n:6})
 for(const k of [-1,1])b.box(.06,.06,.3,k*(W/2-.22),top+.1,-.16,{c:c.bronze})
 for(let i=0;i<4;i++){const x=x0+(x1-x0)*(i+.5)/4;b.cyl(.018,.05,x,top+.04,-.3,{c:c.bronze,n:5});b.ball(.02,x,top-.08-R()*.18,-.3,{c:'#9fe8ff',glow:true,gem:true,s:[1,1.9,1]})}
 upper(b,c,W,h,top+.22)
}
const UP=new T.Vector3(0,1,0)
// Tilt for a cylinder lying from p to q (local x, y, back).
const along=(p,q)=>{const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP,new T.Vector3(q[0]-p[0],q[1]-p[1],p[2]-q[2]).normalize()),'YXZ');return {rx:e.x,ry:e.y,rz:e.z}}
const pipeRun=(b,pts,r,col,flange)=>{for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],m=p.map((v,k)=>(v+q[k])/2),turn=along(p,q),len=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
   b.cyl(r,len,...m,{c:col,n:8,open:true,...turn});b.cyl(r*1.4,r*.8,...m,{c:flange,n:8,...turn})}
 for(let i=1;i<pts.length-1;i++)b.ball(r*1.18,...pts[i],{c:col,detail:0})}
const lantern=(b,c,x,y,z,r=.1)=>cup(b,c,x,y,z,r*1.5,[c.bronze,c.metal])
function works(b,c,W,h,v){
 const top=Math.min(h-.62,3.3), x=W/2-.3
 base(b,c,W,h,c.body)
 b.box(W-.24,top-.42,.04,0,(top+.42)/2,-.05,{c:[c.deep,mix(c.dark,c.mid,.55)]})
 for(const [px,py] of [[-x+.05,.55],[x-.05,.55],[-x+.05,top-.12],[x-.05,top-.12]])b.cyl(.035,.04,px,py,-.085,{c:c.bronze,rx:PI/2,n:6})
 switch(c.k){
 case 'tide': // a bucket wheel lifting water between two copper risers
   b.ring(.68,.045,0,1.65,-.22,{c:c.metal,n:20,m:4});b.ring(.34,.03,0,1.65,-.22,{c:c.bronze,n:14,m:4})
   for(let i=0;i<10;i++){const a=i*tau/10+v*.2;b.box(.03,.68,.03,.34*cos(a),1.65+.34*sin(a),-.21,{c:c.bronze,rz:a-PI/2});b.lathe([[.0,0],[.08,.04],[.1,.16]],.7*cos(a),1.56+.7*sin(a),-.27,{c:c.seat,n:6})}
   b.cyl(.12,.2,0,1.65,-.22,{c:c.pop,rx:PI/2,n:8})
   b.lathe([[.3,0],[.42,.1],[.46,.3],[.4,.32]],0,.4,-.18,{c:c.frame,n:8,s:[1.9,1,.5]});b.box(1.55,.02,.34,0,.68,-.18,{c:'#39d8e6',glow:true})
   for(const k of [-1,1])pipeRun(b,[[k*x,.45,-.18],[k*x,top-.45,-.18],[k*(x-.45),top-.1,-.2],[k*.15,top-.1,-.2]],.055,c.metal,c.bronze);break
 case 'star': // pneumatic post tubes with capsules
   for(const [y,k] of [[top-.4,1],[1.35,-1]]){b.cyl(.17,W-.3,0,y,-.24,{c:'#bfe8ff',glass:true,rz:PI/2,n:10,open:true})
     for(const u of [-.7,0,.7]){b.cyl(.19,.08,u*x,y,-.24,{c:c.metal,rz:PI/2,n:10});b.box(.08,.1,.14,u*x,y-.2,-.1,{c:c.bronze})}
     b.cyl(.11,.34,k*x*.34,y,-.24,{c:c.pop,rz:PI/2,n:8});for(const s of [-1,1])b.cyl(.125,.06,k*x*.34+s*.17,y,-.24,{c:c.seatd,rz:PI/2,n:8})}
   pipeRun(b,[[x,top-.4,-.22],[x,1.35,-.22]],.11,c.metal,c.bronze)
   b.box(.7,.56,.2,-.2,2.05,-.17,{c:c.seat,bevel:.05});for(let i=0;i<3;i++){b.cyl(.07,.04,-.42+i*.22,2.15,-.29,{c:'#fff1c4',rx:PI/2,n:8});b.box(.015,.07,.01,-.42+i*.22,2.17,-.316,{c:c.deep,rz:i-1})}
   b.box(.5,.05,.06,-.2,1.92,-.29,{c:c.metal});b.box(.6,.45,.3,-.2,.65,-.2,{c:c.metal,bevel:.06});b.box(.4,.06,.02,-.2,.74,-.36,{c:c.deep});break
 case 'pipe': {
   pipeRun(b,[[-x,.4,-.26],[-x,2.35,-.26],[-.15,2.35,-.26],[-.15,top-.14,-.26],[x+.2,top-.14,-.26]],.13,c.metal,c.bronze)
   pipeRun(b,[[x,.4,-.18],[x,1.15,-.18],[.05,1.15,-.18],[.05,1.75,-.18],[x+.2,1.75,-.18]],.085,c.bronze,c.metal)
   b.ring(.27,.035,-x+.0,1.35,-.43,{c:c.pop,n:14,m:4});for(let i=0;i<3;i++)b.box(.035,.52,.03,-x,1.35,-.43,{c:c.pop,rz:i*PI/3+v});b.cyl(.06,.2,-x,1.35,-.36,{c:c.deep,rx:PI/2,n:6})
   b.cyl(.2,.09,.42,2.3,-.12,{c:c.metal,rx:PI/2,n:10});b.cyl(.16,.11,.42,2.3,-.12,{c:'#fff1c4',rx:PI/2,n:10});b.box(.02,.14,.01,.45,2.34,-.19,{c:'#c0392b',rz:-.7})
   lantern(b,c,.5,1.42,-.2,.09);for(let i=0;i<3;i++)b.ball(.03+i*.008,-.15,1.98-i*.22,-.3,{c:c.pop,glow:true,gem:true,s:[1,1.7,1]})
   break}
 case 'dig': {
   for(const k of [-1,1])b.box(.16,top-.4,.18,k*x,(top+.4)/2,-.17,{c:'#a3653a',bevel:.03})
   b.box(2*x+.3,.2,.24,0,top-.16,-.19,{c:'#a3653a',bevel:.04});for(const k of [-1,1])b.box(.13,.9,.14,k*(x-.3),top-.52,-.17,{c:'#6d4226',rz:k*.75})
   // ore tub on rails, heaped with crystal
   b.box(2*x,.05,.07,0,.44,-.3,{c:c.metal})
   b.slab([[-.55,.5],[.55,.5],[.44,0],[-.44,0]],.3,.1,.62,-.22,{c:'#6d4226',bevel:.02});for(const u of [-.4,.4]){b.box(.06,.52,.34,.1+u,.86,-.22,{c:c.bronze,rz:-u*.22});b.cyl(.13,.34,.1+u*.82,.55,-.22,{c:c.deep,rx:PI/2,n:8})}
   const R=rng(v+2);for(let i=0;i<9;i++)crystal(b,-.3+i*.1,1.08,-.22+(i%2)*.06,.06+R()*.035,.2+R()*.26,[c.light,c.pop,c.mid][i%3],(R()-.5)*1.1)
   lantern(b,c,-.55,2.25,-.22,.11);b.box(.015,top-2.5,.015,-.55,(top+2.35)/2,-.22,{c:c.deep})
   for(const [u,y,k] of [[.45,1.9,1],[.6,2.3,.7],[-.1,2.0,.55]])for(const a of [-.7,0,.65])crystal(b,u,y,-.11,.07*k,.34*k,a?c.mid:c.light,a)
   break}
 case 'yard': {
   for(const y of [1.0,2.0]){b.box(W-.3,.06,.12,0,y,-.2,{c:c.metal});for(let i=0;i<5;i++)b.box(.1,.22,.06,-x+i*x/2,y-.04,-.1,{c:'#6d4226'})}
   for(const [u,y,r] of [[-x*.5,1.35,.3],[x*.35,2.33,.28]]){b.ring(r,.06,u,y,-.24,{c:c.frame,n:14,m:5});b.ring(r*.8,.025,u,y,-.24,{c:c.metal,n:14,m:4});for(let i=0;i<4;i++)b.box(.05,r*1.7,.05,u,y,-.24,{c:c.metal,rz:i*PI/4});b.cyl(.08,.14,u,y,-.27,{c:c.seat,rx:PI/2,n:8})}
   b.box(.66,.08,.05,0,1.72,-.3,{c:c.bronze,rz:.82})
   for(const k of [-1,1]){b.cyl(.085,.24,x*.62+k*.18,.62,-.24,{c:c.metal,rx:PI/2,n:8});b.cyl(.14,.07,x*.62+k*.18,.62,-.38,{c:c.seat,rx:PI/2,n:10})}
   b.box(.62,.24,.2,x*.62,.62,-.14,{c:c.seatd,bevel:.03})
   for(let i=0;i<7;i++){const u=-x+i*x/3;b.tri([u-.13,top-.14,-.11],[u,top-.46,-.11],[u+.13,top-.14,-.11],{c:i%2?'#e9d3a6':c.pop})}b.box(W-.3,.02,.02,0,top-.13,-.11,{c:c.deep});break}
 case 'market': { // rope hoist with baskets of fruit
   b.cyl(.04,W-.3,0,top-.14,-.22,{c:c.bronze,rz:PI/2,n:6})
   for(const [u,y] of [[-x*.55,1.85],[x*.05,1.05],[x*.65,1.5]]){b.ring(.13,.03,u,top-.14,-.22,{c:c.metal,n:10,m:4});b.box(.018,top-.14-y-.34,.018,u,(top-.14+y+.34)/2,-.22,{c:'#e9d3a6'})
     for(const k of [-1,1])b.box(.014,.46,.014,u+k*.13,y+.14,-.22,{c:'#e9d3a6',rz:k*.55})
     b.lathe([[.1,0],[.22,.05],[.29,.2],[.3,.24],[.25,.24]],u,y-.3,-.22,{c:c.metal,n:8,s:[1,1,.75]})
     for(let i=0;i<5;i++)b.ball(.09,u-.16+i*.08,y-.02+(i%2)*.07,-.24+(i%3)*.03,{c:[c.pop,'#ffb845','#ff7583','#86c95d'][i%4],detail:0})}
   break}
 case 'clock': {
   gear(b,-x*.38,1.3,-.2,.6,12,.08,c.metal,c.deep,.09);gear(b,x*.45,2.02,-.15,.42,10,.07,c.bronze,c.deep,.08);gear(b,x*.6,1.0,-.24,.26,8,.05,c.metal,c.bronze,.07)
   b.box(.04,1.0,.02,.0,top-.62,-.3,{c:c.metal,rz:.25});b.cyl(.14,.05,-.13,top-1.12,-.3,{c:c.glow,glow:true,rx:PI/2,n:10});break}
 case 'collect': { // the archive's drawers and a turned winding wheel
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){const u=-x+.22+i*.38,y=.68+j*.4;b.box(.34,.35,.16,u,y,-.12,{c:(i+j+v)%4?'#62412f':'#7a4f34',bevel:.02});b.ball(.028,u,y-.04,-.23,{c:c.metal,detail:0});b.box(.12,.05,.01,u,y+.08,-.21,{c:'#e9d3a6'})}
   b.ring(.42,.045,x*.5,1.8,-.24,{c:c.metal,n:16,m:5});for(let i=0;i<6;i++){const a=i*PI/3;b.cyl(.022,.42,x*.5+.21*cos(a),1.8+.21*sin(a),-.22,{c:c.bronze,rz:a-PI/2,n:5});b.ball(.055,x*.5+.47*cos(a),1.8+.47*sin(a),-.24,{c:c.metal,detail:0})}
   pipeRun(b,[[x*.5,2.3,-.14],[x*.5,top-.2,-.14],[-x,top-.2,-.14]],.03,c.metal,c.bronze);for(const u of [-.6,-.1])toy(b,(v+u*10|0)%2?3:5,u,2.2,-.16,1.1,TOYS[(v+3)%9],c.seat);b.box(1.2,.05,.24,-.4,2.18,-.14,{c:'#62412f'});break}
 case 'midway': {
   b.cyl(.55,.3,-x*.35,1.3,-.2,{c:c.seat,rx:PI/2,n:12});for(const r of [.55,.4])b.ring(r,.04,-x*.35,1.3,-.36,{c:c.metal,n:16,m:4});for(let i=0;i<8;i++){const a=i*PI/4;b.ball(.045,-x*.35+.47*cos(a),1.3+.47*sin(a),-.38,{c:i%2?c.glow:c.pop,glow:true,detail:0})}
   b.slab(star8(.24,.09),.05,-x*.35,1.3,-.38,{c:'#e9d3a6'})
   for(let i=0;i<4;i++){const u=.2+i*.2;b.cyl(.07,top-1.1-i*.22,u,(top+.5-i*.22)/2,-.16,{c:i%2?c.metal:c.seatd,n:8});b.ball(.095,u,top-.54-i*.22,-.16,{c:i%2?c.pop:c.glow,glow:true,detail:0})}
   b.box(.9,.34,.22,.5,.68,-.18,{c:c.bronze,bevel:.04})
   b.bar([[-x,2.45,-.2],[-.4,2.0,-.3],[.1,2.3,-.3],[.5,.85,-.3]],.03,{c:c.deep,n:5,seg:14});break}
 case 'paper': { // print rollers feeding a long sheet
   for(const [y,col] of [[top-.3,'#f3e2bd'],[1.05,'#e8482f']]){b.cyl(.22,2*x-.2,0,y,-.23,{c:col,rz:PI/2,n:10});for(const k of [-1,1]){b.cyl(.27,.07,k*(x-.08),y,-.23,{c:c.bronze,rz:PI/2,n:10});b.cyl(.07,.1,k*(x+.02),y,-.23,{c:c.metal,rz:PI/2,n:6});b.box(.09,.3,.3,k*x,y-.2,-.15,{c:c.deep})}}
   b.box(W-1,top-1.6,.02,0,(top+.6)/2,-.3,{c:'#f3e2bd'});for(const [u,y,r] of [[-.45,1.85,.2],[.2,1.6,.15],[.45,2.2,.13]])b.slab(star5(r,r*.45),.02,u,y,-.325,{c:'#e8482f'})
   for(const y of [1.45,2.45])b.bar([[-.6,y,-.32],[-.2,y+.14,-.32],[.2,y-.06,-.32],[.62,y+.1,-.32]],.025,{c:'#2f8a8a',n:4,seg:10});break}
 case 'cloud': { // puff bellows and soft ducts
   for(let i=0;i<5;i++)b.box(1.0-i%2*.22,.13,.3,-x*.3,.62+i*.13,-.2,{c:i%2?c.bronze:'#c9808f',bevel:.04})
   b.box(1.06,.09,.34,-x*.3,1.3,-.21,{c:c.metal,bevel:.02});b.box(.07,.5,.07,-x*.3,1.55,-.21,{c:c.metal});b.ring(.16,.035,-x*.3,1.9,-.21,{c:c.metal,n:12,m:4})
   pipeRun(b,[[x*.2,.75,-.2],[x*.75,.75,-.2],[x*.75,2.1,-.2],[x*.1,2.1,-.2]],.11,c.frame,c.metal)
   for(const [u,y,r] of [[-.1,2.18,.24],[-.34,2.28,.3],[-.62,2.18,.22],[-.4,2.5,.2]])b.ball(r,u,y,-.2,{c:'#f2dfd0',detail:1,s:[1,.8,.55]})
   b.slab(moon(.2),.07,.55,2.55,-.14,{c:c.glow,glow:true,rz:-.3});break}
 case 'orchard': { // seed drying: trellis, pods, watering copper
   for(let i=0;i<4;i++)b.box(.04,top-.5,.04,-x+.1+i*(2*x-.2)/3,(top+.5)/2,-.1,{c:'#9a6a48'});for(const y of [1.2,1.9,2.6])if(y<top)b.box(2*x,.05,.06,0,y,-.13,{c:'#9a6a48'})
   const R=rng(v+4);for(const [u,y] of [[-.7,2.55],[-.25,1.85],[.3,2.55],[.72,1.85],[.05,1.2]]){const yy=Math.min(y,top-.2);b.box(.012,.2,.012,u,yy-.1,-.2,{c:'#e9d3a6'});b.lathe([[0,0],[.1,.09],[.13,.2],[.07,.34],[0,.4]],u,yy-.58,-.2,{c:[c.bloom,'#ffcf7a'],n:6});for(const k of [-1,1])leaf(b,u,yy-.19,-.23,.18,k*1.7,c.leaf2,.2)}
   for(const u of [-.5,.45]){b.lathe([[.12,0],[.2,.06],[.24,.3],[.2,.38],[.23,.42]],u,.42,-.2,{c:c.bronze,n:8});for(let k=0;k<5;k++)leaf(b,u,.82,-.2-(k%2)*.04,.3+R()*.15,(k-2)*.5,k%2?c.leaf:c.leaf2,.15)}break}
 case 'crew': { // pegboard of bright tools
   b.box(2*x,top-.9,.05,0,(top+.5)/2,-.09,{c:c.light,bevel:.01})
   b.box(.09,.7,.06,-.7,1.9,-.15,{c:c.metal,bevel:.015});b.ring(.13,.05,-.7,2.34,-.15,{c:c.metal,arc:tau*.75,rz:-PI/4,n:10,m:5})
   b.box(.07,.6,.06,-.3,1.82,-.15,{c:'#62412f'});b.box(.36,.17,.11,-.3,2.17,-.17,{c:c.body,bevel:.03})
   b.ring(.24,.055,.25,2.0,-.17,{c:'#ffd54a',n:14,m:5});b.ring(.17,.04,.25,1.98,-.2,{c:'#ffd54a',n:12,m:4})
   b.box(.22,.34,.2,.72,2.1,-.19,{c:'#4cb6b0',bevel:.06});b.cyl(.05,.3,.72,1.78,-.19,{c:c.body,n:6})
   for(let i=0;i<3;i++){const u=-.6+i*.6;b.box(.5,.34,.3,u,.62,-.2,{c:[c.metal,'#4cb6b0','#ffd54a'][i],bevel:.07});b.box(.2,.05,.03,u,.68,-.36,{c:c.deep})}
   b.box(2*x,.06,.28,0,1.15,-.18,{c:c.body,bevel:.02});break}
 default: { // bracketed services with coloured bands
   for(const [y,r,col] of [[top-.25,.14,c.light],[1.75,.09,'#ffb845'],[1.4,.06,'#4cb6b0']]){b.cyl(r,W-.24,0,y,-.24,{c:col,rz:PI/2,n:8});for(const k of [-1,1]){b.cyl(r*1.2,.1,k*.5,y,-.24,{c:c.deep,rz:PI/2,n:8});b.box(.07,.07,.2,k*x,y-r-.02,-.15,{c:c.bronze})}}
   b.box(.8,.75,.24,-x*.35,.85,-.17,{c:c.frame,bevel:.05});for(let i=0;i<4;i++)b.box(.56,.045,.02,-x*.35,.65+i*.11,-.3,{c:c.deep});b.ball(.05,-x*.35+.26,1.14,-.3,{c:'#ff7583',glow:true,detail:0})
   pipeRun(b,[[x*.55,.42,-.18],[x*.55,top-.5,-.18],[x*.1,top-.5,-.18]],.08,c.frame,c.deep)}
 }
 upper(b,c,W,h,top+.14)
}
function relief(b,c,W,h,v){
 const top=Math.min(h-.62,3.4), hw=W/2-.25, y0=.72, {s,pts}=head(c,hw,top,y0)
 base(b,c,W,h,c.body)
 b.box(2*hw,top-y0,.02,0,(y0+top)/2,-.045,{c:[mix(c.deep,c.mid,.2),mix(c.deep,c.mid,.55)]})
 picture(b,c,2*hw-.14,y0+.08,s+(top-s)*.45)
 spandrel(b,pts,W/2-.06,y0,Math.min(h-.3,top+.18),.2,-.15,[c.body,c.frame])
 trim(b,c,pts,y0,-.265,.048,c.metal)
 b.box(2*hw+.18,.13,.36,0,y0-.04,-.18,{c:c.frame,bevel:.035});b.box(hw*1.2,.14,.03,0,y0-.22,-.305,{c:c.metal,bevel:.01})
 // two picture lights on stalks
 for(const k of [-1,1]){const x=k*hw*.55;b.bar([[x,y0,-.3],[x,y0+.02,-.42],[x,y0+.1,-.42]],.014,{c:c.bronze,n:4,smooth:false});b.cyl(.05,.07,x,y0+.12,-.4,{c:c.bronze,r2:.03,n:6,rx:.6});b.ball(.03,x,y0+.16,-.385,{c:c.glow,glow:true,detail:0})}
 upper(b,c,W,h,top+.22)
}
// The lamp stands behind its shield and washes the wall: a warm round of paint light, never the bulb.
function sconce(b,c,y){
 const z=-.25,Y=y+.2,on=PI/2,lamp=(r0,r,k)=>b.lathe([[r0,0],[r,0]],0,Y,-.144,{c:mix(c.mid,c.glow,k),glow:true,rx:-on,n:8})
 lamp(.2,.32,.1);lamp(0,.2,.3)
 b.bar([[0,y-.02,-.12],[0,y-.05,-.2],[0,y+.06,z]],.022,{c:c.bronze,n:5})
 switch(c.k){
 case 'tide': case 'orchard': for(let k=-2;k<=2;k++)leaf(b,0,y+.02,z-.04+Math.abs(k)*.025,.34,k*.42,c.k==='tide'?c.metal:c.leaf2,.2);b.ball(.05,0,y+.02,z-.05,{c:c.k==='tide'?c.pop:c.bloom,gem:true});break
 case 'star': b.slab(star8(.26,.15),.03,0,Y,z,{c:c.metal});b.slab(star8(.14,.07),.03,0,Y,z-.03,{c:c.seat});break
 case 'paper': b.slab([[0,-.16],[.24,.06],[.2,.15],[.1,.11],[0,.2],[-.1,.11],[-.2,.15],[-.24,.06]],.02,0,Y,z,{c:c.light});for(const k of [-.6,0,.6])b.box(.012,.3,.02,.11*k,Y,z-.02,{c:'#e8482f',rz:-k*.6});break
 case 'clock': gear(b,0,Y,z,.21,9,.05,c.metal,c.deep,.04);break
 case 'cloud': b.ball(.17,0,Y,z,{c:[c.frame,c.light],s:[1,.85,.4]});for(const k of [-1,1])b.ball(.11,k*.16,Y-.06,z,{c:[c.frame,c.light],s:[1,.85,.5]});break
 case 'dig': case 'pipe': case 'yard': b.lathe([[.15,-.13],[.1,.12],[.06,.15]],0,Y,z+.02,{c:[c.bronze,c.metal],n:6});b.box(.26,.03,.05,0,Y+.02,z-.1,{c:c.k==='dig'?'#6d4226':c.seat});break // an upturned bucket
 default: b.lathe([[.03,-.17],[.13,-.08],[.16,.05],[.13,.14]],0,Y,z+.02,{c:[c.seatd,c.seat],n:8});b.lathe([[.17,.03],[.17,.07]],0,Y,z+.02,{c:c.metal,n:8});b.ball(.04,0,Y-.19,z+.02,{c:c.metal,gem:true})
 }
}
function plain(b,c,W,h,v){
 base(b,c,W,h,c.body)
 const pw=W-.56, y0=.6, y1=Math.min(h-.72,2.9)
 // kick plate
 b.box(pw,.09,.04,0,.27,-.315,{c:c.bronze});for(const k of [-1,1])b.ball(.025,k*(pw/2-.08),.27,-.34,{c:c.metal,detail:0})
 // framed panel with chamfered corners, inner field, dado rail
 const oct=(w,y,yy,k)=>[[-w/2+k,y],[w/2-k,y],[w/2,y+k],[w/2,yy-k],[w/2-k,yy],[-w/2+k,yy],[-w/2,yy-k],[-w/2,y+k]]
 b.slab(oct(pw,y0,y1,.16),.07,0,0,-.065,{c:c.frame,bevel:.014})
 b.slab(oct(pw-.24,y0+.12,y1-.12,.14),.03,0,0,-.12,{c:c.mid})
 b.box(W,.09,.14,0,1.05,-.07,{c:c.metal,bevel:.022})
 if(v%2===0)sconce(b,c,Math.min(1.85,y1-.6))
 else crest(b,c,0,(1.1+y1)/2,-.16,.17)
 upper(b,c,W,h,y1+.06)
}
// Only the plinth, the wall and the cornice: gallery.mjs hangs the rest.
const gallery=(b,c,W,h)=>base(b,c,W,h,c.deep)
const KINDS={niche,shop,works,living,relief,plain,gallery}
// No story here: the hall between Sky Gate and the Spring gets the portrait gallery, and a kitchen wall hides the wall of the freight cabin on the Loop.
const BARE=(land,a,b)=>a[1]===72.6&&b[1]===80||a[1]===76.1&&b[1]===71.5||land==='market'&&a[0]===-31.8&&a[1]===13
const seen={}
// One window of the shops: its story is built to the real width, so nothing in it is stretched. One story of a land has a moving piece, the first time it is told.
const windows={tris:0,most:0,list:[]}
function story(c,pile,level,F,u,bw,nom,y,H){
 const n=seen[c.k]=(seen[c.k]??-1)+1,hw=(nom/2-.24)*bw/nom,top=Math.min(H-1.05,2.85),[x,z]=F.at(u),b=builder()
 const move=(X,Y,Z,build,step)=>{const [px,pz]=F.at(u+X,-Z);windows.tris+=addMovingModel('window of '+c.k,'walls'+level,[px,y+Y,pz],build,(o,t)=>{o.rotation.set(0,F.ang,0,'YXZ');o.position.y=y+Y;step(o,t)}).children.reduce((s,q)=>s+q.geometry.attributes.position.count/3,0)}
 scene(b,c.k,n,{hw,y0:.835,top,move});const g=trimHidden(b.done(false)),k=stamp(g,pile,x,y,z,F.ang)
 windows.tris+=k;windows.most=Math.max(windows.most,k);windows.list.push([c.k,n,k]);return k
}
const cases={}
export function wall({land,level='0',y=0,h=4.2,a,b,kind='plain'}){
 const c=pal(land),F=frame(a,b),pile=c.k+'|'+level,H=Math.round(h*10)/10,fn=KINDS[kind]||plain
 if(F.L<.4)return 0
 const n=Math.max(1,clamp(Math.round(F.L/2.7),Math.ceil(F.L/3.2-1e-6),Math.max(1,Math.floor(F.L/2.2+1e-6))))
 const bw=F.L/n, nom=bw<2.7?2.45:2.95; let tris=0
 for(let i=0;i<n;i++){
   const v=kind==='plain'?i%2:i%3,[x,z]=F.at(bw*(i+.5)),told=kind==='shop'&&STORIES[c.k]&&!BARE(land,a,b)
   if(told)tris+=story(c,pile,level,F,bw*(i+.5),bw,nom,y,H)
   const k=kind==='niche'?(cases[c.k]=(cases[c.k]??-1)+1)%12:v
   tris+=stamp(part(`w|${c.k}|${kind}|${H}|${nom}|${told?'story':v+'.'+k}`,g=>fn(g,c,nom,H,v,told,k)),pile,x,y,z,F.ang,bw/nom)
 }
 const P=part(`p|${c.k}|${H}`,g=>post(g,c,H))
 for(let i=0;i<=n;i++){const u=i===0?.17:i===n?F.L-.17:bw*i,[x,z]=F.at(u);tris+=stamp(P,pile,x,y,z,F.ang)}
 return tris
}
