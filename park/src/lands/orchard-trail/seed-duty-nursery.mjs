// The Seed Duty nursery table in front of the lowest terrace.
import {FY,STONE,BRASS,PI} from './terrace-palette.mjs'

export function buildSeedDutyNursery({shade,put,loft,gold,sun,terraPot,line,beam,sign,bean,gem,green,glow}){
 // 4. SEED DUTY (#139): a nursery table in front of the lowest terrace. A shield-shaped green sign with a brass sprout roundel and
 //    a red "Seed duty" ribbon; terracotta pots with colorful alien seedlings; stacked spare pots; painted floor contact shadow;
 //    and a faceted Pod Guard seed sprite on the run (merged into grove to save 4 tube draw calls).
 //    The armoured Pod Guard himself stands in the A4 north bay (art-garden.mjs); this piece carries the rest of the scene.
 // =====================================================================================================================
 {
  const tx=8.9,tz=47.05,ty=FY+.72,ly=.72
  shade([tx,.006,tz],1.06,.56,'#4d2336')
  put('box',tx,ty-.03,tz,1.7,.07,.7,STONE[2]);put('box',tx,ty+.01,tz,1.74,.03,.74,BRASS)
  for(const [sx,sz] of [[-.75,-.28],[.75,-.28],[-.75,.28],[.75,.28]]){
   put('box',tx+sx,FY+.34,tz+sz,.1,.68,.1,'#6a4a2a')
   shade([tx+sx,.008,tz+sz],.12,.12,'#3c1a2d')
   loft([[0,.075,gold],[.08,.075,'#a35927'],[.11,.068,sun]].map(([dy,r,c])=>[[tx+sx,dy,tz+sz],r,r,c]),6)
  }
  put('box',tx,FY+.16,tz,1.5,.05,.6,'#6a4a2a')
  // Lower nursery shelf: stacked terracotta pots & a copper watering flask.
  for(const [dx,dz,r,v] of [[-.48,-.06,.085,0],[-.26,.08,.08,1],[.12,-.04,.09,3],[.44,.06,.08,2]])terraPot(tx+dx,.185,tz+dz,r,v)
  loft([[.19,.09,'#8d3f2e'],[.26,.11,'#d4733d'],[.36,.07,gold],[.42,.04,sun]].map(([y,r,c])=>[[tx-.06,y,tz+.12],r,r,c]),8)
  line([[tx-.02,.28,tz+.12],[tx+.14,.34,tz+.12],[tx+.20,.38,tz+.12]],.016,gold,4)
  // Tabletop bevelled seedling propagation tray with 6 detailed terracotta pots & colorful alien sprouts.
  put('box',tx+.06,ty+.05,tz,1.22,.08,.52,'#5d4129')
  for(let i=0;i<6;i++){
   const px=tx-.42+i*.19,pz=tz+(i%2?.11:-.11)
   terraPot(px,ly+.088,pz,.068,i%4)
  }
  // Shield sign on two posts: dark green shield with faceted brass rim, the sprout roundel and the red ribbon.
  for(const dx of [-.68,.68])beam([tx+dx,FY+.7,tz+.3],[tx+dx,FY+2.3,tz+.3],.03,'#4a3a22')
  put('box',tx,FY+1.9,tz+.28,1.5,.62,.06,'#1f5a3b');put('box',tx,FY+1.9,tz+.25,1.58,.7,.05,BRASS)
  put('tri',tx,FY+1.43,tz+.28,1.2,.5,.06,'#1f5a3b',0,0,PI);put('tri',tx,FY+1.41,tz+.25,1.3,.56,.05,BRASS,0,0,PI)
  put('post',tx,FY+1.66,tz+.2,.2,.03,.2,BRASS,PI/2);put('post',tx,FY+1.66,tz+.18,.16,.03,.16,'#1f5a3b',PI/2)
  put('seed',tx,FY+1.62,tz+.16,.012,.05,.012,'#6aa84a');put('round',tx-.045,FY+1.72,tz+.16,.05,.012,.03,'#8fc04b',0,0,.5);put('round',tx+.045,FY+1.72,tz+.16,.05,.012,.03,'#8fc04b',0,0,-.5)
  sign('Seed duty',tx,FY+1.95,tz+.2,1.2,.28,'#b3232f',0,'#f6e7c8')
  sign('Pod guard',tx,FY+2.2,tz+.2,.9,.2,'#1f5a3b',0,'#e8c25a')
  // Upgraded faceted Pod Guard seed sprite mid-stride on the table's east end (with twin leaf ears, brass sash badge and contact shadow).
  const sx=tx+.66,sz=tz-.02
  bean([sx,ly+.028,sz],.62,.145,true)
  // Tiny dark-green & brass Pod Guard duty sash on the sprite's chest.
  gem([sx+.03,ly+.16,sz-.11],.042,.042,.024,green,6,gold)
  gem([sx+.03,ly+.16,sz-.125],.02,.02,.015,sun,5)
  glow(tx,FY+.05,tz,1.2)
 }
}
