// Art Room (#45) seat: art-cast. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Toy-print character cast (Studio 2-11, 13, 17, 19) as blockout display figures, plus the Mutation Station rainbow-panel
// display (Studio 83). Each figure is authored in a small local frame (about 0.9 m tall at scale 1) and placed on a plinth
// beside the shelf run that already carries its pack and square portrait. Nothing here touches the schedule or stock.
//
//  GRIN THEATRE (level G, y 1.5)   Split Grins plinth in the south-west pocket, x -39.7..-35.15, z 60.4..61.65, against the south wall.
//    Hushlurk, Mirebelly, Mab Milktooth, Tallowgob, Madame Devoura, Gorehusk. Mab and Devoura are toy-scale retail editions
//    for the lit case; the stage giants stay in theatre.mjs and are not touched.
//    Cabinet 13 nook: Madam Lining on a plinth at x -37.6..-36.4, z 67.9..69.1, facing south, beside the L1/W run.
//  GOO SLUICE (level 0)            Mutation Station rainbow-panel wall display on the east wall, x -29.0..-28.15, z 33.0..36.0 (back in place: goo2 moved Mondomold to the outfall west wall; the foam blaster now holds z 38.75..39.55).
//    Goo Crew / Gloop Lab stand (Jellykeep, Bubblepox), x -28.9..-28.2, z 36.5..38.3.
//  UNDERSTONE (level 0)            Deep Glow cradle against the south wall pocket, x 2.1..5.4, z 57.5..59.0: Shardling, Dame Clast, Vug.
//  AGATE LAGOON (level 0)          Sniffle's walnut cabinet at the west end of the aisle, x -35.3..-34.5, z 47.5..49.0.
import {placeCast} from './park-cast.mjs'
import cabinetLogo from '../../../../art-source/shelf-atlas/display-lab/prints/logos/cabinet-13.webp?url&inline'
import grinLogo from '../../../../art-source/shelf-atlas/display-lab/prints/logos/split-grins.webp?url&inline'
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
const PI=Math.PI

// A frame places geometry authored around a local origin (front faces -x, back +x, lz across, lz+ is the figure's right)
// at plan (nx, nz) on floor height y0, turned phi radians: 0 faces west, PI/2 south, PI east, -PI/2 north.
function frame(nx,y0,nz,phi,s=1){
 const c=cos(phi), sn=sin(phi), qY=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),phi)
 const P=(lx,lz)=>[nx+(lx*c-lz*sn)*s, nz+(lx*sn+lz*c)*s]
 const put=(kind,x,y,z,w,h,d,col,rx=0,ry=0,rz=0,lit=false)=>{
  const [X,Z]=P(x,z)
  const ql=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
  ctx.put(kind,X,y0+y*s,Z,w*s,h*s,d*s,col,qY.clone().multiply(ql),0,0,lit)
 }
 const B=(x,y,z,w,h,d,col,lit=false,rz=0)=>put('box',x,y,z,w,h,d,col,0,0,rz,lit)          // box, w along x, h up, d across
 const R=(x,y,z,rx,ry,rz,col,lit=false)=>put('round',x,y,z,rx,ry,rz,col,0,0,0,lit)       // squashable blob, radii
 const S=(x,y,z,r,col,lit=false)=>put('seed',x,y,z,r,r,r,col,0,0,0,lit)                  // smooth bead
 const L=(a,b,r,col,lit=false)=>{const [x1,z1]=P(a[0],a[2]),[x2,z2]=P(b[0],b[2]);ctx.beam([x1,y0+a[1]*s,z1],[x2,y0+b[1]*s,z2],r*s,col,lit)}
 const C=(x,yb,z,r,h,col,lit=false)=>put('post',x,yb+h/2,z,r,h,r,col,0,0,0,lit)           // upright cylinder, yb is the bottom
 const K=(kind,x,y,z,w,h,d,col,rx,ry,rz,lit)=>put(kind,x,y,z,w,h,d,col,rx,ry,rz,lit)
 // Name plate on the figure's front side.
 const plate=(str,x,y,z,w,h,bg,fg)=>{const [X,Z]=P(x,z);ctx.sign(str,X,y0+y*s,Z,w*s,h*s,bg,-PI/2+phi,fg)}
 return {put,B,R,S,L,C,K,plate,P}
}

// ---- shared bits ---------------------------------------------------------------------------------------------------
const INK='#17121f', BONE='#fff1d6', GOLD='#e6b44a', PLUM='#5b2347', PINK='#e8446a'
function crystal(f,x,y,z,h,r,col,tip,lean=0){               // a tall violet spire from y with a bright tip
 f.K('spire',x,y+h/2,z,r,h,r,col,0,0,lean,false)
 f.K('spire',x-Math.sin(lean)*h*.4,y+h*.86,z,r*.4,h*.28,r*.4,tip,0,0,lean,true)
}
const tint=(hex,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-t)+255*t).toString(16).padStart(2,'0')).join('')

// ================================================================================================================
// DEEP GLOW (Studio 8-10): original mineral creatures. Dame Clast is grouped with the crystal creatures (#9 spoken note).
// ================================================================================================================

// #8 Shardling: crouching amethyst sprite, four bent legs ending in diamond points, an asymmetric backswept prism crest with
// one very tall spike, a pitch-black geode face ringed in honey quartz with two floating fiery diamond eyes.
function shardling(f){
 const {B,R,S,L,C,K}=f
 C(0,0,0,.4,.025,'#243a78'); for(let i=0;i<14;i++){const a=i*PI*2/14;B(-.1+.15*Math.cos(a),.03,.19*Math.sin(a),.02,.008,.02,'#ffd45a',true)} // golden ripple
 for(const z of [-1,1]){L([.05,.14,z*.1],[-.08,.2,z*.2],.032,'#7a34c0');L([-.08,.2,z*.2],[-.18,.05,z*.22],.028,'#7a34c0');K('spire',-.18,.03,z*.22,.025,.06,.025,'#e6c6ff',0,0,PI)
  L([.12,.14,z*.1],[.2,.2,z*.2],.032,'#7a34c0');L([.2,.2,z*.2],[.24,.04,z*.22],.028,'#7a34c0');K('spire',.24,.02,z*.22,.025,.06,.025,'#e6c6ff',0,0,PI)}
 K('stone',.02,.2,0,.2,.12,.18,'#8a3fd1')
 K('stone',.0,.24,0,.13,.1,.12,'#a45be8')
 const spikes=[[.1,0,.3,.07],[.06,.1,.18,.05],[.08,-.1,.22,.05],[.0,.14,.14,.045],[.02,-.15,.12,.045],[.14,.05,.46,.06]]
 for(const [x,z,h,r] of spikes) crystal(f,x,.26,z,h,r,'#8f45d8','#ff7fe0',.3)
 R(-.2,.22,0,.04,.1,.12,'#0d0818')                                                // black geode cavity
 for(let i=0;i<11;i++){const a=i*PI*2/11;K('spire',-.215,.22+.1*Math.sin(a),.12*Math.cos(a),.014,.04,.014,'#e8b43a',0,0,PI/2)}
 for(const z of [-1,1]) K('stone',-.235,.225,z*.04,.02,.026,.02,'#ffd23a',0,0,0,true)
}

// #10 Vug: squat boulder of dark speckled granite split by a vertical amethyst vein, iron staples across the seam, two tiny
// lavender eyes and a worried frown on the left half, orange lichen, a ragged navy cloak, chain belt with an iron hook,
// sneezing a jet of violet shards up from the crack.
function vug(f){
 const {B,R,S,L,C,K}=f
 const granite='#4a4c52'
 for(const z of [-1,1]){C(0,.04,z*.12,.075,.12,'#3a3a42');B(-.05,.03,z*.12,.17,.06,.14,'#2a2a30')}   // heavy booted legs
 K('box',.12,.38,0,.05,.5,.6,'#243060',0,0,-.1)                                    // ragged navy cloak behind
 for(const z of [-1,1]){K('tri',.0,.14,z*.32,.1,.3,.1,'#243060',0,0,PI+z*.2);K('tri',-.14,.2,z*.33,.12,.28,.1,'#243060',0,0,PI)}
 R(0,.38,0,.26,.3,.28,granite)
 for(let i=0;i<9;i++){const a=i*2.1;R(-.2*Math.cos(a*.4),.28+.22*Math.abs(Math.sin(a)),.25*Math.sin(a*1.3),.022,.02,.022,'#6a6c74')}
 B(-.258,.45,0,.025,.5,.045,'#9c4ee0')                                              // amethyst vein
 for(const y of [.28,.4,.52]) B(-.268,y,0,.012,.02,.1,'#8a5a3a')                    // rusty staples
 for(const z of [.07,.15]) S(-.262,.5,z,.022,'#cdb0ff',true)                        // two tiny lavender eyes, left half
 B(-.262,.43,.1,.012,.012,.1,'#17121f',false,.3)                                     // worried frown
 for(const z of [.05,.12,.17]) S(-.255,.56,z,.016,'#d9722a')
 for(let i=0;i<14;i++){const a=i*PI*2/14;S(-.02+.29*Math.cos(a)*.95,.22,.3*Math.sin(a),.01,'#7a7a82')}  // chain belt
 K('spire',-.27,.15,-.1,.014,.07,.014,'#8a8a92',0,0,PI)
 for(const z of [-1,1]){L([0,.34,z*.27],[-.12,.3,z*.2],.04,'#5c5e66')}              // arms clutching the cloak
 for(let i=0;i<7;i++){const t=i/6;K('spire',-.2-.02*t,.7+.28*t-.2*t*t,-.02-.34*t,.022-.003*i,.12,.022-.003*i,'#b46cff',0,0,-.8*t+(i%2?.2:-.2),false)}
 for(let i=0;i<6;i++){const t=i/5;S(-.22,.75+.25*t-.15*t*t+.01,-.04-.38*t,.014,'#ff9fff',true)}
}

// ================================================================================================================
// GOO CREW / GLOOP LAB (Studio 11, 13): kept with the goo wall at the Goo Sluice.
// ================================================================================================================

