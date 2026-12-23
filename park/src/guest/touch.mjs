// The little things answer. While you walk, the nearest touchable thing ahead offers one action: E, or a tap.
// What is touchable is read from what the plan built: every prop batch whose name belongs to a family below
// (and P.signs for any words on a label). Nothing is listed by place.
// Nothing built is ever written to. To move a thing, its batch is swapped for a copy that lacks that one
// instance, a single copy swings, and then the batch comes back. At most three things move at once.
//
// touch({ctx,cam,world,work,ready,walking,moving,look,aim,dirty})   call once; does nothing under ?still
//
// With a walk or a shift running, the walker owns the E key:
//   study.work.player?.()  {l,x,y,z,yaw} of the visitor, y the floor under them (null: use the camera)
//   study.touch.act()      do what the prompt offers; true if something answered
//   study.touch.seated     the seat, {x,y,z,turn} in scene coordinates and radians, or null
// On a plain walk play/index.mjs reads it: the camera stays at x,y,z and the walker's mouse still turns the head.
import {LANDS} from '../style/lands.mjs'
import * as T from 'three'
import {builder,solid,lit,glass} from '../core/prop-kit.mjs'
import {FIGURES} from '../../assets/figures.bin.mjs'
import {cue} from '../sound/index.mjs'
import {sing} from '../outdoors/geode-gate.mjs'

const REACH=2.2,AHEAD=Math.cos(1.1),CELL=3,MOST=3,EYE=1.6
const WALK=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'])

// ---- one friendly line from each of the fifty ----
export const LINES={
 nova_twinkle:'You made it. I saved you a sparkle.',pluvia_grey:'A little rain never spoiled a good walk.',vitreel:'Look through me. The view is lovely from here.',
 puffpet:'Soft landing guaranteed. Mostly.',trunkle:'I keep spare things. Ask me anything small.',bow_spectra:'Every color is welcome at this stop.',
 lullabane:'Rest a while. The wheel will wait.',lanterngrin:'Mind the step. I will hold the light.',orbitot:'Round again? I never get tired of it.',
 periscout:'I can see your bay from up here.',buzzglow:'Charged up and glad to see you.',crinkleton:'Fold carefully and nothing gets lost.',
 scoreblaze:'New high score for showing up!',tidebauble:'The water is in a good mood today.',isolde_coldfire:'Warm hands, cool head. That is the trick.',
 countess_driftbell:'Charmed. Do stay for the chimes.',snorkmaw:'I only look hungry. Well, partly.',drizzle_bead:'One drop at a time fills the whole fountain.',
 dahl_ironbloom:'Good work grows slowly. So do good flowers.',hush_behind:'Shh. I am right here if you need me.',sporelight_drifter:'Follow the glow if you are lost.',
 thornwail:'Prickly outside. Very kind in the middle.',boggleflop:'I meant to fall over like that.',chalkfiend:'I drew you a door. Do not try it.',
 quillbreach:'Write it down before it floats away.',drainspout:'Everything finds its way out eventually.',brine:'Salt and patience, friend.',
 polyp:'I have been waving for ages. Hello!',lagoon:'Calm water, clear thoughts.',geyser:'Any moment now. Any moment...',puddle:'Jump in. I do not mind.',
 wrack:'The tide brought me. I like it here.',plasmo:'Feeling bright? Me too.',shardling:'Small piece, big sparkle.',vug:'The best bits are on the inside.',
 big_compact:'Looking well today, if I say so.',big_windup:'One more turn and I am off again.',big_crayons:'Pick any color. Stay outside the lines.',
 big_rail:'All aboard for nowhere in a hurry.',big_harp:'Something dear is safe in here.',big_gloop:'One star for you, freshly pressed.',
 big_drums:'Knock it down and we build it better.',big_tread:'Big steps start the same as little ones.',big_skate:'Roll gently. Wave often.',
 big_oven:'Something warm is nearly ready.',wander_stage:'The next show starts when you do.',sighing_arch:'Walk under me and let a worry go.',
 the_forgotten:'You noticed me. Thank you.',hushery:'Quiet is something I can share.',ollo:'Ollo! That means welcome.'}
const SLUGS=FIGURES.map(f=>f.slug).sort((a,b)=>b.length-a.length),NAMES=Object.fromEntries(FIGURES.map(f=>[f.slug,f.name]))
const figure=n=>n.startsWith('fig_')?SLUGS.find(s=>n===`fig_${s}`||n.startsWith(`fig_${s}_`)):null

// ---- families: [pattern on the prop's name, what it is, its name, what E does, crew only] ----
const FAMILIES=[
 [/^(bin1?_|bin1?_out)/,'bin','Trash can','Drop a wrapper'],
 [/^water_/,'water','Drinking fountain','Run the water'],
 [/^wash_/,'wash','Wash station','Wash your hands'],
 [/^tray_/,'tray','Tray return','Return a tray'],
 [/^clock_/,'clock','Park clock','Hear the time'],
 [/^map_/,'map','Park map','Read the map'],
 [/^bell_/,'bell','Hand bell','Ring it'],
 [/^songstone/,'song','Singing stone','Set it ringing'],
 [/^stamp_/,'stamp','Stamp post','Stamp your passport'],
 [/^stamparm_/,'stamparm','',''], // silent: the moving half of a stamp post
 [/^(bench_|perch_|sofa|beanbag|picnic_)/,'seat','Bench','Sit'],
 [/^(scope|lookout|spyglass)/,'scope','Lookout scope','Hold to look'],
 [/^(vending|vend_|capsule|gacha)/,'capsule','Capsule machine','Get a capsule'],
 [/^(planter|plant_)/,'planter','Planter','Rustle the leaves'],
 [/^fig_/,'fig','','Say hello'],
 [/^(plinth_|case_|dome_|podium)/,'label','Display label','Read the card'],
 [/^radio/,'radio','Crew radios','Check a radio',true],
 [/^(cleancart|mopset|cleankit)/,'kit','Cleaning kit','Check the kit',true],
 [/^(aed_|safety_|firstaid)/,'aid','First-aid cabinet','Check the seal'],
 [/^cart_?wash/,'cartwash','Cart wash','Rinse a wheel',true]]
