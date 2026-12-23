// The Turbo Shift kid hover trike and its speed badge in Crawler Canyon.
import {rig,drum,PI,GUN,canyonMark} from './toy-display-kit.mjs'
import {cos,sin,ctx} from '../../core/scene-context.mjs'
import shiftMark from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/gear__turbo-fern-identity/mark.webp?inline'

// ===== R2 · Turbo Shift (Vehicles #27-28, rework of Turbo Fern) =========================================================================
// Kid-ergonomic hover trike: compact stubby delta stance (1 front steering pad + 2 wide rear stability pads), low hover clearance,
// wide bouncy padded bumper ring bolted to the deck, low wide bucket seat with curved backrest & child grab bar, and low swept steering yoke.
export function turboShift(g){
 const LIME='#d9ff2e', CY='#2fd8f2', PK='#ff3fa4', GR='#2fbe5a', PADGR='#46d76e'
 const f=rig(25.1,0,78.3,0,1)
 const top=drum(f,1.18,.24,'#1a1522','#34283f','#d9ff2e')                    // top = 0.28
 // Glowing cyan inner plinth aura & vertical amber side hazard ribs (clear of SE climb-on step at -38 deg & front sign).
 f.K('band',0,top+.006,0,.84,.84,.22,CY,true,PI/2)
 for(const ang of [-160,-142,-128,-62,-14,15,45,145,175]){
  const rad=ang*PI/180
  f.K('box',cos(rad)*1.195,.14,sin(rad)*1.195,.028,.15,.055,'#ffcf3a',true,0,rad,0)
 }
 // Three-quarter front facing ESE into the aisle so side profile + wide delta stance read clearly
 const B=rig(25.1,top+.2,78.3,-.2,1.38), {K,M,TU}=B
 // Three fat ducted hover pods (nose and two wide rear), a short post to the drum and a big lit ring under it.
 f.K('post',0,top+.21,0,.19,.42,.19,'#2c2942');f.K('post',0,top+.02,0,.42,.04,.42,'#171522')
 f.K('post',0,top+.05,0,.3,.02,.3,CY,true)
 const pod=(lx,lz,r)=>{
  K('post',lx,.17,lz,r,.19,r,'#2b2740')
  K('post',lx,.20,lz,r*1.07,.09,r*1.07,LIME)
  K('post',lx,.13,lz,r*1.04,.05,r*1.04,PK)
  K('post',lx,.268,lz,r*.82,.02,r*.82,'#181527')
  K('band',lx,.282,lz,r*.83,r*.83,.3,PK,true,PI/2)
  K('post',lx,.285,lz,r*.34,.03,r*.34,CY,true)
  for(let k=0;k<3;k++)K('box',lx,.282,lz,r*1.55,.012,.05,'#cfd5e2',false,0,k*PI/3)
  K('post',lx,.065,lz,r*.72,.025,r*.72,CY,true)
 }
 pod(.66,0,.30)
 for(const sx of [-1,1]){
  pod(-.30,sx*.60,.34)
  M([-.26,.30,sx*.14],[-.30,.22,sx*.40],.06,LIME)
  K('saw',.34,.43,sx*.20,.42,.13,.08,LIME,false,sx*.22,0,-.12)
  K('box',.20,.38,sx*.245,.36,.07,.04,PK,false,0,sx*-.14,-.08)
  K('box',.06,.27,sx*.26,.50,.06,.18,'#252134')
 }
 M([.40,.30,0],[.62,.22,0],.06,LIME)
 K('round',.04,.42,0,.58,.21,.30,LIME)
 // Compact stubby delta chassis pan & rounded kid-friendly nose cowl with recessed headlamp bezels
 K('box',-.02,.27,0,.86,.08,.42,'#221e30')
 K('round',.36,.39,0,.34,.14,.28,LIME)
 K('round',.54,.36,0,.20,.10,.22,CY)
 K('box',.44,.47,0,.34,.024,.065,CY,true,0,0,-.22)                            // glowing cyan nose spine ridge
 for(const sx of [-1,1]){
  K('post',.63,.39,sx*.12,.062,.042,.062,'#1b1826',false,0,0,PI/2)            // dark sculpted headlamp bezel
  K('seed',.66,.39,sx*.12,.050,.050,.048,'#fffbd0',true)
  K('box',.04,.32,sx*.22,.64,.06,.03,PK,true)
 }
 // Low, wide, kid-ergonomic bucket seat (y_local = 0.37 => y_world = 0.65 m) with curved backrest & wrap-around grab bar
 K('round',-.18,.37,0,.26,.08,.26,CY)                                         // wide comfortable bucket cushion
 for(const sx of [-1,1])K('round',-.20,.44,sx*.23,.22,.075,.065,LIME)         // hugging side hip bolsters
 K('box',-.42,.57,0,.08,.34,.44,CY,false,0,0,.24)                             // contoured reclined kid backrest
 K('box',-.38,.57,0,.05,.25,.32,LIME,false,0,0,.24)                           // soft inner backrest pad
 K('round',-.47,.73,0,.085,.065,.22,PADGR)                                    // padded headrest bolster
 // Wrap-around safety/parent grab bar behind and around the backrest
 TU([[-.28,.46,-.26],[-.45,.76,-.24],[-.51,.84,0],[-.45,.76,.24],[-.28,.46,.26]],.028,PK,false,true)
 for(const sx of [-1,1])M([-.49,.82,sx*.14],[-.50,.32,sx*.18],.022,GUN)
 // The infinity crest on a tall swept stalk: the trike's signature from across the room.
 const lem=[];for(let i=0;i<=24;i++){const t=i*PI/12;lem.push([-.56+.19*cos(t),1.17+sin(2*t)*.13,cos(t)*.19])}
 TU(lem,.048,'#3be06a',true,true)
 M([-.48,.70,0],[-.56,1.15,0],.032,GUN)
 // Lower swept-back handlebar / steering yoke at child reach (y_local = 0.68 => y_world = 0.96 m!)
 M([.36,.39,0],[.24,.67,0],.036,GUN)
 K('round',.27,.68,0,.085,.048,.13,'#1a1726');K('box',.24,.71,0,.03,.02,.10,LIME,true)
 for(const sz of [-.035,.035])K('seed',.26,.71,sz,.014,.014,.014,sz>0?CY:PK,true) // playful dash boost LEDs
 TU([[.08,.70,-.32],[.18,.70,-.21],[.24,.67,0],[.18,.70,.21],[.08,.70,.32]],.026,GUN,false,true)
 for(const sx of [-1,1]){
  K('round',.07,.70,sx*.33,.075,.046,.046,PK,false,0,sx*.5,0)                 // chunky soft child grips
  K('seed',.02,.70,sx*.37,.04,.04,.04,LIME)
 }

 for(const sx of [-1,1]){
  K('tri',-.72,.50,sx*.24,.62,.24,.04,PK,false,sx*.35,0,PI/2.05)
  K('tri',-.66,.62,sx*.18,.46,.18,.035,CY,false,sx*.28,0,PI/2.1)
  K('box',-.98,.38,sx*.22,.52,.03,.05,PK,true)
 }
 // header: black board with the logo, the speed badge above it
 const bd=rig(25.1,0,80.4,0,1)
 bd.K('box',0,2.2,0,2.9,1.2,.08,'#08070c')
 for(const sx of [-1,1])bd.K('post',sx*1.35,1.1,0,.06,2.2,.06,GUN)
 canyonMark(g,bd,shiftMark,2.20,-.068,2.56)
 // the speed badge (#27): faceted chunky lime octagonal bezel framing the three glowing chevrons
 const bg=rig(25.1,0,80.3,0,1)
 const BY=3.45
 bg.K('post',0,BY,0,.62,.06,.62,'#08070c',false,PI/2);bg.K('post',0,BY,-.02,.68,.04,.68,LIME,false,PI/2)
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/8
  bg.K('box',cos(a)*.65,BY+sin(a)*.65,-.03,.12,.56,.09,i%2?'#c6f020':LIME,false,0,0,a)
 }
 bg.K('post',0,BY,-.045,.54,.03,.54,'#08070c',false,PI/2)
 for(let i=0;i<3;i++)for(const sy of [-1,1])bg.K('box',-.24+i*.21,BY+sy*.11,-.065,.26,.06,.03,i%2?PK:CY,true,0,0,-sy*.5)
 for(const sx of [-.5,.5])bg.M([sx,2.8,0],[sx*.6,BY-.3,0],.03,GUN)
 // grounded front name plate
 const sg=rig(25.1,0,77.05,0,1)
 sg.K('box',0,.18,.04,1.94,.21,.05,'#08070c')
 for(const sx of [-1,1])sg.M([sx*.82,.13,.06],[sx*.82,.13,.22],.025,GUN)
 ctx.sign('Turbo Shift  ·  Hover trike',25.1,.184,77.02,1.88,.18,'#08070c',0,'#d9ff2e')
 // Compact child climb-on step & grab-rail landing tucked into the SE drum flank (-38 deg):
 // Strictly inside X <= 26.32 (drum east edge) & Z >= 77.27 (0.25 m north of front sign), zero aisle protrusion!
 // Step height = 0.16 m (w = 0.48 m, d = 0.24 m), splitting the 0.28 m drum into a 0.16 m + 0.12 m climb straight to the kid footwell.
 const ST=rig(25.1,0,78.3,PI,1)          // on the drum's west flank, out of the front silhouette
 ST.K('box',1.24,.08,0,.24,.16,.48,'#251e34')                                 // low 0.16 m step plinth tucked flush into drum rim
 ST.K('box',1.24,.164,0,.22,.010,.46,'#171522')                               // non-slip dark rubber tread pad
 ST.K('box',1.35,.166,0,.026,.018,.48,LIME)                                   // bright lime bullnose front edge
 ST.K('box',1.358,.145,0,.012,.014,.44,CY,true)                               // lit cyan under-nosing guide light
 for(let i=0;i<3;i++)ST.K('box',1.18+i*.06,.170,0,.022,.008,.40,i===1?PK:CY)  // high-contrast non-slip tread grip stripes
 // Matching non-slip top deck landing mat guiding feet onto the trike starboard footwell
 ST.K('box',1.03,.285,0,.30,.010,.46,'#171522')
 ST.K('box',1.17,.288,0,.026,.014,.46,LIME)
 for(let i=0;i<3;i++)ST.K('box',.95+i*.07,.292,0,.020,.007,.38,i===1?LIME:CY)
 // Twin compact child-height grab-rail handhold loops (y = 0.66..0.78 m, clear of trike bumper by 0.28 m)
 for(const sz of [-1,1]){
  ST.K('post',1.32,.18,sz*.22,.038,.04,.038,GUN)
  ST.K('post',.98,.30,sz*.22,.038,.04,.038,GUN)
  ST.TU([[1.32,.16,sz*.22],[1.32,.62,sz*.22],[1.27,.67,sz*.22],[1.03,.77,sz*.22],[.98,.75,sz*.22],[.98,.28,sz*.22]],.020,PK,false,true)
  ST.M([1.32,.40,sz*.22],[.98,.50,sz*.22],.013,GUN)
  ST.M([1.23,.69,sz*.22],[1.07,.75,sz*.22],.026,LIME)                         // high-vis lime child grip sleeve
 }
}
