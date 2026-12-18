import { liloon } from './liloon.js'
import { stitchKit } from './stitch-kits.js'

// Attic rear wall. Coordinates run left to right along the customer's view.
// 134 supplies the launch windows and travel posters, 025 the sewing kits.
const pi=Math.PI,half=pi/2,{sin,cos}=Math
const cream='#fff1cf',gold='#ffbc46',ink='#171938',coral='#ef4935',teal='#08586b',
  mint='#64f6df',navy='#142654',berry='#a72d54',cake='#ffd4c3',rose='#ff7296',
  plum='#5c2045',lilac='#bc93f0',aqua='#42bcbe'

function shop({put,box,art,label},scene,body,accent){
  const oval=(...p)=>put('bead',...p)
  const disc=(x,y,z,r,c,d=.06)=>put('rod',x,y,z,r,d,r,c,half)
  const sign=(text,x,y,z,w,h)=>label(text,x,y,z,0,w,h,body,cream)
  const packet=(id,x,y,z,w,h)=>art(scene+'-'+String(id).padStart(2,'0'),x,y,z,0,w,h)
  function row(x,y,z,w,h,ids){
    const dx=w/ids.length
    box(x,y-.063,z/2+.046,w+.05,.117,z+.045,body)
    box(x,y-.087,z+.074,w+.055,.046,.025,accent)
    for(const [i,id] of ids.entries()){
      const u=x+(i+.5)*dx-w/2
      box(u,y+h/2,z-.234,dx-.018,h,.456,i%2?cream:accent)
      if(typeof id==='number')packet(id,u,y+h/2,z,dx-.04,h-.026)
      else stitchKit({put,art},id,u,y+h/2,z-.006,0,dx-.04,h-.026)
      if(!(i%2))box(u,y-.057,z+.097,.152,.072,.021,cream)
    }
  }
  return {oval,disc,sign,packet,row}
}

