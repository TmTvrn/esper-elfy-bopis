// Art Room (#45) seat: art-cast. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Toy-print character cast (Studio 2-11, 13, 17, 19) as blockout display figures, plus the Mutation Station rainbow-panel
// display (Studio 83). Each figure is authored in a small local frame (about 0.9 m tall at scale 1) and placed on a plinth
// beside the shelf run that already carries its pack and square portrait. Nothing here touches the schedule or stock.
//
//  GRIN THEATRE (level G, y 1.5)   Split Grins plinth in the south-west pocket, x -39.7..-35.15, z 60.4..61.65, against the south wall.
//    Hushlurk, Mirebelly, Mab Milktooth, Tallowgob, Madame Devoura, Gorehusk. Mab and Devoura are toy-scale retail editions
//    for the lit case; the stage giants stay in theatre.mjs and are not touched.
//    Cabinet 13 nook: Madam Lining on a plinth at x -37.6..-36.4, z 67.9..69.1, facing south, beside the L1/W run.
//  GOO SLUICE (level 0)            Mutation Station rainbow-panel wall display on the east wall, x -29.0..-28.15, z 38.6..41.6 (polish2: moved south of the curio Mondomold island).
//    Goo Crew / Gloop Lab stand (Jellykeep, Bubblepox), x -28.9..-28.2, z 32.7..34.4 (polish2: moved north, beside the S3/E run).
//  UNDERSTONE (level 0)            Deep Glow cradle against the south wall pocket, x 2.1..5.4, z 57.5..59.0: Shardling, Dame Clast, Vug.
//  AGATE LAGOON (level 0)          Sniffle's walnut cabinet at the west end of the aisle, x -35.3..-34.5, z 47.5..49.0.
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
const lerp=(a,b,t)=>a+(b-a)*t
function crystal(f,x,y,z,h,r,col,tip,lean=0){               // a tall violet spire from y with a bright tip
 f.K('spire',x,y+h/2,z,r,h,r,col,0,0,lean,false)
 f.K('spire',x-Math.sin(lean)*h*.4,y+h*.86,z,r*.4,h*.28,r*.4,tip,0,0,lean,true)
}
const tint=(hex,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-t)+255*t).toString(16).padStart(2,'0')).join('')

// ================================================================================================================
// SPLIT GRINS (Studio 2-7). Original toy-print designs: each with a vertical grin, no human or Earth animal features.
// ================================================================================================================