// #13 Bubblepox: mischievous round yellow squish ball on four stubby feet, magenta speckles, blown-up strawberry cheeks,
// sleepy mint eyes, tiny pink tongue, six turquoise blisters in pink rings, one enormous mint dome on the crown, squeezed
// by a pair of mechanical orange padded pincers so the dome pops up.
function bubblepox(f){
 const {B,R,S,L,C,K}=f
 const yel='#ffd93a'
 for(const x of [-.1,.1]) for(const z of [-1,1]) R(x,.05,z*.13,.045,.05,.045,yel)
 R(0,.3,0,.24,.22,.24,yel)
 for(let i=0;i<14;i++){const a=i*2.4,b=i*.9;S(-.1*Math.cos(a)-.12,.3+.18*Math.sin(b),.22*Math.sin(a)*.9,.016,'#e0307c')}
 for(const z of [-1,1]){R(-.17,.25,z*.13,.09,.08,.08,'#ff7aa8');S(-.2,.34,z*.08,.032,'#aef0d0');B(-.225,.355,z*.08,.01,.012,.07,'#c06a8a')}   // cheeks, sleepy eyes
 B(-.22,.22,0,.012,.012,.09,'#7a2a44'); R(-.225,.19,.02,.01,.018,.02,'#ff7aa8')     // smirk and tongue
 for(const [x,y,z] of [[-.04,.43,.12],[-.03,.43,-.12],[.1,.4,.16],[.1,.4,-.16],[.16,.28,.1],[.16,.28,-.1]]){
  R(x,y,z,.05,.05,.05,'#ff8fb0'); S(x-.01,y,z,.038,'#37d6c8',true)}                    // turquoise blisters in pink rings
 K('dome',.0,.46,0,.14,.17,.14,'#9fe8c0'); S(.0,.54,.0,.05,'#d6fff0',true)           // the popping dome
 for(const z of [-1,1]){L([.0,.32,z*.44],[.0,.3,z*.27],.03,'#ff8a1f');B(.0,.3,z*.26,.1,.16,.04,'#ff8a1f');B(.0,.34,z*.4,.12,.12,.12,'#7a5a46')}
 for(const [x,y,z] of [[-.2,.64,.14],[-.1,.74,-.12],[.1,.68,.1]]) S(x,y,z,.03,'#8fe9ff',true)
}

// ================================================================================================================
// CABINET 13 (Studio 17, 19): youthful storybook cast. Walnut cupboards, pearl chimes, lilac velvet, gold lining.
// ================================================================================================================

// #17 Sniffle: small blue glass-jelly figure floating off a lilac cushion, soft transparent drip lobes under a cream pointed
// shawl, dusky pink gauze skirt, grey felt boots, big black watery eyes, trembling zigzag mouth, fists at the cheeks. Three
// clear tears fly UP into a floating pool of polished silver and act as magnifying lenses.
function sniffle(f){
 const {B,R,S,L,C,K}=f
 const blue='#9fa6f2'
 R(0,.07,0,.17,.05,.15,'#9f78c9'); for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]) S(x*.16,.1,z*.14,.022,GOLD)  // lilac velvet cushion with gold tassels
 for(const z of [-1,1]) B(-.02,.15,z*.04,.07,.07,.045,'#8d8d96')                     // grey felt boots
 K('flute',0,.24,0,.1,.12,.1,'#e8a6b8')                                              // gauze skirt
 K('flute',0,.31,0,.07,.08,.07,'#e8a6b8')
 R(0,.37,0,.075,.06,.075,blue)                                                       // body
 R(0,.46,0,.11,.095,.11,blue)                                                        // round glass-jelly head
 for(let i=0;i<8;i++){const a=i*PI*2/8;R(.105*Math.cos(a),.4-.01*(i%2),.105*Math.sin(a),.03,.04+.02*(i%3),.03,'#b6bcff')} // soft transparent drip lobes
 K('spire',-.02,.33,0,.1,.09,.1,'#f3e6c8',0,0,PI)                                    // cream pointed shawl
 for(let i=0;i<5;i++) K('tri',-.075,.3,(i-2)*.035,.04,.035,.03,'#f3e6c8',0,0,PI)     // sawtooth edge
 S(-.085,.37,0,.016,'#fff6e0')                                                       // pale round button
 for(const z of [-1,1]){S(-.1,.48,z*.04,.025,INK);R(-.1,.5,z*.045,.007,.012,.007,'#fff',true);R(-.095,.43,z*.07,.025,.015,.018,'#c493e0')
  S(-.07,.42,z*.1,.022,blue); L([0,.36,z*.07],[-.07,.42,z*.1],.01,blue)}             // fists touching the cheeks
 for(let i=0;i<4;i++) B(-.105,.4+.004*(i%2),-.025+i*.017,.008,.012,.016,INK,false,i%2?.4:-.4)  // zigzag mouth
 // floating pool of polished silver, and three tears rising into it
 R(0,.95,0,.2,.025,.15,'#d8dde6'); R(0,.97,0,.13,.012,.1,'#f4f6fb',true)
 for(const [z,y,c] of [[-.05,.58,'#ffd0f0'],[.0,.72,'#d0fff0'],[.05,.84,'#fff2c0']]) {S(-.1,y,z,.022,'#eaffff',true);S(-.1,y,z,.012,c,true)}
}

