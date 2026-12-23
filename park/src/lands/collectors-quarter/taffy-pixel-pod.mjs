// Taffy Circuit Pixel Pod: the coral arched shell, pixel screen and candy-tube wordmark.
import * as T from 'three'
import {cos,sin} from '../../core/scene-context.mjs'
import {turnY,turnZ} from '../../core/quaternions.mjs'
export function buildTaffyPixelPod(kit){
 const {put,sign,frame,Y1,FL,tau,LIME,COB,PINK,YEL,AQUA,VIO,plate,pt,face,join,radial,turned,wire,gold,silver,pool,enamel,PI}=kit
 // Station at (-15.7, 76.8), facing south: backdrop panel 1.89 m south of the north run L2/W (z 79.05), 1.8 m clear of the felt fins (x -18.41).
 // =====================================================================================================
 {
  const f=frame(-15.7,Y1,76.8,-PI/2),ink='#240f31',cream='#ffefc2'
  const beats=['#ff318e','#ffc711','#17efff','#ca59ff']
  const vertex=(x,h,v,c,k=1,a=1)=>pt(f.at(x,h,v),c,k,a)
  const line=(p,r,c=gold)=>wire(p.map(b=>f.at(...b)),r,c)
  const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i))
  const tile=(x,y,v,w,h,c,top=c)=>{
   const p=(i,j)=>vertex(x+i*w*.5,y+j*h*.5,v,j>0?top:c)
   face(p(-1,-1),p(1,-1),p(1,1),p(-1,1))
  }
  const sideTile=(u,y,v,d,h,c,top=c)=>{
   const p=(i,j)=>vertex(u,y+j*h*.5,v+i*d*.5,j>0?top:c)
   face(p(-1,-1),p(1,-1),p(1,1),p(-1,1))
  }
  // Stacked contours in the panel plane. Sloping shoulders catch a peach
  // bounce from below and a cooler, very narrow highlight on top.
  function relief(x,y,path,layers){
   let last
   for(const [s,v,c] of layers){
    const ring=path.map(([u,h])=>vertex(x+s*u,y+s*h,v,c,.84+.18*sin(Math.atan2(h,u)-.42)))
    if(last)join(last,ring)
    else for(let i=1;i<ring.length-1;i++)face(ring[0],ring[i],ring[i+1])
    last=ring
   }
   for(let i=1;i<last.length-1;i++)face(last[0],last[i],last[i+1])
  }
  const cut=(w,h,r)=>[[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]]
  function dial(x,y,n,sections){
   let last
   for(const [r,v,c,teeth=0] of sections){
    const ring=row(n,(a,j)=>{
     const d=r+(j%2)*teeth
     return vertex(x+d*cos(a),y+d*sin(a),v,Array.isArray(c)?c[j%c.length]:c,.79+.2*sin(a-.57)+.13*cos(4*a))
    })
    if(last)join(last,ring)
    last=ring
   }
   for(let i=1;i<n-1;i++)face(last[0],last[i],last[i+1])
  }
  function glow(x,y,v,w,h,c,k){
   const edge=row(12,a=>vertex(x+w*cos(a),y+h*sin(a),v,c,1,0))
   for(let i=0;i<12;i++)face(vertex(x,y,v,c,1,k),edge[i],edge[(i+1)%12])
  }
  // Warm 8-petal projected floor bloom in lightWash (0 extra draw calls)
  function petalBloom(u,v,r,col='#ffbb52',inner='#ffe99e',op=.58){
   const [x,,z]=f.at(u,0,v),y=FL+.018
   pool(x,y,z,1.72*r,1.56*r,col,op*.72,16)
   for(let i=0;i<8;i++){
    const a=i*tau/8+.22
    const petal=(s,w,alpha)=>pt(radial(x,y+.001,z,r*s,a+w),inner,1,alpha)
    face(petal(.16,0,op*.55),petal(.58,-.24,op*.92),petal(.96,-.12,op*.68),petal(.96,.12,op*.68))
    face(petal(.16,0,op*.55),petal(.96,.12,op*.68),petal(.58,.24,op*.92))
   }
  }
  // Flush walkable glowing 6-petal purple & gold lotus step-pad on the hardwood floor
  function flowerPad(u,v,R,ang=0){
   const [x,,z]=f.at(u,0,v),y0=FL+.013
   pool(x,FL+.017,z,R*1.45,R*1.38,'#ff9452',.48,14)
   pool(x,FL+.019,z,R*1.08,R*1.04,'#2c0e3d',.78,12)
   for(let k=0;k<6;k++){
    const a=ang+k*tau/6
    const p=(rad,da,hh,c)=>pt(radial(x,y0+hh,z,rad,a+da),c)
    // Plump faceted amethyst outer petal
    const lo=[p(R*.24,-.34,0,'#4f1774'),p(R*.72,-.42,0,'#5e1d8a'),p(R*1.02,0,0,'#692096'),p(R*.72,.42,0,'#5e1d8a'),p(R*.24,.34,0,'#4f1774')]
    const hi=[p(R*.26,-.28,.026,'#a34be0'),p(R*.70,-.35,.031,'#c976ff'),p(R*.95,0,.028,'#e09eff'),p(R*.70,.35,.031,'#c976ff'),p(R*.26,.28,.026,'#a34be0')]
    join(lo,hi,false)
    for(let i=1;i<hi.length-1;i++)face(hi[0],hi[i],hi[i+1])
    // Glowing golden inner petal teardrop flush on the petal top
    const gp=(rad,da,c)=>pt(radial(x,y0+.034,z,rad,a+da),c)
    face(gp(R*.24,0,'#ffaa22'),gp(R*.56,-.18,'#ffdc4a'),gp(R*.82,0,'#fff59c'),gp(R*.56,.18,'#ffdc4a'))
   }
   turned(x,y0+.014,z,10,[[R*.26,0,'#7b2ea6'],[R*.22,.024,'#ffbe38'],[R*.13,.032,'#fff3a8'],[0,.034,'#ffffff']])
  }
  const jewel=(x,y,v,w,h,d,c,a=0)=>f.part('stone',x,y,v,w,h,d,c,a,0,true)
  const pebble=(x,y,z,w,h,d,c,a=0)=>f.part('round',x,y,z,w,h,d,c,a)
  const onStand=(u,v,n,profile)=>turned(-15.7+u,6.72,76.8-v,n,profile)

  // =========================================================================
  // 1) HERO PIXEL POD PLINTH (1.22 x 0.82 m, preserving PIXEL POD crisp & clear)
  // =========================================================================
  pool(-15.7,FL+.019,76.8,.92,.72,'#1e0a2c',.92,16)
  f.part('box',0,.115,0,1.16,.05,.76,'#240b2d')
  f.part('box',0,.145,0,1.21,.016,.81,'#d48654')
  f.part('box',0,.415,0,1.2,.54,.8,'#411539')
  f.part('box',0,.695,0,1.22,.05,.82,'#ffc786',0,0,true)
  tile(0,.415,.401,1.2,.52,'#210c2d','#5a194b')
  tile(0,.695,.411,1.22,.05,'#e38057',cream)
  for(const s of [-1,1]){
   sideTile(s*.602,.415,0,.8,.52,'#280e34','#541747')
   sideTile(s*.612,.695,0,.82,.05,'#e38057',cream)
   f.part('box',s*.588,.415,.402,.014,.52,.014,'#c97668')
   // Luminous cream-gold vertical accent bars flanking the PIXEL POD plaque
   f.part('box',s*.502,.39,.418,.014,.17,.012,'#fff0b8',0,0,true)
   glow(s*.502,.39,.424,.045,.12,'#ffd882',.42)
  }
  relief(0,.39,cut(.455,.111,.025),[[1,.405,'#260a20'],[1,.418,'#c8726e'],[.972,.43,'#57193d']])
  sign('Pixel Pod',...f.at(0,.39,.432),.86,.16,'#52193e',f.ry,cream)
  beats.forEach((c,i)=>{
   const x=-.45+i*.3
   tile(x,.594,.403,.248,.062,ink)
   tile(x,.594,.405,.222,.038,c)
   tile(x,.606,.406,.208,.009,'#fff6dc')
   glow(x,.594,.408,.215,.092,c,.64)
  })
  pool(-15.7,6.722,76.8,.59,.36,'#671d43',.91)
  pool(-15.7,6.723,76.62,.52,.22,'#ff9648',.28,12)
  for(const x of [-.24,.24])for(const z of [-.09,.09]){
   pool(...f.at(x,.723,z),.135,.085,'#411036',.95,8)
   onStand(x,z,10,[[.061,0,'#8f2950'],[.066,.016,'#ff9eb8'],[.061,.036,'#ffd4c4'],[.047,.05,'#b43051']])
  }
  // Raspberry charging puck in turquoise light ring on front-right plinth corner
  onStand(.42,.265,16,[[.122,0,ink],[.121,.015,'#126080'],[.108,.024,'#7affff'],[.094,.024,'#0ddce5'],[.084,.012,ink],[.058,.012,ink],[.049,.028,'#c7206e'],[.029,.04,'#ff4ea8'],[0,.042,'#ffbad0']])
  jewel(.408,.764,.276,.012,.008,.01,'#fff7fc')
  pool(...f.at(.42,.723,.265),.195,.155,'#23fcff',.76)

  // =========================================================================
  // 2) TAFFY CIRCUIT MULBERRY VELVET SIGNBOARD (Preserved crisp & unobstructed)
  // =========================================================================
  relief(0,1.85,cut(.9,1.15,.029),[[.995,-.36,'#501e4b'],[1,-.347,'#bc5074'],[1,-.325,'#763050'],[.99,-.317,'#350e32']])
  for(const sx of [-.84,.84])for(const sy of [.76,2.92])dial(sx,sy,6,[[.018,-.315,'#9e483c'],[.012,-.308,'#ffcf78']])
  glow(0,2.50,-.314,.84,.54,'#ff6ab8',.22)
  const logo=(x,y)=>[(x-768)*.00115,2.512-(y-466)*.00110]
  const letters=[
   ['#ff377c','M285 299H486 M351 299Q393 299 393 350V453',290,300,YEL],
   ['#ff8c00','M502 454L577 318Q599 276 623 318L687 454 M545 399H658',596,397,'#00a2ff'],
   ['#009fff','M744 454V350Q744 294 795 294H858 M749 372H852',774,364,YEL],
   ['#ff5798','M927 454V351Q927 294 978 294H1041 M931 382H1070',960,375,'#00dea7'],
   ['#a9e900','M1114 295L1197 386L1280 295M1197 381V454',1197,382,PINK],
   ['#bf81ff','M361 543C117 499 135 751 376 687',220,669,YEL],
   ['#00dfa4','M449 544V695',449,544,PINK],
   ['#ffbd00','M527 698V584Q527 543 567 543H607C676 543 664 614 609 614H560L661 698',565,614,'#00acff'],
   ['#ff5d97','M847 546C684 500 682 737 857 693',764,609,'#00dea7'],
   ['#17baff','M928 547V637C928 728 1062 724 1062 637V547',1061,595,YEL],
   ['#aa6cff','M1151 544V696',1151,544,PINK],
   ['#ff8412','M1234 544H1365M1292 548V698',1292,575,'#00abff']
  ]
  plate(...f.at(0,2.512,-.303),1.7664,1.1264,0,'taffy enamel',(a,w,h)=>{
   a.scale(w/1536,h/1024);a.translate(0,46)
   a.lineCap='round';a.lineJoin='round'
   const stroke=(path,c,width,dy=0)=>{
    a.save();a.translate(0,dy);a.lineWidth=width;a.strokeStyle=c
    a.stroke(new Path2D(path));a.restore()
   }
   const rainbow=a.createLinearGradient(120,400,1400,400)
   ;['#ff61ad','#a482ff','#ff689d','#ffe747','#60ffbf','#25afff','#ffeb24'].forEach((c,i)=>rainbow.addColorStop(i/6,c))
   const orbit='M215 659C-442 441 1561 -132 1351 342C1186 661 257 957 248 728 M1157 161C1730 131 1278 534 1112 545'
   a.shadowBlur=13;a.shadowColor='#fd648e'
   stroke(orbit,rainbow,29);a.shadowBlur=0;stroke(orbit,'#fff9df',5,-6)
   for(const [d,k] of [[115,-.1],[102,1],[82,2],[65,3],[39,4],[10,5]]){
    for(const [c,path] of letters){
     stroke(path,k<0?'#791c48':k===1?'#fff4d9':k===2?'#922247':k===3?c:k===4?'#ffffff3d':'#fff5edc0',d,k<0?9:k===4?-8:k===5?-21:0)
    }
   }
   stroke('M285 299H344Q395 299 395 344V414M596 397Q700 397 722 470M449 544V658M565 614L664 653M764 609H888Q942 609 963 663M1151 544V658M1292 575V682','#fff8d9',14)
   for(const [c,d] of [['#fffbe2',22],[YEL,10]])stroke('M1197 382Q1196 442 1141 454Q1061 468 1061 595',c,d)
  })
  for(const [,,x,y,c] of letters)dial(...logo(x,y),8,[[.038,-.305,'#a64c51'],[.035,-.29,'#fffaec'],[.026,-.286,cream],[.021,-.276,c],[.014,-.268,c]])
  for(const [x,y,r,c] of [[206,428,.05,PINK],[413,808,.055,'#a8fd0a'],[1173,167,.078,AQUA]]){
   const [u,h]=logo(x,y)
   dial(u,h,12,[[r,-.305,'#ff8a8d'],[r*.92,-.282,'#ffeca9'],[r*.82,-.254,c],[r*.52,-.237,c],[r*.33,-.23,'#f2ffff']])
   glow(u,h,-.281,r*2.25,r*2.25,c,.54)
  }
  for(let i=0;i<4;i++){
   const [x,y]=logo(1292,129),a=i*PI/2
   const star=(d,b,c)=>vertex(x+d*cos(b),y+d*sin(b),-.275,c)
   face(star(0,0,cream),star(.015,a-.79,cream),star(.068,a,PINK),star(.015,a+.79,cream))
  }

  // =========================================================================
  // 3) HERO PIXEL POD SYNTH KIOSK (Glossy coral-tangerine chassis, rainbow
  //    equalizer screen, lime D-pad, cobalt tempo wheel, chrome orb arch)
  // =========================================================================
  const arch=[[-.292,-.38],[.292,-.38],[.346,-.358],[.378,-.30]]
  for(let i=0;i<=14;i++)arch.push([.328*cos(i*PI/14),.114+.276*sin(i*PI/14)])
  arch.push([-.378,-.30],[-.346,-.358])
  relief(0,1.14,arch,[
   [.9,-.164,'#f86442'],[.98,-.151,'#ff9a5e'],[1,-.12,'#f2462e'],[1,-.032,'#ff9452'],
   [.974,-.024,'#981d38'],[.974,-.016,'#731a40'],[1,-.01,'#ffc68a'],[1,.112,'#ff662c'],
   [.984,.141,'#ffaa54'],[.946,.155,'#fff5c8'],[.926,.158,'#ff703e'],[.902,.157,'#d93c32'],
   [.886,.163,'#ff9966']
  ])
  // Subtle warm coral specular halo along top crest of the Pod
  glow(0,1.46,.164,.28,.09,'#ffe8a6',.32)
  for(let i=-4;i<=4;i++){
   const l=.15+.18*cos(i*.42)
   tile(0,1.22+i*.042,-.166,l,.022,'#751b3b','#381333')
   tile(0,1.225+i*.042,-.168,l*.88,.005,beats[(i+4)%4])
  }
  // West glowing aqua/violet side acoustic vent & east cartridge dock
  for(const s of [-1,1]){
   const q=turnZ(s*.104).multiply(turnY(s*PI/2))
   for(const [v,w,h,d,c] of [[.358,.072,.154,.024,'#a8164f'],[.366,.059,.14,.024,VIO],[.378,.051,.126,.019,'#0467ba'],[.384,.038,.114,.022,AQUA],[.399,.018,.086,.009,'#e2fffd']]){
    put('round',...f.at(s*v,1.061,.038),w,h,d,c,q,0,0,true)
   }
  }
  glow(-.385,1.061,.065,.11,.17,AQUA,.44)
  // Clipped Echo Mix coiled spiral shell on right cheek (clear whorl head-on)
  const echo=frame(-15.315,7.074,76.76,-.74)
  echo.part('post',0,0,.006,.116,.076,.116,'#5b2f64',0,PI/2)
  echo.part('post',0,0,.048,.108,.032,.108,'#ffe3c2',0,PI/2,true)
  echo.part('post',0,0,.066,.094,.012,.094,'#1466d8',0,PI/2,true)
  wire(row(23,(_,j)=>{
   const a=j*.54,r=.090-.0038*j
   return echo.at(r*cos(a),r*sin(a),.08)
  }),.0135,['#7ae8ff','#ffe1a8','#ffffff','#ffba7a','#4078e8'])
  echo.part('round',0,0,.082,.03,.03,.018,'#ff9e38',0,0,true)
  // Recessed apricot control well, chunky illuminated lime '+' D-pad & milled cobalt tempo wheel
  relief(0,.906,cut(.304,.116,.038),[[1.04,.162,'#8c1438'],[1.02,.17,'#ffda90'],[1,.175,'#a62e14'],[.962,.184,'#ff7a1a']])
  const cross=[[-1,-.26],[-.91,-.38],[-.38,-.38],[-.38,-.91],[-.26,-1],[.26,-1],[.38,-.91],[.38,-.38],[.91,-.38],[1,-.26],[1,.26],[.91,.38],[.38,.38],[.38,.91],[.26,1],[-.26,1],[-.38,.91],[-.38,.38],[-.91,.38],[-1,.26]]
  let pad
  for(const [r,v,c] of [[.102,.185,ink],[.093,.192,'#2f3610'],[.089,.214,'#6d9a02'],[.085,.234,'#f0ff6b'],[.076,.239,'#bfff00']]){
   const band=cross.map(([x,y])=>vertex(-.121+x*r,.906+y*r,v,c,.88+.2*y))
   if(pad)join(pad,band)
   pad=band
  }
  for(let i=0;i<pad.length;i++)face(pad[i],pad[(i+1)%pad.length],vertex(-.121,.906,.239,'#e8ff32'))
  glow(-.121,.906,.192,.145,.145,LIME,.36)
  for(const u of [-.252,.016])dial(u,.906,8,[[.016,.185,'#a6341c'],[.011,.195,'#ffd872']])
  dial(.154,.906,24,[[.103,.185,'#e23e24'],[.096,.198,'#ffdf78'],[.090,.199,ink],[.081,.201,'#11295f',.007],[.081,.245,['#1458e2','#07397d'],.007],[.075,.258,'#8ad8ff'],[.069,.263,'#0a84ff']])
  dial(.163,.958,8,[[.011,.265,'#fffff5']])
  glow(.154,.906,.198,.13,.13,'#38b4ff',.28)
  for(let i=0;i<9;i++){
   const a=.18+i*.349
   f.part('box',.154+.104*cos(a),.906+.104*sin(a),.195,.0065,i%2?.01:.017,.005,cream,a-PI/2,0,true)
  }
  // Glowing cyan status LED jewel above D-pad
  dial(-.259,1.066,10,[[.026,.162,'#a62247'],[.022,.172,'#ffe4a0'],[.019,.182,'#0558d8'],[.011,.187,'#38b8ff']])
  tile(-.264,1.073,.188,.008,.007,'#f2ffff')
  glow(-.259,1.066,.189,.055,.055,AQUA,.42)
  // Sliced opalescent rainbow bezel & glowing recessed pixel equalizer matrix
  const sx=.022,sy=1.265
  const opal=['#ff5ec0','#df78ff','#8e8cff','#4ce4ff','#fff8b5','#ffa654','#ff7dc6']
  dial(sx,sy,32,[[.262,.162,'#a42b42'],[.256,.176,'#ffad68'],[.249,.195,opal],[.236,.209,'#fff9d6'],[.230,.210,opal.slice().reverse()],[.222,.209,'#581d48'],[.213,.200,'#100716']])
  glow(sx,sy,.208,.285,.285,'#ffc2f2',.22)
  for(let i=-11;i<=11;i++){
   const d=.018*i,w=2*Math.sqrt(.044-d*d)
   tile(sx+d,sy,.201,.003,w,'#2d2030')
   tile(sx,sy+d,.201,w,.003,'#2d2030')
  }
  for(let i=0;i<4;i++){
   const x=sx-.144+.096*i,c=beats[i]
   glow(x,sy,.206,.095,.090,c,.54)
   for(let a=0;a<4;a++)for(let b=0;b<(i===3?5:3);b++){
    if(i<3)tile(x+(a-1.5)*.018,sy+(b-1)*.022,.205,.0155,.0195,c,['#ff92d0','#fffb78','#a8ffff'][i])
    else if(a===0||a===3||b===0||b===4)tile(x+(a-1.5)*.022,sy+(b-2)*.0165,.205,.0095,.0095,c,'#f5c8ff')
   }
  }
  for(let i=0;i<5;i++){
   const p=(a,r,alpha)=>vertex(sx+r*cos(a),sy+r*sin(a),.207,'#e6fbff',1,alpha)
   const a=1.80+i*.14
   face(p(a,.182,i*.13),p(a,.204,.34),p(a+.14,.204,.15),p(a+.14,.182,.22))
  }
  // Arched chrome flex-tube antenna & 4 luminous pastel synth-orbs (3 threaded, 4th violet hovering!)
  const track=new T.CatmullRomCurve3([[-.193,1.465],[-.251,1.652],[-.154,1.812],[.051,1.908],[.255,1.900],[.436,1.820]].map(([x,y])=>new T.Vector3(x,y,0)))
  line(track.getPoints(17).map(p=>p.toArray()),.023,['#c6fafd','#ffffff','#ffb4fd','#8a6ee0','#54b2f6','#ffeca4','#fec6ef'])
  for(const s of [-1,1]){
   turned(...f.at(.193*s,1.465,0),10,[[.048,-.063,'#c4243e'],[.049,.018,'#ff8c80'],[.043,.029,'#ffe5ee'],[.026,.029,'#c8d4e0'],[.023,.020,ink],[0,.020,ink]])
  }
  glow(.193,1.495,.02,.05,.04,VIO,.34)
  function bead(i,x,y,z,theta,phi){
   const d=new T.Vector3(cos(theta)*cos(phi),sin(theta),-sin(phi)*cos(theta))
   const up=new T.Vector3(-cos(phi)*sin(theta),cos(theta),sin(phi)*sin(theta))
   const nose=new T.Vector3(sin(phi),0,cos(phi)),center=new T.Vector3(x,y,z)
   const c=beats[i],light=['#ffa8d6','#fff388','#98ffff','#f0b0ff'][i]
   let last
   for(const [u,r,col] of [[-.070,.026,ink],[-.075,.029,light],[-.074,.042,c],[-.040,.069,c],[0,.082,light],[.041,.067,c],[.074,.040,c],[.075,.027,light],[.070,.026,ink],[-.070,.026,ink]]){
    const ring=row(12,a=>{
     const p=center.clone().addScaledVector(d,u).addScaledVector(nose,r*cos(a)).addScaledVector(up,r*sin(a))
     return vertex(...p.toArray(),col,.72+.28*sin(a)+.22*cos(3*a+.4))
    })
    if(last)join(last,ring)
    last=ring
   }
   f.part('stone',x-.018,y+.048,z+.058,.024,.013,.009,'#ffffff',.18,0,true)
   glow(x,y,z-.025,.155,.155,c,.46)
  }
  for(const [i,t] of [.46,.63,.8].entries()){
   const p=track.getPointAt(t),d=track.getTangentAt(t)
   bead(i,p.x,p.y,0,Math.atan2(d.y,d.x),0)
  }
  bead(3,.532,1.798,.015,.08,.715)
  for(const s of [-1,1])f.part('box',.556+s*.042,1.924,.012,.020,.082,.014,'#fff05a',-.38-s*.26,0,true)

  // =========================================================================
  // 4) LEFT RECESSED GLOWING NEON WAVEFORM RAILS ON SIGNBOARD
  // =========================================================================
  for(let i=0;i<4;i++){
   const h=1.861-i*.151,c=beats[i]
   const score=i===0?[[0,0],[.18,0],[.18,1],[.37,1],[.37,0],[.58,0],[.58,1],[.79,1],[.79,0],[1,0]]
    :i===1?[[0,0],[.25,1],[.25,0],[.5,1],[.5,0],[.75,1],[.75,0],[1,1]]
    :Array.from({length:17},(_,j)=>[j/16,.5-.5*cos(j*PI/4)])
   for(const v of [-.308,-.38]){
    const x=v>-.35?-.645:0,w=v>-.35?.352:1.05
    tile(x,h,v-.002,w+.060,.134,'#1a0822','#461844')
    tile(x,h,v,w+.044,.118,'#240c26','#331236')
    for(const s of [-1,1])f.part('stone',x+s*(w*.5+.012),h,v+.004,.016,.016,.016,'#ffd28c')
    if(i===3){
     for(let k=-3;k<=3;k++)f.part('stone',x+k*w*.132,h,v+.003,.014,.014,.014,k%2?c:'#f4c6ff',0,0,true)
    }else line(score.map(([a,b])=>[x+w*(a-.5),h+.072*(b-.5),v+.003]),.010,[c,c,'#fffbe6',c,c])
    glow(x,h,v+.004,w*.72,.092,c,.42)
   }
  }

  // =========================================================================
  // 5) LOW FLANKING PURPLE/BRASS BELLOWS STAGES & 4 DANCING TOY RHYTHM-BOTS
  // =========================================================================
  const eye=(x,y,z,shut)=>{
   if(shut)line([[x-.015,y+.005,z],[x,y-.005,z],[x+.015,y+.005,z]],.005,[ink,ink,ink])
   else {tile(x,y,z,.024,.031,'#3a1034','#170a24');tile(x+.004,y+.007,z+.001,.008,.010,cream)}
  }
  for(const s of [-1,1]){
   const tx=s*.915,tv=-.01,tw=.58,td=.42
   pool(...f.at(tx,FL-Y1+.019,tv),.36,.28,'#1d0a2c',.86,10)
   f.part('box',tx,.138,tv,tw,.092,td,'#531d47')
   f.part('box',tx,.188,tv,tw+.016,.016,td+.016,'#e99364',0,0,true)
   f.part('box',tx,.198,tv,tw-.046,.010,td-.046,'#240b30')
   tile(tx,.138,tv+td*.5+.002,tw,.086,'#2b0d33','#662254')
  }
  const botSpecs=[
   {u:-1.07,v:.04,lift:.12,bodyH:.44,c:beats[0]}, // Pink cube dancer with stomp boots & wind-up key
   {u:-.81, v:-.04,lift:.20,bodyH:.50,c:beats[1]}, // Gold double-cone cymbal dancer
   {u:.78,  v:.02,lift:.18,bodyH:.60,c:beats[2]}, // Aqua zigzag coil-spring dancer
   {u:1.05, v:.06,lift:.10,bodyH:.372,c:beats[3]} // Purple hollow-square dancer with wind-up key
  ]
  botSpecs.forEach(({u,v,lift,bodyH,c},i)=>{
   const baseY=.203
   pool(...f.at(u,baseY+.003,v),.135,.125,'#ffba3a',.82,10)
   // Glowing warm-gold pleated accordion bellows
   turned(...f.at(u,baseY,v),6,[
    [.098,0,'#c64c24'],[.096,.012,'#ffe486'],[.060,.022,'#d85a26'],
    [.098,lift*.26,'#ffbf36'],[.060,lift*.44,'#c24822'],
    [.098,lift*.66,'#ffe264'],[.060,lift*.84,'#cc5224'],
    [.096,lift,'#fff2a6'],[0,lift,ink]
   ])
   glow(u,baseY+lift*.5,v+.10,.15,.13,'#ffba42',.44)
   const y=bodyH
   if(i===0||i===3){
    const s=i===0?-1:1
    line([[u+s*.078,y,v],[u+s*.115,y,v]],.009)
    for(const b of [-1,1])line(row(8,t=>[u+s*(.118+.020*cos(t)),y+b*.020+.020*sin(t),v]).concat([[u+s*.138,y+b*.020,v]]),.006)
   }
   if(i===0){
    // Dancing pink cube bot with chunky stomp boots
    for(const s of [-1,1]){
     line([[u+.032*s,y-.052,v],[u+.052*s,y-.098+s*.015,v+.022]],.011,gold)
     jewel(u+.050*s,y-.102+s*.018,v+.038,.048,.034,.062,s<0?PINK:'#ff7840',.25*s)
    }
    relief(u,y,cut(.086,.070,.014),[[.88,v-.064,'#8a1544'],[1,v-.044,'#ff6ba4'],[1,v+.048,'#ff207d'],[.91,v+.059,'#ffaac6'],[.87,v+.062,c]])
    jewel(u,y+.076,v,.015,.020,.015,YEL)
    tile(u,y-.024,v+.066,.032,.014,ink)
    tile(u+.005,y-.020,v+.068,.012,.008,cream)
    for(const s of [-1,1])eye(u+s*.036,y+.010,v+.066,false)
   }else if(i===1){
    // Gleaming gold double-cone cymbal dancer
    turned(...f.at(u,y,v),8,[
     [.052,-.096,'#a85224'],[.066,-.086,'#ffd25c'],[.012,-.030,'#e88e18'],
     [.088,.056,'#ffe652'],[.078,.065,cream],[0,.065,'#b85024']
    ])
    for(const s of [-1,1]){
     const cu=u+s*.102,ch=y+.028+s*.046
     line([[u+s*.028,y,v],[cu,y-.032,v],[cu,ch,v+.036]],.007,gold)
     f.part('post',cu,ch,v+.038,.058,.014,.058,'#ffc828',s*.68,.84,true)
     jewel(cu,ch,v+.066,.024,.024,.020,cream)
    }
    for(const s of [-1,1])eye(u+s*.034,y+.022,v+.066,false)
   }else if(i===2){
    // Aqua zigzag head bouncing on tall chrome coil spring
    line(row(22,(_,j)=>[u+.045*cos(j*1.05),baseY+lift+.01+j*.0085,v+.034*sin(j*1.05)]),.010,silver)
    const zig=[[-.092,.048],[-.048,-.008],[0,.052],[.048,-.008],[.092,.048]]
    const band=(h,z,col)=>zig.map(([du,b])=>vertex(u+du,y+b+h,z,col))
    const bottom=band(-.070,v+.050,'#0588a8'),top=band(0,v+.050,'#7cfff0')
    join(bottom,top,false);join(top,band(0,v-.046,'#13dccd'),false)
    join(bottom,band(-.070,v-.046,'#145379'),false)
    join(band(-.070,v-.046,'#137d8e'),band(0,v-.046,c),false)
    for(const s of [-1,1])f.part('box',u+.028*s,y+.094,v,.013,.044,.013,YEL,-s*.36,0,true)
    // Tiny brass wind-up key on right flank of spring
    line([[u+.046,y-.08,v],[u+.082,y-.08,v]],.007)
    for(const b of [-1,1])line(row(6,t=>[u+.086+.016*cos(t),y-.08+b*.015+.015*sin(t),v]).concat([[u+.102,y-.08+b*.015,v]]),.005)
    for(const s of [-1,1])eye(u+s*.035,y-.032,v+.054,true)
   }else{
    // Cute purple hollow-square frame bot with smiling eyes on lower rim
    const ring=(w,h,z,col)=>cut(w,h,.014).map(([a,b])=>vertex(u+a,y+b,z,col))
    const o=ring(.092,.064,v+.064,'#e094ff'),hole=ring(.062,.028,v+.064,'#a541f4')
    join(o,hole);join(o,ring(.092,.064,v-.064,'#6639b8'));join(hole,ring(.062,.028,v-.064,'#4c1482'))
    join(ring(.092,.064,v-.064,VIO),ring(.062,.028,v-.064,'#943ddb'))
    for(const s of [-1,1])eye(u+s*.032,y-.046,v+.068,true)
   }
  })

  // =========================================================================
  // 6) EXPRESSIVE MINT/LAVENDER FIN-CRESTED ALIEN KID ON THE HARDWOOD FLOOR
  //    Leaning dynamically from left of plinth to press the green '+' D-pad!
  //    Zero occlusion of PIXEL POD, screen, dial, or walkable west lane.
  // =========================================================================
  {
   const mint='#84e2b4',boot='#8c74ee',bootHi='#d4b8ff'
   const boots=[[-.79,.56,-.06],[-.67,.47,.04]]
   boots.forEach(([bu,bv,yaw],bi)=>{
    pool(...f.at(bu,FL-Y1+.020,bv),.12,.09,'#220b2f',.88,10)
    // Chunky periwinkle spring boot sole & rounded toe cap
    pebble(bu+.032,.118,bv-.015,.082,.034,.054,'#492f80',yaw)
    pebble(bu+.028,.146,bv-.012,.078,.042,.050,boot,yaw)
    pebble(bu+.060,.144,bv-.016,.042,.032,.044,bootHi,yaw)
    // Stacked glowing lilac spring coils wrapping shin
    for(let j=0;j<3;j++){
     turned(...f.at(bu+.008+j*.008,.168+j*.024,bv-.004),8,[[.038,0,'#52328e'],[.044,.010,bootHi],[.037,.020,'#7a5fd4']])
    }
    // Slender mint leg angling forward to hip
    const hip=bi===0?[-.61,.56,.46]:[-.56,.56,.43]
    line([[bu+.016,.225,bv-.008],[bu+.095,.40,bv-.045],hip],.028,['#4ea688','#9ef5c8','#c8ffe0','#6cc49e','#3e8470'])
   })
   // Cozy leaning coral-red & marigold patterned hoodie vest (faceted tubular torso)
   const spine=[[-.61,.54,.45,.108,.082,'#d43f3c'],[-.56,.64,.42,.118,.092,'#f05240'],[-.51,.75,.39,.112,.088,'#ff6b4a'],[-.47,.83,.37,.082,.068,'#ff8c4e']]
   let prevTorso
   for(const [tu,th,tv,rw,rd,col] of spine){
    const rRing=row(10,(a)=>vertex(tu+rw*cos(a),th,tv+rd*sin(a),col,.82+.18*sin(a+.6)))
    if(prevTorso)join(prevTorso,rRing)
    else for(let i=1;i<rRing.length-1;i++)face(rRing[0],rRing[i],rRing[i+1])
    prevTorso=rRing
   }
   for(let i=1;i<prevTorso.length-1;i++)face(prevTorso[0],prevTorso[i],prevTorso[i+1])
   // Marigold chevron trim bands across the hoodie vest
   for(const [u0,h0,v0,u1,h1,v1] of [
    [-.66,.56,.51,-.59,.62,.52],[-.59,.62,.52,-.52,.56,.50],
    [-.64,.65,.49,-.57,.71,.50],[-.57,.71,.50,-.50,.65,.48]
   ])line([[u0,h0,v0],[u1,h1,v1]],.009,gold)
   // Cozy folded hood collar behind neck & warm gold sleeve cuffs
   pebble(-.50,.85,.39,.098,.052,.092,'#ff6042',-.42)
   pebble(-.47,.87,.37,.074,.032,.072,'#ffb04e',-.32)
   // Expressive tilted mint alien head looking eagerly at the Pod
   pebble(-.43,.96,.37,.122,.112,.098,mint,-.18)
   pebble(-.37,.94,.38,.062,.054,.062,'#a4f4c8',-.12)
   // Sweeping 4-blade translucent-look indigo-lavender forked crystal crest
   for(let i=0;i<4;i++){
    const q=i-1.5
    const baseA=vertex(-.44,1.02+.02*q,.38,'#c6a8ff')
    const baseB=vertex(-.52,.94+.03*q,.39,'#48228e')
    const tip=vertex(-.78+.04*Math.abs(q),1.05+.082*q,.38+.02*q,'#ea96ff')
    const ridge=vertex(-.63,1.05+.058*q,.43,'#885eff')
    const cap=vertex(-.60,1.07+.050*q,.32,'#9cbaff')
    face(baseA,baseB,ridge);face(baseB,tip,ridge);face(baseA,cap,ridge);face(ridge,cap,tip)
    face(baseA,cap,baseB);face(baseB,cap,tip)
   }
   // Big expressive glowing amber profile eye & happy smile
   pebble(-.354,.978,.424,.044,.062,.024,'#531e3a',.14)
   pebble(-.350,.978,.432,.038,.054,.022,'#ffbe34',.14)
   jewel(-.335,.980,.446,.020,.040,.015,'#2f0d24')
   jewel(-.340,.998,.458,.009,.013,.007,'#ffffff')
   jewel(-.330,.968,.456,.005,.006,.005,'#fff4c2')
   line([[-.370,.920,.418],[-.346,.913,.414],[-.328,.924,.406]],.005,[ink,ink,ink])
   // Left bracing arm onto tabletop corner & right reaching arm pressing lime '+' D-pad
   pebble(-.49,.79,.32,.046,.048,.042,'#ff9e3d')
   line([[-.49,.79,.32],[-.49,.755,.33],[-.45,.738,.34]],.026,['#58b498','#b8ffcb','#8cf5ae','#58b28c','#3d8072'])
   pebble(-.44,.736,.34,.046,.022,.036,mint)
   pebble(-.48,.78,.44,.048,.050,.042,'#ff9e3d')
   line([[-.48,.78,.44],[-.36,.815,.37],[-.235,.898,.27]],.027,['#58b498','#c2ffd0','#94f8b2','#5eb892','#3f8474'])
   pebble(-.220,.904,.258,.040,.028,.028,mint)
   for(let j=-1;j<=1;j++)pebble(-.190,.906+j*.016,.242+Math.abs(j)*.010,.034,.012,.014,mint,.18*j)
  }

  // =========================================================================
  // 7) CHEERFUL ROUND PURPLE ALIEN ONLOOKER CLAPPING ON RIGHT BENCH
  //    Tucked neatly along the right north shelf run (clear walkable floor!).
  // =========================================================================
  {
   const bu=2.10,bv=-1.42
   // Low mulberry-velvet listening bench against L2/W front (v = -1.74..-1.18)
   pool(...f.at(bu,FL-Y1+.019,bv),.76,.36,'#1f0a2e',.86,12)
   f.part('box',bu,.168,-1.46,1.24,.152,.56,'#4d1c4c')
   f.part('box',bu,.252,-1.46,1.26,.026,.58,'#76316e')
   tile(bu,.175,-1.178,1.24,.152,'#2c0e38','#65245d')
   tile(bu,.252,-1.168,1.26,.024,'#cc7354','#ffc482')
   // Seated purple alien body in cozy plum-and-gold trimmed cloak
   pool(...f.at(bu,.268,bv),.22,.18,'#260c36',.82,10)
   turned(...f.at(bu,.266,bv),12,[
    [.185,0,'#521a58'],[.192,.018,'#ffbd42'],[.178,.034,'#7a2b82'],
    [.158,.15,'#9842a8'],[.122,.24,'#b25ec4'],[.094,.285,'#ffc852'],[0,.29,'#6c2474']
   ])
   jewel(bu,.522,bv+.112,.024,.024,.014,'#ffe478')
   // Dangling cute lilac legs & little rounded feet over front bench edge
   for(const s of [-1,1]){
    const lu=bu+s*.082
    line([[lu,.285,bv+.14],[lu+s*.008,.195,bv+.25],[lu+s*.012,.135,bv+.27]],.025,['#7d54b8','#c89cff','#ebd4ff','#a676df','#5b3890'])
    pebble(lu+s*.014,.128,bv+.29,.036,.026,.048,'#d6b2ff')
   }
   // Big cheerful round glossy lavender-purple head tilted subtly toward the Pod
   turned(...f.at(bu,.665,bv+.02),14,[
    [0,-.125,'#6b3c9e'],[.095,-.102,'#9c64d8'],[.148,-.035,'#c696ff'],
    [.156,.035,'#dfbeff'],[.118,.102,'#f2deff'],[0,.128,'#c99eff']
   ])
   // Signature single curled spiral lilac antenna/ear rising from crown
   line([
    [bu,.78,bv],[bu+.02,.85,bv],[bu+.07,.91,bv+.01],[bu+.04,.96,bv+.02],
    [bu-.03,.95,bv+.03],[bu-.05,.89,bv+.02],[bu-.01,.86,bv+.02]
   ],.024,['#7640b2','#c692ff','#f2dcff','#a46ee0','#592c8f'])
   // Chunky golden headphones over head
   line(row(13,(_,j)=>{
    const a=j*PI/12
    return [bu+.165*cos(a),.665+.152*sin(a),bv+.02]
   }),.018,gold)
   for(const s of [-1,1]){
    f.part('post',bu+s*.164,.665,bv+.02,.058,.044,.058,'#e59a32',PI/2)
    f.part('post',bu+s*.178,.665,bv+.02,.046,.018,.046,'#ffe278',PI/2,0,true)
    put('band',...f.at(bu+s*.172,.665,bv+.02),.056,.056,.24,'#ffbe3b',0,PI/2,0,true)
   }
   // Happy joyful closed-crescent smiling eyes, rosy cheeks & cheerful grin
   for(const s of [-1,1]){
    const eu=bu-.020+s*.055
    line([[eu-.024,.682,bv+.168],[eu,.696,bv+.174],[eu+.024,.682,bv+.168]],.007,[ink,ink,ink])
    f.part('seed',eu+s*.015,.645,bv+.162,.024,.016,.012,'#ff86c0',0,0,true)
   }
   line([[bu-.048,.632,bv+.168],[bu-.020,.616,bv+.174],[bu+.008,.632,bv+.168]],.006,[ink,ink,ink])
   // Expressive lilac arms happily clapping above a glowing coral mini pocket-pod on lap!
   for(const s of [-1,1]){
    line([[bu+s*.135,.505,bv+.06],[bu+s*.115,.465,bv+.16],[bu+s*.042,.505,bv+.20]],.022,['#7c50b8','#cf9eff','#f0dcff','#a472de','#5d3692'])
    pebble(bu+s*.036,.510,bv+.21,.034,.032,.026,'#e4c8ff',s*.35)
   }
   // Mini pocket coral Pixel Pod in lap + 3 cheerful golden clap-rhythm sparkles!
   f.part('box',bu-.01,.435,bv+.18,.092,.106,.038,'#ff6e48',0,-.25)
   f.part('post',bu-.01,.452,bv+.204,.028,.012,.028,ink,0,PI/2)
   f.part('band',bu-.01,.452,bv+.207,.032,.032,.26,AQUA,0,0,true)
   f.part('box',bu-.028,.405,bv+.204,.022,.022,.010,LIME,0,0,true)
   jewel(bu+.022,.405,bv+.204,.014,.014,.010,COB)
   for(const [du,dh,rot] of [[-.05,.59,.45],[0,.62,0],[.05,.59,-.45]]){
    f.part('box',bu+du,dh,bv+.22,.014,.052,.010,'#fff06a',rot,0,true)
   }
   glow(bu,.54,bv+.22,.16,.14,'#ffd868',.34)
  }

  // =========================================================================
  // 8) HARDWOOD FLOOR ENHANCEMENTS: GLOWING 6-PETAL LOTUS STEP-PADS &
  //    WARM RADIAL PETAL LIGHT BLOOMS (Strictly in Pixel Pod floor zone!)
  // =========================================================================
  flowerPad(-1.52,1.02,.35,.15)
  flowerPad(-1.56,.30,.32,.48)
  petalBloom(1.48,.58,.64,'#ffb448','#ffe898',.62)
  petalBloom(2.12,-.25,.58,'#ffac42','#ffe48e',.56)
  petalBloom(2.88,-.82,.50,'#ffa63c','#ffdf86',.48)
  pool(-15.7,FL+.017,75.85,.95,.68,'#ffaa4e',.32,14)

  // =========================================================================
  // 9) LEFT FLUTED TANGERINE ACOUSTIC FIN NOTE-LIGHTS & TUNING-FORK SEEDLINGS
  //    (Scoped ONLY to z 75.3..78.1 beside Pixel Pod; Listening Room untouched!)
  // =========================================================================
  {
   const finZ=[75.3,76.0,76.7,77.4,78.1]
   const budCols=['#ffda54','#e286ff','#54e8ff','#ff9466']
   finZ.forEach((fz,fi)=>{
    // Crisp glowing vertical warm-cream accent light tuck along upper fin ridge
    put('box',-18.392,8.32,fz-.06,.024,.42,.024,'#fff2b8',0,0,0,true)
    face(pt([-18.38,8.05,fz-.12],'#ffd870',1,0),pt([-18.38,8.05,fz+.02],'#fff4b8',1,.42),pt([-18.38,8.56,fz+.02],'#fff4b8',1,.42),pt([-18.38,8.56,fz-.12],'#ffd870',1,0))
    if(fi>0){
     const c=budCols[(fi-1)%budCols.length]
     const bx=-18.52,by=6.235
     // Glowing translucent orb + golden miniature tuning-fork seedling in fin groove
     pool(bx+.14,FL+.018,fz,.44,.34,c,.46,10)
     turned(bx,by,fz,8,[[.066,0,'#582144'],[.058,.014,'#e89c46'],[.046,.024,'#2c1030']])
     turned(bx,by+.076,fz,10,[[0,-.054,'#6e2c5c'],[.056,-.018,c],[.062,.022,c],[.036,.056,'#fff4d6'],[0,.062,'#ffffff']])
     put('seed',bx+.018,by+.092,fz,.022,.022,.022,'#fffbe8',0,0,0,true)
     wire([[bx,by+.13,fz],[bx,by+.195,fz]],.011,gold)
     wire([[bx,by+.30,fz-.044],[bx,by+.208,fz-.038],[bx,by+.190,fz],[bx,by+.208,fz+.038],[bx,by+.30,fz+.044]],.011,gold)
    }
   })
  }

  // =========================================================================
  // 10) PACKED BACKGROUND LISTENING SHELVES (L2/W: left & right boutique bays)
  // =========================================================================
  const shelf=(u,h,w)=>{
   f.part('box',u,h-.038,-2.03,w,.076,.55,'#6b2e4d')
   tile(u,h-.015,-1.753,w,.024,'#c26550','#ffd282')
  }
  // Left shelf bays (visible left of signboard, u = -2.28 .. -1.10)
  for(let j=0;j<3;j++){
   const x=-2.02+.355*j
   f.part('box',x,1.914,-2.115,.024,.024,.395,'#c47834')
   line(row(16,a=>[x+.154*cos(a),1.756+.162*sin(a),-1.961]).concat([[x+.154,1.756,-1.961]]),.012,silver)
   jewel(x,1.916,-1.92,.038,.038,.038,YEL)
   for(let i=-2;i<=2;i++)jewel(x+.154*sin(i*.46),1.756-.162*cos(i*.46),-1.961,.046,.048,.048,beats[(j+i+4)%4])
   f.part('box',x,1.976,-1.873,.21,.021,.095,cream,0,0,true)
  }
  glow(-1.66,1.82,-2.18,.68,.38,'#ffa238',.42)
  // Left middle shelf: stacked mint & periwinkle collectible synth boxes
  shelf(-1.66,1.16,1.18)
  for(const [bx,bw,bh,col,lid] of [[-2.04,.28,.22,'#4ea0c8','#8ce0ff'],[-1.72,.26,.34,'#7ec482','#c6f5a4'],[-1.40,.26,.36,'#88cc8a','#d2faae']]){
   f.part('box',bx,1.16+bh*.5,-1.94,bw,bh,.24,col)
   f.part('box',bx,1.16+bh+.016,-1.94,bw+.016,.032,.255,lid)
   tile(bx,1.16+bh*.58,-1.818,bw*.66,.038,'#fff2a8','#ffe070')
  }
  f.part('box',-1.66,1.59,-1.90,.86,.016,.09,'#ffe8a6',0,0,true)
  glow(-1.66,1.38,-2.18,.62,.32,'#ff9e36',.38)
  // Left lower shelf: two angled satin-lined plum trays of glowing collectible sound orbs
  shelf(-1.66,.60,1.18)
  for(const [ti,tx] of [-1.94,-1.38].entries()){
   f.part('box',tx,.70,-1.94,.46,.16,.30,'#541e4d',0,-.24)
   f.part('box',tx,.72,-1.92,.40,.10,.24,'#2d0d34',0,-.24)
   for(let k=0;k<4;k++){
    const ox=tx-.135+k*.09
    jewel(ox,.76,-1.91,.044,.044,.044,beats[(ti*2+k)%4])
   }
  }
  glow(-1.66,.86,-2.18,.60,.28,'#ff9634',.36)

  // Right shelf architectural dividers & warm brass-lipped bays
  for(const du of [1.24,2.66,3.76])f.part('box',du,1.06,-2.04,.095,1.94,.56,'#4d1c4a')
  // Right Bay 1: upper tier (3 Pixel Pod retail cartons) + lower tier (echo spiral blister cards & mini synth)
  shelf(1.95,1.06,1.32)
  for(let i=0;i<3;i++){
   const x=1.55+i*.40
   f.part('box',x,1.31,-1.93,.29,.48,.16,'#642256')
   tile(x,1.47,-1.848,.26,.095,'#c23e7e','#6a2956')
   tile(x,1.45,-1.844,.14,.014,cream)
   tile(x,1.22,-1.846,.19,.175,'#f25018','#ffa46c')
   dial(x,1.295,8,[[.086,-1.844,'#ffaf6a'],[.064,-1.836,VIO],[.056,-1.831,ink]])
   for(let j=0;j<4;j++)tile(x+(j-1.5)*.022,1.295,-1.829,.016,.014,beats[j])
   for(const s of [-1,1])jewel(x+s*.048,1.178,-1.836,.020,.020,.012,s<0?LIME:COB)
   for(let j=-1;j<2;j++)jewel(x+j*.048,1.402-.012*j*j,-1.834,.022,.024,.022,beats[j+1])
  }
  shelf(1.95,.462,1.32)
  for(let i=0;i<2;i++){
   const x=1.52+i*.34
   f.part('box',x,.695,-1.92,.25,.42,.12,'#342254')
   tile(x,.83,-1.858,.22,.082,'#7c62c8','#4b3682')
   dial(x,.66,10,[[.094,-1.852,'#a4d8f2'],[.082,-1.822,'#7c62ff'],[.070,-1.808,'#1548b2']])
   line(row(14,(_,k)=>[x+(.070-k*.0042)*cos(.84*k),.66+(.070-k*.0042)*sin(.84*k),-1.798]),.009,silver)
  }
  // Right Bay 2: miniature golden triangular string synth (harp) + orbital chime globe on brass pedestals
  shelf(3.21,.703,1.02)
  turned(...f.at(3.16,.703,-1.945),10,[[.11,0,'#8c4a24'],[.095,.028,'#e5a040'],[.032,.042,'#ffd878'],[.026,.12,'#c87c32']])
  const keys=[[2.89,.831,-1.945],[3.16,1.475,-1.945],[3.50,1.018,-1.945],[2.89,.831,-1.945]]
  line(keys,.024,gold)
  for(let j=0;j<3;j++)jewel(...keys[j],.044,.044,.042,beats[j])
  for(let i=1;i<10;i++){
   const t=i/10,u=2.89+.61*t,top=t<.443?.831+1.454*t:1.475-.820*(t-.443)
   line([[u,.831+.187*t,-1.945],[u,top,-1.945]],.006,[cream,YEL,'#ffe6b2'])
  }
  turned(...f.at(3.52,.703,-1.914),8,[[.075,0,'#7e4022'],[.062,.024,'#e5a040'],[.018,.24,'#c87c32']])
  jewel(3.52,1.008,-1.914,.096,.090,.092,VIO)
  line(row(14,a=>[3.52+.135*cos(a),1.008+.032*cos(a)+.048*sin(a),-1.914+.108*sin(a)]),.010,gold)
  // Right Bay 3: pair of split amethyst hand drums with brass lashings, chartreuse skins & mallets
  shelf(4.19,.703,.82)
  for(const s of [-1,1]){
   const x=4.16+s*.195,dh=s*.028
   turned(...f.at(x,.703,-2.03),10,[
    [.116,0,'#521238'],[.130,.048,'#ff9e4c'],[.154,.195,'#b444f6',.016],
    [.156,.322+dh,'#58227e'],[.170,.346+dh,'#ffaa48'],[.156,.368+dh,cream],
    [.136,.372+dh,'#b8e420'],[.078,.373+dh,'#e4ff6a'],[0,.373+dh,'#4c9c46']
   ])
   for(let k=0;k<6;k++){
    const a=k*tau/6,a2=(k+.5)*tau/6
    line([[x+.130*cos(a),.75,-2.03+.130*sin(a)],[x+.162*cos(a2),1.04+dh,-2.03+.162*sin(a2)]],.006,gold)
   }
   line([[x-.112,.734,-1.81],[x+.084,.736,-1.81]],.014,gold)
   jewel(x+.096,.746,-1.81,.040,.040,.040,LIME)
  }
  // Warm golden under-shelf downlights & soft bay washes across all right bays
  for(const x of [1.62,2.28,3.21,4.18]){
   f.part('box',x,1.977,-1.911,.39,.034,.20,'#6d3456')
   f.part('box',x,1.954,-1.911,.28,.014,.14,'#ffe8aa',0,0,true)
   glow(x,1.76,-2.18,.42,.44,'#ff9a2e',.50)
  }
  f.part('box',1.95,1.02,-1.91,.96,.014,.09,'#ffe4a2',0,0,true)
  glow(1.95,.78,-2.18,.58,.32,'#ff9830',.34)
 }

 // =====================================================================================================
 // ECHO PULSE (Products #281, active again; #282 retired) and EFFECTS DIAL (Products #283) -- music2 seat.
 // Echo Pulse: an alien drum for the bohemian music corner of the north run L2/W. The rawhide skin, surf wave and kraft tag are gone.
 // imgB45 (Local Astra's B4 master): the head now carries the master's carved copper rim with its ECHO PULSE lettering and rope lashings, flowing glass
}