// #2 Mab Milktooth: upside-down ivory heart head with one vertical toothed cleft, huge pale green eyes, yellow pinafore,
// wiry pink limbs, red shoes, six molars orbiting her fingertip, net satchel of teeth.
function mab(f){
 const {B,R,S,L,C,K}=f
 const pink='#f28aae', red='#d4283c', yellow='#f4d25c', ivory='#fff2dc', green='#b8ecaa'
 C(0,0,0,.34,.05,'#1d5b78'); C(0,.05,0,.31,.008,GOLD)                       // her tiny petrol-blue stage
 for(const z of [-1,1]){
  L([0,.4,z*.07],[-.02,.2,z*.08],.017,pink); L([-.02,.2,z*.08],[-.04,.07,z*.09],.015,pink)
  R(-.02,.2,z*.08,.03,.03,.03,'#f8e8d0')                                    // slouch stocking
  R(-.07,.05,z*.09,.1,.045,.055,red)                                        // strapped shoe
 }
 K('flute',0,.5,0,.2,.22,.2,yellow,0,0,0,false)                              // pinafore
 for(const z of [-1,1]) S(-.14,.52,z*.05,.018,BONE)                          // molar buttons
 L([0,.6,0],[0,.76,0],.04,pink)
 // pointing arm up with the molar halo, other arm flung out
 L([0,.74,.08],[-.04,.94,.22],.016,pink); L([-.04,.94,.22],[-.04,1.06,.26],.012,pink)
 L([0,.74,-.08],[-.02,.8,-.34],.016,pink); S(-.02,.8,-.37,.025,pink)
 for(let i=0;i<6;i++){const a=i*PI/3;S(-.04+.1*Math.cos(a),1.14+.015*Math.sin(a),.26+.1*Math.sin(a),.02,BONE,true)}
 // net satchel of enamel teeth
 R(.04,.42,-.2,.06,.06,.055,'#e9dcb8'); L([0,.68,.06],[.03,.45,-.17],.006,'#e9dcb8')
 for(let i=0;i<4;i++) S(-.0+.01*i,.4+.025*(i%2),-.22+.025*i,.014,BONE)
 // the head: two plump crowns over a pointed chin, cocked
 const hy=1.0, tilt=.2
 R(0,hy+.1,.09,.09,.1,.11,ivory); R(0,hy+.1,-.09,.09,.1,.11,ivory)
 K('spire',0,hy-.02,0,.09,.2,.19,ivory,0,0,PI,false)
 B(-.095,hy+.02,0,.012,.3,.034,'#2a1420')                                    // the vertical cleft
 for(let i=0;i<9;i++) for(const z of [-1,1]) B(-.1,hy-.1+i*.034,z*.019,.012,.026,.02,'#fff9ea')
 for(const z of [-1,1]){
  S(-.085,hy+.1,z*.12,.062,green,true); S(-.145,hy+.1,z*.12,.018,INK)         // glass eye with a pinprick pupil
  B(-.02,hy+.22,z*.13,.03,.06,.05,'#f2d878',false,z*.5)                       // straw ribbons at the two upper tips
 }
}

// #3 Hushlurk: low creeping marionette with a shadowy mantle, bent pipe neck, ochre shield face with one vertical line
// of amber pearl teeth, two immensely long arms opening a lacquer cabinet.
function hushlurk(f){
 const {B,R,S,L,C,K}=f
 const lac='#2b1a2e', skin='#b59a52', ochre='#d9a948'
 // the dark cabinet it crawls out of (doors flung wide)
 B(.34,.3,0,.04,.6,.8,'#100914'); B(.2,.015,0,.32,.03,.8,lac); B(.2,.62,0,.34,.05,.86,lac)
 for(const z of [-1,1]){B(.2,.3,z*.41,.3,.6,.03,lac); B(.0,.3,z*.58,.03,.55,.3,'#3a2440',false,0)}
 // charcoal mantle with a ragged trailing edge hides the body
 K('dome',.12,.03,0,.34,.3,.4,'#2e2e38')
 for(let i=0;i<7;i++){const z=-.36+i*.12;K('tri',.3+.02*(i%2),.03,z,.1,.1+.04*(i%3),.08,'#2e2e38',0,0,PI)}
 // bent pipe neck
 L([.08,.3,0],[.02,.5,0],.035,skin); L([.02,.5,0],[-.18,.52,0],.032,skin); S(.02,.5,0,.036,skin)
 // shield face: crooked elongated hexagon, one amber vertical seam, two pin eyes
 B(-.22,.48,0,.045,.22,.2,ochre); K('spire',-.22,.64,0,.022,.1,.1,ochre); K('spire',-.22,.31,0,.022,.12,.1,ochre,0,0,PI)
 for(let i=0;i<10;i++) B(-.246,.31+i*.034,0,.01,.022,.012,'#ffc24d',true)
 for(const z of [-1,1]) S(-.248,.52,z*.075,.012,INK)
 // two long bony arms: wide elbows, fingers fanned on the floor, a key glowing between them
 for(const z of [-1,1]){
  L([.1,.28,z*.14],[-.2,.46,z*.38],.026,skin); L([-.2,.46,z*.38],[-.46,.03,z*.42],.022,skin)
  for(let k=-2;k<=2;k++) L([-.46,.03,z*.42],[-.62,.01,z*.42+k*.045],.008,skin)
  for(const [x,zz] of [[.0,.2],[-.1,.28]]) S(x,.5,z*zz,.012,'#7a8a3a')           // moss flecks
 }
 C(-.4,.005,0,.07,.012,'#8fe8e0',true); C(-.4,.012,0,.03,.01,INK)
}

