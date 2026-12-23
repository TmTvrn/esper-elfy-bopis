// Echo Pulse and the Effects Dial: the ribbed shell, the effects display and the great alien drum.
import {cos,sin} from '../../core/scene-context.mjs'
import echoDrum from '../../../assets/logos/echopulse-drum.png?inline'
export function buildDrumShell(kit){
 const {frame,pt,face,join,turned,wire,gold,silver,inkPulse,brassPulse,ivoryPulse,sequence,press,enamel,iplate}=kit
 // artwork remains planar in the centre, inside the ribs.
 {
  const f=frame(-10,8.705,68.78,-1.95),tilt=1.106,disc=f.plane(0,0,0,tilt),P=disc.P
  const plum='#a04a5e',ruby='#ff6f61',rose='#ffb59a',mint='#26efdb'
  // twelve ribs: the edge scallops out and each rib stands proud
  const vinyl=(r,h,c)=>sequence(48,(i,a)=>{
   const b=Math.max(0,(r-.46)/.46),rib=Math.abs(cos(6*a)),R=r*(1+.09*b*rib)
   const col=c||(['#ffe3c2','#ffb59a','#ff8f7a'][Math.floor(i/4)%3])
   return pt(P(R*cos(a),R*sin(a),h+.07*b*rib),col,.62+.38*rib)
  })
  let prev=vinyl(.462,.004,brassPulse)
  for(const [r,h,c] of [[.49,.003,plum],[.529,.01],[.54,.008,plum],[.62,.01],[.628,.012,'#d9786a'],[.707,.008],[.716,.008,plum],[.816,.009],[.835,.007,'#c96a62'],[.869,.012],[.88,.018,ruby],[.912,.012,rose],[.919,-.021,ruby],[.91,-.053,'#780f37'],[.816,-.057,plum],[.18,-.063,'#8a3a52'],[.18,-.091,brassPulse],[.017,-.091,'#b0586a']]){
   const ring=vinyl(r,h,c)
   join(prev,ring);prev=ring
  }
  press(P,0,0,40,[[.493,.004,'#854320'],[.476,.023,'#ffd578'],[.451,.021,'#7e391f'],[0,.016,'#8a3a52']])
  iplate(f,disc,tilt,0,0,.026,.94,.94,echoDrum)
  for(const [x,y,c] of [[-.26,.015,'#ff8326'],[.171,.195,mint],[.095,-.21,'#ff70ed']]){
   press(P,x,y,10,[[.032,.026,c],[.023,.045,ivoryPulse],[0,.054,'#ffffff']])
  }
  wire([P(.69,.43,.1),P(.86,.52,.12),P(.95,.42,.12)],.03,gold)
  press(P,.95,.34,10,[[.12,.02,brassPulse],[.1,.08,brassPulse],[.06,.15,ivoryPulse],[0,.17,mint]])
  // The mounts seat on the back of the sloped shell.
  for(const [u,v] of [[0,0],[-.46,-.27],[.48,-.32]]){
   const [x,y,z]=f.at(u,0,v)
   turned(x,y,z,8,[[.046,.5*v,'#a54724'],[.037,.412,brassPulse],[.11,.431,'#9f4928'],[.105,.47,'#f9c675']])
  }
  for(const side of [-1,1]){
   const large=side<0,X=large?-11.03:-8.86,Z=large?68.99:68.72,Y=large?8.53:8.48
   const cab=frame(X,Y,Z,large?-1.79:-2.35),box=cab.plane(0,0,0,.29)
   const rot=large?-.135:-.175,S=large?1:.77
   const C=(x,y,z)=>box.P((x*cos(rot)-y*sin(rot))*S,(y*cos(rot)+x*sin(rot))*S,z*S)
   const axle=large?-.095:.09
   const [ax,,az]=cab.at(axle,0,-.055)
   turned(ax,Y,az,8,[[.102,.115,'#673044'],[.088,.198,'#ffd36b'],[.022,.211,'#843519'],[.022,9.12-Y,brassPulse],[.102,9.138-Y,'#ffbd57'],[.102,9.19-Y,'#773237']])
   wire([cab.at(-.17*side,0,-.1),f.at(.53*side,-.192,-.19),f.at(.3*side,0,-.07)],.046,gold)
   const records=large?[[.276,'#ff7120'],[.405,mint],[.504,ruby]]:[[.301,'#ff5122'],[.43,'#d153ff']]
   for(const [h,col] of records){
    const R=large?.183:.159
    turned(ax,Y+h,az,14,[[.039,.022,'#5e212d'],[.039,-.026,'#ffd591'],[.078,-.026,brassPulse],[R,-.019,col,.008],[R,.011,col],[R-.012,.024,'#ffe9a5'],[.039,.022,col]])
   }
   enamel(C,[[-.35,-.08],[-.37,.107],[-.253,.224],[.224,.23],[.34,.106],[.329,-.21],[-.228,-.224]],-.126,.072,'#53264b','#e78549')
   for(let i=0;i<4;i++){
    const y=-.093+i*.055
    wire([C(side*.324,y,-.11),C(side*.35,y,.044)],.013,gold)
   }
   if(large){
    for(const [x,y,r] of [[-.153,.068,.154],[.137,.052,.126]]){
     press(C,x,y,14,[[r,.072,inkPulse],[r,.114,'#ed9449'],[r*.89,.123,'#ffe592'],[r*.81,.108,'#093b59'],[r*.68,.113,mint],[r*.39,.082,'#067c89'],[r*.34,.127,'#082c40'],[0,.149,'#031832']])
     press(C,x-.017,y+.021,6,[[.015,.146,'#7eeaff'],[0,.153,ivoryPulse]])
    }
    // Wide scalloped piano grin with raised black accidentals.
    for(let i=0;i<7;i++){
     const x=(i-3)*.062,y=-.186+1.13*x*x
     const a=(u,v,c)=>pt(C(x+u,y+v+2*x*u,.098),c)
     face(a(-.03,0,'#ffba70'),a(.03,0,'#ffba70'),a(.028,.095,ivoryPulse),a(-.028,.095,ivoryPulse))
     if(i!==2&&i<6)wire([C(x+.03,y+.054,.111),C(x+.03,y+.098,.111)],.012,[inkPulse,inkPulse,'#492c41',inkPulse])
    }
   }else{
    press(C,-.035,-.047,14,[[.157,.072,inkPulse],[.165,.117,'#9b204b'],[.158,.18,'#fd4087'],[.128,.206,'#ff9eaf'],[.079,.16,'#fa1a77'],[.052,.084,'#650733'],[0,.08,'#280d35']])
    for(const s of [-1,1]){
     const x=-.035+s*.124
     wire([C(x-.085,.133,.093),C(x,.179,.109),C(x+.085,.14,.093)],.028,silver)
     press(C,x,.105,8,[[.038,.072,inkPulse],[.03,.119,brassPulse],[0,.126,'#ffffae']])
    }
   }
   for(const x of [-.251,.253])press(C,x,-.14,6,[[.019,.071,'#b9692d'],[0,.101,ivoryPulse]])
  }
 }
 // Turbine, nova, spiral, folding pod and the two wired demo variants.
 // The loose editions and the small reliefs on their matching cartons
}

