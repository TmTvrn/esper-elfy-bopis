// A host in each land that had none, doing that land's own job. They step about, work, and wave back when touched.
// All original little aliens.
import * as T from 'three'
import {ctx,V} from '../core/scene-context.mjs'
import {builder,solid,lit,mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {LANDS} from '../style/lands.mjs'
import {machine} from '../motion/land-machines.mjs'
import {cue} from '../sound/index.mjs'

const INK='#171522'
const model=fn=>{const b=builder();fn(b);const geo=b.done(false),g=new T.Group();if(geo.solid)g.add(new T.Mesh(geo.solid,solid));if(geo.glow)g.add(new T.Mesh(geo.glow,lit));return g}
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}

// [land, level, x, north, way they look (0 south), kind, name, line]
export const HOSTS=[
 ['pipe','0',-19.4,24,1,'fitter','Pipe fitter','One more turn and the goo behaves.'],
 ['tide','0',-32.6,44.4,0,'keeper','Lagoon keeper','I skim the lagoon so the lights can see themselves.'],
 ['orchard','0',30,26,3,'steward','Tumble steward','Shoes off, hops on. I will watch the hoop.'],
 ['dig','0',-18.3,67,1,'usher','Grin usher','This way. I have the lamp, you have the nerve.'],
 ['collect','1',-2,61.8,0,'appraiser','Appraiser','Hmm. A fine one. Turn it to the light.'],
 ['paper','2',-8.8,9.2,0,'folder','Paper folder','Crease twice and it wants to fly.'],
 ['orchard','2',23.8,32.8,3,'gardener','Gardener','Every seed here gets a name before lunch.'],
 // the one on the rail platform, seeing the trains off
 ['yard','0',66.6,11,1,'porter','Platform porter','Mind the lit line. The next one is always worth the wait.'],
]
const SKIN={fitter:'#c9f0d0',keeper:'#9fd8ff',steward:'#ffd9a8',usher:'#d8c4ff',appraiser:'#f4b8cf',folder:'#ffe59a',gardener:'#b8e89a',porter:'#a8e4d8'}

