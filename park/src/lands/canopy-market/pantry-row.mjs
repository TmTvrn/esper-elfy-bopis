// Pantry Row, the food court on level 1 against the north wall of the Sky Canteen (x -26.2..-17.7, z 12.4..16.0).
// A back row of coolers faces north and a front row of branded counters faces south, with a shared header rail and one
// mast, and a grow-tower wall at the west end of the aisle. Presentation only: no stock row or schedule row is touched.
import * as T from 'three'
import {V,ctx,sin} from '../../core/scene-context.mjs'

import {PI,INK,IVORY,TEAL,ORANGE,Y1,frame,canvasMat,enamelShop,BRASS,COPPER} from '../../merchandise/pack-printing.mjs'
import {drinks} from './pantry-drinks-bay.mjs'
import {bay2} from './pantry-sweets.mjs'
import {coldCase,cooler,prismmilk} from './pantry-coolers.mjs'
import {chromabyte,gondola} from './pantry-preserves.mjs'
import {sipzip,sipzipKiosk} from '../../merchandise/sipzip.mjs'
import {ghost,icespore,dailyPour} from './pantry-frozen.mjs'


   // sign angle that faces the authored front (west)


// Pantry Row banner: plum plate, ivory name, a teal strip and three tiny pack silhouettes (jar, bottle, pouch) in the court's colours.
function prBanner(a,w,h){
 a.fillStyle='#7a3a6a';a.fillRect(0,0,w,h)
 a.fillStyle='#36ae97';a.fillRect(0,h*.78,w,h*.22)
 a.fillStyle='#ffe7b0';a.font='900 104px "Arial Black","Trebuchet MS",Verdana,sans-serif';a.textAlign='center';a.textBaseline='middle'
 a.fillText('PANTRY ROW',w*.5,h*.4,w*.86)
 a.fillStyle='#fff1c4';a.font='700 28px "Trebuchet MS",Verdana,sans-serif'
 if(a.letterSpacing!==undefined)a.letterSpacing='6px'
 a.fillText('PACKAGED FOOD AND DRINK',w*.5,h*.89,w*.8)
 a.fillStyle='#ff964d';a.fillRect(w*.04,h*.12,w*.05,h*.5);a.fillRect(w*.91,h*.12,w*.05,h*.5)
}






