export function buildEffectsDial(kit){
 const {put,sign,beam,frame,Y1,FL,tau,TAN,PINK,YEL,AQUA,VIO,WOOD,PAL8,cardBack,lightRing,iplate,PI}=kit
 // and a skin of flowing glass ribbons with waveform pulses and THREE touch centres (teal upper right, orange left, magenta lower right), each a
 // pearl bead in concentric rings. The head is the master's own drum art (384 px disc, logos/echopulse-drum.png); the rim, bead relief, lashing knots,
 // body and legs are modelled round it. The tap state is the same static rings of light, now rising from the teal touch centre.
 {
  const f=frame(-10.9,Y1,76.8,-PI/2)
  const TILT=-.5,R=.47,WOOD='#5a3016',COPPER='#b8702a',ROPE='#ead7a6'
  // touch centres in head-plane metres (a right, b up), measured on the master as fractions of the rim radius
  const TOUCH=[[.38*R,.45*R,'#aef8ff',AQUA],[-.59*R,.04*R,'#ffd2a0',TAN],[.21*R,-.46*R,'#ffb6ff',PINK]]
  // plinth: oatmeal, pale in grayscale, with a rainbow dash trim and a plain name plate
  f.part('box',0,.18,0,1.8,.36,1.0,'#e8d6b8')
  f.part('box',0,.05,0,1.86,.1,1.06,'#b79a74')
  f.part('box',0,.365,0,1.82,.03,1.02,'#f7ecd6')
  for(let i=0;i<9;i++)f.part('box',-.8+i*.2,.27,.501,.15,.035,.006,PAL8[i%8],0,0,true)
  sign('Echo Pulse',...f.at(0,.13,.502),1.0,.15,'#e8d6b8',f.ry,'#3a2858')
  // the hero drum: root legs, wood body, copper hoop, rope lashings, and the master's head art
  const h=f.plane(0,1.0,-.1,TILT)
  const lg=(u,v0)=>beam(f.at(u*1.25,.39,v0),h.P(u,-.34,-.1),.03,'#6b3b4f')
  lg(-.34,.12);lg(.34,.12)
  beam(f.at(0,.39,-.4),h.P(0,.05,-.16),.03,'#6b3b4f')
  h.p('post',0,0,-.08,R*.97,.16,R*.97,WOOD,0,false,PI/2)
  h.p('post',0,0,-.012,R*1.0,.04,R*1.0,COPPER,0,false,PI/2)
  for(let k=0;k<14;k++){
   const an=k*tau/14+.2
   h.p('stone',R*1.0*cos(an),R*1.0*sin(an),-.01,.022,.034,.02,ROPE,an)
  }
  iplate(f,h,TILT,0,0,.012,R*2,R*2,echoDrum)
  // three pearl beads, one in each touch centre, with a faint halo so the centres read at night and in grayscale
  for(const [a,b,pearl,col] of TOUCH){
   h.p('seed',a,b,.03,.034,.034,.026,pearl,0,true)
   lightRing(f,h,TILT,a,b,.016,.1,.005,col,.7)
  }
  // TAP state: a bright contact flare and two ripples on the teal touch centre, then five rings of light lifting off and widening, fading as they rise
  const [ta,tb]=TOUCH[0]
  h.p('seed',ta,tb,.05,.035,.035,.02,'#ffffff',0,true)
  lightRing(f,h,TILT,ta,tb,.022,.09,.008,'#ffffff',.95)
  lightRing(f,h,TILT,ta,tb,.022,.18,.007,'#fff6d6',.8)
  const RING=[[.07,.27,.018,AQUA,.95],[.2,.35,.015,'#7dffb0',.8],[.35,.43,.013,YEL,.62],[.53,.52,.011,PINK,.45],[.74,.61,.009,VIO,.3]]
  for(const [c,r,t,col,op] of RING)lightRing(f,h,TILT,ta,tb,c,r,t,col,op)
  // two idle stock-size drums on the plinth: no rings, so the tap reads as the event
  for(const u of [-.68,.68]){
   const m=f.plane(u,.38,.14,TILT),r=.16
   m.p('post',0,.17,-.05,r,.06,r,WOOD,0,false,PI/2)
   m.p('post',0,.17,-.012,r*1.03,.02,r*1.03,COPPER,0,false,PI/2)
   iplate(f,m,TILT,0,.17,.01,r*2,r*2,echoDrum)
   m.p('stone',0,.0,-.07,.2,.06,.1,'#6b3b4f')
  }
  // floor ripples: the tap travels into the room
  for(const [r,c] of [[1.3,'#f3b5d3'],[1.6,'#a9e6ef']])put('band',-10.9,FL+.012,76.8-.2,r,r,.12,c,PI/2)
 }

 {
  const f=frame(-9.7,Y1,70,PI/2),at=(x,y,z)=>f.at(x,y,.35+z)
  cardBack((k,x,y,z,w,h,d,c,tilt=0,lit=false)=>f.part(k,x,y,.35+z,w,h,d,c,0,tilt,lit),at,at,1.1,.86,1.79,0)
  f.part('box',0,.44,.405,.96,.56,.02,'#5a1b52');for(const s of [-1,1])f.part('box',s*.3,.44,.42,.05,.5,.02,'#ffb533',s*.5)
  const g=frame(-8.2,Y1,70,PI/2),pl=g.plane(0,.67,.1575,.12)
  cardBack((k,x,y,z,w,h,d,c,tilt=0,lit=false)=>pl.p(k,x,y,z,w,h,d,c,0,lit,tilt),pl.P,pl.P,.78,.03,.79,1)
  g.part('box',0,.33,.285,.68,.42,.02,'#0f4a55');for(const s of [-1,1])g.part('box',s*.2,.33,.3,.045,.38,.02,'#ff8a3c',s*.5)
 }
}