// Cabinet 13. The original GLB carries the eleven eye settings, vacant socket,
// pendant and embroidered reverse. Bake a warm key and violet edge into this
// instance only. Its geometry attributes and all four maps stay shared.
function lightLining({child}){
 child.traverse(o=>{
  if(!o.isMesh)return
  const source=o.geometry, {position:p,normal:n}=source.attributes
  const geo=new T.BufferGeometry(), rgb=new Float32Array(3*p.count)
  for(const [name,attribute] of Object.entries(source.attributes))geo.setAttribute(name,attribute)
  geo.setIndex(source.index)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=n.getX(i),v=n.getY(i),w=n.getZ(i)
   const edge=(1-Math.abs(w))**2, key=Math.max(0,.7*w+.5*v-.26*u)
   const amber=Math.max(0,1-Math.hypot(x+.04,y-.594,z-.205)*11)
   const silk=x>.11 && y<.79 && z>-.018
   const fill=silk?1.28:.92
   rgb.set([fill+1.38*key+edge*1.8+amber*5,
            fill+.99*key+edge*.66+amber*2.7,
            fill+1.3*key+edge*(silk?1:5)+Math.max(0,-v)*1.4],3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  o.geometry=geo
  o.material=o.material.clone()
  o.material.vertexColors=true
 })
}

// One opaque painted mesh for the cabinet, island, lamps and floor. Local +Z
// faces the spectator. Frames turn the same little fittings into the wall run.
function liningCounter(){
 const group=ctx.groups.detailsG, figure=new T.Group()
 figure.addEventListener('childadded',lightLining)
 group.add(figure)
 placeCast(figure,'madam_lining',V(-36.97,G+.244,68.62),[1.14,1.25,.88],.1)
 const pos=[],rgb=[],index=[],colors=new Map(), sides=[-1,1]
 const gold=0xffb940,light=0xffec9e,bronze=0x9e4122,ink=0x170b22,berry=0x8f1543,
       wine=0x47112d,red=0xd32f46,plum=0x712050,iris=0xe26fff,night=0x080415
 function shade(c,f=1){
  if(!colors.has(c))colors.set(c,new T.Color(c))
  return colors.get(c).clone().multiplyScalar(f)
 }
 function face(points,c,tones){
  const j=pos.length/3
  points.forEach((p,i)=>{
   pos.push(...p)
   const t=Array.isArray(c)?c[i]:c
   rgb.push(...(t.isColor?t:shade(t,tones?.[i]??1)).toArray())
   if(i>1)index.push(j,j+i-1,j+i)
  })
 }
 const base=(x,y,z)=>[x,y,z]
 function local(p,x,y,z,turn=0,tilt=0){
  const c=cos(turn),s=sin(turn),a=cos(tilt),b=sin(tilt)
  return (u,v,w)=>{
   const h=a*u-b*v
   return p(x+c*h+s*w,y+b*u+a*v,z+c*w-s*h)
  }
 }
 function panel(p,x,y,z,w,h,c,t=[.48,.72,1.18,1]){
  const a=w/2,b=h/2
  face([p(x-a,y-b,z),p(x+a,y-b,z),p(x+a,y+b,z),p(x-a,y+b,z)],c,t)
 }
 // Fluted, bevelled carcases. The same profile gives the plinth its cut corners.
 function slab(p,x,y,z,w,h,d,c,b=0,cap=true){
  const a=w/2,r=d/2
  const ring=b?[[a-b,r],[-a+b,r],[-a,r-b],[-a,b-r],[b-a,-r],[a-b,-r],[a,b-r],[a,r-b]]
              :[[a,r],[-a,r],[-a,-r],[a,-r]]
  const lower=ring.map(([u,v])=>p(x+u,y-h/2,z+v)),upper=ring.map(([u,v])=>p(x+u,y+h/2,z+v))
  for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length,s=(i%2&&b)?1.15:(i===0?.9:.58)
   face([lower[i],lower[j],upper[j],upper[i]],c,[s*.6,s*.4,s,s*1.4])
  }
  if(cap)face(upper,c)
 }
 function cut(p,x,y,z,w,h,d,c){
  const l=p(x-w,y,z),r=p(x+w,y,z),a=p(x,y+h,z),b=p(x,y-h,z)
  for(const s of sides){
   const center=p(x,y,z+s*d)
   face([a,l,center],c,[1.32,1,1.55])
   face([a,r,center],c,[1.25,.5,.87])
   face([b,l,center],c,[.22,.7,.95])
   face([b,r,center],c,[.27,.41,.57])
   if(!d)break
  }
 }
 function stroke(p,pts,w,c){
  for(let i=1;i<pts.length;i++){
   const [x,y,z]=pts[i-1],[a,b,d]=pts[i],t=w/Math.hypot(a-x,b-y),u=(y-b)*t,v=(a-x)*t
   face([p(x-u,y-v,z),p(a-u,b-v,d),p(a+u,b+v,d),p(x+u,y+v,z)],c,[.54,.78,1.6,1.25])
  }
 }
 function eye(p,x,y,z,r,col){
  cut(p,x,y,z,r,r*.94,.47*r,gold)
  cut(p,x,y,z+r*.28,r*.86,r*.76,.45*r,col)
  cut(p,x,y,z+r*.72,.145*r,.63*r,.05*r,night)
  cut(p,x-r*.3,y+r*.32,z+r*.62,.13*r,.16*r,0,0xffffff)
 }
 function peep(p,x,y,z,r){
  for(const s of sides){
   const q=local(p,x+s*r*1.37,y+s*r*.28,z,0,s*.58)
   face([q(-r,0,0),q(-r*.42,.48*r,0),q(.35*r,.47*r,0),q(r,0,0),q(.1*r,-.49*r,0)],0xfffa18,[.74,1.1,1.1,.75,1.3])
  }
 }
 function loop(p,x,y,z,r,w,c){
  const points=Array.from({length:9},(_,i)=>[x+r*cos(i*PI/4),y+r*sin(i*PI/4),z])
  stroke(p,points,w,c)
 }
 function hinge(p,x,y,z,r){
  slab(p,x,y,z,.46*r,r,.34*r,gold)
  for(const s of sides)slab(p,x,y+s*r*.42,z,.59*r,.1*r,.47*r,light)
 }
 function pull(p,x,y,z,r){
  cut(p,x,y,z,r,r*.74,.42*r,bronze)
  for(const s of sides)cut(p,x+s*r*.65,y+.1*r,z+.38*r,r*.37,r*.46,r*.25,gold)
  cut(p,x,y,z+.54*r,r*.35,r*.55,r*.23,light)
 }
 // Low base remains within the original 1.26 m square. Skirt reaches the
 // actual Grin floor (76 mm below the common shop-fitting datum).
 const floor=-.073
 slab(base,0,.07,0,1.19,.28,1.19,wine,.05,false)
 for(const [y,w,h,c] of [[-.036,1.224,.069,berry],[.006,1.213,.011,bronze],[.195,1.216,.018,bronze],[.216,1.25,.026,gold],[.2365,1.218,.015,0xac5536]]){
  slab(base,0,y,0,w,h,w,c,.057)
 }
 // Satin diamonds pick up the three footlights, with dark contact under the heels.
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
  if((i+j)%2)continue
  const x=i*.105,z=j*.105
  const corners=[[x-.104,z],[x,z-.104],[x+.104,z],[x,z+.104]].map(([a,b])=>[Math.max(-.576,Math.min(.576,a)),Math.max(-.576,Math.min(.576,b))])
  const tones=corners.map(([a,b])=>{
   const spot=Math.exp(-22*(b-.47)**2)*(1.2+.65*cos(a*16))
   const ao=Math.min(1,.24+2.8*Math.hypot(a+.06,b+.09),.16+3.3*Math.hypot(a+.47,b-.34))
   return ao*(.68+.24*cos(8*a+6*b)+spot)
  })
  face(corners.map(([a,b])=>[a,.245,b]),i%2?0xe18735:0xb75a2a,tones)
 }
 for(const [x,z,w,d] of [[-.445,.354,.131,.102],[-.064,-.043,.067,.047],[.026,-.16,.058,.043],[-.218,-.049,.084,.068]]){
  face(Array.from({length:8},(_,i)=>[x+w*cos(i*PI/4),.246,z+d*sin(i*PI/4)]),0x502034)
 }
 for(let i=0;i<4;i++){
  const p=local(base,0,0,0,i*PI/2)
  if(i===0){
   panel(p,0,.104,.598,1.038,.176,gold)
   panel(p,0,.104,.601,1.017,.155,ink)
   ctx.sign('Madam Lining',-37,G+.104,67.896,.994,.147,'#380e2a',0,'#ffdc81')
  }else{
   for(const x of [-.347,0,.347]){
    panel(p,x,.104,.598,.324,.148,berry)
    panel(p,x,.104,.601,.301,.13,wine)
    pull(p,x,.106,.603,.037)
   }
  }
  for(const s of sides)cut(p,s*.536,.105,.599,.024,.072,.014,gold)
 }
 for(const x of [-.37,0,.37]){
  slab(base,x,.254,.51,.109,.019,.078,bronze,.022)
  slab(base,x,.27,.51,.09,.017,.066,gold,.019)
  cut(base,x,.28,.51,.038,.023,.031,0xfffacc)
 }
 // An S-shaped stack of drawers leans across the left front corner. The feet,
 // open spare-eye drawer and hinge pins are solid on the return walk too.
 const toy=local(base,-.458,.245,.344,.24)
 for(const s of sides)for(const t of sides){
  const q=local(toy,.087*s,0,.061*t,0,.29*s)
  cut(q,0,.037,0,.02,.04,.017,gold)
  slab(q,0,.012,0,.037,.016,.035,bronze)
 }
 function drawer(x,y,tilt,open){
  const p=local(toy,x,y,0,0,tilt)
  slab(p,0,0,0,.215,.115,.157,berry,.014)
  for(const s of sides){
   slab(p,0,s*.055,0,.227,.013,.165,s>0?red:plum,.012)
   slab(p,0,s*.059,0,.222,.004,.168,s>0?gold:iris,.012)
  }
  panel(p,0,0,.079,.176,.09,night)
  const z=open?.17:.091
  if(open){
   slab(p,0,-.034,.126,.162,.012,.1,plum)
   for(const s of sides)slab(p,s*.08,-.004,.125,.011,.068,.086,red)
   eye(p,0,.023,.103,.044,0x38cfff)
  }
  slab(p,0,-.004,z,.186,.083,.014,gold)
  panel(p,0,-.004,z+.008,.175,.073,berry)
  pull(p,0,0,z+.011,.025)
  for(const s of sides)cut(p,s*.073,0,z+.01,.005,.013,.003,light)
 }
 drawer(.012,.114,.10,true)
 drawer(-.019,.26,.023,false)
 for(const [x,y] of [[-.012,.19],[.006,.352]]){
  cut(toy,x,y,0,.084,.073,.06,bronze)
  cut(toy,x,y,.033,.043,.046,.044,red)
 }
 const head=local(toy,.024,.482,0,0,.204)
 slab(head,0,0,0,.214,.226,.162,wine,.012)
 panel(head,0,.002,.082,.191,.206,night)
 for(const s of sides){
  slab(head,s*.1,0,.084,.019,.22,.023,berry)
  slab(head,0,s*.108,0,.245,.018,.205,red,.012)
  slab(head,0,s*.116,0,.248,.005,.206,s>0?gold:iris,.012)
 }
 peep(head,.031,.014,.085,.022)
 const door=local(head,-.103,-.002,.096,-.69)
 slab(door,.054,0,0,.108,.205,.021,gold)
 panel(door,.054,0,.012,.097,.194,berry)
 cut(door,.084,.002,.014,.013,.019,.016,light)
 for(const s of sides){
  hinge(head,-.106,s*.073,.095,.048)
  stroke(door,[[.024,s*.032,.014],[.018,s*.075,.014],[.064,s*.079,.014],[.054,s*.057,.014],[.041,s*.068,.014]],.0035,gold)
 }
 for(const s of sides){
  const crest=[[0,.191],[.052,.141],[.103,.153],[.135,.115]]
  for(let j=1;j<crest.length;j++){
   const [a,b]=crest[j-1],[u,v]=crest[j]
   face([head(s*a,b,.094),head(s*u,v,.094),head(s*u,v,-.085),head(s*a,b,-.085)],red)
   for(const z of [-.085,.094]){
    const rim=[head(s*a,b,z),head(s*u,v,z)]
    if(v>.115)rim.push(head(s*u,.115,z))
    face([...rim,head(s*a,.115,z)],berry)
   }
  }
  stroke(head,[[0,.165,.096],[s*.05,.128,.096],[s*.096,.137,.096]],.005,gold)
 }
 cut(head,0,.15,.098,.017,.03,.011,light)
 // The brass arm points at the real chain eye. Leave space for the dangling
 // glass between the two bows of the key and the fingertip.
 const arm=[[-.373,.642,.379],[-.293,.56,.36],[-.193,.63,.323],[-.153,.836,.289],[-.108,.903,.255]]
 stroke(base,arm,.009,gold)
 for(const [x,y,z] of arm)cut(base,x,y,z,.018,.019,.017,light)
 for(const s of sides)loop(base,-.108+s*.016,.903,.26,.016,.004,gold)
 const cast=local(base,.03,.244,-.12,.1)
 stroke(cast,[[-.198,.857,.268],[-.061,.758,.265]],.0035,light)
 cut(cast,-.05,.742,.272,.009,.021,.003,ink)
 cut(cast,-.06,.755,.275,.005,.006,.002,0xffffff)
 // Pinpricks on the curved glass, never in the second row's open socket.
 for(let j=0;j<4;j++)for(let i=0;i<3;i++)if(i!==1||j!==1){
  const x=.221+.104*i-.011*j,y=.767-.11*j+.013*i,z=.013+.024*i+.012*j
  cut(cast,x-.01,y+.008,z+.021,.004,.005,.002,0xfffce6)
 }
 // The final 1.54 m of L1/W is empty beyond the last scheduled portrait.
 // All display stock stays behind the -39.05 pick line. Keep its brass stile
 // at z 68.32 as the division between the reveal cartons and the pendant rack.
 const wall=local(base,-2.05,0,-.6,PI/2)
 function rail(x,y,w,c=wine){
  slab(wall,x,y,-.343,w,.047,.672,c,.023)
  panel(wall,x,y,-.004,w-.032,.034,[bronze,bronze,gold,light])
  for(let i=0;i<3;i++){
   const a=x+(i-1)*w*.315
   panel(wall,a,y-.01,-.002,.082,.023,0xffcb7b)
   panel(wall,a,y-.011,0,.05,.005,berry)
  }
 }
 // Blue satin interiors shaded under each shelf. Pools of warm light near the stock.
 function recess(x,y,w,h){
  panel(wall,x,y,-.62,w,h,[0x1f1546,0x16102e,0x164557,0x2a8195])
  for(let i=0;i<3;i++){
   const a=x+(i-1)*w*.316
   face([wall(a-w*.15,y-h*.46,-.617),wall(a+w*.15,y-h*.46,-.617),
         wall(a+.03,y+h*.46,-.617),wall(a-.03,y+h*.46,-.617)],[0x13112e,0x1a1239,0x36909f,0x226077])
   slab(wall,a,y+h*.5-.027,-.18,.074,.014,.084,0xffed98)
  }
 }
 const shelves=[[.218,.92,.355,1.24],[.757,.731,.619,.86],[1.334,.665,.403,.65],[1.334,1.285,.403,.53],[.757,1.36,.619,.383]]
 for(const [x,y,w] of [[.764,.297,1.47],[.757,1.16,.643],[1.334,1.01,.446],[.764,1.58,1.47]])rail(x,y,w)
 for(const [x,y,w,h] of shelves)recess(x,y,w,h)
 for(const x of [.031,.42,1.094,1.561]){
  // The first stile belongs at the near edge of the bay, the middle
  // wraps the existing brass rod. Outer cheek closes the north return.
  slab(wall,x,1.06,-.319,.061,2.006,.629,berry,.013)
  panel(wall,x,1.06,-.002,.037,1.91,[wine,plum,red,wine])
  for(const y of [.32,1.38,1.859])hinge(wall,x,y,.003,.102)
 }
 // The pediment rises in three lobes with gilt returns and an actual
 // approved Cabinet 13 enamel on the face.
 slab(wall,.768,1.839,-.229,1.506,.502,.45,wine,.027)
 const scroll=[[-.039,2.099,-.009],[.035,2.169,-.009],[.163,2.116,-.009],[.399,2.11,-.009],
               [.623,2.18,-.009],[.791,2.235,-.009],[1.024,2.122,-.009],[1.235,2.089,-.009],[1.459,2.125,-.009],[1.55,2.19,-.009]]
 for(let i=1;i<scroll.length;i++){
  const [a,b]=scroll[i-1],[x,y]=scroll[i]
  face([wall(a,2.015,-.003),wall(x,2.015,-.003),wall(x,y,-.003),wall(a,b,-.003)],[wine,wine,berry,red])
  face([wall(a,b,-.003),wall(x,y,-.003),wall(x,y,-.43),wall(a,b,-.43)],plum)
 }
 for(const [s,w,c] of [[.025,.042,berry],[.002,.011,gold]])
  stroke(wall,scroll.map(([x,y])=>[x,y-s,.009-s*.25]),w,c)
 const enamel=new T.TextureLoader().load(cabinetLogo,()=>globalThis.study?.draw?.())
 enamel.colorSpace=T.SRGBColorSpace
 enamel.anisotropy=4
 const badge=new T.Mesh(new T.PlaneGeometry(1.456,.511),new T.MeshBasicMaterial({map:enamel,alphaTest:.36}))
 badge.position.copy(V(-39.036,G+1.842,68.688))
 badge.rotation.y=PI/2
 badge.name='Cabinet 13'
 group.add(badge)
 // Small apothecary drawers. A pair of yellow eyes looks over the tray rim.
 for(let i=0;i<5;i++){
  const a=.16+i*.301
  slab(wall,a,.166,-.198,.294,.216,.358,wine,.009)
  panel(wall,a,.157,-.017,.279,.159,gold)
  panel(wall,a,.157,-.015,.266,.148,berry)
  if(i===1){
   panel(wall,a,.188,-.012,.237,.116,night)
   peep(wall,a,.199,-.009,.029)
   slab(wall,a,.126,-.002,.248,.089,.055,red)
  }
  cut(wall,a,i===1?.126:.154,i===1?.026:-.012,.036,.044,.016,gold)
 }
 // A real tray with an inset tiny Lady and peekaboo cupboard, not a printed figure.
 function theatrePack(q){
  slab(q,0,.39,-.13,.601,.78,.058,0x47133b)
  panel(q,0,.39,-.099,.55,.715,[0x421d47,0x2b1732,0x402047,0x5a3975])
  for(const s of sides){
   slab(q,s*.285,.39,0,.039,.78,.284,berry)
   slab(q,0,.384+s*.368,0,.579,.046,.284,plum)
   panel(q,s*.275,.386,.143,.017,.754,gold)
   panel(q,0,.386+s*.372,.143,.544,.012,light)
   const profile=local(q,s*.305,.41,0,s*PI/2)
   cut(profile,0,.14,0,.107,.114,.01,0x341733)
   cut(profile,0,.14,.009,.094,.038,.008,0xe9a0de)
   for(const k of sides)eye(profile,k*.066,.14,.017,.019,light)
   for(const k of sides){
    face([q(s*.277,.389+k*.367,.148),q(s*.168,.389+k*.367,.148),q(s*.277,.389+k*.254,.148)],gold)
    cut(q,s*.25,.389+k*.334,.149,.015,.022,.007,berry)
   }
  }
  const tiny=local(q,.054,.056,.003,0,.042)
  slab(tiny,0,.281,0,.348,.452,.126,ink,.032)
  slab(tiny,-.054,.278,.041,.066,.429,.067,red)
  slab(tiny,.098,.271,.076,.171,.363,.034,gold)
  for(let i=0;i<12;i++){
   const x=.048+i%3*.051,y=.394-.072*Math.floor(i/3)
   cut(tiny,x,y,.096,.023,.023,.011,[0xa7eb35,red,light,0x3381ed,night,bronze,red,0xa7eb35,0x3381ed,bronze,light,red][i])
  }
  const brow=local(tiny,-.031,.547,.08,0,.154)
  slab(brow,0,0,0,.35,.085,.088,0xe99be4,.026)
  for(const s of sides){
   eye(brow,s*.139,.002,.046,.03,light)
   slab(tiny,-.047+s*.027,.027,.021,.031,.065,.053,ink)
  }
  const mini=local(q,-.17,.189,.061,0,.096)
  slab(mini,0,0,0,.128,.23,.099,red)
  panel(mini,0,.044,.051,.109,.104,night)
  peep(mini,0,.046,.054,.016)
  pull(mini,0,-.055,.052,.018)
  cut(q,.225,.095,.15,.057,.072,.024,gold)
  cut(q,.225,.095,.177,.03,.046,.009,light)
  // Two short diagonal highlights over the open window.
  for(const x of [.119,.158])stroke(q,[[x,.707,.149],[x+.081,.603,.149]],.004,0xffddb5)
 }
 theatrePack(local(wall,.757,.321,-.215,-.078))
 function card(p,w,h,col,jewel){
  const q=(u,v,z)=>p(u*w,v*h,z)
  slab(q,0,.46,0,.96,.84,.022,col)
  slab(q,0,.922,0,.61,.133,.02,col)
  panel(q,0,.932,.012,.31,.042,night)
  panel(q,0,.429,.013,.811,.663,[wine,plum,ink,berry])
  for(const s of sides)stroke(q,[[s*.23,.759,.015],[0,.568,.019]],.013,gold)
  eye(p,0,h*.406,.02,w*.368,jewel)
  cut(q,0,.079,.016,.141,.042,.01,light)
 }
 const jewel=[0xffa92e,0x70eeff,0xea3e70,0x95ec61,0xbf83ff]
 for(let i=0;i<3;i++)card(local(wall,1.194+i*.14,1.034,-.086,-.12),.128,.45,i%2?0xdcef60:0xca8eee,jewel[i])
 for(let i=0;i<5;i++)card(local(wall,.51+i*.124,1.186,-.091,-.13),.113,.311,i%2?red:0x8fdbe8,jewel[4-i])
 rail(.228,.91,.354)
 for(let i=0;i<2;i++)card(local(wall,.146+i*.163,.934,-.083,-.145),.147,.51,i?0xafe76f:0xa671de,jewel[i])
 // A mint concertina with a red wind-up key, and an open rose-cut jewel cradle.
 const chatter=local(wall,.254,.32,-.22,-.14)
 slab(chatter,0,.027,0,.224,.054,.147,bronze,.022)
 for(let i=0;i<3;i++){
  const q=local(chatter,0,.094+i*.164,0,0,.035*(i-1))
  for(const s of sides){
   const lip=local(q,-.096,.051,0,0,s*.31)
   slab(lip,.105,0,0,.235,.046,.121,0x76edbb,.016)
   panel(lip,.105,-s*.016,.062,.22,.015,red)
   for(let j=0;j<5;j++)cut(lip,.06+.034*j,-s*.033,.049,.014,.019,.015,light)
  }
 }
 slab(chatter,-.132,.089,.018,.124,.012,.023,gold)
 for(const s of sides)loop(chatter,-.203,.089+.028*s,.018,.03,.009,red)
 const cradle=local(wall,1.325,.32,-.185,-.235)
 slab(cradle,0,.058,0,.272,.081,.197,berry,.028)
 slab(cradle,0,.103,0,.273,.016,.201,gold,.024)
 slab(cradle,0,.206,-.087,.265,.202,.044,0xef629c,.016)
 panel(cradle,0,.21,-.064,.224,.16,plum)
 for(const s of sides)cut(cradle,.083*s,.022,0,.025,.021,.035,gold)
 for(let i=0;i<3;i++){
  const q=local(cradle,(i-1)*.072,.142+.037*(i%2),.033)
  cut(q,0,0,0,.053,.064,.05,0xff75c4)
  eye(q,0,0,.047,.028,jewel[i])
 }
 // The two portrait rows keep their original faces and labels. Use the free
 // strip directly below and above them as a continuation of the shop case.
 for(const [x,y,h] of [[-.57,.403,.383],[-.57,1.504,.497]]){
  recess(x,y,1.112,h)
  rail(x,y-h/2,1.135)
  for(let j=0;j<6;j++){
   const q=local(wall,-1.04+j*.176,y-h/2+.024,-.124,-.17)
   if(y<1)card(q,.149,.304,j%2?0x94d8f4:0xcf80d8,jewel[j%5])
   else{
    slab(q,0,.193,0,.157,.386,.192,j%2?plum:berry)
    panel(q,0,.209,.098,.126,.268,ink)
    eye(q,0,.228,.101,.052,jewel[(j+2)%5])
    panel(q,0,.081,.101,.112,.012,gold)
   }
  }
 }
 // Cut crystal drops over the case, kept high above the aisle.
 for(const [i,x] of [1.48,1.961,2.571,3.464].entries()){
  const y=[2.38,2.19,2.621,2.48][i]
  const p=local(wall,x,y,.31+i*.083,-.71)
  slab(p,0,(7.48-y)*.5,0,.013,7.48-y,.013,bronze)
  cut(p,0,0,0,.105,.178,.1,i%2?0xff4899:0x45d5fb)
  slab(p,0,.137,0,.092,.037,.093,gold,.02)
  cut(p,0,.007,.098,.021,.071,.016,0xfff7cf)
 }
 // Flush marquetry across the nook. Sample the same reflected pools at
 // adjacent vertices so the colour moves continuously over the parquet.
 const tile=(x,z,even)=>{
  const col=shade(even?0x33162e:0x24122b)
  for(const [a,b,w,h,c] of pools){
   const strength=Math.exp(-(((a-x)/w)**2+((b-z)/h)**2))
   col.add(shade(c,strength))
  }
  const edge=Math.max(Math.abs(x),Math.abs(z))
  return col.multiplyScalar(Math.min(1,.18+Math.max(0,edge-.55)*2.95))
 }
 const pools=[[-1.79,.12,.39,2.28,0x843451],[-1.25,-.27,.22,1.73,0x342671],[.215,1.14,.27,.55,0x822e2a],
              [.925,-1.02,1.12,.64,0x9e193f],[1.25,.38,.49,.59,0x451f69],[.92,1.244,.35,.268,0x9f4724]]
 const step=.215
 for(let j=-11;j<=12;j++)for(let i=-9;i<=9;i++)if(!((i+j)%2)){
  const x=i*step,z=j*step
  const verts=[[x-step,floor,z],[x,floor,z+step],[x+step,floor,z],[x,floor,z-step]]
  face(verts,verts.map(([a,,b])=>tile(a,b,i%2)))
 }
 for(const r of [1.445,1.506]){
  for(let i=0;i<44;i++){
   const arc=(k,u)=>[u*cos(k*PI/22),floor+.0016,u*sin(k*PI/22)]
   const shine=.54+.51*cos(i*.43)**4
   face([arc(i,r),arc(i+1,r),arc(i+1,r+.018),arc(i,r+.018)],0xce8242,[shine,.7*shine,.47*shine,.68*shine])
  }
 }
 // Single angled gobo in the aisle, painted into the finish.
 const gobo=(x,y,z)=>[.934+x+.34*y,floor+.002+z,1.185-.34*x+y]
 const line=[[-.294,0,0],[-.13,.136,0],[.032,.164,0],[.167,.106,0],[.294,0,0]]
 for(const s of sides)stroke(gobo,line.map(([x,y,z])=>[x,s*y,z]),.015,0xe59849)
 cut(gobo,0,0,.001,.114,.145,0,0xffac51)
 cut(gobo,0,0,.002,.027,.118,0,0x5b1f36)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(index)
 const shop=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 shop.name='Cabinet 13 • trinket shop'
 shop.position.copy(V(-37,G,68.5))
 group.add(shop)
}

