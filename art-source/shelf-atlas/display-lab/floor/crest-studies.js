// Three dimensional interpretations of the plates in Neon's 298bfed and 6d50293.
// Each relief is built into the mast in metres. Keep the front title and
// the address under the violet pin editable in the department directory.
const midnight='#141738',lagoon='#07445c',gold='#ffbc47',brass='#ae562d'
const light='#fff2bd',jade='#35d6be',ice='#a4fff7',coral='#ff5a8b',berry='#7c2856'
const {sin,cos,PI}=Math

export function crown(id,kit,y,z){
  const design={7:houses,11:pocket,21:lock,24:arcade}[id]
  if(!design)return false
  // Lift the relief off the surface one layer at a time so even a
  // glancing view down the aisle sees the bevels without depth flicker.
  function slab(x,v,w,h,d,tint,a=0,u=0){
    kit.box(x,y+v-h/2,z+u,w,h,d,tint,0,a)
  }
  function diamond(x,v,r,d,tint){slab(x,v,r,r,d,tint,PI/4)}
  function disc(x,v,r,d,c){
    slab(x,v,2*r,.81*r,d,c)
    slab(x,v,.81*r,2*r,d+.003,c)
    slab(x,v,1.702*r,1.702*r,d+.006,c)
    for(const k of [-1,1])slab(x,v,1.78*r,.95*r,d+.009+(k+1)*.002,c,k*PI/4)
  }
  design(slab,diamond,disc)
  return true
}

// A miniature street. The three gables repeat the roofs of the lockets
// below and a lamplighter's star sits on the high central chimney.
function houses(slab,diamond,disc){
  const tile='#18847d',shingle='#0d565d'
  slab(.021,-.017,3.771,.746,.177,gold)
  slab(.021,-.017,3.7,.673,.19,midnight)
  slab(.021,.344,4.013,.121,.217,light)
  slab(.021,.41,3.975,.043,.232,brass)
  slab(.021,-.38,3.784,.048,.213,light)
  for(let i=-10;i<=11;i++)diamond(.176*i+.016,.314,.071,.226,i%2?gold:light)
  for(const k of [-1,1]){
    const x=k*1.735+.034
    slab(x,.024,.126,.7,.217,gold)
    slab(x,.029,.056,.641,.229,light)
    diamond(x,-.263,.227,.201,gold)
  }
  // Window pairs are lit even in the eaves on the return face.
  for(const [x,s,c] of [[-1.15,.76,tile],[1.235,.76,tile],[.04,1,'#d94362']]){
    const top=.396+.635*s
    slab(x,.479,.969*s,.175,.169,shingle)
    for(let i=0;i<5;i++){
      const v=.415+(.106+i*.099)*s
      slab(x,v,(1.246-i*.221)*s,.114*s,.178+i*.002,i%2?c:shingle)
    }
    for(const k of [-1,1]){
      slab(x+k*.362*s,top-.303*s,.977*s,.137*s,.194,brass,-k*.702)
      slab(x+k*.362*s,top-.28*s,.976*s,.093*s,.213,light,-k*.702)
      slab(x+k*.362*s,top-.237*s,.976*s,.044*s,.221,c,-k*.702)
    }
    const v=.4+.217*s
    disc(x,v,.185*s,.235,brass)
    disc(x,v,.14*s,.252,light)
    for(const a of [0,PI/2])slab(x,v,.032,.31*s,.284+(a?.004:0),gold,a)
  }
  // Cantilevered lamp with a tiny diamond below the warm glass.
  slab(2.039,.348,.764,.068,.174,brass)
  slab(2.314,.218,.039,.296,.174,gold)
  diamond(2.314,.077,.23,.204,gold)
  slab(2.314,-.091,.29,.309,.215,berry)
  slab(2.314,-.091,.209,.251,.224,light)
  slab(2.314,-.091,.097,.239,.235,'#fffdf0')
  slab(2.314,-.259,.32,.068,.22,gold)
  diamond(2.314,-.358,.112,.236,coral)
  slab(.04,1.151,.026,.28,.156,gold)
  for(const a of [0,PI/2])slab(.04,1.249,.069,.434,.167+a*.01,gold,a)
  diamond(.04,1.249,.208,.19,midnight)
  diamond(.04,1.249,.156,.201,'#b484fd')
  diamond(.04,1.249,.083,.222,light)
}