// ---------------------------------------------------------------------------------------------------------------
export default function buildPantryRow(){
 const {group,box,put,beam,sign}=ctx, col=frame(0,0,0).col
 group('details1')
 const A=frame(0,0,0)
 const SOUTH=PI/2, NORTH=-PI/2, EAST=PI

 // ---- Pantry Row: back row of coolers against the Sky Canteen's north wall, facing north ------------------------
 const zc=12.8
 cooler(frame(-24.6,zc,NORTH),Y1,3.2,'tonic')
 cooler(frame(-21.75,zc,NORTH),Y1,2.3,'moon')
 prismmilk(frame(-19.9,12.75,NORTH),Y1)
 // ---- front row, facing south -------------------------------------------------------------------------------
 const zf=15.25
 chromabyte(frame(-25.3,zf,SOUTH),Y1)
 gondola(frame(-23.4,zf,SOUTH),Y1)
 ghost(frame(-21.2,zf,SOUTH),Y1)
 icespore(frame(-19.35,zf,SOUTH),Y1)
 dailyPour(frame(-18.1,zf,SOUTH),Y1)
 // SipZip water bottles: east end of Pantry Row, north of the Spindle screen. The header's authored front is local -x, so SOUTH used to
 // aim it into the Spindle core wall; -PI/4 turns it north-west, toward the shopping aisle, Pantry Row's coolers and the lane.
 // Nudged 0.1 m east and 0.2 m north so the header's south-west tip clears the Pantry Row mast (-17.62, 15.25).
 sipzipKiosk(frame(-16.95,15.55,-PI/4),Y1)
 sipzip(frame(34.8,35.85,-PI/4),ctx.D.levels['2']+.08)      // SipZip beside the Canyon Daypack, Adventure Club trail wall (A4)

 bay2(frame(-23.6,16.25,NORTH),Y1)
 drinks(frame(-19.8,16.25,NORTH),Y1)                          // Sunpogo cans and Sporesip vials, east of the cookie bay

 // ---- shared identity: header rail, pennants, signs and one mast ------------------------------------------------
 // From the Loop east and from Canopy dining the mast reads "PANTRY ROW" over the Spindle screen; from the Loop north and
 // the lane a lower tier reads the same name; the rail sign faces the shopping aisle and a long plate sits on the back row.
 {
  const x0=-26.0, x1=-17.7, zr=15.85, y=Y1+3.0
  beam([x0,y,zr],[x1,y,zr],.035,INK)
  // Stepped brass & copper floor plinth shoes and painted contact shadows under every Pantry Row header post
  for(const x of [x0,-22.3,x1]){
   beam([x,Y1,zr],[x,y,zr],.03,INK)
   box(x,Y1+.003,zr,.24,.006,.24,'#241638')
   box(x,Y1+.038,zr,.14,.075,.14,BRASS)
   box(x,Y1+.09,zr,.105,.03,.105,COPPER)
   box(x,y,zr,.095,.095,.095,BRASS)
  }
  for(let i=0;i<17;i++){
   const x=x0+.25+i*.48
   put('tri',x,y-.3,zr-.02,.3,.3,.02,[TEAL,'#ff4fa8',IVORY,ORANGE,'#8a4cf0','#ffd23f'][i%6],PI,0,0)
   for(const s of [-1,1])put('stone',x+s*.11,y-.01,zr-.015,.014,.018,.014,BRASS)
  }
  sign('Pantry Row',-22.1,y+.32,zr-.03,2.8,.5,'#7a3a6a',0,'#ffe7b0')
  box(-22.1,y+.58,zr-.03,2.9,.03,.04,TEAL,0,0,0,true)                                        // lit underline for night
  // mast at the east end: two tiers, east/west on top, north/south below, a lit finial
  // The mast stands just east of the drinks bay, set round to the side of the Dripburger counter as seen from the dining edge.
  const mx=-17.8, mz=16.3
  beam([mx,Y1,mz],[mx,Y1+5.3,mz],.035,INK)
  box(mx,Y1+.003,mz,.26,.006,.26,'#241638')
  box(mx,Y1+.042,mz,.16,.084,.16,BRASS)
  box(mx,Y1+.1,mz,.118,.034,.118,COPPER)
  const bn=(ang,x,yy,z,w,h)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),canvasMat('pr-banner',512,176,prBanner));o.position.copy(V(x,yy,z));o.rotation.y=ang;ctx.groups.details1.add(o)}
  bn(PI/2,mx+.04,Y1+4.5,mz,2.2,.76);bn(-PI/2,mx-.04,Y1+4.5,mz,2.2,.76)
  box(mx,Y1+4.5,mz,.05,.76,2.2,'#3a2230')
  box(mx,Y1+4.9,mz,.07,.04,2.2,TEAL,0,0,0,true)                                             // lit top edge
  sign('Pantry Row',mx,Y1+3.5,mz+.04,2.0,.4,'#7a3a6a',PI,'#ffe7b0')   // north face
  sign('Pantry Row',mx,Y1+3.5,mz-.04,2.0,.4,'#7a3a6a',0,'#ffe7b0')    // south face
  box(mx,Y1+3.5,mz,2.0,.4,.06,'#3a2230')
  put('seed',mx,Y1+5.38,mz,.1,.1,.1,ORANGE,0,0,0,true)
 }

 // ---- "Grown right here": a small grow-tower wall at the west end of the shopping aisle ----------------------
 // The aisle dead-ends at the east face of the MEP0 riser (x -26.6, z 13..16), which was a bare navy wall. A shallow wall of three grow
 // towers (x -26.6..-26.1) answers "where do meals come from?", echoing the burger place's Source Garden on
 // the kitchen roof. It keeps Pantry Row's plum, teal and ivory, with natural leaf greens and orange bulbs: no lime or hot pink.
 // The aisle stays 1.6 m wide (z 13.2..14.8); it is only 0.5 m shorter at the west end.
 {
  const X=-26.6, z0=13.3, z1=14.7, zc=14.0
  box(X+.02,Y1+1.9,zc,.04,3.5,1.58,'#24132c')                                           // dark frame against the riser
  box(X+.045,Y1+1.75,zc,.012,2.54,1.42,'#269974',0,0,0,true)                            // lit leaf-green back panel
  box(X+.05,Y1+2.9,zc,.012,.34,1.42,'#82e8a8',0,0,0,true)                               // lighter band at the top so it glows upward
  box(X+.27,Y1+.28,zc,.5,.56,z1-z0+.1,'#4c203e')                                        // deep plum planter trough
  box(X+.27,Y1+.58,zc,.56,.05,z1-z0+.16,TEAL)                                           // teal rim
  box(X+.27,Y1+.6,zc,.46,.03,z1-z0,'#4a3326')                                           // soil
  const G=coldCase(frame(X,zc,PI),Y1), S=enamelShop(X,Y1,zc,-PI/2)
  G.panel(0,1.96,.055,1.41,2.8,'#155c5a','#10243a')
  G.panel(0,.56,.525,1.48,.034,'#9d4434','#ffdc76')
  G.panel(0,.04,.525,1.48,.04,'#7a3630','#e8b256')
  for(const s of [-1,1]){
   G.bar(s*.753,1.95,.237,.048,3.72,.13,'#642946')
   G.panel(s*.753,1.97,.305,.024,3.66,'#b85432','#ffd974')
   for(const y of [.12,.58,3.44,3.82])G.bar(s*.753,y,.27,.074,.056,.078,BRASS)
   for(let i=0;i<4;i++)G.panel(s*.47,.18+i*.061,.524,.29,.026,'#180d28')
  }
  G.decal(55,0,.29,.526,.378)
  // Sculpted golden triple-leaf botanical crest centered on the plum trough base
  for(const s of [-1,0,1])S.hose([[0,.16,.53,.008],[s*.09,.28+(!s?.07:0),.535,.022],[s*.14,.38+(!s?.07:0),.53,.004]],s?'#ffbe3b':'#fff2a6',5)
  for(let i=-1;i<=1;i++){
   const u=i*.439,z=zc+u
   G.panel(u,1.965,.062,.395,2.66,'#1a4256','#28b494')
   G.bar(u,1.873,.265,.068,2.56,.074,IVORY,true)
   // Translucent glowing aqua hydroponic irrigation tubes & rising nutrient droplets flanking each column
   S.hose([[u+.106,.62,.22,.012],[u+.106,3.1,.22,.012]],'#74f6de',6)
   S.hose([[u-.102,.62,.21,.009],[u-.102,3.1,.21,.009]],'#5ce4d4',5)
   for(let d=0;d<6;d++)S.gem(u+.106,.82+d*.4,.234,.014,.02,.01,'#e8ffff','#48e0cc',5)
   for(let t=0;t<5;t++){
    const y=.59+t*.561
    if(t){
     put('flute',X+.27,Y1+y,z,.21,.078,.21,'#2c8878',PI)
     G.panel(u,y,.48,.324,.034,'#ff982e','#fff6bc')
    }
    // Lush sculpted 4-frond jade & sunlit-chartreuse ribbon leaf fans
    for(const s of [-1,1])for(let n=0;n<4;n++){
     const a=u+s*(.048+n*.054),h=y+.415-n*.062+.024*sin(t*5+i+n),b=.395-n*.02
     const p=[u,y+.04,b],q=[a,h,b-.026],r=[a-s*.06,h-.06,b+.046],v=[a+s*.022,h-.102,b],m=[a-s*.1,h-.112,b]
     G.quad(p,v,q,r,'#074454','#b0ea5e');G.quad(p,r,q,m,'#086c66','#44dc98')
    }
    // Sculpted glowing teardrop orange-amber nectar bud rising from each rosette
    S.lathe(u,y+.12,.41,[[0,.016,'#247e62'],[.04,.044,'#ff6e14'],[.11,.052,'#ffaa22'],[.18,.03,'#ffe568'],[.23,0,'#fffce0']],7,1,.22)
    // Translucent glass hydroponic sprout/nutrient pods nestled beside lower & mid column bowls
    if(t>0&&t<4){
     const ps=t%2?1:-1
     S.lathe(u+ps*.145,y+.042,.33,[[0,.028,'#2c9498'],[.025,.034,'#6ef2e0'],[.095,.032,'#b8fff4'],[.125,.018,BRASS],[.15,0,'#ffe488']],6,1,.18)
    }
   }
   // Radiant golden spherical grow-bulb crowning each column in a sculpted brass dome canopy
   S.lathe(u,3.11,.275,[[0,.04,BRASS],[.025,.085,'#ff8c20'],[.095,.118,'#ffd84e'],[.16,.092,'#fff9c8'],[.205,.048,BRASS],[.228,.092,COPPER],[.245,0,BRASS]],10,1,.25)
   S.star(u,3.21,.405,.055,'#fffde2',4,.32)
   G.bar(u,3.345,.27,.18,.04,.168,BRASS)
  }
  // Glowing 4-point golden diamond stars flanking the GROWN RIGHT HERE header
  for(const s of [-1,1])S.star(s*.68,3.62,.346,.056,'#ffe878',4,.38)
  S.finish('Grown right here • nectar buds and grow bulbs')
  G.finish('Grown right here • blossom towers')
  box(X+.3,Y1+3.62,zc,.06,.37,1.52,'#5e2448')
  box(X+.31,Y1+3.82,zc,.075,.032,1.56,BRASS)
  box(X+.31,Y1+3.42,zc,.075,.028,1.56,COPPER)
  sign('Grown right here',X+.335,Y1+3.62,zc,1.32,.31,'#5e2448',PI/2,'#fff4cf')
  box(X+.3,Y1+3.86,zc,.07,.026,1.52,TEAL,0,0,0,true)                                     // lit top edge for night
 }
}

