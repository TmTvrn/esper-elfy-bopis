// On and around the lake: the two rides, the pier and its sky ferry, the beach, the lookout, and places to sit and watch.
// Park metres: x east, y up, z north. The land and the water itself are in park/shore.mjs.
import {place,define,mix,PI,tau,sin,cos,NORTH,SOUTH,EAST,WEST} from '../core/prop-kit.mjs'
import {fall,ring} from '../render/water.mjs'
import {wakeInlay} from './painted-finishes.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {crowd} from '../people/travellers.mjs'
import {sign} from '../style/signage.mjs'
import {lawn,WALK} from './shore.mjs'
import {randomAt2} from '../core/random.mjs'
import {addStillModel,addMovingModel} from '../core/place-model.mjs'

const G=OUT.gold,B=OUT.bronze,PLUM='#432a66',CREAM='#ffeecf',CORAL='#ff7a70',MINT='#57e0c0',VIOLET='#8a63d6',ICE='#8ff6fa',WARM='#ffd98a',TEAL='#157a80'
const PAINT=[[CORAL,'#ffc4a8'],['#ffb13d','#fff0a8'],[MINT,'#d6fff0'],['#f7dfc0','#ffffff'],[VIOLET,'#dcc4ff']]

const rod=(b,p,q,r,c,n=5,o={})=>b.bar([p,q],r,{c,n,smooth:false,seg:1,...o})
const two=(b,p,q,r,o)=>{b.tri(p,q,r,o);b.tri(r,q,p,o)}
const flat={rx:PI/2}
const disc=(b,r,d,x,y,z,c)=>b.cyl(r,d,x,y,z,{n:14,rx:PI/2,c})

// A ribbed scallop standing on its hinge, face to the south.
function scallop(b,r,n,c,edge,{spread=1.25,bow=.16}={}){
 for(let i=0;i<n;i++){
  const a=-spread+2*spread*i/n,e=-spread+2*spread*(i+1)/n,m=(a+e)/2,P=(t,k,z)=>[sin(t)*r*k,cos(t)*r*k,z]
  const lo=[sin(m)*r*.08,cos(m)*r*.08,0],p=P(a,.95,0),q=P(e,.95,0),t=P(m,1.06,-bow*r),h=P(m,.55,-bow*r*.8)
  for(const [x,y,z,k] of [[lo,h,p,c],[lo,q,h,mix(c,edge,.35)],[p,h,t,mix(c,edge,.4)],[h,q,t,mix(c,edge,.8)]]){b.tri(x,y,z,{c:k});b.tri(z,y,x,{c:mix(k,PLUM,.25)})}
  b.bar([lo,h,t],.035*r,{c:G,n:4,smooth:false})
 }
 b.ball(r*.13,0,0,0,{detail:0,c:G})
}
// A traveller in four shapes; enough to read as somebody at twenty metres.
function rider(b,x,y,z,ry,coat,skin){
 b.at(x,y,z,ry,()=>{b.lathe([[.24,0],[.27,.18],[.17,.5],[0,.58]],0,0,0,{n:7,c:[mix(coat,PLUM,.3),coat]});b.ball(.2,0,.72,0,{detail:1,c:skin})
  for(const s of [-1,1]){two(b,[s*.12,.82,0],[s*.38,1.06,.04],[s*.2,.68,.02],{c:mix(skin,CORAL,.4)});b.ball(.035,s*.08,.76,-.18,{detail:0,c:'#241433'});rod(b,[s*.18,.42,0],[s*.32,.56,-.26],.04,skin,4)}})
}
function lanternOn(b,x,y,z,s=1,c=WARM){
 b.lathe([[0,-.34*s],[.13*s,-.2*s],[.17*s,0],[.1*s,.16*s]],x,y,z,{n:7,c,glow:true});b.lathe([[.17*s,.14*s],[.1*s,.24*s],[0,.32*s]],x,y,z,{n:7,c:G});b.ring(.17*s,.025*s,x,y,z,{...flat,n:7,m:3,c:G})
}

