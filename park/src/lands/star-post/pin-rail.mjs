// Star Post south end: maker pin and sticker rail, the water-bottle spot and the card tower by the queue.
import {turn,shadow,deep,amber,shine,GOLD,W,PI,INK,compass,face,PLUM,CREAM,CAP,Y,candyJar} from './star-post-shapes.mjs'
import {sundry} from './dispatch-clerk.mjs'

export function buildPinRail({metal,put,sign,glass}){

 // The little enamel pins use the same silhouettes at their original
 // dimensions. Fourteen facets per boss and forty quads per cut brass jump ring.
 function stud(x,y,z,d,r,h,c){
   turn(metal,(t,u,v)=>[x+d*t,y+u*r,z+v*h],[[-1,0],[0,1,c],[1,0,c]],7)
 }
 function loop(x,y,z,r,c,tilt=0){
   turn(metal,(t,u,v)=>[x+t,y+u+v*tilt,z+v],[[0,r*.88],[r*.052,r,c],[0,r*1.1,c],[-r*.052,r,c],[0,r*.88,c]],10)
 }
 // ---------------- S1/I: maker pin, keychain, blind-box and sticker rail ----------------
 const IX=-10.0
 shadow(metal,IX,10,.92,2.04,.09)
 for(const z of [9.04,10.96]){
   put('box',IX,(.8+1.95)/2,z,.08,1.15,.08,deep)
   put('box',IX,(.8+1.95)/2,z,.095,1.15,.03,amber)
   put('stone',IX,2.16,z,.042,.042,.042,shine,0,0,0,true)
 }
 put('box',IX,1.76,10,.12,.055,2.02,deep)
 put('box',IX,1.8,10,.135,.018,2.04,GOLD,0,0,0,true)
 // Brass-and-navy cornice capping the Maker pins / Stickers header.
 put('box',IX,2.16,10,.16,.042,1.62,amber)
 put('box',IX,2.185,10,.14,.016,1.64,shine,0,0,0,true)
 sign('Maker pins',IX-.07,1.98,10,1.5,.33,'#2a1550',W,'#fff0a6')
 sign('Stickers',IX+.07,1.98,10,1.5,.33,'#2a1550',PI/2,'#fff0a6')
 // Central framed brass 4-point star medallion on both faces (matches MAKER PINS centrepiece in 07.png).
 for(const s of [-1,1]){
   put('box',IX+s*.2,1.36,10,.035,.68,.46,deep)
   put('box',IX+s*.215,1.36,10,.018,.72,.5,amber)
   put('box',IX+s*.222,1.36,10,.012,.62,.4,INK)
   compass(metal,face(IX+s*.232,1.36,10,s<0?W:PI/2),.19,.24,.025)
 }
 // Color-coded collector blind-box cubbies underneath (strictly inside S1/I footprint x -10.45..-9.55, z 9..11).
 put('box',IX,.49,10,.44,.82,1.94,deep)
 put('box',IX,.115,10,.46,.07,1.98,PLUM)
 put('box',IX,.15,10,.475,.02,2.0,GOLD,0,0,0,true)
 put('box',IX,.91,10,.48,.045,2.0,amber)
 const BINS=['#18b5a8','#ff5c8a','#8a4cf0','#ffb436']
 for(const s of [-1,1])for(let bIdx=0;bIdx<4;bIdx++){
   const bz=9.28+bIdx*.48, col=BINS[(bIdx+(s>0?2:0))%4]
   put('box',IX+s*.225,.42,bz,.06,.34,.38,col)
   put('box',IX+s*.255,.51,bz,.014,.07,.2,CREAM,0,0,0,true)
   put('box',IX+s*.26,.41,bz,.014,.02,.12,GOLD)
   // Upper cubby row of tiny packed collectible blind-box cubes.
   for(let q=0;q<2;q++){
     const qz=bz+(q-.5)*.18
     put('box',IX+s*.22,.73,qz,.11,.16,.15,CAP[(bIdx+q)%6][q*2])
     put('box',IX+s*.278,.73,qz,.01,.05,.09,GOLD,0,0,0,true)
   }
 }
 const CARD=['#f6ecff','#ffeadf','#e3fbf1','#fff7d0']
 let c=0
 for(const s of [-1,1])for(const [z0,z1] of [[9.08,9.74],[10.26,10.92]]){
   const xb=IX+s*.2
   put('box',xb,1.36,(z0+z1)/2,.03,.74,z1-z0,'#4a2c6a')                    // pegboard wing
   put('box',xb+s*.016,1.0,(z0+z1)/2,.045,.032,z1-z0+.04,GOLD,0,0,0,true)   // lit lower lip
   for(const [row,y] of [[0,1.58],[1,1.33]])for(let i=0;i<4;i++){
     const z=z0+.09+i*.16, k=c++
     put('box',xb+s*.02,y,z,.012,.21,.14,CARD[k%4])
     // Six distinct collectible enamel pins & keychains: eyeball, ringed planet, crescent, alien blob, mini rocket, golden star.
     const px=xb+s*.03, m=k%6
     if(m===0){put('post',px,y+.02,z,.05,.01,.05,'#ffffff',0,0,PI/2,true);put('post',px+s*.006,y+.02,z,.022,.01,.022,INK,0,0,PI/2)}
     else if(m===1){put('post',px,y+.02,z,.04,.01,.04,'#ff7aa8',0,0,PI/2,true);loop(px+s*.006,y+.02,z,.055,'#27d6c7',.4)}
     else if(m===2){put('post',px,y+.02,z,.05,.01,.05,'#ffd23a',0,0,PI/2,true);put('post',px+s*.006,y+.03,z+.02,.04,.01,.04,CARD[k%4],0,0,PI/2)}
     else if(m===3){stud(px,y+.02,z,.012,.045,.05,'#7fe030');for(const e of [-.015,.015])put('post',px+s*.008,y+.04,z+e,.01,.01,.01,INK,0,0,PI/2)}
     else if(m===4){put('spire',px,y+.035,z,.026,.065,.026,'#ff5478',0,0,0,true);put('box',px,y-.015,z,.014,.03,.042,'#44d8f2',0,0,0,true)}
     else {compass(metal,face(px+s*.004,y+.02,z,s<0?W:PI/2),.052,.052,.01)}
     // Tiny brass keychain ring & colorful dangling charm dot.
     loop(px,y-.055,z,.016,GOLD)
     put('post',px,y-.078,z,.015,.01,.015,CAP[k%6][k%4],0,0,PI/2,true)
   }
   // Sticker sheets + tiny blind-box cubes perched along the brass rail.
   for(let i=0;i<2;i++){
     const z=z0+.17+i*.32
     put('box',xb+s*.02,1.1,z,.012,.15,.26,['#ffe6b0','#d6fbe6','#e8d8ff','#ffd9e6'][(c+i)%4],0,0,0,true)
     for(let j=0;j<6;j++)stud(xb+s*.03,1.1+(j%2?.04:-.04),z-.09+(j>>1)*.09,.01,.025,.025,CAP[(c+j)%6][j%4])
   }
 }

 // ---------------- Separate SipZip water-bottle spot (reusable bottles, preserving C09 cold-storage separation) ----------------
 // South side beside till 10's exit leg, west of the Site rock (x -10.3..-7.1, z up to 2.07) and clear of the Pay exit (x -20..-14).
 const SX=-11.6, SZ=1.35

 // ---------------- Quick-grab tower (S1/E, C09 preserved): west face dressed for the queue ----------------
 // fittings.mjs faces the tower's stock east, toward the capsule wall, so from the till lanes it read as a bare orange frame.
 // A plum back panel and three lit ledges on its west face carry impulse stories grouped strictly one category per row
 // (row 0 pink sweets, row 1 teal mints, row 2 gold chews/blind-boxes). Decor only: zero stock, run size or footprint changes (x -10.3..-9.7, z 2.5..3.5).
 {
   const TX=-10.3, TZ=3.0
   shadow(metal,TX+.3,TZ,.66,1.06,.08)
   put('box',TX-.02,Y+.95,TZ,.03,1.22,.9,'#3b2554')                            // back panel inside the frame posts
   for(const s of [-1,1])put('box',TX-.032,Y+.95,TZ+s*.45,.022,1.26,.028,amber) // crisp brass side trim
   put('box',TX-.03,Y+1.58,TZ,.016,.05,.92,GOLD,0,0,0,true)                     // lit top edge
   sign('Stamps and cards',TX-.045,Y+1.74,TZ,.86,.2,'#2a1550',W,'#fff0a6')
   compass(metal,face(TX-.05,Y+1.9,TZ,W),.085,.085,.016)
   const ROWS=[['#ff7aa8','#ffe0ee'],['#2fe0c8','#d8fff6'],['#ffb03a','#fff0c8']]
   ROWS.forEach(([c1,c2],r)=>{
     const yl=Y+.52+r*.4
     put('box',TX-.12,yl,TZ,.2,.04,.86,'#241040')                               // ledge
     put('box',TX-.225,yl+.005,TZ,.016,.03,.86,GOLD,0,0,0,true)                 // lit front lip
     {for(const s of [-1,1])sundry(metal,face(TX-.12,yl+.02,TZ+s*.2,W),[1,2,4][r],r*3+s);return}
     for(let i=0;i<4;i++){
       const z=TZ+(i-1.5)*.2
       if(r===0&&i%2===1){
         // Sweets row: miniature translucent pink candy jar paired with sweet packs.
         candyJar(metal,glass,TX-.12,yl+.02,z,.068,.24,['#ff6fa3','#ffd4e6','#ff9ec0','#ffffff'],i+r)
       }else if(r===1&&i%2===0){
         // Mints row: sleek stacked teal mint tins & glowing mint-drop cylinder.
         put('box',TX-.12,yl+.075,z,.11,.11,.15,c1)
         put('box',TX-.12,yl+.135,z,.115,.018,.155,shine,0,0,0,true)
         put('post',TX-.12,yl+.21,z,.052,.13,.052,c2,0,0,0,true)
         put('post',TX-.12,yl+.28,z,.056,.018,.056,GOLD)
       }else if(r===2&&i%2===1){
         // Chews & trinkets row: collectible golden blind-box cube with raised star emblem.
         put('box',TX-.12,yl+.12,z,.14,.18,.16,c1)
         put('box',TX-.195,yl+.12,z,.012,.14,.12,INK)
         compass(metal,face(TX-.205,yl+.12,z,W),.045,.045,.01)
         put('box',TX-.12,yl+.215,z,.148,.02,.168,c2,0,0,0,true)
       }else{
         put('box',TX-.11,yl+.14,z,.07,.24,.17,i%2?c2:c1,0,0,.06)               // pack leaning on the panel
         put('box',TX-.148,yl+.17,z,.012,.06,.14,INK)                           // label window
         put('box',TX-.15,yl+.09,z,.012,.03,.12,i%2?c1:c2,0,0,0,true)           // category stripe
       }
     }
   })
 }
}
