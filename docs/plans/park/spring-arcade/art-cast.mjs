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

// The little oxblood trinket cupboard with a pair of yellow almond eyes peeking out (Cabinet 13 wordmark motif).
function cupboard(f){
 const {B,R,S,K}=f
 B(0,.2,0,.24,.4,.2,'#7a1c22'); B(-.11,.2,0,.02,.34,.17,'#4a0e14'); K('tri',0,.4,0,.26,.08,.22,'#7a1c22')
 for(const z of [-1,1]){R(-.115,.26,z*.045,.012,.014,.028,'#ffe040',true);R(-.125,.26,z*.045,.004,.02,.006,INK)}
 S(-.12,.12,.0,.014,GOLD)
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

export default function build(){
 // ---- SPLIT GRINS pocket (Grin Theatre, level G): south wall z 60.3, aisle north of the plinth stays 2.4 m ---------------
 ctx.group('detailsG')
 {
  const z0=60.4, depth=1.25, x0=-39.7, x1=-35.15, cz=z0+depth/2
  plinth((x0+x1)/2,G,cz,x1-x0,depth,.3,PLUM,'#d9a441')
  // backdrop on the south wall: plum banner, candy-pink name, the tiny zipper imp
  ctx.put('box',(x0+x1)/2,G+1.4,60.38,x1-x0,2.2,.05,'#7a4a86',0,0,0,true)   // polish2: lit mid-mauve so the dark figures (Gorehusk, Devoura, Hushlurk) separate from the wall
  ctx.sign('Split Grins',(x0+x1)/2,G+2.15,60.34,2.6,.42,'#2c1030',PI,'#ff5a7a')
  const imp=frame(x1-.55,G+.3,60.9,-PI/2,.9)   // tiny round black imp with two lavender horns and a white zipper down its eyeless face
  imp.R(0,.14,0,.1,.1,.1,INK); for(const z of [-1,1]) imp.K('spire',0,.28,z*.05,.02,.08,.02,'#b9a1e4',0,0,z*.3); imp.B(-.098,.14,0,.01,.14,.012,'#fff',true)
  const order=[['seam_stalker','Hushlurk',-1.15],['frill_gulper','Mirebelly',-1.18],['mab_milktooth','Mab Milktooth'],
    ['apron_ghoul','Tallowgob'],['maw_maiden','Madame Devoura'],['ribcage_brute','Gorehusk']]
  order.forEach(([id,name,turn],i)=>{
   const x=-39.3+i*.75
   placeCast(ctx.groups.detailsG,id,V(x,G+.324,61.15),[.69,1.04,.84],PI,false,turn)
   ctx.sign(name,x,G+.12,61.67,.66,.14,'#2c1030',PI,'#ffe9c0')  // and on the north face for the aisle
  })
 }
 // ---- Cabinet 13: Madam Lining beside the L1/W run (z 62.5..69.5), run face x -39.05; aisle to the seats x -34.7 ---------
 {
  plinth(-37.0,G,68.5,1.2,1.2,.22,'#4a2d22','#d9a441')
  placeCast(ctx.groups.detailsG,'madam_lining',V(-37,G+.244,68.4),[1.14,1.25,.88])
  const c=frame(-37.4,G+.22,69.0,PI/2,1.0); cupboard(c)
  ctx.sign('Madam Lining',-37.0,G+.1,67.87,1.0,.16,'#2a1030',0,'#e0aa35')
 }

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