// ---------- the Tide Ring: five shell boats round a fountain on its own island ----------
const RX=34,RZ=-68,RR=17.5,TILT=-.32
function tideRing(){
 addStillModel('Tide Ring · island and fountain','Site',b=>b.at(RX,0,RZ,0,()=>{
  b.lathe([[4.9,-.6],[4.6,.05],[3.9,.5],[3.4,1.0],[2.6,1.15],[1.7,1.3]],0,0,0,{n:11,c:[OUT.deep,'#a98cc4']});b.lathe([[3.42,1.02],[2.62,1.2],[1.7,1.34]],0,0,0,{n:11,c:OUT.moss2})
  b.lathe([[1.7,1.2],[1.15,2.0],[.78,3.6],[.72,5.0],[1.3,6.0]],0,0,0,{n:10,c:[PLUM,TEAL]})
  for(const y of [2.1,3.6,5.05])b.ring(y<3?1.12:.8,.07,0,y,0,{...flat,n:16,m:4,c:G})
  // The bowl: a lotus of ten petals, brimming.
  b.lathe([[.6,5.7],[2.1,6.1],[3.05,6.95],[2.9,7.0],[1.9,6.4]],0,0,0,{n:15,c:[TEAL,'#4fc0b4']});b.ring(3.0,.08,0,6.98,0,{...flat,n:30,m:4,c:G})
  b.around(10,()=>{const p=[-.72,6.2,-2.0],q=[.72,6.2,-2.0],t=[0,7.55,-4.05],m=[0,6.5,-3.3];for(const [u,v] of [[p,m],[m,q]]){b.tri(u,v,t,{c:['#ff9fbf','#ffd9e6']});b.tri(t,v,u,{c:'#b45a92'})}},PI/10)
  // The mast above it carries the hub's lamp crown.
  b.lathe([[.6,6.6],[.45,9.4],[.9,9.9],[.7,10.6],[.4,11.2]],0,0,0,{n:10,c:[TEAL,G]});b.lathe([[0,11.1],[.62,11.7],[.8,12.6],[.42,13.6],[0,14.7]],0,0,0,{n:8,c:WARM,glow:true})
  b.around(8,()=>b.bar([[0,11.0,-.45],[0,12.1,-1.0],[0,13.4,-.72],[0,14.5,-.12]],.06,{c:G,n:4,seg:6}));b.ball(.24,0,14.95,0,{gem:true,c:ICE,glow:true})
  b.around(12,i=>b.ball(.1,0,1.22,-3.0,{detail:0,c:i%2?ICE:WARM,glow:true}))
 }),true)
 ring({level:'0',group:'Site',y:6.82,at:[RX,RZ],r1:2.75,tone:'spring',speed:.5,foam:.5})
 for(let i=0;i<5;i++){const a=i*tau/5+.3,p=[cos(a),sin(a)];fall({level:'0',group:'Site',from:[RX+p[0]*2.95,6.92,RZ+p[1]*2.95],to:[RX+p[0]*5.5,.06,RZ+p[1]*5.5],w:1.25,tone:'spring',bow:.3})}
 for(const [x,z,a] of [[-3.4,2.4,0],[3.2,-2.6,2],[-1.6,-3.8,4],[4.1,1.4,1]]){place('shrub_a','out',RX+x*.9,.45,RZ+z*.9,a,1.3);place('reed','out',RX+x*1.25,-.15,RZ+z*1.25,a,1.1)}
 addMovingModel('Tide Ring · boats','Site',[RX,10,RZ],b=>{
  b.ring(RR,.52,0,0,0,{...flat,n:70,m:7,c:'#5b3a8e'});b.ring(RR,.1,0,.56,0,{...flat,n:70,m:4,c:G});b.ring(RR-.52,.075,0,0,0,{...flat,n:70,m:4,c:ICE,glow:true});b.ring(RR+.52,.075,0,0,0,{...flat,n:70,m:4,c:'#ff9fbf',glow:true})
  b.ring(1.5,.22,0,0,0,{...flat,n:20,m:6,c:G});b.ring(9.2,.09,0,.1,0,{...flat,n:44,m:4,c:G})
  b.around(20,i=>{b.ring(.62,.075,0,0,-RR,{ry:PI/2,n:10,m:4,c:G});if(i%2)b.ball(.17,0,.72,-RR,{gem:true,c:WARM,glow:true})})
  b.around(10,i=>{rod(b,[0,.1,-1.5],[0,0,-RR+.4],.085,i%2?G:'#cdb6ff',5);b.ball(.2,0,.1,-9.2,{detail:0,c:i%2?'#ff9fbf':WARM,glow:true})
   const p=[-1.0,.12,-1.8],q=[1.0,.12,-1.8],t=[0,.42,-6.4];two(b,p,[0,.6,-3.2],t,{c:i%2?CORAL:CREAM});two(b,[0,.6,-3.2],q,t,{c:i%2?mix(CORAL,PLUM,.18):'#f0d3b0'})})
  // Boats ride the ring nose first.
  for(let i=0;i<5;i++)b.at(0,0,0,i*tau/5+.31,()=>b.at(0,0,-RR,PI/2,()=>{const [c,l]=PAINT[i]
   b.lathe([[.5,.35],[.9,.6],[.55,.9]],0,0,0,{n:8,c:G})
   b.lathe([[0,.8],[.75,.86],[1.16,1.3],[1.34,1.92],[1.24,1.98],[1.05,1.5]],0,0,0,{n:12,c:[mix(c,PLUM,.42),c],s:[1.12,1,1.75]});b.ring(1.3,.09,0,1.95,0,{rx:PI/2,s:[1.12,1.75,1],n:24,m:5,c:G})
   b.lathe([[1.12,1.36],[0,1.38]],0,0,0,{n:12,c:CREAM,s:[1.1,1,1.7]})
   b.at(0,1.75,1.55,0,()=>scallop(b,1.95,9,c,l))
   b.bar([[0,1.9,-2.1],[0,2.35,-2.75],[0,2.95,-2.85],[0,3.2,-2.45]],.09,{c:G,n:5,seg:8});lanternOn(b,0,2.86,-2.45,1.25)
   for(const s of [-1,1])b.bar([[s*1.32,1.92,-.6],[s*1.75,1.7,.2],[s*1.5,1.5,1.0]],.07,{c:G,n:4,seg:6})
   rider(b,-.45,1.6,-.7,0,[TEAL,'#ff9fbf',VIOLET,CORAL,'#ffb13d'][i],['#ffd2a8','#9fe8c8','#ffb3c8','#c9b4ff','#a8e2ff'][i]);rider(b,.48,1.6,-.45,.2,['#ffb13d',TEAL,CORAL,MINT,'#ff9fbf'][i],['#a8e2ff','#ffd2a8','#9fe8c8','#ffb3c8','#ffe39a'][i]);rider(b,0,1.62,.55,-.1,[VIOLET,CORAL,'#ffb13d',TEAL,MINT][i],['#9fe8c8','#c9b4ff','#ffe39a','#a8e2ff','#ffd2a8'][i])
  }))
 },(o,t)=>o.rotation.set(TILT,-t*.045,0,'XYZ'))
}