function pocket(slab,diamond,disc){
  const pink='#fe4891',blue='#38e7dc',purple='#6041b0'
  // The raised screen protects the name between thumb pads. The two
  // curled leads end in suspended crystal pendants like the pocket pets.
  slab(.124,0,3.78,.873,.149,berry)
  slab(.124,0,3.706,.792,.171,blue)
  slab(.125,.019,2.715,.757,.184,pink)
  slab(.125,.019,2.627,.691,.198,midnight)
  for(const k of [-1,1]){
    const x=.125+1.628*k
    slab(x,.005,.501,.929,.174,purple,-k*.053)
    slab(x,-.027,.471,.893,.206,blue,-k*.053)
    slab(x+k*.036,-.322,.445,.334,.217,pink,-k*.157)
    slab(x+k*.03,-.302,.394,.044,.225,light,-k*.157)
    for(let j=0;j<5;j++){
      const a=j*.507
      slab(x+k*(.145*sin(a)-.056),.45+.171*(1-cos(a)),.051,.143,.201+j*.004,ice,-k*(PI/2-a))
    }
    disc(x+k*.012,.776,.088,.225,pink)
    disc(x+k*.012,.776,.055,.247,light)
  }
  const x=-1.504
  for(const a of [0,PI/2]){
    slab(x,.05,.129,.373,.227+a*.004,lagoon,a)
    slab(x,.05,.068,.32,.241+a*.004,midnight,a)
  }
  diamond(x,.05,.061,.258,ice)
  for(const [u,v,c] of [[1.648,.048,gold],[1.828,.166,pink],[1.842,-.06,purple]]){
    disc(u,v,.099,.22,midnight)
    disc(u,v,.074,.243,c)
    diamond(u-.018,v+.014,.031,.27,light)
  }
  // Star fins and a suspended charm on the free end of the case.
  for(const k of [-1,1]){
    const h=k===1?.36:.05
    slab(2.154,h,.432,.15,.202,purple,k*.472)
    slab(2.152,h+.023,.397,.08,.218,ice,k*.472)
  }
  diamond(2.083,.216,.195,.229,pink)
  diamond(2.083,.216,.123,.245,light)
  slab(2.184,-.186,.036,.351,.201,gold)
  diamond(2.184,-.331,.192,.227,purple)
  diamond(2.184,-.331,.131,.244,ice)
  slab(.127,.461,.66,.115,.227,pink)
  disc(.127,.637,.191,.174,gold)
  disc(.127,.637,.116,.193,midnight)
  diamond(.127,.497,.16,.236,light)
  diamond(.127,.497,.12,.252,purple)
}

