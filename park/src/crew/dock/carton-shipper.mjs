// Window cartons of a toy lift truck on a floor shipper beside the Skyway wall run.
import {ctx} from '../../core/scene-context.mjs'
import {N,PI} from './floor-care-kit.mjs'

export function buildCartonShipper({canvasMat,use,frame}){
 // =======================================================================================================
 // 3. STACK SHIFT window carton (Vehicles #32, packaging idea only): charcoal carton with yellow keylines, a header with the name,
 //    a clear window onto a yellow toy lift truck and a red-strapped crate, three amber dots for the three shelf heights.
 //    Own toy forklift, no copy of the dock forklift. 0.36 x 0.46 x 0.22 m, the same carton size as the S8 run's boxed stock.
 // =======================================================================================================
 const stackHeader=()=>canvasMat('ssh',384,88,(a,cw,ch)=>{
  a.fillStyle='#1c1d23';a.fillRect(0,0,cw,ch)
  a.fillStyle='#f2c52b';for(let i=0;i<10;i++){a.save();a.translate(i*40-10,0);a.transform(1,0,-.9,1,0,0);a.fillRect(0,0,16,10);a.fillRect(0,ch-10,16,10);a.restore()}
  a.fillStyle='#f2c52b';a.font='900 30px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText('BOLT CREW',cw/2,30)
  a.fillStyle='#d3d8e0';a.font='900 34px sans-serif';a.fillText('STACK SHIFT',cw/2,64)
 })
 function stackCarton(f,lx,y,lz){   // front face at local +x
  const x0=lx
  // Hollow front so the wheels and cargo read through the window from an angle.
  f.b(x0-.055,y+.23,lz,.11,.46,.36,N.char)
  for(const side of [-1,1])f.b(x0+.055,y+.19,lz+side*.155,.11,.28,.05,N.char)
  f.b(x0+.055,y+.03,lz,.11,.06,.36,N.char)
  f.b(x0+.055,y+.39,lz,.11,.14,.36,N.char)
  f.b(x0+.112,y+.4,lz,.004,.12,.35,'#1c1d23');f.plane(stackHeader(),x0+.116,y+.395,lz,.33,.075,0)
  // twin dark uprights with yellow keylines framing the window
  for(const s of [-1,1]){f.b(x0+.112,y+.19,lz+s*.152,.006,.26,.034,N.steelD);f.b(x0+.115,y+.19,lz+s*.128,.004,.26,.008,N.yellow)}
  f.b(x0+.112,y+.325,lz,.004,.012,.3,N.yellow);f.b(x0+.112,y+.045,lz,.004,.012,.3,N.yellow)
  // window onto the toy: cardboard backdrop, yellow lift truck, strapped crate
  f.b(x0+.003,y+.19,lz,.006,.26,.26,'#b98c58')
  f.b(x0+.06,y+.103,lz-.045,.06,.024,.12,N.yellow)
  f.b(x0+.06,y+.135,lz-.065,.05,.04,.07,N.yellow)
  f.b(x0+.06,y+.18,lz+.012,.04,.16,.014,N.steelD)
  for(const z of [-.084,-.008])f.wx(x0+.06,y+.082,lz+z,.022,.08,N.tyre)
  f.b(x0+.06,y+.177,lz+.055,.05,.014,.08,N.steelD)
  f.b(x0+.06,y+.215,lz+.06,.055,.062,.06,'#a8763c')
  for(const dz of [-.018,.018])f.b(x0+.06,y+.215,lz+.06+dz,.058,.064,.008,N.red)
  for(const k of [0,1,2])f.k('seed',x0+.112,y+.1+k*.05,lz+.125,.009,.009,.006,N.amber,true)
 }
 // floor shipper beside the Playsets / Build & Rescue wall run (S8/W, x 34.55, z 42.9 to 49.1, fronts face west), at its south end
 {const g0=ctx.D.levels['0']
  use('shell0')
  const f=frame(33.95,42.1,PI,g0)           // local +x points west into the room: front of the shipper
  f.b(0,.07,0,.78,.12,1.22,N.wood)
  for(const z of [-.5,0,.5])f.b(0,.01,z,.78,.03,.14,N.woodD)
  f.b(-.13,.82,0,.44,1.38,1.14,N.steelD)         // the carton mass behind the faces
  for(let r=0;r<3;r++)for(let c=0;c<3;c++)stackCarton(f,.2,.13+r*.46,(c-1)*.37)
  // header board over the stack: hazard-edged card with a toy lift truck standing on top, lit amber lamp
  f.b(.18,2.02,0,.06,.46,1.22,N.char);f.b(.215,2.02,0,.01,.40,1.16,N.yellow)
  f.plane(stackHeader(),.225,2.02,0,1.1,.26,0)
  f.b(0,1.55,0,.68,.08,1.2,N.char)
  for(const side of [-1,1])f.b(.18,1.69,side*.5,.055,.2,.055,N.steelD)
  f.b(.04,2.235,0,.5,.03,1.22,N.char)
  // the display truck on top: a toy-scale lift truck with a red-strapped crate on raised forks
  f.b(.0,2.34,.3,.34,.08,.26,N.yellow);f.b(-.05,2.43,.3,.2,.1,.2,N.yellow);f.b(.1,2.43,.3,.1,.1,.2,N.steelD)
  f.b(.19,2.45,.3,.03,.3,.2,N.steelD)
  for(const s of [-1,1]){f.wz(.1,2.31,.3+s*.12,.06,.04,N.tyre);f.wz(-.1,2.31,.3+s*.12,.06,.04,N.tyre)}
  f.b(.28,2.465,.3,.17,.03,.2,N.steelD)
  f.b(.315,2.55,.3,.14,.14,.18,'#a8763c');f.b(.315,2.55,.3,.145,.142,.03,N.red)
  for(const k of [0,1,2])f.k('seed',.22,2.21,-.35+k*.09,.02,.02,.012,N.amber,true)
 }
}
