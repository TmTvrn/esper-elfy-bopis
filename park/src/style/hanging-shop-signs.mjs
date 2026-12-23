// Second signs: where a shop's own sign is hidden from the street by a stall, a figure or a track, what the place is hangs over the
// street: a skiff, a cup of cloud, a fruit, an oven, a moon with its hoop. Each carries the name on both sides, 2.4 m clear below.
// Also three plain backs that guests walk past: the fly of the Ravine Club tent, the end of the Paper Lane gate and the back of
// Pantry Row. Local frame as for every sign: x along the board, front towards -z.
import {ctx} from '../core/scene-context.mjs'
import {mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {fit} from './walls.mjs'
import {board} from './signage.mjs'
import {voice} from './land-letters.mjs'
import {LANDS} from '../core/lands.mjs'

const arc=(cx,cy,rx,ry,a,b,n)=>Array.from({length:Math.abs(b-a)>tau-.01?n:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [cx+rx*cos(t),cy+ry*sin(t)]})
const star=(R,r,n=5)=>Array.from({length:n*2},(_,i)=>{const a=PI/2+i*PI/n,q=i&1?r:R;return [q*cos(a),q*sin(a)]})
const rods=(b,xs,y,up,c)=>{for(const x of xs){b.bar([[x,y,0],[x,up,0]],.016,{c,n:5,smooth:false});b.cyl(.06,.04,x,up-.02,0,{c,n:8})}}
// wall parts leave out the side nobody sees; these hang in the open, so every outline gets its back as well
const both=b=>({...b,slab:(p,d,x,y,z,o={})=>{b.slab(p,d,x,y,z,o);return b.slab(p.map(([u,v])=>[-u,v]),d,x,y,z,{...o,ry:PI+(o.ry||0),rz:-(o.rz||0)})}})
const YARD=LANDS.yard,MARKET=LANDS.market,WOOD=LANDS.orchard,NIGHT=LANDS.midway,PAPER=LANDS.paper

const HULL='#1f3140',CUP='#14605e',PEEL='#5c1f46',HEARTH='#4d1c2b',DUSK='#2a0f3d'
const DRAW={
 // a racing skiff: hull, fin, two glowing pods, a short sail
 skiff(b,up){
  b.slab([[-.98,.34],[-.9,-.16],[-.66,-.34],[.7,-.34],[1.02,-.08],[1.36,.4],[.86,.27]],.24,0,0,0,{c:[mix(HULL,'#000000',.25),HULL]})
  for(const s of [-1,1])b.bar([[-1.0,.36,s*.13],[.86,.29,s*.13],[1.38,.43,s*.05]],.035,{c:YARD.seat[0],n:5,seg:6})
  b.slab([[-1.0,.3],[-.5,.3],[-.92,.98],[-1.2,1.02]],.07,0,0,0,{c:[YARD.seat[1],YARD.seat[0]]})
  b.bar([[-.1,.3,0],[-.02,1.12,0]],.03,{c:YARD.metal[0],n:5,smooth:false})
  b.slab([[.03,.42],[.92,.5],[.42,.78],[.05,1.1]],.035,0,0,0,{c:['#fff1d0',YARD.wall[2]]});b.slab([[.04,.56],[.8,.6],[.6,.68],[.04,.7]],.045,0,0,0,{c:YARD.pop})
  for(const s of [-1,1]){b.cyl(.13,.3,-1.06,-.0,s*.2,{c:YARD.metal,rz:PI/2,n:8});b.cyl(.1,.05,-1.23,0,s*.2,{c:YARD.glow,rz:PI/2,n:8,glow:true})}
  b.ball(.07,1.36,.42,0,{c:YARD.glow,gem:true,glow:true});rods(b,[-.6,.62],.32,up,YARD.metal[1])},
 // a wide cup of cloud, with somebody looking over the rim
 cup(b,up){
  b.slab([[-.92,.32],[-.82,-.1],[-.56,-.36],[.56,-.36],[.82,-.1],[.92,.32]],.3,0,0,0,{c:[mix(CUP,'#000000',.2),CUP]})
  b.box(1.94,.07,.4,0,.35,0,{c:MARKET.metal[0]});b.box(1.0,.06,.34,0,-.43,0,{c:MARKET.metal[1]});b.slab(arc(0,0,.86,.09,0,tau,12),.5,0,-.52,0,{c:MARKET.metal})
  b.ring(.24,.05,1.02,.04,0,{c:MARKET.seat[0],n:12,m:5,s:[.8,1,1]})
  for(const [x,y,r] of [[-.66,.46,.2],[-.36,.6,.26],[0,.52,.24],[.34,.66,.28],[.68,.47,.2],[-.04,.8,.2]])b.ball(r,x,y,0,{c:['#cfe6f2','#ffffff'],s:[1.15,.85,.8],detail:1})
  for(const s of [-1,1])for(const x of [-.2,.1]){b.ball(.085,x,.62,s*.2,{c:'#fff6e2',detail:1,s:[1,1.1,.6]});b.ball(.045,x+.01,.62,s*.25,{c:'#2a1230',detail:0,s:[1,1.2,.5]})}
  b.bar([[.58,.4,0],[.74,.98,0],[.94,1.04,0]],.032,{c:MARKET.leaf[2],n:5,smooth:false});rods(b,[-.74,.7],.38,up,MARKET.metal[1])},
 // a ripe fruit on the hook of a bent sapling that grows beside the walk
 fruit(b,up,low){
  b.ball(.6,0,-.02,0,{c:[mix(WOOD.pop,PEEL,.55),WOOD.pop],n:14,s:[1.45,.95,.5]})
  b.box(1.5,.44,.62,0,0,0,{c:PEEL});for(const y of [-.24,.24])b.box(1.54,.04,.66,0,y,0,{c:WOOD.metal[0]})
  for(let i=0;i<5;i++)for(const s of [-1,1])b.ball(.045,(i-2)*.2,-.38-.03*cos((i-2)*.8),s*.2,{c:WOOD.glow,gem:true,glow:true,s:[1,1.4,.6]})
  b.lathe([[.001,-.7],[.06,-.62],[.12,-.52]],0,0,0,{c:WOOD.leaf[1],n:6})
  const leaf=(x,y,z,a,l,c,t=0)=>b.slab([[0,0],[l*.4,l*.2],[l,0],[l*.4,-l*.2]],.03,x,y,z,{c,rz:a,ry:t})
  for(const [a,l,c] of [[.35,.62,1],[2.8,.62,1],[1.0,.46,0],[2.15,.46,0],[-.1,.5,0],[3.25,.5,0]])leaf(0,.52,0,a,l,WOOD.leaf[c])
  b.bar([[1.05,low,0],[1.13,low+1.4,.03],[1.02,low+2.8,-.03],[.96,.55,0],[.62,1.02,0],[.16,1.0,0],[0,.5,0]],t=>.085-.05*t,{c:[WOOD.seat[1],WOOD.seat[0]],n:6,seg:22})
  for(const [x,y,z] of [[-.09,0,.05],[.1,0,.02],[0,0,-.12]])b.bar([[1.05,low+.3,0],[1.05+x*1.4,low+.02,z*1.4]],.045,{c:WOOD.seat[1],n:5,smooth:false})
  for(const [x,y,a,c,t] of [[1.1,-1.3,.5,1,.4],[1.06,-.7,2.6,0,-.5],[1.0,-.1,.3,1,.9],[.95,.6,.6,0,0],[.6,1.03,1.4,1,.3],[.3,1.06,2.2,0,-.3]])leaf(x,y,0,a,.34,WOOD.leaf[c],t)},
 // an oven with its door open: embers, a loaf, a hot arch; it hangs by its own chimney
 oven(b,up){
  const out=[...arc(0,.22,.84,.86,0,PI,12)],inn=arc(0,.22,.56,.56,PI,0,10)
  b.box(1.72,.46,.44,0,0,0,{c:[mix(HEARTH,'#000000',.2),HEARTH]});for(const y of [-.24,.24])b.box(1.78,.05,.5,0,y,0,{c:MARKET.metal[1]})
  b.slab([...out,...inn],.36,0,0,0,{c:[MARKET.wall[1],MARKET.wall[2]]})
  for(let i=1;i<8;i++){const a=i*PI/8;for(const s of [-1,1])b.box(.03,.24,.02,.7*cos(a),.22+.71*sin(a),s*.19,{c:MARKET.wall[0],rz:a-PI/2})}
  b.slab(arc(0,.24,.57,.55,0,PI,10),.06,0,0,0,{c:['#ff9a3a','#5b1430']})
  for(const s of [-1,1]){for(const [x,h,c] of [[-.34,.3,'#ffb347'],[-.12,.4,'#ffd98a'],[.12,.32,'#ffb347'],[.33,.36,'#ffd98a']])b.slab([[-.11,0],[.11,0],[.03,h]],.02,x,.25,s*.045,{c,glow:true})
   b.ball(.21,.02,.36,s*.11,{c:['#a4552a','#e9a85a'],n:10,s:[1.5,.75,.45]});for(const x of [-.12,.02,.16])b.box(.025,.12,.02,x,.43,s*.2,{c:'#ffe7b8',rz:-.5})}
  b.cyl(.13,.24,0,1.14,0,{c:MARKET.metal,n:8,r2:.1});b.cyl(.07,up-1.2,0,(up+1.2)/2,0,{c:MARKET.metal[1],n:8});b.cyl(.14,.05,0,up-.03,0,{c:MARKET.metal[1],n:8})
  rods(b,[-.8,.8],.22,up,MARKET.metal[1])},
 // a crescent holding a hoop, and the ball on its way in
 moon(b,up){
  b.box(1.6,.44,.12,0,0,0,{c:[mix(DUSK,'#000000',.2),DUSK]});for(const y of [-.23,.23])b.box(1.66,.04,.16,0,y,0,{c:NIGHT.pop,glow:true})
  const a0=.75,P=arc(-.18,.82,.58,.58,a0,tau-a0,18),Q=arc(-.18+.24,.82,.44,.44,tau-a0-.1,a0+.1,16)
  b.slab([...P,...Q],.16,0,0,0,{c:['#e9a93e','#ffe39a']});for(const s of [-1,1]){b.ball(.05,-.5,.92,s*.11,{c:'#2a1230',detail:0,s:[1,1.3,.5]});b.ring(.1,.018,-.42,.7,s*.11,{c:'#8a4a2c',n:8,m:3,arc:PI*.8,rz:PI*1.1})}
  b.ring(.25,.03,.42,.72,0,{c:NIGHT.wall[2],n:14,m:5,rx:PI/2});for(let i=0;i<8;i++){const a=i*tau/8,c=(i+.5)*tau/8;b.bar([[.42+.25*cos(a),.72,.25*sin(a)],[.42+.15*cos(c),.4,.15*sin(c)]],.009,{c:'#fff0cf',n:3,smooth:false})}
  b.ball(.17,.46,1.1,0,{c:[NIGHT.seat[0],'#ff9ad0'],detail:1});b.ring(.171,.014,.46,1.1,0,{c:'#fff0cf',n:12,m:3,ry:.5})
  for(const [x,y] of [[.72,1.36],[.78,.9]])b.slab(star(.08,.035),.03,x,y,0,{c:NIGHT.glow,glow:true})
  rods(b,[-.7,.7],.22,up,NIGHT.metal[1])}
}
// kind, land, level, x, height, z, angle, name, color, name board w x h and its distance from the middle, ceiling above the floor
export const FIGURE_SIGNS=[
 ['skiff','yard','0',31.75,3.1,46.5,-PI/4,'Skiff Works',HULL,1.42,.36,-.155,5.6],
 ['cup','market','1',-26.7,3.1,20.2,-PI/4,'Sky Canteen',CUP,1.36,.4,-.19,5.3],
 ['oven','market','1',-15.4,3.1,18.8,PI/4,'Open Oven',HEARTH,1.56,.36,-.26,5.3],
 ['moon','midway','1',35.6,3.1,29.3,PI/2,'Moon Hoops',DUSK,1.5,.36,-.1,5.3],
 ['fruit','orchard','2',33.1,3.6,28.9,-PI/4,'High Orchard',PEEL,1.42,.38,-.35,0]]

// the west side of the tent: evening over the ravine, sewn on in cloth
function fly(b){
 const T=.517,at=(pts,n,c,o={})=>b.slab(pts,.012,0,n*sin(T),-n*cos(T),{c,rx:-T,...o}),W=.74
 at([[-W,.12],[W,.12],[W,1.72],[-W,1.72]],.05,['#ffcf86','#e2683c']);at(arc(.3,1.18,.2,.2,0,tau,14),.06,'#fff0c0')
 const ridge=(ys,n,c)=>at([[-W,.12],...ys.map((y,i)=>[-W+2*W*i/(ys.length-1),y]),[W,.12]],n,c)
 ridge([1.02,1.02,1.3,1.3,1.08,.96,1.12,1.12,.9],.066,'#a8456a');ridge([.8,.98,.98,.74,.7,.86,1.0,1.0,.8],.074,'#7a2f5c');ridge([.62,.6,.44,.4,.5,.66,.72,.7,.62],.082,'#4a2350')
 at([[-.05,.12],[.3,.12],[.16,.26],[.2,.38],[.02,.5],[-.03,.5],[.08,.37],[0,.26]],.09,'#3f9bff')
 for(const x of [-W,W])at([[x-.02,.1],[x+.02,.1],[x+.02,1.74],[x-.02,1.74]],.06,'#ffe6a6');for(const y of [.11,1.73])at([[-W,y-.02],[W,y-.02],[W,y+.02],[-W,y+.02]],.06,'#ffe6a6')
}
const jar=(g,x,y,w,h,c,lid)=>{g.fillStyle=c;g.beginPath();g.roundRect(x-w/2,y-h,w,h,w*.22);g.fill();g.fillStyle=lid;g.fillRect(x-w*.42,y-h-w*.16,w*.84,w*.2);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x-w*.34,y-h*.85,w*.12,h*.6)}