// ---------- the Great Wheel across the water ----------
const WX=112,WZ=-40,WH=17.6,WR=14,FACE=-1.62
function greatWheel(){
 const y0=lawn(WX,WZ)
 addStillModel('Great Wheel · frame and landing','Site',b=>b.at(WX,y0,WZ,FACE,()=>{const H=WH-y0
  for(const z of [-2.5,2.5]){
   for(const s of [-1,1]){b.bar([[s*8.2,0,z*1.25],[s*4.6,H*.52,z*1.1],[0,H,z*.72]],t=>.55-.2*t,{c:[PLUM,'#7a55b8'],n:7,seg:8});b.lathe([[1.3,-.6],[1.25,.3],[.8,.7]],s*8.2,0,z*1.25,{n:8,c:[OUT.deep,'#a78fae']});b.ring(.62,.08,s*6.5,H*.27,z*1.18,{...flat,n:10,m:4,c:G})}
   rod(b,[-5.6,H*.4,z*1.14],[5.6,H*.4,z*1.14],.16,G,6);for(let k=-3;k<=3;k++)lanternOn(b,k*1.5,H*.4-.42,z*1.14,1.1,k%2?ICE:WARM)
  }
  // The landing: a round deck, two flights of steps and a striped pay booth.
  b.cyl(6.4,2.4,0,-.45,-6.2,{n:18,c:['#6a5490','#e6b795']});b.ring(6.4,.09,0,.76,-6.2,{...flat,n:36,m:4,c:G});b.cyl(5.6,.03,0,.765,-6.2,{n:24,c:'#d79a88'});b.cyl(3,.03,0,.78,-6.2,{n:18,c:'#f0c8a4'})
  b.lathe([[1.15,.55],[1.15,2.9],[1.3,2.95]],-4.2,0,-8,{n:8,c:TEAL});for(let i=0;i<8;i++)b.at(-4.2,0,-8,i*tau/8,()=>two(b,[-.75,2.9,-1.75],[.75,2.9,-1.75],[0,4.3,0],{c:i%2?CORAL:CREAM}));b.ball(.2,-4.2,4.4,-8,{gem:true,c:WARM,glow:true})
 }),true)
 addMovingModel('Great Wheel','Site',[WX,WH,WZ],b=>{
  for(const z of [-1.05,1.05]){b.ring(WR,.24,0,0,z,{n:60,m:6,c:'#7a55b8'});b.ring(WR*.6,.13,0,0,z,{n:40,m:4,c:G});b.ring(WR-.42,.07,0,0,z*1.12,{n:60,m:4,c:'#ff9fbf',glow:true})
   for(let i=0;i<12;i++){const a=i*tau/12;rod(b,[cos(a)*1.4,sin(a)*1.4,z],[cos(a)*WR,sin(a)*WR,z],.11,i%2?G:'#cdb6ff',5)}
   for(let i=0;i<36;i++){const a=i*tau/36;b.ball(.17,cos(a)*(WR+.3),sin(a)*(WR+.3),z*1.06,{detail:0,c:i%3?WARM:ICE,glow:true})}}
  // Sails between hub and inner ring make the sunburst you read from the promenade.
  for(let i=0;i<12;i++){const a=i*tau/12,e=a+tau/12,m=a+tau/24,r=WR*.58;for(const s of [-1,1]){const p=[cos(a)*1.9,sin(a)*1.9,s*1.0],q=[cos(e)*1.9,sin(e)*1.9,s*1.0],t=[cos(m)*r,sin(m)*r,s*1.12];two(b,p,q,t,{c:[CORAL,CREAM,'#ffb13d'][i%3]})}
   rod(b,[cos(a)*WR,sin(a)*WR,-1.05],[cos(a)*WR,sin(a)*WR,1.05],.13,G,5)}
  for(const s of [-1,1]){b.lathe([[1.9,0],[1.7,.4],[.9,.7],[0,.85]],0,0,s*1.05,{rx:s>0?-PI/2:PI/2,n:12,c:[B,G]});b.around(1,()=>b.ball(.55,0,0,s*1.95,{detail:1,c:WARM,glow:true}))}
  // Round lantern cabins look the same whichever way up they hang.
  for(let i=0;i<12;i++){const a=i*tau/12+tau/24,x=cos(a)*(WR-.1),y=sin(a)*(WR-.1),[c,l]=PAINT[i%5];b.ball(1.18,x,y,0,{detail:1,c});b.ring(1.2,.11,x,y,0,{n:16,m:4,c:G});b.ring(1.2,.09,x,y,0,{ry:PI/2,n:16,m:4,c:G});for(const s of [-1,1])b.ball(.62,x,y,s*.74,{detail:1,c:l,glow:true,s:[1,1,.7]})}
 },(o,t)=>o.rotation.set(0,FACE,t*.05,'YXZ'))
}