function moonport(api){
  const {box,put,ball,logo}=api
  const {oval,disc,sign,row}=shop(api,'134',teal,gold)
  box(0,2.982,.105,12.54,5.96,.16,navy)
  for(let j=0;j<105;j++){
    const u=-6+(j*47%103)*.117,y=2.5+(j*37%109)*.031
    ball(u,y,.192,j%5 ? .041 : .079,cream)
    if(j%9===0){
      put('gem',u,y,.223,.086,.411,.039,mint)
      put('gem',u,y,.223,.295,.078,.04,mint)
    }
  }
  for(const k of [-1,1]){
    box(k*6.14,2.98,.39,.223,5.96,.593,teal)
    box(k*6.14,2.98,.701,.055,5.95,.031,mint)
  }
  box(0,5.988,.345,12.52,.103,.526,cream)
  box(0,.101,.73,12.54,.196,1.404,teal)

  // The hanging demonstration rocket follows the same red caps as the
  // little launchers stocked below. Axis along the nose, origin at its port.
  const a=.434,x=-3.232,y=4.046
  function hull(kind,u,v,z,w,h,d,c,angle=0){
    put(kind,x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z,w,h,d,c,0,0,a+angle)
  }
  for(let j=0;j<8;j++){
    const u=-2.03-.087*j
    hull('bead',u,.113+sin(j*4.72)*.132,.842+(j%2)*.107,.598,.413+.036*j,.503,j%3?cream:mint)
  }
  for(const k of [-1,1]){
    hull('bead',-1.18,k*.621,1.062,1.296,.547,.552,coral,-k*.47)
    hull('bulb',-1.703,k*.87,1.065,.147,.147,.147,gold)
  }
  hull('rod',-1.821,0,1.061,.612,.398,.613,gold,half)
  hull('rod',-1.628,0,1.061,.859,.212,.859,teal,half)
  hull('bead',0,0,1.064,3.891,1.65,1.523,cream)
  hull('spire',1.831,0,1.065,1.099,1.368,1.094,coral,-half)
  hull('rod',1.257,0,1.065,1.254,.123,1.254,gold,half)
  hull('bead',-.926,0,1.751,1.342,.359,.358,coral,.213)
  // A stowaway at the porthole.
  disc(x,y,1.801,1.253,teal,.227)
  disc(x,y,1.93,1.087,gold)
  disc(x,y,1.971,.94,navy)
  for(let j=0;j<12;j++)ball(x+.585*cos(j*pi/6),y+.585*sin(j*pi/6),1.929,.054,cream)
  function passenger(x,y,z,s,c,phase){
    const draw=(shape,u,v,t,w,h,d,tint,rx,rz)=>
      put(shape,x+s*u,y+s*v,z+t*s*.32,w*s,h*s,d*s*.32,tint,rx,0,rz)
    liloon(draw,c,phase,true)
  }
  passenger(x,y-.421,2.119,.822,'#c7f258',1)
  row(-3.26,.258,1.322,5.565,.597,[1,1,1,1,1,1,1,1])
  row(-3.26,.986,1.278,5.565,.597,[6,6,6,6,6,6,6,6,6,6,6,6])
  box(-3.26,1.736,.726,5.652,.242,1.393,teal)
  sign('ROCKET  HIGHER',-3.26,1.74,1.435,3.114,.202)
  // Orbitot directs launch from the end of the runway. Two desk toys
  // between the launchers and the full-size display repeat its silhouette.
  api.figure('orbitot',-1.414,1.857,.87,1.664,.095)
  for(const k of [-1,1])api.figure('orbitot',-3.122+k*.374,1.857,.998,.699,.237-k*.157)
  for(let j=0;j<3;j++){
    const u=-5.634+j*.72
    put('rod',u,2.091,.91,.306,.48,.306,cream)
    put('spire',u,2.474,.91,.329,.31,.331,coral)
    disc(u,2.183,1.064,.145,teal)
    for(const k of [-1,1])oval(u+.16*k,1.997,.925,.153,.313,.152,coral,0,0,k*.35)
  }

  // Three rounded launch bays. Raised port surrounds and little passengers
  // repeat above the matching assortment of boxed and unboxed buddies.
  box(2.812,3.06,.325,6.542,5.953,.234,teal)
  box(2.812,5.124,.538,6.688,1.909,.187,cream)
  for(const k of [-1,1])for(const angle of [0,half]){
    put('gem',2.812+2.898*k,5.157,.648,.154,.817,.092,coral,0,0,angle)
  }
  logo('moonport',2.812,5.111,.716,4.936,1.702)
  const flight=['#9de94b','#ff8bba','#ffce47']
  for(const [i,c] of flight.entries()){
    const u=.661+i*2.154
    for(const [d,z,tint] of [[2.078,.56,coral],[1.968,.612,cream],[1.772,.672,ink]])disc(u,3.155,z,d,tint,.131)
    passenger(u,2.39,.893,1.515,c,i)
    row(u,.272,1.351,2.113,.663,[3,3,3])
    row(u,1.067,1.285,2.113,.656,[4,5,4])
    box(u,1.977,.797,2.144,.446,1.369,cream)
    sign('GATE   0'+(i+1),u,1.978,1.497,1.167,.246)
  }
}