// ================================================================================================================
// MUTATION STATION (Studio 83, keep-preferred): "Strong keep. Explore six to ten characters, each with several replacement heads."
// Black card, a wordmark built from monster letters, a clear tray with a big orange one-eyed A, a blue crest head and a pink
// spring body part. The display below is a rainbow-panel wall: letter wordmark, a ledge of eight swappable characters, a rack
// of spare heads, and the hero A on a floor pedestal with its own spare parts.
// ================================================================================================================
const FONT={
 M:['X...X','XX.XX','X.X.X','X...X','X...X'], U:['X...X','X...X','X...X','X...X','.XXX.'], T:['XXXXX','..X..','..X..','..X..','..X..'],
 A:['.XXX.','X...X','XXXXX','X...X','X...X'], I:['XXXXX','..X..','..X..','..X..','XXXXX'], O:['.XXX.','X...X','X...X','X...X','.XXX.'],
 N:['X...X','XX..X','X.X.X','X..XX','X...X'], S:['.XXXX','X....','.XXX.','....X','XXXX.']}
// Per-letter monster material: [colour, bubbly?, accent]
const MAT={M:['#6a3fb0',false,'#e8d8b0'],U:['#9ee14a',false,'#d8ff9a'],T1:['#ef6a6a',false,'#fff0e0'],A:['#ff8a2a',true,'#2f5fe0'],T2:['#e6d6aa',false,'#fff6dc'],I:['#9ee14a',false,'#d8ff9a'],O:['#2f6fe0',true,'#9fc0ff'],N:['#ef6a6a',false,'#fff0e0'],S:['#2f6fe0',true,'#9fc0ff']}
const spare={crest:0,horns:1,spring:2,stalk:3,fin:4,bubbles:5}
// A replacement head, authored with its socket at the local origin (y up).
function head(f,x,y,z,kind,col,acc,sc=1){
 const {B,R,S,L,C,K}=f, p=(dx,dy,dz)=>[x+dx*sc,y+dy*sc,z+dz*sc]
 if(kind==='crest'){for(const [dz,h,t] of [[-.07,.1,-.2],[0,.14,0],[.07,.1,.2]]) K('round',x,y+h*sc*.5+.0,z+dz*sc,.035*sc,h*sc*.6,.04*sc,col,0,0,t)}
 else if(kind==='horns'){for(const dz of [-1,1]){L([x,y,z+dz*.05*sc],[x-.01*sc,y+.09*sc,z+dz*.1*sc],.016*sc,acc);S(x-.01*sc,y+.095*sc,z+dz*.1*sc,.018*sc,acc)}}
 else if(kind==='spring'){for(let i=0;i<4;i++) K('round',x,y+(.02+i*.035)*sc,z,.05*sc,.015*sc,.05*sc,col)}
 else if(kind==='stalk'){L([x,y,z],[x,y+.1*sc,z],.008*sc,acc);S(x,y+.115*sc,z,.025*sc,col);S(x-.015*sc,y+.12*sc,z,.01*sc,INK)}
 else if(kind==='fin'){K('tri',x,y,z,.1*sc,.12*sc,.012*sc,col,0,0,0);K('tri',x-.01*sc,y+.02*sc,z-.05*sc,.05*sc,.08*sc,.012*sc,acc,0,0,0)}
 else if(kind==='bubbles'){for(const [dx,dy,dz,r] of [[0,.03,0,.04],[.0,.075,.04,.028],[.0,.06,-.04,.025]]) S(x+dx*sc,y+dy*sc,z+dz*sc,r*sc,col)}
}
// A little swappable character: body shape, big eye, feet, current head.
function critter(f,x,y,z,body,col,eye,hk,hcol,hacc,sc=1){
 const {B,R,S,L,C,K}=f
 for(const dz of [-1,1]) R(x,y+.02*sc,z+dz*.045*sc,.05*sc,.025*sc,.04*sc,col)        // feet
 if(body==='tri'){K('tri',x,y+.04*sc,z,.15*sc,.2*sc,.11*sc,col,0,PI/2,0);B(x-.03*sc,y+.07*sc,z,.06*sc,.09*sc,.05*sc,'#14131a')}   // A-shaped body with its dark arch
 else if(body==='dome') K('dome',x,y+.03*sc,z,.095*sc,.2*sc,.095*sc,col)
 else if(body==='flute') K('flute',x,y+.13*sc,z,.085*sc,.2*sc,.085*sc,col)
 else if(body==='box') B(x,y+.14*sc,z,.1*sc,.2*sc,.12*sc,col)
 else R(x,y+.13*sc,z,.09*sc,.1*sc,.09*sc,col)
 const ey=y+.14*sc
 S(x-.07*sc,ey,z,.034*sc,'#f4f8e0'); S(x-.098*sc,ey,z,.02*sc,eye,true); S(x-.112*sc,ey,z,.01*sc,INK)
 K('dome',x-.07*sc,ey+.012*sc,z,.037*sc,.03*sc,.037*sc,'#e88a2a',0,0,0)               // lid
 for(let i=0;i<4;i++) S(x-.05*sc,y+.05*sc+.05*sc*(i%2),z+(i-1.5)*.04*sc,.012*sc,tint(col,.35))   // nubbly skin
 head(f,x,y+.26*sc,z,hk,hcol,hacc,sc)
}
function mutation(f){
 const {B,R,S,L,C,K,plate}=f
 const black='#14131a', tray='#1d1b26'
 // black card panel with a rainbow header band and the monster-letter wordmark
 B(-.03,1.45,0,.06,2.2,3.0,black)
 const rainbow=['#7a3fd0','#2f6fe0','#2fb86a','#f4d24a','#ff8a2a','#ef4040']
 rainbow.forEach((c,i)=>B(-.07,2.5-i*.0,-1.25+i*.5,.025,.07,.5,c,true))
 const px=.058
 const row=(word,y0,mats)=>{
  const n=word.length, pitch=.36, z0=-(n-1)*pitch/2
  for(let k=0;k<n;k++){
   const g=FONT[word[k]], [col,bub,acc]=MAT[mats[k]], zc=-(z0+k*pitch)   // lz+ is the viewer's left at a west-facing wall
   for(let r=0;r<5;r++) for(let c=0;c<5;c++) if(g[r][c]==='X'){
    const z=zc-(c-2)*px, y=y0+(4-r)*px
    if(bub) R(-.075,y,z,.03,px*.56,px*.56,col); else B(-.07,y,z,.03,px*.94,px*.94,col)
   }
   if(mats[k]==='A'){S(-.1,y0+2.6*px,zc,.028,'#8fe030',true);S(-.12,y0+2.6*px,zc,.012,INK);for(const dz of [-1,0,1]) R(-.075,y0+5.4*px,zc+dz*.05,.02,.04,.02,acc)}   // the one green eye and blue crest
   if(mats[k]==='M'){for(const dz of [-1,1]) K('spire',-.075,y0+5.6*px,zc+dz*2*px,.015,.06,.015,acc)}
   if(mats[k]==='U'||mats[k]==='I'){for(let r=0;r<5;r++) S(-.09,y0+r*px+.01,zc,.004,'#ffe040',true)}    // glowing vial veins
  }
 }
 row('MUTATION',2.12,['M','U','T1','A','T2','I','O','N'])
 row('STATION',1.74,['S','T1','A','T2','I','O','N'])
 // ledge with the eight swappable characters, a row of spare heads on pegs along its front, and a rainbow lip
 B(-.27,1.12,0,.54,.05,2.9,tray); B(-.555,1.1,0,.03,.14,2.9,black)
 rainbow.forEach((c,i)=>B(-.572,1.155,-1.2+i*.48,.012,.035,.48,c,true))
 const bodies=[['tri','#ff8a2a','#8fe030','crest','#2f5fe0','#e8d8b0'],['dome','#6a3fb0','#ffd24a','horns','#e8d8b0','#e8d8b0'],['flute','#9ee14a','#e8408a','spring','#ef6a6a','#ef6a6a'],
  ['box','#ef6a6a','#40c0ff','stalk','#ffd24a','#ffd24a'],['round','#2f6fe0','#ff8a2a','bubbles','#9fe0ff','#9fe0ff'],['tri','#e6d6aa','#40d0a0','fin','#6a3fb0','#2fb86a'],
  ['dome','#ff6aa8','#8fe030','crest','#ffd24a','#ffd24a'],['flute','#40c0b0','#ff6a40','horns','#ffffff','#ffffff']]
 bodies.forEach((b,i)=>critter(f,-.17,1.145,-1.2+i*.34,b[0],b[1],b[2],b[3],b[4],b[5],.95))
 const kinds=['crest','horns','spring','stalk','fin','bubbles']
 for(let i=0;i<12;i++){const z=-1.3+i*.236,k=kinds[i%6];C(-.46,1.145,z,.02,.02,'#2a2836');head(f,-.46,1.165,z,k,['#2f5fe0','#e8d8b0','#ef6a6a','#ffd24a','#6a3fb0','#9fe0ff'][i%6],['#e8d8b0','#2fb86a','#ffffff','#ef6a6a','#ff8a2a','#ffffff'][(i+2)%6],.8)}
 // hero tray on the floor: big orange A, a spare blue crest cap and a pink spring body part, each in its own clear well
 B(-.38,.17,0,.7,.34,.74,black); B(-.74,.16,0,.02,.3,.74,tray)
 rainbow.forEach((c,i)=>B(-.745,.3-i*.045,0,.012,.03,.7,c,true))
 B(-.38,.35,0,.62,.02,.66,'#1d1b26')
 critter(f,-.42,.36,0,'tri','#ff8a2a','#8fe030','crest','#2f5fe0','#e8d8b0',1.7)
 for(const z of [-1,1]){B(-.38,.17,z*.62,.5,.34,.46,black);B(-.38,.35,z*.62,.44,.02,.4,tray)}
 // the blue crest cap in a well, the pink spring in the other
 K('dome',-.38,.36,.62,.15,.1,.1,'#2f5fe0'); for(const dz of [-1,0,1]) R(-.38,.46,.62+dz*.07,.04,.07,.045,'#2f5fe0')
 B(-.4,.41,.62,.05,.02,.05,tray)
 for(let i=0;i<5;i++) K('round',-.38,.38+i*.04,-.62,.1,.02,.1,'#ef6a6a'); B(-.38,.58,-.62,.04,.04,.04,'#f09090')
 plate('MUTATION STATION',-.76,.2,0,1.1,.16,black,'#ffd24a')
 plate('SWAP THE HEADS',-.575,1.07,0,1.2,.08,'#2a2836','#ffffff')
}

