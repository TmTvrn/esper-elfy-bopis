// The Switchyard: the robot arch of Relay Works, the turntable court with its engine, and the tower clock.
import {LANDS} from '../../style/lands.mjs'
import * as T from 'three'
import {builder,lit,solid as mat,glass,mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {hero,lean} from '../../core/lean-builder-flat.mjs'
import {every} from '../../core/clock.mjs'
import {ctx} from '../../core/scene-context.mjs'
const [GOLD,GOLD2]=LANDS.yard.metal,BOT='#f0b02e',BOT2='#b06a1c',BLUE='#2f55c4',BLUE2='#1b2f7c',PINK='#f0469c',LIME='#d6f04a',STEEL='#8a83a8',DARK='#2a2440',MAG='#ff5fc4',CREAM='#fff0c8'
/** A model that moves: its own group at a plan position. Returns the group; draw round 0,0,0. */
export function mover(name,group,x,y,z,ang,build){
 const b=lean(builder());build(b);const out=b.done(false),o=new T.Group();o.name=name;o.position.set(x,y,-z);o.rotation.y=ang
 for(const [k,m] of [['solid',mat],['glow',lit],['glass',glass]])if(out[k]){const q=new T.Mesh(out[k],m);q.name=name+' '+k;q.userData.moving=true;q.userData.plan=true;o.add(q)}
 o.userData.plan=true;ctx.group(group).add(o);return o
}
const plate=(b,w,h,d,x,y,z,o={})=>b.chamfer(w,h,d,x,y,z,{r:Math.min(w,h,d)*.22,c:[BOT2,BOT],...o})
function joint(b,x,y,z,r,o={}){b.cyl(r,r*1.1,x,y,z,{c:DARK,n:10,rx:PI/2,...o});b.cyl(r*.72,r*1.25,x,y,z,{c:STEEL,n:10,rx:PI/2,...o});b.cyl(r*.4,r*1.36,x,y,z,{c:PINK,n:8,rx:PI/2,glow:true,...o})}
// Thick armoured limb from p to q in the arch's plane.
function limb(b,p,q,w,c,stripe){
 const L=Math.hypot(q[0]-p[0],q[1]-p[1]),a=Math.atan2(q[1]-p[1],q[0]-p[0]),x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,z=(p[2]+q[2])/2
 b.bar([p,q],w*.3,{c:STEEL,n:8,smooth:false});b.chamfer(L*.72,w,w*1.05,x,y,z,{c:[mix(c,'#3a1c30',.35),c],rz:a,r:w*.2})
 if(stripe)for(const k of [-.1,.08])b.box(.1,w*.8,.03,x+cos(a)*k*L,y+sin(a)*k*L,z-w*.55,{c:stripe,rz:a+.35})
 for(const s of [-1,1])b.cyl(.035,.03,x+cos(a)*s*L*.28-sin(a)*w*.25,y+sin(a)*s*L*.28+cos(a)*w*.25,z-w*.54,{c:DARK,n:6,rx:PI/2})
}
function pad(b,s,c,c2){                                     // one half of the two-player controller; s -1 left, 1 right
 b.slab([[0,-.3],[.18*s,-.3],[.18*s,-.18],[0,-.18],[0,.02],[.18*s*0,.02],[0,.3],[.62*s,.34],[.86*s,.2],[.92*s,-.12],[.7*s,-.36],[.45*s,-.28]],.3,0,0,0,{c:[mix(c,'#1a1030',.35),c],bevel:.04})
 if(s<0){b.box(.36,.12,.08,-.48,.04,-.2,{c:LIME,bevel:.02});b.box(.12,.36,.08,-.48,.04,-.2,{c:LIME,bevel:.02})}
 else for(const [x,y] of [[.5,.17],[.5,-.09],[.37,.04],[.63,.04]])b.cyl(.075,.09,x,y,-.2,{c:LIME,n:10,rx:PI/2})
 b.box(.05,.5,.04,.05*s,0,-.18,{c:c2,glow:true})
}
function robot(b){
 const CX=-8.05,Z=75
 b.at(CX,0,Z,0,()=>{
  for(const s of [-1,1]){
   // The legs are game shelves: ribs of blue steel that lean in over the way.
   const T=6,H=2.94
   b.box(1.3,.22,1.5,s*3.05,.19,.05,{c:[DARK,BLUE2],bevel:.05});b.box(1.36,.05,1.56,s*3.05,.33,.05,{c:PINK,glow:true})
   for(let i=0;i<T;i++){
    const t=i/T,y=.36+t*(H-.36),h=(H-.36)/T,lean=.72*t*t,x=s*(3.05-lean*.62),w=1.2-.1*t
    b.box(w-.18,h,1.1,x,y+h/2,.1,{c:'#15183c'})
    b.bar([[x-s*-.02-w/2,y,-.62],[x,y+.03,-.72],[x+w/2,y,-.62]],.075,{c:[BLUE2,BLUE],n:6,smooth:false})
    b.box(.13,h+.06,1.3,x-w/2+.04,y+h/2,.05,{c:[BLUE2,BLUE],rz:s*.12*t});b.box(.13,h+.06,1.3,x+w/2-.04,y+h/2,.05,{c:[BLUE2,BLUE],rz:s*.12*t})
    const n=5;for(let k=0;k<n;k++){const u=x-w/2+.16+(w-.32)*(k+.5)/n,hh=h*(.6+.2*((k*7+i*3)%3)/2),c=[PINK,LIME,BOT,'#58d6ff','#8a5bff'][(k*2+i*3+(s>0))%5]
      b.box((w-.32)/n-.02,hh,.2,u,y+.07+hh/2,-.52,{c:[mix(c,'#1a1030',.4),c]});b.box((w-.32)/n-.08,.05,.02,u,y+.07+hh*.7,-.63,{c:'#fff4d0'})}
   }
   // outer calf armour and the clasps that hold it
   plate(b,.34,1.5,1.2,s*3.72,2,.05,{rz:s*.09});plate(b,.3,.7,1.1,s*3.78,.75,.05,{c:[BLUE2,BLUE]})
   for(const y of [1.35,2.5])b.box(.2,.16,.3,s*3.86,y,-.5,{c:STEEL,bevel:.03})
   // hips and shoulder plates over the opening
   plate(b,1.5,.52,1.4,s*1.95,3.16,0,{rz:-s*.2});for(const k of [0,.26])b.box(.13,.42,.03,s*(1.75+k),3.18-.05*k,-.72,{c:PINK,rz:-s*.5})
   plate(b,1.0,.8,1.3,s*3.18,3.42,0,{rz:s*.1});b.box(.6,.1,.03,s*3.18,3.55,-.67,{c:'#7a48d8'})
   joint(b,s*3.86,3.62,-.2,.32)
   // arm: out, then in over the head
   limb(b,[s*3.86,3.62,-.35],[s*4.05,4.62,-.85],.42,s<0?BOT:PINK);joint(b,s*4.05,4.6,-.9,.27)
   limb(b,[s*4.05,4.6,-.9],[s*1.95,4.66,-1.15],.46,BOT,PINK);joint(b,s*1.85,4.66,-1.15,.2)
   const hc=s<0?BOT:PINK
   b.chamfer(.42,.5,.4,s*1.5,4.66,-1.15,{c:[mix(hc,'#3a1c30',.35),hc],r:.08})
   for(const [y,l] of [[.24,.4],[-.24,.36]]){b.bar([[s*1.4,4.66+y*.8,-1.2],[s*1.12,4.66+y*1.45,-1.3],[s*(1.12-l),4.66+y*1.32,-1.32]],.075,{c:[mix(hc,'#3a1c30',.3),hc],n:6,smooth:false})
    b.ball(.085,s*(1.12-l),4.66+y*1.32,-1.32,{c:hc,detail:0})}
  }
  // arch rim and chest lamp
  b.bar([[-2.42,.4,-.62],[-2.4,1.5,-.66],[-2.05,2.35,-.7],[-1.1,2.84,-.74],[0,2.94,-.76],[1.1,2.84,-.74],[2.05,2.35,-.7],[2.4,1.5,-.66],[2.42,.4,-.62]],.13,{c:[BLUE2,BLUE],n:7,smooth:false})
  b.bar([[-2.28,.4,-.62],[-2.26,1.48,-.68],[-1.94,2.26,-.74],[-1.04,2.71,-.78],[0,2.8,-.8],[1.04,2.71,-.78],[1.94,2.26,-.74],[2.26,1.48,-.68],[2.28,.4,-.62]],.03,{c:PINK,n:5,smooth:false,glow:true})
  b.box(3.1,.5,1.1,0,3.2,.1,{c:[BLUE2,BLUE]})
  b.cyl(.4,.24,0,3.06,-.78,{c:[BLUE2,BLUE],n:8,rx:PI/2});b.cyl(.27,.3,0,3.06,-.8,{c:DARK,n:8,rx:PI/2});b.ball(.22,0,3.06,-.92,{c:MAG,glow:true,s:[1,1,.5]})
  // head
  b.at(0,3.92,-.35,0,()=>{
   b.lathe([[.62,-.42],[.95,-.3],[1.04,-.05],[.92,.22],[.55,.42],[.001,.47]],0,0,0,{c:[BOT2,BOT],n:14,s:[1,1,.72]})
   for(const [x,y,r] of [[-.56,.08,.27],[0,.2,.33],[.56,.08,.27]]){b.cyl(r+.07,.26,x,y,-.62,{c:[BOT2,BOT],n:12,rx:PI/2});b.cyl(r,.3,x,y,-.64,{c:DARK,n:12,rx:PI/2});b.ball(r*.82,x,y,-.76,{c:['#a01f8c',MAG],glow:true,n:10,s:[1,1,.4]});b.ball(r*.2,x-r*.25,y+r*.3,-.87,{c:CREAM,glow:true,detail:0})}
   b.bar([[-.34,-.2,-.72],[-.18,-.27,-.76],[.18,-.27,-.76],[.34,-.2,-.72]],.035,{c:'#ffb0dc',n:6,smooth:false,glow:true})
   for(const s of [-1,1])b.slab([[s*.94,-.12],[s*1.5,.32],[s*1.36,.02],[s*1.0,-.26]],.1,0,0,-.2,{c:[mix(PINK,'#3a1030',.3),PINK],bevel:.02})
  })
  // two halves of one controller, just meeting
  b.at(0,4.66,-1.3,0,()=>{b.at(-.05,0,0,0,()=>pad(b,-1,BLUE,'#9ad8ff'),.92);b.at(.05,0,0,0,()=>pad(b,1,PINK,'#ffd0ea'),.92)
   for(const [x,a] of [[-.18,.5],[0,0],[.18,-.5]])b.box(.04,.15,.04,x,.42,-.1,{c:LIME,rz:a,glow:true})})
  // slack cables from the shoulders into the wall
  for(const s of [-1,1])for(let k=0;k<3;k++)b.bar([[s*3.5,3.7,.3],[s*(4.5+.3*k),4.5-.4*k,.3],[s*(5.4+.4*k),4.95,.3]],.035,{c:k===1?PINK:'#17142c',n:5})
 })
}
// The yard engine: a wind-up toy at ride-on size, boiler face forward (south).
function engine(b){
 const TE='#19a3a0',TE2='#0c5c63',OR='#ff8a3c',CRM='#ffe9bd'
 b.chamfer(1.0,.2,2.5,0,.42,0,{c:[TE2,TE],r:.05});b.box(1.04,.05,2.54,0,.53,0,{c:GOLD})
 b.cyl(.44,1.45,0,.98,-.42,{c:[TE2,TE],n:14,rx:PI/2});for(const z of [-1.02,-.55,-.1])b.ring(.45,.035,0,.98,z,{c:GOLD,n:16})
 b.cyl(.5,.12,0,.98,-1.18,{c:[GOLD2,GOLD],n:14,rx:PI/2});b.cyl(.38,.14,0,.98,-1.2,{c:'#1b2440',n:14,rx:PI/2})
 for(const s of [-1,1]){b.ball(.105,s*.16,1.06,-1.28,{c:CREAM,glow:true,n:8,s:[1,1.2,.4]});b.ball(.045,s*.15,1.05,-1.33,{c:'#2a1c2c',detail:0})}
 b.bar([[-.16,.85,-1.28],[0,.79,-1.29],[.16,.85,-1.28]],.022,{c:'#ffb0a0',n:5,glow:true})
 b.lathe([[.1,0],[.1,.22],[.22,.42],[.24,.5],[.15,.52],[.001,.5]],0,1.38,-.85,{c:[OR,'#ffd07a'],n:10});b.lathe([[.14,0],[.17,.12],[.08,.24],[.001,.26]],0,1.4,-.35,{c:GOLD,n:10})
 b.chamfer(1.04,.85,.8,0,.98,.72,{c:[mix(OR,'#6a1f2c',.4),OR],r:.06});b.box(.7,.4,.04,0,1.15,.31,{c:'#ffe2a0',glow:true})
 for(const s of [-1,1])b.box(.04,.36,.42,s*.52,1.14,.72,{c:'#ffe2a0',glow:true})
 b.slab([[-.68,0],[-.6,.12],[-.3,.24],[.3,.24],[.6,.12],[.68,0]],1.08,0,1.42,.72,{c:[TE2,TE]});b.slab([[-.5,.0],[.5,0],[.32,-.34],[-.32,-.34]],.12,0,.42,-1.3,{c:CRM,bevel:.02})
 for(const s of [-1,1]){for(const [z,r] of [[-.75,.27],[-.1,.27],[.68,.36]]){b.cyl(r,.1,s*.54,r+.06,z,{c:[mix(OR,'#6a1f2c',.3),OR],n:12,rz:PI/2});b.cyl(r*.7,.12,s*.55,r+.06,z,{c:CRM,n:10,rz:PI/2});b.cyl(r*.24,.15,s*.56,r+.06,z,{c:GOLD,n:8,rz:PI/2})}
  b.bar([[s*.64,.24,-.75],[s*.64,.36,.68]],.03,{c:STEEL,n:5,smooth:false})}
 // the key
 b.cyl(.05,.3,0,1.05,1.26,{c:GOLD2,n:8,rx:PI/2});b.ring(.17,.05,-.19,1.05,1.42,{c:GOLD,n:12});b.ring(.17,.05,.19,1.05,1.42,{c:GOLD,n:12})
}
function table(b){
 b.cyl(1.68,.16,0,.2,0,{c:['#2c3a44','#566c76'],n:28});b.cyl(1.6,.02,0,.29,0,{c:'#42545f',n:28});b.ring(1.63,.035,0,.285,0,{c:'#ffcf6e',n:32,rx:PI/2,glow:true})
 for(const s of [-1,1])b.box(.09,.1,3.1,s*.5,.34,0,{c:'#c9c2d8'});for(let i=0;i<8;i++)b.box(1.3,.05,.18,0,.31,-1.2+i*.345,{c:['#5a3324','#8a5434']})
 b.at(0,.32,0,0,()=>engine(b))
}
function court(b){
 // Pit ring, three lead tracks in the floor, signal posts, and the crank the yard hand turns.
 b.at(12.8,0,66.3,0,()=>{
  b.cyl(1.98,.14,0,.13,0,{c:['#2a2030','#c4633f'],n:28});b.ring(1.84,.05,0,.21,0,{c:GOLD,n:32,rx:PI/2})
  for(let i=0;i<20;i++){const t=i*tau/20;if(i%2)continue;b.ball(.05,1.93*cos(t),.22,1.93*sin(t),{c:LIME,glow:true,detail:0})}
  b.around(3,()=>{for(const s of [-1,1])b.box(.07,.018,2,s*.5,.094,-2.95,{c:'#c9c2d8'});for(let k=0;k<4;k++)b.box(1.3,.012,.16,0,.09,-2.2-k*.45,{c:'#8a5434'})},.62)
 })
 for(const [x,z,c] of [[15,64.3,'#ff5a3c'],[11.1,68.3,LIME]])b.at(x,.08,z,0,()=>{
  b.lathe([[.17,0],[.14,.1],[.06,.16],[.05,2.1],[.09,2.14]],0,0,0,{c:['#0d5257','#1a9196'],n:8})
  for(const [y,k] of [[2.5,c],[2.12,'#ffd27a']]){b.cyl(.2,.14,0,y,0,{c:DARK,n:12,rx:PI/2});b.cyl(.14,.17,0,y,0,{c:k,n:12,rx:PI/2,glow:true});b.box(.42,.05,.3,0,y+.21,-.04,{c:GOLD})}})
 b.at(11,.08,64.2,0,()=>{b.lathe([[.2,0],[.16,.08],[.07,.14],[.07,.9]],0,0,0,{c:['#6d1f24','#c4633f'],n:8});b.ring(.24,.035,0,.98,0,{c:GOLD,n:14,rx:PI/2-.5});b.ball(.07,.2,1.08,0,{c:LIME,detail:0})})
}
function towerClock(b){
 // A round station clock over the north stair door, with buffers for ears.
 b.at(10.25,4.42,74.78,0,()=>{
  b.cyl(.66,.2,0,0,0,{c:['#0d5257','#1a9196'],n:20,rx:PI/2});b.ring(.6,.07,0,0,-.12,{c:GOLD,n:24});b.cyl(.53,.06,0,0,-.13,{c:'#fff0c8',n:20,rx:PI/2,glow:true})
  b.around(1,()=>{});for(let i=0;i<8;i++){const t=i*tau/8;b.box(.05,i%2?.08:.14,.03,.43*sin(t),.43*cos(t),-.18,{c:'#3a2440',rz:-t})}
  for(const s of [-1,1]){b.cyl(.17,.14,s*.92,-.05,-.1,{c:STEEL,n:10,rx:PI/2});b.cyl(.21,.05,s*.92,-.05,-.18,{c:'#ff8a3c',n:12,rx:PI/2});b.box(.35,.1,.1,s*.72,-.05,0,{c:GOLD})}
 })
}
export function yard(){
 hero('Switchyard · robot arch','shell0',robot);hero('Switchyard · court','shell0',court);hero('Switchyard · tower clock','shell0',towerClock)
 const t0=.62,turn=mover('Switchyard · turntable','shell0',12.8,.08,66.3,t0,table)
 // It turns a third of a round, then rests while people climb on.
 every(t=>{const n=Math.floor(t/14),f=Math.min(1,(t%14)/6),e=f*f*(3-2*f);turn.rotation.y=t0+(n+e)*tau/3})
 const hands=[[.4,.05,3600],[.28,.07,43200]].map(([l,w,T])=>[mover('Switchyard · clock hand','shell0',10.25,4.42,74.58,0,b=>b.box(w,l,.02,0,l/2-.04,0,{c:'#a01f5c'})),T])
 every(t=>{for(const [h,T] of hands)h.rotation.z=-((37680+t)/T%1)*tau})
}