function patchwork(api){
  const {box,put,ball,logo}=api
  const {oval,disc,sign,packet,row}=shop(api,'025',berry,cream)
  const thread=[rose,gold,aqua,lilac]
  // Padded quilt panels with button tufts, framed by tailor's measuring tapes.
  box(0,2.92,.099,12.52,5.84,.157,plum)
  for(let j=0;j<4;j++)for(let i=0;i<13;i++){
    const x=(i-6)*.932,y=2.599+j*.928
    box(x,y,.232,.925,.922,.106,(i+j)%2?cake:'#f7aeaa')
    put('gem',x,y,.289,.56,.555,.067,(i+j)%2?'#f9b9af':'#ec8989')
  }
  for(const k of [-1,1]){
    box(6.114*k,2.96,.485,.264,5.917,.836,gold)
    for(let j=0;j<42;j++)box(k*6.168, .122+j*.137,.916,j%4 ? .074 : .145,.024,.024,plum)
  }
  box(0,.098,.728,12.472,.193,1.41,plum)
  function button(u,y,z,d,c){
    disc(u,y,z,d,c,.112)
    disc(u,y,z+.064,d*.811,cream,.043)
    disc(u,y,z+.091,d*.678,c,.041)
    for(const a of [-1,1])for(const b of [-1,1])disc(u+a*.114*d,y+b*.114*d,z+.114,d*.128,plum,.024)
  }
  // A mint-green sewing machine pulling a strip of patches through its foot.
  row(3.253,.231,1.343,5.053,.815,['curl','curl','loom','loom','zip','loom','loom','curl','curl'])
  row(3.253,1.181,1.295,5.053,.775,['loom','loom','curl','curl','curl','curl','loom','loom'])
  box(3.254,2.128,.761,5.178,.329,1.435,berry)
  sign('STITCH   &   STYLE',3.247,2.119,1.491,3.638,.259)
  box(3.278,2.418,1.104,4.739,.273,1.198,aqua)
  box(4.629,3.455,1.033,1.511,2.264,1.119,aqua)
  box(3.271,4.155,1.032,3.851,1.081,1.139,aqua)
  for(const u of [1.404,4.692])oval(u,4.141,1.032,1.134,1.108,1.138,aqua)
  box(1.478,3.765,1.098,.903,1.169,.945,aqua)
  put('rod',1.475,2.956,1.17,.101,.698,.104,plum)
  box(1.606,2.653,1.221,.384,.097,.479,gold)
  for(let i=0;i<5;i++){
    const x=1.365+i*.502
    box(x,2.587,1.326,.492,.048,1.016,thread[i%4])
    box(x,2.441,1.833,.492,.331,.047,thread[i%4])
    for(let j=-1;j<2;j++)box(x+j*.131,2.429,1.859,.088,.022,.025,cream)
  }
  // Two Soft Studio plush minis share the stitched fabric with the sample.
  for(const k of [-1,1])api.figure(k<0?'dozer':'lumi_velvet',2.869+k*.395,2.611,1.286,.654,-.263-k*.178)
  button(4.629,3.541,1.636,1.136,rose)
  for(let i=0;i<5;i++)button(1.614+i*.476,4.077,1.621,.374,thread[i%4])
  for(let i=0;i<9;i++)put('rod',4.533,4.766+i*.127,1.142,i===0||i===8?1.198:.959,.127,1.014,i===0||i===8?cream:rose)
  box(4.157,5.661,1.475,.065,.059,.377,berry)
  const stitches=[[4.142,5.653],[1.727,5.241],[0.98,4.483],[0.98,3.385],[1.475,3.158]]
  for(let i=1;i<stitches.length;i++){
    const [x,y]=stitches[i-1],[u,v]=stitches[i]
    box((u+x)/2,(v+y)/2,1.646,Math.hypot(u-x,v-y),.039,.039,berry,0,0,Math.atan2(v-y,u-x))
  }
  box(1.475,3.154,1.401,.037,.037,.524,berry)
  // Colour-sorted rolls of felt and pegs of trim in the narrow upright.
  box(.078,2.41,.475,1.222,4.538,.883,berry)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=-.316+i*.394,y=.794+j*1.173
    packet(13,x,y,.929,.328,.893)
    put('rod',x,y+.483,.974,.058,.392,.058,gold,half)
  }
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const x=-.316+i*.394,y=3.938+j*.423
    disc(x,y,1.155,.383,thread[(i+j)%4],.721)
    disc(x,y,1.523,.175,cream,.021)
  }
  // A fitted sewing basket with a scalloped rim and a stack of fleece.
  for(let i=0;i<2;i++){
    const a=i?'zip':'tuft',b=i?'tuft':'zip'
    row(-3.255,.237+.799*i,1.349,5.234,.664,[a,a,b,b,b,a,b,b,b,a,a])
  }
  // Bring the basket almost level with the sewing machine. Leave all four
  // paws on the lining, between the button tufts and the scalloped edge.
  box(-3.245,2.058,.917,5.336,.506,1.78,plum)
  sign('PATCHWORK  PALS',-3.246,2.043,1.821,3.233,.253)
  for(let i=0;i<17;i++)oval(-.744-i*.313,2.343,1.783,.341,.284,.223,cream)
  api.figure('patchgrowl',-2.026,2.311,1.023,1.931,.14)
  for(let j=0;j<5;j++){
    const y=2.418+j*.259
    const x=-4.781-(j%2 ? .106 : 0)
    box(x,y,.863,1.69,.248,.817,thread[(j+2)%4])
    for(const k of [-1,1])put('rod',x+k*.839,y,.863,.252,.814,.252,thread[(j+2)%4],half)
    box(x-.44,y,.863,.236,.25,.831,cream)
    for(let l=0;l<5;l++)box(x-.116+.16*l,y,1.278,.095,.023,.021,cream)
  }
  // A pincushion spinning its own fleece. Patchgrowl's stitched button
  // (Gallery 48) becomes one big sight organ. The spun cloud picked up
  // at the end of its thread follows Fleece Cumula's loose curl (552).
  const pin=-5.009,base=3.58
  const stitch=(x,y,u,v,z,d,c)=>box(pin+(x+u)/2,base+(y+v)/2,z,
    Math.hypot(u-x,v-y)+.009,d,d,c,0,0,Math.atan2(v-y,u-x))
  const yarn=[[.366,.35],[.524,.41],[.598,.592],[.732,.676],[.905,.615],
    [.945,.479],[.898,.348],[.8,.272]]
  for(let i=1;i<yarn.length;i++){
    const [x,y]=yarn[i-1],[u,v]=yarn[i]
    stitch(x,y,u,v,.791,.071,plum)
    stitch(x,y,u,v,.831,.034,gold)
  }
  for(const [x,h,d] of [[.679,.131,.222],[.798,.166,.271],[.922,.107,.184]]){
    oval(pin+x,base+h,.927,d,d,.284,cream)
    oval(pin+x-.007,base+h-.041,1.009,d*.857,d*.652,.171,cake)
  }
  button(pin+.777,base+.163,1.082,.211,rose)
  // Three pins fan out of the top, their stems buried in the fabric.
  for(const [x,y,c] of [[-.669,.484,aqua],[-.536,.625,rose],[-.342,.726,gold]]){
    stitch(-.073,.198,x,y,.933,.046,ink)
    ball(pin+x,base+y,.949,.164,ink)
    ball(pin+x,base+y,.992,.133,c)
    ball(pin+x-.019,base+y+.021,1.046,.037,cream)
  }
  oval(pin,base+.304,.874,.989,.592,.593,plum,0,0,.108)
  oval(pin,base+.337,.944,.942,.518,.519,teal,0,0,.108)
  // The revolving button is held between the two lips of the spool.
  for(const s of [-1,1]){
    put('rod',pin+s*.011,base+.331+s*.248,.918,.881,.072,.517,s>0?aqua:gold,0,0,.102)
    for(let j=-2;j<=2;j++)box(pin+j*.15,base+.326+s*.225+j*.014,1.125-.012*j*j,
      .031,.094,.064,cream,0,0,-.405)
  }
  const eye=pin+.032
  disc(eye,base+.326,1.175,.53,ink,.096)
  disc(eye,base+.326,1.228,.457,gold,.076)
  disc(eye,base+.326,1.267,.37,plum,.057)
  // A thread of gold passes through both holes of the slanted pupil.
  put('gem',eye+.017,base+.334,1.309,.237,.334,.046,mint,0,0,-.27)
  for(const s of [-1,1]){
    ball(eye+.017+s*.014,base+.334+s*.054,1.342,.086,ink)
    for(const a of [-.786,.786])box(eye+s*.331,base+.304+s*.04,1.15,.117,.024,.029,cream,0,0,a)
  }
  box(eye+.017,base+.334,1.381,.021,.118,.018,gold,0,0,-.26)
  ball(eye-.029,base+.403,1.367,.056,cream)
  box(-3.48,3.378,1.279,.187,2.134,.046,cream)
  box(-3.48,4.414,1.018,.188,.063,.57,berry)
  for(let i=0;i<4;i++)button(-3.48,2.686+i*.417,1.347,.354,thread[i])
  box(-2.829,5.293,.599,6.129,1.755,.366,berry)
  for(let j=0;j<28;j++)for(const k of [-1,1])box(.059-j*.213,5.298+k*.811,.794,.122,.04,.02,cream)
  logo('patchwork',-2.839,5.312,.84,5.233,1.546)
}

export const skyWalls=[
  {name:'Moon Buddies',key:'moonport',ref:134,dept:43,level:2,x:16,z:45.98,width:12.6,build:moonport},
  {name:'Soft Studio',key:'patchwork',ref:25,dept:40,level:2,x:-16,z:45.98,width:12.6,build:patchwork},
]