function lock(slab,diamond,disc){
  // Bolted lock gate, feeder pipes and a deep wheel housing. The paddle
  // on the canal below actually turns on the same orange axle.
  const rust='#b13a1c',copper='#ff6b21'
  slab(-.19,0,3.704,.826,.154,brass)
  slab(-.19,0,3.633,.764,.18,copper)
  slab(-.19,0,3.478,.64,.199,midnight)
  for(const s of [-1,1]){
    for(let j=-5;j<=5;j++)diamond(-.19+j*.29,s*.351,.046,.214,light)
    const u=-.19+s*1.743
    slab(u,0,.094,.726,.204,rust)
    for(const k of [-1,1])diamond(u,k*.28,.087,.218,gold)
  }
  for(const s of [-1,1]){
    slab(.018+s*.227,.54,.524,.094,.159,brass,-s*.432)
    slab(.018+s*.227,.58,.524,.053,.179,gold,-s*.432)
    slab(.018+s*.405,.472,.101,.224,.194,gold)
  }
  diamond(.018,.652,.232,.205,gold)
  diamond(.018,.652,.161,.225,'#734bb8')
  diamond(.018,.652,.08,.238,light)
  const x=2.075,v=.139
  disc(x,v,.557,.195,midnight)
  for(let i=0;i<12;i++){
    const a=i*PI/6,dx=cos(a),dy=sin(a)
    const u=x+.498*dx,h=v+.498*dy
    slab(u,h,.092,.29,.207+i*.003,copper,a)
    slab(x+.418*dx,v+.418*dy,.045,.232,.245+i*.003,ice,a)
    if(i%2===0)slab(x+.214*dx,v+.214*dy,.392,.069,.223+i*.002,gold,a)
    diamond(u,h,.064,.289,light)
  }
  disc(x,v,.183,.291,gold)
  disc(x,v,.119,.31,lagoon)
  diamond(x,v,.105,.333,ice)
  for(let j=0;j<3;j++){
    const u=2.472+j*.12
    slab(u,-.077-j*.043,.083,.355+.038*j,.186,j%2?ice:jade)
    slab(u,-.286-j*.046,.136,.078,.204,light)
  }
}

// The curved marquee steps up by one pixel at a time. A crown of
// violet glass, colonnades of bulbs and a tilted control ledge
// frame the pinball window without hiding Quib's flight path.
function arcade(slab,diamond,disc){
  const side='#382068',frame='#53508e',rim='#c0d7ff',ruby='#d52856'
  const x=-.19
  for(const [w,h,d,c] of [[4.061,.816,.152,side],[3.983,.762,.164,rim],
      [3.906,.729,.177,frame],[3.882,.678,.19,midnight]])slab(x,0,w,h,d,c)
  for(const s of [-1,1]){
    const u=x+s*2.001
    slab(u,0,.232,.574,.179,rim)
    slab(u,0,.167,.514,.192,side)
    for(let k=-2;k<=2;k++)diamond(u,k*.096,.054,.207,k%2?ice:coral)
    slab(x,.37*s,3.666,.136,.205,side)
    for(let i=-9;i<=9;i++)diamond(x+i*.185,.351*s,.068,.218,i%2?ice:coral)
    for(let k=0;k<4;k++){
      const h=.449+k*.074,t=x+s*(1.336-.36*k)
      slab(t,h,.502,.147,.164+k*.006,rim)
      slab(t,h-.052,.513,.151,.195+k*.006,frame)
      for(const j of [-1,1])diamond(t+.091*j,h-.017,.065,.229,j===s?coral:ice)
    }
  }
  diamond(x,.63,.434,.238,rim)
  diamond(x,.63,.359,.246,side)
  diamond(x,.63,.281,.255,'#7551d8')
  diamond(x,.676,.146,.261,'#dcb1ff')
  diamond(x-.046,.727,.047,.28,light)
  // Recessed coin slots and four projecting push-buttons.
  slab(x,-.516,3.304,.251,.218,frame)
  slab(x,-.536,3.138,.182,.224,side)
  slab(x,-.51,.764,.254,.232,rim)
  slab(x,-.51,.687,.195,.241,midnight)
  for(const s of [-1,1]){
    slab(x+s*.138,-.512,.129,.119,.255,gold)
    slab(x+s*.138,-.512,.042,.097,.263,brass)
  }
  for(const [i,tint] of [gold,coral,jade,ice].entries()){
    const u=x+.618+i*.266,v=-.545+.066*(i%2)
    disc(u,v,.118,.249,midnight)
    disc(u,v+.017,.096,.27,tint)
    slab(u-.009,v+.062,.084,.027,.29,light)
  }
  const u=x-1.323
  slab(u,-.54,.453,.115,.26,midnight)
  slab(u-.047,-.465,.102,.184,.272,rim,-.314)
  disc(u-.093,-.344,.16,.287,side)
  disc(u-.093,-.342,.131,.307,ruby)
  disc(u-.117,-.311,.085,.324,coral)
  diamond(u-.155,-.286,.052,.347,light)
}
