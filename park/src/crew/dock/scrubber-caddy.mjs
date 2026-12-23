// Wheeled equipment caddy of the floor scrubbers (charcoal, yellow stripe, hose, brush and handle)
// and the taped bay it parks in.
import {N} from './floor-care-kit.mjs'

export function createScrubberCaddy({frame,svMark,svPlate,tape,pad,floorPlane,textPlate}){

 // =======================================================================================================
 // 2. GRITVOW PLATE UNIT (Studio #89 / Vehicles #34): the wheeled SV equipment caddy. Keeps from the image: charcoal housing, the
 //    angular yellow stripe, the maker's plate, black corrugated hose, yellow brush, wheels and handle. Refined S and V on the side.
 //    1.0 x 0.55 x 0.95 m, nose forward (+x), handle at the back.
 // =======================================================================================================
 function plateUnit(x,z,a,y0,{brush=true}={}){
  const f=frame(x,z,a,y0)
  for(const s of [-1,1]){
   f.wz(-.36,.1,s*.25,.1,.07,N.tyre);f.wz(-.36,.1,s*.285,.05,.05,N.chrome)         // rear wheels, chrome hubs
   f.wz(.34,.06,s*.2,.06,.07,N.tyre)
   f.cy(.34,.122,s*.2,.022,.055,N.steelL)                                           // castor stem
  }
  f.b(0,.19,0,.96,.1,.52,N.steelD)                                                   // chassis
  f.b(-.02,.52,0,.84,.56,.5,N.char)                                                  // housing
  f.k('half',-.02,.8,0,.84,.2,.5,N.charL)                                            // rounded lid
  f.b(.4,.5,0,.1,.4,.46,N.charL)                                                     // nose
  f.k('seed',.46,.44,0,.04,.035,.07,'#ffb23a',true)                                  // amber running lamp
  for(const s of [-1,1]){
   f.k('box',-.02,.66,s*.252,.78,.03,.014,N.yellow,false,-.22)                       // angular yellow stripe, upper stroke
   f.b(.12,.42,s*.252,.6,.03,.014,N.yellow)                                          // and the lower run
   f.plane(svMark(),-.08,.62,s*.262,.34,.17,s)                                       // refined S and V
   f.plane(svPlate(),-.02,.3,s*.262,.3,.117,s)                                       // maker's plate
  }
  // push handle with a yellow grip, controls pod
  f.m([-.4,.62,-.2],[-.62,.98,-.2],.026,N.steelD);f.m([-.4,.62,.2],[-.62,.98,.2],.026,N.steelD)
  f.wz(-.62,.98,0,.026,.5,N.yellow)
  f.b(-.54,.855,0,.12,.07,.41,N.steelD);f.k('seed',-.54,.9,0,.03,.02,.03,'#6df0a0',true)
  // black corrugated hose looped on a hook at the rear flank
  f.tube([[-.38,.86,.2],[-.56,.9,.27],[-.62,.66,.28],[-.58,.42,.26],[-.4,.36,.22]],.036,N.tyre)
  // brush deck: a yellow disc brush standing on edge at the front, a second spare on a hook, squeegee blade at the back
  if(brush){f.wz(.56,.2,0,.17,.05,N.tyre);f.wz(.56,.2,.0,.19,.04,N.yellow);f.wz(.56,.2,.045,.06,.04,N.steelL)}
  f.wz(-.5,.34,-.24,.14,.03,N.yellow)
  f.wz(-.5,.34,-.255,.036,.04,N.steelL)
  f.b(-.47,.34,-.205,.11,.04,.05,N.steelD)
  f.b(-.54,.2,0,.15,.025,.06,N.steelD)
  f.b(-.62,.2,.0,.08,.04,.5,N.steelL)
 }
 // taped bay for wheeled equipment: yellow outline, wheel-stop bar on the wall side, floor label
 function equipBay(x,z,w,d,top,label,{yaw=0,stop='n'}={}){
  tape(x,z,w,d,top,N.yellow,.07)
  pad(stop==='n'?[x+.1,z+d-.14,w-.2,.06]:[x+.1,z+.08,w-.2,.12],top,.07,N.yellow)
  floorPlane(textPlate(label,'#221d3a',N.yellow,w*.43,.09,{font:.7}),x+w/2,top+.012,z+(stop==='n'?.12:d-.12),w*.43,.09,yaw)
 }
 // dock: east of the SweepVolt bay on the north wall, kept to the wall-side 0.9 m so the inbound aisle end stays clear
 return {plateUnit,equipBay}
}