// ---------- the pier and the Sky Ferry ----------
const AX=63,AZ=-62,DECK=.62
// Where the decks are, for people on foot (play/index.mjs).
export const PIER={from:[54.6,-31.6],to:[60.2,-54.2],head:[AX,AZ],y:DECK},LOOKOUT={at:[9.4,-88.6],y:.18}
function pier(){
 const {from,to}=PIER,dx=to[0]-from[0],dz=to[1]-from[1],L=Math.hypot(dx,dz),ry=Math.atan2(dx,-dz)
 addStillModel('Pier and ferry landing','Site',b=>{
  b.at(from[0],0,from[1],ry,()=>{                     // runs along -z from the beach
   const n=Math.round(L/.42);for(let i=0;i<n;i++){const z=-L*(i+.5)/n,y=Math.min(DECK,.12+-z*.045);b.box(2.5,.09,L/n-.03,0,y-.045,z,{c:mix(['#c98f6a','#b67d62','#d9a37a','#a8705c'][Math.floor(randomAt2(i)*4)],'#fff',randomAt2(i,2)*.1)})}
   for(const s of [-1,1]){b.box(.14,.22,L-1.6,s*1.12,DECK-.2,-L/2-.8,{c:PLUM})
    const N=7;for(let i=0;i<=N;i++){const z=-.4-(L-.8)*i/N,y=Math.min(DECK,.12+-z*.045);b.cyl(.11,1.9,s*1.32,y-.05,z,{n:7,c:[PLUM,'#8a5a78']});b.ball(.15,s*1.32,y+.96,z,{detail:0,c:G})
     if(i<N){const e=-.4-(L-.8)*(i+1)/N,ye=Math.min(DECK,.12+-e*.045);for(const h of [.82,.42])b.bar([[s*1.32,y+h,z],[s*1.32,(y+ye)/2+h-.14,(z+e)/2],[s*1.32,ye+h,e]],.028,{c:CREAM,n:4,seg:4})}
     if(i%2===(s>0?0:1)&&i){rod(b,[s*1.32,y+.9,z],[s*1.32,y+2.5,z],.05,TEAL,6);b.bar([[s*1.32,y+2.45,z],[s*1.1,y+2.8,z],[s*.8,y+2.72,z]],.035,{c:G,n:4,seg:6});lanternOn(b,s*.86,y+2.42,z,.9)}}}
   // A shell over the way in.
   for(const s of [-1,1]){b.cyl(.13,3.1,s*1.62,1.5,-.2,{n:8,c:[PLUM,TEAL]});b.ball(.2,s*1.62,3.1,-.2,{detail:0,c:G})}
   b.box(3.6,.52,.16,0,3.2,-.2,{c:'#241a44',bevel:.05});b.at(0,3.44,-.16,PI,()=>scallop(b,1.15,9,CORAL,CREAM))
  })
  // The landing floats at the end: a coral deck with the ferry's star let into it.
  b.cyl(8.3,.32,AX,DECK-.16,AZ,{n:24,c:['#7d4a5e','#dca67f']});b.ring(8.3,.15,AX,DECK-.02,AZ,{...flat,n:48,m:5,c:G})
  for(const [r,c,h] of [[7.2,'#cf9474',.012],[5.3,'#2f7f95',.02],[4.7,'#25607e',.028]])b.cyl(r,.02,AX,DECK+h-.008,AZ,{n:36,c})
  b.ring(5.3,.06,AX,DECK+.03,AZ,{...flat,n:48,m:4,c:ICE,glow:true});b.slab(Array.from({length:16},(_,i)=>{const a=PI/2+i*PI/8,r=i%2?1.2:i%4?2.5:4.2;return[cos(a)*r,sin(a)*r]}),.02,AX,DECK+.045,AZ,{rx:-PI/2,c:CREAM})
  b.at(AX,0,AZ,0,()=>{b.around(10,()=>b.cyl(.26,1.6,0,-.2,-7.4,{n:7,c:PLUM}));b.around(20,i=>b.ball(.13,0,DECK+.12,-7.9,{detail:0,c:i%2?ICE:WARM,glow:true}))
   // Rail all round but for the gangway.
   b.around(18,i=>{if(i===0||i===17)return;b.cyl(.06,1.02,0,DECK+.5,-7.72,{n:6,c:TEAL});b.ball(.09,0,DECK+1.04,-7.72,{detail:0,c:G})},tau/36)
   const arc=h=>Array.from({length:31},(_,i)=>{const a=tau*1.5/18+i*(tau*15/18)/30;return[-sin(a)*7.72,DECK+h,-cos(a)*7.72]});for(const h of [1.0,.52])b.bar(arc(h).map(([x,y,z])=>[-x,y,z]),.035,{c:G,n:4,smooth:false})
   for(const a of [1.1,2.5,3.8,5.2])b.at(0,0,0,a,()=>{b.lathe([[.3,DECK],[.34,DECK+.1],[.2,DECK+.2],[.2,DECK+.52],[.34,DECK+.6],[0,DECK+.72]],0,0,-6.6,{n:8,c:[PLUM,G]})})})
 },true)
 sign({kind:'shop',land:'tide',level:'0',x:from[0]-sin(ry)*.09,y:3.2,z:from[1]+cos(ry)*.09-.2,ang:ry+PI,text:'Sky Ferry',w:3.1})
 place('bench_out','out',AX-5.6,DECK,AZ-2.6,-2.0);place('bench_out','out',AX+5.7,DECK,AZ+1.8,1.9);place('bin1_out','out',AX-3.6,DECK,AZ+5.9,.5);place('lotsign_out','out',AX+3.2,DECK,AZ+6,0,.8)
 // The ferry herself: a lantern-bellied balloon over a shell gondola.
 addMovingModel('Sky Ferry','Site',[AX,DECK,AZ],b=>{
  const P=[[.7,8.3],[2.2,8.9],[3.9,10.4],[4.75,12.6],[4.55,14.7],[3.3,16.7],[1.7,17.8],[0,18.3]],n=12
  for(let i=0;i<n;i++){b.lathe(P,0,0,0,{n:1,arc:tau/n,ry:i*tau/n,c:[[CORAL,'#ffb7a0'],[CREAM,'#ffffff'],['#ffb13d','#ffe39a']][i%3]});b.at(0,0,0,i*tau/n,()=>b.bar(P.map(([r,y])=>[0,y,-r-.03]),.055,{c:G,n:4,smooth:false}))}
  b.ring(4.78,.13,0,12.7,0,{...flat,n:36,m:5,c:G});b.lathe([[0,8.0],[.62,8.2],[.7,8.45]],0,0,0,{n:10,c:WARM,glow:true});b.around(12,i=>{b.ball(.2,0,12.7,-4.95,{detail:0,c:i%2?ICE:WARM,glow:true})})
  // Frilled skirt, tail fins, streamers.
  b.around(12,i=>two(b,[-.55,9.0,-2.3],[.55,9.0,-2.3],[0,7.9,-2.7],{c:i%2?CORAL:CREAM}));for(const s of [-1,0,1])b.at(0,12.6,0,PI+s*.62,()=>{const q=[[0,1.2,-4.6],[0,-1.2,-4.6],[0,-.7,-6.3],[0,.9,-6.9],[0,2.1,-6.1]],c=s?CORAL:'#ffb13d';two(b,q[0],q[1],q[2],{c:mix(c,PLUM,.12)});two(b,q[0],q[2],q[3],{c});two(b,q[0],q[3],q[4],{c:mix(c,CREAM,.35)});b.bar([q[1],q[2],q[3],q[4],q[0]],.055,{c:G,n:4,smooth:false})})
  for(let i=0;i<8;i++){const a=(i+.5)*tau/8;rod(b,[cos(a)*1.25,2.5,sin(a)*2.1],[cos(a)*2.4,9.1,sin(a)*2.4],.035,CREAM,4)}
  b.lathe([[0,.75],[.85,.85],[1.4,1.35],[1.62,2.15],[1.5,2.22],[1.25,1.6]],0,0,0,{n:14,c:[PLUM,TEAL],s:[1,1,1.7]});b.ring(1.57,.1,0,2.2,0,{rx:PI/2,s:[1,1.7,1],n:28,m:5,c:G});b.lathe([[1.3,1.5],[0,1.52]],0,0,0,{n:12,c:CREAM,s:[1,1,1.65]})
  b.at(0,2.1,2.2,0,()=>scallop(b,1.5,9,'#ff9fbf',CREAM));b.bar([[0,2.2,-2.6],[0,2.7,-3.3],[0,3.4,-3.4],[0,3.6,-2.9]],.09,{c:G,n:5,seg:8});lanternOn(b,0,3.2,-2.9,1.5)
  for(const [x,z] of [[-1.3,-1],[1.3,-1],[-1.3,1],[1.3,1]])b.ball(.16,x*1.18,1.7,z,{detail:0,c:ICE,glow:true})
  rider(b,0,1.75,-1.5,0,'#2a4f8a','#ffe39a');rider(b,-.6,1.75,.2,.6,CORAL,'#a8e2ff');rider(b,.6,1.75,.5,-.5,VIOLET,'#ffd2a8')
  b.box(1.1,.09,1.5,1.9,.5,.2,{c:'#b67d62'});for(const z of [-.5,.9])rod(b,[1.4,1.5,z],[2.4,.4,z],.04,G,4)
 },(o,t)=>{o.position.y=DECK+.12+.16*sin(t*.55);o.rotation.set(.012*sin(t*.4),-2.5+.05*sin(t*.21),.014*sin(t*.47+1))})
}

// ---------- the beach ----------
define('parasol_out',b=>{b.lathe([[.34,0],[.3,.1],[.08,.16]],0,0,0,{n:8,c:PLUM});rod(b,[0,.1,0],[0,2.55,0],.045,CREAM,6)
 for(let i=0;i<10;i++){const a=i*tau/10,e=a+tau/10,m=a+tau/20,p=[cos(a)*1.55,2.12,sin(a)*1.55],q=[cos(e)*1.55,2.12,sin(e)*1.55],k=[cos(m)*1.62,1.9,sin(m)*1.62],t=[0,2.68,0],c=i%2?'#ffffff':'#ffb0a4'
  b.tri(p,q,t,{c});b.tri(t,q,p,{c:mix(c,WARM,.35)});two(b,p,k,q,{c:mix(c,CORAL,.2)});rod(b,[0,2.6,0],[cos(a)*1.5,2.1,sin(a)*1.5],.015,B,3)}
 b.ball(.1,0,2.76,0,{gem:true,c:G})})
