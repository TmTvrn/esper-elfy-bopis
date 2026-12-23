// The arched performer entrance beside the bandstand.
import {cos,sin} from '../../core/scene-context.mjs'
export function buildPerformerDoor(kit){
 const {beam,frame,FL,YEL,BRASS,BRASS2,PLUM,facePlate,marquee,PI}=kit
 // PERFORMER ENTRANCE: timber-and-brass stage-door arch with gathered velvet curtains, porthole swing doors, warm flanking sconces and threshold mat.
 // Mounted proud of the north return wall (south face z 34.82) on the bandstand's west flank (x 26.02..27.46); clear walk-through width 1.14 m (>= 1.1 m).
 // =====================================================================================================
 {
  const fd=frame(26.74,FL,34.82,-PI/2),TIMB='#5b3120',VELV='#8a1d4b',VELV2='#631236'
  // Recessed backstage shadow box, warm corridor transom glow, and double swing doors with amber portholes
  fd.part('box',0,1.22,.016,1.32,2.44,.03,'#170a28')
  fd.part('box',0,2.35,.04,1.2,.05,.02,'#ffcf82',0,0,true)
  for(const s of [-1,1]){
   fd.part('box',s*.305,1.15,.046,.59,2.28,.036,'#3b1c54')                        // swing-door leaf
   fd.part('box',s*.305,.62,.066,.46,.72,.016,'#28103c')                          // lower recessed panel
   fd.part('box',s*.305,.16,.068,.54,.22,.016,BRASS2)                             // brass kick plate
   fd.part('box',s*.305,1.02,.082,.38,.045,.035,BRASS)                            // brass push bar
   fd.part('post',s*.3,1.62,.066,.13,.024,.13,BRASS,0,PI/2)                       // porthole bezel
   fd.part('post',s*.3,1.62,.076,.098,.02,.098,'#ffd588',0,PI/2,true)             // warm backstage porthole glow
  }
  fd.part('box',0,1.15,.068,.02,2.28,.02,'#170a28')                               // centre meeting stile
  // Heavy timber-and-brass jamb pilasters (inner structural width 1.24 m, outer 1.44 m: x 26.02..27.46)
  for(const s of [-1,1]){
   fd.part('box',s*.67,1.2,.11,.1,2.4,.22,TIMB)
   fd.part('box',s*.67,.08,.125,.13,.16,.25,BRASS2)                               // grounded brass plinth shoe
   fd.part('box',s*.67,.17,.12,.115,.03,.24,BRASS)
   fd.part('box',s*.67,1.24,.222,.026,1.94,.014,BRASS)                            // front brass inlay
   fd.part('box',s*.67,2.36,.135,.14,.1,.27,BRASS)                                // capital bracket
  }
  // Timber-and-brass stage-door lintel (h 2.36..2.60) with PERFORMERS · STAFF marquee, crowned by arched brass pediment (h 2.60..2.96)
  fd.part('box',0,2.48,.12,1.48,.24,.24,TIMB)
  fd.part('box',0,2.36,.24,1.48,.03,.03,BRASS)
  fd.part('box',0,2.6,.24,1.48,.03,.03,BRASS)
  fd.part('box',0,2.48,.225,1.32,.21,.05,PLUM)
  facePlate(fd,0,2.48,.254,1.24,.17,'staff',marquee('PERFORMERS · STAFF','#7a183a','#ffd43a','#ffb845'))
  fd.part('half',0,2.6,.12,1.44,.36,.2,PLUM)
  for(let k=0;k<11;k++){
   const a=.1+(PI-.2)*k/10
   fd.part('box',.7*cos(a),2.6+.36*sin(a),.22,.16,.05,.04,BRASS,Math.atan2(-.36*cos(a),.7*sin(a)))
  }
  for(let k=0;k<7;k++){
   const a=.2+(PI-.4)*k/6
   fd.part('seed',.61*cos(a),2.6+.3*sin(a),.235,.032,.032,.032,k%2?YEL:'#ffcf78',0,0,true)
  }
  fd.part('seed',0,2.99,.2,.065,.065,.065,'#ffb845',0,0,true)                     // arch crown beacon
  // Gathered velvet backstage curtains tucked tight against the jambs (inner edges +/- 0.57 -> clear width 1.14 m) + scalloped valance
  fd.part('post',0,2.33,.18,.024,1.28,.024,BRASS,PI/2)
  for(const s of [-1,1]){
   fd.part('post',s*.605,1.18,.14,.036,2.28,.055,VELV)
   fd.part('post',s*.632,1.18,.185,.032,2.28,.045,VELV2)
   fd.part('box',s*.615,1.12,.17,.085,.045,.11,BRASS)                             // brass tie-back cinch
   fd.part('seed',s*.595,1.06,.21,.028,.04,.028,'#ffb845',0,0,true)               // gold tassel tip
  }
  for(let i=0;i<5;i++)fd.part('half',-.48+i*.24,2.33,.19,.24,.11,.045,i%2?VELV2:VELV,PI)
  // Two warm backstage wall sconces flanking the stage-door arch (clear of the west stage pillar at x 27.48)
  for(const s of [-1,1]){
   fd.part('box',s*.65,2.0,.225,.07,.13,.02,BRASS2)
   beam(fd.at(s*.65,2.0,.23),fd.at(s*.65,2.06,.3),.014,BRASS)
   fd.part('post',s*.65,2.04,.3,.05,.025,.05,BRASS2)
   fd.part('seed',s*.65,2.11,.3,.062,.076,.062,'#ffd480',0,0,true)
   fd.part('spire',s*.65,2.2,.3,.078,.055,.078,BRASS2)
  }
  // Thin cart-safe backstage threshold mat & brass threshold bar guiding performers cleanly onto the floor
  fd.part('box',0,.007,.05,1.24,.014,.08,BRASS)
  fd.part('box',0,.006,.45,1.36,.012,.76,'#24113a')
  fd.part('box',0,.013,.81,1.36,.008,.045,BRASS)
  for(const s of [-1,1])fd.part('box',s*.66,.013,.45,.045,.008,.76,BRASS)
  for(const vv of [.28,.45,.62])fd.part('box',0,.013,vv,1.18,.006,.045,VELV)
 }

 // =====================================================================================================
}