// #4 Tallowgob: tall kinetic toymaker with an eyeless egg of pale wax, one tapering seam of brass teeth, ochre rubber
// gauntlets, a spotted canvas apron, a sideways hop and a bench of candles.
function tallowgob(f){
 const {B,R,S,L,C,K}=f
 const umber='#6a4630', wax='#f0e6c8', brass='#d6a641', gaunt='#e8b53b'
 for(const [hz,kz,fz] of [[-.07,-.22,-.3],[.07,.2,.15]]){                    // two crooked legs mid-hop
  L([0,.46,hz],[-.1,.28,kz],.025,umber); L([-.1,.28,kz],[.0,.03,fz],.022,umber); B(-.04,.015,fz,.14,.03,.06,'#3a2a20')
 }
 B(0,.64,0,.12,.34,.2,umber)                                                   // narrow mannequin torso
 B(-.07,.56,0,.03,.34,.25,'#d8c9a0')                                           // canvas apron
 for(const i of [0,1,2,3]) K('tri',-.085,.4,-.1+i*.07,.06,.07,.05,'#d8c9a0',0,0,PI) // torn hem
 for(const y of [.7,.62]) S(-.09,y,0,.014,brass)                               // two brass buttons
 for(let i=0;i<5;i++) S(-.09,.44+.04*(i%3),-.07+i*.035,.012,[ '#e86a4a','#6ac0d8','#f2c94c','#e86a4a','#f2c94c'][i]) // wax spots
 B(.08,.62,.05,.04,.06,.1,'#d8c9a0')                                           // bow at the back
 R(0,.95,0,.1,.18,.1,wax)                                                      // egg head, completely eyeless
 B(-.095,.97,0,.012,.3,.012,'#2a1b0d')
 for(let i=0;i<14;i++){const y=1.1-i*.021,w=.022*(1-i/18)+.004;B(-.101,y,-.006,.012,.016,w*2+.01,brass);B(-.101,y,.006,.012,.016,w*2+.01,brass)}
 // waving gauntlet at viewer left (figure right), claw at the hip
 L([0,.78,.09],[-.05,.9,.3],.02,umber); R(-.05,.9,.3,.04,.035,.035,gaunt); L([-.05,.9,.3],[-.05,1.04,.35],.03,gaunt)
 for(let k=-1;k<=2;k++) L([-.05,1.04,.35],[-.05,1.13,.35+k*.03],.009,gaunt)
 L([-.05,1.02,.4],[-.05,.78,.41],.008,'#f2c94c')                                // a drooping strand of gold wax
 L([0,.76,-.09],[-.1,.58,-.22],.02,umber); R(-.1,.55,-.22,.04,.04,.04,gaunt)
 for(let k=-1;k<=1;k++) L([-.1,.55,-.22],[-.16,.5,-.22+k*.03],.009,gaunt)
 // candle bench at its feet
 B(-.42,.1,-.1,.28,.04,.7,'#7a6a58'); for(const z of [.3,.14,-.02,-.18]) B(-.42,.1,-.34,.02,.02,.02,'#7a6a58')
 for(let i=0;i<5;i++){const z=-.34+i*.13;C(-.42,.12,z,.022,.08+.03*(i%2),'#fdf2d0');S(-.42,.22+.03*(i%2),z,.014,'#ffb340',true);S(-.42,.115,z,.032,'#f2c94c')}
}