define('lounger_out',b=>{for(const s of [-.33,.33]){b.box(.06,.06,1.5,s,.3,-.1,{c:'#b67d62'});rod(b,[s,.3,.6],[s,.86,1.12],.032,'#b67d62',5);for(const z of [-.75,.5])b.box(.06,.3,.06,s,.15,z,{c:B})}
 b.box(.72,.1,1.42,0,.37,-.12,{c:'#ffffff',bevel:.03});b.box(.72,.1,.78,0,.62,.86,{c:'#ffffff',rx:.8,bevel:.03});b.box(.5,.12,.22,0,.9,1.08,{c:'#fff0d8',rx:.8,bevel:.03})})
define('towel_out',b=>{for(let i=0;i<5;i++)b.box(.86,.025,.36,0,.014,-.72+i*.36,{c:i%2?'#ffffff':'#f0c8d8'});b.box(.6,.09,.26,0,.05,.66,{c:'#fff0d8',bevel:.03})},{ground:false})
function beach(){
 addStillModel('Beach · castle, guard and toys','Site',b=>{
  // The store, in sand.
  b.at(47.3,.06,-25.4,PI,()=>{const s='#e9b27c',d='#c98f62',S=[d,s];b.lathe([[1.75,0],[1.6,.1],[1.2,.14]],0,0,0,{n:12,c:'#eebc88'});b.box(1.9,.62,.8,0,.4,.1,{c:S,bevel:.03})
   for(let i=0;i<8;i++)b.box(.14,.12,.8,-.84+i*.24,.76,.1,{c:s});b.lathe([[.5,.6],[.34,1.0],[.2,1.35],[0,1.6]],.55,0,.3,{n:7,c:S});b.lathe([[.3,.6],[.2,.95],[0,1.2]],.05,0,.35,{n:6,c:S})
   for(const x of [-.98,.98]){b.lathe([[.24,0],[.21,.75],[.27,.8],[.27,.92]],x,.08,-.25,{n:8,c:S});b.lathe([[.25,0],[0,.36]],x,1.0,-.25,{n:8,c:d})}
   b.ring(.25,.05,0,.5,-.32,{n:14,m:4,c:d});for(let i=0;i<8;i++){const a=i*tau/8;rod(b,[0,.5,-.32],[cos(a)*.25,.5+sin(a)*.25,-.32],.014,d,3)}
   rod(b,[.55,1.55,.3],[.55,2.0,.3],.015,B,4);two(b,[.55,2.0,.3],[.55,1.8,.3],[.85,1.9,.3],{c:CORAL})
   b.lathe([[.13,0],[.17,.26]],1.65,.02,-.5,{n:9,c:MINT});b.ring(.17,.02,1.65,.28,-.5,{...flat,n:9,m:3,c:CREAM});b.bar([[-1.6,.03,-.5],[-1.35,.05,-.8],[-1.22,.04,-1.0]],.03,{c:CORAL,n:5});b.box(.14,.02,.2,-1.66,.04,-.42,{c:CORAL,ry:.7})})
  // Lifeguard's shell chair with a ring buoy and a flag.
  b.at(52.6,.05,-27.3,.25,()=>{for(const s of [-1,1])for(const z of [-.55,.65])rod(b,[s*.85,0,z*1.25],[s*.5,2.1,z*.7],.06,CREAM,6);for(let i=1;i<6;i++)rod(b,[-.85+.06*i,i*.36,-.69+.055*i],[.85-.06*i,i*.36,-.69+.055*i],.035,CORAL,5)
   b.box(1.3,.09,1.1,0,2.12,.02,{c:'#b67d62',bevel:.02});b.at(0,2.2,.5,0,()=>scallop(b,1.35,9,CORAL,CREAM));b.ring(.34,.09,-.72,1.35,-.6,{n:16,m:6,c:CREAM});for(let i=0;i<4;i++){const a=i*tau/4+.4;b.box(.14,.2,.2,-.72+cos(a)*.34,1.35+sin(a)*.34,-.6,{c:CORAL,rz:a})}
   rod(b,[.7,2.1,.5],[.7,4.6,.5],.03,G,5);two(b,[.7,4.55,.5],[.7,3.95,.5],[1.75,4.25,.62],{c:'#ffb13d'});rider(b,0,2.2,.05,0,CORAL,'#9fe8c8')})
  // A washed-up log, shells, a beach ball.
  b.bar([[40.6,.2,-26.2],[42.2,.28,-25.7],[43.9,.2,-25.9]],t=>.26-.1*t,{c:['#8d6a5c','#d2ab8c'],n:7,seg:6});b.bar([[42.6,.3,-25.7],[43.0,.8,-25.3],[42.8,1.1,-25.0]],.07,{c:'#c39a80',n:5})
  for(let i=0;i<8;i++){const a=i*tau/8,e=a+tau/8;b.lathe([[0,-.3],[.21,-.21],[.3,0],[.21,.21],[0,.3]],44.6,.36,-26.9,{n:1,arc:tau/8,ry:a,c:[CORAL,CREAM,MINT,CREAM,'#ffb13d',CREAM,VIOLET,CREAM][i]})}
  for(let i=0;i<9;i++)b.at(41+randomAt2(i,3)*14,.06,-28.4+randomAt2(i,4)*2.2,i*2.1,()=>{b.at(0,0,0,0,()=>scallop(b,.16+randomAt2(i,5)*.1,5,['#ffd9c8','#ffeecf','#e9c4ff'][i%3],'#fff',{bow:.4}))})
 },true)
 const people=[]
 ;[[42.6,-27.6],[46.2,-26.9],[49.7,-27.1]].forEach(([x,z],i)=>{const y=lawn(x,z)-.02,c=['#ff8f86','#57cfc0','#ffb94d'][i];place('parasol_out','out',x,y,z,i*.4,1.12,['#ffffff','#d8fff4','#fff0c8'][i])
  for(const s of [-1,1]){place('lounger_out','out',x+s*1.02,y,z-.5,-s*.07,1,c);if((i+s)%2)people.push({x:x+s*1.02,z:z-1.12,ang:-s*.1,pose:'sit',y})}
  place('towel_out','out',x+1.9,lawn(x+1.9,z+1.6)-.01,z+1.6,.4-i*.3,1,['#ffd0e0','#cfe0ff','#d6ffe6'][i])})
 for(const p of people)crowd('out',p.y-.05,[p],Math.round(p.x*7))
 crowd('out',.07,[{x:45.6,z:-28.2,ang:EAST+.2,pose:'look',age:'child'},{x:49,z:-28.1,ang:WEST-.1,pose:'stand',age:'child'},{x:49.9,z:-27.4,ang:WEST-.3,pose:'look',age:'adult'},{x:54.2,z:-28.2,ang:.4,pose:'walk1',age:'adult'},{x:41.6,z:-28.4,ang:.2,pose:'stand',age:'adult'}],77)
 place('bin_out','out',39.9,lawn(39.9,-25)-.02,-25,EAST);place('lamp_out','out',39.6,lawn(39.6,-28.6)-.02,-28.6,0);place('lamp_out','out',56.6,lawn(56.6,-32.6)-.05,-24.6,1)
}