function figure(kind,L){
 const skin=SKIN[kind],coat=L.wall[2],dark=mix(coat,INK,.35),trim=L.metal[0],apron=mix(L.wall[0],'#ffffff',.55)
 const body=model(b=>{
   for(const x of[-.14,.14]){b.ball(.11,x,.07,.03,{c:dark,s:[1,.65,1.35],detail:1});b.cyl(.05,.24,x,.22,0,{c:dark,n:6})}
   b.lathe([[.3,.3],[.33,.46],[.27,.72],[.17,.96],[.1,1]],0,0,0,{c:[dark,coat],n:12})
   b.ring(.318,.019,0,.5,0,{c:trim,rx:PI/2,m:4,n:24});b.chamfer(.3,.34,.05,0,.56,-.28,{c:apron,r:.02})
   // from behind: apron strings crossed over the back and tied in a bow, and a bag for the job on a belt
   for(const q of[-1,1]){b.bar([[q*.12,.965,.08],[q*.1,.9,.18],[0,.74,.275],[-q*.16,.56,.275]],.014,{c:apron,n:4})
     b.bar([[0,.5,.335],[q*.1,.565,.325],[q*.14,.485,.31],[0,.5,.335]],.016,{c:apron,n:4});b.bar([[0,.5,.335],[q*.075,.35,.34]],.013,{c:apron,n:4})}
   b.ball(.026,0,.5,.345,{c:trim,detail:0})
   b.chamfer(.1,.17,.2,-.33,.44,.09,{c:['#7a4526','#a8663a'],r:.03,ry:.2});b.box(.11,.07,.21,-.335,.505,.09,{c:'#8d5a2b',ry:.2,bevel:.01});b.ball(.018,-.395,.47,.08,{c:trim,detail:0})
 })
 const head=model(b=>{
   b.ball(.27,0,.17,0,{c:[mix(skin,INK,.18),skin],detail:2,s:[1.12,.95,1]})
   for(const x of[-.11,.11]){b.ball(.085,x,.22,-.22,{c:'#ffffff',glow:true,detail:1,s:[1,1.1,.5]});b.ball(.042,x,.215,-.265,{c:INK,glow:true,detail:1,s:[1,1.1,.4]});b.ball(.014,x+.015,.235,-.285,{c:'#ffffff',glow:true,detail:0})}
   b.bar([[-.07,.08,-.25],[0,.055,-.265],[.07,.08,-.25]],.012,{c:INK,n:4})
   for(const s of[-1,1]){b.bar([[s*.1,.4,0],[s*.19,.56,0],[s*.25,.6,-.04]],.018,{c:skin,n:5});b.ball(.045,s*.25,.6,-.04,{c:'#ffd54a',glow:true,detail:1})}
   // a cap for the job
   if(kind==='fitter'){b.lathe([[.27,.34],[.22,.44],[0,.48]],0,0,0,{c:trim,n:12})}
   if(kind==='gardener'||kind==='keeper'){b.lathe([[.46,.32],[.24,.38],[.16,.5],[0,.52]],0,0,0,{c:apron,n:14})}
   if(kind==='porter'){b.cyl(.2,.13,0,.44,0,{c:coat,n:12});b.cyl(.24,.025,0,.38,-.03,{c:trim,n:14})}
   if(kind==='usher'){b.cyl(.15,.14,0,.45,0,{c:coat,n:12});b.ring(.155,.015,0,.4,0,{c:trim,rx:PI/2,m:4,n:14})}
   if(kind==='appraiser'){b.ring(.095,.016,.11,.22,-.27,{c:trim,m:5,n:14});b.bar([[.2,.2,-.26],[.27,.0,-.2]],.008,{c:trim,n:4})}
 })
 // an arm hangs from its shoulder, hand at the end; what it holds is drawn at the hand
 const arm=(side,held)=>model(b=>{
   b.ball(.075,0,0,0,{c:coat,detail:1});b.bar([[0,0,0],[side*.08,-.17,-.02],[side*.09,-.34,-.08]],.045,{c:coat,n:6});b.ball(.065,side*.09,-.36,-.09,{c:skin,detail:1})
   held?.(b,side*.09,-.36,-.09)
 })
 const held={
  fitter:(b,x,y,z)=>{b.bar([[x,y+.05,z],[x,y-.36,z-.04]],.028,{c:'#aab4c2',n:6});b.ring(.085,.03,x,y-.43,z-.04,{c:'#aab4c2',arc:tau*.72,m:5,n:12})},
  keeper:(b,x,y,z)=>{b.bar([[x,y+.5,z],[x,y-.34,z-.5]],.018,{c:'#8d5a2b',n:6});b.ring(.17,.016,x,y-.36,z-.66,{c:trim,rx:PI/2,m:4,n:14});b.lathe([[.16,0],[.1,-.1],[0,-.13]],x,y-.36,z-.66,{c:'#9eeee4',n:10})},
  steward:(b,x,y,z)=>{b.ring(.3,.028,x,y-.24,z-.06,{c:'#ff7fb4',m:5,n:20});for(let i=0;i<6;i++){const a=tau*i/6;b.ball(.04,x+.3*cos(a),y-.24+.3*sin(a),z-.06,{c:'#ffd54a',detail:0})}},
  usher:(b,x,y,z)=>{b.bar([[x,y,z],[x,y-.1,z]],.01,{c:trim,n:4});b.cyl(.08,.035,x,y-.11,z,{c:trim,n:8});b.cyl(.065,.15,x,y-.2,z,{c:'#ffdf8a',glow:true,n:8});b.cyl(.085,.035,x,y-.29,z,{c:trim,n:8})},
  appraiser:(b,x,y,z)=>{b.ball(.1,x,y+.1,z,{c:['#7a5cd6','#c9b2ff'],detail:0});b.ball(.03,x+.05,y+.16,z-.06,{c:'#ffffff',glow:true,detail:0})},
  folder:(b,x,y,z)=>{b.tri([x-.1,y,z-.05],[x+.1,y+.02,z-.1],[x,y+.16,z-.08],{c:'#fff4da'});b.tri([x+.1,y+.02,z-.1],[x-.1,y,z-.05],[x,y+.16,z-.08],{c:'#e9dcc0'})},
  porter:(b,x,y,z)=>{b.bar([[x,y+.06,z],[x,y-.34,z-.02]],.016,{c:'#8d5a2b',n:5});b.ring(.11,.02,x,y-.44,z-.02,{c:trim,m:5,n:14});b.cyl(.095,.02,x,y-.44,z-.02,{c:'#6dff8c',glow:true,rx:PI/2,n:14})},
  gardener:(b,x,y,z)=>{b.cyl(.11,.18,x,y-.12,z,{c:['#2f8f74','#58b886'],n:10});b.ring(.08,.016,x,y,z,{c:trim,arc:PI,m:4,n:10});b.bar([[x,y-.14,z-.08],[x,y-.05,z-.27]],.022,{c:'#58b886',n:5});b.ball(.035,x,y-.04,z-.29,{c:trim,detail:0})},
 }[kind]
 return {body,head,left:arm(-1),right:arm(1,held)}
}

