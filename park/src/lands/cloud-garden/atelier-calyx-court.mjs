// The rug, turntable dais, chandelier and hanging sign of the Calyx Orbit demo beside the jewelry counter.
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {GOLD,GOLD2,PLUM2,CREAM,ICE,WARM} from './atelier-palette.mjs'

const PI=Math.PI
export function buildCalyxCourt(FY,frame){
 const {put,sign,group,beam}=ctx
  const DX=37.0,DZ=31.7,DH=.14,CY=15.35,CEIL=17.15
  const PINK='#ff8fd0',LILAC='#d9c2ff',ROSE='#ffc2e8'
  // rug under the court, x 33.55..39.1 (west end now under Aster and the Core Pulse counter, east end at the jewelry counter front), z 29.9..33.6
  put('box',36.325,FY+.01,31.75,5.55,.02,3.7,GOLD2)
  put('box',36.325,FY+.011,31.75,5.47,.02,3.62,PLUM2)
  put('box',36.325,FY+.012,31.75,5.3,.02,3.45,'#5a3a86')
  // runway lights: a ring of lit beads inlaid in the rug round the dais
  for(let k=0;k<28;k++){const a=k*PI/14;put('post',DX+1.04*cos(a),FY+.03,DZ+1.04*sin(a),.045,.012,.045,k%2?ROSE:WARM,0,0,0,true)}
  // turntable dais, 0.14 m high and 1.8 m across, with a lit gold top rim, a lit pink foot ring and marquee bulbs round the side
  put('post',DX,FY+DH/2,DZ,.9,DH,.9,PLUM2)
  put('post',DX,FY+DH+.006,DZ,.87,.012,.87,CREAM)
  put('band',DX,FY+DH,DZ,.9,.9,.9,'#ffd98a',PI/2,0,0,true)
  put('band',DX,FY+.03,DZ,.91,.91,.91,PINK,PI/2,0,0,true)
  for(let k=0;k<24;k++){const a=k*PI/12;put('seed',DX+.915*cos(a),FY+.085,DZ+.915*sin(a),.022,.022,.022,k%3?WARM:'#ffffff',0,0,0,true)}
  // Plume Shard pad: the spinner stands on a small lit round pad, the south bookend of the counter (spinner centre 39.4, 28.3)
  put('post',39.4,FY+.025,28.3,.6,.05,.6,PLUM2)
  put('post',39.4,FY+.052,28.3,.56,.012,.56,CREAM)
  put('band',39.4,FY+.05,28.3,.6,.6,.6,'#ffd98a',PI/2,0,0,true)
  put('band',39.4,FY+.012,28.3,.605,.605,.605,GOLD2,PI/2,0,0,false)            // low brass chamfer ring echoing the dais
  // crystal chandelier over the dais: two gold rings, 32 hanging crystals and a tall crown crystal, hung from the ceiling on three strands
  put('post',DX,CEIL-.03,DZ,.2,.06,.2,GOLD)
  put('band',DX,CY,DZ,1.1,1.1,1.1,GOLD,PI/2,0,0,false)
  put('band',DX,CY+.3,DZ,.55,.55,.55,GOLD,PI/2,0,0,false)
  for(const a of [PI/2,PI/2+2*PI/3,PI/2+4*PI/3]){
   beam([DX,CEIL-.05,DZ],[DX+1.1*cos(a),CY,DZ+1.1*sin(a)],.012,GOLD)
   beam([DX+1.1*cos(a),CY,DZ+1.1*sin(a)],[DX+.55*cos(a),CY+.3,DZ+.55*sin(a)],.008,GOLD)
  }
  const HUE=[ICE,WARM,ROSE,LILAC]
  for(let k=0;k<22;k++){
   const a=k*2*PI/22,x=DX+1.1*cos(a),z=DZ+1.1*sin(a),L=.2+.09*(k%3)
   beam([x,CY,z],[x,CY-L,z],.004,GOLD)
   put('stone',x,CY-L-.07,z,.05,.1,.05,HUE[k%4],0,a,0,true)
   if(k%2)put('seed',x,CY+.03,z,.022,.022,.022,'#ffffff',0,0,0,true)
  }
  for(let k=0;k<10;k++){
   const a=k*PI/5+.3,x=DX+.55*cos(a),z=DZ+.55*sin(a),L=.16+.06*(k%2)
   beam([x,CY+.3,z],[x,CY+.3-L,z],.004,GOLD)
   put('stone',x,CY+.3-L-.06,z,.04,.08,.04,HUE[(k+1)%4],0,a,0,true)
  }
  beam([DX,CEIL-.05,DZ],[DX,CY+.05,DZ],.012,GOLD)
  put('stone',DX,CY-.12,DZ,.13,.3,.13,'#ffffff',0,0,0,true)
  for(let k=0;k<6;k++){const a=k*PI/3,x=DX+.24*cos(a),z=DZ+.24*sin(a);put('stone',x,CY-.02-(k%2)*.06,z,.04,.1,.04,HUE[k%4],0,a,0,true)}
  // hanging sign over the south side of the court, two faces, on two gold rods with sculpted tapered collars
  // (jewelry3: widened to 3.4 m and centred on x 36.1 so it spans the Core Pulse counter and the Calyx dais)
  const SX=37.95
  for(const [ry,dz] of [[0,0],[PI,.02]])sign('Jewelry & Wands',SX,FY+2.2,30.2+dz,2.44,.5,'#2a1540',ry,'#ffd98a')
  for(const u of [-1.1,1.1]){
   beam([SX+u,FY+2.45,30.2],[SX+u,CEIL-.05,30.2],.01,GOLD)
   put('flute',SX+u,CEIL-.11,30.2,.032,.12,.032,GOLD2,0,0,PI)                 // tapered ceiling bell collar
   put('flute',SX+u,FY+2.52,30.2,.024,.09,.024,GOLD2)                         // tapered lower rod socket
  }
  put('box',SX,FY+2.47,30.2,2.52,.04,.06,GOLD)
  for(const s of [-1,1])put('seed',SX+s*1.27,FY+2.47,30.2,.032,.032,.032,GOLD2)
  // crystal mobile over the wand pair (jewelry3): a smaller sister of the chandelier at (34.65, 31.75), same height, with a lit crown drop,
  // and two garlands of lit beads that swag between the two rings, so Calyx, Core Pulse and Aster read as one lit canopy
  const MX=34.65,MZ=31.75,MR=.62
  put('post',MX,CEIL-.03,MZ,.14,.06,.14,GOLD)
  put('band',MX,CY,MZ,MR,MR,MR,GOLD,PI/2,0,0,false)
  put('band',MX,CY+.22,MZ,.3,.3,.3,GOLD,PI/2,0,0,false)
  for(const a of [PI/2,PI/2+2*PI/3,PI/2+4*PI/3]){
   beam([MX,CEIL-.05,MZ],[MX+MR*cos(a),CY,MZ+MR*sin(a)],.01,GOLD)
   beam([MX+MR*cos(a),CY,MZ+MR*sin(a)],[MX+.3*cos(a),CY+.22,MZ+.3*sin(a)],.007,GOLD)
  }
  beam([MX,CEIL-.05,MZ],[MX,CY+.25,MZ],.01,GOLD)
  for(let k=0;k<16;k++){
   const a=k*PI/8,x=MX+MR*cos(a),z=MZ+MR*sin(a),L=.16+.08*(k%3)
   beam([x,CY,z],[x,CY-L,z],.004,GOLD)
   put('stone',x,CY-L-.06,z,.04,.09,.04,HUE[k%4],0,a,0,true)
  }
  put('stone',MX,CY-.12,MZ,.1,.26,.1,'#ffffff',0,0,0,true)
  for(const [ma,ca] of [[.55,PI-.5],[-.55,PI+.5]]){
   const A=[MX+MR*cos(ma),CY,MZ+MR*sin(ma)],B=[DX+1.1*cos(ca),CY,DZ+1.1*sin(ca)]
   for(let k=1;k<12;k++){
    const t=k/12,sag=.16*sin(t*PI)
    put('seed',A[0]+(B[0]-A[0])*t,CY-sag,A[2]+(B[2]-A[2])*t,.024,.024,.024,k%3===0?'#ffffff':k%3===1?WARM:ROSE,0,0,0,true)
   }
  }
  // ---------------------------------------------------------------------------------------------------------------------
  // ECLIPSE ATELIER alcove (Products #368 keep; #369 poster retired; Steven: the cloak goes with the wands and wearable accessories go in jewelry).
  // After #368: an ivory hooded cloak, no wearer, hung on a slim open brass crescent from two near-invisible lines in a black arched alcove, three thin
  // hoops on the back wall (one large warm-white lit ring round two gold ones, one a smoked mirror), on a shallow dark stone plinth lettered ECLIPSE
  // ATELIER. Free-standing, facing north to the north aisle, backed on the blinkcase: centre (32.6, 32.0), x 31.8..33.4, z 31.98..32.67, 1.4 m of
  // aisle left to the north run. Accessories (jewelry): fan clasp, eclipse hoop pendant and crescent pin, on a velvet tray on the plinth at 2x.
  // ---------------------------------------------------------------------------------------------------------------------
  {
   const e=frame(32.6,FY,32.0,PI/2),OAK2='#1a1511',INK='#0b0a0d',STONE='#1a191e',STONE2='#2b2931',IVORY='#efe8d6',IVORY2='#e3dac4',BRASS='#d8b46a'
   for(const u of [-.8,.8])e.part('box',u,1.05,.1,.14,2.1,.3,OAK2)                         // oak jambs and arched header
   e.part('half',0,2.1,.1,1.74,.82,.3,OAK2)
   e.part('box',0,1.05,.0,1.5,2.1,.05,INK)                                                // black back wall and arch
   e.part('half',0,2.1,.02,1.5,.7,.05,INK)
   e.part('box',0,.14,.34,1.6,.28,.6,STONE)                                                // shallow dark stone plinth
   e.part('box',0,.285,.34,1.62,.025,.62,STONE2)
   sign('Eclipse Atelier',...e.at(0,.14,.645),1.1,.17,STONE,e.ry,BRASS)
   // three hoops: one large lit warm-white ring embracing two gold ones, the right a smoked fitting mirror
   e.part('band',0,1.72,.07,.58,.58,.6,'#fff0c8',0,0,true)
   e.part('band',-.32,1.6,.075,.34,.34,.5,BRASS)
   e.part('band',.32,1.6,.075,.34,.34,.5,BRASS)
   e.part('post',.32,1.6,.06,.33,.012,.33,'#23242d',0,PI/2)
   e.part('seed',.34,1.62,.075,.11,.2,.012,'#b8b2a6',-.5,0,false)                          // a sliver of the cloak back in the mirror
   // slim open brass crescent hanger on two near-invisible lines
   e.part('band',0,1.98,.24,.27,.27,.35,BRASS)
   for(const u of [-.26,.26])beam(e.at(u,1.98,.24),e.at(u*.9,2.7,.24),.0035,'#d9d2c0')
   // the cloak: hood turned right with a pale inner fold, tall crown, sweeping asymmetric bell hem, pearl satin flash in the open front
   e.part('seed',.04,1.84,.26,.22,.31,.21,IVORY)                                            // hood
   e.part('seed',.12,1.83,.36,.1,.2,.07,'#2c2a2e')                                          // hollow opening
   e.part('seed',.12,1.84,.34,.12,.22,.06,IVORY2)
   e.part('seed',0,1.55,.24,.36,.17,.23,IVORY)                                              // shoulders
   e.part('flute',.03,.98,.24,.52,1.3,.34,IVORY)                                            // main bell
   e.part('flute',-.2,.66,.26,.5,.78,.3,IVORY2,.2)                                          // sweeping low hem on the left (viewer's right)
   e.part('flute',.14,.9,.3,.3,1.0,.16,IVORY,-.05)
   e.part('tri',.14,.95,.42,.12,.9,.02,'#f8f1e2',0,0,false)                                 // pearl satin flash
   for(const u of [-.22,-.08,.2])e.part('box',u,.95,.46+Math.abs(u)*.1,.012,1.0,.02,'#d8cfb8')   // deep rolling pleats
   e.part('half',-.02,1.5,.43,.17,.12,.025,'#10302f')                                       // fan clasp: teal-black vanes round a rose jewel on a gold hook
   e.part('seed',-.02,1.5,.46,.025,.025,.02,'#ff8fb0',0,0,true)
   e.part('box',.06,1.5,.45,.12,.012,.012,GOLD)
   // accessories on a brass-beveled velvet tray with angled contrast risers and tapered stand (jewelry at 2x): fan clasp | eclipse hoop pendant | crescent pin
   e.part('box',0,.308,.36,1.34,.016,.46,BRASS)                                             // brass outer bevel frame
   e.part('box',0,.316,.36,1.28,.02,.4,'#1b1830')                                           // deep indigo-velvet tray
   for(const sv of [-1,1])e.part('box',0,.327,.36+sv*.215,1.34,.014,.022,GOLD2)             // front/back gallery lips
   for(const su of [-1,1])e.part('box',su*.655,.327,.36,.022,.014,.42,GOLD2)                // left/right gallery lips
   // 1. Fan clasp on angled ivory-linen velvet wedge easel (high contrast behind dark teal-black vanes)
   e.part('flute',-.42,.385,.41,.011,.125,.011,GOLD2,0,.35)                                 // tapered brass easel prop
   const e1=e.plane(-.42,.395,.47,-.62)
   e1.p('box',0,0,0,.28,.19,.014,BRASS); e1.p('box',0,0,.008,.25,.16,.012,IVORY)
   e1.p('post',0,-.01,.02,.01,.016,.01,GOLD2,0,false,PI/2)                                  // physical brass standoff peg
   e1.p('half',0,-.06,.032,.19,.13,.028,'#10302f')
   e1.p('seed',0,-.015,.046,.028,.028,.022,'#ff8fb0',0,true)
   e1.p('box',.055,-.02,.04,.13,.014,.014,GOLD)
   // 2. Eclipse hoop pendant on sculpted tapered brass necklace stand with angled plum contrast card
   e.part('post',0,.332,.495,.058,.016,.058,GOLD2)
   e.part('flute',0,.435,.495,.015,.195,.015,GOLD)                                          // tapered brass riser stem
   e.part('box',0,.535,.495,.1,.012,.012,BRASS)
   const e2=e.plane(0,.495,.46,-.16)
   e2.p('box',0,0,0,.25,.18,.01,BRASS); e2.p('box',0,0,.006,.225,.155,.008,'#e5d6b6'); e2.p('box',0,0,.011,.205,.135,.01,'#24143c')
   e.part('band',0,.505,.515,.105,.105,.5,'#fff0c8',0,0,true)
   e.part('band',-.065,.485,.52,.068,.068,.5,BRASS); e.part('band',.065,.485,.52,.068,.068,.5,BRASS)
   // 3. Crescent pin on angled plum velvet pin card with champagne bevel and physical standoffs
   e.part('flute',.42,.385,.41,.011,.125,.011,GOLD2,0,.35)                                  // tapered brass easel prop
   const e3=e.plane(.42,.395,.47,-.62)
   e3.p('box',0,0,0,.26,.19,.014,BRASS); e3.p('box',0,0,.007,.23,.16,.01,'#e5d6b6'); e3.p('box',0,0,.012,.205,.135,.012,'#1b1830')
   e3.p('post',-.025,0,.024,.007,.018,.007,GOLD2,0,false,PI/2)                              // physical brass standoff
   e3.p('band',-.01,0,.038,.085,.085,.6,BRASS)
   e3.p('post',.025,0,.042,.075,.022,.075,'#1b1830',0,false,PI/2)                           // crescent pin velvet bite
   // night: a warm-white wash on the plinth and wall from the lit hoop
   const pe=new T.PointLight('#ffe7c2',3,4,2);pe.position.copy(V(32.6,FY+1.7,32.6));group('night2');ctx.groups.night2.add(pe);group('jewelry2')
  }
  // night: a lilac-pink pool on the rug, an ice pool at the spinner pad and one soft light inside the chandelier
  group('night2')
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const a2=cv.getContext('2d'),gr=a2.createRadialGradient(64,64,0,64,64,64)
  gr.addColorStop(0,'rgba(255,170,230,0.7)');gr.addColorStop(.5,'rgba(215,160,255,0.3)');gr.addColorStop(1,'rgba(200,150,255,0)')
  a2.fillStyle=gr;a2.fillRect(0,0,128,128)
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
  const pm=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
  const disc=new T.CircleGeometry(1,24)
  for(const [x,z,r] of [[DX+.4,DZ,2.2],[39.4,28.3,1.3]]){
   const m=new T.Mesh(disc,pm);m.rotation.x=-PI/2;m.position.copy(V(x,FY+.06,z));m.scale.setScalar(r);ctx.groups.night2.add(m)
  }
  const pl=new T.PointLight('#ffe0f5',9,8,2);pl.position.copy(V(DX,CY-.5,DZ));ctx.groups.night2.add(pl)
  const pl2=new T.PointLight('#d4efff',4,4.5,2);pl2.position.copy(V(38.9,FY+2.4,28.3));ctx.groups.night2.add(pl2)
  const pl3=new T.PointLight('#ffeaf8',6,5,2);pl3.position.copy(V(MX,CY-.45,MZ));ctx.groups.night2.add(pl3)
  // sparkle: 46 star glints (three crossed lit bars) drifting through the court, seeded so every build is the same; night only
  {
   let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647)
   const SP=['#ffffff',WARM,ROSE,ICE,LILAC]
   for(let k=0;k<46;k++){
    const x=33.7+rnd()*5.2,z=29.85+rnd()*3.6,y=FY+1.1+rnd()*2.3,r=.022+.02*rnd(),c=SP[k%5]
    if(x>38.9&&z<33.4)continue
    put('box',x,y,z,r*2.6,r*.3,r*.3,c,0,0,0,true);put('box',x,y,z,r*.3,r*2.6,r*.3,c,0,0,0,true);put('box',x,y,z,r*.3,r*.3,r*2.6,c,0,0,0,true)
    put('seed',x,y,z,r*.55,r*.55,r*.55,'#ffffff',0,0,0,true)
   }
   // a few more at the rug level, glinting among the runway beads
   for(let k=0;k<14;k++){const a=rnd()*2*PI,rr=1.2+rnd()*.9;put('seed',DX+rr*cos(a),FY+.05+rnd()*.12,DZ+rr*sin(a),.02,.02,.02,k%2?ROSE:'#ffffff',0,0,0,true)}
  }
  group('jewelry2')
}