// At the east end of the boards: a place to wash sand off and drink, a map and a clock, in the lake's own shells.
function comforts(){
 addStillModel('Beach · wash post, map and clock','Site',b=>{
  // wash and drink
  b.at(37.3,.05,-28.3,-PI/2,()=>{b.lathe([[.5,0],[.46,.1],[.14,.18],[.11,.9],[.2,1]],0,0,0,{n:9,c:[PLUM,TEAL]});b.lathe([[.14,.98],[.5,1.08],[.54,1.16],[.44,1.13],[0,1.07]],0,0,0,{n:12,c:[CREAM,CORAL]});b.ring(.52,.03,0,1.16,0,{...flat,n:16,m:4,c:G})
   rod(b,[0,1.05,.2],[0,2.1,.24],.05,G,6);b.at(0,2.05,.24,0,()=>scallop(b,.55,9,CORAL,CREAM));b.bar([[0,1.55,.2],[0,1.66,-.04],[0,1.5,-.16]],.035,{c:G,n:5,seg:6});b.ball(.05,0,1.42,-.16,{detail:0,c:ICE,glow:true})
   b.lathe([[.2,.3],[.3,.42],[.27,.44],[0,.4]],.55,0,0,{n:9,c:[TEAL,MINT]});rod(b,[.1,.36,0],[.55,.36,0],.04,G,5)})
  // map board
  b.at(37.5,.05,-31.8,-PI/2,()=>{for(const s of [-1,1]){rod(b,[s*.78,0,0],[s*.78,1.9,0],.06,TEAL,7);b.ball(.1,s*.78,1.98,0,{detail:0,c:G})}
   b.box(1.5,1.0,.1,0,1.3,0,{c:G,bevel:.04});b.box(1.36,.86,.02,0,1.3,-.06,{c:'#bfeef2'})
   // the lake, the shore, the store and you are here
   b.box(.86,.5,.015,.12,1.18,-.075,{c:'#35b8d8',bevel:.1});b.box(1.3,.22,.012,0,1.6,-.074,{c:'#7a55b8'});b.box(.34,.14,.015,.3,1.4,-.08,{c:'#efc09c'});b.box(.6,.05,.014,-.3,1.38,-.082,{c:CREAM,rz:.35});b.ball(.055,.42,1.36,-.09,{detail:0,c:CORAL,glow:true})
   b.at(0,1.82,0,0,()=>scallop(b,.42,7,CORAL,CREAM))})
  // clock on a shell-topped post
  b.at(37.3,.05,-35.6,-PI/2,()=>{b.lathe([[.34,0],[.3,.1],[.1,.2],[.07,2.5]],0,0,0,{n:8,c:[PLUM,TEAL]});disc(b,.46,.14,0,2.95,0,G);disc(b,.38,.16,0,2.95,0,CREAM)
   for(let i=0;i<12;i++){const a=i*tau/12;for(const z of [-.085,.085])b.ball(.022,sin(a)*.3,2.95+cos(a)*.3,z,{detail:0,c:PLUM})}
   for(const z of [-.095,.095]){rod(b,[0,2.95,z],[-.17,3.05,z],.022,PLUM,4);rod(b,[0,2.95,z],[.04,3.22,z],.016,PLUM,4);b.ball(.04,0,2.95,z,{detail:0,c:CORAL})}
   b.at(0,3.42,0,0,()=>scallop(b,.34,7,CORAL,CREAM));lanternOn(b,0,2.3,-.24,.6)})
 },true)
}

// ---------- the walk round the shore, and the lookout with its golden frame ----------
const LX=9.4,LZ=-88.6
define('scope_out',b=>{b.lathe([[.32,0],[.3,.1],[.12,.2],[.1,.95],[.16,1.02]],0,0,0,{n:9,c:[PLUM,TEAL]});b.ring(.29,.03,0,.12,0,{...flat,n:12,m:4,c:G});b.at(0,1.24,0,0,()=>{b.cyl(.15,.52,0,0,-.06,{n:10,rx:PI/2-.06,c:G});b.cyl(.2,.12,0,-.02,-.34,{n:10,rx:PI/2-.06,c:B});b.cyl(.09,.14,0,.03,.25,{n:8,rx:PI/2-.06,c:PLUM});b.cyl(.14,.02,0,-.024,-.405,{n:10,rx:PI/2-.06,c:ICE,glow:true});for(const s of [-1,1])b.ball(.09,s*.19,0,0,{detail:0,c:G})})})
define('blanket_out',b=>{for(let i=0;i<5;i++)for(let j=0;j<5;j++)b.box(.48,.03,.48,-1+i*.5,.02,-1+j*.5,{c:(i+j)%2?'#ffffff':(i*2+j)%3?'#ffc9c0':'#c8efe2'})
 b.box(.62,.3,.42,.55,.18,.5,{c:['#8d5a3a','#d09a62'],bevel:.04});b.bar([[.3,.32,.5],[.55,.62,.5],[.8,.32,.5]],.028,{c:'#8d5a3a',n:5,seg:6});b.lathe([[.09,0],[.13,.18],[.05,.3],[.06,.38]],-.35,.03,.2,{n:8,c:ICE});for(const [x,z,c] of [[-.1,-.2,CREAM],[.35,-.45,CREAM],[-.6,-.3,CREAM]]){b.cyl(.17,.03,x,.05,z,{n:10,c});b.ball(.08,x,.1,z,{detail:0,c:CORAL})}
 for(const [x,z] of [[-.8,.75],[.9,-.8]])b.box(.44,.14,.44,x,.1,z,{c:'#fff0d8',bevel:.05,ry:.3})},{ground:false})
