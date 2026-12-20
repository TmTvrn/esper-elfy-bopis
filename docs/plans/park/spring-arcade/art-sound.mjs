// Art Room (#45) seat: art-sound. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Sound garden hero stations, rough blockout, each beside the product's own shelf run:
//   Listening Room (L2, level 1, y 6): Echo Mix (Studio #65) by the island L2/I, Rift Echo Drums (Studio #67) by the east run L2/E,
//   Pixel Pod in the Taffy Circuit look (Products #77, a comparison candidate against Studio #66) by the north run L2/W.
//   Opal Atelier (A1, level 2): Calyx Orbit flower demo with its reversible wand (Studio #107), moved from Understone into the
//   jewelry section on the east aisle (see art-jewelry2.mjs).
// Hero pieces are built oversize so they read at cart height: Echo Mix 3x, Drums 1.6x, Pixel Pod 2.2x, Calyx Orbit 2.6x.
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
const PI=Math.PI
const qy=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
export default function build(){
 const {put,sign,group,tube}=ctx
 // A face frame: origin plan (cx,cz) at floor height fy, outward normal at heading th (0 = east, anticlockwise to north).
 // Local u runs left-to-right as seen from outside, h is height above fy, v is out of the face (toward the shopper).
 function frame(cx,fy,cz,th){
  const ry=th+PI/2,tx=-sin(th),tz=cos(th),nx=cos(th),nz=sin(th)
  const at=(u,h,v)=>[cx+u*tx+v*nx,fy+h,cz+u*tz+v*nz]
  const part=(k,u,h,v,w,hh,d,c,roll=0,tilt=0,lit=false)=>{
   const [X,Y,Z]=at(u,h,v)
   if(!roll&&!tilt)put(k,X,Y,Z,w,hh,d,c,0,ry,0,lit)
   else put(k,X,Y,Z,w,hh,d,c,qy(ry).multiply(qz(roll)).multiply(qx(tilt)),0,0,lit)
  }
  // A plane tilted about the u axis at (u0,h0,v0). Plane coords: a along u, b up the slope, c out of the surface.
  // tilt < 0 leans the top away from the shopper (the surface faces up and toward them). pre turns a post or dome to face c.
  function plane(u0,h0,v0,tilt){
   const cs=cos(tilt),sn=sin(tilt)
   const P=(a,b,c)=>at(u0+a,h0+b*cs-c*sn,v0+b*sn+c*cs)
   const p=(k,a,b,c,w,hh,d,col,roll=0,lit=false,pre=0)=>{
    const [X,Y,Z]=P(a,b,c)
    const q=qy(ry).multiply(qx(tilt)).multiply(qz(roll))
    if(pre)q.multiply(qx(pre))
    put(k,X,Y,Z,w,hh,d,col,q,0,0,lit)
   }
   return {P,p}
  }
  return {at,part,plane,ry}
 }

 // =====================================================================================================
 // LISTENING ROOM (L2, level 1). Floor y 6. Room x -19..-7, z 60..80. Aisles of at least 1.2 m kept round every station.
 // =====================================================================================================
 group('sound1')
 const Y1=6

 // ---- Echo Mix (Studio #65): palm control deck, brushed steel, black inset with three cyan bars, knurled dial,
 // a recessed meter (3 blue + 2 orange), an amber power switch, a cobalt-to-tangerine light pipe and the lime lead with its snap plug.
 // Station at (-9.7, 70.0), facing south. East of the island L2/I (x -14.5..-11.5, z 69.55..70.45): 1.25 m aisle to the plinth.
 {
  const f=frame(-9.7,Y1,70.0,-PI/2)
  const COB='#2a6bff',TAN='#ff8a1f',CY='#2ce6ff',SL='#aeb7c1',CH='#232634'
  // plinth, 1.1 x 0.8 x 0.8 m: charcoal with a slate top and a split cobalt / tangerine light line
  f.part('box',0,.4,0,1.1,.8,.8,CH)
  f.part('box',0,.79,0,1.12,.03,.82,'#8d99a8')
  f.part('box',-.28,.7,.401,.52,.025,.006,COB,0,0,true)
  f.part('box',.28,.7,.401,.52,.025,.006,TAN,0,0,true)
  sign('Echo Mix',...f.at(0,.5,.402),.9,.17,CH,f.ry,'#d9dee4')
  // die-cut card behind the deck: sound-wave shoulder along the top, glowing cobalt on the left and tangerine on the right
  f.part('box',0,1.3,-.33,1.1,1.0,.04,'#1b1d28')
  const WAVE=[.04,.1,.05,.14,.08,.03,.09,.15,.06,.11,.04]
  WAVE.forEach((hh,i)=>{
   const u=-.5+i*.1
   f.part('box',u,1.8+hh/2,-.33,.1,hh,.04,'#1b1d28')
   f.part('box',u,1.8+hh+.006,-.31,.1,.014,.012,u<0?COB:TAN,0,0,true)
  })
  f.part('box',0,1.74,-.305,.2,.05,.012,'#3a3f52')            // hang slot
  sign('Echo Mix',...f.at(0,1.52,-.308),.9,.16,'#232634',f.ry,'#d9dee4')
  // the deck, tilted back 20 degrees and 3x palm size (1.0 x 0.36 x 0.07 m)
  const d=f.plane(0,1.1,-.07,-.35)
  f.part('box',0,.87,-.07,.9,.13,.2,'#3a3f52')                    // stand under the deck
  d.p('box',0,0,0,1.0,.36,.07,SL)
  d.p('box',-.29,0,.037,.38,.31,.012,'#14161d')                  // black left inset
  for(const b of [.09,0,-.09])d.p('box',-.4,b,.047,.1,.03,.012,CY,0,true)
  d.p('post',-.14,0,.055,.1,.06,.1,'#c6ccd4',0,false,PI/2)        // knurled silver dial
  d.p('post',-.14,0,.088,.07,.01,.07,'#8a929c',0,false,PI/2)
  d.p('box',-.14,.05,.096,.012,.05,.008,'#14161d')                // pointer
  d.p('band',-.14,0,.045,.125,.125,.03,COB,0,true)                 // cobalt dial halo
  d.p('band',-.14,0,.045,.118,.118,.03,COB,0,true)
  d.p('box',.18,.05,.039,.3,.17,.012,'#0b0d12')                    // recessed meter, two columns
  for(const b of [.09,.05,.01])d.p('box',.11,b,.048,.1,.026,.012,'#2f8bff',0,true)
  for(const b of [.07,.03])d.p('box',.25,b,.048,.1,.026,.012,TAN,0,true)
  d.p('post',.42,.05,.04,.055,.016,.055,'#1a1612',0,false,PI/2)      // amber power switch
  d.p('post',.42,.05,.05,.04,.01,.04,'#ffb71f',0,true,PI/2)
  // the inlaid light pipe: cobalt from the upper edge past the dial, curling to tangerine at the lower right
  tube([d.P(-.2,.17,.04),d.P(-.04,.08,.04),d.P(.05,-.04,.04),d.P(.17,-.13,.04)],.012,COB,true,true)
  tube([d.P(.17,-.13,.04),d.P(.3,-.12,.04),d.P(.46,-.07,.04)],.012,TAN,true,true)
  // the lime lead curls from the lower left of the deck along the plinth top to one chunky snap plug
  tube([d.P(-.42,-.19,.02),f.at(-.46,.81,.16),f.at(-.32,.83,.3),f.at(-.1,.83,.27),f.at(.12,.83,.27)],.03,'#7cff2a',false,true)
  f.part('post',.36,.835,.27,.052,.17,.052,'#c3cad2',PI/2)         // knurled silver sleeve
  f.part('post',.2,.835,.27,.058,.02,.058,'#7b3fe4',PI/2)          // purple collars
  f.part('post',.53,.835,.27,.058,.02,.058,'#7b3fe4',PI/2)
  f.part('post',.575,.835,.27,.05,.03,.05,'#20232a',PI/2)
 }

 // ---- Rift Echo Drums (Studio #67): three joined pads, a big centre pad with an amethyst rim sitting higher than the flanks,
 // each membrane dimpled with lime ripples, matte charcoal; silver RIFT over a black rail reading ECHO DRUMS.
 // Station at (-10.4, 65.0), facing south. West of the east run L2/E (x -8.2..-7.6, z 64..66): 1.45 m aisle to the plinth.
 {
  const f=frame(-10.4,Y1,65.0,-PI/2)
  const LIME='#b6ff1f',AM='#b050ff',CH='#2c2d34'
  f.part('box',0,.31,0,1.5,.62,.9,'#15161b')
  f.part('box',0,.63,0,1.52,.03,.92,'#2b2d35')
  f.part('box',0,.52,.451,1.4,.03,.006,LIME,0,0,true)
  // board behind, with a silver RIFT sign and the black rail
  f.part('box',0,1.3,-.38,1.5,1.36,.05,'#0c0c0f')
  f.part('box',0,1.99,-.38,1.2,.04,.05,'#0c0c0f')
  f.part('box',0,1.64,-.35,1.46,.02,.012,LIME,0,0,true)           // lime return along the top of the lettering
  sign('Rift',...f.at(0,1.82,-.352),1.2,.3,'#0c0c0f',f.ry,'#d6dade')
  f.part('box',0,1.5,-.35,1.4,.22,.02,'#17181d')                  // curved rail (flat blockout)
  f.part('box',0,1.5,-.338,1.36,.2,.008,'#202228')
  sign('Echo Drums',...f.at(0,1.5,-.332),1.3,.2,'#0f0f12',f.ry,'#c6ff1a')
  f.part('box',-.45,1.34,-.35,.5,.025,.012,LIME,0,0,true)         // blunt underline starting left
  for(const [i,w] of [[0,.2],[1,.15],[2,.11]])f.part('box',-.15+i*.11+w/2-.05,1.34-i*.005,-.35,w,.012,.012,LIME,0,0,true)
  f.part('seed',.62,1.34,-.35,.07,.026,.012,LIME,0,0,true)        // the single pulse
  // the instrument: charcoal yoke, then pads tilted toward the shopper
  const y=f.plane(0,.99,-.02,-1.0)
  y.p('box',0,.02,-.07,1.42,.42,.1,'#202127')
  y.p('box',0,.22,-.07,.7,.38,.1,'#202127')
  y.p('box',-.74,0,-.06,.1,.36,.08,'#1a1b20')
  y.p('box',.74,0,-.06,.1,.36,.08,'#1a1b20')
  for(const sg of [-1,1])for(const dy of [.1,.04,-.02])y.p('box',sg*.78,dy-.05,-.005,.07,.022,.02,'#0c0c0f')   // grip slots on the shoulders
  const pad=(a,b,r,rim,rimLit,rip)=>{
   y.p('post',a,b,0,r,.05,r,CH,0,false,PI/2)
   y.p('post',a,b,.026,r*.5,.012,r*.5,'#1a1a1f',0,false,PI/2)    // dimple
   for(const k of [1.03,1,.97,.94])y.p('band',a,b,.03,r*k,r*k,r*.5,rim,0,rimLit)
   rip.forEach((k,i)=>y.p('band',a,b,.032,r*(.34+.24*i),r*(.34+.24*i),.02,k,0,true))
  }
  pad(0,.2,.3,AM,true,[LIME,LIME,'#8fcc1a'])
  pad(-.5,.04,.21,'#44454d',false,['#9fe01a','#6e9a14'])
  pad(.5,.04,.21,'#44454d',false,['#9fe01a','#6e9a14'])
  // a chunky foot so the yoke stands on the plinth
  f.part('box',0,.76,-.12,1.1,.22,.3,'#1a1b20')
 }

 // ---- Pixel Pod in the Taffy Circuit look (Products #77), a COMPARISON CANDIDATE against Studio #66 Pixel Pod ----
 // Coral arched shell, iridescent rim round a black pixel screen (pink, yellow, aqua, hollow violet), cyan side window, lime cross pad,
 // blue dial; one clear loop latched on the left with three beads and a fourth about to slide on at the free tip.
 // Station at (-16.4, 77.3), facing south: 1.35 m south of the north run L2/W (z 79.05), 1.65 m clear of the west screen (x -18.65).
 {
  const f=frame(-16.4,Y1,77.3,-PI/2)
  const H=.7,PLUM='#3a1550'
  f.part('box',0,.35,0,1.2,.7,.8,PLUM)
  f.part('box',0,.705,0,1.22,.03,.82,'#f4dfc0')
  for(const [u,c] of [[-.45,'#ff5fb8'],[-.15,'#ffd43a'],[.15,'#47e4ff'],[.45,'#b88aff']])f.part('box',u,.6,.401,.22,.03,.006,c,0,0,true)
  sign('Pixel Pod',...f.at(0,.4,.402),.9,.17,PLUM,f.ry,'#fff1c8')
  // backdrop panel and the Taffy Circuit logo inside a thin orbit with three candy points
  f.part('box',0,1.65,-.34,1.26,1.9,.04,'#2a0f3d')
  sign('Taffy Circuit',...f.at(0,2.3,-.318),1.0,.24,'#2a0f3d',f.ry,'#ff7fc8')
  put('band',...f.at(0,2.3,-.31),.62,.2,.02,'#d79aff',0,f.ry,0,true)
  for(const [u,h,c] of [[-.58,2.24,'#ff5fb8'],[.5,2.47,'#47e4ff'],[.2,2.13,'#b8ff4a']])f.part('seed',u,h,-.31,.028,.028,.028,c,0,0,true)
  // shell
  f.part('seed',-.24,H+.03,0,.055,.04,.055,'#ffb0d8')
  f.part('seed',.24,H+.03,0,.055,.04,.055,'#ffb0d8')
  f.part('box',0,H+.31,0,.72,.5,.28,'#ff8a66')
  f.part('half',0,H+.56,0,.72,.26,.28,'#ff9a78')
  f.part('box',0,H+.31,.141,.66,.46,.012,'#ff9378')              // faceplate
  f.part('box',-.365,H+.34,.02,.016,.26,.1,'#47e4ff',0,0,true)    // cyan side window
  f.part('box',0,H+.17,.152,.62,.15,.02,'#ff9a3c')                // orange control strip
  f.part('box',-.14,H+.17,.168,.12,.04,.02,'#9ee832')             // lime cross pad
  f.part('box',-.14,H+.17,.168,.04,.12,.02,'#9ee832')
  put('post',...f.at(.2,H+.17,.17),.062,.05,.062,'#2a5bff',qy(f.ry).multiply(qx(PI/2)))
  f.part('seed',-.29,H+.33,.15,.02,.02,.02,'#2a5bff')
  // pixel screen: black disc, iridescent rim, four chunky squares
  const sx=.06,sy=H+.55
  put('post',...f.at(sx,sy,.15),.22,.04,.22,'#0b0b12',qy(f.ry).multiply(qx(PI/2)))
  for(const [r,c] of [[.245,'#c9a2ff'],[.236,'#8fffe0'],[.227,'#ffb0e0']])f.part('band',sx,sy,.172,r,r,.03,c,0,0,true)
  for(const [i,c] of [[0,'#ff3fc8'],[1,'#ffd43a'],[2,'#35e8ff']])f.part('box',sx-.09+i*.06,sy,.18,.042,.042,.012,c,0,0,true)
  for(const [u,h,w,hh] of [[0,.025,.05,.008],[0,-.025,.05,.008],[-.025,0,.008,.05],[.025,0,.008,.05]])f.part('box',sx+.09+u*.85,sy+h*.85,.18,w*.85,hh*.85,.012,'#8a4dff',0,0,true)
  // the loop: pale clear tube, left end latched, right end free above and outside the empty socket
  for(const u of [-.2,.2])f.part('post',u,H+.77,0,.036,.05,.036,'#241528')
  const LP=[[-.2,H+.78],[-.3,H+.98],[-.18,H+1.2],[.08,H+1.27],[.3,H+1.15],[.44,H+1.0]]
  tube(LP.map(([u,h])=>f.at(u,h,0)),.022,'#b8f2ff',false,true)
  const cv=new T.CatmullRomCurve3(LP.map(([u,h])=>new T.Vector3(u,h,0)))
  for(const [t,c] of [[.5,'#ff4fb0'],[.65,'#ffd43a'],[.8,'#35e8ff']]){const p=cv.getPoint(t);f.part('seed',p.x,p.y,0,.075,.075,.075,c)}
  f.part('seed',.55,H+.94,0,.075,.075,.075,'#8a3dff')              // violet bead about to slide on
  f.part('box',.5,H+1.1,0,.012,.07,.012,'#ffd43a',0,.0,true)       // two small motion ticks
  f.part('box',.58,H+1.08,0,.012,.07,.012,'#ffd43a',-.5,0,true)
 }

 // =====================================================================================================
 // OPAL ATELIER JEWELRY SECTION (A1, level 2). Floor y 12.08, east aisle, facing west. Moved from Understone (3.0, 0, 61.0).
 // =====================================================================================================
 group('sound0')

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
   put('seed',ux,uy,uz,.13,.026,.1,COP,qy(f.ry-a).multiply(qz(.16)),0,0,false)
   put('seed',ux,uy+.012,uz,.12,.028,.092,IV,qy(f.ry-a).multiply(qz(.16)),0,0,false)
   const [lx,ly,lz]=f.at(.25*cos(a),T0+.08+.025,.25*sin(a))
   put('seed',lx,ly,lz,.03,.01,.02,LAMP[k],qy(f.ry-a),0,0,LAMP[k]==='#b56bff')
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
  put('post',w0[0],w0[1],w0[2],.016,.38,.016,'#d49060',qy(f.ry-wa).multiply(qz(PI/2)))   // brushed copper handle
  const ends=s=>f.at(cu+s*cos(wa),T0+.045,cv+s*sin(wa))
  for(const s of [-.1,.1]){const p=ends(s);put('post',p[0],p[1],p[2],.026,.02,.026,COP,qy(f.ry-wa).multiply(qz(PI/2)))}      // two flared collars
  {const p=ends(-.21);put('seed',p[0],p[1],p[2],.034,.016,.016,'#9b6bff',qy(f.ry-wa),0,0,true)}   // violet amethyst writing tip
  {const p=ends(.21);put('seed',p[0],p[1],p[2],.022,.022,.022,'#f6f0ea')}                         // white pearl eraser tip
 }
}