// #5 Mirebelly: colossal coin-purse alien on six columnar legs, pebbled olive skin, one mauve satin spine ruffle, four
// pearl eyes in an arc, a gigantic vertical oval zipper mouth ringed with ivory triangles, gulping bubbles.
function mirebelly(f){
 const {B,R,S,L,C,K}=f
 const olive='#7f8c3f', dark='#667433'
 C(0,0,0,.44,.03,'#27b5c4')                                                    // flooded turquoise pit
 for(let i=0;i<9;i++){const a=i*PI*2/9;K('spire',.46*Math.cos(a),.05,.46*Math.sin(a),.03,.1,.03,'#8cf0ff')}
 for(const x of [-.14,.06,.22]) for(const z of [-1,1]){C(x,.03,z*.2,.052,.15,dark);B(x-.03,.035,z*.2,.05,.025,.07,BONE)}
 R(.0,.36,0,.3,.26,.33,olive)
 for(let i=0;i<9;i++){const a=i*2.3;R(.1*Math.cos(a)+.04,.5+.03*Math.sin(i*1.7),.28*Math.sin(a),.035,.03,.035,dark)} // pebbled warts
 for(let i=0;i<7;i++) R(.24-i*.056,.6+.012*Math.sin(i*2),0,.04,.045,.075,'#b77fb8')  // mauve ruffle up the spine
 for(let i=0;i<4;i++){const z=-.12+i*.08;S(-.27,.53+.02*Math.sin(i*PI/3)*(i%3?1:0)+.02,z,.028,'#f3efe6');S(-.295,.535+.02*Math.sin(i*PI/3)*(i%3?1:0)+.02,z,.011,INK)}
 // the vertical zipper mouth, brow to belly
 R(-.31,.34,0,.045,.21,.125,'#3a1228')
 R(-.32,.2,0,.03,.045,.06,'#e86a8c')
 for(let i=0;i<16;i++){const a=i*PI*2/16,cy=.34+.21*Math.sin(a),cz=.125*Math.cos(a)
  L([-.325,cy+.0,cz],[-.325,.34+.15*Math.sin(a),cz*.62],.017,'#fffbee')}
 // two shining bubbles with tiny warped reflections
 S(-.46,.42,.16,.09,'#bff0ff',true); S(-.48,.45,.19,.028,BONE,true); S(-.42,.62,-.1,.065,'#d6f6ff',true); S(-.36,.5,.34,.045,'#bff0ff',true)
}

// #6 Madame Devoura (toy-scale retail edition; the stage giant lives in theatre.mjs): a burgundy velvet opera skirt that IS
// the creature. Pearls and lace at the waist, two wine gloves lifting the hem, three golden slit eyes a side, a vertical
// grin edged in ivory fangs and one spiral pink tongue. No body, head or limbs above the waist.
function devoura(f){
 const {B,R,S,L,C,K}=f
 const velvet='#8c1830', fold='#6a1028'
 K('flute',0,.3,0,.4,.6,.4,velvet)
 for(let i=0;i<16;i++){const a=i*PI*2/16;R(.4*Math.cos(a),.05,.4*Math.sin(a),.07,.06,.07,i%2?'#a31e3a':fold)} // scalloped hem
 for(let i=0;i<8;i++){const a=i*PI/4+.2;L([.4*Math.cos(a),.04,.4*Math.sin(a)],[.17*Math.cos(a),.58,.17*Math.sin(a)],.02,fold)}
 K('flute',0,.66,0,.16,.12,.16,'#a31e3a')
 C(0,.7,0,.14,.015,'#f1e4d0')                                                   // lace
 for(let i=0;i<12;i++){const a=i*PI/6;S(.13*Math.cos(a),.68,.13*Math.sin(a),.014,'#fff6ea')} // pearl string
 for(const z of [-1,1]){
  L([0,.3,z*.39],[-.04,.62,z*.52],.028,'#7a1430'); S(-.04,.64,z*.52,.04,'#7a1430'); K('tri',-.05,.42,z*.46,.1,.2,.05,velvet,0,0,z*.2)
  for(let k=0;k<3;k++){const y=.18+k*.13,r=.4-.27*(y/.6),a=(.3+.15*(k%2))*z
   const x=-r*Math.cos(a),zz=r*Math.sin(a)
   S(x-.012,y,zz,.036,'#ffc23d',true); R(x-.04,y,zz,.01,.038,.008,INK)}
 }
 R(-.3,.3,0,.035,.26,.07,'#1a0610')                                              // vertical grin
 for(let i=0;i<9;i++) for(const z of [-1,1]){const y=.16+i*.03;L([-.32,y,z*.065],[-.32,y+.012*(i%2?-1:1),z*.02],.011,'#fffbee')}
 for(const [x,y] of [[-.32,.21],[-.37,.19],[-.41,.16]]) S(x,y,0,.026,'#ee7ea0')
 for(let i=0;i<9;i++){const a=-.5-i*.8,r=.075*(1-i/10);S(-.47+r*Math.cos(a),.12+r*Math.sin(a),0,.024-.0012*i,'#ee7ea0')} // spiral tongue
}