// ================================================================================================================
// placement
// ================================================================================================================
const G=ctx.D.levels['G']+.08, L0=ctx.D.levels['0']+.08

// A low display plinth: top surface at y0+h. Colour, trim colour.
function plinth(nx,y0,nz,w,d,h,col,trim){
 ctx.put('box',nx,y0+h/2,nz,w,h,d,col,0,0,0,false)
 ctx.put('box',nx,y0+h+.012,nz,w+.06,.024,d+.06,trim,0,0,0,true)      // polish2: the trim is lit so the plinth edge shows at night
}

// Split Grins. The six cast clones retain the authored maps and normal detail.
// Add a local key, a coloured rim and reflected footlight in the model frame.
// Cast copies outside this case continue to use their unmodified material.
function grinLight(child,turn,colour,fill){
 const c=cos(turn),s=sin(turn),lamp=new T.Color(colour)
 child.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,{position:p,normal:n}=g.attributes
  const geo=new T.BufferGeometry(),rgb=new Float32Array(p.count*3)
  for(const [k,v] of Object.entries(g.attributes))geo.setAttribute(k,v)
  geo.setIndex(g.index)
  for(let i=0;i<p.count;i++){
   const u=n.getX(i)*c+n.getZ(i)*s,v=n.getY(i),w=n.getZ(i)*c-n.getX(i)*s
   const key=Math.max(0,.79*w+.48*v-.37*u),rim=(1-Math.abs(w))**3
   const pool=Math.max(0,1-p.getY(i)*2.5)*Math.max(0,.5-v)
   const bounce=fill*(rim*2.8+pool*2.4)
   rgb.set([fill*(.98+key*1.32)+bounce*lamp.r,fill*(.88+key*1.1)+bounce*lamp.g,
            fill*(1.04+key*1.24+rim*.82)+bounce*lamp.b],3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  o.geometry=geo
  const m=o.material=o.material.clone()
  m.vertexColors=true
  if(m.emissiveMap)m.emissiveIntensity*=1.58
  // Keep a little of the stage light when the gallery switches to night.
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\ntotalEmissiveRadiance += .24 * diffuseColor.rgb;')
  }
 })
}

