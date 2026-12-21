// Art Room (#45) seat: art-starpost. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
//
// Comet Post capsule wall (Opus walkthrough §3 seat E). Star Post (S1, level 0) is every guest's last stop and the food has gone
// to Pantry Row, so the emptied cooler wall S1/W becomes a wall of original alien capsule-toy machines. No food anywhere here.
//
//   S1/W   x -7.85..-7.15, z 1.5..10.5, faces west. fittings.mjs draws its lit pale-blue chiller panels, the cans and the star plate
//          (plate centre x -7.27, y 2.4..3.3). The capsule wall stands in front of all of that, on a lit backing panel at x -7.92.
//          Three tiers (floor, 0.92, 1.76 m), five alien machines each side of the hero, 30 small machines in all:
//            south block z 1.55..5.25   north block z 6.75..10.45   0.74 m pitch, machines 0.66 m wide, 0.42 m deep
//   COMET  the 2.4 m crank machine, x -8.87..-7.92, z 5.3..6.7 (wall centre z 6.0), face west, on the lane row's line of sight.
//   S1/I   x -10.45..-9.55, z 9..11: maker pin and sticker rail (two pin wings either side of the star plate, header both ways).
//   SipZip a small optional bottle spot (reusable water bottles, not a drink), x -12.0..-11.2, z 0.93..1.77, south side.
//
// Clearances: lanes, tills and queue marks are untouched (nearest till 10 is at x -13.6..-12.9). The Pay exit (x -20..-14, z 0..3)
// and the open north edge of the room stay clear. The aisle between the island (east face x -9.55) and the machine fronts (x -8.34)
// is 1.21 m; the hero's front (x -8.87) is 0.68 m from the island's east edge but it stands at z 5.3..6.7, 2.3 m south of the island.
// Groups: 'starpost0' by day, 'night0' for warm floor pools shown with the Night button.
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
const PI=Math.PI, TAU=PI*2
const Y=.08                      // floor top, as fittings.mjs (level 0 + 0.08)
const XB=-7.92                   // back plane of the capsule wall, just in front of the cooler face (x -7.85)
const W=-PI/2                    // sign angle that faces west
const INK='#231d40', PLUM='#3b2554', GOLD='#ffc83a', CREAM='#fff1c4'
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
// Capsule colour sets (lit) and machine body colours (lit by the room): every machine gets one of each.
const CAP=[['#ff9ec0','#ffe45a','#6ef0d0','#ffffff'],['#c8a8ff','#ffc070','#8affc0','#ffb0cc'],['#8ad0ff','#fff08a','#ff9a9a','#d4ff9a'],
           ['#ffb060','#b4b8ff','#7af0e0','#ffe0f0'],['#ffa0e0','#b4f060','#80e8ff','#fff0c0'],['#fff060','#ff9a9a','#a8c0ff','#b8ffb8']]
const BODY=['#17857a','#b8305c','#5a35b0','#b86a10','#2455b0','#37802a']