function lookout(){
 const y=.1
 addStillModel('Lookout · deck and frame','Site',b=>b.at(LX,y,LZ,0,()=>{
  b.cyl(4.7,.34,0,-.1,0,{n:20,c:['#6a5490','#e2a987']});b.ring(4.7,.12,0,.07,0,{...flat,n:36,m:5,c:G});{const R=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];for(let i=0;i<24;i++){const a=i*tau/24,c=(i+1)*tau/24,k=i%2?'#d9a58c':'#cf9680';b.tri(R(a,4.6,.075),R(a,6.4,.025),R(c,6.4,.025),{c:k});b.tri(R(a,4.6,.075),R(c,6.4,.025),R(c,4.6,.075),{c:k});b.tri(R(c,6.4,.025),R(a,6.4,.025),R(a,4.6,.075),{c:k});b.tri(R(c,4.6,.075),R(c,6.4,.025),R(a,4.6,.075),{c:k})}}
  b.cyl(3.6,.02,0,.078,0,{n:30,c:'#c98f86'});b.cyl(3.3,.02,0,.086,0,{n:30,c:'#efc09c'})
  b.slab(Array.from({length:16},(_,i)=>{const a=PI/2+i*PI/8,r=i%2?.7:i%4?1.5:2.7;return[cos(a)*r,sin(a)*r]}),.02,0,.1,0,{rx:-PI/2,c:TEAL});b.ring(.42,.05,0,.11,0,{...flat,n:16,m:4,c:G})
  // The frame: stand in it and the store hangs behind you.
  b.at(0,.08,4.15,0,()=>{const W=2.75,H=3.65,lo=.75
   for(const s of [-1,1]){b.box(.44,H-lo+.44,.3,s*(W+.05),(H+lo)/2,0,{c:[B,G],bevel:.08});b.box(.6,lo+.2,.5,s*(W+.05),lo/2-.1,0,{c:PLUM,bevel:.06});b.lathe([[.2,0],[.34,.14],[.26,.4],[0,.7]],s*(W+.05),H+.2,0,{n:8,c:G});b.at(s*(W+.05),H-.4,-.02,s*.0,()=>{})}
   b.box(W*2+.5,.42,.3,0,H,0,{c:G,bevel:.08});b.box(W*2+.5,.36,.34,0,lo,0,{c:[B,G],bevel:.08});b.box(W*2+.02,.07,.34,0,H-.24,0,{c:'#fff0c8'});b.box(W*2+.02,.07,.38,0,lo+.2,0,{c:'#fff0c8'})
   for(const s of [-1,1])for(const f of [-1,1])b.at(0,H+.12,f*.06,f>0?PI:0,()=>b.at(s*1.35,0,0,0,()=>b.bar([[-.9*s,0,0],[-.2*s,.34,0],[.5*s,.3,0],[.62*s,.02,0],[.3*s,-.02,0]],.06,{c:G,n:5,seg:10})))
   for(const f of [0,PI])b.at(0,H+.1,0,f,()=>scallop(b,.95,9,CORAL,CREAM));for(let i=-4;i<=4;i++)for(const f of [-1,1])b.ball(.07,i*.6,H,f*.19,{detail:0,c:WARM,glow:true})})
  // Low wall either side, open to the walk on the south-west.
  b.around(22,i=>{const a=i*tau/22;if(a>1.9&&a<4.75||a<.62||a>tau-.62)return;b.cyl(.09,.95,0,.5,-4.4,{n:6,c:PLUM});b.ball(.13,0,1.02,-4.4,{detail:0,c:G})},PI)
 }),true)
 for(const [n,x,z,a] of [['scope_out',-3.3,2.3,PI-.3],['scope_out',3.3,2.3,PI+.3],['bench_out',-2.3,-2.4,NORTH],['bench_out',2.2,-2.6,NORTH],['bin1_out',3.9,-1.1,WEST],['lamp_out',-4.1,-1.9,.7],['lamp_out',4.2,.6,1.4]])place(n,'out',LX+x,y+.08,LZ+z,a)
 crowd('out',y+.08,[{x:LX-.5,z:LZ+2.7,ang:.1,pose:'stand'},{x:LX+.55,z:LZ+2.75,ang:-.15,pose:'stand',age:'child'},{x:LX+.1,z:LZ-1.2,ang:NORTH,pose:'look'},{x:LX-2.3,z:LZ-2.38,ang:NORTH,pose:'sit'}],91)
 // Lamps, seats and bins along the way: a lamp within ten metres of every step, a seat within twenty.
 const at=(k,o)=>{const i=Math.round(k*(WALK.length-1)),p=WALK[i],q=WALK[Math.min(i+1,WALK.length-1)],r=WALK[Math.max(0,i-1)],l=Math.hypot(q[0]-r[0],q[1]-r[1]),x=p[0]-(q[1]-r[1])/l*o,z=p[1]+(q[0]-r[0])/l*o;return[x,lawn(x,z)-.03,z,Math.atan2(q[0]-r[0],q[1]-r[1])]}
 for(const k of [.1,.24,.38,.52,.66,.8,.92]){const [x,y,z,a]=at(k,-1.9);place('lamp_out','out',x,y,z,a)}
 for(const k of [.3,.6,.86]){const [x,y,z]=at(k,-2.4);place('bench_out','out',x,y,z,Math.atan2(20-x,-(-55-z)));const [u,v,w]=at(k+.035,-2.3);place('bin1_out','out',u,v,w,PI/2)}
}
function picnic(){
 const B=[[-24,-47.6,.3],[-30.4,-46.9,1.1],[-19.4,-56.4,-.5],[-33.4,-59.6,.8]]
 B.forEach(([x,z,a],i)=>{const y=lawn(x,z);place('blanket_out','out',x,y+.05,z,a,1.25,['#ffffff','#ffe9c0','#e2f0ff','#ffe0ea'][i]);const n=i===3?2:3
  crowd('out',y-.34,Array.from({length:n},(_,k)=>{const t=a+k*2.1+.6;return{x:x+cos(t)*.95,z:z+sin(t)*.95,ang:Math.atan2(-cos(t),sin(t)),pose:'sit',age:k?(k===1&&i%2?'child':'adult'):'adult'}}),300+i)})
 // Two kites over the meadow, their strings running to the children who hold them.
 ;[[-27,-61,-41,15,-74,CORAL,CREAM],[-15,-62,-26,19,-80,'#ffb13d',MINT]].forEach(([x,z,kx,ky,kz,c,l],i)=>{const y=lawn(x,z)
  crowd('out',y,[{x,z,ang:Math.atan2(kx-x,-(kz-z)),pose:'look',age:'child'},{x:x+.9,z:z+.3,ang:Math.atan2(kx-x,-(kz-z)),pose:'stand'}],400+i)
  addStillModel('Kite string '+i,'Site',b=>b.bar([[x,y+1,z],[(x+kx)/2,y+ky*.38,(z+kz)/2],[kx,ky-.4,kz]],.014,{c:CREAM,n:3,seg:10}))
  addMovingModel('Kite '+i,'Site',[kx,ky,kz],b=>{const t=[0,.35,-2.2],m=[0,0,1.6];for(const s of [-1,1]){two(b,t,[s*2.3,.55,.1],m,{c:s>0?c:mix(c,l,.4)});two(b,t,[s*1.0,.2,-1.0],[s*2.3,.55,.1],{c:l});b.ball(.12,s*.42,.34,-1.35,{detail:0,c:'#241433'})}
   for(let k=0;k<7;k++)two(b,[-.16,0,1.7+k*.75],[.16,0,1.7+k*.75],[0,-.12,2.3+k*.75],{c:k%2?c:l});rod(b,[0,0,1.5],[0,-.1,6.8],.018,CREAM,3)},
   (o,t)=>{o.rotation.set(-.35+.1*sin(t*.9+i),.5+i*.6+.16*sin(t*.5+i*2),.18*sin(t*.7+i));o.position.y=ky+.5*sin(t*.6+i*1.7)})})
}

