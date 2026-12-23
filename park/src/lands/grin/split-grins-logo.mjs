// The Split Grins Glow Fangs mascot logo on the header above the Grin Theatre entrance.
import {splitGrins} from '../../style/product-lettering.mjs'
import {frame,SOUTH} from '../../props/product-display.mjs'
export function buildSplitGrinsLogo(){
  const f=frame(-30,0,59.7,SOUTH),Y=8.1
  f.box(0,Y,.04,4.7,1.9,.1,'#2a0d3f')
  f.box(0,Y,.1,4.5,1.7,.03,'#0e5b63')
  f.plate('splitgrins',1500,420,splitGrins,0,Y,.13,4.3,1.2)
  // the mascot: two halves of a purple egg parted by a lit lime zip, horns, tiny feet
  const M=.95
  for(const s of [-1,1]){
   f.ball(s*.11*M,Y,.2,.36*M,.7*M,.22*M,'#7a2cc4')
   f.part('spire',s*.3*M,Y+.66*M,.22,.13*M,.44*M,.13*M,'#d08cf0',-s*.5)
   f.ball(s*.3*M,Y-.74*M,.22,.12*M,.1*M,.1*M,'#7a2cc4');f.ball(s*.15*M,Y-.8*M,.22,.12*M,.1*M,.1*M,'#7a2cc4')
  }
  f.box(0,Y,.4,.2*M,1.26*M,.04,'#0b0612')
  for(let k=0;k<10;k++)f.box((k%2?.035:-.035)*M,Y+(.55-k*.115)*M,.47,.12*M,.075*M,.06,'#d6ff3a',0,true)
  f.box(0,Y-.62*M,.5,.1*M,.2*M,.05,'#d9b04a');f.ring(0,Y-.72*M,.5,.05*M,3,'#d9b04a')
 }
