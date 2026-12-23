// Calyx Orbit: six ivory petals round a moonstone on a turning table in the Opal Atelier (floor 2).
import {PI} from '../../core/math.mjs'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {turnY,turnZ} from '../../core/quaternions.mjs'
import {turnedFrame} from '../../props/turned-frame.mjs'
export function buildCalyxOrbit(){
 const {put,sign,group}=ctx
 const frame=turnedFrame(put)
 // OPAL ATELIER JEWELRY SECTION (A1, level 2). Floor y 12.08, east aisle, facing west. Moved from Understone (3.0, 0, 61.0).
 // =====================================================================================================
 group('sound2')   // Calyx Orbit now in the Opal Atelier, level 2

 // ---- Calyx Orbit (Studio #107): six cupped ivory petals round a moonstone held by copper claws, a copper turn-ring on rollers
 // with one bright satellite, a plum base on three feet, and the reversible wand in a felt cradle at the near edge:
 // violet amethyst writing tip at one end, white pearl eraser at the other.
 // Demo at (37.0, 31.7) on level 2, facing south, on the 0.14 m turntable dais of the atelier court (art-jewelry2.mjs, dais R 0.9).
 // Table 1.2 m across: x 36.4..37.6, z 31.1..32.3. 1.2 m of aisle to the jewelry counter (x 39.1), 1.35 m to the knit-rail island, 1.45 m to the north run.
 // (atelier seat: coordinates only, moved from (39.0, 38.7) outside the room; the design is unchanged.)
 {
  const f=frame(37.0,12.08+.14,31.7,-PI/2)
  const COP='#c47a4a',IV='#f1e6cc',PLUM='#4a1f48'
  // mulberry table, 1.2 m across the top, 0.8 m high
  f.part('post',0,.37,0,.3,.74,.3,'#5b2c4f')
  f.part('post',0,.03,0,.5,.06,.5,'#5b2c4f')
  f.part('post',0,.77,0,.6,.06,.6,'#7a4468')
  sign('Calyx Orbit',...f.at(0,.4,.306),.5,.11,'#4a1f48',f.ry,'#ffd9b0')
  const B=.81                                                     // toy base underside
  f.part('seed',-.3,B+.02,-.3,.06,.05,.06,'#2a1228'); f.part('seed',.3,B+.02,-.3,.06,.05,.06,'#2a1228'); f.part('seed',0,B+.02,.38,.06,.05,.06,'#2a1228')
  f.part('post',0,B+.1,0,.5,.12,.5,PLUM)                           // low plum base, 1.0 m across (2.6x the 38 cm toy)
  f.part('post',0,B+.18,0,.46,.06,.46,'#6a2f5e')
  const T0=B+.21                                                  // top of base
  for(const a of [20,60,100,140,200,280])f.part('seed',.34*cos(a*PI/180),T0,.34*sin(a*PI/180),.012,.005,.012,'#1c0c1a')   // speaker perforations
  // six petals, one layer of gently cupped ivory with copper lips; three lit lamps with one dark gap
  const LAMP=['#b56bff','#b56bff','#8d7a92','#b56bff','#8d7a92','#8d7a92']
  for(let k=0;k<6;k++){
   const a=k*PI/3+PI/6,px=.17*cos(a),pz=.17*sin(a)
   const [ux,uy,uz]=f.at(px,T0+.04,pz)
   put('seed',ux,uy,uz,.13,.026,.1,COP,turnY(f.ry-a).multiply(turnZ(.16)),0,0,false)
   put('seed',ux,uy+.012,uz,.12,.028,.092,IV,turnY(f.ry-a).multiply(turnZ(.16)),0,0,false)
   const [lx,ly,lz]=f.at(.25*cos(a),T0+.08+.025,.25*sin(a))
   put('seed',lx,ly,lz,.03,.01,.02,LAMP[k],turnY(f.ry-a),0,0,LAMP[k]==='#b56bff')
  }
  // moonstone held by six open copper claws and a copper collar
  f.part('seed',0,T0+.1,0,.1,.085,.1,'#a8c4f0',0,0,true)
  put('band',...f.at(0,T0+.045,0),.12,.12,.04,COP,PI/2,0,0)
  for(let k=0;k<6;k++){const a=k*PI/3;f.part('spire',.105*cos(a),T0+.1,.105*sin(a),.016,.09,.016,COP)}
  // continuous elliptical copper turn-ring on four tiny rollers, with a ribbed grip and ONE satellite bead
  const RY=T0+.075,RR=.36
  put('band',...f.at(0,RY,0),RR,RR,RR*.9,COP,PI/2,0,0,false)
  put('band',...f.at(0,RY+.012,0),RR,RR,RR*.9,COP,PI/2,0,0,false)
  for(let k=0;k<4;k++){const a=k*PI/2+PI/4;f.part('seed',RR*cos(a),RY-.03,RR*sin(a),.022,.04,.022,COP)}
  for(let i=0;i<5;i++){const a=2.45+i*.07;f.part('post',RR*cos(a),RY+.006,RR*sin(a),.026,.014,.026,'#e0a070')}   // ribbed finger grip
  const sa=PI/6+.1                                                // passing the first lit petal
  f.part('seed',RR*cos(sa),RY+.03,RR*sin(sa),.04,.04,.04,'#d9a8ff',0,0,true)
  // felt cradle at the near edge with the wand lying at a slight diagonal, visible end to end
  const wa=.2                                                     // diagonal, radians off the u axis
  const cu=-.05,cv=.43
  const cr=f.at(cu,T0+.012,cv)
  put('box',cr[0],cr[1],cr[2],.5,.025,.1,'#1d1620',0,f.ry-wa,0)
  const w0=f.at(cu,T0+.045,cv)
  put('post',w0[0],w0[1],w0[2],.016,.38,.016,'#d49060',turnY(f.ry-wa).multiply(turnZ(PI/2)))   // brushed copper handle
  const ends=s=>f.at(cu+s*cos(wa),T0+.045,cv+s*sin(wa))
  for(const s of [-.1,.1]){const p=ends(s);put('post',p[0],p[1],p[2],.026,.02,.026,COP,turnY(f.ry-wa).multiply(turnZ(PI/2)))}      // two flared collars
  {const p=ends(-.21);put('seed',p[0],p[1],p[2],.034,.016,.016,'#9b6bff',turnY(f.ry-wa),0,0,true)}   // violet amethyst writing tip
  {const p=ends(.21);put('seed',p[0],p[1],p[2],.022,.022,.022,'#f6f0ea')}                         // white pearl eraser tip
 }
 // =====================================================================================================
 // HUSHED COVE (REST1, level 1, room b [-30.8, 25, 6, 10], ceiling y 9.8): the park's quiet seat for the Sluice, Wheel and Midway crowds (rotation 2, seat c21).
 // The shell was empty: the CARE quiet room had no seat, and its west edge looks straight down the Goo void. Floor finish y 6.085.
}
