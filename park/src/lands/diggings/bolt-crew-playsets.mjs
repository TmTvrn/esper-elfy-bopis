// The seven demo tables of the Bolt Crew workshop and the playset on each: Scrap Snap, Twin Claws, Salvage Truck, Mobile
// Mechanic (an alien pod van), Link Kit, Clickle Lab and Bedrock Lift Bridge. Playsets are original shapes.
import {cos,sin} from '../../core/scene-context.mjs'
import {PI,fire,mint,gold,ink,C,TOP,sun,steel,berry,pear,neonPink} from './bolt-crew-kit.mjs'
import {mechanicLidLogo} from './bolt-crew-signs.mjs'

// ---- demo table ---------------------------------------------------------------------------------------------------------
// Common socket geometry at three sizes from the dump chute to the ceiling.
export function coupler(F,x,y,z,r){
 const {face,box,cyl}=F
 const v=i=>[x+cos(i*PI/6)*r*(i%2?1:.61),y+sin(i*PI/6)*r*(i%2?1:.61),z]
 for(let i=0;i<12;i++){
  for(const side of [-1,1])face([v(i),v(i+1),[x,y,z+side*r*.54]],[i%2?'#fa9dff':'#6812a5',i%2?'#8c1ecc':'#ffadff','#d22dfc'])
  if(i%4===3)box(x+r*.84*cos(i*PI/6),y+r*.84*sin(i*PI/6),z,.42*r,.29*r,.48*r,fire,0,0,i*PI/6)
 }
 cyl(x,y,z,r*.41,r*.91,'z','#4150ea')
 cyl(x,y,z,r*.31,r*1.04,'z',mint,true)
}
export function sprue(F,x,y,z,r,col,flat=false){
 const {box}=F
 const part=(u,v,w,h,d,c)=>flat?box(x+u*r,y,z+v*r,w*r,d*r,h*r,c):box(x+u*r,y+v*r,z,w*r,h*r,d*r,c)
 for(const i of [-1,0,1]){
  part(i,0,.073,1.51,.072,col)
  part(0,i*.75,2.04,.069,.072,col)
 }
 for(const u of [-.51,.51])for(const v of [-.37,.37]){
  part(u,v*.5,.071,.38,.075,col)
  if(u+v<.8){part(u,v,.32,.29,.21,col);part(u,v,.46,.11,.23,gold)}
 }
}
export function eye(F,x,y,z,r,col){
 F.ball(x,y,z,r,r*.92,r*.86,col)
 F.cyl(x,y,z+r*.6,r*.8,r*.55,'z',ink)
 F.cyl(x,y,z+r*.88,r*.54,r*.12,'z',mint,true)
 F.ball(x-r*.19,y+r*.2,z+r*.97,r*.19,r*.22,r*.08,'#ffffff',true,'seed')
}
export function table(F,accent,i){
 const {box,face,cyl,ball,beam,put,shadow}=F
 box(0,-.035,0,1.04,.07,1,C.navy)
 box(0,-.067,0,1.034,.016,.994,gold)
 box(0,-.096,.46,1.04,.058,.078,C.bd)
 box(0,-.126,.469,.861,.018,.028,'#22fee9',0,0,0,true)
 face([[-.44,-.138,.48],[.44,-.138,.48],[.46,-.24,.47],[-.46,-.24,.47]],['#22fee9','#22fee9','#082438','#082438'],'glow')
 box(0,.004,0,.993,.008,.946,'#ac98be')
 // Front-facing drawer ribs and a brass lip distinguish the seven workstations.
 for(const d of [-1,1]){
  box(.49*d,-.372,.46,.053,.62,.077,C.navy)
  box(.49*d,-.373,.501,.022,.59,.012,accent)
  box(.49*d,-.68,.46,.074,.046,.085,gold)
 }
 box(0,-.542,.433,.94,.042,.05,C.navy)
 box(0,-.537,.46,.89,.014,.012,gold)
 face([[-.39,-.565,.44],[.39,-.565,.44],[.43,-.77,.50],[-.43,-.77,.50]],['#ffc056','#ffc056','#21152b','#21152b'],'glow')
 shadow(0,.0086,.04,i===4?.34:.44,.215,'#ae94ab')
 shadow(0,.0088,.04,i===4?.27:.39,.17,'#796987')
 for(const sx of [-1,1])for(const sz of [-1,1]){
  box(sx*.47,-TOP/2-.03,sz*.44,.064,TOP-.06,.072,C.bl)
  box(sx*.47,-.72,sz*.44,.08,.104,.09,C.navy)
  if(sz>0){
   box(sx*.47,-.093,.492,.04,.04,.017,sun,0,0,.785,true)
   box(sx*.47,-.035,.498,.05,.046,.012,gold)
  }
 }
 box(0,-.55,0,.94,.03,.834,'#74647c')
 box(0,-.651,-.28,.82,.198,.27,'#422747')
 for(let j=0;j<3;j++){
  const x=(j-1)*.279
  box(x,-.455,.15,.26,.158,.42,[accent,'#cb6541','#4b4289'][j])
  box(x,-.377,.15,.224,.011,.387,ink)
  box(x,-.431,.363,.094,.034,.01,gold)
 }
 // Partly opened organizer drawers with recognizable colorful mini-bot parts, kept cleanly within the front legs.
 if(!i){
  box(0,-.293,.224,.745,.035,.526,C.navy)
  for(let j=-2;j<=2;j++)box(j*.18,-.257,.223,.012,.104,.52,'#9d799a')
  box(0,-.26,.485,.744,.105,.018,'#654661')
  box(0,-.254,.50,.364,.018,.02,gold)
  // Bay 1: riveted silver panels; Bay 2: orange modular snap-torsos; Bay 3: violet mini-star + gears; Bay 4: golden rings & wheels
  for(let k=0;k<2;k++){
   box(-.27,-.226,.28+k*.115,.11,.024,.09,steel,0,.18*k,0)
   for(const d of [-1,1])cyl(-.27+d*.035,-.212,.28+k*.115,.01,.006,'y',ink)
   box(-.09,-.224,.28+k*.115,.088,.056,.078,fire,0,k*.2,0)
   cyl(-.09,-.194,.28+k*.115,.026,.012,'y',gold)
  }
  coupler(F,.09,-.215,.30,.052)
  cyl(.09,-.228,.405,.046,.042,'y',gold);cyl(.09,-.206,.405,.02,.008,'y',ink)
  for(let k=0;k<2;k++){
   cyl(.27,-.228,.275+k*.12,.054,.064,'y',k?berry:C.cyan)
   cyl(.27,-.194,.275+k*.12,.024,.008,'y',gold)
  }
 } else if(i===2){
  box(0,-.31,.23,.52,.03,.42,C.navy)
  box(0,-.285,.435,.52,.072,.016,'#8a5a3a')
  box(0,-.285,.448,.22,.016,.016,gold)
  for(let j=0;j<3;j++)cyl((j-1)*.14,-.27,.30,.042,.045,'y',[pear,berry,gold][j])
 }
 // Glowing blue instruction backboard (strictly below the bay sign at ly=0.76)
 box(0,.5,-.486,1.04,1,.028,C.navy)
 face([[-.49,.01,-.47],[.49,.01,-.47],[.49,.635,-.47],[-.49,.635,-.47]],['#2f62d4','#2654be','#16296b','#1b327d'])
 face([[-.49,.635,-.47],[.49,.635,-.47],[.49,.9,-.47],[-.49,.9,-.47]],['#192a66','#192a66','#111a44','#111a44'])
 // Subtle schematic blue-cyan corner brackets on instruction board
 for(const sx of [-1,1]){
  box(sx*.445,.07,-.463,.06,.009,.006,C.cyan,0,0,0,true)
  box(sx*.47,.10,-.463,.009,.06,.006,C.cyan,0,0,0,true)
  box(sx*.445,.585,-.463,.06,.009,.006,C.cyan,0,0,0,true)
 }
 box(0,.954,-.459,1.04,.091,.04,accent,0,0,0,true)
 box(0,.997,-.422,1.045,.032,.115,C.navy)
 box(0,.978,-.364,1.01,.019,.012,sun,0,0,0,true)
 for(const d of [-1,1])cyl(d*.453,.95,-.434,.021,.014,'z',steel)
 for(const y of [.638,.89])box(0,y,-.459,1.015,.018,.018,gold)
 for(const j of [-1,1]){
  box(j*.49,.32,-.452,.014,.61,.018,'#ed9963')
  // Receding line of glowing diamond corner lamps on the backboard stanchions
  put('seed',j*.488,.642,-.432,.024,.032,.022,sun,0,0,0,true)
  put('glowSeed',j*.488,.642,-.432,.042,.052,.038,gold)
 }
 // Warm bench task light tucked cleanly under the gold divider bar (below bay sign)
 box(0,.624,-.434,.76,.024,.044,C.navy)
 box(0,.611,-.430,.70,.010,.024,sun,0,0,0,true)
 face([[-.38,.608,-.448],[.38,.608,-.448],[.46,.22,-.464],[-.46,.22,-.464]],['#ffd868','#ffd868','#281408','#281408'],'glow')
 // Tailored two-step assembly pictograms (step 1 -> bold yellow arrow -> step 2)
 box(0,.498,-.449,.132,.032,.012,gold,0,0,0,true)
 for(const d of [-1,1])box(.064,.498+d*.022,-.448,.072,.032,.015,gold,0,0,-d*.71,true)
 for(const d of [-1,1]){
  const x=d*.224, y=.498
  if(i===0){
   if(d<0){
    box(x,y,-.446,.116,.106,.016,steel,0,0,.09)
    for(const sx of [-1,1])for(const sy of [-1,1])cyl(x+sx*.038,y+sy*.034,-.435,.009,.008,'z',ink)
   }else{
    box(x,y,-.438,.102,.102,.042,steel,.22,-.32,.14)
    for(const sx of [-1,1])for(const sy of [-1,1])box(x+sx*.044,y+sy*.044,-.416,.018,.018,.016,C.cyan,0,0,0,true)
   }
  } else if(i===1){
   if(d<0)coupler(F,x,y,-.432,.078)
   else{
    coupler(F,x,y,-.434,.064)
    for(const s of [-1,1])box(x+s*.075,y,-.436,.024,.095,.022,gold,0,0,s*.28)
   }
  } else if(i===2){
   if(d<0){box(x,y,-.444,.12,.064,.022,C.lime,0,0,-.22);box(x-.04,y-.032,-.444,.045,.042,.024,C.ivo)}
   else coupler(F,x,y,-.432,.078)
  } else if(i===3){
   if(d<0){box(x,y,-.444,.115,.024,.016,steel,0,0,.62);cyl(x+.042,y+.035,-.442,.028,.018,'z',steel)}
   else{cyl(x,y,-.442,.056,.018,'z',C.cyan);cyl(x,y,-.432,.024,.014,'z',ink)}
  } else if(i===4){
   if(d<0){box(x-.025,y,-.444,.095,.022,.016,C.red,0,0,.85);box(x+.028,y,-.44,.095,.022,.016,steel,0,0,-.65)}
   else{box(x,y+.012,-.442,.084,.054,.022,fire);for(const s of [-1,1])box(x+s*.038,y-.04,-.442,.018,.062,.018,C.red,0,0,s*.2)}
  } else if(i===5){
   if(d<0)put('band',x,y,-.442,.056,.056,.018,C.bl)
   else ball(x,y,-.436,.052,.052,.024,neonPink,true)
  } else {
   if(d<0){box(x,y-.025,-.444,.105,.034,.022,'#c4623f');box(x,y+.015,-.444,.095,.032,.022,'#e8ddc6')}
   else{box(x,y,-.444,.125,.022,.022,C.ivo,0,0,.35);ball(x-.048,y+.042,-.438,.024,.024,.018,pear,true,'seed')}
  }
  box(x-.112,.556,-.448,.05,.05,.013,gold,0,0,.785,true)
  for(let k=0;k<(d>0?2:1);k++)box(x-.112+(d>0?k*.015-.0075:0),.557,-.439,.008,.026,.007,ink)
 }
 // Front dark-navy modular parts tray + colorful snap connectors, gears & loose robot limbs
 box(.135,.013,.398,.605,.01,.126,C.navy)
 box(.135,.018,.461,.605,.016,.01,gold)
 for(let j=0;j<5;j++){
  const x=j*.115-.095
  cyl(x,.02,.398,.039,.008,'y',ink)
  if(j===2&&i%2===0){
   // tiny spare articulated snap-limb lying in tray
   box(x-.018,.028,.398,.052,.016,.018,[fire,gold,C.cyan,pear][(i+j)%4],0,.35,0)
   ball(x+.016,.030,.398,.016,.016,.016,steel)
  }else{
   cyl(x,.034,.398,.029,.026,'y',[gold,accent,steel,fire,mint][(i+j)%5])
   cyl(x,.049,.398,.014,.007,'y',C.navy)
  }
 }
 // Loose colorful injection sprue with missing piece slot on front-left of each bench
 sprue(F,-.326,.021,.381,.106,[fire,C.cyan,pear,C.org,C.red,neonPink,gold][i],true)
 return F
}
// ---- 1. Scrap Snap --------------------------------------------------------------------
export function scrapSnap(F){
 const {box,cyl,ball,beam,sign,put}=F
 box(0,.02,0,.74,.04,.36,C.bl)
 box(0,.052,0,.70,.025,.32,C.bd)
 for(const sx of [-1,1])for(const sz of [-1,1])box(sx*.33,.005,sz*.15,.08,.012,.07,C.bd)
 for(const x of [-.24,.02,.26]){
  box(x,.067,.145,.13,.006,.02,C.lime)
  for(const k of [-1,1])box(x+.07,.067,.145,.04,.006,.016,C.lime,0,k*.7,0)
 }
 // crane: yellow articulated arm, cobalt joints, lime magnet on a hook, orange pull-loop
 const px=-.26
 cyl(px,.075,-.03,.058,.05,'y',C.bd);cyl(px,.1,-.03,.04,.02,'y',C.sil)
 const J0=[px,.13,-.03],J1=[px+.075,.29,-.03],J2=[px-.02,.39,-.03]
 beam(J0,J1,.026,C.yel);beam(J1,J2,.022,C.yel)
 for(const J of [J0,J1,J2]){cyl(J[0],J[1],J[2],.034,.07,'z',C.bl);cyl(J[0],J[1],J[2]+.034,.012,.014,'z',C.sil)}
 beam(J2,[px-.055,.345,-.03],.016,C.bl)
 beam([px-.055,.345,-.03],[px-.055,.28,-.03],.008,C.lime)
 cyl(px-.055,.262,-.03,.05,.022,'y',C.lime)
 cyl(px-.055,.284,-.03,.042,.011,'y',steel)
 cyl(px-.055,.25,-.03,.042,.009,'y',ink)
 put('band',px-.055,.221,-.03,.026,.029,.075,berry)
 for(let i=0;i<3;i++)for(const d of [-1,1]){
  const x=px-.055+d*(.026+.013*i),y=.17-.045*i,z=-.035+.014*i
  box(x,y,z,.047,.05,.017,C.chr2,.1,0,d*(.71-.21*i))
  box(x,y,z+.009,.041,.043,.008,steel,.1,0,d*(.71-.21*i))
  cyl(x,y+.013,z+.015,.004,.003,'z',C.brz)
 }
 for(const x of [px,px+.075,px-.02]){
  const y=x===px ? .13 : x>px ? .29 : .39
  cyl(x,y,-.03,.037,.062,'z',pear)
  cyl(x,y,.012,.019,.016,'z',ink)
  cyl(x,y,.022,.011,.01,'z',steel)
 }
 // loose silver panels on the feed tray
 for(let i=0;i<4;i++){
  box(px+.02+i*.075,.071,.05+(i%2)*.012,.066,.012,.066,C.sil,0,i*.12,0)
  box(px+.02+i*.075+.028,.079,.05+.028,.018,.012,.018,C.vio)
 }
 // the clear press with a big yellow palm lever
 const x=.075
 box(x,.067,0,.30,.015,.30,C.bd)
 for(const sx of [-1,1]){
  box(x+sx*.139,.339,0,.011,.009,.28,steel)
  box(x,.339,sx*.139,.284,.008,.011,mint)
  put('glass',x+sx*.142,.203,0,.004,.277,.272,C.glass)
  for(const sz of [-1,1]){
   box(x+sx*.141,.203,sz*.139,.007,.278,.008,'#89efff',0,0,0,true)
   cyl(x+sx*.108,.203,sz*.103,.009,.26,'y',steel)
   cyl(x+sx*.108,.102,sz*.103,.018,.047,'y',gold)
  }
 }
 put('glass',x,.339,0,.28,.004,.28,C.glass)
 put('glass',x,.207,-.14,.278,.265,.006,C.glass)
 box(x,.082,0,.266,.027,.259,gold)
 box(x,.242,0,.255,.034,.243,gold)
 box(x,.224,0,.158,.016,.15,ink)
 cyl(x,.31,0,.03,.109,'y',C.chr)
 for(let i=0;i<6;i++)cyl(x,.266+i*.015,0,.034,.008,'y',steel)
 cyl(x,.377,0,.054,.056,'y',gold)
 box(x,.422,0,.188,.038,.143,gold,0,0,-.071)
 box(x,.442,0,.132,.009,.09,sun,0,0,-.071)
 cyl(.245,.238,.012,.039,.079,'x',ink)
 beam([.278,.238,.012],[.314,.373,.082],.019,gold)
 cyl(.314,.373,.124,.022,.109,'z',gold)
 cyl(.314,.373,.181,.015,.006,'z',fire)
 for(let i=0;i<3;i++){
  cyl(-.032+i*.091,.043,-.186,.041,.026,'z',C.navy2)
  cyl(-.032+i*.091,.043,-.201,.029,.007,'z',steel)
 }
 // Chunky caterpillar tracked roller base along the viewer-facing press edge
 box(x,.044,.166,.274,.054,.048,C.bl)
 box(x,.044,.186,.246,.040,.020,ink)
 for(let i=0;i<3;i++){
  const rx=x+(i-1)*.082
  cyl(rx,.044,.198,.024,.014,'z',gold)
  cyl(rx,.044,.206,.011,.008,'z',ink)
 }
 // half folded cube of panels inside the press + glowing cyan interior core seam
 box(x-.02,.14,0,.09,.012,.09,C.sil,.5,.3,.6);box(x+.04,.16,.01,.09,.012,.09,C.sil,.2,.5,-.7)
 box(x,.1,0,.09,.012,.09,C.sil,0,.2,0)
 box(x+.03,.2,-.02,.03,.012,.03,C.org)
 put('glowSeed',x,.15,0,.055,.055,.055,C.cyan)
 // dark pallet and the finished glowing-cornered silver cube
 const qx=.285
 box(qx,.0775,0,.17,.012,.17,C.blk)
 for(const dz of [-.06,0,.06])box(qx,.07,dz,.17,.014,.03,C.chr2)
 box(qx,.13,0,.1,.1,.1,C.sil)
 for(const d of [-1,1]){
  box(qx,.13,d*.051,.097,.003,.002,'#6b597c')
  box(qx,.13,d*.051,.003,.097,.002,'#6b597c')
  box(qx+d*.058,.071,0,.02,.024,.155,gold)
 }
 // Expressive one-eyed tangerine riveter leans onto the pallet, boots planted behind the lip.
 eye(F,.288,.227,.182,.057,fire)
 for(const d of [-1,1]){
  cyl(.288+d*.056,.227,.182,.018,.018,'x',gold)
  cyl(.288+d*.066,.227,.182,.010,.010,'x',C.ivo)
 }
 cyl(.288,.279,.182,.018,.014,'y',C.ivo)
 box(.289,.147,.201,.079,.075,.064,fire,.29)
 box(.289,.149,.235,.046,.042,.012,C.ivo,.29)
 cyl(.289,.149,.242,.014,.008,'z',gold)
 for(const d of [-1,1]){
  beam([.288+d*.03,.154,.199],[.289+d*.051,.122,.126],.016,ink)
  ball(.289+d*.051,.122,.126,.019,.019,.019,gold)
  beam([.289+d*.051,.122,.126],[qx+d*.034,.137,.054],.013,fire)
  ball(qx+d*.034,.137,.063,.019,.019,.023,ink)
  beam([.288+d*.021,.113,.215],[.292+d*.038,.039,.248+d*.019],.018,ink)
  for(const k of [-1,1])box(.292+d*.038+k*.013,.027,.238+d*.019,.023,.049,.064,fire)
 }
 F.shadow(.29,.001,.234,.093,.074)

 for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  box(qx+sx*.046,.178,sz*.046,.019,.019,.019,berry,0,0,0,true)
  put('glowSeed',qx+sx*.046,.178,sz*.046,.024,.024,.024,neonPink)
 }
 for(const sx of [-1,1])box(qx+sx*.014,.2,0,.006,.034,.006,C.org)
 box(qx,.22,0,.034,.006,.006,C.org);box(qx,.184,0,.034,.006,.006,C.org)
 // maker badge on the front lip
 box(0,.03,.188,.3,.06,.02,C.navy)
 sign('Bolt Crew',0,.038,.2,.28,.05,C.navy,C.yel)
 box(0,.005,.19,.17,.032,.012,C.yel)
 sign('Scrap Snap',0,.006,.197,.15,.026,C.yel,C.navy)
}
// ---- 2. Twin Claws -------------------------
export function twinClaws(F){
 const {box,cyl,ball,beam,sign,put}=F
 // yellow six wheel truck, glass cab to the left
 box(0,.07,0,.62,.06,.22,C.yel)
 box(-.19,.13,0,.2,.12,.215,C.yel)
 box(-.29,.1,0,.06,.07,.2,C.yel,0,0,0)
 put('saw',-.325,.085,0,.07,.045,.2,C.chr2)
 box(-.2,.165,0,.13,.05,.215,'#2f5f85')
 box(-.31,.1,.0,.02,.04,.205,C.chr)
 box(.14,.105,0,.32,.05,.22,C.yel)
 box(.14,.12,.0,.3,.025,.24,C.chr2)
 for(const sz of [-1,1])box(-.315,.11,sz*.07,.012,.018,.04,C.org,0,0,0,true)
 box(-.04,.095,.112,.12,.07,.006,C.sil)                              // the silver name plate
 sign('Twin Claws',-.04,.095,.117,.11,.04,C.sil,C.chr)
 sign('Bolt Crew',-.22,.13,.112,.1,.03,C.navy,C.yel)
 cyl(.11,.15,0,.05,.035,'y',C.org)
 beam([.15,.19,0],[-.1,.205,0],.02,C.org);box(-.1,.205,0,.05,.04,.05,C.org);cyl(.16,.19,0,.03,.07,'z',C.org)
 for(const lx of [-.2,.08,.2])for(const lz of [-.12,.12]){
  cyl(lx,.055,lz,.055,.045,'z',C.blk);cyl(lx,.055,lz+Math.sign(lz)*.024,.03,.01,'z',C.yel)
 }
 // two articulated arms and grey claw housings with paired copper pincers
 for(const s of [-1,1]){
  const S=[s*.28,.14,0],E=[s*.245,.47,0],W=[s*.125,.545,0]
  beam(S,E,.024,C.yel);beam(E,W,.022,C.yel)
  for(const [J,r] of [[S,.034],[E,.034],[W,.03]]){cyl(J[0],J[1],J[2],r,.055,'z',C.sild);cyl(J[0],J[1],J[2]+.03,.016,.012,'z',C.sil)}
  box(s*.1,.52,0,.06,.065,.05,C.sild,0,0,s*.6)
  beam([s*.1,.52,0],[s*.065,.465,0],.014,C.org)
  box(s*.062,.455,0,.03,.045,.03,C.org,0,0,s*.4)
  box(s*.07,.54,0,.034,.02,.03,C.yel)
  // lower opposing pincer jaw for crisp claw silhouette gripping the star core
  beam([s*.1,.49,0],[s*.064,.432,0],.012,gold)
 }
 // reworked grip object: a violet star coupler with a glowing cyan core, three orange lugs & beam reception spark
 const gx=0,gy=.455
 coupler(F,gx,gy,0,.077)
 put('glowSeed',gx,gy,.01,.095,.095,.06,mint)
 put('glowSeed',gx,gy,.02,.068,.068,.045,neonPink)
 // Eager cyan goggled mini-bot pilot cheering from the rotating orange turret
 cyl(.041,.162,.045,.088,.062,'y',fire)
 cyl(.041,.194,.045,.074,.014,'y',gold)
 eye(F,.023,.254,.011,.076,C.cyan)
 for(const d of [-1,1]){
  const x=.023+d*.057
  cyl(.023+d*.068,.254,.011,.022,.02,'x',gold)
  beam([x,.2,.04],[x+d*.047,.278,.072],.013,C.teal)
  ball(x+d*.047,.278,.072,.022,.022,.022,gold)
  cyl(d*.245,.47,.038,.021,.019,'z',ink)
  cyl(d*.245,.47,.049,.011,.009,'z',gold)
  beam([d*.25,.159,.031],[d*.217,.428,.031],.007,steel)
  for(const xw of [-.2,.08,.2]){
   cyl(xw,.055,d*.15,.021,.009,'z',fire)
   cyl(xw,.055,d*.157,.012,.008,'z',sun)
   for(let k=0;k<8;k++)box(xw+.054*cos(k*PI/4),.055+.054*sin(k*PI/4),d*.121,.006,.019,.042,C.chr2,0,0,k*PI/4)
  }
 }
 // Loose snap-claws resting on the mat beside the rover
 box(-.29,.016,.24,.065,.018,.022,gold,0,.42,0)
 box(.27,.016,.23,.058,.018,.022,fire,0,-.35,0)
}
// ---- 3. Salvage Truck ------------------------------------------------------------------
export function salvageTruck(F){
 const {box,cyl,ball,beam,sign,put}=F, ox=-.14
 const X=v=>v+ox
 box(X(0),.075,0,.52,.04,.18,C.bl)
 box(X(-.19),.15,0,.14,.12,.18,C.ivo)
 box(X(-.19),.1,0,.145,.04,.185,C.bl)
 box(X(-.265),.16,0,.012,.05,.16,C.teal)
 box(X(-.268),.1,0,.02,.05,.17,C.chr)
 box(X(-.272),.105,0,.010,.018,.14,mint,0,0,0,true)
 box(X(-.17),.175,.09,.08,.05,.006,C.teal)
 for(const dz of [-.05,0,.05])box(X(-.19),.222,dz,.025,.012,.025,C.org,0,0,0,true)
 cyl(X(-.03),.085,.105,.03,.12,'x',C.sil)
 for(const lx of [-.16,.1,.2])for(const lz of [-.095,.095]){
  cyl(X(lx),.06,lz,.06,.045,'z',C.blk);cyl(X(lx),.06,lz+Math.sign(lz)*.024,.034,.01,'z',C.bl)
  cyl(X(lx),.06,lz+Math.sign(lz)*.030,.014,.008,'z',gold)
 }
 // lime dump bed raised on a hydraulic ram
 const a=.7,L=.32,hx=X(.245),hy=.105,cx=hx-L/2*cos(a),cy=hy+L/2*sin(a),nx=sin(a),ny=cos(a)
 box(cx,cy,0,L,.025,.17,C.lime,0,0,-a)
 for(const sz of [-1,1]){box(cx+nx*.035,cy+ny*.035,sz*.08,L,.07,.014,C.lime,0,0,-a)}
 box(cx-cos(a)*L/2+nx*.035,cy+sin(a)*L/2+ny*.035,0,.014,.07,.17,'#7fb826',0,0,-a)
 for(let i=1;i<5;i++)for(const sz of [-1,1])box(cx+cos(a)*(L/2-i*L/5)*-1+nx*.035,cy+sin(a)*(L/2-i*L/5)+ny*.035,sz*.088,.012,.07,.01,'#6fa322',0,0,-a)
 beam([X(.03),.095,0],[cx+.015,cy-.02,0],.009,C.chr2);beam([X(.03),.095,0],[X(.07),.15,0],.013,C.sild)
 cyl(hx,hy,0,.014,.17,'z',C.sild)
 // wooden ramp and the reworked coupler sliding down it
 box(X(.4),.065,0,.28,.016,.12,'#c9893f',0,0,-.34)
 for(const sz of [-1,1])box(X(.4),.075,sz*.06,.28,.03,.012,'#8f5f2a',0,0,-.34)
 const kx=X(.455),ky=.065
 coupler(F,kx,ky+.045,0,.065)
 put('glowSeed',kx,ky+.045,.01,.065,.065,.04,berry)
 // Indigo helmeted mini-bot driver with gold overhead sensor hoop & ear-knobs
 eye(F,-.322,.277,0,.06,'#543ac9')
 put('band',-.322,.284,0,.089,.094,.067,gold)
 for(const d of [-1,1]){
  cyl(-.322+d*.058,.277,0,.018,.016,'x',gold)
  beam([-.322+d*.042,.232,.02],[-.308+d*.048,.205,.065],.011,'#543ac9')
 }
 box(-.387,.18,0,.044,.08,.188,C.ivo,0,0,.38)
 for(const d of [-1,1])beam([-.397,.13,d*.085],[-.374,.215,d*.085],.009,steel)
 // title tab
 box(X(.2),.02,.03,.62,.03,.3,C.navy)
 sign('Salvage Truck',X(-.04),.022,.183,.3,.05,C.navy,C.ivo)
}
// ---- 4. Mobile Mechanic -------------------------------------------
export function mobileMechanic(F){
 const {box,cyl,ball,beam,put,plate}=F
 const BODY='#208d98', BODYDK='#282d35', BODYHI='#578bb6', TEAL='#2ad6bd'
 const ORG='#ff7c1a', ORGGL='#ffae38', WARM='#ffe8a2', LIME='#8eff30', LIMEC='#e6ffc0'
 // sculpted alien pod van lower chassis, step running boards & glowing orange underbody
 box(-.09,.068,0,.50,.034,.21,BODYDK)
 box(-.09,.042,0,.38,.010,.13,ORG,0,0,0,true)
 box(-.05,.010,.03,.24,.003,.17,'#ff9436',0,0,0,true)          // soft warm-orange underbody bounce on mat
 for(const sz of [-1,1]){
  box(-.055,.052,sz*.118,.21,.015,.034,BODYDK)                 // side running board step
  box(-.055,.064,sz*.110,.19,.010,.018,TEAL)                   // teal sill trim accent
  box(-.055,.038,sz*.116,.195,.009,.016,ORGGL,0,0,0,true)      // glowing orange underbody strip
 }
 // smooth alien wedge nose & front cab (zero Earth van grilles or maker badges)
 box(-.24,.095,0,.22,.068,.215,BODY)
 box(-.325,.072,0,.095,.042,.195,BODYDK)                       // sculpted lower chin bumper
 put('saw',-.29,.092,0,.15,.078,.205,BODY)                     // tapered wedge nose cowl
 box(-.275,.118,0,.12,.024,.19,BODYHI,0,0,.36)                 // smooth nose hood bevel
 for(const sz of [-1,1]){
  box(-.322,.098,sz*.084,.048,.018,.024,'#d8f6ff',0,sz*-.28,.22,true) // sleek ice-blue alien LED headlights
  ball(-.338,.069,sz*.082,.011,.009,.011,ORGGL,true,'seed')           // amber corner fog pips
  box(-.135,.142,sz*.113,.042,.026,.012,TEAL)                         // teal front flank intake accent
 }
 // clear bubble canopy over wedge nose & visible cockpit interior (seats + glowing cyan holo-dash)
 ball(-.195,.140,0,.145,.118,.104,'#9ccadc',false,'dome')
 ball(-.248,.140,0,.095,.052,.094,'#b6deee',false,'round')
 for(const sz of [-1,1]){
  beam([-.31,.112,sz*.096],[-.165,.248,sz*.095],.008,BODYDK)   // curved canopy A-pillar frame
  box(-.145,.148,sz*.042,.042,.068,.038,BODYDK,0,0,-.14)       // cab bucket seat
 }
 box(-.225,.134,0,.048,.028,.125,BODYDK,0,0,-.25)              // cockpit dash
 box(-.220,.148,0,.018,.022,.085,'#48e8ff',0,0,-.25,true)      // glowing cyan holo-console inside cab
 // cab B-pillar bulkhead, roof crest & glowing amber roof beacon
 box(-.090,.165,0,.042,.182,.226,BODY)
 for(const sz of [-1,1])box(-.090,.140,sz*.115,.044,.024,.008,TEAL)
 box(-.135,.252,0,.098,.026,.196,BODY)
 box(-.145,.270,0,.032,.017,.056,'#ffaa30',0,0,0,true)         // glowing amber roof beacon
 // curved glowing-tip tendril antenna arching forward from cab roof
 beam([-.165,.264,0],[-.178,.312,0],.006,BODYDK)
 beam([-.178,.312,0],[-.210,.356,0],.005,BODYDK)
 beam([-.210,.356,0],[-.250,.383,0],.005,BODYDK)
 beam([-.250,.383,0],[-.286,.393,0],.005,BODYDK)
 ball(-.294,.395,0,.013,.010,.010,ORGGL,true,'seed')
 ball(-.300,.396,0,.007,.007,.007,'#fff2a8',true,'seed')
 // rear body bulkhead, curved shoulders, roof hinge spine & vertical red tail lights
 box(.148,.165,0,.052,.184,.226,BODY)
 for(const sz of [-1,1]){
  box(.148,.138,sz*.115,.054,.024,.008,TEAL)
  box(.176,.142,sz*.096,.010,.066,.022,'#e22a24',0,0,0,true)   // rear LED tail lights
 }
 box(.028,.260,0,.245,.022,.092,BODYDK)                        // roof spine carrying gull-wing hinges
 // chunky round wheels with glowing orange rims, off-road treads & riveted fender flares
 for(const lx of [-.202,.082]){
  for(const sz of [-1,1]){
   // sculpted wheel arch flare + silver rivets
   for(let i=0;i<5;i++){
    const a=PI*.15+i*PI*.7/4
    box(lx+cos(a)*.074,.068+sin(a)*.074,sz*.120,.034,.016,.042,BODYDK,0,0,a-PI/2)
    ball(lx+cos(a)*.079,.068+sin(a)*.079,sz*.138,.004,.004,.004,C.sil,false,'seed')
   }
   // chunky treaded dark tyre
   const wz=sz*.126
   cyl(lx,.068,wz,.060,.054,'z',C.blk)
   for(let i=0;i<8;i++){
    const t=i*PI/4
    box(lx+cos(t)*.058,.068+sin(t)*.058,wz,.013,.014,.052,'#202228',0,0,t)
   }
   // glowing hot-orange outer rim ring + recessed dark dish + lug bolts + glowing orange hub core
   const fo=wz+sz*.027
   put('band',lx,.068,fo,.043,.043,.075,ORG,0,0,0,true)
   cyl(lx,.068,wz+sz*.022,.037,.012,'z',BODYDK)
   put('band',lx,.068,fo+sz*.002,.015,.015,.055,ORGGL,0,0,0,true)
   for(let i=0;i<6;i++){
    const t=i*PI/3
    ball(lx+cos(t)*.026,.068+sin(t)*.026,fo+sz*.002,.004,.004,.004,C.sil,false,'seed')
   }
  }
 }
 // sculpted silver open-end/box-end wrench clipped vertically to viewer-facing cab B-pillar
 box(-.094,.168,.126,.017,.118,.008,C.sil)
 box(-.094,.168,.130,.007,.086,.004,C.sild)                    // recessed wrench handle flute
 box(-.106,.234,.126,.014,.032,.009,C.sil,0,0,.32)             // left jaw prong
 box(-.082,.234,.126,.014,.032,.009,C.sil,0,0,-.32)            // right jaw prong
 box(-.094,.222,.126,.036,.016,.009,C.sil)                     // jaw neck
 cyl(-.094,.104,.126,.016,.009,'z',C.sil)                      // box-end ring
 cyl(-.094,.104,.128,.008,.010,'z',BODYDK)                     // box-end cutout
 box(-.094,.154,.130,.028,.018,.014,ORG)                       // orange mounting clip over teal pillar trim
 // ---- warm-lit open service interior (socket shelf, red tool drawers, pegboard & hanging tools) ----
 box(.028,.078,0,.20,.010,.20,BODYDK)                          // diamond-plate workshop floor
 box(.028,.165,-.098,.20,.174,.014,'#20242c')                  // perforated pegboard back wall
 // warm interior ceiling LED lamps + vertical warm rear bulkhead light bar
 for(const lx of [-.015,.072])box(lx,.247,-.028,.052,.008,.018,WARM,0,0,0,true)
 box(.120,.152,.016,.008,.088,.016,WARM,0,0,0,true)
 // red tool drawer cabinets with stacked drawers, dark seams & silver pull handles
 box(-.008,.112,-.054,.118,.066,.068,BODYDK)
 box(-.008,.148,-.054,.122,.010,.072,C.sild)                   // main workbench countertop
 for(const dx of [-.036,.020])for(let r=0;r<3;r++){
  const dy=.090+r*.020
  box(dx,dy,-.018,.050,.016,.008,C.red)
  box(dx,dy+.004,-.012,.030,.003,.004,C.sil)
 }
 box(.086,.106,-.058,.052,.052,.058,BODYDK)                    // secondary right tool chest
 box(.086,.135,-.058,.056,.008,.062,C.sild)
 for(let r=0;r<2;r++){
  const dy=.094+r*.022
  box(.086,dy,-.027,.044,.017,.008,C.red)
  box(.086,dy+.004,-.021,.026,.003,.004,C.sil)
 }
 // socket shelf on workbench top: 5 graduated shiny silver sockets + compact vise
 for(let i=0;i<5;i++){
  const sx=-.050+i*.021, sh=.018+i*.003
  cyl(sx,.153+sh/2,-.042,.0075,sh,'y',C.sil)
  cyl(sx,.153+sh+.001,-.042,.0045,.003,'y',BODYDK)
 }
 box(.086,.146,-.050,.028,.016,.024,BODYHI)                    // compact bench vise
 // upper pegboard shelf + hanging row of silver wrenches + yellow cordless power drill + rear-wall screwdrivers
 box(.042,.180,-.076,.134,.008,.032,BODYHI)
 for(let i=0;i<7;i++){
  const wx=-.004+i*.016, wl=.040+(i%3)*.005
  box(wx,.214,-.086,.005,wl,.004,C.sil)
  cyl(wx,.214+wl/2,-.086,.0055,.005,'z',C.sil)
 }
 // yellow & black cordless power drill docked on left pegboard
 box(-.042,.206,-.074,.032,.016,.014,C.yel)                    // drill motor body
 cyl(-.022,.206,-.074,.006,.014,'x',C.blk)                     // drill chuck
 box(-.046,.192,-.074,.010,.022,.011,C.yel,0,0,-.18)           // drill grip
 box(-.048,.180,-.074,.020,.008,.014,C.blk)                    // battery pack
 // racked screwdrivers on inner rear bulkhead
 for(let i=0;i<3;i++){
  box(.116,.156,-.042-i*.014,.006,.026,.006,C.sil)
  box(.116,.174,-.042-i*.014,.008,.014,.008,C.yel)
 }
 // ---- lifted dual gull-wing roof lids (viewer-side lid carries Mobile Mechanic wrench lettering) ----
 // near (viewer-facing) gull-wing lid
 for(const hx of [-.032,.088]){
  cyl(hx,.262,.042,.012,.024,'x',BODYDK)                       // roof hinge knuckle
  beam([hx,.256,.038],[hx,.294,.084],.004,C.sil)               // lift strut
 }
 box(.028,.309,.075,.232,.014,.115,BODY,-.96)                  // upper curved gull-wing shoulder
 box(.028,.344,.100,.230,.010,.022,TEAL,-.96)                  // teal lid crown accent
 box(.028,.312,.140,.235,.108,.014,BODY,-.65)                  // angled outer display lid flap
 plate('mm-lid',1024,380,mechanicLidLogo,.028,.3175,.1472,.222,.098,-.65,0,0)
 // far (-lz) lifted gull-wing lid completing the twin gull-wing alien workshop silhouette
 box(.028,.309,-.075,.232,.014,.115,BODY,.96)
 box(.028,.344,-.100,.230,.010,.022,TEAL,.96)
 box(.028,.312,-.140,.235,.108,.014,BODY,.65)
 box(.028,.364,-.106,.042,.016,.024,'#ffaa30',0,0,0,true)      // far-lid amber marker beacon
 // ---- rear fold-out hazard-striped service bay deck + articulated gunmetal 3-prong clamp holding glowing lime orb ----
 box(.285,.086,0,.215,.014,.204,'#3a404a')                     // fold-out service bay deck
 for(let i=0;i<5;i++)box(.215+i*.038,.094,0,.008,.003,.175,BODYDK) // deck tread ribs
 // yellow-and-black hazard-striped edges along front (+lz) and rear (+lx) perimeter of fold-out deck
 for(let i=0;i<9;i++)box(.192+i*.024,.082,.105,.022,.016,.007,i%2?C.blk:C.yel)
 for(let i=0;i<8;i++)box(.394,.082,-.088+i*.025,.007,.016,.022,i%2?C.blk:C.yel)
 // angled folding support legs & stabilizer bar resting squarely on the table mat
 for(const sz of [-1,1]){
  beam([.352,.080,sz*.082],[.368,.012,sz*.090],.008,BODYDK)
  box(.368,.011,sz*.090,.026,.008,.026,BODYDK)
 }
 beam([.360,.046,-.086],[.360,.046,.086],.006,BODYHI)
 // articulated gunmetal robotic arm + 3-prong clamp (replaces old little yellow claw arm)
 cyl(.206,.100,0,.026,.018,'y',BODYDK)                         // deck turntable base
 cyl(.206,.112,0,.018,.012,'y',BODYHI)
 beam([.206,.114,0],[.254,.234,0],.014,BODYHI)                 // lower articulated arm
 cyl(.254,.234,0,.018,.032,'z',BODYDK);cyl(.254,.234,.018,.008,.008,'z',C.sil) // elbow hinge
 beam([.254,.234,0],[.315,.206,0],.012,BODYHI)                 // forearm
 // curved hydraulic power hose arching over the elbow
 beam([.216,.182,0],[.248,.264,0],.005,C.blk)
 beam([.248,.264,0],[.292,.254,0],.005,C.blk)
 beam([.292,.254,0],[.315,.214,0],.005,C.blk)
 cyl(.315,.194,0,.018,.024,'y',BODYDK)                         // wrist clamp collar
 cyl(.315,.184,0,.022,.008,'y',BODYHI)
 // articulated 3-prong clamp cradling the glowing lime orb
 for(let i=0;i<3;i++){
  const t=PI/6+i*2*PI/3
  const p0=[.315+cos(t)*.016,.184,sin(t)*.016]
  const p1=[.315+cos(t)*.045,.160,sin(t)*.045]
  const p2=[.315+cos(t)*.033,.124,sin(t)*.033]
  beam(p0,p1,.008,BODYHI)
  ball(p1[0],p1[1],p1[2],.009,.009,.009,BODYDK)
  beam(p1,p2,.007,BODYDK)
  ball(p2[0],p2[1],p2[2],.007,.007,.007,C.sil)
 }
 // glowing lime energy orb suspended cleanly inside the 3-prong clamp + deck bounce glow
 ball(.315,.142,0,.034,.034,.034,LIME,true,'seed')
 ball(.315,.142,0,.020,.020,.020,LIMEC,true,'seed')
 put('glowSeed',.315,.142,0,.056,.056,.056,LIME)
 cyl(.315,.094,0,.046,.003,'y','#6ce026',true)
 // Expressive tripod repair bot adjusting the glowing lime orb
 eye(F,.243,.242,.009,.043,TEAL)
 cyl(.243,.202,.004,.044,.014,'y',gold)
 for(const d of [-1,1]){
  beam([.242,.218,0],[.222,.102,d*.08],.009,C.ivo)
  beam([.243+d*.02,.275,.005],[.243+d*.038,.312,.01],.005,gold)
  ball(.243+d*.038,.312,.01,.010,.010,.010,LIME,true,'seed')
  beam([.243,.212,d*.028],[.285,.176,d*.028],.007,steel)
 }
 beam([.242,.218,0],[.265,.102,0],.009,C.ivo)
}
// ---- 5. Link Kit ------------------------------------------------------
// navy ribbed shield case, bronze bevel, silver peaks, nameplate and piston point. No L and K: the
// parts are a red slotted link, a silver link and a bronze crank, so the hero is a working linkage.
export function linkKit(F){
 const {box,cyl,ball,beam,sign,put}=F, cy=.23
 box(0,.015,-.02,.22,.03,.12,C.navy)
 box(0,cy-.055,-.04,.30,.17,.06,C.navy2)
 const hex=(dz,w,rect,tri1,tri2,col,d)=>{
  box(0,cy,dz,w,rect,d,col)
  put('tri',0,cy+rect/2,dz,w,tri1,d,col)
  put('tri',0,cy-rect/2,dz,w,tri2,d,col,0,0,PI)
 }
 hex(0,.32,.17,.05,.10,C.brz,.026)
 hex(.0135,.285,.15,.04,.085,C.navy,.008)
 for(const [x,h,w,c] of [[0,.06,.10,C.sil],[-.075,.04,.075,C.sild],[.075,.04,.075,C.sild]])put('tri',x,cy+.02,.019,w,h,.004,c)
 box(0,cy+.075,.0175,.22,.006,.003,C.sild)
 // linkage: red slotted link, silver link, bronze crank with an orange knob
 box(-.0575,cy+.01,.022,.125,.03,.008,C.red,0,0,1.107);box(-.0575,cy+.01,.0265,.07,.008,.004,C.blk,0,0,1.107)
 box(.0325,cy+.01,.0255,.16,.026,.008,C.sil,0,0,.852);box(.0325,cy+.01,.03,.09,.008,.004,C.sild,0,0,.852)
 for(const [x,y] of [[-.085,-.045],[-.03,.065],[.085,.07]])cyl(x,cy+y,.032,.008,.01,'z',C.sil)
 beam([.085,cy+.07,.028],[.075,cy-.03,.028],.005,C.brz)
 cyl(.075,cy-.04,.024,.032,.01,'z',C.brz);cyl(.09,cy-.055,.032,.009,.02,'z',C.org)
 // A chunky red crank-driven walking linkage robot alongside the intact presentation shield.
 box(.287,.012,.054,.24,.014,.14,C.navy)
 eye(F,.284,.325,.052,.053,C.red)
 for(const d of [-1,1]){
  beam([.284+d*.028,.365,.052],[.284+d*.046,.404,.052],.006,gold)
  ball(.284+d*.046,.404,.052,.012,.012,.012,sun,true,'seed')
 }
 box(.287,.229,.054,.138,.072,.066,fire)
 cyl(.289,.226,.094,.052,.024,'z',ink)
 cyl(.289,.226,.113,.038,.014,'z',gold)
 cyl(.316,.242,.132,.014,.048,'z',fire)
 for(const d of [-1,1]){
  const x=.287+d*.076
  beam([x,.232,.05],[x+d*.038,.134,.051],.019,C.red)
  cyl(x+d*.038,.134,.051,.026,.064,'z',steel)
  cyl(x+d*.038,.134,.085,.012,.012,'z',gold)
  beam([x+d*.038,.134,.051],[x-d*.016,.024,.051],.017,C.red)
  box(x-d*.016,.019,.052,.082,.038,.086,ink)
  box(x-d*.016,.032,.085,.064,.014,.026,gold)
 }
 // nameplate band, piston and clasps
 box(0,cy-.078,.022,.29,.032,.008,C.navy);box(0,cy-.058,.024,.29,.004,.006,C.brz);box(0,cy-.098,.024,.29,.004,.006,C.brz)
 sign('Link Kit',0,cy-.078,.0265,.19,.022,C.navy,'#e0aa6a')
 cyl(0,cy-.125,.022,.014,.032,'y',C.sil);cyl(0,cy-.152,.022,.014,.014,'z',C.sil);cyl(0,cy-.152,.0,.007,.06,'z',C.navy)
 for(const sx of [-1,1]){box(sx*.17,cy-.02,.0,.02,.035,.03,C.brz);box(sx*.115,cy+.098,.0,.03,.015,.03,C.brz,0,0,-sx*.35)}
}
// ---- 6. Clickle Lab Grabber -------------------------------------------
export function clickle(F){
 const {box,cyl,ball,beam,sign,put}=F, mx=-.075, cy=.265, R=.125
 box(mx,.04,0,.46,.08,.09,C.bl)
 sign('Clickle',mx-.05,.05,.046,.27,.06,C.bl,C.lime)
 box(mx+.125,.025,.047,.12,.03,.004,C.yel);sign('Grabber',mx+.125,.025,.05,.11,.024,C.yel,C.navy)
 box(mx-.14,.016,.047,.06,.026,.004,C.cyan);sign('Lab',mx-.14,.016,.05,.055,.022,C.cyan,C.navy)
 // C shaped clear tray, built from a ring of pale tiles with the cobalt rail on the outside
 const a0=.62,a1=2*PI-.62,n=14
 for(let i=0;i<n;i++){
  const a=a0+(a1-a0)*i/(n-1),x=mx+cos(a)*R,y=cy+sin(a)*R
  put('glass',x,y,-.012,.084,.064,.012,'#d9ecf3',0,0,a)
 }
 const pc=[C.bl,C.lime,C.teal,C.org,C.pink],bars=11
 for(let i=0;i<bars;i++){
  const a=a0+.13+(a1-a0-.26)*i/(bars-1),r=R+(i%3-1)*.012
  box(mx+cos(a)*r,cy+sin(a)*r,.004,.07,.022,.02,pc[(i*2)%5],0,0,a+PI/2)
  if(i%2==0)ball(mx+cos(a+.2)*(R-.014),cy+sin(a+.2)*(R-.014),.01,.013,.013,.013,i%4?C.pink:C.org)
 }
 for(let i=0;i<7;i++){const a=a0+.1+(a1-a0-.2)*i/6;box(mx+cos(a)*(R+.052),cy+sin(a)*(R+.052),.0,.07,.014,.016,C.bl,0,0,a+PI/2)}
 // A sprung two-finger pick-up droid proudly raising a luminous raspberry orb beside the pack
 const gx=.28
 box(gx,.03,.03,.11,.06,.11,C.bl)
 box(gx,.062,.03,.116,.010,.116,gold)
 ball(gx,.1,.03,.022,.022,.022,neonPink,true)
 beam([gx,.1,.03],[gx-.055,.215,.03],.013,C.lime);beam([gx,.1,.03],[gx+.055,.215,.03],.013,C.teal)
 ball(gx-.055,.215,.03,.016,.016,.016,gold);ball(gx+.055,.215,.03,.016,.016,.016,gold)
 beam([gx-.055,.215,.03],[gx-.028,.28,.03],.011,C.org);beam([gx+.055,.215,.03],[gx+.028,.28,.03],.011,C.org)
 ball(gx,.312,.03,.048,.048,.048,neonPink,true)
 put('glowSeed',gx,.312,.03,.076,.076,.076,neonPink)
 eye(F,gx,.126,.058,.046,C.bl)
 for(let i=0;i<4;i++)cyl(gx,.068+i*.012,.03,.038,.006,'y',i%2?gold:steel)
}
// ---- 7. Bedrock Lift Bridge ----------------------------------------------------------------
// Same strata colours and cream deck, new toy: an arched stone tower, a stepped pier, a lifting deck and a floating lime keystone counterweight.
export function bedrock(F){
 const {box,cyl,ball,beam,sign,put}=F
 const strata=['#e8ddc6','#566847','#c4623f','#dccb8f','#3b4652']
 box(0,.015,0,.74,.03,.32,C.olive)
 box(.02,.036,0,.16,.008,.3,'#3fb0c6')
 for(const [x,z] of [[-.02,.07],[.05,-.06],[.02,.0]])box(x,.042,z,.05,.004,.02,'#bfeaf2')
 sign('Lift Bridge',0,.015,.162,.26,.04,C.olive,C.ivo)
 strata.forEach((c,i)=>box(-.205+(i%2?.006:-.006),.03+.026+i*.052,0,.22-(i%3)*.01,.052,.22-(i%2)*.012,c))
 put('half',-.205,.1,.113,.07,.06,.006,'#1e2a33')
 ;['#e8ddc6','#566847','#c4623f','#dccb8f'].forEach((c,i)=>box(.26+(i%2?.004:-.004),.03+.026+i*.052,0,.2-i*.022,.052,.2-i*.022,c))
 box(-.205,.296,0,.2,.012,.12,C.ivo);box(.26,.242,0,.12,.012,.12,C.ivo)
 // lifting deck hinged on the tower, ivory girders and bronze rivets
 const al=.4,L=.3,px=-.1,py=.305,dx=px+L/2*cos(al),dy=py+L/2*sin(al)
 box(dx,dy,0,L,.018,.12,C.ivo,0,0,al)
 for(const sz of [-1,1])box(dx,dy+.012,sz*.06,L,.032,.012,'#e4d6b4',0,0,al)
 for(let i=0;i<4;i++){const t=-L/2+.04+i*.07;put('post',dx+cos(al)*t,dy+sin(al)*t+.02,.066,.006,.01,.006,C.brz,PI/2,0,0)}
 cyl(px,py,0,.014,.14,'z',C.brz)
 beam([-.205,.296,-.045],[-.205,.52,-.045],.012,C.ivo)
 beam([-.205,.52,-.045],[px+L*cos(al),py+L*sin(al)+.01,-.03],.004,C.brz)
 beam([-.205,.52,-.045],[-.205+.0,.43,-.045],.002,C.brz)
 beam([-.205,.52,-.045],[-.285,.45,-.045],.004,C.brz)
 ball(-.285,.41,-.045,.044,.044,.044,'#b8f040',true,'seed')
 put('glowSeed',-.285,.41,-.045,.068,.068,.068,pear)
 // Expressive two-stilt surveying bot peering over the bridge
 eye(F,.275,.423,0,.050,fire)
 box(.275,.365,0,.068,.044,.052,gold)
 for(const d of [-1,1]){
  beam([.275+d*.018,.355,0],[.275+d*.042,.248,0],.010,steel)
  box(.275+d*.042,.257,0,.040,.022,.052,C.brz)
  beam([.275+d*.034,.372,.01],[.275+d*.062,.392,.038],.008,C.ivo)
 }
 cyl(.275,.466,0,.064,.014,'y',C.ivo)
 ball(.275,.486,0,.018,.018,.018,pear,true,'seed')
}