function grinCounter(){
 const cx=-37.425,wall=60.4,group=ctx.groups.detailsG,stage=new T.Group()
 stage.position.copy(V(cx,G,wall))
 stage.rotation.y=PI // Right and forward from the guest's point of view.
 group.add(stage)
 const ink=0x1a081e,plum=0x501338,wine=0x8d113a,berry=0xdf1642,gold=0xffac36,
       amber=0xba501c,ivory=0xffedb0,opal=0xfff8e1,sides=[-1,1]
 const batch=()=>({pos:[],rgb:[],ix:[]}),paint=batch(),glass=batch(),colours=new Map()
 function tint(c,f=1){
  if(!colours.has(c))colours.set(c,new T.Color(c))
  return colours.get(c).clone().multiplyScalar(f)
 }
 function face(pts,col,light,alpha){
  const {pos,rgb,ix}=alpha?glass:paint,first=pos.length/3
  pts.forEach((p,i)=>{
   pos.push(...p)
   const c=Array.isArray(col)?col[i]:col
   rgb.push(...(c.isColor?c:tint(c,light?.[i]??1)).toArray())
   if(alpha)rgb.push(alpha[i])
   if(i>=2)ix.push(first,first+i-1,first+i)
  })
 }
 const ring=(n,f)=>Array.from({length:n},(_,j)=>f(2*PI*j/n,j))
 const oval=(x,y,z,w,h,n=10)=>ring(n,a=>[x+w*cos(a),y+h*sin(a),z])
 function join(a,b,c,tones,alpha){
  a.forEach((p,i)=>{
   const j=(i+1)%a.length
   face([p,a[j],b[j],b[i]],c,tones,alpha)
  })
 }
 function line(a,b,r,c){
  const [x,y,z]=a,[u,v,w]=b,t=r/Math.hypot(u-x,v-y),h=(v-y)*t,k=(x-u)*t
  face([[x-h,y-k,z],[u-h,v-k,w],[u+h,v+k,w],[x+h,y+k,z]],c,[.48,.76,1.1,1.55])
 }
 function gem(x,y,z,w,h,c){
  const tip=[x-w*.24,y+h*.19,z+w*.39],p=oval(x,y,z,w,h,4)
  p.forEach((a,i)=>face([a,p[(i+1)%4],tip],c,[.65,.46,[1.3,2.45,.85,.48][i]]))
 }
 function slab(x,y,z,w,h,d,c){
  const row=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,y+t*h/2,z+v*d/2])
  const cap=row(1)
  join(row(-1),cap,c,[.26,.52,1.33,.93])
  face(cap,c,[.39,.62,1.32,1.05])
 }
 function tooth(x,y,z,w,h,lean,c=opal){
  const crown=(t,r)=>ring(7,a=>[x+lean*t*t+w*r*cos(a),y-h*t,z+w*r*sin(a)*.82])
  const a=crown(0,.88),b=crown(.32,1),d=crown(.72,.57),tip=crown(1,.08)
  join(a,b,0xffc88e,[.43,.26,.98,1.12])
  join(b,d,c,[.73,1.17,.96,.54])
  join(d,tip,c,[.82,.58,1.2,.89])
  face(tip,ivory)
  gem(x-w*.26+lean*.21,y-h*.455,z+w*.753,w*.105,Math.abs(h)*.108,0xffffff)
 }
 // The lower jaw. Feet and push mechanisms are recessed inside the original lip.
 slab(0,.134,.595,4.51,.308,1.19,plum)
 slab(0,.008,.621,4.545,.048,1.242,0xab2947)
 slab(0,.025,.625,4.562,.012,1.25,gold)
 slab(0,.288,.631,4.58,.026,1.262,amber)
 slab(0,.312,.637,4.60,.024,1.274,gold)
 slab(0,.215,1.224,4.42,.159,.056,amber)
 for(const s of sides){
  for(const z of [.123,1.122])slab(s*2.096,-.044,z,.258,.066,.216,amber)
  for(let i=0;i<3;i++)tooth(s*(2.186-.067*i),.034,1.204,.043,-.139+.033*i,-s*.014,0xf09aff)
  slab(s*2.231,.174,1.193,.062,.288,.097,gold)
 }
 for(let i=-2;i<=2;i++){
  const arch=(r,j)=>[i*.75+r*cos(j*PI/7),.031+r*.61*sin(j*PI/7),1.228]
  for(let j=0;j<7;j++){
   face([[i*.75,.031,1.228],arch(.149,j),arch(.149,j+1)],[0xffe9ff,0xad1bc8,0xe256ff])
   line(arch(.157,j),arch(.157,j+1),.008,gold)
  }
 }
 // Deepening ribs in the mouth. Feather the colour across each fluted return.
 slab(0,1.326,.005,4.542,2.125,.069,0x1f0f31)
 const rib=(t,r)=>[r*2.27*cos(t),.32+r*2.02*sin(t)**.53,.044+r*.072]
 for(let k=0;k<5;k++)for(let j=0;j<24;j++){
  const a=j*PI/24,b=(j+1)*PI/24,r=1-k*.118
  for(const [u,v,c] of [[0,.023,0x983474],[.023,.118,k%2?0x3a3666:0x352045]]){
   face([rib(a,r-u),rib(b,r-u),rib(b,r-v),rib(a,r-v)],c,[.41,.57,1.08,1.26])
  }
 }
 // Velvet scallops in front of the suspended tooth lights. Fold peaks catch
 // the raspberry uplight, the underside collapses into a blackcurrant shadow.
 function hem(u){
  return 1.86-.055*cos(13*u)-.362*Math.max(0,Math.min(1,(u-1.19)*1.34))
 }
 for(const s of sides){
  const fold=(i,t)=>{
   const u=2.275*i/44
   return [s*u,hem(u)+t*(.455+.095*sin(u*5)),1.018-.051*(i%2)-.16*t*t+.03*cos(u*9)]
  }
  for(let i=0;i<44;i++){
   for(const [a,b,c] of [[0,.17,wine],[.17,.39,plum],[.39,.79,0xb3103d],[.79,1,wine]]){
    face([fold(i,a),fold(i+1,a),fold(i+1,b),fold(i,b)],c,i%2?[.3,1.6,.8,.15]:[.89,.19,.24,1.2])
   }
   const p=fold(i,0),q=fold(i+1,0)
   line(p,q,.013,gold)
   face([p,q,[q[0],q[1]-.055,q[2]],[p[0],p[1]-.047,p[2]]],gold,[.42,.76,1.42,.62])
   const a=fold(i,1),b=fold(i+1,1)
   face([a,b,[b[0],b[1],.03],[a[0],a[1],.03]],plum,[.99,.5,.12,.22])
  }
  for(const [x,w,h] of [[.184,.079,.161],[.349,.093,.192],[.941,.116,.238],[1.193,.122,.271],[1.453,.109,.242],[1.732,.122,.194],[2.094,.151,.446]]){
   tooth(x*s,hem(x)+.04,.887,w,h,-s*w*.39)
  }
  // Pulled side curtains terminate behind the cast, clear of the outstretched hands.
  for(let j=0;j<8;j++){
   const edge=(k,y)=>[s*(2.267-k*(.016+.019*Math.abs(y-.98))),y,.19+.029*k+.036*(k%2)]
   for(const [a,b] of [[.325,.98],[.98,1.94]]){
    face([edge(j,a),edge(j+1,a),edge(j+1,b),edge(j,b)],wine,j%2?[1,.21,.09,1.54]:[.25,1.48,.98,.14])
   }
  }
  for(const [i,u] of [1.393,1.711,2.038].entries()){
   const x=s*u,y=[2.012,1.898,1.762][i]
   const lid=(r,z)=>ring(12,a=>[x+.19*r*cos(a),y+.109*r*sin(a)*(1-.46*Math.abs(cos(a))),z])
   join(lid(1.08,1.04),lid(.92,1.086),gold,[.31,.68,1.34,.62])
   face(lid(.92,1.085),ink)
   join(lid(.84,1.088),lid(.54,1.11),0xff9223,[.41,.72,1.54,1.06])
   face(lid(.54,1.11),0xffdf47)
   gem(x+s*[.023,-.033,.002][i],y,1.113,.018,.078,0x17091c)
   gem(x-.039,y+.032,1.127,.018,.019,0xffffff)
  }
  // Exposed spring and jewelled end pin for the die-cut theatre sign.
  slab(s*1.334,2.176,1.04,.062,.29,.073,amber)
  for(const y of [2.063,2.29])gem(s*1.334,y,1.082,.051,.044,gold)
  for(let j=0;j<6;j++)line([s*(1.128+j*.032),2.123,1.079],[s*(1.157+j*.032),2.224,1.079],.009,ivory)
 }
 const logo=new T.TextureLoader().load(grinLogo,()=>globalThis.study?.draw?.())
 logo.colorSpace=T.SRGBColorSpace
 const badge=new T.Mesh(new T.PlaneGeometry(2.376,2.376*376/1254),new T.MeshBasicMaterial({map:logo,alphaTest:.4}))
 badge.position.set(0,2.075,1.146)
 stage.add(badge)
 // Scalloped enamel surround and shadow, behind the printed face.
 for(let i=0;i<11;i++){
  const x=(i-5)*.207
  join(oval(x,2.052,.987,.171,.277),oval(x,2.052,1.131,.167,.277),0x561537,[.25,.63,.9,1.08])
  face(oval(x,2.052,1.131,.167,.277),ink)
 }
 // Individual press faces. Raise the pictograms off the domed enamel.
 function button(x,i,c){
  const y=.076
  slab(x,.053,1.213,.106,.097,.032,ink)
  for(let k=0;k<3;k++)line([x-.071,.044+k*.027,1.225],[x+.071,.058+k*.027,1.225],.008,gold)
  const cap=(r,z)=>ring(12,a=>[x+r*.135*cos(a),y+r*.084*sin(a),z-r*.019*sin(a)])
  join(cap(1,1.202),cap(1,1.23),amber,[.21,.5,.94,.98])
  join(cap(1,1.23),cap(.866,1.24),gold,[.42,1,1.62,.68])
  join(cap(.866,1.24),cap(.67,1.252),c,[.26,.58,1,1.24])
  face(cap(.67,1.252),c,[1.1,1.6,1.12,1.36,1.42,1,.75,.63,.47,.59,.87,.92])
  const p=(u,v)=>[x+.055*u,y+.044*v,1.258-.01*v]
  const mark=(a,b,r=.006)=>line(p(...a),p(...b),r,opal)
  const disc=(a,b,r,col=opal)=>face(ring(8,t=>p(a+r*cos(t),b+r*sin(t))),col)
  if(i===0){
   mark([0,-.67],[0,.72])
   for(let j=0;j<3;j++)for(const s of sides){
    const v=.77-j*.57
    mark([0,v],[s*(.55+j*.14),v-.13])
    mark([s*(.55+j*.14),v-.13],[s*(.69+j*.14),v-.38])
   }
  }else if(i===1){
   face([p(-1.11,0),p(-.47,.68),p(.47,.68),p(1.11,0),p(.47,-.68),p(-.47,-.68)],opal)
   face([p(-.24,0),p(0,.67),p(.24,0),p(0,-.67)],wine)
  }else if(i===2){
   disc(0,-.14,.61)
   for(let j=0;j<5;j++)mark([(j-2)*.21,0],[(j-2)*.398,.96-.155*(j-2)**2],.0066)
  }else if(i===3){
   for(const s of sides)face([p(0,.63),p(.42*s,.87),p(.82*s,.62),p(.56*s,-.91),p(.32*s,-.79),p(0,-.08)],opal)
  }else if(i===4){
   for(const [a,b,r] of [[-.54,-.27,.51],[.47,-.35,.38],[.21,.54,.47]]){
    disc(a,b,r)
    disc(a+.033,b-.071,r*.55,c)
   }
  }else{
   for(const d of [-.6,0,.6])face([p(d-.42,-.83),p(d-.2,.28),p(d+.37,.86),p(d+.1,.1)],opal)
  }
 }
 const order=[
  // Cast, inscription, sculpt yaw, footlight, velvet, window height, fill.
  ['ribcage_brute','Gorehusk',0,0xff631f,0x62233d,.817,1.35],
  ['maw_maiden','Madame Devoura',0,0xfe1d59,0x82104d,.961,1.29],
  ['apron_ghoul','Tallowgob',0,0xbb4cff,0x531876,1.035,1.19],
  ['mab_milktooth','Mab Milktooth',0,0xffb236,0xc44b60,.974,.83],
  ['frill_gulper','Mirebelly',-1.18,0x34ef7d,0x0c5d58,.89,1.42],
  ['seam_stalker','Hushlurk',-1.15,0x24cced,0x133969,1.012,1.4]
 ]
 const foot=.421,dz=.75
 order.forEach(([id,name,turn,c,cloth,h,fill],i)=>{
  const x=(i-2.5)*.75
  const mount=new T.Group()
  mount.addEventListener('childadded',({child})=>grinLight(child,turn,c,fill))
  group.add(mount)
  placeCast(mount,id,V(cx-x,G+foot,wall+dz),[.69,1.04,.84],PI,false,turn)
  ctx.sign(name,cx-x,G+.205,wall+1.266,.722,.137,'#30102b',PI,'#fff0bc')
  button(x,i,c)
  // A folded foil cartouche opens into each case. Side wings share the
  // display colour but turn inward to catch the lamp from the opposite side.
  const carton=(u,y,z)=>[x+u,y,z+.196+u*(i-2.5)*.057]
  const low=.333,top=foot+h-.076
  const card=(w,base,roof,z)=>[carton(-w,base,z),carton(-w,roof-.102,z),carton(0,roof,z),carton(w,roof-.102,z),carton(w,base,z)]
  const a=card(.319,low,top,0),b=card(.307,low,top-.016,.007),d=card(.252,low,top-.086,.012)
  join(a,b,gold,[.25,.62,1.33,.57])
  join(b,d,cloth,[1.6,1.05,.35,.53])
  const inset=card(.242,low+.006,top-.101,.015)
  join(d,inset,ivory,[.51,.36,.78,.32])
  const bright=tint(c,.39).add(tint(0xffc897,.095))
  face(inset,[bright,tint(cloth,.21),tint(cloth,.43),tint(cloth,.33),bright])
  for(const s of sides){
   const wing=carton(s*.36,low,.073),end=carton(s*.36,top-.172,.073)
   face([carton(s*.319,low,0),wing,end,carton(s*.319,top-.102,0)],cloth,[.21,.67,.93,.42])
   line(wing,end,.004,gold)
   const [u,,v]=carton(.278*s,0,.024)
   line([u,low,v],[u,top-.104,v],.002,gold)
   for(const f of [.31,.76]){
    const y=low+(top-low)*f
    gem(u,y,v+.006,.039,.044,gold)
    gem(u,y,v+.022,.009,.032,ink)
   }
  }
  // The cloche follows a softened rectangular footprint. This preserves
  // clearance for Mirebelly's rear feet and the extended front claws.
  const sq=v=>Math.sign(v)*Math.sqrt(Math.abs(v))
  const lip=(y,r,depth=.437)=>ring(16,a=>[x+.36*r*sq(cos(a)),y,dz+depth*r*sq(sin(a))])
  const trim=[0xff8d32,0xffdb74,0xffb725,0xfff5bb,0x96ff64,0x91ffea][i]
  const base=lip(.325,.971),rim=lip(.351,1),edge=lip(.398,1),topEdge=lip(.418,.984)
  join(base,rim,amber,[.27,.62,1.19,.83])
  join(rim,edge,cloth,[.62,.21,1.68,.86])
  join(edge,topEdge,trim,[.67,.93,1.52,.84])
  const core=lip(foot,.874)
  join(topEdge,core,c,[1.65,.92,.61,1.19])
  face(core,cloth)
  for(let j=0;j<8;j++){
   const [u,,z]=rim[j],[v,,w]=rim[j+1],a=(u+v)/2,b=(z+w)/2
   if(i===1||i===2||i===5){
    const size=i===1?.04:i===2?.022+.021*(j%2):.014
    face([[u,.4,z+.001],[v,.4,w+.001],[a,.392-size,b+.005]],trim,[.56,1.3,.84])
   }
   gem(a,.37,b+.007,i===4?.025:.018,i===3?.019:.025,i%2===0?trim:gold)
  }
  // Soft, deliberately narrow glass highlights at the returns only.
  // No opaque sill, vertical bars or highlights in front of the faces.
  const dome=foot+h,shoulder=lip(dome-.157,1),crown=lip(dome-.036,.842)
  join(topEdge,shoulder,c,null,[.088,.088,.017,.017])
  join(shoulder,crown,0xfff8f2,null,[.018,.018,.073,.073])
  const roof=lip(dome,.512)
  join(crown,roof,c,null,[.111,.111,.016,.016])
  face(roof,opal,null,roof.map(()=>.026))
  for(const j of [7,8,15,0]){
   const a=shoulder[j],b=crown[j],p=topEdge[j]
   const offset=(pt,d)=>[pt[0]+d*(x-pt[0]),pt[1],pt[2]+.002]
   face([p,a,offset(a,.028),offset(p,.012)],ivory,null,[.093,.33,.07,.023])
   face([a,b,offset(b,.064),offset(a,.028)],opal,null,[.18,.69,.1,.26])
  }
  const point=[x,1.824,.615]
  face([point,[x-.344,.408,.465],[x+.344,.408,.465]],c,null,[.35,.012,.012])
  // Low elliptical shadow pools under the feet. Deliberately separate
  // the shoes on the two lanky figures.
  const shadow=(u,v,w,d)=>face(ring(9,t=>[x+u+w*cos(t),foot+.001,dz+v+d*sin(t)]),ink)
  if(i===0){for(const s of sides)shadow(.244*s,.126,.102,.118)}
  else if(i===2||i===3){
   for(const s of sides)shadow(i===2?s*.197-.029:s*.052-.027,i===2?s*.087:0,.085,.089)
  }else if(i===5){
   shadow(-.112,.012,.121,.095)
   shadow(.253,.169,.101,.123)
  }else shadow(0,.004,.338,.342)
 })
 // Wall-hung windups and a gathered curtain to the left of the case.
 // Keep the rack shallow and entirely on the solid return before the door.
 const pleat=(j,y)=>[-3.77+j*(.048+.038*Math.abs(y-1.284)),y,.125+.058*(j%2)]
 for(let j=0;j<11;j++){
  for(const [a,b] of [[.048,1.284],[1.284,2.694]]){
   face([pleat(j,a),pleat(j+1,a),pleat(j+1,b),pleat(j,b)],wine,j%2?[1.58,.16,.27,1.08]:[.17,1.03,1.77,.21])
  }
  line(pleat(j,.048),pleat(j+1,.048),.019,gold)
 }
 slab(-3.49,1.283,.193,.565,.061,.028,gold)
 gem(-3.286,1.174,.218,.059,.13,gold)
 gem(-3.286,1.147,.239,.027,.047,ink)
 for(let j=0;j<3;j++){
  const x=-2.754,y=.496+j*.477
  slab(x,y+.167,.125,.516,.024,.036,amber)
  for(const s of sides){
   line([x+s*.078,y+.174,.144],[x+s*.078,y+.088,.149],.005,gold)
   slab(x,y+s*.058,.152,.284,.051,.115,j===1?wine:berry)
   for(let k=-2;k<=2;k++){
    const u=x+k*.051,v=y+s*(.026+.004*(k%2))
    face(oval(u,v,.212,.024,.024,6),opal,[.82,.93,1.05,1,.49,.59])
   }
   join(oval(x+.227,y+.034*s,.174,.037,.037,7),oval(x+.227,y+.034*s,.178,.021,.021,7),gold,[.52,1.23,.82,.48])
  }
  line([x+.129,y,.168],[x+.218,y,.172],.012,gold)
 }
 // Flush checked stone reflecting the six footlights and the bites between
 // them. Sample shared corners in world space and leave the aisle clear.
 const floor=-.073
 function reflection(x,z,j){
  const a=tint(j?0x38172e:0x52203c)
  const dist=Math.max(0,z-1.25)
  const t=(x+.041*sin(83*z+6*x))/.75+2.5,i=Math.max(0,Math.min(5,Math.round(t)))
  const patch=Math.exp(-((t-i)**2*11+dist**2*2.95))*(.44+.23*cos(63*z+13*x))
  a.add(tint(order[i][3],patch))
  a.add(tint(0xf244cc,.29*Math.exp(-dist*dist*2.9)*sin(t*PI)**6))
  if(Math.abs(x)<2.33)a.multiplyScalar(Math.min(1,.164+dist*3.88))
  return a
 }
 for(let i=-15;i<10;i++)for(let j=0;j<12;j++){
  const tile=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[Math.min(2.4,a*.25),floor,.016+b*.25])
  face(tile,tile.map(([x,,z])=>reflection(x,z,(i+j)%2)))
 }
 for(let k=0;k<31;k++){
  const curve=(i,d)=>[-2.43+.055*i-.368*sin(.179*i)+d,floor+.002,.511+.078*i]
  face([curve(k,0),curve(k,.051),curve(k+1,.051),curve(k+1,0)],gold,[.221,.62,.31,.135])
 }
 for(const [b,name,transparent] of [[paint,'Split Grins • Devoura counter',false],[glass,'Split Grins • cloches and light',true]]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,transparent?4:3))
  g.setIndex(b.ix)
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent,depthWrite:!transparent})
  m.forceSinglePass=true
  const shop=new T.Mesh(g,m)
  shop.name=name
  stage.add(shop)
 }
}