function orchardDusk(g,X,H){
 const sky=g.createLinearGradient(0,0,0,H*.7);sky.addColorStop(0,'#3a2a63');sky.addColorStop(.55,'#b0578c');sky.addColorStop(1,'#ffb98a');g.fillStyle=sky;g.fillRect(0,0,X,H)
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(X*x,H*y,X*r,0,tau);g.fill()}
 dot(.24,.24,.085,'#fff0c4');dot(.37,.14,.035,'#ffd7e6');for(const [x,y] of [[.08,.12],[.5,.09],[.62,.2],[.9,.1],[.76,.07],[.12,.36]])dot(x,y,.005,'#fff6dc')
 const hill=(y,a,f,p,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let i=0;i<=24;i++)g.lineTo(X*i/24,H*(y-a*sin(i/24*f+p)));g.lineTo(X,H);g.fill()}
 hill(.6,.07,5,.4,'#6b4a86');hill(.68,.05,6,2,'#3f5f74');hill(.77,.06,4,.2,'#2f7565')
 g.fillStyle='#f0c98a';g.beginPath();g.moveTo(X*.36,H);g.quadraticCurveTo(X*.66,H*.88,X*.5,H*.8);g.quadraticCurveTo(X*.42,H*.75,X*.5,H*.715);g.lineTo(X*.515,H*.715);g.quadraticCurveTo(X*.47,H*.75,X*.58,H*.8);g.quadraticCurveTo(X*.78,H*.88,X*.62,H);g.fill()
 for(const [x,y,s,c] of [[.33,.76,.45,0],[.7,.75,.5,1],[.14,.9,1,1],[.86,.92,1.1,0]]){const u=X*s
  g.strokeStyle='#4a2c3a';g.lineCap='round';g.lineWidth=u*.035;g.beginPath();g.moveTo(X*x,H*y);g.quadraticCurveTo(X*x+u*.05,H*y-u*.12,X*x,H*y-u*.24);g.stroke()
  for(const [a,b,r] of [[-.08,.25,.085],[.085,.26,.08],[0,.33,.1]]){g.fillStyle=c?'#4f9f6a':'#2f8574';g.beginPath();g.arc(X*x+u*a,H*y-u*b,u*r,0,tau);g.fill();g.fillStyle=c?'#7fc58a':'#5fb88c';g.beginPath();g.arc(X*x+u*(a-.02),H*y-u*(b+.025),u*r*.6,0,tau);g.fill()}
  for(const [a,b] of [[-.11,.2],[-.02,.23],[.09,.19],[.04,.33],[-.06,.32],[.12,.28]]){g.fillStyle='#ff84b3';g.beginPath();g.ellipse(X*x+u*a,H*y-u*b,u*.02,u*.028,0,0,tau);g.fill();g.fillStyle='#fff0b4';g.beginPath();g.arc(X*x+u*a,H*y-u*b,u*.009,0,tau);g.fill()}}
 g.strokeStyle='#a3c088';g.lineWidth=X*.022;g.strokeRect(X*.011,X*.011,X*.978,H-X*.022)
}
export function hungFigures(){
 const Y=ctx.P.levels
 for(const [k,land,l,x,h,z,ang,name,bg,w,bh,off,up] of FIGURE_SIGNS){const y=Y[l]+h,v=voice(land,name),L=LANDS[land]
  fit('figure|'+k,b=>DRAW[k](both(b),up-h,.08-h),land,l,x,y,z,ang,false)
  for(const back of [0,PI])board({key:'figure|'+name,level:l,x,y,z,ang:ang+back,p:{x:0,y:0,z:off,w,h:bh},bg,px:300,draw:(g,X,H,letters)=>letters(g,v?v.say(name):name,X/2,H/2,H*(v&&!v.up?.56:.5),X*.94,'#fff4da',mix(L.glow,bg,.45),bg,'center',v)})}
 fit('fly|ravine',fly,'orchard','2',37.35,Y[2]+.02,29.3,-PI/2,false)
 // the end of the gate: a hanging scroll with the lane at night
 fit('gate|scroll',b=>{for(const y of [-1.2,1.2]){b.cyl(.05,.94,0,y,-.06,{c:PAPER.metal[0],rz:PI/2,n:8});for(const s of [-1,1])b.ball(.065,s*.48,y,-.06,{c:PAPER.leaf[1],detail:0})}
  b.bar([[-.3,1.24,-.06],[0,1.5,-.03],[.3,1.24,-.06]],.012,{c:PAPER.seat[1],n:4,smooth:false})},'paper','2',-9.3,Y[2]+1.75,12.5,PI,false)
 board({key:'gate scroll',level:'2',x:-9.3,y:Y[2]+1.75,z:12.5,ang:PI,p:{x:0,y:0,z:-.03,w:.8,h:2.36},bg:'#f3e2bd',px:300,draw:(g,X,H)=>{
  g.fillStyle='#28274f';g.fillRect(X*.07,H*.04,X*.86,H*.92);g.fillStyle='#ffe2a6';g.beginPath();g.arc(X*.62,H*.17,X*.17,0,tau);g.fill();g.fillStyle='#28274f';g.beginPath();g.arc(X*.54,H*.155,X*.15,0,tau);g.fill()
  g.fillStyle='#f3e2bd';for(const [x,y,r] of [[.22,.1,5],[.3,.24,4],[.82,.3,5],[.17,.36,4],[.6,.34,3]]){g.beginPath();star(r*1.8,r*.7).forEach(([a,c],i)=>i?g.lineTo(X*x+a,H*y-c):g.moveTo(X*x+a,H*y-c));g.fill()}
  // paper houses climb the lane, each with a lit window
  ;[[.3,.96,.42,.2,'#e4593c'],[.72,.96,.4,.27,'#e9d3a6'],[.36,.78,.34,.16,'#7fb8a8'],[.68,.7,.32,.13,'#e8c57c'],[.42,.63,.26,.1,'#c9668a']].reverse().forEach(([x,y,w,h,c])=>{const a=X*x,d=H*y,q=X*w/2,e=H*h
   g.fillStyle=c;g.fillRect(a-q,d-e*.62,q*2,e*.62);g.fillStyle='#8a3140';g.beginPath();g.moveTo(a-q*1.15,d-e*.6);g.lineTo(a,d-e);g.lineTo(a+q*1.15,d-e*.6);g.fill();g.fillStyle='#fff0b4';g.beginPath();g.arc(a,d-e*.32,q*.3,0,tau);g.fill()})
  g.fillStyle='#28274f';g.fillRect(X*.07,H*.945,X*.86,H*.015)}})
 // the maps of the Orchard Trail from behind: the trees at dusk, their fruit lit, and the path that leads up to them
 for(const [n,l,x,z,ang,y=0] of ctx.P.props)if(n==='map_orchard')board({key:'orchard map back',level:l,x,y:Y[l]+.08+y,z,ang:ang+PI,p:{x:0,y:1.56,z:-.046,w:1.32,h:1.1},bg:'#2b4a3a',px:330,draw:orchardDusk})
 // Pantry Row from behind: two painted shelves
 const v=voice('market','Pantry Row')
 for(const [i,x,w] of [[0,-24,1.9],[1,-21.2,2.1]])board({key:'pantry back|'+i,level:'1',x,y:Y[1]+1.68,z:22.02,ang:PI,p:{x:0,y:0,z:-.02,w,h:1.1},bg:'#6e2838',px:240,draw:(g,X,H,letters)=>{
  g.fillStyle='#f7a35c';g.fillRect(X*.02,H*.035,X*.96,H*.93);g.fillStyle='#8c3347';g.fillRect(X*.035,H*.065,X*.93,H*.87)
  const C=['#56d6b4','#ffd27f','#ff86a8','#86c95d','#9a7fe0','#ff9a52'],rows=i?[.5,.88]:[.88];for(const [r,q] of rows.entries()){g.fillStyle='#f4e2bf';g.fillRect(X*.06,H*q,X*.88,H*.035)
   for(let n=0;n<9;n++){const a=(n*5+r*3+i*2)%7;jar(g,X*(.12+n*.095),H*q,X*(.055+.004*a),H*(.17+.022*a),C[(n*2+r+i)%6],n&1?'#f4e2bf':'#ab7048')}}
  if(!i)letters(g,v?v.say('Pantry Row'):'Pantry Row',X/2,H*.32,H*.2,X*.8,'#fff4da','#d2573a','#8c3347','center',v)}})
}