const SEATS={perch:['Perch',1.12],sofa:['Sofa',.92],beanbag:['Beanbag',.82],picnic:['Picnic table',1.02],bench:['Bench',.98]}

// ---- small parts, built like any prop: front is -z in the builder, +z in the scene ----
const made=new Map()
function part(key,build){
 if(!made.has(key)){const b=builder();build(b);made.set(key,b.done(false))}
 const g=new T.Group(),geo=made.get(key),white=new T.Color('#ffffff')
 for(const [kind,mat] of [['solid',solid],['glow',lit],['glass',glass]])if(geo[kind]){
   const im=new T.InstancedMesh(geo[kind],mat,1);im.setMatrixAt(0,new T.Matrix4());im.setColorAt(0,white);im.frustumCulled=false;g.add(im)}
 return g
}
const at=(o,x,y,z)=>(o.position.set(x,y,z),o)
const P=['#ff8f6b','#ffd166','#6fd6c4','#9b7ede','#f06ca8','#8ccf5c','#79b8ff','#fff1cc'],INK='#2b2740',WATER='#8fe4f5'
const drop=(b,r,c,o={})=>b.ball(r,0,0,0,{c,detail:0,...o})
const creature=()=>part('creature',b=>{
 b.ball(.085,0,0,0,{c:P[3],detail:1,s:[1,.85,.9]})
 for(const [x,y] of [[-.052,.085],[0,.115],[.052,.085]]){b.bar([[x*.5,.04,0],[x,y,-.02]],.008,{c:P[3],n:4,seg:3});b.ball(.024,x,y,-.022,{c:'#fff8e8',detail:1});b.ball(.011,x,y,-.043,{c:INK,detail:0})}
 b.ball(.014,0,.005,-.082,{c:INK,detail:0,s:[1.6,.6,.6]});for(const s of[-1,1])b.ball(.03,s*.065,-.035,-.04,{c:P[4],detail:0})
})

// Twenty-four tiny prizes, about 12 cm, standing on y=0.
const ring=(b,r,t,y,c,o={})=>b.ring(r,t,0,y,0,{c,m:4,n:10,...o})
const PRIZES=[
 ['Tin moon',b=>{for(let i=0;i<7;i++){const a=.8+i*.68;b.ball(.018+.012*Math.sin(i/6*Math.PI),.045*Math.cos(a),.06+.045*Math.sin(a),0,{c:P[1],detail:0})}}],
 ['Ring of rings',b=>{ring(b,.045,.01,.055,P[2]);ring(b,.03,.008,.055,P[4],{ry:1.57})}],
 ['Spinning top',b=>{b.lathe([[.001,0],[.05,.055],[.012,.075],[.01,.11],[.001,.112]],0,0,0,{c:P[4],n:10});ring(b,.05,.006,.055,P[1],{rx:Math.PI/2})}],
 ['Lucky cube',b=>{b.chamfer(.08,.08,.08,0,.04,0,{c:P[7],r:.014});for(const [x,y] of[[-.02,.06],[0,.04],[.02,.02]])b.ball(.008,x,y,-.042,{c:INK,detail:0})}],
 ['Pocket bell',b=>{b.lathe([[.05,0],[.04,.02],[.03,.065],[.001,.085]],0,0,0,{c:P[1],n:10});b.ball(.014,0,.095,0,{c:P[0],detail:0})}],
 ['Marble world',b=>{b.cyl(.035,.015,0,.008,0,{c:INK,n:8});b.ball(.045,0,.06,0,{c:P[6],detail:1});ring(b,.065,.006,.06,P[1],{rx:1.25})}],
 ['Pop rocket',b=>{b.lathe([[.02,.02],[.032,.05],[.025,.1],[.001,.13]],0,0,0,{c:P[7],n:8});for(const s of[-1,1])b.box(.02,.04,.01,s*.035,.025,0,{c:P[0],rz:s*.5});b.ball(.012,0,.075,-.03,{c:P[6],detail:0})}],
 ['Paper skiff',b=>{b.chamfer(.11,.03,.045,0,.015,0,{c:P[0],r:.01});b.box(.006,.09,.006,0,.07,0,{c:INK});b.tri([.004,.11,0],[.05,.05,0],[.004,.045,0],{c:P[7]});b.tri([.004,.11,0],[.004,.045,0],[.05,.05,0],{c:P[7]})}],
 ['Dot cap',b=>{b.cyl(.02,.05,0,.025,0,{c:P[7],n:8});b.lathe([[.055,.045],[.045,.075],[.001,.095]],0,0,0,{c:P[4],n:10});for(const x of[-.02,.022])b.ball(.01,x,.082,-.022,{c:P[7],detail:0})}],
 ['Sea gem',b=>{b.lathe([[.001,0],[.05,.06],[.03,.095],[.001,.1]],0,0,0,{c:P[2],n:6})}],
 ['Tiny key',b=>{ring(b,.025,.009,.095,P[1]);b.box(.014,.07,.012,0,.035,0,{c:P[1]});for(const y of[.008,.03])b.box(.026,.012,.012,.018,y,0,{c:P[1]})}],
 ['Three-note whistle',b=>{for(let i=0;i<3;i++)b.cyl(.014,.055+i*.025,-.03+i*.03,(.055+i*.025)/2,0,{c:P[[2,6,3][i]],n:7})}],
 ['Little cup',b=>{b.lathe([[.001,0],[.03,.005],[.012,.02],[.012,.045],[.045,.06],[.05,.1],[.043,.1]],0,0,0,{c:P[1],n:10})}],
 ['Party cone',b=>{b.lathe([[.055,0],[.001,.12]],0,0,0,{c:P[3],n:10});b.ball(.015,0,.125,0,{c:P[1],detail:0});ring(b,.04,.006,.035,P[7],{rx:Math.PI/2})}],
 ['Leaf charm',b=>{b.ball(.05,0,.065,0,{c:P[5],detail:1,s:[.62,1,.18]});b.box(.007,.09,.008,0,.055,-.008,{c:INK});b.box(.008,.03,.008,0,.01,0,{c:P[5]})}],
 ['Three-eyed pal',b=>{b.ball(.045,0,.045,0,{c:P[5],detail:1});for(const x of[-.025,0,.025]){b.ball(.012,x,.07+(x?0:.012),-.038,{c:P[7],detail:0});b.ball(.006,x,.07+(x?0:.012),-.05,{c:INK,detail:0})}}],
 ['Curl shell',b=>{for(let i=0;i<9;i++){const a=i*.72,r=.05-i*.005;b.ball(.028-i*.0022,r*Math.cos(a),.06+r*Math.sin(a),0,{c:P[i%2?0:7],detail:0})}}],
 ['Comet',b=>{b.ball(.032,.025,.075,0,{c:P[1],detail:1});for(let i=1;i<5;i++)b.ball(.024-i*.004,.025-i*.022,.075-i*.015,0,{c:P[0],detail:0})}],
 ['Toy drum',b=>{b.cyl(.048,.065,0,.04,0,{c:P[0],n:10});for(const y of[.008,.072])ring(b,.048,.006,y,P[1],{rx:Math.PI/2});b.cyl(.043,.004,0,.076,0,{c:P[7],n:10})}],
 ['Sky kite',b=>{const q=[[0,.125,0],[.045,.08,0],[0,.02,0],[-.045,.08,0]];for(const [i,c] of[[1,P[6]],[2,P[4]]]){b.tri(q[0],q[i],q[i+1],{c});b.tri(q[0],q[i+1],q[i],{c})}b.ball(.01,.012,.008,0,{c:P[1],detail:0})}],
 ['Glow lantern',b=>{for(const y of[.008,.092])b.cyl(.032,.016,0,y,0,{c:INK,n:8});b.cyl(.04,.068,0,.05,0,{c:'#ffe29a',n:8,glow:true});ring(b,.022,.005,.115,INK)}],
 ['Mini wheel',b=>{ring(b,.05,.008,.07,P[3]);for(let i=0;i<3;i++)b.box(.098,.006,.006,0,.07,0,{c:P[7],rz:i*1.047});for(let i=0;i<6;i++)b.ball(.012,.05*Math.cos(i*1.047),.07+.05*Math.sin(i*1.047),0,{c:P[i],detail:0});for(const s of[-1,1])b.box(.012,.075,.012,s*.022,.035,.012,{c:INK,rz:s*.5})}],
 ['Nest of seeds',b=>{ring(b,.04,.016,.016,'#c98a4a',{rx:Math.PI/2});for(const [x,z,i] of[[-.018,0,2],[.018,-.008,4],[0,.018,1]])b.ball(.02,x,.035,z,{c:P[i],detail:0})}],
 ['Star badge',b=>{b.cyl(.012,.02,0,.01,0,{c:INK,n:6});for(let i=0;i<5;i++){const a=i*1.2566,p=(r,d)=>[r*Math.sin(a+d),.07+r*Math.cos(a+d),0],t=p(.06,0),l=p(.025,-.63),r=p(.025,.63),c=[0,.07,-.014];for(const f of[[c,t,l],[c,r,t],[t,c,l],[t,r,c]])b.tri(...f,{c:P[1]})}}]]
