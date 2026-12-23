// The line of work stations along the receiving bay: header lightboxes, pegboards and benchtops.
import {addScaled} from '../../core/points.mjs'

export function buildReceivingStations({block,ink,navy,orange,gold,cream,both,bar,rose,glowDisc,sky,steel,drum,cobalt,paper,sun,ocean,aqua,mint,orb,plum,shade,ticket,pipe,ring,overlay,lime,quad,tone,tri,sign}){
 // ======================================================================================================
 // 4. LEFT WORK-STATION LINE: GLOWING HEADER LIGHTBOXES, ORGANIZED PEGBOARDS & BENCHTOP STORIES
 // ======================================================================================================
 const stations=[
   [-48.5,'#355ad6','#6fd6ff','#ffe08a','inspect'],
   [-55.1,'#147a87','#5affdc','#ffd980','unpack'],
   [-61.7,'#b51458','#ff5aa8','#ff5ca8','reject']
 ]
 for(const [x,hue,glow,lamp,role] of stations){
   // Recessed drawer bays with chunky amber handles & dark toe-kick plinth.
   block(x,.13,64.12,4.34,.08,.12,ink,navy)
   for(let i=-2;i<=2;i++)for(const y of [.362,.726]){
     block(x+i*.837,y,64.181,.796,.324,.078,navy,hue,.028)
     block(x+i*.837,y+.068,64.25,.35,.07,.07,orange,gold,.014)
   }
   // Glowing beveled header lightbox frame, LED edge bars & angled hazard end-tab on far/right end (x-2.18).
   block(x,3.68,64.08,4.52,.72,.14,ink,navy,.03)
   block(x,4.03,64.15,4.48,.055,.16,glow,cream)
   block(x,3.33,64.15,4.48,.055,.16,glow,cream)
   for(const s of both)block(x+2.21*s,3.68,64.15,.08,.68,.16,orange,gold)
   if(role!=='reject'){
     const hx=x-2.18
     block(hx,3.68,64.185,.34,.64,.05,ink,navy)
     for(let k=-2;k<=2;k++)bar([hx-.11,3.46+k*.11,64.215],[hx+.11,3.62+k*.11,64.215],.034,role==='inspect'?gold:rose,.016)
   }
   // Sculpted hooded under-header warm task-light canopy & soft warm light pool on the bench.
   block(x,3.16,63.84,4.46,.16,.58,ink,hue,.04)
   block(x,3.05,63.86,4.12,.06,.42,lamp,cream)
   glowDisc(x,3.0,63.88,1.9,.55,1,lamp,.26)
   // Organized perforated pegboard with station-specific faceted tools, clipboards, tape rolls & shelves.
   block(x,1.982,62.65,4.34,1.87,.105,navy,'#5f5288',.02)
   for(const py of [1.48,1.96,2.44])block(x,py,62.71,4.1,.025,.02,ink) // pegboard rail tracks
   block(x,2.962,62.679,4.48,.145,.351,ink,hue)
   block(x,2.88,62.724,4.06,.052,.277,lamp,cream)
   if(role==='inspect'){
     // Assorted wrenches & calipers (left half), yellow tape roll, hanging manifest clipboard & spare scanner holster.
     for(let j=0;j<4;j++){
       const u=x-1.65+j*.46,k=[sky,gold,rose,steel][j],len=.42+(j%2)*.14
       block(u,2.18,62.75,.075,len,.065,ink,k)
       for(const s of both)bar([u,2.18+len*.46,62.76],[u+s*.088,2.18+len*.68,62.76],.03,k)
       drum(u,2.18-len*.52,62.76,.075,.055,k,2,6)
     }
     drum(x+.25,2.24,62.77,.17,.08,gold,2,10);drum(x+.25,2.24,62.82,.085,.04,ink,2,8) // inspection tape roll
     block(x+.88,2.15,62.75,.38,.52,.04,cobalt,sky,.02) // hanging manifest clipboard
     block(x+.88,2.13,62.78,.31,.42,.02,paper,cream)
     block(x+.88,2.39,62.79,.16,.065,.04,gold,sun)
     for(let l=0;l<4;l++)block(x+.88,2.26-l*.07,62.8,.22,.018,.012,navy)
     block(x+1.52,2.16,62.76,.22,.34,.14,ocean,aqua,.03) // spare scanner holster
     block(x+1.52,2.32,62.78,.14,.12,.16,navy,sky)
     block(x+1.15,1.52,62.82,1.15,.055,.22,navy,steel) // wall parts tray
     for(let p=0;p<3;p++)drum(x+.82+p*.32,1.62,62.82,.085,.14,[gold,rose,aqua][p],1,6)
   }else if(role==='unpack'){
     for(let j=0;j<4;j++){
       const u=x-1.6+j*.45,k=[aqua,gold,orange,steel][j],len=.38+((j+1)%2)*.14
       block(u,2.2,62.75,.072,len,.062,ink,k)
       for(const s of both)bar([u,2.2+len*.44,62.76],[u+s*.08,2.2+len*.64,62.76],.028,k)
     }
     for(const [dx,c] of [[.26,gold],[.66,'#9e42e8']]){
       drum(x+dx,2.24,62.77,.15,.075,c,2,10);drum(x+dx,2.24,62.815,.075,.04,ink,2,8)
     }
     block(x+1.22,2.16,62.75,.36,.48,.04,ocean,mint,.02) // unpacking checklist clipboard
     block(x+1.22,2.14,62.78,.28,.38,.02,paper,cream)
     block(x+1.22,2.37,62.79,.14,.06,.04,gold,sun)
     block(x+.7,1.52,62.82,1.3,.055,.24,navy,aqua) // small wall shelf with spare toy parts
     orb(x+.36,1.65,62.82,.09,.09,.09,rose,cream,6)
     block(x+.74,1.64,62.82,.22,.16,.14,gold,sun,.02)
     drum(x+1.12,1.64,62.82,.095,.07,cobalt,2,8)
   }else{
     for(let j=-2;j<=2;j++){
       const u=x+j*.62,k=j%2?rose:gold
       block(u,2.18,62.75,.12,.38,.05,ink,k,.015)
       drum(u,2.42,62.76,.05,.04,steel,2,6)
     }
     block(x+1.2,1.8,62.76,.36,.46,.04,plum,rose,.02)
     block(x+1.2,1.78,62.79,.28,.36,.02,paper)
   }
   for(const s of both){
     bar([x+s*2.063,2.82,62.66],[x+s*2.063,3.236,64.05],.044,gold)
   }
   shade(x,63.65,2.36,1.25,1.063,lamp,.48)
 }
 // 4 • INSPECT benchtop: taped parcel, twin-strut brass pantograph magnifier with warm ring-light,
 // cyan barcode fan, battered thermos with crane sticker, digital scale & mini toy starfighter tray.
 const parcel=-49.774
 block(parcel,1.278,64.007,.7,.45,.53,'#c97444','#ffc974',.036)
 block(parcel,1.506,64.007,.71,.014,.095,'#8744d6','#b97aff') // purple seam tape across carton top
 ticket(parcel+.356,1.298,64.08,.28,.198)
 for(const dz of [-.045,.045]){
   pipe([[-50.446,1.05,63.878+dz],[-50.446,2.12,63.878+dz],[-50.12,2.42,63.91+dz],[-49.82,2.02,63.97+dz]],.026,gold)
 }
 drum(-50.446,1.09,63.878,.15,.08,navy,1,8)
 for(const [x,y] of [[-50.446,2.12],[-50.12,2.42]])drum(x,y,63.92,.1,.2,navy,2,8),drum(x,y,64.03,.055,.04,gold,2,6)
 const lens=ring(-49.775,1.946,64.005,.365,.29,1,14).map(([x,y,z])=>[x,y+.53*(x+49.775),z])
 pipe([...lens,lens[0]],.045,steel)
 pipe([...lens.map(p=>addScaled(p,[0,-.038,0])),addScaled(lens[0],[0,-.038,0])],.022,sun) // glowing ring-light underside
 overlay(lens,'#40f2ff',.3)
 // Chunky teal-and-navy barcode pistol scanner + layered cyan laser scan fan hitting the barcode!
 bar([-49.308,1.325,64.943],[-49.308,1.438,64.848],.046,ink)
 bar([-49.308,1.438,64.956],[-49.332,1.404,64.685],.065,ocean)
 block(-49.334,1.401,64.676,.098,.05,.03,mint)
 glowDisc(-49.334,1.401,64.655,.09,.07,2,'#66ffff',.65)
 overlay([[-49.33,1.407,64.67],[parcel+.364,1.21,64.02],[parcel+.364,1.385,64.17]],'#4cffff',[.88,.22,.46])
 overlay([[-49.33,1.407,64.67],[parcel+.366,1.28,64.04],[parcel+.366,1.32,64.15]],'#c8ffff',[.92,.55,.65])
 // Battered teal flask with tiny smiling crane emblem sticker.
 drum(-50.151,1.298,64.222,.098,.5,ocean)
 drum(-50.151,1.568,64.222,.075,.076,ink)
 drum(-50.151,1.34,64.315,.055,.018,gold,2,8);drum(-50.151,1.34,64.326,.04,.012,navy,2,8)
 // Compact digital bench scale & tiny faceted teal/gold toy starfighter being inspected on the right side of the bench.
 block(-47.55,1.11,63.76,.56,.11,.48,navy,steel,.03)
 block(-47.55,1.175,63.76,.46,.024,.38,steel,paper)
 block(-47.55,1.12,64.01,.28,.065,.025,ink);block(-47.55,1.12,64.026,.22,.04,.012,mint)
 block(-48.5,1.50,63.4,.36,.12,.22,ocean,aqua,.03)
 for(const s of both)bar([-48.5,1.51,63.4+s*.1],[-48.62,1.48,63.4+s*.28],.032,gold)
 orb(-48.36,1.56,63.4,.08,.065,.07,sun,cream,6)

 // 3 • UNPACK benchtop: label printer on steel pedestal with cyan LCD & cascading barcode ticket roll,
 // open carton filler, and jewel-colored toy locomotive with cowcatcher, headlamp & brass bands!
 block(-55.66,.58,64.22,.56,.94,.48,navy,'#4b4e84',.03) // steel pedestal stand beside bench drawers
 block(-55.66,1.28,63.974,.64,.455,.62,navy,steel,.072)
 block(-55.66,1.41,64.292,.28,.12,.03,ink);block(-55.66,1.41,64.31,.23,.085,.014,sky)
 orb(-55.44,1.41,64.305,.026,.026,.02,lime,cream,5)
 block(-55.66,1.325,64.29,.465,.055,.04,ink)
 const roll=[[-55.66,1.34,64.298],[-55.66,1.31,64.51],[-55.66,1.12,64.535],[-55.66,.96,64.47]]
 for(let i=1;i<roll.length;i++){
   const a=roll[i-1],b=roll[i]
   quad(addScaled(a,[.13,0,0]),addScaled(a,[-.13,0,0]),addScaled(b,[-.13,0,0]),addScaled(b,[.13,0,0]),paper,tone(paper,.86),paper,paper)
 }
 for(const y of [1.26,1.21,1.16,1.08])block(-55.66,y,64.544,.2,.015,.015,ink)
 // Jewel-colored toy train engine lifted clear of the open carton.
 block(-53.751,1.706,64.351,.77,.128,.296,plum,rose,.02)
 drum(-53.845,1.86,64.353,.154,.505,aqua,0)
 for(const bx of [-53.98,-53.72])drum(bx,1.86,64.353,.162,.042,gold,0,10) // brass boiler bands
 drum(-53.78,2.04,64.353,.072,.09,gold,1,8) // brass steam dome
 drum(-54.105,1.87,64.353,.088,.045,gold,0,8);orb(-54.135,1.87,64.353,.022,.06,.06,cream,'#ffffff',6) // headlamp
 // Faceted golden cowcatcher at the locomotive nose.
 tri([-54.24,1.64,64.353],[-54.12,1.64,64.21],[-54.12,1.77,64.353],orange,gold,sun)
 tri([-54.24,1.64,64.353],[-54.12,1.77,64.353],[-54.12,1.64,64.495],orange,sun,gold)
 block(-53.52,1.926,64.352,.242,.4,.332,plum,rose,.034)
 block(-53.52,2.148,64.352,.286,.06,.386,gold,sun,.02)
 block(-53.53,1.995,64.528,.145,.13,.022,navy);block(-53.53,1.995,64.542,.11,.095,.012,mint)
 drum(-53.955,2.065,64.35,.058,.185,navy);drum(-53.955,2.145,64.35,.104,.065,gold)
 for(const s of both){
   for(const u of [-.25,0,.25]){
     drum(-53.751+u,1.633,64.351+s*.169,.096,.07,navy,2,8)
     drum(-53.751+u,1.633,64.351+s*.21,.054,.024,sun,2,8)
   }
   bar([-54.0,1.633,64.351+s*.22],[-53.5,1.633,64.351+s*.22],.016,gold) // wheel connecting rod
 }

 // Quarantine cage: east-facing sign, glowing rooftop warning beacon, cracked leaking crate & alien ooze glow.
 block(-59.62,2.929,67.51,.102,.637,3.61,plum,rose)
 sign('Quarantine',-59.559,2.94,67.51,3.48,.578,'#b71057',Math.PI/2,cream)
 for(const z of [66.05,68.99])drum(-59.6,3.309,z,.132,.2,rose),glowDisc(-59.55,3.35,z,.24,.24,0,rose,.45)
 glowDisc(-62.0,3.22,67.5,.88,.88,0,'#ff4a7e',.42)
 for(let i=0;i<4;i++)orb(-60.212,.288+i*.249,67.968,.098,.215,.115,'#a6eb28',sun)
 block(-60.27,1.272,67.951,.768,.485,.868,'#c16032',gold,.062)
 bar([-60.62,1.53,67.95],[-59.9,1.64,67.95],.038,'#d68348',.42) // cracked ajar crate lid
 for(const z of [67.633,68.257])block(-60.27,1.274,z,.785,.515,.078,plum,rose)
 tri([-59.87,1.39,67.95],[-59.87,1.18,67.82],[-59.87,1.18,68.08],gold,orange,orange) // hazard warning triangle
 drum(-60.26,.147,67.88,.58,.035,'#a8e743',1,9,.74)
 shade(-60.26,67.88,.85,.95,.152,'#a8f542',.38)
 shade(-60.03,66.3,2.52,3.21,.159,rose,.35)
}