export default function build(){
 // ---- SPLIT GRINS pocket (Grin Theatre, level G): south wall z 60.3, aisle north of the plinth stays 2.4 m ---------------
 ctx.group('detailsG')
 grinCounter()
 // ---- Cabinet 13: Madam Lining beside the L1/W run (z 62.5..69.5), run face x -39.05; aisle to the seats x -34.7 ---------
 liningCounter()

 // ---- GOO SLUICE (level 0): east wall, x -29.0..-28.15 ---------------------------------------------------------------
 ctx.group('details0')
 {
  const f=frame(-28.18,L0,34.5,0,1)      // polish2 had moved this to z 40.1 to dodge the old Mondomold island; goo2 has since moved Mondomold away and put the foam blaster at z 38.75..39.55
  mutation(f)
  // Goo Crew / Gloop Lab stand
  const nz=37.5, ex=-28.18
  ctx.put('box',ex-.04,L0+1.2,nz,.06,1.8,1.9,'#12383a',0,0,0,false)
  ctx.sign('Goo Crew',ex-.1,L0+1.95,nz+.5,.8,.2,'#12383a',-PI/2,'#d4f06a')
  ctx.sign('Gloop Lab',ex-.1,L0+1.95,nz-.5,.8,.2,'#12383a',-PI/2,'#7ee8ff')
  for(const [dz,key] of [[.5,'jelly'],[-.5,'bubble']]){
   plinth(ex-.38,L0,nz+dz,.7,.7,.4,key==='jelly'?'#ff4fa3':'#3a2a6a',key==='jelly'?'#d4f06a':'#7ee8ff')
   if(key==='jelly') placeCast(ctx.groups.details0,'jellykeep',V(ex-.38,L0+.424,nz+dz),[.69,1.19,.69],-PI/2)
   else bubblepox(frame(ex-.38,L0+.4,nz+dz,0,1.15))
  }
 }

 // ---- UNDERSTONE: Deep Glow cradle in the south-east pocket (aisle to S5/I stays 4 m, S5/E gap 0.3 m) ----------------
 {
  const x0=2.1, x1=5.4, z0=57.5, cx=(x0+x1)/2
  ctx.put('box',cx,L0+1.2,z0+.04,x1-x0,2.2,.06,'#4d4290',0,0,0,true)      // polish2: lit violet backdrop, the granite Vug and the cloaked figures read against it
  ctx.sign('Deep Glow',cx,L0+2.05,z0+.09,2.2,.4,'#3a2370',PI,'#ffe14a')
  // rock cradle: dark base slab, rough boulders on the rim, crystal clusters at both ends
  plinth(cx,L0,z0+.7,x1-x0,1.2,.22,'#2b2540','#6a4ac0')
  for(const [dx,dz,s] of [[-1.5,-.4,.32],[-1.35,.45,.22],[1.5,-.35,.3],[1.4,.5,.2],[0,-.55,.2]]) ctx.put('stone',cx+dx,L0+.22+s*.4,z0+.7+dz,s,s*.8,s,'#3b3550',0,dx,0)
  for(const [dx,dz,h] of [[-1.45,-.1,.9],[-1.6,.2,.6],[1.5,.0,.8],[1.62,-.2,.55],[1.4,.25,.5]]){
   ctx.put('spire',cx+dx,L0+.22+h/2,z0+.7+dz,.09,h,.09,'#8f45d8',0,0,0,false); ctx.put('spire',cx+dx,L0+.22+h*.88,z0+.7+dz,.04,h*.25,.04,'#7ff0ff',0,0,0,true)}
  // facing north, 1.0 m spacing: Shardling, Dame Clast (with the crystal creatures), Vug
  placeCast(ctx.groups.details0,'dame_clast',V(cx,L0+.244,z0+.7),[.88,1.42,.96],PI)
  ctx.sign('Dame Clast',cx,L0+.1,z0+1.32,.8,.14,'#3a2370',PI,'#ffe14a')
  for(const [dx,fn,sc,name] of [[-1.0,shardling,1.1,'Shardling'],[1.0,vug,1.1,'Vug']]){
   const f=frame(cx+dx,L0+.22,z0+.7,-PI/2,sc); fn(f)
   ctx.sign(name,cx+dx,L0+.1,z0+1.32,.8,.14,'#3a2370',0,'#ffe14a')
  }
 }

 // ---- AGATE LAGOON: Sniffle's walnut cabinet at the west end of the aisle, facing east -----------------------------------
 {
  const nx=-35.0, nz=48.3
  const walnut='#4a2d22', wl='#6a4030'
  ctx.put('box',nx-.28,L0+.9,nz,.06,1.8,1.5,walnut,0,0,0,false)                  // back
  for(const dz of [-1,1]) ctx.put('box',nx-.02,L0+.9,nz+dz*.76,.5,1.8,.06,wl,0,0,0,false)  // sides
  ctx.put('box',nx-.02,L0+1.83,nz,.56,.06,1.62,wl,0,0,0,false)
  ctx.put('box',nx-.02,L0+.04,nz,.5,.08,1.5,wl,0,0,0,false)
  ctx.put('box',nx-.245,L0+.92,nz,.012,1.7,1.4,'#3d6a85',0,0,0,true)             // polish2: lit lagoon-blue back so periwinkle Sniffle and the pearls read
  for(let i=0;i<7;i++){const a=-PI*.4+i*PI*.8/6;ctx.put('seed',nx-.05,L0+1.7-.2*Math.cos(a*1.4)+.08,nz+.6*Math.sin(a),.022,.022,.022,'#f4f0e8',0,0,0,true);   // pearl chimes
   ctx.beam([nx-.05,L0+1.78,nz+.6*Math.sin(a)],[nx-.05,L0+1.55-.1*Math.cos(a*1.4),nz+.6*Math.sin(a)],.004,'#d8d0c0')}
  const f=frame(nx,L0+.08,nz,PI,1.3); sniffle(f)
  ctx.sign('Sniffle',nx+.2,L0+1.95,nz,.8,.2,'#2a1030',PI/2,'#d8c8ff')
 }
 familyCues()
}