export const PRIZE_NAMES=PRIZES.map(p=>p[0])

// ---- the page part ----
const CSS=`#touch{position:fixed;left:50%;bottom:134px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;width:min(92vw,420px);pointer-events:none;z-index:6;font:600 14px system-ui,sans-serif;color:#fff8e8;text-align:center}
#touch button,#touch .say{pointer-events:auto;background:#142039ee;border:1px solid #fff5;border-radius:10px;color:inherit;font:inherit}
#touch button{display:flex;align-items:center;gap:9px;padding:9px 14px;cursor:pointer;touch-action:none;user-select:none}
#touch button:hover{background:#304561}#touch button:focus-visible{outline:3px solid #ffda85;outline-offset:2px}
#touch kbd{background:#ffda85;color:#141e36;border-radius:5px;padding:2px 8px;font:bold 13px system-ui}
#touch .say{padding:8px 14px;font-weight:500}#touch .say b{font:bold 16px Georgia,serif;display:block;letter-spacing:0}#touch [hidden]{display:none}
body.working #touch{bottom:230px}body.clean #touch{bottom:24px}body.paused #touch{display:none}`

export function touch({ctx,cam,world,work,ready,walking,moving,look,aim,dirty}){
 if(/[?&]still\b/.test(location.search))return
 const style=document.createElement('style');style.textContent=CSS;document.head.append(style)
 const root=document.createElement('div');root.id='touch'
 root.innerHTML='<div class="say" role="status" hidden></div><button type="button" hidden><kbd>E</kbd><span></span></button>'
 document.body.append(root)
 const say=root.firstChild,btn=root.lastChild,text=btn.lastChild
 const things=[],grid=new Map(),running=[],gone=new Map()
 let near=null,sat=null,zoom=null,held=false,raf=0,sayUntil=0,prize=Math.random()*24|0

 // ---- reading what was built ----
 const crewRoom=/CREW|WORK|BRIEF|CAFE|PLAY|PERF/
 const inPoly=(Q,x,z)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const [ax,az]=Q[i],[bx,bz]=Q[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)c=!c}return c}
 const crewArea=(x,z,l)=>l==='B'||(ctx.P.lands||[]).some(a=>a.land==='crew'&&String(a.level)===l&&a.outline&&inPoly(a.outline,x,z))
   ||Object.values(ctx.P.rooms||{}).some(r=>String(r.level)===l&&crewRoom.test(r.p)&&x>=r.b[0]&&x<=r.b[0]+r.b[2]&&z>=r.b[1]&&z<=r.b[1]+r.b[3])
 function levelOf(o){for(;o;o=o.parent)for(const [k,g] of Object.entries(ctx.groups))if(g===o)return k.at(-1);return ''}
 function build(){
   world.updateMatrixWorld(true)
   const seen=new Map(),m=new T.Matrix4(),p=new T.Vector3()
   world.traverse(o=>{
     if(!o.isInstancedMesh||!o.name||o.userData.touch)return
     const family=FAMILIES.find(f=>f[0].test(o.name));if(!family)return
     if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
     for(let i=0;i<o.count;i++){
       o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);if(!m.determinant())continue
       p.setFromMatrixPosition(m)
       const key=`${o.name}|${p.x.toFixed(2)}|${p.y.toFixed(2)}|${p.z.toFixed(2)}`
       let t=seen.get(key)
       if(!t){const [,kind,name,verb,crewOnly]=family
         t={kind,name,verb,crewOnly,prop:o.name,parts:[],matrix:m.clone(),inverse:m.clone().invert(),local:new T.Box3(),level:levelOf(o)};seen.set(key,t)}
       t.parts.push([o,i]);t.local.union(o.geometry.boundingBox)
     }
   })
   const all=[...seen.values()]
   for(const t of all){t.box=t.local.clone().applyMatrix4(t.matrix);t.mid=t.box.getCenter(new T.Vector3());t.pos=new T.Vector3().setFromMatrixPosition(t.matrix)}
   const arms=all.filter(t=>t.kind==='stamparm')
   for(const t of arms){t.silent=true;const post=all.find(q=>q.kind==='stamp'&&q.pos.distanceTo(t.pos)<.1);if(post)post.arm=t}
   const figs=all.filter(t=>t.kind==='fig')
   for(const t of figs){const s=figure(t.prop);t.slug=s;t.name=NAMES[s]||'Friend'}
   for(const t of all){
     if(t.crewOnly&&!crewArea(t.pos.x,-t.pos.z,t.level))continue
     if(t.kind==='aid'){t.crew=crewArea(t.pos.x,-t.pos.z,t.level);if(!t.crew)t.verb='Have a look'} // guests may peek
     if(t.kind==='seat'){const k=Object.keys(SEATS).find(k=>t.prop.startsWith(k))||'bench';[t.name,t.eye]=SEATS[k]}
     if(t.kind==='label'){
       // who stands here; a figure on an open stand speaks for itself, so the stand stays silent
       const on=figs.filter(f=>Math.hypot(f.pos.x-t.pos.x,f.pos.z-t.pos.z)<1.1&&f.pos.y>t.pos.y+.15&&f.pos.y<t.pos.y+2)
       const sign=(ctx.P.signs||[]).find(q=>q.kind==='name'&&q.text&&Math.hypot(q.x-t.pos.x,q.z+t.pos.z)<1.3&&String(q.level)===t.level)
       const open=/^(plinth_|podium)/.test(t.prop)
       if(open&&on.length)continue
       if(!on.length&&!sign)continue
       if(!open)for(const f of on)f.silent=true
       t.name=sign?.text||on.map(f=>f.name).join(', ')
       t.words=on.length?on.map(f=>f.name).join(', '):'';t.title=t.prop.startsWith('case_')?'Display case':t.prop.startsWith('dome_')?'Glass dome':'Plinth'
     }
     things.push(t)
   }
   // Things that are not kit props say so themselves: ctx.touchable({name,verb,level,x,y,z,r,h,mesh,act}), act gives {title,text}.
   for(const q of ctx.touchables||[]){const box=new T.Box3(new T.Vector3(q.x-q.r,q.y,-q.z-q.r),new T.Vector3(q.x+q.r,q.y+q.h,-q.z+q.r)),mid=box.getCenter(new T.Vector3())
     things.push({kind:'own',name:q.name,verb:q.verb,prop:q.name,level:String(q.level),parts:[[q.mesh]],local:box.clone(),matrix:new T.Matrix4(),box,mid,pos:mid.clone(),act:q.act,aim:q.aim})}
   for(const t of things){
     if(t.silent)continue
     const b=t.box
     for(let x=Math.floor((b.min.x-REACH)/CELL);x<=Math.floor((b.max.x+REACH)/CELL);x++)
       for(let z=Math.floor((b.min.z-REACH)/CELL);z<=Math.floor((b.max.z+REACH)/CELL);z++){
         const k=x+','+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t)}
   }
 }

 // ---- where the visitor is, and what is in reach ----
 const eye=new T.Vector3(),gaze=new T.Vector3(),line=new T.Vector3(),q=new T.Vector3()
 const player=()=>work?.player?.()||null
 const walked=()=>!!player()||document.body.classList.contains('working') // then E belongs to the walker
 const shown=o=>{for(o=o.parent;o;o=o.parent)if(!o.visible)return false;return true}
 function find(){
   const p=player();let floor
   if(p){eye.set(p.x,p.y+EYE,-p.z);gaze.set(Math.sin(p.yaw),0,-Math.cos(p.yaw));floor=p.y}
   else{cam.getWorldDirection(gaze);eye.copy(cam.position)}
   const flat=Math.hypot(gaze.x,gaze.z);if(flat<.2)return null
   const low=p?floor-.4:eye.y-1.9,high=p?floor+1.9:eye.y+.5
   let best=null,score=1e9
   for(const t of grid.get(Math.floor(eye.x/CELL)+','+Math.floor(eye.z/CELL))||[]){
     const b=t.box
     if(b.max.y<low||b.min.y>high||!shown(t.parts[0][0]))continue
     if(t.kind==='seat'&&work?.on&&!work.strolling)continue // a shift places its own camera
     b.clampPoint(eye,q);const d=Math.hypot(q.x-eye.x,q.z-eye.z);if(d>REACH)continue
     // ahead means the nearest point or the middle lies within about 63 degrees of the gaze
     const cos=Math.max(...[q,t.mid].map(v=>{const x=v.x-eye.x,z=v.z-eye.z,n=Math.hypot(x,z);return n<.05?1:(x*gaze.x+z*gaze.z)/(n*flat)}))
     if(cos<AHEAD)continue
     let s=d+(1-cos)*1.5+Math.hypot(t.mid.x-eye.x,t.mid.z-eye.z)*.1
     if(t.aim){cam.getWorldDirection(line);const v=q.copy(t.mid).sub(cam.position).normalize();s=.6+(1-v.dot(line))*20} // several within reach, one over the other: the one you look at
     if(s<score){score=s;best=t}
   }
   return best
 }
 // A running shift comes first: stay quiet whenever its own E would do something.
 function gameWants(){
   if(!document.body.classList.contains('working'))return false
   if(document.body.classList.contains('paused')||document.querySelector('#shift .act')?.textContent)return true // its own prompt is up
   const s=work?.shift;if(!s||s.done)return false
   if(s.choice||s.busy||s.ride||s.hand)return true
   const me=s.me,g=s.guide(),by=(l,p,r=1.4)=>p&&l===me.l&&Math.hypot(me.x-p[0],me.z-p[1])<r
   return !!(g.at&&by(g.at.l,g.at.stand))||!!(g.link&&by(me.l,g.link.stops[me.l]))||s.world.links.some(k=>by(me.l,k.stops[me.l]))||(!s.cart.held&&!s.hand&&by(s.cart.l,[s.cart.x,s.cart.z],1.6))
 }
 const dialog=()=>document.querySelector('dialog[open]') // the opening card, the map, the places list
 const usable=()=>!dialog()&&(!!player()||!!work?.on||walking())
 function prompt(label){
   btn.hidden=!label
   if(label&&text.textContent!==label)text.textContent=label
 }
 function check(){
   const now=performance.now()
   if(sayUntil&&now>sayUntil){say.hidden=true;sayUntil=0}
   if(sat){ // a new viewpoint or a walker takes the camera away: just forget the seat
     const p=sat.walker&&player()
     if(cam.position.distanceTo(sat.seat)>.05||sat.walker&&!p)sat=null // a new view, or the walk ended
     else if(p&&Math.hypot(p.x-sat.from.x,p.z-sat.from.z)>.3)return stand() // walked off with a stick
     else return prompt('Stand up')
   }
   if(zoom)return
   near=usable()&&!gameWants()?find():null
   prompt(near?`${near.name} · ${near.verb}`:'')
 }
 function card(title,words,secs=4){
   say.textContent='';const b=document.createElement('b');b.textContent=title;say.append(b,words);say.hidden=false;sayUntil=performance.now()+secs*1000
 }

 // ---- moving a thing without touching what was built ----
 function standIn(mesh){
   const g=gone.get(mesh)
   if(g.stand){g.stand.removeFromParent();g.stand.dispose()}
   const keep=[...Array(mesh.count).keys()].filter(i=>!g.set.has(i)),im=new T.InstancedMesh(mesh.geometry,mesh.material,Math.max(1,keep.length)),m=new T.Matrix4(),c=new T.Color()
   keep.forEach((j,i)=>{mesh.getMatrixAt(j,m);im.setMatrixAt(i,m);if(mesh.instanceColor){mesh.getColorAt(j,c);im.setColorAt(i,c)}})
   im.count=keep.length;im.name=mesh.name;im.userData={touch:true};im.position.copy(mesh.position);im.quaternion.copy(mesh.quaternion);im.scale.copy(mesh.scale);im.renderOrder=mesh.renderOrder
   mesh.parent.add(im);im.updateMatrixWorld(true);g.stand=im
 }
 // A single copy of the thing, standing exactly where it was, inside a group that moves.
 function lift(t){
   const copy=new T.Group(),m=new T.Matrix4(),c=new T.Color()
   for(const [mesh,i] of t.parts){
     const im=new T.InstancedMesh(mesh.geometry,mesh.material,1);mesh.getMatrixAt(i,m);m.premultiply(mesh.matrixWorld).premultiply(t.inverse);im.setMatrixAt(0,m)
     c.set('#ffffff');if(mesh.instanceColor)mesh.getColorAt(i,c);im.setColorAt(0,c);im.frustumCulled=false;im.userData.touch=true;copy.add(im)
     if(!gone.has(mesh))gone.set(mesh,{set:new Set(),was:mesh.visible,stand:null})
     gone.get(mesh).set.add(i)
   }
   for(const [mesh] of t.parts){standIn(mesh);mesh.visible=false}
   return copy
 }
 function putBack(t){
   for(const [mesh,i] of t.parts){
     const g=gone.get(mesh);if(!g)continue
     g.set.delete(i)
     if(g.set.size){standIn(mesh);continue}
     g.stand.removeFromParent();g.stand.dispose();mesh.visible=g.was;gone.delete(mesh)
   }
 }
 // run(t, seconds, (stage, copy) => frame(k 0..1, seconds)): the stage sits in the thing's own space.
 function run(t,secs,setup,copy=false){
   if(!moving()||running.some(a=>a.t===t))return
   if(running.length>=MOST)end(running[0])
   const stage=new T.Group();stage.userData.touch=true;t.matrix.decompose(stage.position,stage.quaternion,stage.scale);world.add(stage)
   const body=copy?lift(t):null;if(body)stage.add(body)
   const a={t,stage,body,secs,from:performance.now()};a.frame=setup(stage,body);running.push(a);a.frame(0,0)
   dirty();if(!raf)raf=requestAnimationFrame(step)
 }
 function end(a){
   running.splice(running.indexOf(a),1);a.stage.removeFromParent()
   a.stage.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
   if(a.body)putBack(a.t)
   dirty()
 }
 function step(){
   const now=performance.now()
   for(const a of [...running]){const s=Math.max(0,(now-a.from)/1000);if(s>=a.secs)end(a);else a.frame(s/a.secs,s)}
   dirty();raf=running.length?requestAnimationFrame(step):0
 }
 const sin=Math.sin,PI=Math.PI,ease=k=>k<=0?0:k>=1?1:k*k*(3-2*k),swell=(k,a=.12,b=.82)=>Math.min(ease(k/a),ease((1-k)/(1-b)))

 // ---- what each family does ----
 const ACT={
   own(t){const said=t.act();if(said)card(said.title,said.text,4)},
   bin(t){cue('tap_thud');card(t.name,'In it goes. Thank you.',3)
     run(t,1.6,(stage,body)=>{
       const y=t.local.max.y*.74,ray=new T.Raycaster(),from=new T.Vector3(0,y,t.local.max.z+1).applyMatrix4(t.matrix),dir=new T.Vector3(0,0,-1).transformDirection(t.matrix)
       stage.updateMatrixWorld(true);ray.set(from,dir);const hit=ray.intersectObjects(body.children,false)[0]
       const z=(hit?t.local.max.z+1-hit.distance/stage.scale.z:t.local.max.z)+.012
       const flap=new T.Group();at(flap,0,y+.07,z);flap.add(part('flap',b=>{b.chamfer(.26,.13,.016,0,-.065,0,{c:'#4a4368',r:.006});b.box(.2,.012,.01,0,-.11,-.012,{c:P[1]})}))
       const wrap=part('wrapper',b=>{drop(b,.055,P[4],{s:[1,.6,.8]});for(const s of[-1,1])b.box(.035,.045,.01,s*.066,0,0,{c:P[1],rz:s*.5})});stage.add(flap,wrap)
       return (k,s)=>{const f=ease(s/.55);at(wrap,0,y+.36-f*f*.38,z+.14-f*.17);wrap.rotation.set(s*5,s*3,0);wrap.visible=s<.55
         flap.rotation.x=s<.3?0:.95*sin(Math.min(1,(s-.3)/.5)*PI)+(s>.8?.18*sin((s-.8)*16)*Math.max(0,1.5-s):0)
         body.rotation.z=s>.5&&s<1.1?.025*sin((s-.5)*22)*(1.1-s):0}
     },true)},
   water(t){cue('tap_pour');card(t.name,'Cold, clear and free.',3)
     run(t,3,stage=>{
       const x=.37,curve=new T.QuadraticBezierCurve3(new T.Vector3(x,1.07,-.05),new T.Vector3(x,1.28,.04),new T.Vector3(x,.95,.12))
       const jet=new T.Mesh(new T.TubeGeometry(curve,14,.012,5),new T.MeshBasicMaterial({color:'#c9f6ff',transparent:true,opacity:.75}));stage.add(jet)
       const drops=Array.from({length:9},()=>part('drop',b=>drop(b,.018,WATER,{glow:true})));stage.add(...drops)
       return (k,s)=>{const w=swell(k,.08,.9);jet.geometry.setDrawRange(0,Math.floor(Math.min(1,s/.2)*14)*30);jet.visible=k<.92
         drops.forEach((d,i)=>{const u=(s*2.2+i/9)%1;curve.getPoint(u,d.position);d.position.x+=sin(i*7)*.008;d.scale.setScalar(Math.max(.001,w*(.6+.5*u)))})}
     })},
   wash(t){cue('tap_foam');card(t.name,'Lather, rinse, shake. Fresh hands.',3.5)
     run(t,3.2,stage=>{
       const drops=Array.from({length:8},()=>part('drop',b=>drop(b,.018,WATER,{glow:true})))
       const foam=Array.from({length:12},()=>part('foam',b=>drop(b,.035,'#ffffff',{detail:1})));stage.add(...drops,...foam)
       return (k,s)=>{const w=swell(k,.08,.85)
         drops.forEach((d,i)=>{const u=(s*2.6+i/8)%1;at(d,.4+sin(i*9)*.006,1.04-u*u*.27,0);d.scale.set(w*.7+.001,w*1.5+.001,w*.7+.001)})
         foam.forEach((f,i)=>{const a=i*2.4,r=.05+(i%3)*.035,g=swell((k-i*.025)/(1-i*.025),.3,.7);at(f,.4+r*Math.cos(a),.8+(i%4)*.018+k*.05*(i%2),.03+r*sin(a)*.6);f.scale.setScalar(Math.max(.001,g*(.5+(i%3)*.3)))})}
     })},
   tray(t){cue('tap_slide');card(t.name,'Racked. The crew will take it from here.',3)
     run(t,2.2,stage=>{
       const tray=part('tray',b=>{b.chamfer(.6,.026,.44,0,0,0,{c:P[0],r:.008});for(const s of[-1,1])b.chamfer(.6,.03,.024,0,.02,s*.21,{c:P[7],r:.007});b.cyl(.045,.09,-.14,.06,0,{c:P[7],n:7});b.chamfer(.18,.04,.14,.12,.035,.02,{c:'#c9a06a',r:.012})});stage.add(tray)
       return (k,s)=>{const f=ease(s/1.1);at(tray,t.local.min.x+.46,1.16,(t.local.max.z+.45)*(1-f));tray.scale.setScalar(Math.max(.001,Math.min(1,s*6,(1-k)*5)))}
     })},
   clock(t){
     const time=work?.on&&work.shift?work.shift.clock():'10:08',hour=parseInt(time)%12||12
     cue('tap_chime');for(let i=0;i<hour;i++)setTimeout(()=>cue('tap_stroke'),1500+i*560)
     card(t.name,`Park time is ${time}.`,4)
     run(t,1.8,stage=>{ // rings of sound leave the dial
       const rings=Array.from({length:3},()=>part('peal',b=>b.ring(.42,.012,0,0,0,{c:'#ffe29a',glow:true,m:3,n:24})));stage.add(...rings)
       return k=>rings.forEach((r,i)=>{const u=k*1.6-i*.25;r.visible=u>0&&u<1;at(r,0,2.52,.16);r.scale.setScalar(1+Math.max(0,u)*.55)})
     })},
   map(t){cue('tap_paper')
     if(window.study?.map)window.study.map()
     else card(t.name,`You are on ${{B:'the Underway',0:'Station level',1:'Loop level',2:'Attic level',G:'the Grin'}[t.level]||'the park floor'}.`,4)},
   song(t){cue('tap_song');card(t.name,'Listen: the whole vault answers.',4);const p=t.mid;sing(p.x,p.y,-p.z)
     run(t,2.4,(stage,body)=>k=>{body.scale.setScalar(1+.012*sin(k*60)*(1-k));body.rotation.y=.02*sin(k*44)*(1-k)},true)},
   bell(t){cue('bell');card(t.name,'Ting! Someone will look up and smile.',3)
     run(t,1.8,(stage,body)=>k=>{body.rotation.z=.06*sin(k*34)*(1-k)*(1-k)},true)},
   planter(t){cue('tap_rustle');card(t.name,'Something in the leaves says hello.',3.5)
     run(t,2.8,(stage,body)=>{
       // it peeks from whatever is just above the soil, near the front edge
       const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0).transformDirection(t.matrix),front=Math.min(.22,t.local.max.z*.6),pal=creature();stage.add(pal)
       stage.updateMatrixWorld(true);ray.set(new T.Vector3(0,.8,front).applyMatrix4(t.matrix),down);const hit=ray.intersectObjects(body.children,false)[0]
       const soil=hit?.8-hit.distance/stage.scale.y:.55
       return (k,s)=>{const shake=Math.max(0,1-s/1.1);body.rotation.z=.035*sin(s*31)*shake;body.rotation.x=.02*sin(s*23)*shake
         const up=Math.min(ease((s-.6)/.4),ease((2.6-s)/.35));pal.visible=up>0;at(pal,0,soil-.13+up*.25,front);pal.rotation.y=.4*sin(s*4)}
     },true)},
   stamp(t){const land=t.prop.split('_')[1];cue('tap_thud');card(t.name,`Stamped: ${LANDS[land].name}.`,3.5)
     globalThis.study?.passport?.add?.('stamp',land)
     if(t.arm)run(t.arm,1.3,(stage,body)=>{
       const rings=Array.from({length:2},()=>part('inkring',b=>b.ring(.09,.008,0,0,0,{c:'#b9a4ff',glow:true,rx:PI/2,m:3,n:20})));stage.add(...rings)
       const hy=.91,hz=-.11 // the arm's hinge, in the thing's own space
       return (k,s)=>{const a=.42*(s<.22?ease(s/.22):s<.4?1:1-ease((s-.4)/.35)+(s<1?.07*sin((s-.4)*22)*Math.max(0,1-s):0))
         body.rotation.x=a;body.position.set(0,hy-(hy*Math.cos(a)-hz*sin(a)),hz-(hy*sin(a)+hz*Math.cos(a)))
         rings.forEach((r,i)=>{const u=(s-.22-i*.14)/.7;r.visible=u>0&&u<1;at(r,0,.9+Math.max(0,u)*.05,.05);r.scale.setScalar(.6+Math.max(0,u)*1.9)})}
     },true)},
   fig(t){globalThis.study?.passport?.add?.('friend',t.slug);cue('tap_hop');card(t.name,LINES[t.slug]||'Hello!',4.5)
     run(t,1.1,(stage,body)=>{const high=Math.min(.16,(t.local.max.y-t.local.min.y)*.12)
       return k=>{const u=(k*2)%1;body.position.y=high*sin(u*PI)*(k<.5?1:.55);const sq=k<1&&(u<.12||u>.88)?.035:0;body.scale.set(1+sq*.5,1-sq,1+sq*.5)}},true)},
   label(t){cue('tap_paper');card(t.name,`${t.title}. ${t.words&&t.words!==t.name?t.words:'On show in the park.'}`,5)},
   seat(t){
     cue('tap_sit')
     const {yaw,tilt}=look(),was=cam.position.clone(),turn=cam.quaternion.clone(),front=new T.Vector3(0,0,1).transformDirection(t.matrix)
     const seat=t.local.getCenter(new T.Vector3()).setY(0).applyMatrix4(t.matrix).addScaledVector(front,.12);seat.y=t.pos.y+t.eye
     const from=player(),walker=!!from
     cam.position.copy(seat)
     let off=0 // what the walker's yaw needs added to face out from the seat
     if(walker){
       cam.lookAt(seat.x+front.x,seat.y-.08,seat.z+front.z)
       off=Math.atan2(-front.x,-front.z)+from.yaw;dirty()
     }else aim(Math.atan2(front.x,-front.z),-.08)
     sat={was,turn,yaw,tilt,walker,from,off,seat:seat.clone()};say.hidden=true;prompt('Stand up')},
   capsule(t){
     const [name,model]=PRIZES[prize=(prize+7)%24];cue('tap_capsule');card(`You got: ${name}`,`Prize ${prize+1} of 24.`,5.5)
     globalThis.study?.passport?.add?.('prize',prize+1)
     run(t,5,stage=>{
       const z=t.local.max.z,shell=(top,c)=>b=>{b.lathe(top?[[.09,0],[.08,.05],[.05,.078],[.001,.09]]:[[.001,-.09],[.05,-.078],[.08,-.05],[.09,0]],0,0,0,{c,n:10});b.ring(.09,.007,0,0,0,{c:P[7],rx:PI/2,m:3,n:10})}
       const ball=new T.Group(),lower=part('capsule_low',shell(false,P[6])),upper=part('capsule_top',shell(true,P[4])),inside=part('prize_'+name,model)
       ball.add(lower,upper);stage.add(ball,inside)
       return (k,s)=>{const f=ease(s/1.2),bounce=Math.abs(sin(Math.min(1,s/1.2)*PI*2))*.06*(1-f)
         at(ball,.02,Math.max(.09,.34-f*f*1.2)+bounce,z+f*.42);lower.rotation.x=upper.rotation.x=s<1.2?f*PI*4:0
         const open=ease((s-1.5)/.5);upper.position.set(open*.15,open*.13,0);upper.rotation.z=-open*1.9
         const up=ease((s-1.8)/.7),fade=ease((s-4.5)/.5);inside.visible=s>1.7;at(inside,.02,.05+up*1.05,z+.42);inside.rotation.y=Math.max(0,s-2)*1.6
         inside.scale.setScalar(Math.max(.001,1.6*(1-fade)));ball.scale.setScalar(Math.max(.001,1-fade))}
     })},
   scope(t){cue('tap_click');card(t.name,held?'Let go to stop looking.':'A long look.',2)
     zoom={fov:cam.fov,timer:held?0:setTimeout(unzoom,3000)} // a press with no key or finger down times out
     cam.fov=zoom.fov*.32;cam.updateProjectionMatrix();dirty();prompt('Looking')},
   radio(t){cue('tap_click');card(t.name,'Channel clear. All stations quiet.',3)},
   kit(t){cue('mop');card(t.name,'Cloths folded, spray full, sign ready.',3)},
   aid(t){cue('tap_click');card(t.name,t.crew?'Sealed and checked. Call a marshal in an emergency.':/^aed/.test(t.prop)?'A heart starter and two soft pads, charged and ready. In an emergency, call a marshal.':'Bandages, plasters and a cool pack, all in their places. For anything bigger, call a marshal.',3.5)
     run(t,3,stage=>{ // the box on the right swings open over its contents, and shuts again; nothing leaves it
       const aed=t.prop.startsWith('aed_'),tray=part(aed?'aid_heart':'aid_box',b=>{
         b.chamfer(.31,.31,.008,0,0,0,{c:'#fff1cc',r:.002});b.box(.29,.012,.02,0,-.02,-.012,{c:INK})
         if(aed){b.chamfer(.17,.11,.03,0,.07,-.018,{c:P[1],r:.012});for(const s of[-1,1]){b.chamfer(.09,.1,.018,s*.066,-.09,-.012,{c:'#ffffff',r:.006});b.bar([[s*.066,-.04,-.016],[s*.03,.015,-.02]],.006,{c:INK,n:4,seg:3})}b.ball(.012,.1,.11,-.014,{c:'#8dffb0',glow:true,detail:0})}
         else{for(const [x,c] of[[-.09,'#ffffff'],[0,P[2]],[.09,'#ffffff']])b.cyl(.036,.09,x,.07,-.022,{c,n:10});for(const [x,c] of[[-.085,P[0]],[0,P[1]],[.085,P[6]]])b.chamfer(.072,.12,.02,x,-.092,-.014,{c,r:.006})}
       })
       const hinge=new T.Group(),lid=part(aed?'aid_heartlid':'aid_lid',b=>{const green='#3f9d6c'
         b.chamfer(.34,.34,.018,.17,0,0,{c:green,r:.006});b.box(.3,.3,.004,.17,0,.012,{c:'#e9f7ee'})
         for(const [x,y] of[[0,1],[0,-1],[1,0],[-1,0]])b.chamfer(x?.075:.05,y?.075:.05,.006,.17+x*.055,y*.055,-.012,{c:'#fff8e8',r:.002})})
       const x=.235,y=1.3;at(tray,x,y,.172);at(hinge,x-.17,y,.208);hinge.add(lid);stage.add(tray,hinge)
       return (k,s)=>{const o=Math.min(ease((s-.15)/.5),ease((2.8-s)/.45));hinge.rotation.y=-2*o}
     })},
   cartwash(t){cue('tap_foam');card(t.name,'Wheels rinsed. Mind the wet floor.',3)}}

 function stand(){
   const s=sat;sat=null;if(!s)return
   cam.position.copy(s.was);if(s.walker){cam.quaternion.copy(s.turn);dirty()}else aim(s.yaw,s.tilt)
   check()
 }
 function unzoom(){if(!zoom)return;clearTimeout(zoom.timer);cam.fov=zoom.fov;cam.updateProjectionMatrix();zoom=null;dirty();check()}
 function act(){
   if(sat){stand();return true}
   if(zoom)return true
   near=find();if(!near)return false
   ACT[near.kind](near);dirty();return true
 }
 // the button and the plain viewer only answer what the prompt shows
 const press=()=>{if(sat||(check(),near))act()}

 // In the plain viewer E is claimed only while a prompt is up. With a walk or a shift running, E is the walker's.
 addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||dialog()||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return
   if(e.code==='KeyE')held=true
   if(e.target===btn&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();e.stopImmediatePropagation();held=true;if(!e.repeat)press();return}
   if(sat&&WALK.has(e.code))return stand() // and the key walks on
   if(e.code!=='KeyE'||btn.hidden||walked())return
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)press()
 },true)
 addEventListener('keyup',e=>{if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space'){held=false;unzoom()}},true)
 btn.addEventListener('pointerdown',e=>{if(near?.kind==='scope'&&!sat){btn.setPointerCapture(e.pointerId);held=true;press()}})
 btn.addEventListener('pointerup',()=>{if(zoom){held=false;unzoom()}btn.blur()});btn.addEventListener('pointercancel',()=>{held=false;unzoom()})
 btn.addEventListener('click',e=>{if(near?.kind==='scope'&&!sat)return;press();if(e.detail)btn.blur()})
 addEventListener('blur',()=>{held=false;unzoom()})

 ready.then(()=>{
   build();setInterval(check,200)
   if(window.study)window.study.touch={act,check,things,running,gone,get near(){return near},get seated(){return sat?{x:sat.seat.x,y:sat.seat.y,z:sat.seat.z,turn:sat.off}:null}}
 })
}
