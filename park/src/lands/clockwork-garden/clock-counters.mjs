// The counter displays, boxed figures, marble cubbies and nameplate of the Clock Garden.
import * as T from 'three'
import windwonder from '../../../../art-source/shelf-atlas/display-lab/prints/logos/windwonder.webp?inline'
import falls from '../../../../art-source/shelf-atlas/display-lab/prints/logos/marble-falls.webp?inline'
import {V,cos,sin} from '../../core/scene-context.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
export function buildClockCounters(kit){
 const {brassLip,aura,quad,lathe,line,rod,blade,gem,block,foot,hoop,face,dial,key,orb,escWheel,brassKey,shadowPatch,jewel,ring,PI,BR,BR2,TIM2,TEAL,CORAL,Y,add,TAU,ink,gold,hot,ivory,wine,jade,plus,polar,sample}=kit
 function label(tex,w,h,x,y,z,name){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.05}))
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  m.position.copy(V(x,Y(y),z));m.rotation.y=PI/2;m.name=name
  add('clock1',m)
 }
 const logo=url=>new T.TextureLoader().load(url,requestRedraw)
 // L3/I. Fittings owns the stock, central clock standard and 400 mm shelf.
 {
  const z=47.32,x=-30.75
  block(x,.96,z,.932,.086,2.03,'#227d80')
  block(x,1.005,z,.914,.014,2.015,'#81e4c3')
  block(x,.269,z,.86,.201,1.906,'#572138')
  block(x,.207,z,.876,.019,1.925,'#c86239')
  // The Turning Tree retail carton already stands on the far corner of
  // the top. Wrap its three exposed faces and give it a punched gold sprig.
  shadowPatch([-31.047,1.015,46.57],.19,.24,'#1c4f4c')
  block(-31.047,1.204,46.57,.303,.391,.397,'#12635c')
  for(const h of [1.038,1.356,1.39])block(-31.047,h,46.57,.308,.015,.403,hot)
  for(const side of [-1,1])block(-31.047,1.207,46.57+.179*side,.31,.326,.021,'#e79934')
  for(const g of [face([-30.884,1.18,46.57]),dial([-31.047,1.18,46.357])]){
   const normal=g(0,0,1).map((v,i)=>v-g(0,0)[i])
   rod(g(0,-.099),g(0,.077),.011,gold)
   for(const s of [-1,0,1])blade(g(0,-.026),g(.11*s,.118-.06*Math.abs(s)),.043,s===0?hot:'#8dff9a',normal)
  }
  for(const [h,b,d,c] of [[.104,.055,.894,hot],[.156,.049,.916,wine],[.392,.041,.91,gold],[.899,.079,.944,wine],[.952,.03,.953,gold],[.995,.013,.946,hot]]){
   for(const s of [-1,1]){
    if(c===wine){block(x+s*d*.5,h,z,.021,b,2.035,c);block(x,h,z+1.01*s,d,b,.02,c)}
    else{brassLip.rail(x+s*d*.5,h,z,.021,b,2.035);brassLip.rail(x,h,z+1.01*s,d,b,.02)}
   }
  }
  for(const s of [-1,1])for(const t of [-1,1]){
   block(x+.429*s,.531,z+.962*t,.059,.77,.079,'#55233b')
   for(const h of [.209,.812])block(x+.429*s,h,z+.962*t,.073,.056,.104,gold)
  }
  label(logo(windwonder),1.168,.389,-30.249,.891,z,'Windwonder')
  // Each boxed figure occupies a different window with an individualized silhouette:
  // 0: Emerald Surveyor Bot, 1: Crimson Pagoda Bell Automaton, 2: Cobalt Tripod Observatory Bot.
  for(let i=0;i<3;i++){
   const zz=z+.566*(i-1),c=['#0fa286','#dd3f35','#525be1'][i]
   const f=face([-30.435,.43,zz])
   block(-30.607,.63,zz,.21,.424,.525,c)
   block(-30.495,.63,zz,.021,.359,.443,ink)
   for(const s of [-1,1]){
    block(-30.409,.63,zz+.242*s,.18,.423,.045,c)
    block(-30.316,.63,zz+.224*s,.016,.43,.012,hot)
    block(-30.403,.632+.193*s,zz,.18,.038,.526,c)
    block(-30.311,.632+.193*s,zz,.009,.012,.481,hot)
    blade(f(.223*s,.381,.126),f(.109*s,.376,.126),.024,hot)
    blade(f(.215*s,.04,.124),f(.14*s,.045,.124),.018,gold)
   }
   hoop((u,v)=>f(u,v+.24,.118),.185,.014,gold,12,.15,PI-.15)
   shadowPatch([-30.41,.461,zz],.075,.11,'#140b1d')
   if(i===0){
    // Emerald Surveyor Bot: plump dome torso, top antenna finial, twin wide eyes, splayed brass feet & right-side key
    lathe(f(-.02,.02),[[.065,.045],[.095,.108,'#2be3b8'],[.155,.118,'#3aedbe'],[.208,.092,gold],[.242,.056,hot],[.265,0,gold]],9)
    rod(f(-.02,.26),f(-.02,.328),.011,hot);jewel(f(-.02,.338),.024,ivory)
    ring(f(-.02,.155),.121,.015,hot,12)
    for(const s of [-1,1]){
     rod(f(-.02+.055*s,.038),f(-.02+.064*s,.112),.013,gold)
     gem(f(-.02+.058*s,.036),.042,.022,.042,hot)
     rod(f(-.02+.105*s,.168),f(-.02+.152*s,.128,.025),.011,gold)
     jewel(f(-.02+.158*s,.124,.028),.022,hot)
     jewel(f(-.02+.042*s,.184,.095),.024,ivory);jewel(f(-.02+.042*s,.184,.114),.011,ink)
    }
    brassKey((u,v,d=0)=>f(.13+u,.22+v,.03+d),.042,-.18)
   }else if(i===1){
    // Crimson Pagoda Bell Automaton: tall stepped red cone bell, golden porthole eye, pointed spire finial & key
    lathe(f(-.02,.02),[[.042,.118,gold],[.065,.112,'#f2433c'],[.135,.094,'#ff5648'],[.152,.102,hot],[.228,.062,'#dd3530'],[.252,.068,gold],[.308,.024,hot],[.342,0,ivory]],9)
    for(const s of [-1,1])gem(f(-.02+.062*s,.036),.032,.024,.034,hot)
    const ph=(u,v,d=0)=>f(-.02+u,.162+v,.088+d)
    hoop(ph,.044,.014,hot,10);hoop((u,v)=>ph(u,v,-.004),.034,.032,ink,10)
    jewel(ph(.006,.008,.01),.015,ivory)
    brassKey((u,v,d=0)=>f(.125+u,.225+v,.035+d),.043,.15)
   }else{
    // Cobalt Tripod Observatory Bot: fluted saucer parasol skirt, 3 spring tripod legs, big twin brass owl goggles
    lathe(f(-.02,.02),[[.115,.134,hot],[.132,.138,'#7b74f0'],[.182,.102,'#9c93ff'],[.218,.048,gold],[.232,0,hot]],10)
    for(let k=0;k<3;k++){
     const a=k*TAU/3+.3,lx=-.02+.082*cos(a),ld=.058*sin(a)
     line(sample(14,t=>f(lx+.012*cos(t*TAU*3),.035+.10*t,ld+.012*sin(t*TAU*3))),.009,gold)
     gem(f(lx,.034,ld),.028,.02,.028,hot)
    }
    for(const s of [-1,1]){
     const g=(u,v,d=0)=>f(-.02+.054*s+u,.268+v,.058+d)
     hoop(g,.046,.042,hot,10);hoop((u,v)=>g(u,v,.006),.031,.03,ivory,8)
     jewel(g(0,0,.014),.013,ink)
    }
    brassKey((u,v,d=0)=>f(.132+u,.24+v,.032+d),.044,-.28)
   }
  }
  // Side escapement serves as the clock medallion viewed from the entrance, framed in an ornate brass bezel plaque.
  const end=dial([x,.592,46.29])
  quad(end(-.38,-.34,-.012),end(.38,-.34,-.012),end(.38,.32,-.012),end(-.38,.32,-.012),'#3a1936',.85,.85,1.05,1.05)
  for(const [a,b] of [[[-.38,-.34],[.38,-.34]],[[.38,-.34],[.38,.32]],[[.38,.32],[-.38,.32]],[[-.38,.32],[-.38,-.34]]]){
   rod(end(a[0],a[1],-.004),end(b[0],b[1],-.004),.014,gold)
  }
  for(const sx of [-1,1])for(const sy of [-1,1])blade(end(.36*sx,.30*sy,.004),end(.25*sx,.20*sy,.004),.024,hot,[0,0,-1])
  hoop(end,.296,.286,jade,20);hoop((a,b)=>end(a,b,.01),.303,.028,hot,20)
  hoop((a,b)=>end(a,b,.006),.336,.024,BR,20)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   jewel(end(...polar(a,.229),.015),.022,hot)
   gem(end(...polar(a,.342),.006),.024,.024,.018,gold)
  }
  for(const a of [1.47,-.5])rod(end(0,0,.016),end(...polar(a,.186),.016),.014,ivory)
  jewel(end(0,0,.024),.034,'#ef164e')
  // Windup Envoy. Antique iron, vermilion lamellar coat, armored pauldrons and lit spring barrel.
  const f=face([-30.51,1.013,46.831])
  foot(f(0,.002),.159,'#306055',1.55)
  const iron='#65526a'
  for(const s of [-1,1]){
   const p=f(.143*s,s===1?.098:.044,s*.041)
   shadowPatch([p[0],1.015,p[2]],.09,.08,'#1b4c49')
   rod(f(.051*s,.206),p,.054,iron,6)
   block(p[0],p[1],p[2],.149,.084,.116,'#ae292c')
   block(p[0]+.054,p[1]-.026,p[2],.049,.031,.123,BR)
   const elbow=f(.205*s,.259+.049*s),hand=f(.275*s,.245+s*.086,.058)
   rod(f(.108*s,.336),elbow,.048,iron,6)
   rod(elbow,hand,.052,wine,6);jewel(hand,.059,iron)
   jewel(f(.117*s,.338,.074),.032,hot)
   // Layered vermilion-and-gold shoulder pauldrons & helmet ear-bolts
   quad(f(.09*s,.385,.085),f(.22*s,.325,.085),f(.22*s,.325,-.085),f(.09*s,.385,-.085),'#e93836',1.1,.8,.65,.95)
   rod(f(.22*s,.325,.085),f(.22*s,.325,-.085),.011,gold)
   jewel(f(.124*s,.456,0),.026,gold)
  }
  lathe(f(0,0),[[.139,.079],[.175,.171,gold],[.319,.127,iron],[.352,.143,hot],[.379,.119,iron],[.487,.1,'#958090'],[.528,.061,iron],[.544,.05,gold],[.601,.033,wine],[.622,0,hot]],8)
  // Helmet crest ridge & visor rim
  blade(f(0,.56,.03),f(0,.67,.03),.032,hot,[1,0,0])
  rod(f(-.09,.512,.118),f(.09,.512,.118),.012,gold)
  key((u,v)=>f(u-.178,.512+v,-.088),.074)
  for(let i=1;i<=7;i++){
   const a=TAU*i/8
   const p=(u,r,h)=>f(r*sin(a+u),h,r*cos(a+u))
   quad(p(-.34,.148,.34),p(.34,.148,.34),p(.34,.196,.181),p(-.34,.196,.181),'#e93836',1,.68,.42,.93)
   rod(p(-.34,.196,.18),p(.34,.196,.18),.009,gold)
  }
  for(const s of [-1,1]){
   const g=(u,v,o=0)=>f(.057*s+u,.457+v,.125+o)
   hoop(g,.047,.046,hot,12);hoop((u,v)=>g(u,v,.003),.034,.033,ivory,10)
   rod(g(0,0,.005),g(.021*s,s===1?.021:-.014,.005),.008,wine)
  }
  for(let i=0;i<3;i++)block(-30.379,1.405+i*.014,46.831,.022,.006,.111,hot)
  hoop((u,v)=>f(u,v+.256,.177),.085,.082,ink,8)
  hoop((u,v)=>f(u,v+.256,.18),.081,.014,gold,8)
  line(sample(23,t=>f(.052*cos(t*TAU*3),.206+.091*t,.184+.014*sin(t*TAU*3))),.014,'#ffb412')
  aura.halo((u,v)=>f(u,v+.256,.205),.22,'#ffb438',.28,12)
  // Enamel crescent and sleeping seed cluster, geared to the Envoy's right hand.
  const g=face([-30.495,1.018,47.476])
  shadowPatch([-30.495,1.015,47.476],.19,.20,'#1b4c49')
  lathe(g(0,0),[[0,.168],[.036,.149,gold],[.063,.059,hot]],10)
  ring(g(0,.032),.174,.018,hot,14)
  for(const s of [-1,1]){
   blade(g(0,.065),g(.206*s,.241),.079,'#e02b51',[0,1,0])
   rod(g(.02*s,.07,.03),g(.19*s,.235,.045),.009,gold)
  }
  line(sample(14,t=>g(.193*cos(t*PI),.239-.149*sin(t*PI),.05)),.014,hot)
  gem(g(0,.156),.077,.071,.121,'#ff9328');blade(g(0,.193),g(.11,.261),.036,hot)
  for(const [du,dv,c] of [[-.07,.165,'#ffb842'],[.072,.17,'#ff6b3d'],[0,.215,ivory]])jewel(g(du,dv,.022),.034,c)
  aura.halo((u,v)=>g(u,v+.18,.07),.24,'#ff9b38',.24,10)
  rod(f(.275,.331,.058),g(-.168,.198,.048),.011)
  key((u,v)=>g(u+.223,.147+v,.018),.036)
  // Brass Turning Tree in planter pot with miniature gear emblem on front face
  const tree=face([-30.592,1.014,47.989])
  shadowPatch([-30.592,1.015,47.989],.15,.15,'#1b4c49')
  lathe(tree(0,0),[[0,.112],[.14,.13,'#bb6339'],[.175,.139,gold],[.179,0,ink]],9)
  escWheel((u,v,d=0)=>tree(u,.092+v,.132+d),.062,10,.2,hot)
  rod(tree(0,.128),tree(.018,.417),.018)
  for(const s of [-1,0,1]){
   const a=s===0?1.85:s===1?.73:2.57,p=tree(.013,.24+(1-Math.abs(s))*.138)
   line(sample(14,t=>plus(p,[.02*sin(TAU*t),.237*cos(t*PI)*sin(a)*.5+.117*sin(a)+.055*sin(TAU*t)*cos(a),.12*(1+cos(t*PI))*cos(a)-.055*sin(TAU*t)*sin(a)])),.013,hot)
   rod(p,plus(p,[.01,.20*sin(a),.17*cos(a)]),.008,ivory)
  }
  // Tiny countertop bench stories: stray brass key, watchmaker's oiler, coiled spring & pocket cog
  {
   shadowPatch([-30.90,1.015,47.20],.12,.09,'#1b4c49')
   const flat=(x0,z0)=>(u,v,d=0)=>[x0+v,1.022+d,z0+u]
   brassKey(flat(-30.90,47.20),.044,.52)
   shadowPatch([-30.95,1.015,47.76],.13,.16,'#1b4c49')
   escWheel(flat(-30.92,47.66),.068,10,.3,gold)
   lathe([-30.97,1.014,47.82],[[0,.042],[.055,.046,gold],[.085,.018,hot],[.13,.007,ivory]],8)
   line(sample(22,t=>[-30.89+.042*cos(t*TAU*3),1.02+.028*t,47.87+.042*sin(t*TAU*3)]),.007,hot)
  }
 }

 // Deep marble cubbies under the launch mechanism. The rear and sides are
 // solid so the painted-on interior shadow still works on the return walk.
 block(-35.136,.55,47.406,.487,.879,8.652,'#3d233e')
 for(const h of [.061,.141,.93,1.005]){
  if(h===1.005||h===.141)brassLip.rail(-35.113,h,47.41,.546,.054,8.706)
  else block(-35.113,h,47.41,.546,.054,8.706,wine)
 }
 for(let j=0;j<8;j++){
  const z=43.646+j*1.074
  block(-34.887,.521,z,.031,.693,1.014,'#251632')
  block(-34.847,.529,z-.524,.104,.746,.097,'#772c50')
  hoop((u,v)=>[-34.781,.583+v,z+u],.504,.033,BR,10,.35,PI-.35)
  jewel([-34.777,.715,z-.529],.039,hot)
  jewel([-34.775,.895,z],.034,gold)
  // Painted recessed shelf contact shadow along each cubby floor
  quad([-34.87,.171,z-.47],[-34.75,.171,z-.47],[-34.75,.171,z+.47],[-34.87,.171,z+.47],ink,.35,.75,.75,.35)
  if(j<=1){
   // Cubbies 0-1: tall glowing glass marble jars sorted by color with cork/brass lids & specular streaks
   const pal=j===0?['#ff4b45','#ffaa34','#2fd8f5','#35d98a','#c46cff']:['#31c8f7','#4be08a','#ffd144','#ff5c8a','#6f83ff']
   for(let i=0;i<5;i++){
    const zz=z+.182*(i-2),c=pal[i],r=.56-.08*(i%2)
    lathe([-34.818,.173,zz],[[0,.071],[.052,.078,gold],[r,.078,c],[r+.045,.072,hot],[r+.075,.052,TIM2]],7)
    for(let k=0;k<4;k++)jewel([-34.765,.245+.095*k,zz+((k%2?1:-1)*.018)],.052,k===2?ivory:c)
    rod([-34.736,.23,zz-.042],[-34.736,r+.145,zz-.042],.007,ivory)
   }
  }else if(j===2){
   // Cubby 2 (below left MARBLE FALLS): stacked miniature curved crimson-and-brass starter track bridges
   for(const s of [-1,1]){
    const cz=z+.23*s
    for(const dh of [0,.12]){
     hoop((u,v)=>[-34.795,.18+dh+v,cz+u],.19,.036,'#c7383b',12,.12,PI-.12)
     hoop((u,v)=>[-34.775,.18+dh+v,cz+u],.198,.014,hot,12,.12,PI-.12)
    }
    orb([-34.775,.21,cz],.048,s<0?TEAL:CORAL,ivory)
   }
  }else if(j===3){
   // Cubby 3 (below right MARBLE FALLS): watchmaker's velvet risers with standing brass wind-up keys & mini bells
   for(let i=0;i<4;i++){
    const zz=z+.21*(i-1.5),bh=.06+.03*(i%2)
    block(-34.805,.173+bh*.5,zz,.11,bh,.16,wine)
    if(i%2===0){
     brassKey((u,v,d=0)=>[-34.765+d,.35+bh+v,zz+u],.042,i===0?-.15:.15)
    }else{
     lathe([-34.79,.175+bh,zz],[[0,.068],[.025,.074,hot],[.135,.042,gold],[.18,.018,hot]],8)
     jewel([-34.79,.365+bh,zz],.024,CORAL)
    }
   }
  }else if(j===4){
   // Cubby 4: row of colorful miniature enamel wind-up capsule bots with eyes & keys
   for(let i=0;i<5;i++){
    const zz=z+.181*(i-2),c=[CORAL,TEAL,'#838aff','#ffc63e','#ef5dff'][i]
    lathe([-34.81,.173,zz],[[0,.062],[.04,.072,gold],[.19,.072,c],[.27,.058,c],[.31,0,hot]],7)
    for(const s of [-1,1])jewel([-34.742,.36,zz+.024*s],.014,ivory)
    brassKey((u,v,d=0)=>[-34.77+d,.42+v,zz+.06+u],.026,.2)
   }
  }else if(j===5){
   // Cubby 5: stacked brass-cornered collector cases & rolled cream/teal clockwork blueprint scrolls
   for(const s of [-1,1]){
    const cz=z+.22*s
    for(let k=0;k<2;k++){
     const h0=.24+.19*k
     block(-34.81,h0,cz,.12,.15,.36,k===0?'#6a2a4c':'#1a6a68')
     block(-34.748,h0+.055,cz,.014,.024,.36,hot)
     jewel([-34.742,h0,cz],.024,gold)
    }
   }
   for(let k=0;k<3;k++)rod([-34.82,.56+.045*k,z-.35],[-34.77,.56+.045*k,z+.35],.022,k===1?TEAL:ivory)
  }else if(j===6){
   // Cubby 6: miniature brass balance scale flanked by coiled mainsprings & marble specimen tubes
   rod([-34.80,.173,z],[-34.80,.58,z],.016,gold)
   rod([-34.79,.54,z-.22],[-34.79,.54,z+.22],.013,hot)
   for(const s of [-1,1]){
    rod([-34.79,.54,z+.20*s],[-34.79,.34,z+.20*s],.007,gold)
    lathe([-34.79,.33,z+.20*s],[[0,.068],[.03,.072,hot],[.035,0,BR2]],8)
    orb([-34.785,.38,z+.20*s],.038,s<0?CORAL:TEAL,ivory)
    line(sample(18,t=>[-34.79+.038*cos(t*TAU*3),.19+.16*t,z+.38*s+.038*sin(t*TAU*3)]),.009,hot)
   }
  }else{
   // Cubby 7: clockwork botany shelf — tiny potted brass gear-sprouts & miniature golden oiler
   for(let i=0;i<3;i++){
    const zz=z+.24*(i-1)
    lathe([-34.80,.173,zz],[[0,.065],[.11,.078,'#c6653d'],[.135,.084,gold]],7)
    rod([-34.80,.28,zz],[-34.80,.48+.05*(i%2),zz],.012,gold)
    escWheel(face([-34.785,.50+.05*(i%2),zz]),.072,8,.4*i,i===1?TEAL:hot)
   }
   lathe([-34.78,.173,z+.38],[[0,.045],[.07,.05,gold],[.11,.02,hot],[.17,.008,ivory]],7)
  }
 }
 label(logo(falls),2.33,2.33*400/1254,-34.676,.835,46.433,'Marble Falls')
 // Bent nameplate with its own raised rim, golden sunburst escapement crest and outlined inscription.
 {
  const cv=document.createElement('canvas');cv.width=640;cv.height=136
  const a=cv.getContext('2d')
  const path=()=>{a.beginPath();a.moveTo(4,68);a.quadraticCurveTo(320,-53,636,68);a.lineTo(627,131);a.quadraticCurveTo(320,24,13,131);a.closePath()}
  path();a.fillStyle='#0d3848';a.fill();a.lineWidth=7;a.strokeStyle='#f6a534';a.stroke()
  a.font='bold 51px Georgia,serif';a.textAlign='center';a.textBaseline='middle'
  const str='CLOCK GARDEN',widths=[...str].map(c=>a.measureText(c).width+6),w=widths.reduce((p,q)=>p+q)
  let x=56
  for(let i=0;i<str.length;i++){
   const advance=widths[i]*528/w,u=x+advance*.5-320
   a.save();a.translate(u+320,45+u*u*.000534);a.rotate(Math.atan(.00107*u))
   a.fillStyle='#7d351e';a.fillText(str[i],2,4);a.fillStyle='#fff1aa';a.fillText(str[i],0,0);a.restore()
   x+=advance
  }
  label(new T.CanvasTexture(cv),4.08,.867,-35.048,3.255,46.357,'Clock Garden')
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const p=[-35.063,3.031,46.357+2.01*s]
   blade(p,plus(p,[.021,.167+j*.167,(.52-.15*j)*s]),.094,hot)
  }
  // Golden sunburst escapement crest crowning the CLOCK GARDEN nameplate
  const crest=face([-35.06,3.74,46.357])
  escWheel(crest,.21,12,.15,hot)
  blade(crest(0,.04,.02),crest(0,.36,.02),.095,'#ff6e38',[1,0,0])
  for(const s of [-1,1]){
   blade(crest(.08*s,.03,.02),crest(.32*s,.22,.02),.072,gold,[1,0,0])
   brassKey((u,v,d=0)=>crest(.52*s+u,-.03+v,d),.062,.35*s)
  }
  jewel(crest(0,.05,.045),.055,ivory)
 }
 // Pocket gardens at the ends of the run and the foot of the seed clock.
}
