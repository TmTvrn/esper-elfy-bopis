// Two small friends on the climbing hill of the Tumble Yard. Bop takes the yellow steps and comes down the slide; Lully goes up
// hand over hand and bumps down the soft side on her seat. Both look round at the top, rest at the bottom and walk back.
// One loop takes 36 seconds and they are never at the same place in it. At t = 0 Bop waves from the top while Lully climbs.
import {PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {mover} from '../switchyard/turntable-court.mjs'
import {every} from '../../core/clock.mjs'
import {ease01} from '../../core/math.mjs'
const CREAM='#fff1d6',INK='#22123a',LOOP=36,G=.1
const TURN=3.0                                               // they wave to the door first, then to the bench
const SH=.4                                                  // how high the arms begin
function bop(b){                                               // round, mint, two great eyes that touch, a sprout of three leaves
 b.lathe([[.001,.03],[.15,.04],[.235,.13],[.25,.25],[.225,.37],[.235,.46],[.235,.56],[.19,.67],[.1,.735],[.001,.75]],0,0,0,{c:['#138a86','#7ff0d0'],n:13})
 b.ball(.185,0,.25,-.13,{c:['#ffd98a',CREAM],detail:1,s:[1,1,.82]})
 for(const s of [-1,1]){b.ball(.075,s*.12,.04,-.09,{c:'#ff9a4a',detail:1,s:[1,.62,1.45]})
  b.ball(.112,s*.1,.56,-.175,{c:'#fffaf0',detail:1,s:[1,1.12,.7]});b.ball(.06,s*.085,.555,-.243,{c:INK,detail:1,s:[1,1.25,.5]});b.ball(.02,s*.085-.02,.59,-.275,{c:'#ffffff',detail:0})
  b.ball(.04,s*.19,.44,-.17,{c:'#ff8f9a',detail:0,s:[1.2,.75,.6]})}
 b.bar([[-.07,.43,-.225],[0,.405,-.235],[.07,.43,-.225]],.014,{c:INK,n:4})
 for(const [a,l] of [[-.6,.15],[0,.2],[.6,.15]])b.bar([[0,.73,0],[sin(a)*l*.6,.73+l*.7,0],[sin(a)*l*1.3,.73+l,-.01]],t=>.012+.03*sin(t*2.7),{c:['#5a9a24','#d8f05a'],n:5,seg:4})
}
function lully(b){                                             // tall pear, violet to rose, three eyes in a row, two long soft ears with a stripe
 b.lathe([[.001,.03],[.17,.04],[.245,.12],[.25,.22],[.2,.38],[.185,.47],[.215,.56],[.205,.66],[.13,.75],[.001,.78]],0,0,0,{c:['#7a3fc0','#ffa6cf'],n:13})
 for(let i=0;i<3;i++)b.ring(.252-.018*i,.014,0,.17+.075*i,0,{c:'#ffd24a',n:13,m:4,rx:PI/2})
 for(const s of [-1,1]){b.ball(.075,s*.12,.04,-.09,{c:'#ffd24a',detail:1,s:[1,.62,1.45]})
  b.ball(.072,s*.14,.6,-.14,{c:'#fffaf0',detail:1,s:[1,1.1,.7]});b.ball(.038,s*.135,.598,-.187,{c:INK,detail:0,s:[1,1.25,.5]})
  b.bar([[s*.1,.74,.02],[s*.25,.8,.03],[s*.36,.64,.02],[s*.37,.45,0]],t=>.035+.045*sin(t*2.4),{c:['#ffa6cf','#a05ad8'],n:6,seg:6});b.ball(.05,s*.37,.44,0,{c:'#ffd24a',detail:0})
  b.ball(.036,s*.17,.5,-.12,{c:'#ff6f9a',detail:0,s:[1.2,.75,.6]})}
 b.ball(.092,0,.62,-.17,{c:'#fffaf0',detail:1,s:[1,1.12,.7]});b.ball(.05,0,.617,-.226,{c:INK,detail:1,s:[1,1.25,.5]});b.ball(.018,-.018,.645,-.252,{c:'#ffffff',detail:0})
 b.ball(.035,0,.49,-.2,{c:INK,detail:0,s:[1,.8,.5]})
}
const arm=(s,c,hand)=>b=>{b.bar([[0,0,0],[s*.05,-.09,-.01],[s*.045,-.19,-.03]],t=>.042-.008*t,{c,n:6,seg:4});b.ball(.055,s*.045,-.22,-.035,{c:hand,detail:1})}
// ---- the ways. [second, x, height, z, how to get here]
const A=[[0,29.45,G,29.35],[1.8,30.02,.26,29.75,'climb'],[3.6,30.45,.56,30.0,'climb'],[5.4,30.82,.86,30.25,'climb'],[7,31.12,.99,30.42,'climb'],[8.6,32.08,1.27,30.72,'climb'],[13,32.08,1.27,30.72,'look'],[14.3,32.18,1.64,31.38,'hop'],
 [14.9,32.5,1.5,31.8,'slide'],[15.5,32.74,1.15,32.5,'slide'],[16.1,32.7,.75,33.2,'slide'],[16.6,32.45,.55,33.75,'slide'],[17,32.22,.52,34.0,'slide'],[17.6,31.98,.17,34.42,'hop'],[23,31.98,.17,34.42,'rest'],
 [25.2,30.9,G,34.35,'walk'],[28,29.55,G,33.3,'walk'],[31,28.98,G,31.5,'walk'],[33.6,28.98,G,29.95,'walk'],[36,29.45,G,29.35,'walk']]
const B=[[0,29.62,G,31.9],[2,30.12,.39,31.66,'climb'],[4,30.6,.69,31.4,'climb'],[6,31.0,.99,31.18,'climb'],[8,31.55,1.27,30.98,'climb'],[12,31.55,1.27,30.98,'look'],[13,32.2,1.27,30.68,'walk'],[14.2,32.77,.93,30.6,'bump'],[15.4,33.14,.63,30.56,'bump'],[16.6,33.52,.33,30.54,'bump'],[17.8,33.98,.08,30.5,'bump'],[22.4,33.98,.08,30.5,'rest'],
 [24.4,34.1,G,29.35,'walk'],[27,33.05,G,28.2,'walk'],[29.8,31.35,G,27.8,'walk'],[32,29.75,G,28.35,'walk'],[33.8,28.95,G,29.7,'walk'],[35,28.98,G,31.1,'walk'],[36,29.62,G,31.9,'walk']]
const near=(a,b)=>a+Math.atan2(sin(b-a),cos(b-a))
const dir=(p,q)=>Math.atan2(q[1]-p[1],-(q[3]-p[3]))
/** Place, turn, lean and arms at second u of a way. `face` is where to look at the top, `sit` where to look while resting. */
export function pose(W,u,face,sit){
 let i=1;while(i<W.length-1&&u>=W[i][0])i++;const p=W[i-1],q=W[i],how=q[4],f=(u-p[0])/(q[0]-p[0]),turnOf=j=>{const h=W[j][4];return h==='look'?face+(j===i&&how==='look'?0:TURN):h==='rest'?sit:h==='bump'?near(0,dir(W[j-1],W[j])):dir(W[j-1],W[j])}
 const last=i>1?turnOf(i-1):turnOf(W.length-1),k=how==='slide'||how==='climb'?ease01(f*4):ease01(f*2.5),o={x:0,y:0,z:0,ang:last+(near(last,turnOf(i))-last)*k,lean:0,roll:0,sq:1,l:.25,r:.25,spread:.3}
 const at=(a,b)=>{o.x=p[1]+(q[1]-p[1])*a;o.z=p[3]+(q[3]-p[3])*a;o.y=p[2]+(q[2]-p[2])*b}
 if(how==='climb'){                                           // one hand up, the other hand up, then the seat follows
  at(ease01((f-.45)/.5),ease01((f-.3)/.5));o.lean=.34*sin(PI*Math.min(1,f*1.1));const h=ease01(f/.18),g=ease01((f-.16)/.18),d=1-ease01((f-.72)/.28);o.l=.25+2.2*h*d;o.r=.25+2.2*g*d;o.roll=.12*sin(f*tau)*d}
 else if(how==='walk'){at(f,f);const n=Math.max(2,Math.round(Math.hypot(q[1]-p[1],q[3]-p[3])/.3)),w=sin(f*n*PI);o.y+=.035*Math.abs(w);o.roll=.1*w;o.l=.5*w;o.r=-.5*w}
 else if(how==='look'){at(f,f);const s=(u-p[0]);o.ang=last+(near(last,face)-last)*ease01(s*1.4)+TURN*ease01((s-2.1)*.9)+.12*sin(s*2.2);const w=ease01((s-.6)*3)*ease01((2.3-s)*3)+ease01((s-3)*3)*ease01((q[0]-p[0]-.2-s)*3);o.r=.25+2.5*w;o.roll=.07*sin(s*7)*w;o.spread=.3+.25*sin(s*7)*w;o.sq=1+.02*sin(s*3)}
 else if(how==='hop'||how==='bump'){at(ease01(f),f<.35&&q[2]<p[2]?0:ease01(q[2]<p[2]?(f-.35)/.6:f*1.5));o.y+=.16*sin(PI*Math.min(1,f*1.25));o.l=o.r=.4+1.5*sin(PI*f);o.spread=.8;o.lean=how==='bump'?-.22:0;o.sq=1-.14*Math.max(0,1-Math.abs(f-.93)*12)}
 else if(how==='slide'){at(f,f);o.lean=-.62;o.l=o.r=2.7;o.spread=.45+.1*sin(u*18);o.roll=.05*sin(u*9)}
 else if(how==='rest'){at(f,f);const s=u-p[0],d=ease01(f*8)*ease01((1-f)*8);o.lean=-.2*d;o.sq=1-d*(.09+.025*sin(s*2.4));o.ang+=.3*sin(s*.8)*d;o.l=.55*d;o.r=.55*d;o.spread=.5}
 return o
}
export function climbers(){
 const make=(name,body,c,hand,W,face,sit,start,size)=>{const g=mover('Tumble Grove · '+name,'shell0',0,0,0,0,body);g.rotation.order='YXZ'
  const arms=[-1,1].map(s=>{const o=mover('Tumble Grove · '+name+' arm','shell0',0,0,0,0,arm(s,c,hand));o.position.set(s*.205,SH,.03);g.add(o);return o})
  return t=>{const o=pose(W,(t+start)%LOOP,face,sit);g.position.set(o.x,o.y,-o.z);g.rotation.set(o.lean,o.ang,o.roll);g.scale.set(size*(2-o.sq),size*o.sq,size*(2-o.sq));arms[0].rotation.set(-o.l,0,-o.spread);arms[1].rotation.set(-o.r,0,o.spread)}}
 const go=[make('small climber Bop',bop,['#138a86','#4fd0b8'],'#ff9a4a',A,-.65,.35,10.2,1),make('small climber Lully',lully,['#8a48c8','#d078d0'],'#ffd24a',B,-.65,2.3,19.6,1)]
 const step=t=>go.forEach(f=>f(t));step(0);every(step)
}