// What stands beside them.
function stall(kind,L){
 if(kind==='folder')return model(b=>{const w=L.wall[1];b.chamfer(.9,.05,.5,0,.72,-.52,{c:'#c98f55',r:.015});for(const x of[-.38,.38])for(const z of[-.72,-.34])b.box(.05,.7,.05,x,.35,z,{c:w})
   for(const [x,c] of[[-.28,'#ff8f6b'],[.02,'#fff4da'],[.28,'#6fd6c4']]){b.tri([x-.09,.76,-.46],[x+.09,.76,-.5],[x,.9,-.54],{c});b.tri([x+.09,.76,-.5],[x-.09,.76,-.46],[x,.9,-.54],{c})}})
 if(kind==='gardener')return model(b=>{for(const [x,s,c] of[[-.55,1,'#ffd0ec'],[.6,.75,'#c9b2ff']]){b.lathe([[.1,0],[.16,.22],[.18,.24]],x,0,-.15,{c:L.metal[0],n:10});b.ball(.17*s,x,.34,-.15,{c:['#1c6660','#58b886'],detail:1});b.ball(.06*s,x,.34+.17*s,-.17,{c,detail:0})}})
 if(kind==='fitter')return model(b=>{b.cyl(.09,.62,.6,.31,-.1,{c:L.metal[1],n:10});b.ring(.17,.03,.6,.68,-.1,{c:'#ff6a5c',rx:PI/2,m:5,n:14});b.box(.3,.03,.03,.6,.68,-.1,{c:'#ff6a5c'});b.box(.03,.03,.3,.6,.68,-.1,{c:'#ff6a5c'})})
 if(kind==='porter')return model(b=>{b.cyl(.035,1.25,.62,.62,0,{c:'#1a9196',n:8});b.bar([[.62,1.22,0],[.62,1.28,-.2]],.018,{c:'#f0bd55',n:5});b.lathe([[.1,0],[.08,.05],[.05,.13],[.001,.15]],.62,1.1,-.2,{c:'#f0bd55',n:12});b.ball(.025,.62,1.09,-.2,{c:'#8c3f30',detail:0})})
 return null
}

// How each one works: s is seconds; arms turn about the shoulder (x forward and up, z out to the side).
const JOB={
 fitter:(f,s)=>{f.right.rotation.x=.9+.35*sin(s*3)*Math.max(0,sin(s*.5));f.left.rotation.x=.5},
 keeper:(f,s)=>{f.right.rotation.x=.45+.22*sin(s*1.1);f.right.rotation.y=.45*sin(s*.55);f.left.rotation.x=.3+.15*sin(s*1.1)},
 steward:(f,s)=>{f.right.rotation.x=.5;f.right.rotation.z=.25+.1*sin(s*1.3);f.right.scale.setScalar(1);f.left.rotation.z=-.5-.25*Math.max(0,sin(s*1.7))},
 usher:(f,s)=>{f.right.rotation.x=1.25+.18*sin(s*1.4);f.left.rotation.x=.35;f.left.rotation.z=-.7*ease(sin(s*.6)*2)},
 appraiser:(f,s)=>{const k=ease(sin(s*.8)*1.6+.5);f.right.rotation.x=.6+1.15*k;f.right.rotation.z=-.35*k;f.head.rotation.x=.12*k},
 folder:(f,s)=>{f.right.rotation.x=1+.3*sin(s*4);f.left.rotation.x=1+.3*sin(s*4+2);f.right.rotation.z=-.3;f.left.rotation.z=.3;f.head.rotation.x=.18},
 // every forty seconds a train leaves: the flag goes up and they see it off
 porter:(f,s)=>{const go=s%40,k=ease(go*2)*ease((6-go)*2);f.right.rotation.x=.25+.2*k;f.right.rotation.z=.1+(2.3+.35*sin(s*7))*k;f.left.rotation.x=.3*(1-k);f.head.rotation.y=-.7*k},
 gardener:(f,s)=>{const k=ease(sin(s*.9)*2);f.right.rotation.x=.75+.35*k;f.right.rotation.z=.15;f.left.rotation.x=.2},
}
// they walk a few steps to the side and back; the ones at a table stay
const STEPS={fitter:0,keeper:.7,steward:.5,usher:.6,appraiser:.35,folder:0,gardener:.8,porter:0}

