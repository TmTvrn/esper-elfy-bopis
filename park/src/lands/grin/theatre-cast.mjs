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
import {placeCast} from '../../people/sculpted-cast.mjs'
import cabinetLogo from '../../../../art-source/shelf-atlas/display-lab/prints/logos/cabinet-13.webp?url&inline'
import grinLogo from '../../../../art-source/shelf-atlas/display-lab/prints/logos/split-grins.webp?url&inline'
import liningJacquard from '../../../assets/materials/vault-lining/m08-lining-jacquard-mod-256.webp?inline'
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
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
// pendant and embroidered reverse. Bake a theatrical peach-gold brow key, cool
// iris-turquoise velvet rim, saffron silk glow and warm footlight up-bounce into
// this instance only. Its geometry attributes and all four maps stay shared.
function lightLining({child}){
 child.traverse(o=>{
  if(!o.isMesh)return
  const source=o.geometry, {position:p,normal:n}=source.attributes
  const geo=new T.BufferGeometry(), rgb=new Float32Array(3*p.count)
  for(const [name,attribute] of Object.entries(source.attributes))geo.setAttribute(name,attribute)
  geo.setIndex(source.index)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=n.getX(i),v=n.getY(i),w=n.getZ(i)
   const edge=(1-Math.abs(w))**2
   const key=Math.max(0,.68*w+.54*v-.24*u)
   const amber=Math.max(0,1-Math.hypot(x+.04,y-.594,z-.205)*10.5)
   const brow=y>.805?Math.min(1,(y-.805)*10):0
   const upBounce=Math.max(0,-v)*(.85+Math.max(0,1-y*1.15)*1.15)
   const silk=x>.11 && y<.79 && z>-.018
   // Sharpen the folds in the velvet with a narrow violet grazing light
   // from the stage rim and warm reflected light along the open seam.
   const rim=silk?0:Math.max(0,.91*Math.abs(u)+.41*v-.18*w)**4
   const seam=silk?0:Math.max(0,1-Math.abs(x-.1)*8)*Math.max(0,u)*Math.min(1,y*4)
   const fill=silk?1.44:.78
   const r=fill+1.45*key+edge*(silk?1.45:1.55)+amber*5.2+brow*.52+upBounce*1.55
   const g=fill+1.04*key+edge*(silk?.95:1.05)+amber*2.85+brow*.34+upBounce*.92
   const b=fill+1.26*key+edge*(silk?.68:4.85)+amber*.45+brow*.48+upBounce*.45+Math.max(0,-v)*.85
   rgb.set([r+2.8*rim+3*seam,g+1.1*rim+1.48*seam,b+6.2*rim+.46*seam],3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  o.geometry=geo
  o.material=o.material.clone()
  o.material.vertexColors=true
 })
}

// One opaque painted mesh (+1 additive theatrical glow mesh) for the cabinet,
// island, plush onlooker, drapes, sconces, lamps and floor. Local +Z faces the
// spectator. Frames turn the same little fittings into the wall run.
function liningCounter(){
 const group=ctx.groups.detailsG, figure=new T.Group()
 figure.addEventListener('childadded',lightLining)
 group.add(figure)
 placeCast(figure,'madam_lining',V(-36.97,G+.244,68.62),[1.14,1.25,.88],.1)
 const pos=[],rgb=[],index=[],colors=new Map(), sides=[-1,1]
 const gPos=[],gRgb=[],gIdx=[]
 const cPos=[],cRgb=[],cUv=[],cIdx=[]
 const gold=0xffb940,light=0xffec9e,bronze=0x9e4122,ink=0x170b22,berry=0x8f1543,
       wine=0x47112d,red=0xd32f46,plum=0x712050,iris=0xe26fff,night=0x080415,
       crimson=0x9e1c42,velvet=0x5c1031,teal=0x45c2bd,tealHi=0x77ece0,tealLo=0x23757f,
       butter=0xf5cf6e,cream=0xfff4d4,lilac=0xb98ee8,emerald=0x58e88c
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
 function glowFace(points,c,tones){
  const j=gPos.length/3
  points.forEach((p,i)=>{
   gPos.push(...p)
   const t=Array.isArray(c)?c[i]:c
   gRgb.push(...(t.isColor?t:shade(t,tones?.[i]??1)).toArray())
   if(i>1)gIdx.push(j,j+i-1,j+i)
  })
 }
 function clothFace(points,c,tones){
  const j=cPos.length/3
  points.forEach((p,i)=>{
   cPos.push(...p)
   cUv.push(p[0]/.55,p[1]/.55)
   const t=Array.isArray(c)?c[i]:c
   cRgb.push(...(t.isColor?t:shade(t,tones?.[i]??1)).toArray())
   if(i>1)cIdx.push(j,j+i-1,j+i)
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
 // Tapered faceted prism/cylinder for apothecary bottles, tassels, sconces & plush body.
 function prism(p,x,y,z,rBot,rTop,h,n,c,capTop=true,capBot=false){
  const lo=[],hi=[]
  for(let i=0;i<n;i++){
   const a=i*PI*2/n, ca=cos(a), sa=sin(a)
   lo.push(p(x+rBot*ca,y-h/2,z+rBot*sa))
   hi.push(p(x+rTop*ca,y+h/2,z+rTop*sa))
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n, ang=(i+.5)*PI*2/n, lit=.74+.42*sin(ang)+.22*cos(ang)
   face([lo[i],lo[j],hi[j],hi[i]],c,[lit*.66,lit*.58,lit*1.08,lit*1.2])
  }
  if(capTop&&rTop>0)face(hi,c,hi.map((_,i)=>1.12+.18*sin(i*PI*2/n)))
  if(capBot&&rBot>0)face(lo.slice().reverse(),c,lo.map(()=>.45))
 }
 function stroke(p,pts,w,c){
  for(let i=1;i<pts.length;i++){
   const [x,y,z]=pts[i-1],[a,b,d]=pts[i],len=Math.hypot(a-x,b-y)||.001,t=w/len,u=(y-b)*t,v=(a-x)*t
   face([p(x-u,y-v,z),p(a-u,b-v,d),p(a+u,b+v,d),p(x+u,y+v,z)],c,[.54,.78,1.6,1.25])
  }
 }
 function eye(p,x,y,z,r,col){
  cut(p,x,y,z,r,r*.94,.47*r,gold)
  cut(p,x,y,z+r*.28,r*.86,r*.76,.45*r,col)
  cut(p,x,y,z+r*.72,.145*r,.63*r,.05*r,night)
  cut(p,x-r*.3,y+r*.32,z+r*.62,.13*r,.16*r,0,0xffffff)
 }
 // Miniature ornate jewel-pin eye brooch for Madam's open lining & curio stands.
 function brooch(p,x,y,z,r,col){
  cut(p,x,y,z,r*1.12,r*1.05,.38*r,gold)
  for(const s of sides)cut(p,x,y+s*r*1.08,z+.14*r,.24*r,.26*r,.18*r,light)
  cut(p,x,y,z+r*.24,r*.84,r*.78,.42*r,col)
  cut(p,x,y,z+r*.66,.15*r,.62*r,.07*r,night)
  cut(p,x-r*.28,y+r*.3,z+r*.6,.15*r,.17*r,0,0xffffff)
  cut(p,x+r*.22,y-r*.24,z+r*.56,.08*r,.09*r,0,0xfff3b5)
 }
 // Tiny stoppered apothecary curio bottle with glowing core inside.
 function bottle(p,x,y,z,s,glassCol,glowCol){
  prism(p,x,y+.045*s,z,.034*s,.038*s,.09*s,6,glassCol,true,false)
  prism(p,x,y+.102*s,z,.036*s,.016*s,.028*s,6,glassCol,true,false)
  prism(p,x,y+.126*s,z,.016*s,.018*s,.024*s,6,gold,true,false)
  cut(p,x,y+.146*s,z,.018*s,.016*s,.018*s,bronze)
  cut(p,x,y+.048*s,z+.024*s,.02*s,.028*s,.014*s,glowCol)
  cut(p,x-.009*s,y+.062*s,z+.036*s,.006*s,.014*s,.003*s,0xffffff)
  const q=local(p,x,y+.05*s,z+.045*s)
  glowFace([q(-.042*s,-.042*s,0),q(.042*s,-.042*s,0),q(.042*s,.042*s,0),q(-.042*s,.042*s,0)],glowCol,[.1,.1,.65,.65])
 }
 // Gilded ogee arch trim inside Cabinet 13 shelf bays.
 function archTrim(p,x,yTop,z,w,drop,c=gold){
  const hw=w/2
  for(const s of sides){
   const a=p(x+s*hw,yTop,z),b=p(x+s*hw,yTop-drop,z),m=p(x+s*hw*.62,yTop-drop*.38,z),t=p(x,yTop-.014,z)
   face([a,b,m],berry,[.7,.5,1.1])
   face([a,m,t],wine,[.6,.95,1.15])
   stroke(p,[[x+s*hw,yTop-drop,z+.006],[x+s*hw*.62,yTop-drop*.38,z+.006],[x+s*hw*.22,yTop-.025,z+.006],[x,yTop-.012,z+.006]],.0085,c)
  }
  cut(p,x,yTop-.022,z+.009,.022,.028,.012,light)
 }
 // Hanging theater cord + gold bullion tassel.
 function tassel(p,x,yTop,z,drop,cordCol=bronze,goldCol=gold){
  slab(p,x,yTop-drop/2,z,.012,drop,.012,cordCol)
  const yb=yTop-drop
  cut(p,x,yb+.025,z,.024,.028,.024,light)
  prism(p,x,yb-.045,z,.054,.02,.11,6,goldCol,true,true)
  prism(p,x,yb-.11,z,.016,.052,.04,6,bronze,false,true)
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

 // ---- 1. GILDED MADAM LINING PLINTH & RECESSED BRASS FOOTLIGHTS ----
 // Low base remains within the original 1.26 m square. Skirt reaches the
 // actual Grin floor (76 mm below the common shop-fitting datum).
 const floor=-.073
 slab(base,0,.07,0,1.19,.28,1.19,wine,.05,false)
 for(const [y,w,h,c] of [[-.036,1.224,.069,berry],[.006,1.213,.011,bronze],[.195,1.216,.018,bronze],[.216,1.25,.026,gold],[.2365,1.218,.015,0xac5536]]){
  slab(base,0,y,0,w,h,w,c,.057)
 }
 // Sculpted gilded corner caps on all four bevelled plinth corners.
 for(const sx of sides)for(const sz of sides){
  const cap=local(base,sx*.585,.104,sz*.585,Math.atan2(sx,sz))
  slab(cap,0,0,0,.076,.22,.028,gold,.012)
  panel(cap,0,0,.016,.054,.175,berry)
  cut(cap,0,.056,.019,.018,.024,.012,light)
  cut(cap,0,-.056,.019,.018,.024,.012,light)
  cut(cap,0,0,.02,.022,.032,.014,gold)
 }
 // Satin diamonds pick up the three footlights, with dark contact under the heels.
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
  if((i+j)%2)continue
  const x=i*.105,z=j*.105
  const corners=[[x-.104,z],[x,z-.104],[x+.104,z],[x,z+.104]].map(([a,b])=>[Math.max(-.576,Math.min(.576,a)),Math.max(-.576,Math.min(.576,b))])
  const tones=corners.map(([a,b])=>{
   const spot=Math.exp(-16*(b-.45)**2)*(1.35+.7*cos(a*15))
   const ao=Math.min(1,.22+2.7*Math.hypot(a+.06,b+.09),.14+3.2*Math.hypot(a+.47,b-.34))
   return ao*(.72+.24*cos(8*a+6*b)+spot)
  })
  face(corners.map(([a,b])=>[a,.245,b]),i%2?0xe89038:0xbd5e2c,tones)
 }
 for(const [x,z,w,d] of [[-.445,.354,.134,.106],[-.064,-.043,.069,.049],[.026,-.16,.06,.045],[-.218,-.049,.086,.07],[.445,.34,.082,.072]]){
  face(Array.from({length:8},(_,i)=>[x+w*cos(i*PI/4),.246,z+d*sin(i*PI/4)]),0x4a1c31)
 }
 for(let i=0;i<4;i++){
  const p=local(base,0,0,0,i*PI/2)
  if(i===0){
   panel(p,0,.104,.597,1.064,.192,bronze)
   panel(p,0,.104,.599,1.044,.178,gold)
   panel(p,0,.104,.602,1.018,.154,ink)
   ctx.sign('Madam Lining',-37,G+.104,67.896,.994,.147,'#380e2a',0,'#ffdc81')
   // Proud faceted gold lozenges flanking the MADAM LINING enamel plaque + corner scrolls.
   for(const s of sides){
    cut(p,s*.448,.104,.607,.022,.034,.012,light)
    cut(p,s*.538,.105,.601,.026,.074,.016,gold)
    for(const t of sides)cut(p,s*.505,.104+t*.072,.604,.016,.016,.009,light)
   }
  }else{
   for(const x of [-.347,0,.347]){
    panel(p,x,.104,.598,.324,.148,berry)
    panel(p,x,.104,.601,.301,.13,wine)
    pull(p,x,.106,.603,.037)
   }
   for(const s of sides)cut(p,s*.536,.105,.599,.024,.072,.014,gold)
  }
 }
 // Three hooded recessed brass footlights + soft additive golden light fans rising toward Madam.
 for(const x of [-.37,0,.37]){
  slab(base,x,.254,.51,.118,.02,.084,bronze,.024)
  slab(base,x,.27,.51,.096,.018,.07,gold,.021)
  prism(base,x,.284,.512,.048,.034,.026,6,gold,true,false)
  cut(base,x,.284,.506,.042,.028,.034,0xfffcd4)
  for(const s of sides)cut(base,x+s*.05,.268,.514,.009,.009,.009,light)
  glowFace([[x-.055,.275,.49],[x+.055,.275,.49],[x+.19,.98,.12],[x-.19,.98,.12]],0xffcf70,[.55,.55,.04,.04])
  glowFace([[x-.08,.25,.48],[x+.08,.25,.48],[x+.14,.25,.24],[x-.14,.25,.24]],0xffda78,[.48,.48,.05,.05])
 }
 // Low miniature velvet brooch cushion & brass jeweler's showcase tray on the right deck corner (well below cloak hem).
 {
  const tray=local(base,.445,.246,.34,-.42)
  slab(tray,0,.016,0,.15,.032,.118,gold,.018)
  slab(tray,0,.034,0,.13,.016,.098,plum,.014)
  slab(tray,0,.044,0,.114,.006,.082,berry,.01)
  brooch(local(tray,-.03,.06,.008,.12),0,0,0,.02,emerald)
  brooch(local(tray,.032,.06,-.006,-.12),0,0,0,.02,0x38d9ff)
  // Tiny tilted brass jeweler's monocle easel at rear of tray.
  const eas=local(tray,0,.066,-.026,0,.22)
  loop(eas,0,.02,0,.024,.006,gold)
  cut(eas,0,.02,.004,.016,.016,.004,0xffe69c)
  slab(eas,0,-.016,0,.008,.036,.008,bronze)
 }

 // ---- 2. INTRICATE LIVING TRINKET CUPBOARD CO-STAR (left corner of plinth) ----
 // An S-shaped stack of drawers leans across the left front corner. The feet,
 // open spare-eye drawer and hinge pins are solid on the return walk too.
 const toy=local(base,-.458,.245,.344,.24)
 for(const s of sides)for(const t of sides){
  const q=local(toy,.089*s,0,.063*t,0,.3*s)
  cut(q,0,.039,0,.022,.044,.019,gold)
  slab(q,0,.012,0,.04,.018,.038,bronze,.007)
  cut(q,s*.014,.008,t*.014,.012,.011,.012,light)
 }
 function drawer(x,y,tilt,open){
  const p=local(toy,x,y,0,0,tilt)
  slab(p,0,0,0,.218,.116,.16,berry,.014)
  for(const s of sides){
   slab(p,0,s*.055,0,.23,.014,.168,s>0?red:plum,.012)
   slab(p,0,s*.06,0,.225,.005,.171,s>0?gold:iris,.012)
  }
  panel(p,0,0,.081,.178,.092,night)
  const z=open?.174:.092
  if(open){
   slab(p,0,-.034,.128,.164,.013,.104,plum)
   for(const s of sides){
    slab(p,s*.081,-.004,.127,.012,.069,.09,red)
    slab(p,s*.081,.031,.127,.013,.007,.092,gold)
   }
   eye(p,0,.024,.106,.046,0x38d9ff)
   const gq=local(p,0,.026,.145)
   glowFace([gq(-.06,-.06,0),gq(.06,-.06,0),gq(.06,.06,0),gq(-.06,.06,0)],0x38d9ff,[.12,.12,.55,.55])
  }
  slab(p,0,-.004,z,.189,.085,.015,gold)
  panel(p,0,-.004,z+.009,.177,.074,berry)
  pull(p,0,0,z+.012,.026)
  for(const s of sides){
   cut(p,s*.074,0,z+.011,.006,.014,.004,light)
   stroke(p,[[s*.082,-.03,z+.01],[s*.082,.03,z+.01],[s*.055,.03,z+.01]],.0032,gold)
  }
 }
 drawer(.012,.114,.10,true)
 drawer(-.019,.26,.023,false)
 // Glowing violet seam links & faceted brass joints between the staggered drawers.
 for(const [x,y] of [[-.012,.19],[.006,.352]]){
  cut(toy,x,y,0,.086,.075,.062,bronze)
  cut(toy,x,y,.035,.046,.048,.046,red)
  cut(toy,x,y,.066,.062,.012,.014,iris)
 }
 const head=local(toy,.024,.482,0,0,.204)
 slab(head,0,0,0,.218,.228,.165,wine,.012)
 panel(head,0,.002,.083,.194,.208,night)
 for(const s of sides){
  slab(head,s*.102,0,.085,.02,.222,.024,berry)
  slab(head,0,s*.11,0,.248,.019,.208,red,.012)
  slab(head,0,s*.118,0,.251,.006,.209,s>0?gold:iris,.012)
 }
 peep(head,.032,.016,.087,.024)
 // Subtle lemon glow inside the dark cupboard cavity around its peeking eyes.
 {
  const gq=local(head,.032,.016,.092)
  glowFace([gq(-.065,-.038,0),gq(.065,-.038,0),gq(.065,.038,0),gq(-.065,.038,0)],0xffe940,[.15,.15,.45,.45])
 }
 const door=local(head,-.104,-.002,.097,-.69)
 slab(door,.055,0,0,.11,.208,.022,gold)
 panel(door,.055,0,.013,.098,.196,berry)
 // Carved golden keyhole escutcheon & double filigree curls on the ajar door.
 cut(door,.084,.006,.016,.014,.021,.016,light)
 cut(door,.084,-.014,.016,.009,.016,.012,gold)
 cut(door,.084,.003,.024,.004,.01,.004,night)
 for(const s of sides){
  hinge(head,-.107,s*.074,.096,.05)
  stroke(door,[[.022,s*.03,.015],[.017,s*.078,.015],[.066,s*.082,.015],[.056,s*.058,.015],[.041,s*.07,.015]],.0038,gold)
 }
 for(const s of sides){
  const crest=[[0,.196],[.054,.144],[.106,.156],[.138,.116]]
  for(let j=1;j<crest.length;j++){
   const [a,b]=crest[j-1],[u,v]=crest[j]
   face([head(s*a,b,.095),head(s*u,v,.095),head(s*u,v,-.086),head(s*a,b,-.086)],red)
   for(const z of [-.086,.095]){
    const rim=[head(s*a,b,z),head(s*u,v,z)]
    if(v>.116)rim.push(head(s*u,.116,z))
    face([...rim,head(s*a,.116,z)],berry)
   }
  }
  stroke(head,[[0,.172,.098],[s*.052,.131,.098],[s*.099,.141,.098],[s*.124,.12,.098]],.0055,gold)
 }
 // Ruby cabochon finial crowning the cupboard pediment.
 cut(head,0,.154,.1,.02,.034,.014,gold)
 cut(head,0,.154,.111,.013,.022,.01,0xff305a)
 cut(head,-.004,.161,.12,.004,.006,.002,0xffffff)
 // Articulated brass arm with spring collar & trefoil skeleton key reaching shy of the pendant.
 const arm=[[-.373,.642,.379],[-.293,.56,.36],[-.193,.63,.323],[-.153,.836,.289],[-.108,.903,.255]]
 stroke(base,arm,.01,gold)
 for(const [idx,[x,y,z]] of arm.entries()){
  cut(base,x,y,z,idx===0?.024:.019,idx===0?.024:.02,idx===0?.022:.018,idx===0?bronze:light)
  if(idx===0)loop(base,x,y,z+.012,.022,.005,gold)
 }
 // Trefoil double-loop key bow + tiny bit teeth.
 for(const s of sides)loop(base,-.108+s*.017,.903,.26,.017,.0045,gold)
 loop(base,-.108,.92,.26,.013,.004,light)
 slab(base,-.132,.878,.274,.018,.01,.006,gold)

 // ---- 3. MADAM LINING COUTURE SCULPT (brow crest, 3x4 jewel brooches, scroll hem & pendant) ----
 const cast=local(base,.03,.244,-.12,.1)
 // A freestanding scalloped velvet shell behind the open mantle. Its
 // folded face stays behind z=-.52 (the rotated GLB reaches z=-.497).
 // Both reverse and front attach to the rear shoe on the plinth.
 {
  slab(base,0,.27,-.554,1.146,.054,.112,bronze,.025)
  slab(base,0,.294,-.554,1.12,.018,.103,gold,.021)
  const rib=(i,t,back=false)=>{
   const a=i*PI/32,x=-.55*cos(a)
   const y=.299+t*(.93+.426*sin(a)+.021*cos(a*16))
   return [x,y,back?-.601:-.549-.022*cos(a*16)]
  }
  const levels=[0,.12,.53,.87,1]
  for(let i=0;i<32;i++){
   const c=i%4===0||i%4===3?0x452461:0x241737
   const gradient=[night,0x522045,c,0x3c2c65,0x13102c]
   for(let j=1;j<levels.length;j++){
    const a=levels[j-1],b=levels[j]
    clothFace([rib(i,a),rib(i+1,a),rib(i+1,b),rib(i,b)],
      [gradient[j-1],gradient[j-1],gradient[j],gradient[j]])
   }
   face([rib(i,0,true),rib(i+1,0,true),rib(i+1,1,true),rib(i,1,true)],wine,[.28,.28,.73,.73])
   face([rib(i,1),rib(i+1,1),rib(i+1,1,true),rib(i,1,true)],bronze,[1.28,1.6,.8,.65])
   for(const [t,r,col] of [[1,.013,gold],[.973,.006,iris]]){
    stroke(base,[i,i+1].map(k=>{
     const [x,y,z]=rib(k,t)
     return [x,y,z+.005]
    }),r,col)
   }
  }
  for(const i of [0,32]){
   face([rib(i,0),rib(i,1),rib(i,1,true),rib(i,0,true)],wine)
   stroke(base,[rib(i,0),rib(i,1)],.014,bronze)
  }
 }
 // Graduated glossy obsidian pearl-bead crest along her tilted pale lilac brow (GLB-calibrated).
 for(let i=0;i<13;i++){
  const t=i/12, bx=-.345+t*.505, by=1.168+t*.092-.018*(t-.55)**2, bz=.232+t*.024
  const r=.012+.006*sin(t*PI)
  cut(cast,bx,by,bz,r,r*1.12,r,ink)
  cut(cast,bx-.003,by+.005,bz+r*.85,r*.36,r*.42,r*.2,0xf6e6ff)
 }
 // Crisp twin white eye glints & gold rim ticks at her two distant outer brow eyes.
 for(const [ex,ey,ez] of [[-.354,1.103,.324],[.154,1.182,.322]]){
  cut(cast,ex-.008,ey+.01,ez+.004,.006,.008,.003,0xffffff)
  cut(cast,ex+.006,ey-.008,ez+.003,.0035,.0045,.002,0xfff2c2)
 }
 // Delicate mulberry-and-gold filigree collar clasp at her high neckline.
 brooch(cast,-.032,.935,.152,.019,0xe6294a)
 // Braided golden pendant thread + sculpted faceted amber glass eye pendant with filigree bezel.
 stroke(cast,[[-.198,.857,.268],[-.132,.812,.267],[-.061,.758,.265]],.004,light)
 loop(cast,-.056,.778,.267,.011,.0035,gold)
 brooch(cast,-.054,.744,.267,.034,0xff9c1e)
 {
  const gp=local(cast,-.054,.744,.285)
  for(let i=0;i<10;i++){
   const ray=k=>gp(.11*cos(k*PI/5),.13*sin(k*PI/5),0)
   glowFace([gp(0,0,0),ray(i),ray(i+1)],0xffa82b,[.95,0,0])
  }
 }
 // Dazzling 3x4 golden-satin interior lining studded with distinct faceted jewel eye brooches
 // (exact colour order: lime/ruby/pearl, cobalt/EMPTY/amber, ruby/lime/cobalt, honey/pearl/ruby).
 const liningGems=[
  0xa9ee32, 0xe6294a, 0xf7efd8,
  0x2e82f5, 0x000000, 0xffad28,
  0xe6294a, 0x8be63a, 0x3a94ff,
  0xffc642, 0xf7efd8, 0xe6294a
 ]
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  const idx=j*3+i
  const x=.221+.104*i-.011*j, y=.767-.11*j+.013*i, z=.022+.024*i+.012*j
  if(i===1&&j===1){
   // Single dark vacant socket with proud gold bezel ring & four tiny empty claw prongs.
   cut(cast,x,y,z+.006,.028,.028,.004,night)
   loop(cast,x,y,z+.012,.031,.007,gold)
   for(const a of [PI/4,3*PI/4,5*PI/4,7*PI/4])cut(cast,x+.03*cos(a),y+.03*sin(a),z+.015,.006,.006,.005,light)
  }else{
   brooch(cast,x,y,z+.008,.03,liningGems[idx])
  }
 }
 // Gold quilted diamond trim & scalloped scroll hem framing her open golden-satin lining.
 stroke(cast,[[.165,.825,.018],[.495,.845,.095],[.465,.365,.126],[.138,.348,.058],[.165,.825,.018]],.0065,gold)
 for(let k=0;k<4;k++){
  const t=k/3
  cut(cast,.155+t*.31,.352+t*.014,.062+t*.064,.012,.014,.008,light)
 }
 // Gold scroll piping tracing the hollow bell sleeve rim on viewer left.
 stroke(cast,[[-.35,.82,.18],[-.30,.72,.22],[-.21,.68,.21],[-.16,.76,.19]],.006,gold)

 // ---- 4. CABINET 13 ORNATE ARMOIRE SHOP (aligned at z = +0.6 on L1/W!) ----
 // The final 1.54 m of L1/W (plan z 67.93..69.46) is empty beyond the last portrait.
 // With z = +0.6, u=0.42 wraps the existing brass stile at plan z 68.32 and u=0.768
 // aligns directly behind the Cabinet 13 enamel badge at plan z 68.688.
 const wall=local(base,-2.05,0,.6,PI/2)
 function rail(x,y,w,c=wine){
  slab(wall,x,y,-.343,w,.047,.672,c,.023)
  panel(wall,x,y,-.003,w-.028,.036,[bronze,bronze,gold,light])
  // Scalloped gold shelf-lip studs + brass tag clips.
  for(let i=0;i<3;i++){
   const a=x+(i-1)*w*.315
   panel(wall,a,y-.01,-.001,.086,.024,0xffcb7b)
   panel(wall,a,y-.011,.002,.054,.006,berry)
   cut(wall,a,y+.014,.003,.014,.01,.008,light)
  }
 }
 // Luminous peacock-blue diamond-quilted satin interiors with warm under-shelf lamp pools.
 function recess(x,y,w,h){
  panel(wall,x,y,-.62,w,h,[0x1c1444,0x140e2d,0x154d60,0x2d8fa3])
  // Subtle quilted teal-indigo lozenge pattern across the cabinet back.
  const cols=Math.max(2,Math.round(w/.18)), rows=Math.max(2,Math.round(h/.24))
  for(let ci=0;ci<cols;ci++)for(let ri=0;ri<rows;ri++){
   const cx=x-w*.46+(ci+.5)*w*.92/cols, cy=y-h*.46+(ri+.5)*h*.92/rows
   const dw=w*.42/cols, dh=h*.42/rows
   face([wall(cx-dw,cy,-.616),wall(cx,cy-dh,-.616),wall(cx+dw,cy,-.616),wall(cx,cy+dh,-.616)],
        (ci+ri)%2?0x22687e:0x173252,[.72,.58,1.18,.95])
  }
  for(let i=0;i<3;i++){
   const a=x+(i-1)*w*.316
   face([wall(a-w*.15,y-h*.46,-.614),wall(a+w*.15,y-h*.46,-.614),
         wall(a+.03,y+h*.46,-.614),wall(a-.03,y+h*.46,-.614)],[0x13112e,0x1a1239,0x3ca0b0,0x246b84])
   slab(wall,a,y+h*.5-.026,-.18,.08,.015,.088,0xfff0a4)
  }
  // Ornate gold-rimmed ogee valance arch at the top of each cabinet bay.
  archTrim(wall,x,y+h*.5-.01,-.026,w-.02,Math.min(.14,h*.22),gold)
 }
 const shelves=[[.218,.92,.355,1.24],[.757,.731,.619,.86],[1.334,.665,.403,.65],[1.334,1.285,.403,.53],[.757,1.36,.619,.383]]
 for(const [x,y,w] of [[.764,.297,1.47],[.757,1.16,.643],[1.334,1.01,.446],[.764,1.58,1.47]])rail(x,y,w)
 for(const [x,y,w,h] of shelves)recess(x,y,w,h)
 for(const x of [.031,.42,1.094,1.561]){
  // First stile at near edge (z 67.93), second wraps existing brass rod (z 68.32),
  // outer cheek closes north return (z 69.46).
  slab(wall,x,1.06,-.319,.064,2.006,.632,berry,.014)
  panel(wall,x,1.06,-.001,.04,1.91,[wine,plum,red,wine])
  stroke(wall,[[x,.12,.003],[x,1.98,.003]],.0055,gold)
  for(const y of [.32,1.38,1.859])hinge(wall,x,y,.004,.106)
 }
 // Flaring three-lobe crown pediment with gilt scrollwork, hanging miniature key & Cabinet 13 enamel.
 slab(wall,.768,1.839,-.229,1.506,.502,.45,wine,.027)
 const scroll=[[-.039,2.099,-.009],[.035,2.178,-.009],[.163,2.122,-.009],[.399,2.116,-.009],
               [.623,2.192,-.009],[.791,2.25,-.009],[1.024,2.128,-.009],[1.235,2.094,-.009],[1.459,2.132,-.009],[1.55,2.2,-.009]]
 for(let i=1;i<scroll.length;i++){
  const [a,b]=scroll[i-1],[x,y]=scroll[i]
  face([wall(a,2.015,-.003),wall(x,2.015,-.003),wall(x,y,-.003),wall(a,b,-.003)],[wine,wine,berry,red])
  face([wall(a,b,-.003),wall(x,y,-.003),wall(x,y,-.43),wall(a,b,-.43)],plum)
 }
 for(const [s,w,c] of [[.025,.044,berry],[.002,.013,gold]])
  stroke(wall,scroll.map(([x,y])=>[x,y-s,.01-s*.25]),w,c)
 // Crown gold fleuron finial + tiny hanging brass key under the "13".
 cut(wall,.791,2.275,.006,.042,.06,.022,gold)
 cut(wall,.791,2.275,.022,.018,.028,.012,0x95ec61)
 stroke(wall,[[1.22,1.65,.014],[1.22,1.54,.014]],.006,gold)
 loop(wall,1.22,1.66,.014,.02,.005,light)
 slab(wall,1.235,1.555,.014,.024,.014,.008,gold)
 const enamel=new T.TextureLoader().load(cabinetLogo,requestRedraw)
 enamel.colorSpace=T.SRGBColorSpace
 enamel.anisotropy=4
 const badge=new T.Mesh(new T.PlaneGeometry(1.456,.511),new T.MeshBasicMaterial({map:enamel,alphaTest:.36}))
 badge.position.copy(V(-39.036,G+1.842,68.688))
 badge.rotation.y=PI/2
 badge.name='Cabinet 13'
 group.add(badge)
 // Small apothecary drawers along the base. Drawer 1 pops open to reveal watching lemon-yellow eyes.
 for(let i=0;i<5;i++){
  const a=.16+i*.301
  slab(wall,a,.166,-.198,.294,.216,.358,wine,.009)
  panel(wall,a,.157,-.017,.282,.162,gold)
  panel(wall,a,.157,-.015,.268,.15,berry)
  if(i===1){
   panel(wall,a,.19,-.011,.24,.118,night)
   peep(wall,a,.201,-.008,.031)
   slab(wall,a,.126,.004,.252,.091,.064,red)
   panel(wall,a,.126,.038,.236,.076,berry)
   stroke(wall,[[a-.118,.168,.039],[a+.118,.168,.039]],.006,gold)
   const gd=local(wall,a,.201,0)
   glowFace([gd(-.09,-.045,0),gd(.09,-.045,0),gd(.09,.045,0),gd(-.09,.045,0)],0xfff240,[.1,.1,.38,.38])
  }
  cut(wall,a,i===1?.126:.154,i===1?.042:-.011,.038,.046,.017,gold)
  cut(wall,a,i===1?.126:.154,i===1?.054:-.001,.015,.02,.008,light)
 }
 // Scalloped reveal theatre carton with inset miniature Madam Lining, tiny peeking cupboard & foil seal.
 function theatrePack(q){
  slab(q,0,.39,-.13,.604,.784,.06,0x47133b)
  panel(q,0,.39,-.098,.554,.718,[0x421d47,0x2b1732,0x402047,0x5a3975])
  for(const s of sides){
   slab(q,s*.286,.39,0,.04,.784,.286,berry)
   slab(q,0,.384+s*.369,0,.582,.048,.286,plum)
   panel(q,s*.276,.386,.144,.019,.756,gold)
   panel(q,0,.386+s*.373,.144,.546,.014,light)
   const profile=local(q,s*.307,.41,0,s*PI/2)
   cut(profile,0,.14,0,.11,.116,.01,0x341733)
   cut(profile,0,.14,.009,.096,.04,.008,0xe9a0de)
   for(const k of sides)eye(profile,k*.066,.14,.017,.019,light)
   for(const k of sides){
    face([q(s*.278,.39+k*.368,.149),q(s*.165,.39+k*.368,.149),q(s*.278,.39+k*.25,.149)],gold)
    cut(q,s*.25,.39+k*.334,.15,.016,.024,.008,berry)
   }
  }
  // Scalloped proscenium crown arch inside the reveal carton window.
  archTrim(q,0,.735,.138,.52,.085,gold)
  const tiny=local(q,.054,.056,.003,0,.042)
  slab(tiny,0,.281,0,.348,.452,.126,ink,.032)
  slab(tiny,-.054,.278,.041,.066,.429,.067,red)
  slab(tiny,.098,.271,.076,.174,.366,.035,gold)
  for(let i=0;i<12;i++){
   const x=.048+i%3*.051,y=.394-.072*Math.floor(i/3)
   cut(tiny,x,y,.097,.024,.024,.012,[0xa7eb35,red,light,0x3381ed,night,bronze,red,0xa7eb35,0x3381ed,bronze,light,red][i])
  }
  const brow=local(tiny,-.031,.547,.08,0,.154)
  slab(brow,0,0,0,.354,.086,.089,0xe99be4,.026)
  for(let bi=0;bi<7;bi++)cut(brow,-.13+bi*.043,.048,.038,.012,.012,.01,ink)
  for(const s of sides){
   eye(brow,s*.139,.002,.047,.031,light)
   slab(tiny,-.047+s*.027,.027,.021,.031,.065,.053,ink)
  }
  const mini=local(q,-.17,.189,.061,0,.096)
  slab(mini,0,0,0,.13,.234,.101,red)
  panel(mini,0,.044,.052,.11,.106,night)
  peep(mini,0,.046,.055,.017)
  pull(mini,0,-.055,.053,.019)
  // Embossed foil collector seal medallion on lower-right front corner.
  cut(q,.225,.095,.152,.06,.076,.025,gold)
  cut(q,.225,.095,.179,.034,.05,.01,light)
  // Two crisp diagonal window glare streaks.
  for(const x of [.119,.158])stroke(q,[[x,.707,.15],[x+.081,.603,.15]],.0045,0xffe4c4)
 }
 theatrePack(local(wall,.757,.321,-.215,-.078))
 // Die-cut pendant blister cards on lavender, poison-green, ruby & aqua cards.
 function card(p,w,h,col,jewelCol){
  const q=(u,v,z)=>p(u*w,v*h,z)
  slab(q,0,.46,0,.96,.84,.022,col)
  slab(q,0,.922,0,.61,.133,.02,col)
  panel(q,0,.932,.012,.31,.042,night)
  panel(q,0,.429,.013,.811,.663,[wine,plum,ink,berry])
  for(const s of sides)stroke(q,[[s*.23,.759,.015],[0,.568,.019]],.014,gold)
  eye(p,0,h*.406,.021,w*.375,jewelCol)
  cut(q,0,.079,.017,.145,.045,.011,light)
 }
 const jewel=[0xffa92e,0x70eeff,0xea3e70,0x95ec61,0xbf83ff]
 for(let i=0;i<3;i++)card(local(wall,1.194+i*.14,1.034,-.086,-.12),.128,.45,i%2?0xdcef60:0xca8eee,jewel[i])
 for(let i=0;i<5;i++)card(local(wall,.51+i*.124,1.186,-.091,-.13),.113,.311,i%2?red:0x8fdbe8,jewel[4-i])
 rail(.228,.91,.354)
 archTrim(wall,.228,.886,-.026,.33,.078,gold)
 for(let i=0;i<2;i++)card(local(wall,.146+i*.163,.934,-.083,-.145),.147,.51,i?0xafe76f:0xa671de,jewel[i])
 // Nearest bay lower shelf: coiled-spring mint chattering mouths creature with red wind-up key + bottled glow + brooch cushion.
 const chatter=local(wall,.238,.32,-.215,-.14)
 slab(chatter,0,.027,0,.228,.054,.15,bronze,.022)
 // Visible golden coiled spring helix spine connecting the stacked jaws.
 for(let si=0;si<5;si++){
  const sy=.075+si*.082, sx=(si%2?1:-1)*.032
  stroke(chatter,[[sx,sy,-.01],[-sx,sy+.042,.015]],.011,gold)
 }
 for(let i=0;i<3;i++){
  const q=local(chatter,0,.094+i*.164,0,0,.035*(i-1))
  for(const s of sides){
   const lip=local(q,-.096,.051,0,0,s*.31)
   slab(lip,.105,0,0,.238,.047,.123,0x76edbb,.016)
   panel(lip,.105,-s*.016,.063,.222,.016,red)
   for(let j=0;j<5;j++)cut(lip,.058+.035*j,-s*.033,.05,.015,.02,.016,cream)
  }
 }
 slab(chatter,-.134,.089,.018,.126,.013,.024,gold)
 for(const s of sides)loop(chatter,-.206,.089+.028*s,.018,.031,.01,red)
 // Tiny bottled glowing aqua curio & velvet brooch stand beside the chattering spring creature.
 bottle(local(wall,.095,.32,-.14,-.08),0,0,0,1.08,0x49b2d8,0x76ffea)
 bottle(local(wall,.368,.32,-.14,-.22),0,0,0,.92,0xa250e8,0xff96f0)
 // Tiny glowing apothecary bottles & miniature brooch stands tucked into the upper & middle bays.
 bottle(local(wall,.472,1.186,-.28,-.1),0,0,0,.95,0xff9238,0xffe878)
 bottle(local(wall,1.045,1.186,-.28,-.16),0,0,0,.88,0x48c4e8,0x94ffee)
 // Far bay lower shelf: pink three-lidded hinged jewel cradle on gilded claw feet + tiny curio bottles.
 const cradle=local(wall,1.325,.32,-.185,-.235)
 slab(cradle,0,.058,0,.276,.082,.2,berry,.028)
 slab(cradle,0,.104,0,.278,.017,.204,gold,.024)
 slab(cradle,0,.208,-.088,.268,.205,.046,0xef629c,.016)
 panel(cradle,0,.212,-.064,.226,.162,plum)
 for(const s of sides){
  cut(cradle,.088*s,.022,.05,.026,.022,.034,gold)
  cut(cradle,.088*s,.022,-.05,.024,.02,.032,bronze)
 }
 for(let i=0;i<3;i++){
  const q=local(cradle,(i-1)*.074,.144+.038*(i%2),.034)
  cut(q,0,0,0,.055,.066,.052,0xff75c4)
  brooch(q,0,0,.048,.027,jewel[i])
 }
 bottle(local(wall,1.168,.32,-.14,-.18),0,0,0,.96,0x66e89a,0xd8ff64)
 bottle(local(wall,1.488,1.034,-.22,-.22),0,0,0,.86,0xe84a86,0xffb4d8)
 // Continuation above & below the two existing portrait rows (plan z 66.77..67.88), leaving portraits clear.
 for(const [x,y,h] of [[-.57,.403,.383],[-.57,1.504,.497]]){
  recess(x,y,1.112,h)
  rail(x,y-h/2,1.135)
  for(let j=0;j<6;j++){
   const q=local(wall,-1.04+j*.176,y-h/2+.024,-.124,-.17)
   if(y<1){
    if(j%3===1)bottle(q,0,0,0,1.25,[0x48c4e8,0xe84a86,0x9864f0][j%3],jewel[j%5])
    else card(q,.149,.304,j%2?0x94d8f4:0xcf80d8,jewel[j%5])
   }else{
    slab(q,0,.193,0,.157,.386,.192,j%2?plum:berry)
    panel(q,0,.209,.098,.126,.268,ink)
    eye(q,0,.228,.102,.053,jewel[(j+2)%5])
    panel(q,0,.081,.102,.112,.014,gold)
   }
  }
 }

 // ---- 5. CHARMING WIDE-EYED TURQUOISE ALIEN PLUSH ONLOOKER HOLDING A LITTLE BAG ----
 // Stands tucked beside the back-right of the plinth (plan x -36.15, z 69.5),
 // leaving >1.25 m clear walkway to the theatre seats on the right.
 {
  const kid=local(base,.85,floor,-1.0,-.34)
  // Soft dark contact shadow grounding both little boots onto the parquet.
  face(Array.from({length:8},(_,i)=>kid(.22*cos(i*PI/4),.003,.16*sin(i*PI/4))),0x180920)
  // Dark plum legs & chunky little shoes.
  for(const s of sides){
   slab(kid,s*.075,.16,0,.086,.32,.092,0x251438,.012)
   slab(kid,s*.078,.034,.022,.096,.068,.142,ink,.016)
  }
  // Flared butter-yellow smock tunic with pleated hem & warm ivory collar.
  prism(kid,0,.605,0,.235,.152,.58,8,butter,true,true)
  prism(kid,0,.34,0,.242,.232,.042,8,0xd99e3e,false,false)
  prism(kid,0,.90,0,.156,.11,.055,8,cream,true,false)
  // Butter-yellow smock sleeves reaching smoothly forward to lilac paws clutching the shopping bag.
  for(const s of sides){
   const sh=[s*.15,.82,.02], el=[s*.17,.68,.11], hw=[.055+s*.055,.61,.185]
   stroke(kid,[sh,el,hw],.044,butter)
   cut(kid,el[0],el[1],el[2],.052,.054,.052,0xe6b554)
   cut(kid,hw[0],hw[1],hw[2],.044,.04,.044,lilac)
  }
  // Claret-crimson Cabinet 13 shopping bag with golden cord handles & peeking-eye cupboard emblem!
  const bag=local(kid,.055,.40,.19,.14,.04)
  slab(bag,0,0,0,.22,.245,.11,crimson,.012)
  panel(bag,0,0,.057,.195,.218,[velvet,berry,crimson,berry])
  // Golden cupboard logo outline + twin yellow peeking eyes on front of shopping bag.
  panel(bag,0,.008,.059,.104,.132,gold)
  panel(bag,0,.008,.061,.086,.114,night)
  peep(bag,0,.016,.063,.015)
  for(const s of sides){
   stroke(bag,[[s*.055,.12,.04],[s*.048,.195,.02],[0,.21,.01]],.0085,gold)
   stroke(bag,[[s*.055,.12,-.04],[s*.048,.195,-.02],[0,.21,-.01]],.0085,bronze)
  }
  // Sculpted faceted turquoise alien head tilted slightly up-left toward Madam Lining & the cupboard!
  const kHead=local(kid,0,1.16,.02,-.18,.08)
  prism(kHead,0,-.06,0,.135,.22,.16,8,tealLo,false,true)
  prism(kHead,0,.08,0,.22,.175,.18,8,teal,true,false)
  cut(kHead,0,.03,.08,.215,.155,.145,tealHi)
  // Cute slightly chamfered snout facet & subtle blush cheeks.
  cut(kHead,0,-.032,.19,.068,.042,.042,tealHi)
  // Two folded prismatic turquoise sensory ear-fins jutting proudly from the crown.
  for(const s of sides){
   const fin=local(kHead,s*.215,.145,-.01,s*.28,-s*.58)
   prism(fin,0,.08,0,.072,.028,.22,5,tealHi,true,false)
   cut(fin,0,.06,.022,.082,.135,.042,teal)
   cut(fin,s*.015,.02,.04,.045,.075,.02,tealLo)
  }
  // Huge shiny midnight-obsidian eyes with luminous twin white catchlights!
  for(const s of sides){
   cut(kHead,s*.098,.012,.178,.064,.068,.042,night)
   cut(kHead,s*.098-.018,.032,.218,.017,.021,.005,0xffffff)
   cut(kHead,s*.098+.016,-.01,.215,.008,.009,.004,0x8ef7f0)
  }
 }

 // ---- 6. ATMOSPHERIC VELVET THEATER DRAPES, WARM BRASS SCONCES & HANGING JEWEL LAMPS ----
 // Warm brass wall sconces high above the Cabinet 13 stiles (clear of head height).
 for(const [u,sy] of [[.04,2.14],[1.56,2.18],[2.42,2.32]]){
  const sc=local(wall,u,sy,.03,0)
  slab(sc,0,0,0,.065,.18,.032,bronze,.012)
  slab(sc,0,.01,.055,.024,.024,.095,gold)
  prism(sc,0,.065,.11,.028,.062,.055,6,gold,true,true)
  prism(sc,0,.15,.11,.06,.042,.13,6,0xffe48a,true,false)
  prism(sc,0,.225,.11,.058,.016,.04,6,gold,true,false)
  glowFace([sc(-.16,.02,.12),sc(.16,.02,.12),sc(.16,.30,.12),sc(-.16,.30,.12)],0xffc662,[.1,.1,.52,.52])
 }
 // Overhead scalloped crimson-plum velvet theater valance swags framing the Cabinet 13 nook
 // (high at y 2.55..3.35, clear of Madam Lining & dark arch opening).
 {
  const swags=[
   [[-2.02,2.78,-1.18],[-1.62,2.62,-1.48],[-1.18,2.82,-1.65]],
   [[1.12,2.88,-1.92],[1.52,2.62,-1.88],[1.98,2.82,-1.72]],
   [[1.98,2.82,-1.72],[2.42,2.56,-1.48],[2.82,2.78,-1.15]]
  ]
  for(const [a,m,b] of swags){
   const topA=[a[0],a[1]+.68,a[2]], topM=[m[0],m[1]+.82,m[2]], topB=[b[0],b[1]+.68,b[2]]
   face([a,m,topM,topA],[velvet,crimson,wine,velvet])
   face([m,b,topB,topM],[crimson,velvet,velvet,wine])
   stroke(base,[a,m,b],.028,gold)
   tassel(base,m[0],m[1]-.02,m[2]+.02,.18,bronze,gold)
  }
  // Dramatic hanging theater curtain cords & gold bullion tassels flanking the dark arch right side.
  tassel(base,1.38,3.25,-1.88,.84,bronze,gold)
  tassel(base,1.68,3.25,-1.85,1.12,gold,light)
  tassel(base,-1.42,3.25,-1.48,.86,bronze,gold)
 }
 // Upgraded faceted hanging crystal jewel lamps high above the aisle with brass crowns & halos.
 for(const [i,x] of [1.48,1.961,2.571,3.464].entries()){
  const y=[2.38,2.19,2.621,2.48][i]
  const p=local(wall,x,y,.31+i*.083,-.71)
  const gemCol=[0x45d5fb,0xff4899,0xffb845,0x68f0d4][i]
  slab(p,0,(7.48-y)*.5,0,.014,7.48-y,.014,bronze)
  prism(p,0,.155,0,.095,.042,.052,6,gold,true,false)
  cut(p,0,0,0,.112,.188,.108,gemCol)
  prism(p,0,-.185,0,.01,.045,.055,6,gold,false,true)
  cut(p,0,.01,.106,.024,.078,.018,0xfffbe0)
  glowFace([p(-.24,-.26,.08),p(.24,-.26,.08),p(.24,.26,.08),p(-.24,.26,.08)],gemCol,[.08,.08,.48,.48])
 }

 // ---- 7. DAMSON HARLEQUIN PARQUET FLOOR, DOUBLE BRASS INLAY & GLOWING EYE-MOTIF GOBO ----
 // Declare reflected pools before tile() to keep declaration order strict (zero TDZ).
 const pools=[[-1.79,.12,.44,2.35,0x8d3556],[-1.25,-.27,.26,1.8,0x36307e],[.12,1.08,.42,.62,0x94382c],
              [.925,-1.02,1.18,.68,0xa61d44],[1.25,.38,.52,.62,0x492272],[.92,1.22,.42,.34,0xb85828],
              [-.35,.88,.34,.36,0x964b26]]
 const tile=(x,z,even)=>{
  const col=shade(even?0x351730:0x25122c)
  for(const [a,b,w,h,c] of pools){
   const strength=Math.exp(-(((a-x)/w)**2+((b-z)/h)**2))
   col.add(shade(c,strength))
  }
  const edge=Math.max(Math.abs(x),Math.abs(z))
  return col.multiplyScalar(Math.min(1,.18+Math.max(0,edge-.55)*2.95))
 }
 const step=.215
 for(let j=-11;j<=12;j++)for(let i=-9;i<=9;i++)if(!((i+j)%2)){
  const x=i*step,z=j*step
  const verts=[[x-step,floor,z],[x,floor,z+step],[x+step,floor,z],[x,floor,z-step]]
  face(verts,verts.map(([a,,b])=>tile(a,b,i%2)))
 }
 // Sweeping double brass floor inlay rings with specular shine.
 for(const r of [1.445,1.506]){
  for(let i=0;i<44;i++){
   const arc=(k,u)=>[u*cos(k*PI/22),floor+.0016,u*sin(k*PI/22)]
   const shine=.58+.56*cos(i*.43)**4
   face([arc(i,r),arc(i+1,r),arc(i+1,r+.019),arc(i,r+.019)],0xd88c48,[shine,.72*shine,.5*shine,.7*shine])
  }
 }
 // Dramatic glowing golden eye-motif floor gobo projection with radiating upper lashes!
 const gobo=(x,y,z)=>[.934+x+.34*y,floor+.0022+z,1.185-.34*x+y]
 const line=[[-.325,0,0],[-.15,.148,0],[.032,.178,0],[.18,.116,0],[.325,0,0]]
 // Outer warm golden aura ring & inner almond sclera glow.
 for(const s of sides)stroke(gobo,line.map(([x,y,z])=>[x,s*y,z]),.019,0xf2a64f)
 cut(gobo,0,0,.0008,.25,.135,0,0xdf823c)
 cut(gobo,0,0,.0014,.128,.152,0,0xffc05e)
 cut(gobo,0,0,.002,.031,.128,0,0x521830)
 cut(gobo,-.045,-.04,.0024,.024,.026,0,0xfff2be)
 // Radiating golden theatre-projection upper eyelashes along the top rim (-y = toward plinth).
 for(let li=-3;li<=3;li++){
  const lx=li*.078, ly=-(.145-.016*li*li), ang=li*.28
  stroke(gobo,[[lx,ly,.001],[lx+.065*sin(ang),ly-.088*cos(ang),.001]],.012,0xefa04b)
 }
 for(let i=0;i<16;i++){
  const ray=k=>gobo(.51*cos(k*PI/8),.35*sin(k*PI/8),.004)
  glowFace([gobo(0,0,.004),ray(i),ray(i+1)],0xffa845,[.7,0,0])
 }

 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(index)
 const shop=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 shop.name='Cabinet 13 • trinket shop'
 shop.position.copy(V(-37,G,68.5))
 group.add(shop)

 // M08b: scalloped midnight-iris velvet jacquard backing cloth (+1 draw call total).
 const cGeo=new T.BufferGeometry()
 cGeo.setAttribute('position',new T.Float32BufferAttribute(cPos,3))
 cGeo.setAttribute('color',new T.Float32BufferAttribute(cRgb,3))
 cGeo.setAttribute('uv',new T.Float32BufferAttribute(cUv,2))
 cGeo.setIndex(cIdx)
 cGeo.computeVertexNormals()
 const jacquard=new T.TextureLoader().load(liningJacquard,requestRedraw)
 jacquard.colorSpace=T.SRGBColorSpace
 jacquard.wrapS=jacquard.wrapT=T.RepeatWrapping
 jacquard.anisotropy=4
 const cloth=new T.Mesh(cGeo,new T.MeshStandardMaterial({map:jacquard,vertexColors:true,roughness:.92,metalness:0,side:T.DoubleSide}))
 cloth.name='Cabinet 13 • velvet backing'
 cloth.position.copy(V(-37,G,68.5))
 group.add(cloth)

 // Single batched additive theatrical light & glow pass (+1 draw call total).
 const gGeo=new T.BufferGeometry()
 gGeo.setAttribute('position',new T.Float32BufferAttribute(gPos,3))
 gGeo.setAttribute('color',new T.Float32BufferAttribute(gRgb,3))
 gGeo.setIndex(gIdx)
 const glow=new T.Mesh(gGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.32,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
 glow.name='Cabinet 13 • theatre glow'
 glow.position.copy(V(-37,G,68.5))
 group.add(glow)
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
// Add a theatrical overhead portrait key, signature coloured rim and pedestal
// up-bounce in the model frame so every real GLB face stays crisp and readable.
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
   const key=Math.max(0,.78*w+.52*v-.32*u),crown=Math.max(0,v)**1.7
   const rim=(1-Math.abs(w))**2.7
   const pool=Math.max(0,1-p.getY(i)*2.35)*(.32+Math.max(0,-v)*.92+Math.max(0,.45-v)*.45)
   const bounce=fill*(rim*2.65+pool*2.35)
   rgb.set([fill*(1.02+key*1.36+crown*.38)+bounce*lamp.r,
            fill*(.92+key*1.16+crown*.32)+bounce*lamp.g,
            fill*(1.06+key*1.26+crown*.26+rim*.78)+bounce*lamp.b],3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  o.geometry=geo
  const m=o.material=o.material.clone()
  m.vertexColors=true
  if(m.emissiveMap)m.emissiveIntensity*=1.62
  // Keep a little of the stage light when the gallery switches to night.
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\ntotalEmissiveRadiance += .26 * diffuseColor.rgb;')
  }
 })
}

function grinCounter(){
 const cx=ctx.P.streets?-25.25:-37.425,wall=60.4,group=ctx.groups.detailsG,stage=new T.Group()
 stage.position.copy(V(cx,G,wall))
 stage.rotation.y=PI // Right and forward from the guest's point of view.
 group.add(stage)
 const ink=0x17071d,plum=0x501338,wine=0x8d113a,crimson=0xb81442,berry=0xdf1642,
       gold=0xffb23a,gilt=0xffe07d,amber=0xba501c,bronze=0x8c391b,ivory=0xffedb0,
       opal=0xfff8e1,peacock=0x164a66,sides=[-1,1],floor=-.073
 const order=[
  // Cast, inscription, sculpt yaw, footlight, velvet, window height, fill.
  ['ribcage_brute','Gorehusk',0,0xff631f,0x62233d,.817,1.35],
  ['maw_maiden','Madame Devoura',0,0xfe1d59,0x82104d,.961,1.29],
  ['apron_ghoul','Tallowgob',0,0xbb4cff,0x531876,1.035,1.19],
  ['mab_milktooth','Mab Milktooth',0,0xffb236,0xc44b60,.974,.83],
  ['frill_gulper','Mirebelly',-1.18,0x34ef7d,0x0c5d58,.89,1.42],
  ['seam_stalker','Hushlurk',-1.15,0x24cced,0x133969,1.012,1.4]
 ]
 const batch=()=>({pos:[],rgb:[],ix:[]}),paint=batch(),glass=batch(),glow=batch(),colours=new Map()
 function tint(c,f=1){
  if(!colours.has(c))colours.set(c,new T.Color(c))
  return colours.get(c).clone().multiplyScalar(f)
 }
 function face(pts,col,light,alpha){
  const {pos,rgb,ix}=alpha?glass:paint,first=pos.length/3
  pts.forEach((p,i)=>{
   pos.push(...p)
   const c=Array.isArray(col)?col[i]:col
   const base=c.isColor?(light?c.clone().multiplyScalar(light[i]??1):c):tint(c,light?.[i]??1)
   rgb.push(...base.toArray())
   if(alpha)rgb.push(alpha[i])
   if(i>=2)ix.push(first,first+i-1,first+i)
  })
 }
 function glowFace(pts,col,tones){
  const {pos,rgb,ix}=glow,first=pos.length/3
  pts.forEach((p,i)=>{
   pos.push(...p)
   const c=Array.isArray(col)?col[i]:col
   rgb.push(...(c.isColor?c:tint(c,tones?.[i]??1)).toArray())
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
  const [x,y,z]=a,[u,v,w]=b,len=Math.hypot(u-x,v-y)||.0001,t=r/len,h=(v-y)*t,k=(x-u)*t
  face([[x-h,y-k,z],[u-h,v-k,w],[u+h,v+k,w],[x+h,y+k,z]],c,[.48,.76,1.15,1.55])
 }
 function gem(x,y,z,w,h,c){
  const tip=[x-w*.24,y+h*.19,z+w*.42],p=oval(x,y,z,w,h,4)
  p.forEach((a,i)=>face([a,p[(i+1)%4],tip],c,[.65,.46,[1.35,2.45,.88,.5][i]]))
 }
 function slab(x,y,z,w,h,d,c){
  const row=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,y+t*h/2,z+v*d/2])
  const cap=row(1)
  join(row(-1),cap,c,[.28,.54,1.35,.95])
  face(cap,c,[.44,.66,1.36,1.08])
 }
 function prism(x,y,z,rBot,rTop,h,n,c,capTop=true){
  const lo=ring(n,a=>[x+rBot*cos(a),y-h/2,z+rBot*sin(a)])
  const hi=ring(n,a=>[x+rTop*cos(a),y+h/2,z+rTop*sin(a)])
  join(lo,hi,c,[.38,.64,1.26,.94])
  if(capTop&&rTop>0)face(hi,c,hi.map((_,i)=>1.12+.2*sin(i*PI*2/n)))
 }
 // Faceted cut-opal crystal fang with brass-trimmed root cuff and specular ridge.
 function tooth(x,y,z,w,h,lean,c=opal,collar=false){
  const crown=(t,r)=>ring(6,a=>[x+lean*t*t+w*r*cos(a),y-h*t,z+w*r*sin(a)*.84])
  const root=crown(-.05,.96),a=crown(0,.92),b=crown(.30,1.03),d=crown(.72,.54),tip=crown(1,.07)
  if(collar)join(root,a,gold,[.5,.85,1.45,.92])
  join(a,b,0xffcfa0,[.48,.34,1.08,1.22])
  join(b,d,c,[.82,1.26,1.02,.58])
  join(d,tip,c,[.92,.66,1.32,.96])
  face(tip,ivory)
  gem(x-w*.25+lean*.2,y-h*.44,z+w*.76,w*.12,Math.abs(h)*.13,0xffffff)
 }
 // Warm carnival marquee bulb in a tiny brass bezel cup.
 function bulb(x,y,z,r=.026,col=0xfff3b8){
  const rim=oval(x,y,z-.006,r*1.28,r*1.28,6),front=oval(x,y,z+.006,r*.92,r*.92,6)
  join(rim,front,gold,[.5,.85,1.35,.95])
  face(front,col,front.map((_,i)=>1.1+.25*sin(i*PI/3)))
  gem(x,y,z+.012,r*.65,r*.65,0xffffff)
  const g=r*3.4
  glowFace([[x-g,y-g,z+.014],[x+g,y-g,z+.014],[x+g,y+g,z+.014],[x-g,y+g,z+.014]],0xffd268,[.02,.02,.46,.46])
 }

 // ---- 1. LOWER JAW STAGE FRONT, GOLD COUNTERTOP & GLOWING BITE-ARCHES ----
 slab(0,.134,.595,4.51,.308,1.19,plum)
 slab(0,.008,.621,4.545,.048,1.242,0xab2947)
 slab(0,.028,.626,4.568,.014,1.254,gold)
 slab(0,.286,.631,4.585,.026,1.264,amber)
 slab(0,.312,.638,4.612,.026,1.278,gold)
 // Brushed bevel highlight lip along the golden countertop nose + painted bounce pools under each dais.
 face([[-2.306,.326,1.278],[2.306,.326,1.278],[2.295,.326,1.175],[-2.295,.326,1.175]],gilt,[.75,.85,1.2,1.1])
 for(let i=0;i<6;i++){
  const sx=(i-2.5)*.75,col=order[i][3]
  const pool=ring(10,a=>[sx+.35*cos(a),.327,.76+.46*sin(a)])
  face(pool,tint(col,.48).add(tint(gold,.52)))
 }
 // Recessed dark-plum nameplate fascia with slim champagne piping above & below and slim gold dividers.
 slab(0,.205,1.224,4.44,.168,.056,bronze)
 slab(0,.280,1.252,4.45,.012,.022,gilt)
 slab(0,.130,1.252,4.45,.012,.022,gold)
 for(let i=0;i<5;i++){
  const dx=(i-2)*.75
  slab(dx,.205,1.264,.013,.136,.014,gold)
  gem(dx,.205,1.273,.01,.026,gilt)
 }
 // Sturdy turned brass bun feet, corner gold jaw pilasters, and twin clusters of stubby lilac bottom teeth.
 for(const s of sides){
  for(const z of [.14,1.13]){
   prism(s*2.09,-.036,z,.12,.145,.074,8,amber)
   prism(s*2.09,-.054,z,.14,.128,.026,8,gold,false)
  }
  for(let i=0;i<3;i++)tooth(s*(2.186-.064*i),.038,1.208,.043,-.146+.032*i,-s*.015,0xf2a6ff,true)
  slab(s*2.238,.174,1.196,.068,.292,.102,gold)
  gem(s*2.238,.205,1.25,.024,.065,gilt)
  gem(s*2.238,.082,1.25,.022,.028,0xf09aff)
 }
 // Luminous magenta-lilac scalloped bite-arches + hooded recessed brass footlights along the bottom lip.
 for(let i=-2;i<=2;i++){
  const bx=i*.75
  const arch=(r,j)=>[bx+r*cos(j*PI/8),.032+r*.62*sin(j*PI/8),1.230]
  for(let j=0;j<8;j++){
   face([[bx,.032,1.230],arch(.156,j),arch(.156,j+1)],[0xfff2ff,0xb822d8,0xf068ff])
   line(arch(.164,j),arch(.164,j+1),.009,gold)
  }
  // Hooded miniature brass footlight brow over each lilac bite-arch.
  slab(bx,.024,1.242,.24,.018,.044,bronze)
  slab(bx,.036,1.248,.21,.010,.032,gilt)
  glowFace([[bx-.22,.01,1.245],[bx+.22,.01,1.245],[bx+.18,.15,1.245],[bx-.18,.15,1.245]],0xf058ff,[.58,.58,.08,.08])
 }

 // ---- 2. DEEPENING RIBBED AMETHYST & PEACOCK-BLUE PALATE WITH 6 THEATER ALCOVE HALOS ----
 // Bake 6 localized warm-vs-cool theater halo gradients right onto the ribbed mouth back wall!
 function palateHalo(x,y){
  const col=tint(0x1b0b2d)
  for(let i=0;i<6;i++){
   const sx=(i-2.5)*.75,dy=(y-.92)/.68,dx=(x-sx)/.46
   const s=Math.exp(-(dx*dx+dy*dy))
   col.add(tint(order[i][3],s*.38))
  }
  // Warm apricot theatre core behind center-right + peacock-teal depth wash toward outer ribs.
  const ty=(y-1.05)/.72,tealS=Math.exp(-ty*ty)*Math.max(0,1-Math.abs(x)/2.35)
  col.add(tint(peacock,tealS*.36))
  return col
 }
 // Recessed curved palate back plane painted with the 6 alcove halos.
 for(let ix=0;ix<24;ix++)for(let iy=0;iy<8;iy++){
  const x0=-2.26+ix*4.52/24,x1=-2.26+(ix+1)*4.52/24
  const y0=.32+iy*1.82/8,y1=.32+(iy+1)*1.82/8
  const pts=[[x0,y0,.034],[x1,y0,.034],[x1,y1,.034],[x0,y1,.034]]
  face(pts,pts.map(([px,py])=>palateHalo(px,py)))
 }
 // 6 receding architectural arch ribs transitioning amethyst -> deep peacock-teal with beveled luminous rims.
 const rib=(t,r,zOff=0)=>[r*2.275*cos(t),.32+r*2.04*sin(t)**.53,.046+r*.095+zOff]
 for(let k=0;k<6;k++)for(let j=0;j<28;j++){
  const a=j*PI/28,b=(j+1)*PI/28,r=1-k*.105
  const rimCol=k%2?0x46b0c8:0xb44496
  const bodyCol=k<2?0x3a1c52:k<4?0x26295c:0x173e57
  // Proud sculpted rib lip catching the stage bounce.
  face([rib(a,r,.022),rib(b,r,.022),rib(b,r-.024,.002),rib(a,r-.024,.002)],rimCol,[.55,.72,1.25,1.42])
  // Recessed fluted arch wall tinted by the nearest figure's alcove light.
  const pts=[rib(a,r-.024,0),rib(b,r-.024,0),rib(b,r-.105,-.012),rib(a,r-.105,-.012)]
  face(pts,pts.map(([px,py])=>tint(bodyCol,.85).add(palateHalo(px,py).multiplyScalar(.55))))
 }

 // ---- 3. SCULPTED FANGED MONSTER-MOUTH PROSCENIUM ARCH, FILIGREE BROW & STARING EYES ----
 // Keep hem & all inner fangs strictly clear of the 6 real GLB faces!
 function hem(u){
  return 1.872-.052*cos(13*u)-.365*Math.max(0,Math.min(1,(u-1.21)*1.36))
 }
 for(const s of sides){
  const fold=(i,t)=>{
   const u=2.285*i/48
   return [s*u,hem(u)+t*(.47+.095*sin(u*5)),1.024-.054*(i%2)-.16*t*t+.032*cos(u*9)]
  }
  for(let i=0;i<48;i++){
   for(const [a,b,c] of [[0,.18,wine],[.18,.40,plum],[.40,.78,crimson],[.78,1,wine]]){
    face([fold(i,a),fold(i+1,a),fold(i+1,b),fold(i,b)],c,i%2?[.32,1.65,.84,.18]:[.92,.22,.28,1.24])
   }
   const p=fold(i,0),q=fold(i+1,0)
   // Braided bevel-gold filigree lip cord + weighted gold bullion fringe along the lower velvet arch.
   line(p,q,.016,gold)
   line([p[0],p[1]+.018,p[2]+.006],[q[0],q[1]+.018,q[2]+.006],.006,gilt)
   const drop=.052+(i%2)*.016
   face([p,q,[q[0],q[1]-drop,q[2]],[p[0],p[1]-drop+.008,p[2]]],i%2?gold:gilt,[.48,.82,1.45,.72])
   // Upper arched crown piping + velvet return roof.
   const a=fold(i,1),b=fold(i+1,1)
   line(a,b,.011,gold)
   face([a,b,[b[0],b[1],.03],[a[0],a[1],.03]],plum,[.99,.5,.12,.22])
  }
  // Glossy diamond-cut opal fangs framing the upper brow without blocking any figure's face.
  for(const [x,w,h] of [[.184,.076,.148],[.355,.088,.172],[.941,.112,.225],[1.193,.116,.245],[1.456,.106,.232],[1.732,.114,.185],[2.104,.154,.442]]){
   tooth(x*s,hem(x)+.042,.892,w,h,-s*w*.39,opal,x>1.9)
  }
  // Warm carnival marquee bulbs tucked rhythmically along the arched brow lip.
  for(const u of [.58,1.08,1.58,1.98]){
   bulb(s*u,hem(u)+.028,1.032,.024)
  }
  // Lush crimson draped inner wing curtains flanking the stage edges (behind outer canines, clear of figures).
  for(let j=0;j<10;j++){
   const edge=(k,y)=>[s*(2.28-k*(.015+.018*Math.abs(y-.98))),y,.16+.032*k+.038*(k%2)]
   for(const [a,b] of [[.325,.98],[.98,1.92]]){
    face([edge(j,a),edge(j+1,a),edge(j+1,b),edge(j,b)],j%3?wine:crimson,j%2?[1.06,.22,.1,1.6]:[.26,1.52,1.02,.16])
   }
  }
  // Gold cord edge running down the inner edge of each wing curtain.
  line([s*2.14,.33,.46],[s*2.24,1.52,.44],.012,gold)
  // Three staring amber glass eyes per velvet wing with sculpted bevel-gold filigree lids & lashes!
  for(const [i,u] of [1.393,1.711,2.038].entries()){
   const x=s*u,y=[2.012,1.898,1.762][i]
   const lid=(r,z)=>ring(12,a=>[x+.196*r*cos(a),y+.112*r*sin(a)*(1-.44*Math.abs(cos(a))),z])
   // Dark velvet recessed socket + sculpted double bevel-gold filigree bezel.
   face(lid(1.24,1.026),ink)
   join(lid(1.14,1.038),lid(.94,1.092),gold,[.34,.72,1.46,.68])
   join(lid(1.16,1.056),lid(1.06,1.076),gilt,[.6,1.1,1.5,.85])
   face(lid(.94,1.090),ink)
   // Layered fiery amber-to-lemon glowing iris + crisp slit pupil + twin specular catchlights.
   join(lid(.86,1.094),lid(.56,1.116),0xff8a18,[.46,.78,1.62,1.12])
   face(lid(.56,1.116),0xffe64d)
   const px=x+s*[.024,-.034,.003][i]
   gem(px,y,1.120,.019,.082,0x14061a)
   gem(x-.042,y+.034,1.132,.019,.021,0xffffff)
   gem(x+.032,y-.024,1.128,.009,.011,0xfff3b8)
   // Sculpted gold corner finials & delicate filigree eyelash rays along upper brow.
   for(const cs of sides)gem(x+cs*.215,y,1.065,.022,.016,gilt)
   for(let li=-2;li<=2;li++){
    const lx=x+li*.054,ly=y+.092-.012*li*li
    line([lx,ly,1.088],[lx+li*.022,ly+.038,1.078],.005,gold)
   }
   glowFace([[x-.18,y-.12,1.134],[x+.18,y-.12,1.134],[x+.18,y+.12,1.134],[x-.18,y+.12,1.134]],0xffae2e,[.06,.06,.34,.34])
  }
  // Exposed brass spring pillars, jewelled end caps & 3D helical coils bolting the SPLIT GRINS marquee.
  slab(s*1.338,2.176,1.045,.072,.305,.082,amber)
  slab(s*1.338,2.176,1.088,.044,.258,.018,gold)
  for(const y of [2.046,2.306]){
   prism(s*1.338,y,1.06,.056,.056,.042,8,gold)
   gem(s*1.338,y,1.096,.046,.042,gilt)
  }
  for(let j=0;j<6;j++){
   const sx0=s*(1.124+j*.033),sx1=s*(1.154+j*.033)
   line([sx0,2.118,1.082],[sx1,2.230,1.086],.011,ivory)
   line([sx0,2.118,1.074],[sx1,2.230,1.072],.009,bronze)
  }
 }
 // Raised illuminated SPLIT GRINS logo mark (exact asset, crisp & unobstructed).
 const logo=new T.TextureLoader().load(grinLogo,requestRedraw)
 logo.colorSpace=T.SRGBColorSpace
 const badge=new T.Mesh(new T.PlaneGeometry(2.376,2.376*376/1254),new T.MeshBasicMaterial({map:logo,alphaTest:.4}))
 badge.position.set(0,2.075,1.146)
 stage.add(badge)
 // Scalloped dark-plum & gold-beveled marquee shadowbox backing behind the logo.
 for(let i=0;i<11;i++){
  const x=(i-5)*.207
  join(oval(x,2.052,.987,.178,.285),oval(x,2.052,1.131,.171,.281),0x561537,[.25,.63,.95,1.12])
  join(oval(x,2.052,1.126,.174,.284),oval(x,2.052,1.132,.166,.276),gold,[.5,.9,1.4,.9])
  face(oval(x,2.052,1.131,.166,.276),ink)
 }

 // ---- 4. CHUNKY SPRING-LOADED LUMINOUS JEWEL BUTTONS (EXACT ORDER & PICTOGRAMS) ----
 function button(x,i,c){
  const y=.082
  // Wide beveled antique-gold base collar anchored into the plinth lip.
  const baseRing=(r,z)=>ring(12,a=>[x+r*.152*cos(a),y-.038+r*.045*sin(a),z])
  join(baseRing(1.06,1.198),baseRing(.96,1.224),amber,[.32,.65,1.15,.85])
  join(baseRing(.96,1.224),baseRing(.78,1.228),gold,[.55,1.05,1.5,.9])
  // Dark recessed plunger column + 4 sculpted golden coiled spring rings visibly lifting the button!
  slab(x,.050,1.214,.098,.086,.032,ink)
  for(let k=0;k<4;k++){
   const sy=.034+k*.019
   line([x-.076,sy,1.226],[x+.076,sy+.010,1.229],.0085,gold)
   line([x-.070,sy+.004,1.230],[x+.070,sy+.013,1.232],.0038,gilt)
  }
  // Faceted octagonal beveled brass bezel + luminous domed jewel press face.
  const cap=(r,z)=>ring(8,a=>{const t=a+PI/8;return [x+r*.142*cos(t),y+r*.088*sin(t),z-r*.018*sin(t)]})
  join(cap(1.02,1.204),cap(1.02,1.234),amber,[.26,.55,1.04,.96])
  join(cap(1.02,1.234),cap(.865,1.246),gold,[.52,1.15,1.72,.78])
  join(cap(.865,1.246),cap(.69,1.258),c,[.38,.74,1.22,1.45])
  face(cap(.69,1.258),c,[1.25,1.72,1.35,1.52,1.42,1.08,.82,.74])
  // Glossy inner rim specular crescent + soft colored additive button glow halo.
  const sheen=cap(.58,1.260)
  face([sheen[1],sheen[2],sheen[3],[x,y+.016,1.260]],tint(c,.55).add(tint(0xffffff,.45)))
  glowFace([[x-.17,y-.11,1.266],[x+.17,y-.11,1.266],[x+.17,y+.11,1.266],[x-.17,y+.11,1.266]],c,[.08,.08,.48,.48])
  // Raised crisp ivory pictograms in exact invariant order (0 rib, 1 eye, 2 glove, 3 tooth, 4 bubbles, 5 claws).
  const p=(u,v)=>[x+.056*u,y+.045*v,1.263-.01*v]
  const mark=(a,b,r=.0065)=>line(p(...a),p(...b),r,opal)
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
   for(let j=0;j<5;j++)mark([(j-2)*.21,0],[(j-2)*.398,.96-.155*(j-2)**2],.0068)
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

 // ---- 5. SIX ORIGINAL RETAIL GLBS, INDIVIDUALLY LIT PORTRAIT ALCOVES & CRAFTED PEDESTALS ----
 const foot=.421,dz=.75
 const haloCols=[0xff8c38,0xff3a78,0xc968ff,0xffd678,0x46ff96,0x42e4ff]
 order.forEach(([id,name,turn,c,cloth,h,fill],i)=>{
  const x=(i-2.5)*.75
  const mount=new T.Group()
  mount.addEventListener('childadded',({child})=>grinLight(child,turn,c,fill))
  group.add(mount)
  placeCast(mount,id,V(cx-x,G+foot,wall+dz),[.69,1.04,.84],PI,false,turn)
  ctx.sign(name,cx-x,G+.205,wall+1.266,.722,.137,'#30102b',PI,'#fff0bc')
  button(x,i,c)

  // Opened foil-bordered take-home carton forming a dramatic lit portrait alcove behind each figure.
  const carton=(u,y,z)=>[x+u,y,z+.196+u*(i-2.5)*.057]
  const low=.333,top=foot+h-.072
  const card=(w,base,roof,z)=>[carton(-w,base,z),carton(-w,roof-.102,z),carton(0,roof,z),carton(w,roof-.102,z),carton(w,base,z)]
  const a=card(.322,low,top,0),b=card(.308,low,top-.016,.008),d=card(.254,low,top-.086,.014)
  join(a,b,gold,[.32,.68,1.45,.66])
  join(b,d,cloth,[1.62,1.08,.38,.56])
  const inset=card(.242,low+.008,top-.101,.018)
  join(d,inset,gilt,[.58,.42,.92,.44])
  // Multi-zone lit portrait window gradient: warm-vs-cool theater halo radiating behind the silhouette!
  const midY=low+(top-low)*.52,cxPt=carton(0,midY,.020)
  const coreCol=tint(haloCols[i],.72).add(tint(0xfff0d4,.32))
  const edgeCol=tint(cloth,.38).add(tint(c,.26))
  const topCol=tint(cloth,.24)
  const rimPts=inset
  for(let k=0;k<rimPts.length;k++){
   const p0=rimPts[k],p1=rimPts[(k+1)%rimPts.length]
   const c0=(k===0||k===4)?tint(c,.55).add(tint(0xffd2a0,.14)):k===2?topCol:edgeCol
   const c1=(k===4||k===3)?tint(c,.55).add(tint(0xffd2a0,.14)):k===1?topCol:edgeCol
   face([cxPt,p0,p1],[coreCol,c0,c1])
  }
  // Crest diamond finial & top corner gold filigree accents on each portrait carton.
  const peak=carton(0,top+.006,.016)
  gem(peak[0],peak[1],peak[2],.028,.042,gilt)
  gem(peak[0],peak[1],peak[2]+.012,.014,.022,c)
  for(const s of sides){
   const wing=carton(s*.364,low,.078),end=carton(s*.364,top-.168,.078)
   face([carton(s*.322,low,0),wing,end,carton(s*.322,top-.102,0)],cloth,[.24,.72,.98,.46])
   line(wing,end,.0055,gold)
   // Crisp cutaway clear-blister edge sheen strictly on the opened side wings (NEVER blocking the GLB face!).
   const bl0=carton(s*.366,low+.02,.082),bl1=carton(s*.366,top-.172,.082)
   const bl2=carton(s*.344,top-.162,.128),bl3=carton(s*.344,low+.02,.128)
   face([bl0,bl1,bl2,bl3],opal,null,[.14,.42,.28,.08])
   const [u,,v]=carton(.278*s,0,.024)
   line([u,low,v],[u,top-.104,v],.0026,gold)
   for(const f of [.31,.76]){
    const y=low+(top-low)*f
    gem(u,y,v+.006,.040,.046,gold)
    gem(u,y,v+.022,.010,.034,ink)
   }
  }
  // Soft additive portrait backdrop halo + overhead milk-tooth spotlight shaft BEHIND the figure (z <= 0.56)
  // so every silhouette pops without ever hazing or washing out the real GLB face at z = 0.75!
  const spotX=x,spotY=hem(Math.abs(x))-.035,spotZ=.62
  gem(spotX,spotY+.015,spotZ+.06,.024,.032,0xfff6cf)
  glowFace([[spotX-.045,spotY,spotZ],[spotX+.045,spotY,spotZ],[x+.34,foot,.36],[x-.34,foot,.36]],haloCols[i],[.42,.42,.08,.08])
  glowFace([[x-.26,low+.06,.24],[x+.26,low+.06,.24],[x+.24,top-.12,.24],[x-.24,top-.12,.24]],haloCols[i],[.32,.32,.14,.14])

  // Individually crafted glowing pedestal dais (softened square footprint clearing all claws & feet).
  const sq=v=>Math.sign(v)*Math.sqrt(Math.abs(v))
  const lip=(y,r,depth=.437)=>ring(16,a=>[x+.36*r*sq(cos(a)),y,dz+depth*r*sq(sin(a))])
  const trim=[0xff8d32,0xffdb74,0xffb725,0xfff5bb,0x96ff64,0x91ffea][i]
  const base=lip(.325,.976),rim=lip(.351,1.005),edge=lip(.398,1.005),topEdge=lip(.418,.988)
  join(base,rim,amber,[.32,.66,1.24,.88])
  join(rim,edge,cloth,[.64,.24,1.72,.88])
  join(edge,topEdge,trim,[.72,.98,1.58,.90])
  const core=lip(foot,.874),innerRing=lip(foot+.0008,.56)
  join(topEdge,core,c,[1.72,.96,.68,1.25])
  // Luminous radial dais top surface (bright glowing center disk fading to rich tinted outer ring).
  join(core,innerRing,tint(c,.62).add(tint(cloth,.38)),[.85,.92,1.28,1.22])
  face(innerRing,tint(c,.65).add(tint(0xfff5d6,.35)))
  // Handcrafted per-character front dais ornaments (rivets, opera scallops, honey drips, pearls, bubbles, cyan pips).
  for(let j=0;j<8;j++){
   const [u,,z]=rim[j],[v,,w]=rim[j+1],a=(u+v)/2,b=(z+w)/2
   if(i===1||i===2||i===5){
    const size=i===1?.042:i===2?.024+.022*(j%2):.018
    face([[u,.401,z+.002],[v,.401,w+.002],[a,.392-size,b+.007]],trim,[.58,1.35,.88])
   }
   if(i===3){
    // Mab Milktooth: gleaming champagne pearl studs around her music-box base.
    gem(a,.376,b+.010,.022,.022,0xfff6d2)
   }else if(i===4){
    // Mirebelly: round glowing chartreuse-emerald bubbles around the jade base.
    gem(a,.375,b+.012,.028,.026,0x9eff52)
   }else{
    gem(a,.374,b+.009,i===0?.020:.019,i===0?.020:.026,i%2===0?trim:gold)
   }
  }
  // Crisp elliptical baked contact shadows directly under each figure's real feet/claws.
  const shadow=(u,v,w,d)=>face(ring(9,t=>[x+u+w*cos(t),foot+.0016,dz+v+d*sin(t)]),ink)
  if(i===0){for(const s of sides)shadow(.244*s,.126,.102,.118)}
  else if(i===2||i===3){
   for(const s of sides)shadow(i===2?s*.197-.029:s*.052-.027,i===2?s*.087:0,.085,.089)
  }else if(i===5){
   shadow(-.112,.012,.121,.095)
   shadow(.253,.169,.101,.123)
  }else shadow(0,.004,.338,.342)
 })

 // ---- 6. FAR-LEFT SWEPT CRIMSON VELVET CURTAIN, 3D ZIPPER TIEBACK & WINDUP TEETH RACK ----
 // Sweep cleanly past the left frame edge (x = -4.55..-3.22, inside the solid south wall before x = -5.42).
 const pleat=(j,y)=>[-4.55+j*(.084+.042*Math.abs(y-1.284)),y,.11+.064*(j%2)]
 for(let j=0;j<13;j++){
  for(const [a,b] of [[.048,1.284],[1.284,2.74]]){
   face([pleat(j,a),pleat(j+1,a),pleat(j+1,b),pleat(j,b)],j%3?wine:crimson,j%2?[1.62,.18,.28,1.12]:[.18,1.08,1.82,.22])
  }
  const b0=pleat(j,.048),b1=pleat(j+1,.048)
  line(b0,b1,.021,gold)
  // Weighted gold bullion fringe along the sweeping bottom hem.
  face([b0,b1,[b1[0],b1[1]-.095,b1[2]],[b0[0],b0[1]-.085,b0[2]]],j%2?gold:gilt,[.55,.9,1.42,.72])
 }
 // Diagonal gold bullion fringe along the swept upper-right swag edge of the left curtain.
 const diagTop=pleat(13,2.74),diagMid=pleat(13,1.284)
 line(diagMid,diagTop,.020,gold)
 for(let k=0;k<8;k++){
  const t0=k/8,t1=(k+1)/8
  const p0=[diagMid[0]+(diagTop[0]-diagMid[0])*t0,diagMid[1]+(diagTop[1]-diagMid[1])*t0,diagMid[2]+.01]
  const p1=[diagMid[0]+(diagTop[0]-diagMid[0])*t1,diagMid[1]+(diagTop[1]-diagMid[1])*t1,diagMid[2]+.01]
  face([p0,p1,[p1[0]+.055,p1[1]-.052,p1[2]],[p0[0]+.055,p0[1]-.052,p0[2]]],k%2?gold:gilt,[.5,.85,1.4,.75])
 }
 // Chunky sculpted 3D golden zipper-pull tieback cinching the curtain!
 slab(-3.72,1.284,.195,.72,.068,.034,gold)
 slab(-3.72,1.284,.215,.68,.024,.014,gilt)
 slab(-3.36,1.284,.225,.095,.115,.046,amber)
 slab(-3.36,1.284,.248,.076,.092,.024,gold)
 // Fat beveled teardrop zipper pull-tab with dark cutout slot hanging below the slider.
 const pullPts=[[-3.36,1.23,.246],[-3.435,1.145,.252],[-3.415,1.035,.256],[-3.36,1.005,.258],[-3.305,1.035,.256],[-3.285,1.145,.252]]
 const pullBk=pullPts.map(([u,v,w])=>[u,v,w-.028])
 join(pullBk,pullPts,amber,[.45,.75,1.3,.9])
 face(pullPts,gold,[1.35,1.15,.95,.85,1.05,1.25])
 face(oval(-3.36,1.095,.260,.024,.044,6),ink)
 // Three-tier brass rack of translucent windup chattering-teeth novelties on the left wall.
 for(let j=0;j<3;j++){
  const x=-2.76,y=.496+j*.477
  slab(x,y+.168,.124,.532,.026,.038,amber)
  for(const s of sides){
   prism(x+s*.274,y+.168,.134,.024,.024,.026,6,gold)
   line([x+s*.078,y+.174,.144],[x+s*.078,y+.092,.149],.006,gold)
   // Inner dark jaw mouth + glossy red/wine gums + translucent pale-rose acrylic novelty shell.
   slab(x,y+s*.058,.154,.29,.052,.118,j===1?wine:berry)
   face([[x-.14,y+s*.085,.216],[x+.14,y+s*.085,.216],[x+.14,y+s*.032,.216],[x-.14,y+s*.032,.216]],0xffd4e4,null,[.18,.34,.22,.12])
   for(let k=-2;k<=2;k++){
    const u=x+k*.052,v=y+s*(.026+.004*(k%2))
    face(oval(u,v,.215,.024,.025,6),opal,[.88,.98,1.15,1.06,.56,.64])
   }
   // Gleaming twin-loop brass windup key jutting to the right.
   join(oval(x+.232,y+.035*s,.176,.038,.038,8),oval(x+.232,y+.035*s,.182,.020,.020,8),gold,[.58,1.32,.88,.54])
  }
  slab(x,y,.148,.268,.038,.08,ink)
  line([x+.130,y,.170],[x+.224,y,.174],.013,gold)
 }

 // ---- 7. RIGHT-WALL HINGED BRASS LAMP & CROPPED CURIO MERCH POLISH ON L1/W ----
 // Hinged brass wall lamp mounted on west wall (x = 2.54) above the dark recess right of Split Grins.
 {
  const wx=2.54,wy=2.16,wz=1.64,sx=2.14,sy=2.01,sz=1.78
  slab(wx,wy,wz,.024,.095,.095,gold)
  slab(wx-.014,wy,wz,.016,.056,.056,gilt)
  line([wx,wy,wz],[2.34,wy+.06,1.72],.014,gold)
  line([2.34,wy+.06,1.72],[sx,sy+.11,sz],.013,amber)
  gem(2.34,wy+.06,1.72,.024,.024,gilt)
  // Flared antique-bronze conical lampshade with glowing warm filament core.
  prism(sx,sy+.08,sz,.048,.026,.056,8,gold)
  prism(sx,sy,sz,.155,.046,.115,10,bronze,false)
  const rim=ring(10,a=>[sx+.155*cos(a),sy-.056,sz+.155*sin(a)])
  const inner=ring(10,a=>[sx+.136*cos(a),sy-.052,sz+.136*sin(a)])
  join(rim,inner,gold,[.7,1.1,1.5,.9])
  face(inner,0xfff4bd)
  gem(sx,sy-.042,sz,.038,.038,0xffffff)
  // Soft warm golden light shaft beaming down onto the right-hand merch fixture!
  glowFace([[sx-.09,sy-.05,sz],[sx+.09,sy-.05,sz],[sx+.36,sy-1.18,sz+.52],[sx-.48,sy-1.18,sz-.08]],0xffcf70,[.46,.46,.04,.04])
 }
 // Right-hand curio polish along the cropped near bay of L1/W (x = 1.58..1.622, z = 2.15..2.84, clear of Madam Lining).
 {
  const fx=1.616
  // Slim gilded corner trim + recessed dark-plum backing framing the upper foil tooth-charm cards.
  slab(fx-.006,1.02,2.116,.032,1.98,.032,gold)
  face([[fx,.88,2.15],[fx,.88,2.85],[fx,1.68,2.85],[fx,1.68,2.15]],plum,[.52,.42,.95,.82])
  // Two horizontal brass hanging rods with plum-and-gold foil blister cards & pearlescent molar tooth charms!
  for(const ry of [1.56,1.18]){
   slab(fx-.022,ry,2.50,.018,.018,.68,gold)
   for(let ci=0;ci<4;ci++){
    const cz=2.23+ci*.18
    // Hook peg + plum-and-gold foil blister card facing -X toward the aisle/camera.
    slab(fx-.024,ry-.016,cz,.010,.032,.010,gilt)
    const cw=.066,ch=.132,cy=ry-.152,cx0=fx-.026
    face([[cx0,cy-ch,cz-cw],[cx0,cy-ch,cz+cw],[cx0,cy+ch,cz+cw],[cx0,cy+ch,cz-cw]],gold,[.75,.55,1.35,1.1])
    face([[cx0-.004,cy-ch*.88,cz-cw*.86],[cx0-.004,cy-ch*.88,cz+cw*.86],[cx0-.004,cy+ch*.88,cz+cw*.86],[cx0-.004,cy+ch*.88,cz-cw*.86]],
         ci%2?plum:wine,[.65,.48,1.25,1.05])
    // Sculpted pearly-ivory molar tooth charm inside the card window!
    const tcx=cx0-.014
    for(const s of sides){
     face([[tcx,cy+.052,cz],[tcx,cy+.072,cz+s*.026],[tcx,cy+.048,cz+s*.042],[tcx,cy-.070,cz+s*.030],[tcx,cy-.060,cz+s*.014],[tcx,cy-.012,cz]],
          opal,[1.25,1.42,1.1,.85,.92,1.15])
    }
    gem(tcx-.005,cy+.032,cz-.012,.008,.014,0xffffff)
   }
  }
  // Open honey-ochre display tray brimming with gleaming pearlescent & brass windup keys!
  slab(fx-.048,.58,2.50,.11,.036,.68,amber)
  slab(fx-.098,.64,2.50,.018,.11,.68,gold)
  slab(fx-.048,.61,2.16,.11,.09,.024,gold)
  for(let ki=0;ki<7;ki++){
   const kz=2.22+ki*.092,ky=.655+(ki%2)*.032,kx=fx-.056+(ki%3)*.012
   slab(kx,ky,kz,.028,.012,.014,gilt)
   for(const s of sides){
    const loopPts=ring(7,a=>[kx-.018,ky+.024*s+.022*cos(a),kz+.022*sin(a)])
    face(loopPts,ki%2?opal:gilt,[1.1,1.35,1.2,.8,.7,.95,1.15])
   }
  }
 }

 // ---- 8. RICH PLUM/WINE DIAMOND-CHECKER THEATRICAL CARPET & REFLECTED FOOTLIGHT POOLS ----
 function reflection(x,z,even){
  const a=tint(even?0x36122e:0x5a1c42)
  const dist=Math.max(0,z-1.24)
  const t=(x+.038*sin(78*z+6*x))/.75+2.5,i=Math.max(0,Math.min(5,Math.round(t)))
  // Crisp colored pools reflecting all 6 glowing buttons & pedestals across the checkered carpet.
  const patch=Math.exp(-((t-i)**2*9.5+dist**2*2.25))*(.56+.24*cos(54*z+11*x))
  a.add(tint(order[i][3],patch))
  // Magenta-lilac bite-arch underglow leaking between stations.
  a.add(tint(0xf44cd4,.36*Math.exp(-dist*dist*2.4)*sin(t*PI)**6))
  // Warm golden bounce near the sweeping floor inlay ribbon & right lamp drop.
  const lampD=Math.hypot(x-1.75,z-2.15)
  a.add(tint(0xffb852,.22*Math.exp(-lampD*lampD*1.8)))
  // Baked ambient occlusion under the counter base and along the left/right edges.
  if(Math.abs(x)<2.34)a.multiplyScalar(Math.min(1,.17+dist*3.65))
  if(x>2.25)a.multiplyScalar(.68)
  return a
 }
 // True 45-degree diamond-checker carpet spanning the full visible aisle foreground cleanly.
 const step=.245,xMin=-4.45,xMax=2.54,zMin=.016,zMax=3.45
 const clampX=v=>Math.max(xMin,Math.min(xMax,v)),clampZ=v=>Math.max(zMin,Math.min(zMax,v))
 for(let j=-1;j<=15;j++)for(let i=-19;i<=11;i++){
  if((i+j)&1)continue
  const cx0=i*step,cz0=zMin+j*step
  if(cx0+step<xMin||cx0-step>xMax||cz0+step<zMin||cz0-step>zMax)continue
  const raw=[[cx0-step,cz0],[cx0,cz0+step],[cx0+step,cz0],[cx0,cz0-step]]
  const verts=raw.map(([u,v])=>[clampX(u),floor,clampZ(v)])
  const even=(i&1)===0
  face(verts,verts.map(([px,,pz],k)=>reflection(px,pz,even).multiplyScalar([.92,1.08,.96,.88][k])))
 }
 // Soft additive reflected light gleam bands directly in front of each glowing button on the carpet.
 for(let i=0;i<6;i++){
  const bx=(i-2.5)*.75,col=order[i][3]
  glowFace([[bx-.34,floor+.003,1.26],[bx+.34,floor+.003,1.26],[bx+.46,floor+.003,2.35],[bx-.46,floor+.003,2.35]],col,[.38,.38,.02,.02])
 }
 // Sweeping beveled gold inlay ribbon curving out across the foreground left carpet.
 for(let k=0;k<38;k++){
  const curve=(i,d)=>[-2.43+.055*i-.368*sin(.179*i)+d,floor+.0022,.511+.078*i]
  const shine=.72+.48*cos(k*.35)**2
  face([curve(k,0),curve(k,.056),curve(k+1,.056),curve(k+1,0)],gold,[.45*shine,1.35*shine,.78*shine,.35*shine])
 }

 // ---- 9. FINALIZE BATCHED GEOMETRIES (OPAQUE + BLISTER GLINTS + ADDITIVE THEATRE GLOW) ----
 for(const [b,name,mode] of [
  [paint,'Split Grins • Devoura counter','opaque'],
  [glass,'Split Grins • blister glints','alpha'],
  [glow,'Split Grins • theatre glow','add']
 ]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,mode==='alpha'?4:3))
  g.setIndex(b.ix)
  const m=mode==='opaque'
   ? new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   : mode==='alpha'
   ? new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false})
   : new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false})
  if(mode==='alpha')m.forceSinglePass=true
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
 if(ctx.P.streets)return                     // the street signs carry these words now, from the plan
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