export function buildEchoPulseDrum(kit){
 const {sign,frame,Y1,LIME,COB,TAN,PINK,YEL,AQUA,CORAL,spiralInk,turned,wire,gold,silver,inkPulse,brassPulse,sequence,press,sampleShelf,tplate,PI}=kit
 {
  const f=frame(-8.2,Y1,70.0,-PI/2)
  const CH='#1b1d28',GL='#bfe6f2',STEEL='#c9cfd8',PEARL='#f1ecf7',DARK='#2c2e40'
  sampleShelf(f,.8,.62,.55)
  f.part('box',0,.635,0,.82,.03,.57,'#f6f2fa')
  sign('Effects Dial',...f.at(.113,.514,.287),.453,.078,'#e1dcec',f.ry,'#232634')
  f.part('box',0,.655,-.17,.5,.03,.16,'#9d98b4')
  const TL=-.12,pl=f.plane(0,.67,-.14,TL)
  // the hanging card, its sound-wave shoulder and hang slot
  pl.p('box',0,.4,0,.78,.8,.035,CH)
  const WAVE=[.04,.1,.05,.14,.08,.03,.09,.15,.06,.11,.04]
  WAVE.forEach((hh,i)=>{
   const u=-.45+i*.09
   if(Math.abs(u)>.41)return
   pl.p('box',u,.8+hh/2,0,.09,hh,.035,CH)
   pl.p('box',u,.8+hh+.004,.012,.09,.01,.012,u<0?COB:TAN,0,true)
  })
  pl.p('box',0,.86,.02,.16,.035,.012,'#4a4560')
  tplate(f,pl,TL,0,.72,.0195,.7,.14,'dial-head',(a,cw,ch)=>{
   a.fillStyle=CH;a.fillRect(0,0,cw,ch)
   spiralInk(a,ch*.52,ch*.5,ch*.34,ch*.075)
   a.fillStyle='#fff2ce';a.font=`900 ${Math.round(ch*.57)}px sans-serif`;a.textAlign='left';a.textBaseline='middle'
   a.fillText('EFFECTS DIAL',ch*1.05,ch*.52,cw-ch*1.15)
  })
  tplate(f,pl,TL,0,.05,.0195,.5,.06,'dial-foot',(a,cw,ch)=>{
   a.fillStyle=CH;a.fillRect(0,0,cw,ch)
   a.fillStyle='#aeb6c4';a.font=`700 ${Math.round(ch*.62)}px sans-serif`;a.textAlign='center';a.textBaseline='middle'
   a.fillText('E C H O   M I X',cw/2,ch*.54,cw*.9)
  })
  // clear blister: two cavities, one for the device and one for the cable
  for(const [b0,b1] of [[.34,.58],[.09,.3]])for(const [a,b,w,hh] of [[0,b0,.72,.02],[0,b1,.72,.02],[-.36,(b0+b1)/2,.02,b1-b0],[.36,(b0+b1)/2,.02,b1-b0]])pl.p('box',a,b,.03,w,hh,.03,GL)
  // the device, kept whole: pearl slab with rounded ends, dark control panel, knurled dial, three bars, display, power ring
  const B=.46
  pl.p('box',0,B,.04,.56,.17,.05,PEARL)
  for(const s of [-1,1])pl.p('post',s*.28,B,.04,.085,.05,.085,PEARL,0,false,PI/2)
  pl.p('box',-.14,B,.067,.27,.15,.01,DARK)
  for(const k of [-1,0,1])pl.p('box',-.235,B+k*.042,.075,.065,.014,.008,COB,0,true)
  pl.p('post',-.12,B,.082,.066,.025,.066,STEEL,0,false,PI/2)
  press(pl.P,-.12,B,16,[[.078,.073,AQUA],[.07,.09,['#242340','#b5aed0']],[.06,.101,['#545371','#dfedff','#8a8ea6','#fdf7ef']],[0,.103,'#dddfee']])
  pl.p('box',-.12,B+.03,.106,.008,.03,.006,TAN,0,true)
  pl.p('box',.1,B+.01,.067,.15,.095,.008,'#232536')
  for(const k of [-1,0,1])pl.p('box',.075,B+.01+k*.028,.074,.07,.013,.006,COB,0,true)
  for(const k of [-.5,.5])pl.p('box',.145,B+.01+k*.03,.074,.04,.013,.006,TAN,0,true)
  pl.p('post',.225,B+.01,.07,.036,.012,.036,DARK,0,false,PI/2)
  press(pl.P,.225,B+.01,12,[[.039,.078,TAN],[.031,.079,YEL],[.026,.079,'#242037'],[0,.079,DARK]])
  // the flowing light pipe that crosses the slab: cobalt, then tangerine
  const SP=[[-.01,.51],[.01,.49],[.04,.44],[.09,.405],[.16,.395],[.22,.4],[.26,.39]]
  wire(SP.slice(0,4).map(([a,b])=>pl.P(a,b,.084)),.012,[COB,AQUA,COB,COB])
  wire(SP.slice(3).map(([a,b])=>pl.P(a,b,.084)),.012,[TAN,YEL,TAN,TAN])
  // the cable in its own cavity, ending in a ringed plug
  const CB=[[-.22,.12],[-.31,.17],[-.31,.25],[-.2,.28],[-.06,.2],[.04,.13],[.14,.16],[.2,.2]]
  pl.p('box',0,.198,.03,.698,.179,.011,'#0d1230')
  wire(CB.map(([a,b])=>pl.P(a,b,.054)),.012,['#2f7059',LIME,'#dfff99','#92dd2f'])
  const scope=sequence(19,i=>pl.P(-.3+i*.027,.197+.028*sin(i*1.42)*(.6+.4*cos(i*.6)),.069))
  wire(scope,.008,['#20bbde','#acfffc','#33fff6'])
  pl.p('post',.26,.2,.05,.034,.1,.034,'#4a4668',PI/2)
  pl.p('post',.225,.2,.05,.038,.012,.038,'#aeb6c4',PI/2)
  pl.p('post',.3,.2,.05,.04,.012,.04,LIME,PI/2,true)
  // A sprung one-footed partner squashes the red button on the demo ledge.
  const push=f.at(-.252,.65,.145)
  turned(...push,12,[[.078,0,inkPulse],[.08,.024,'#84432e'],[.066,.033,brassPulse],[.052,.038,'#fe262d'],[.055,.075,'#ff3349'],[.044,.083,'#ff7969'],[0,.084,'#ffcdc1']])
  const sprite=frame(...push,-2.32),S=sprite.at
  const helix=sequence(19,i=>S(-.051*i/18+.032*cos(i*PI/3),.084+i*.009,.032*sin(i*PI/3)))
  wire(helix,.011,silver)
  sprite.part('stone',0,.096,0,.053,.02,.043,'#aa78ef')
  turned(...S(-.058,.32,0),9,[[0,-.099,'#443584'],[.071,-.074,'#7049af'],[.103,-.012,'#ac77fd'],[.1,.046,'#dba0ff'],[.056,.09,'#fec3ff'],[0,.1,'#fff6ff']])
  for(const i of [-1,1]){
   const x=-.058+i*.038
   wire([S(x,.38,.015),S(x+i*.038,.437+i*.021,.018)],.008,gold)
   sprite.part('stone',x+i*.038,.437+i*.021,.018,.016,.021,.016,PINK,0,0,true)
   wire([S(x-.019,.338,.098),S(x,.359,.102),S(x+.018,.339,.098)],.008,[inkPulse,inkPulse,inkPulse])
  }
  press(S,-.058,.298,9,[[.035,.092,inkPulse],[.03,.1,'#300837'],[0,.103,'#990f46']])
  sprite.part('stone',-.055,.28,.107,.024,.011,.006,CORAL,0,0,true)
  f.part('box',.27,.66,.18,.11,.022,.068,'#3a2748')
  for(const [du,c] of [[-.028,AQUA],[.028,TAN]]){
   f.part('post',.27+du,.702,.18,.019,.064,.019,c,0,0,true)
   f.part('post',.27+du,.74,.18,.021,.014,.021,'#e6a444')
  }
 }

 // =====================================================================================================
}