export function hosts(){
 const water=new T.InstancedMesh(new T.IcosahedronGeometry(.022,0),new T.MeshBasicMaterial({color:'#9fe4ff'}),8)
 HOSTS.forEach(([land,level,x,z,way,kind,name,line],n)=>machine('host '+kind,level,()=>{
   const L=LANDS[land],y=ctx.D.levels[level]+.05,face=way*PI/2,G=new T.Group(),f=figure(kind,L),me=new T.Group()
   f.head.position.y=.98;f.left.position.set(-.21,.86,0);f.right.position.set(.21,.86,0)
   me.add(f.body,f.head,f.left,f.right);G.add(me);const s0=stall(kind,L);if(s0)G.add(s0)
   G.position.copy(V(x,y,z));G.rotation.y=face;G.name='host '+kind
   G.traverse(o=>{o.userData.moving=true});ctx.group('moves'+level).add(G)
   let drops=null
   if(kind==='gardener'){drops=water.clone();drops.userData.moving=true;drops.frustumCulled=false;me.add(drops)}
   let hello=-9,now=0
   ;(ctx.touchables??=[]).push({name,verb:'Say hello',level,x,y,z,r:.9,h:1.6,mesh:G,act:()=>{hello=now;return {title:name,text:line}}})
   // the bell beside them: ring it and they answer
   if(kind==='porter')ctx.touchables.push({name:'Platform bell',verb:'Ring it',level,x:x-.0,y,z:z-.62,r:.35,h:1.5,mesh:G,act:()=>{hello=now;cue('bell');return {title:'Platform bell',text:'Ting! The porter looks round and waves.'}}})
   const M=new T.Matrix4(),walk=STEPS[kind]
   return (t,view)=>{
     now=t;const s=t+n*3.7,wave=t-hello<2.6&&t>=hello
     // out, stop, back, stop
     const c=(s/14)%1,at=c<.2?ease(c/.2):c<.5?1:c<.7?1-ease((c-.5)/.2):0,moving=walk&&((c<.2)||(c>.5&&c<.7))
     me.position.x=walk*at;me.position.y=moving?.035*Math.abs(sin(s*7)):0
     me.rotation.y=moving?(c<.5?PI/2:-PI/2):0
     f.head.rotation.set(0,.3*sin(s*.43)*sin(s*.17),0);f.left.rotation.set(0,0,-.1);f.right.rotation.set(0,0,.1)
     f.body.position.y=.008*sin(s*1.9)
     if(moving){f.left.rotation.x=.4*sin(s*7);f.right.rotation.x=kind==='usher'?1.2:-.4*sin(s*7)}else JOB[kind](f,s)
     if(wave){
       const k=ease((t-hello)*4)*ease((2.6-(t-hello))*4);me.rotation.y=0
       f.left.rotation.set(0,0,-.1-(2.45+.4*sin(t*11))*k);f.head.rotation.set(-.08*k,0,.1*sin(t*5.5)*k)
     }
     if(drops){drops.visible=!moving&&!wave&&sin(s*.9)>.45
       if(drops.visible){for(let i=0;i<8;i++){const u=(t*1.6+i/8)%1;drops.setMatrixAt(i,M.makeTranslation(.33+.03*sin(i*9),.66-.55*u*u,.5+.16*u))}drops.instanceMatrix.needsUpdate=true}}
   }
 },[x,z,40]))
}