// #7 Gorehusk: squat headless foundry guardian whose barrel chest is its face. Five ivory ribs a side with steel studs make
// the teeth of one vertical black grin. Angular rusty riveted shoulders each carry one red slit eye. Huge square hammer
// feet. A mint shockwave and gold sparks jump from the brass striking plate.
function gorehusk(f){
 const {B,R,S,L,C,K}=f
 const rust='#8a4a2e', plate='#a65a36', steel='#9ba3a8'
 B(-.34,.015,0,.4,.03,.4,'#d8a542')                                              // brass striking plate
 for(const [rr,n] of [[.34,18],[.5,26]]) for(let i=0;i<n;i++){const a=i*PI*2/n;B(-.34+rr*Math.cos(a),.02,rr*Math.sin(a),.025,.012,.025,'#8fe9d4',true)}
 for(let i=0;i<6;i++){const a=i*1.3;S(-.34+.18*Math.cos(a),.12+.05*i,.18*Math.sin(a),.012,'#ffd766',true)}
 for(const z of [-1,1]){                                                         // four stocky legs: heavy front hammers, small rear feet
  C(-.05,.1,z*.26,.075,.3,rust); B(-.12,.07,z*.28,.24,.14,.24,'#6b5c58'); B(-.12,.145,z*.28,.1,.03,.1,steel)
  C(.2,.04,z*.24,.07,.2,rust); B(.2,.03,z*.24,.18,.06,.18,'#5a4d4a')
 }
 B(0,.55,0,.46,.55,.56,rust); B(0,.84,0,.5,.06,.6,'#6b3a24'); B(0,.27,0,.5,.06,.6,'#6b3a24')   // the barrel chest (banded)
 for(let i=0;i<5;i++) for(const z of [-1,1]){
  B(-.255,.36+i*.088,z*.13,.05,.06,.17,'#f1e4c8'); K('spire',-.305,.36+i*.088,z*.05,.022,.05,.022,steel,0,0,PI/2)
 }
 B(-.24,.52,0,.02,.52,.055,'#141012')                                            // the central vertical black grin
 for(const z of [-1,1]){
  B(.0,.85,z*.34,.22,.2,.26,plate,false,z*.1); B(-.02,.8,z*.34,.18,.1,.3,'#7a4128')
  B(-.125,.86,z*.34,.02,.05,.1,'#ff3b2f',true)                                    // one red slit eye
  for(let i=0;i<3;i++) S(-.12,.77+.0,z*(.26+i*.06),.013,steel)                    // rivets
 }
}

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