// ---------- the promenade's end ----------
function edges(){
 for(let i=0;i<7;i++)place('guard_out','out',-6.42+i*2.14,.02,-35.72,0)
 for(const [n,x,z,a] of [['scope_out',-1.5,-35,0],['scope_out',1.5,-35,0],['bench_out',-4.6,-34.3,SOUTH],['bench_out',4.4,-34.3,SOUTH],['bin1_out',-6.6,-34.4,EAST],['lamp_out',-7.35,-35.2,0],['lamp_out',7.35,-35.25,0],['planter_out',0,-33.1,0]])place(n,'out',x,.02,z,a)
 crowd('out',.02,[{x:-1.5,z:-34.5,ang:SOUTH,pose:'look',age:'child'},{x:-.6,z:-34.6,ang:.2,pose:'stand'},{x:4.4,z:-34.28,ang:SOUTH,pose:'sit'},{x:3.7,z:-34.28,ang:SOUTH,pose:'sit',age:'child'}],55)
}
// The far headland, in the same banded rock as the mountain, with its own falls and a natural arch.
function headland(){
 for(const [n,x,z,a,s] of [['crag_xl_a',98,-60,WEST+.12,1],['crag_l_b',94.5,-71.5,WEST-.35,1],['crag_l_a',99.5,-49.5,WEST+.3,.9],['crag_l_a',101.4,-60,EAST,1.05],['crag_m_b',99,-72.5,EAST-.3,1.2],['arch_rock',91.3,-47.4,WEST+.15,1.15]])place(n,'out',x,-.4,z,a,s)
 fall({level:'0',group:'Site',from:[95.2,15.5,-58.2],to:[91.4,.05,-58.6],w:3.2,tone:'river',bow:.4});fall({level:'0',group:'Site',from:[92.6,9.4,-70.2],to:[89.6,.05,-69.2],w:1.7,tone:'river',bow:.4})
}
// ---------- the floor of the ferry landing ----------
function landing(){
 place('safety_yard','out',37.4,.05,-35.8,-PI/2)   // fire point, in the same housing as the others outdoors
 addStillModel('Ferry landing floor','Site',b=>{
  const X0=18.2,X1=38,Z0=-40,Z1=-26.9,Y=.05,off=(x,z)=>{const t=Math.min(1,Math.max(0,((x-10)*11-(z+34)*6)/157));return Math.hypot(x-10-11*t,z+34+6*t)}
  const flat=(p,q,r,s,c)=>{b.tri(p,q,r,{c});b.tri(p,r,s,{c})}
  flat([X0,Y-.03,Z0],[X1,Y-.03,Z0],[X1,Y-.03,Z1],[X0,Y-.03,Z1],'#8d6072')
  // Flags in a running bond, larger toward the water, worn pale where people walk from the gate to the promenade.
  const h=(i,j)=>{const v=sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},cx=28.6,cz=-33.2,R=2.35
  let z=Z0;for(let j=0;z<Z1-.1;j++){const d=Math.min(j%3===0?1.35:j%3===1?.95:1.1,Z1-z);let x=X0-(j%2)*.8
   for(let i=0;x<X1-.05;i++){const w=1.35+.75*h(i,j),a=Math.max(X0,x)+.025,c=Math.min(X1,x+w)-.025;x+=w;if(c-a<.12)continue
    const mx=(a+c)/2,mz=z+d/2;if(mx<21.6&&off(mx,mz)<1.75)continue;if(Math.hypot(mx-cx,mz-cz)<R+.35)continue
    const worn=Math.exp(-(off(mx,mz)**2)/10),k=mix(['#e0a184','#c98a83','#eebd98','#b98699'][Math.floor(h(i+9,j)*4)],'#ffe9cf',.14*h(j,i)+.42*worn)
    flat([a,Y,z+.025],[c,Y,z+.025],[c,Y,z+d-.025],[a,Y,z+d-.025],k)}z+=d}
  // A compass of coloured stone in the middle: gold points to the four berths, teal between them.
  for(let i=0;i<24;i++){const a=i*tau/24,c=(i+1)*tau/24;for(const [r0,r1,q] of [[0,R*.98,'#4b3a76'],[R*.98,R*1.1,'#e8ae48'],[R*1.1,R+.62,i%2?'#cf8f84':'#e9b591']])flat([cx+cos(a)*r0,Y,cz+sin(a)*r0],[cx+cos(a)*r1,Y,cz+sin(a)*r1],[cx+cos(c)*r1,Y,cz+sin(c)*r1],[cx+cos(c)*r0,Y,cz+sin(c)*r0],q)}
  for(let i=0;i<8;i++){const a=i*tau/8+PI/2,r=i%2?R*.62:R*.94,w=.32,p=[cx+cos(a)*r,Y+.012,cz+sin(a)*r];for(const s of [-1,1]){const q=[cx+cos(a+s*PI/8)*w*1.5,Y+.012,cz+sin(a+s*PI/8)*w*1.5],o=[cx,Y+.012,cz];s<0?b.tri(o,q,p,{c:i%2?'#1f8f96':'#f1bf5c'}):b.tri(o,p,q,{c:i%2?'#46c4bd':'#ffe2a0'})}}
  wakeInlay(cx,Y,cz,R+.62)   // the wake round the compass (park/skin-out.mjs)
  // Edge stones, open where the paths leave.
  const edge=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.round(l/.95),ry=Math.atan2(x1-x0,-(z1-z0));for(let i=0;i<n;i++){const t=(i+.5)/n;b.box(.26,.22,l/n*.94,x0+(x1-x0)*t,.05,z0+(z1-z0)*t,{c:i%2?'#6a5490':'#856cab',ry,bevel:.035})}}
  edge(X0-.13,-36.4,X0-.13,Z1);edge(X0,Z1+.13,X1,Z1+.13);edge(X1+.13,Z0,X1+.13,-32.4);edge(X1+.13,-29,X1+.13,Z1)
 },true)
}
export function buildLake(){comforts();landing();tideRing();greatWheel();pier();beach();lookout();picnic();edges();headland()}