// ---- C16 FAMILY ROUTE CUES (level 0): the bright bypass z 52..56 passes the Grin stair foot (x -32..-28, z 56) and the show
// lets out through the east door (x -20, z 70..72) onto a clear lane beside the theatre wall. Two blade signs over the bypass
// name the scary show and the straight-on family route (plates start 2.5 m up, so carts and hover traffic pass under); a calm
// green dash line follows the lane at floor level. The release gets a blade on the theatre wall and the same dash line south.
export function familyCues(){
 ctx.group('details0')
 const GREEN='#6fd6b4', PLUMD='#2c1030'
 // bypass blades: slim pole against the plinth face, arm over the lane, double-sided plates
 for(const x of [-36.4,-23.6]){
  ctx.put('post',x,1.5,55.86,.09,3.0,.09,'#3a2a48',0,0,0,false)
  ctx.put('box',x,3.28,55.2,.07,.07,1.5,'#3a2a48',0,0,0,false)                      // arm over the lane
  for(const s of [-1,1]){
   ctx.sign('Scary show',x+s*.05,3.0,54.9,2.0,.44,'#4a1a3a',s*PI/2,'#ffd27a')
   ctx.sign('Family route',x+s*.05,2.54,54.9,2.0,.44,'#14504a',s*PI/2,'#c2f7bf')
  }
 }
 // floor guide: dashed green line down the middle of the bypass, 1.1 m dashes on a 2.0 m pitch, then south along the
 // theatre's east lane so the show-release path joins it
 for(let x=-38.9;x<-18.4;x+=2.0)ctx.put('box',x,.03,54.1,1.1,.05,.18,GREEN,0,0,0,true)
 for(let z=68.9;z>55;z-=2.0)ctx.put('box',-18.9,.03,z,.18,.05,1.1,GREEN,0,0,0,true)
 // release blade: bracket off the theatre east wall, just south of the exit stair, plates facing the stair foot and the lane
 ctx.put('box',-19.45,3.3,67.4,1.1,.07,.07,'#3a2a48',0,0,0,false)
 for(const [a,dz] of [[PI,.05],[0,-.05]]){
  ctx.sign('Show exit',-19.0,3.0,67.4+dz,1.8,.40,'#4a1a3a',a,'#ffd27a')
  ctx.sign('Family route',-19.0,2.56,67.4+dz,1.8,.40,'#14504a',a,'#c2f7bf')
 }
}