// #9 Dame Clast: floating limestone conjurer. A single downward prism instead of legs, tall winged shoulders and a high
// collar, an open split-geode head like an inverted crystalline heart with two pink diamond eyes, raspberry velvet cape,
// and one open palm balancing a rock that bursts into a pink crystal crown.
function clast(f){
 const {B,R,S,L,C,K}=f
 const lime='#cfd2d6', stone='#aeb4ba', rasp='#a01a4c'
 K('spire',0,.34,0,.11,.46,.07,lime,0,0,PI)                                       // hovering prism
 K('flute',0,.66,0,.09,.2,.07,lime,0,0,0)
 for(const z of [-1,1]){K('tri',.02,.74,z*.14,.12,.2,.03,stone,0,0,0)}            // winged shoulders
 B(.0,.8,0,.05,.1,.2,stone); K('tri',.03,.82,0,.12,.1,.1,stone,0,0,0)              // high collar
 S(-.06,.7,0,.025,'#ff4f8a',true)                                                  // round crystal brooch
 K('box',.1,.56,0,.03,.5,.34,rasp,0,0,-.12)                                        // wind-blown cape
 K('tri',.14,.3,.0,.04,.36,.3,rasp,0,0,PI+.1)
 // inverted heart head
 R(-.0,.97,.07,.07,.075,.085,stone); R(0,.97,-.07,.07,.075,.085,stone)
 K('spire',0,.9,0,.07,.16,.13,stone,0,0,PI)
 R(-.04,.97,.06,.04,.05,.06,'#d6246a'); R(-.04,.97,-.06,.04,.05,.06,'#d6246a'); K('spire',-.04,.91,0,.04,.1,.07,'#d6246a',0,0,PI)
 for(const z of [-1,1]) S(-.085,.975,z*.055,.018,'#ff7fc0',true)
 // arms, red cuffs and the rock crown
 L([0,.74,-.1],[-.04,.6,-.16],.016,lime); B(-.05,.6,-.16,.03,.03,.04,'#c0183c')
 L([0,.74,.1],[-.08,.86,.24],.016,lime); L([-.08,.86,.24],[-.1,1.0,.3],.014,lime); B(-.1,1.0,.3,.04,.02,.05,'#c0183c')
 K('stone',-.1,1.07,.3,.035,.03,.035,'#7f7f86')
 for(const [x,z,h] of [[0,0,.09],[.02,.03,.07],[-.02,-.03,.07],[.0,.05,.05]]) K('spire',-.1+x,1.1+h/2,.3+z,.016,h,.016,'#ff62b0',0,0,0,true)
 for(let i=0;i<20;i++){const a=i*PI*2/20;S(.02+.3*Math.cos(a),.62+.04*Math.sin(a*2),.3*Math.sin(a),.012,'#8fe5e0',true)} // swirling teal wake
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

// #11 Jellykeep: tilted translucent lime gelatin mold with fluted sides and a scalloped crown, two googly eyes of different
// sizes, a gleeful wavy mouth and no limbs. A boot, a clover key and three coins hang suspended inside; one coin drops out.
function jellykeep(f){
 const {B,R,S,L,C,K}=f
 C(0,0,0,.4,.03,'#ff4fa3')                                                          // hot pink splash
 for(let i=0;i<10;i++){const a=i*PI*2/10+.2;K('spire',.4*Math.cos(a),.06,.4*Math.sin(a),.04,.1+.06*(i%3),.04,'#ff7cc0',0,0,0)}
 K('flute',0,.24,0,.24,.36,.24,'#b8e43c',0,0,.08)
 for(let i=0;i<9;i++){const a=i*PI*2/9;R(.19*Math.cos(a),.435,.19*Math.sin(a),.05,.035,.05,'#d4f06a')}
 K('dome',0,.42,0,.2,.07,.2,'#c8ee55')
 B(-.02,.22,-.03,.07,.05,.1,'#7a4a2a'); B(-.0,.27,-.03,.03,.07,.03,'#7a4a2a')       // buckled boot
 B(.0,.3,.06,.015,.12,.02,GOLD,true); S(.0,.37,.06,.03,'#7fe05a',true)              // golden clover key
 for(const [y,z] of [[.14,.08],[.2,-.1],[.31,-.11]]) C(-.02,y,z,.04,.012,GOLD,true)
 C(0,.05,.18,.04,.012,GOLD,true)                                                    // a coin dropping out of the underside
 S(-.2,.34,-.07,.05,'#f4f8d8'); S(-.245,.34,-.07,.022,INK)                          // googly eyes, very different sizes
 S(-.2,.31,.07,.032,'#f4f8d8'); S(-.23,.31,.07,.014,INK)
 for(let i=0;i<5;i++) B(-.235,.25-.01*Math.sin(i*PI/2)+.0,-.1+i*.05,.012,.016,.045,'#265c1e',false,i%2?.3:-.3)
 for(const [x,y,z] of [[-.2,.46,.12],[-.1,.5,-.1],[-.22,.14,.1]]) S(x,y,z,.018,'#e8ffff',true)
}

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

// #19 Madam Lining: elegant purveyor of magical glass eyes. A single very broad, low lavender crescent head with an ivory
// slit-pupil eye at each far tip, a row of black beads along its crown, six breathing pores and a sly rose smile. Dusty-rose
// buttoned dress, violet gloves and a charcoal velvet coat fanned open to show deep gold quilted lining with twelve gold
// settings (3 across, 4 down) of luminous glass-eye pendants and one empty ring in the middle.
function lining(f){
 const {B,R,S,L,C,K,plate}=f
 const lav='#b9a1e4', rose='#cf8a98', violet='#8f6ad0', char='#2d2b33', gold='#e0aa35'
 C(0,0,0,.34,.05,'#3a1d3a'); C(0,.05,0,.31,.008,GOLD)
 K('flute',0,.36,0,.17,.62,.15,rose)                                                 // fitted dress
 for(let i=0;i<4;i++) S(-.125+.01*(i%2),.34+.07*i,0,.012,BONE)
 L([0,.6,0],[0,.72,0],.034,lav)                                                      // neck
 // head: very broad low crescent, eyes at the far tips
 R(0,.8,0,.07,.045,.26,lav)
 for(const z of [-1,1]){L([0,.8,z*.2],[0,.88,z*.33],.034,lav);R(-.03,.87,z*.31,.012,.03,.055,'#f3ecd0',true);R(-.043,.87,z*.31,.006,.026,.008,INK)}
 for(let i=0;i<9;i++){const z=-.2+i*.05;S(-.02,.84+.02*Math.sin(i*PI/8)*.5,z,.012,INK)}  // black bead row
 for(let i=0;i<6;i++) S(-.07,.79,-.075+i*.03,.006,'#55407a')                        // breathing pores
 B(-.07,.765,0,.01,.01,.04,'#c7506a')
 // coat: charcoal collar and back, one side hanging, the viewer-right side fanned open as a gold panel of eyes
 K('box',.08,.5,0,.05,.5,.46,char,0,0,-.04); B(.0,.68,0,.12,.1,.42,char)      // collar and shoulders
 B(-.03,.38,.19,.06,.56,.1,char); B(-.03,.38,-.19,.06,.56,.1,char)       // lapels either side of the dress
 B(.03,.27,.36,.06,.5,.26,char)                                        // left coat hanging
 B(.02,.4,-.42,.03,.62,.5,char); B(-.01,.4,-.43,.03,.58,.46,gold)                      // fanned open coat with quilted gold lining
 const gem=['#ff4040','#a040ff','#40e050','#ffa020','#40c0ff','#ff40b0','#ffe040','#40ffd0','#c0ff40','#ff7040','#8080ff','#40ff80']
 for(let r=0;r<4;r++) for(let c=0;c<3;c++){
  const z=-.54+c*.11, y=.6-r*.13
  K('post',-.032,y,z,.034,.012,.034,'#f5cf6a',0,0,PI/2)
  if(!(r===1&&c===1)) S(-.045,y,z,.02,gem[r*3+c],true)
 }
 for(let r=0;r<3;r++) for(let c=0;c<2;c++) K('tri',-.014,.34+r*.13,-.485+c*.11,.02,.012,.02,'#c68a20',0,0,PI/4) // quilting
 // gloves, one hand raising a pendant on a chain
 L([0,.58,.09],[-.14,.64,.2],.022,violet); L([-.14,.64,.2],[-.16,.84,.26],.02,violet); S(-.16,.86,.26,.03,violet)
 L([-.16,.86,.26],[-.16,.8,.27],.004,GOLD); S(-.16,.77,.27,.022,'#fff3b0',true)
 L([0,.58,-.09],[-.04,.58,-.28],.022,violet); S(-.04,.58,-.3,.028,violet)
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
  const order=[['hushlurk',hushlurk,'Hushlurk'],['mirebelly',mirebelly,'Mirebelly'],['mab',mab,'Mab Milktooth'],['tallowgob',tallowgob,'Tallowgob'],['devoura',devoura,'Madame Devoura'],['gorehusk',gorehusk,'Gorehusk']]
  order.forEach(([key,fn,name],i)=>{
   const x=-39.3+i*.75, sc=key==='tallowgob'?.95:key==='gorehusk'||key==='mirebelly'?.85:.9
   const f=frame(x+(key==='hushlurk'?.12:0),G+.3,61.15,-PI/2,sc)
   fn(f)
   ctx.sign(name,x,G+.12,61.67,.66,.14,'#2c1030',PI,'#ffe9c0')  // and on the north face for the aisle
  })
 }
 // ---- Cabinet 13: Madam Lining beside the L1/W run (z 62.5..69.5), run face x -39.05; aisle to the seats x -34.7 ---------
 {
  plinth(-37.0,G,68.5,1.2,1.2,.22,'#4a2d22','#d9a441')
  const f=frame(-37.0,G+.22,68.5,PI/2,1.1); lining(f)
  const c=frame(-37.4,G+.22,69.0,PI/2,1.0); cupboard(c)
  ctx.sign('Madam Lining',-37.0,G+.1,67.87,1.0,.16,'#2a1030',0,'#e0aa35')
 }

 // ---- GOO SLUICE (level 0): east wall, x -29.0..-28.15 ---------------------------------------------------------------
 ctx.group('details0')
 {
  const f=frame(-28.18,L0,40.1,0,1)      // polish2: was z 34.5; the curio Mondomold island (centre -30.4, 36.2, rotated) reaches x -28.54 at z 35.5 and sat inside the display
  mutation(f)
  // Goo Crew / Gloop Lab stand
  const nz=33.55, ex=-28.18         // polish2: was z 37.5, 0.45 m from the island's south-east edge; now beside the S3/E run (z 30.5..32.5)
  ctx.put('box',ex-.04,L0+1.2,nz,.06,1.8,1.9,'#12383a',0,0,0,false)
  ctx.sign('Goo Crew',ex-.1,L0+1.95,nz+.5,.8,.2,'#12383a',-PI/2,'#d4f06a')
  ctx.sign('Gloop Lab',ex-.1,L0+1.95,nz-.5,.8,.2,'#12383a',-PI/2,'#7ee8ff')
  for(const [dz,key] of [[.5,'jelly'],[-.5,'bubble']]){
   plinth(ex-.38,L0,nz+dz,.7,.7,.4,key==='jelly'?'#ff4fa3':'#3a2a6a',key==='jelly'?'#d4f06a':'#7ee8ff')
   const g=frame(ex-.38,L0+.4,nz+dz,0,1.15)
   key==='jelly'?jellykeep(g):bubblepox(g)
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
  for(const [dx,fn,sc,name] of [[-1.0,shardling,1.1,'Shardling'],[0,clast,1.05,'Dame Clast'],[1.0,vug,1.1,'Vug']]){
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
}
