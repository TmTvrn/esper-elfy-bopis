// Tallymark Press: the small magazine rack beside the camp table, north of the tent.
import {ctx,V} from '../../core/scene-context.mjs'
import {PI,frame,FY,imgMat,GN,plate} from './camp-kit.mjs'
import tallymark72 from '../../../assets/logos/tallymark-72.png?inline'
import tallymark73 from '../../../assets/logos/tallymark-73.png?inline'
import tallymark74 from '../../../assets/logos/tallymark-74.png?inline'
import * as T from 'three'

// ---------------------------------------------------------------------------------------------------------------------
// 105-106  TALLYMARK PRESS (was Field Office Press). A small three-tier rack beside the camp table, north of the tent, at
//   (32.9, 38.3). Covers use #105's stacked masthead, red band with the italic word, grey swatch strip and crosshair, and
//   its black card with red and blue offset shadows; the person and the creature of #104 and #106 are left out.
// ---------------------------------------------------------------------------------------------------------------------
export function tallymark(){
 const {beam,box}=ctx,A=-PI/2,F=frame(20.3,FY,36.5,A)               // polish2: on the plaza beside the Twinmoon panel, facing west
 const covers=[tallymark72,tallymark73,tallymark74]
 const coverGeo=new T.PlaneGeometry(.22,.3)
 box(...F(0,.03,.02),.86,.06,.5,'#222226',0,A);box(...F(0,1.52,-.02),.78,.21,.03,'#222226',0,A);box(...F(0,.76,-.03),.76,1.3,.02,'#f0391f',0,A);for(const u of [-.36,.36])beam(F(u,.04,-.02),F(u,1.42,-.02),.016,'#222226')
 for(const [t,v] of [[0,1.0],[1,.7],[2,.4]]){
   box(...F(0,v-.015,.07),.8,.03,.1,'#222226',0,A)
   for(let k=0;k<3;k++){
     const m=new T.Mesh(coverGeo,imgMat(covers[(k+t)%3],T.DoubleSide,0))
     m.position.copy(V(...F(-.25+.25*k,v+.15,.08)));m.rotation.order='YXZ';m.rotation.set(-.18,A,0);ctx.groups[GN].add(m)
   }
 }
 plate('tally-head',512,120,(a,w,h)=>{a.fillStyle='#111113';a.fillRect(0,0,w,h);a.fillStyle='#f0391f';a.fillRect(w*.58,0,w*.42,h);a.fillStyle='#f4efe3';a.textBaseline='middle';a.font='bold 68px Georgia, serif';a.fillText('Tallymark',16,h/2,280)
   a.fillStyle='#111113';a.font='italic bold 68px Georgia, serif';a.fillText('Press',w*.62,h/2,170)},...F(0,1.52,0),.74,.17,A)
}