export default function build(){
 const {put,box,beam,sign,group}=ctx
 group('starpost0')
 // Local helpers: f = forward from the wall's back plane (west is forward), z = plan north, y = height above the level origin.
 const P=(k,f,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0,lit=false)=>put(k,XB-f,y,z,sx,sy,sz,c,rx,ry,rz,lit)
 // A disc whose axis runs along x (a face plate on a west-facing surface): radius r, thickness t.
 const disc=(f,y,z,r,t,c,lit=false)=>put('post',XB-f,y,z,r,t,r,c,0,0,PI/2,lit)
 const ball=(f,y,z,r,c,lit=true)=>put('seed',XB-f,y,z,r,r,r,c,0,0,0,lit)

 // ---------------- Backing panel and tier boards over the old cooler fronts ----------------
 // The lit chiller panel and the cans of S1/W are food-era leftovers; this panel stands in front and hides them completely.
 const tiers=[Y,Y+.84,Y+1.68], TOP=Y+2.42
 const tint=['#fffaf0','#f4fff8','#faf4ff']
 tiers.forEach((yt,t)=>P('box',.015,yt+.42,6,.03,.84,9.0,tint[t],0,0,0,true))
 P('box',.015,TOP+.03,6,.03,.06,9.0,'#fffaf0',0,0,0,true)
 // Boards: plum shelf with a lit gold front edge under tiers 1 and 2, and a capping board with a lit marquee strip.
 for(const yb of [tiers[1]-.025,tiers[2]-.025,TOP+.03]){
   P('box',.26,yb,6,.5,.05,9.0,PLUM)
   P('box',.51,yb+.005,6,.02,.035,9.0,GOLD,0,0,0,true)
 }
 // Uprights between the south block, the hero and the north block, and at both ends.
 for(const z of [1.5,5.25,6.75,10.5])P('box',.25,(Y+TOP)/2,z,.5,TOP-Y,.06,PLUM)

 // ---------------- Thirty small alien machines ----------------
 // Each one: plinth with a face (eyes, crank knob, chute), a globe of capsules and a cap. Six species vary plinth, cap and eyes.
 function machine(zc,yt,n){
   const sp=n%6, set=CAP[(n*5+(n>>2))%6], body=BODY[(n*7+(n>>1))%6]
   const cf=.21, wd=sp===1?.6:.66
   // plinth
   if(sp===1)P('flute',cf,yt+.11,zc,.3,.22,.3,body)
   else if(sp===3)P('post',cf,yt+.11,zc,.32,.22,.32,body)
   else P('box',cf,yt+.11,zc,.42,.22,wd,body)
   P('box',.43,yt+.05,zc,.02,.04,.62,set[1],0,0,0,true)                 // lit trim at the foot
   // face: 1 to 3 eyes with dark pupils
   const eyes=[1,2,3,2,3,1][sp], sx=.14
   for(let e=0;e<eyes;e++){
     const z=zc+(e-(eyes-1)/2)*sx
     disc(.435,yt+.15,z,.04,.01,'#ffffff',true)
     disc(.44,yt+.15,z,.02,.01,INK)
   }
   // crank knob and chute
   disc(.44,yt+.075,zc+.2,.035,.012,GOLD,true)
   P('box',.43,yt+.06,zc-.12,.03,.08,.2,INK)
   // globe: a shell of lit capsule balls round a few inner ones, with a pale collar and a cap
   const gy=yt+.46, gx=cf
   P('post',gx,yt+.225,zc,.2,.02,.2,'#f3ecff',0,0,0,true)
   for(let k=0;k<14;k++){
     const ph=Math.acos(1-2*(k+.5)/14), th=k*2.4+n
     ball(gx-sin(ph)*cos(th)*.17,gy+cos(ph)*.17,zc+sin(ph)*sin(th)*.17,.085,set[(k+sp)%4])
   }
   for(let k=0;k<3;k++)ball(gx,gy-.05+k*.08,zc+(k-1)*.09,.075,set[(k+1)%4])
   // cap, one of six silhouettes
   const cy=yt+.715
   if(sp===0)P('post',gx,cy,zc,.15,.04,.15,set[1],0,0,0,true)
   else if(sp===1)P('spire',gx,cy+.015,zc,.15,.1,.15,set[0],0,0,0,true)
   else if(sp===2)for(const s of [-.1,0,.1])P('box',gx,cy+.01,zc+s,.07,.06+(s?0:.02),.06,set[2],0,0,0,true)
   else if(sp===3)P('dome',gx,cy-.025,zc,.17,.08,.17,set[3],0,0,0,true)
   else if(sp===4){P('seed',gx,cy+.01,zc,.07,.06,.07,'#ffffff',0,0,0,true);P('post',gx,cy-.02,zc,.14,.02,.14,set[0],0,0,0,true)}
   else for(const s of [-.1,.1]){P('spire',gx,cy+.015,zc+s,.05,.1,.05,set[2],0,0,.0,true)}
 }
 let n=0
 for(const block of [[1.92,0],[7.12,0]])for(let i=0;i<5;i++)for(let t=0;t<3;t++){
   machine(block[0]+.74*i,tiers[t],n++)
 }

 // ---------------- COMET: the 2.4 m crank machine on the wall centre ----------------
 const zc=6.0
 // halo behind it, lit, so it reads as one big warm shape from the far end of the lane row
 disc(.02,Y+1.7,zc,.98,.01,'#ffb040',true)
 disc(.03,Y+1.7,zc,.72,.01,'#2a1550',true)
 // cabinet: violet, 1.4 wide, 0.95 deep, 1.1 high
 P('box',.475,Y+.55,zc,.95,1.1,1.4,'#6a2fb0')
 P('box',.97,Y+.05,zc,.04,.1,1.44,GOLD,0,0,0,true)                      // lit foot strip
 P('box',.972,Y+.12,zc,.02,.04,1.36,'#2a0f4a')
 // plaque: COMET, dark with gold letters (same sign style as the lane numbers)
 sign('Comet',XB-.975,Y+.88,zc,1.2,.28,'#2a1550',W,'#fff0a6')
 // From the lane, read left to right: token, turn, catch. A token waits halfway in the slot.
 const mint='#38efd2', pink='#ff538d'
 P('box',.96,Y+.43,zc,.04,.56,1.33,INK)
 disc(1,Y+.46,zc+.45,.145,.05,GOLD,true)
 disc(1.03,Y+.46,zc+.45,.114,.025,PLUM)
 P('box',1.05,Y+.46,zc+.45,.02,.19,.055,INK,0,0,0,true)
 P('post',1.075,Y+.46,zc+.45,.08,.026,.08,GOLD,PI/2,0,0,true)
 // Clockwise sweep on the wheel. Keep the offset handle below the nameplate.
 disc(1,Y+.43,zc,.235,.05,GOLD,true)
 disc(1.03,Y+.43,zc,.19,.025,'#52268a')
 for(const a of [-1.35,-.95,-.55,-.15])
   disc(1.05,Y+.43+.15*cos(a),zc-.15*sin(a),.019,.02,CREAM,true)
 P('spire',1.06,Y+.565,zc-.058,.047,.085,.047,CREAM,1.18,0,0,true)
 disc(1.105,Y+.43,zc,.06,.13,CREAM,true)
 beam([XB-1.16,Y+.43,zc],[XB-1.16,Y+.33,zc+.135],.033,CREAM,true)
 ball(1.18,Y+.33,zc+.135,.074,pink)
 // Two stalk eyes follow the split-shell prize onto a projecting lower jaw.
 const mouth=zc-.45
 P('box',.995,Y+.415,mouth,.05,.29,.37,mint,0,0,0,true)
 P('box',1.025,Y+.405,mouth,.03,.225,.32,INK,0,0,0,true)
 for(const side of [-1,1]){
   const eye=mouth+side*.085
   disc(1.01,Y+.595,eye,.081,.065,mint,true)
   disc(1.05,Y+.595,eye,.058,.03,CREAM,true)
   disc(1.075,Y+.575,eye-side*.014,.033,.025,INK)
   P('box',1.11,Y+.32,mouth+side*.168,.2,.09,.034,mint)
 }
 P('box',1.1,Y+.27,mouth,.26,.045,.37,mint,0,0,0,true)
 P('dome',1.13,Y+.38,mouth,.089,.089,.089,pink,0,0,0,true)
 P('dome',1.13,Y+.38,mouth,.089,.089,.089,CREAM,PI,0,0,true)
 P('post',1.13,Y+.38,mouth,.092,.014,.092,INK)
 // collar, globe of capsules, lid and finial
 const gx=.5,gy=Y+1.7
 P('post',gx,Y+1.15,zc,.52,.1,.52,'#fff1c4',0,0,0,true)
 const hues=[...CAP[0],...CAP[1],...CAP[2],...CAP[3],...CAP[4],...CAP[5]]
 for(let k=0;k<38;k++){
   const ph=Math.acos(1-2*(k+.5)/38), th=k*2.4
   ball(gx-sin(ph)*cos(th)*.4,gy+cos(ph)*.4,zc+sin(ph)*sin(th)*.4,.105,hues[(k*7)%24])
 }
 for(let k=0;k<9;k++){
   const a=k*2.4
   ball(gx-cos(a)*.14,gy+(k-4)*.09,zc+sin(a)*.17,.09,hues[(k*5+3)%24])
 }
 P('post',gx,Y+2.24,zc,.34,.08,.34,'#6a2fb0')
 P('spire',gx,Y+2.34,zc,.1,.12,.1,GOLD,0,0,0,true)
 // orbit ring round the globe, tilted like a saturn ring, with two lit moons on it
 put('band',XB-gx,gy,zc,.62,.62,.62,GOLD,0,PI/2-.6,0,true)
 for(const a of [.9,4.1]){
   const al=PI/2-.6
   put('seed',XB-gx+.62*cos(a)*cos(al),gy+.62*sin(a),zc+.62*cos(a)*sin(al),.07,.07,.07,a<2?'#ff4f87':'#27d6c7',0,0,0,true)
 }
 // sign above the wall: two thin posts from the capping board to a dark header, lit gold lettering
 for(const z of [4.15,7.85])P('box',.3,(TOP+.06+3.38)/2,z,.05,3.38-TOP-.06,.05,PLUM)
 sign('Comet capsules',XB-.3,3.8,6,4.0,.875,'#2a1550',W,'#fff0a6')

 // ---------------- Queue entrance and service end of the ten lanes ----------------
 // Floor inlays and overhead tabs only: nothing stands in the lanes. The north end of each queue pad (z 10.8) takes gold
 // chevrons pointing south and a hanging JOIN tab; the south end below each till (z 3) takes a mint PAY bar with a token ring.
 const LX=[-35.2,-32.8,-30.4,-28.0,-25.6,-23.2,-20.8,-18.4,-16.0,-13.6]
 const PAD=Y+.035
 LX.forEach((x0,i)=>{
   const px=x0+1.475                                     // queue pad centre (pad x0+.8 .. x0+2.15)
   // entrance: ink plate with two chevrons whose points face the till
   box(px,PAD+.004,10.45,1.25,.008,.7,INK)
   for(const zz of [10.62,10.3])for(const s of [-1,1])
     box(px+s*.24,PAD+.012,zz+.09,.5,.008,.09,GOLD,0,s*.7,0,true)
   // overhead tab, hung on two fine wires from the ceiling
   const hx=px
   for(const s of [-1,1])beam([hx+s*.4,3.3,10.55],[hx+s*.4,4.5,10.55],.012,PLUM)
   sign('Join',hx,3.1,10.55,1.0,.34,INK,PI,GOLD)
   // service end: mint bar and token ring just past the till, facing the Pay exit
   const sx=x0+1.075
   box(sx,PAD+.004,2.35,1.7,.008,.62,INK)
   box(sx,PAD+.012,2.12,1.5,.008,.07,'#38efd2',0,0,0,true)
   box(sx,PAD+.012,2.58,1.5,.008,.07,'#38efd2',0,0,0,true)
   put('post',sx,PAD+.012,2.35,.17,.008,.17,GOLD,0,0,0,true)
   put('post',sx,PAD+.016,2.35,.09,.008,.09,INK)
 })

 // ---------------- Pay exit cue (x -20..-14, z 0..3) ----------------
 // Paid guests leave south through this bay. A lit blade sign hangs over the bay and reads from both sides of the pay strip, a header
 // reads from the tills, and three lit mint chevrons on the floor point at the door. All overhead (y >= 2.85) or inlaid flat: no barrier.
 const EXX=-17
 for(const s of [-1,1])beam([EXX+s*1.3,3.3,1.0],[EXX+s*1.3,3.95,1.0],.012,PLUM)
 put('box',EXX,3.05,1.0,.06,.52,2.6,PLUM)                                   // blade core between the two faces
 sign('Exit',EXX-.04,3.05,1.0,2.3,.44,'#12504c',W,'#c2f7bf')                 // seen from the west tills
 sign('Exit',EXX+.04,3.05,1.0,2.3,.44,'#12504c',PI/2,'#c2f7bf')              // seen from till 10 and the east end
 sign('Exit',EXX,2.9,2.7,2.6,.4,'#12504c',PI,'#c2f7bf')                      // header facing the tills
 for(const zz of [2.2,1.55,.9])for(const s of [-1,1])
   box(EXX+s*.26,Y+.012,zz+.09,.6,.008,.1,'#38efd2',0,s*.7,0,true)
 // Staged queue burst for review shots only (STARPOST_BURST=1 at build time): low-poly alien queue figures, never visible by default.
 if(typeof process!=='undefined'&&process.env&&process.env.STARPOST_BURST==='1'){
   LX.forEach((x0,i)=>{for(let k=0;k<4;k++){
     const fx=x0+1.475+(rnd(i*9+k)-.5)*.5, fz=6.6+k*1.05, c=['#ff9ec0','#8affc0','#8ad0ff','#ffc070','#c8a8ff'][(i+k)%5]
     put('box',fx,Y+.45,fz,.42,.9,.3,c);put('seed',fx,Y+1.08,fz,.2,.2,.2,c)
     for(const s of [-1,1])beam([fx+s*.08,Y+1.25,fz],[fx+s*.16,Y+1.55,fz],.015,c)}})
 }

 // ---------------- S1/I: maker pin and sticker rail ----------------
 const IX=-10.0

 for(const z of [9.04,10.96])put('box',IX,(.8+1.95)/2,z,.06,1.15,.06,PLUM)
 put('box',IX,1.76,10,.1,.05,2.0,PLUM)
 put('box',IX,1.8,10,.12,.015,2.0,GOLD,0,0,0,true)
 sign('Maker pins',IX-.07,1.98,10,1.5,.33,'#2a1550',W,'#fff0a6')
 sign('Stickers',IX+.07,1.98,10,1.5,.33,'#2a1550',PI/2,'#fff0a6')
 const CARD=['#f6ecff','#ffeadf','#e3fbf1','#fff7d0']
 let c=0
 for(const s of [-1,1])for(const [z0,z1] of [[9.08,9.74],[10.26,10.92]]){
   const xb=IX+s*.2
   put('box',xb,1.36,(z0+z1)/2,.03,.74,z1-z0,'#4a2c6a')                    // pegboard wing
   put('box',xb+s*.016,1.0,(z0+z1)/2,.04,.03,z1-z0+.04,GOLD,0,0,0,true)     // lit lower lip
   for(const [row,y] of [[0,1.58],[1,1.33]])for(let i=0;i<4;i++){
     const z=z0+.09+i*.16, k=c++
     put('box',xb+s*.02,y,z,.012,.21,.14,CARD[k%4])
     // enamel pins: eyeball, ringed planet, crescent, blob with two dots
     const px=xb+s*.03, m=k%4
     if(m===0){put('post',px,y+.02,z,.05,.01,.05,'#ffffff',0,0,PI/2,true);put('post',px+s*.006,y+.02,z,.022,.01,.022,INK,0,0,PI/2)}
     else if(m===1){put('post',px,y+.02,z,.04,.01,.04,'#ff7aa8',0,0,PI/2,true);put('band',px+s*.006,y+.02,z,.055,.055,.055,'#27d6c7',0,PI/2,0.4,true)}
     else if(m===2){put('post',px,y+.02,z,.05,.01,.05,'#ffd23a',0,0,PI/2,true);put('post',px+s*.006,y+.03,z+.02,.04,.01,.04,CARD[k%4],0,0,PI/2)}
     else {put('seed',px,y+.02,z,.012,.045,.05,'#7fe030',0,0,0,true);for(const e of [-.015,.015])put('post',px+s*.008,y+.04,z+e,.01,.01,.01,INK,0,0,PI/2)}
     put('post',px,y-.07,z,.014,.01,.014,GOLD,0,0,PI/2,true)                  // dangling sticker dot
   }
   // sticker sheets
   for(let i=0;i<2;i++){
     const z=z0+.17+i*.32
     put('box',xb+s*.02,1.1,z,.012,.15,.26,['#ffe6b0','#d6fbe6','#e8d8ff','#ffd9e6'][(c+i)%4],0,0,0,true)
     for(let j=0;j<6;j++)put('seed',xb+s*.03,1.1+(j%2?.04:-.04),z-.09+(j>>1)*.09,.01,.025,.025,CAP[(c+j)%6][j%4],0,0,0,true)
   }
 }

 // ---------------- Optional: a small SipZip water-bottle spot (reusable bottles, neither toy nor drink) ----------------
 // South side beside till 10's exit leg, west of the Site rock that pushes into the south-east corner (x -10.3..-7.1, z up to 2.07) and clear of the Pay exit (x -20..-14). Bottles in the six logo colours.
 const SX=-11.6, SZ=1.35
 put('post',SX,Y+.28,SZ,.42,.56,.42,'#2a0f4a')
 put('post',SX,Y+.575,SZ,.44,.03,.44,'#efe6ff')
 put('post',SX,Y+.04,SZ,.45,.02,.45,'#18c8e8',0,0,0,true)
 const SIP=['#18c8e8','#2a5cff','#ff3fa0','#ff8a1f','#7fe030','#8a4cf0']
 for(let k=0;k<6;k++){
   const a=k*TAU/6, x=SX+cos(a)*.26, z=SZ+sin(a)*.26, y=Y+.59, c=SIP[k]
   put('post',x,y+.13,z,.055,.26,.055,c,0,0,0,true)                      // glowing liquid and body
   put('post',x,y+.3,z,.05,.1,.05,'#d4f6e8')                              // pale shell above the waterline
   put('post',x,y+.37,z,.034,.04,.034,c)                                  // cap
   put('post',x,y+.18,z,.062,.025,.062,'#f3ecff',.35*(k%2?1:-1),0,.3)    // tape band
 }
 put('post',SX,Y+.59+.2,SZ,.075,.4,.075,SIP[3],0,0,0,true)                  // centre bottle
 put('post',SX,Y+.59+.43,SZ,.04,.05,.04,'#ffffff')
 put('post',SX+.42,Y+.95,SZ-.2,.025,1.9,.025,'#d9e4f2')                    // mast with the plate
 sign('SipZip',SX+.4,Y+1.7,SZ-.2,.9,.3,'#12061f',-3*PI/4,'#18c8e8')
 sign('Water bottles',SX+.4,Y+1.45,SZ-.2,.8,.14,'#ffffff',-3*PI/4,'#2a0f4a')

 // ---------------- Quick-grab tower (S1/E): west face dressed for the queue ----------------
 // fittings.mjs faces the tower's stock east, toward the capsule wall, so from the till lanes it read as a bare orange frame.
 // A plum back panel and three lit ledges on its west face carry abstract impulse packs, grouped one category per row
 // (sweets, mints, chews), with a header. Decor only: no stock, run size or footprint changes (tower x -10.3..-9.7, z 2.5..3.5).
 {
   const TX=-10.3, TZ=3.0
   put('box',TX-.02,Y+.95,TZ,.03,1.22,.9,'#3b2554')                            // back panel inside the frame posts
   put('box',TX-.03,Y+1.58,TZ,.012,.05,.9,GOLD,0,0,0,true)                      // lit top edge
   sign('Quick grabs',TX-.045,Y+1.74,TZ,.86,.2,'#2a1550',W,'#fff0a6')
   const ROWS=[['#ff7aa8','#ffe0ee'],['#2fe0c8','#d8fff6'],['#ffb03a','#fff0c8']]
   ROWS.forEach(([c1,c2],r)=>{
     const yl=Y+.52+r*.4
     put('box',TX-.12,yl,TZ,.2,.04,.86,'#241040')                               // ledge
     put('box',TX-.225,yl+.005,TZ,.016,.03,.86,GOLD,0,0,0,true)                  // lit front lip
     for(let i=0;i<4;i++){
       const z=TZ+(i-1.5)*.2
       put('box',TX-.11,yl+.14,z,.07,.24,.17,i%2?c2:c1,0,0,.06)                // pack leaning on the panel
       put('box',TX-.148,yl+.17,z,.012,.06,.14,INK)                            // label window
       put('box',TX-.15,yl+.09,z,.012,.03,.12,i%2?c1:c2,0,0,0,true)             // category stripe
     }
   })
 }

 // ---------------- Night: warm pools on the floor in front of the wall, the island and the bottle spot ----------------
 group('night0')
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'rgba(255,200,120,0.8)');g.addColorStop(.45,'rgba(255,170,90,0.34)');g.addColorStop(1,'rgba(255,150,70,0)')
 a.fillStyle=g;a.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
 const geo=new T.CircleGeometry(1,24)
 const og=ctx.groups.night0
 for(const [x,z,rx,rz] of [[-9.2,6,2.4,5.2],[-10,10,1.5,1.6],[-11.6,1.35,.9,.9]]){
   const m=new T.Mesh(geo,mat);m.rotation.x=-PI/2;m.position.copy(V(x,Y+.05,z));m.scale.set(rx,rz,1);m.name='pool';og.add(m)
 }
}
