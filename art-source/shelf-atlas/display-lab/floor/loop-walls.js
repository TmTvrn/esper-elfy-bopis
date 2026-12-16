// Mezzanine. Local +Z faces the aisle. Nothing below the overhead trim
// projects past the plinth, so the displays share a single collision strip.
const ink='#151531',navy='#293364',black='#080d25',milk='#fff3cf',gold='#ffbd21'
const red='#ed284c',blue='#3655de',ice='#5cfeff',pink='#ff55a7',violet='#733add'
const steel='#8fa5c4',mint='#52efd0',orange='#fb6631',teal='#087789'
const half=Math.PI/2

function fixtures({box,put,art,label}) {
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,half)
  const sign=(text,x,y,z,w,h,c,fg=milk)=>label(text,x,y,z,0,w,h,c,fg)
  // z denotes the visible face of the carton or card, y the shelf top.
  function rack(x,y,z,w,h,ids,edge,card=false) {
    const pitch=w/ids.length,depth=card ? .094 : .31
    box(x,y-.049,z/2+.034,w,.096,z+.052,ink)
    box(x,y-.033,z+.067,w,.029,.018,edge)
    if(card) box(x,y+h+.018,z-.372,w,.065,.087,steel)
    for(const [i,id] of ids.entries()) {
      const a=x-w/2+pitch*(i+.5)
      if(card) {
        box(a,y+h+.021,z-.186,.022,.022,.434,steel)
        box(a,y+h-.007,z-.02,.136,.091,.032,navy)
        box(a,y+h+.031,z+.014,.048,.049,.042,steel)
      }
      box(a,y+h*.5,z-depth/2,pitch-.022,h,depth,i%2?navy:ink)
      art(id,a,y+h*.5,z+.003,0,pitch-.031,h-.008)
      if(i%2===0) box(a,y-.052,z+.081,.117,.058,.013,milk)
    }
  }
  return {disc,sign,rack}
}

function pocket(api) {
  const {box,put,ball}=api,{disc,sign,rack}=fixtures(api)
  const purple='#422080',cherry='#b21762'
  box(0,1.92,.094,10.88,3.84,.18,ink)
  box(0,.085,.704,10.86,.17,1.399,black)
  box(0,.119,1.409,10.84,.033,.024,ice)
  for(const s of [-1,1]) {
    box(s*5.35,1.99,.595,.164,3.81,1.18,purple)
    box(s*5.35,1.988,1.196,.076,3.78,.026,s>0?pink:ice)
    for(let i=0;i<4;i++) box(s*5.35,4+i*.159,.48,.115,.099,.88,i%2?pink:ice)
  }

  // A spring-tailed racer uncoils out of the screen. Its key, single eye
  // and one wheel repeat as shallow reliefs on each control and cabinet.
  function racer(x,y,z,k,c,large=false) {
    const trim=c===gold?pink:gold
    const wheel=(u,v,d,tint,t,w=.046)=>disc(x+u*k,y+v*k,z+t*k,d*k,w*k,tint)
    const line=(u,v,U,V,t,w,tint)=>box(x+(u+U)*k/2,y+(v+V)*k/2,z+t*k,
      (Math.hypot(U-u,V-v)+w*.32)*k,w*k,.055*k,tint,0,0,Math.atan2(V-v,U-u))
    line(-.198,-.079,-.583,-.299,.01,.093,trim)
    let a=-.583,b=-.299
    const steps=large?16:7
    for(let i=1;i<=steps;i++){
      const t=i/steps,angle=-1.16-t*5.43,r=.285-.189*t
      const u=-.694+r*Math.cos(angle),v=-.041+r*Math.sin(angle)
      line(a,b,u,v,.009,.079,trim)
      a=u;b=v
    }
    wheel(a,b,.132,c,.036)
    line(-.042,.194,-.222,.521,.011,.088,trim)
    for(const s of [-1,1]){
      wheel(-.224+.093*s,.512+.054*s,.227,trim,.051,.114)
      if(large)wheel(-.224+.093*s,.512+.054*s,.106,black,.114)
    }
    wheel(.094,-.402,.498,c,.012,.235)
    wheel(.094,-.402,.366,ink,.142)
    wheel(.094,-.402,.182,trim,.172)
    if(large)for(let i=0;i<6;i++){
      const angle=i*Math.PI/3
      wheel(.094+.137*Math.cos(angle),-.402+.137*Math.sin(angle),.044,milk,.181)
    }
    // Tapered shell with the lens pitched forward over the wheel.
    line(-.192,-.035,.263,.065,.084,.492,c)
    wheel(.266,.066,.633,c,.096,.296)
    wheel(.284,.074,.479,black,.259)
    wheel(.31,.083,.352,milk,.291)
    wheel(.369,.1,.239,ink,.325)
    if(large){
      wheel(.43,.171,.079,ice,.354)
      wheel(.244,-.014,.059,ice,.351)
      for(let i=0;i<3;i++)line(-.248+i*.084,.047,-.186+i*.084,-.088,.135,.039,ink)
      line(.438,-.174,.511,-.152,.25,.034,trim)
      line(.511,-.152,.556,-.072,.25,.034,trim)
    }
  }

  // Three arcade machines on a stepped counter, each with its matching
  // twin pack below and a smaller working model one tier higher.
  function cabinet(x,y,z,k,c,index) {
    const block=(u,v,t,w,h,d,tint,rx=0)=>box(x+u*k,y+v*k,z+t*k,w*k,h*k,d*k,tint,rx)
    block(0,.509,-.26,.862,1.018,.511,black)
    block(0,.626,.022,.841,.636,.072,purple)
    block(0,.621,.063,.749,.503,.029,index===1?ink:navy)
    for(const s of [-1,1]) {
      block(s*.443,.555,-.171,.057,1.11,.717,c)
      block(s*.444,.62,.19,.023,.604,.017,milk)
    }
    block(0,1.022,-.034,.861,.178,.552,c)
    block(0,.243,-.048,.903,.134,.813,ink,-.12)
    block(0,.175,.356,.891,.047,.037,c)
    racer(x+.034*k,y+.637*k,z+.119*k,.249*k,[ice,gold,pink][index])
    for(let i=0;i<5;i++) block(.34-.162*i,.425,.093,.077,.024,.022,c)
    put('rod',x-.264*k,y+.343*k,z+.254*k,.039*k,.161*k,.039*k,steel)
    put('bead',x-.264*k,y+.44*k,z+.254*k,.13*k,.13*k,.13*k,red)
    for(let i=0;i<3;i++) put('rod',x+(.048+i*.119)*k,y+.303*k,z+.241*k,.093*k,.066*k,.093*k,[gold,red,ice][i])
    sign(['DRIFT','BLIP','NOVA'][index],x,y+1.02*k,z+.245*k,.726*k,.152*k,ink,c)
  }
  for(const [i,c] of [blue,pink,violet].entries()) {
    const x=-1.2+(i-1)*1.406,y=1.084+(i===1?.121:0),id='030-0'+(i+1)
    rack(x,.198,1.275,1.369,y-.32,[id,id,id],c)
    box(x,y-.064,.805,1.396,.128,1.581,c)
    cabinet(x,y,1.177,.94,c,i)
    box(x,2.314,.633,1.393,.109,1.243,purple)
    for(let j=0;j<2;j++) cabinet(x+.627*(j-.5),2.369,.835,.54,[pink,blue,violet][(i+j)%3],i)
  }
  // Side bays for folding handhelds, game cases, and larger console kits.
  const cases=[
    ['045-01','058-09','045-01'],['045-03','045-04','045-03','045-04','045-03'],
    ['060-02','060-03','060-04','060-02'],['045-09','060-01','045-09'],
  ]
  const gear=[
    ['067-01','058-01','061-01','058-07'],['058-02','045-11','058-06'],
    ['058-03','058-05','058-08','058-03','058-05','058-08'],
    ['082-01','102-01','104-01','082-01','102-01','104-01'],
  ]
  for(let j=0;j<4;j++){
    rack(-4.284,.208+j*.68,1.249-j*.075,1.93,.557,cases[j],ice,j===2)
    rack(3.355,.208+j*.57,1.324-j*.081,3.769,.452,gear[j],pink,j===2)
  }
  for(let i=0;i<3;i++) rack(1.193,.212+i*.754,1.226, .538,.639,
    [['030-09'],['030-08'],['030-14']][i],gold)

  // Overhead CRT, with its side rails stepping forward past the display.
  box(-2.138,3.781,.698,6.23,1.531,1.356,purple)
  box(-2.138,3.781,1.397,6.147,1.433,.219,ice)
  box(-2.138,3.781,1.53,6.031,1.348,.161,black)
  for(let i=0;i<12;i++) {
    const x=-4.846+i*.473
    box(x,3.139,1.635,.36,.048,.08,i%3?blue:pink)
    if(i%2) box(x,4.403,1.636,.222,.04,.072,gold)
  }
  box(-3.199,3.776,1.671,3.737,1.245,.079,black)
  api.logo('arcadewall',-3.199,3.776,1.728,3.65,1.237)
  for(let i=0;i<3;i++)box(-1.008+.066*i,3.97+.108*i,1.645,.39+.134*i,.038,.043,[ice,pink,blue][i])
  box(.091,3.787,1.738,.4,.256,.268,navy)
  racer(-.017,3.755,1.882,1.014,gold,true)

  // Joystick topper. Its control deck hangs over the customer, with a
  // three-button pattern repeated in miniature below.
  box(3.161,3.353,.297,4.285,2.011,.576,cherry)
  for(let i=0;i<7;i++) {
    const x=1.501+.559*i
    box(x,3.524,.625,.18,1.876,.071,i%2?pink:violet,0,0,-.228)
  }
  box(3.217,2.547,1.413,4.024,.377,2.559,black)
  box(3.217,2.728,1.41,4.063,.086,2.601,blue)
  box(3.217,2.359,2.573,3.924,.043,.094,violet)
  for(let i=0;i<7;i++) put('bulb',1.612+.534*i,2.347,2.57,.142,.063,.122,i%2?pink:ice)
  sign('PLAY BIG',3.214,2.534,2.697,2.078,.315,black,gold)
  for(const s of [-1,1]) for(let i=0;i<3;i++) ball(3.217+s*(1.342+.218*i),2.558,2.708,.098,pink)
  for(let i=0;i<3;i++) {
    put('rod',2.359,2.8+i*.096,1.93,1.177-.227*i,.121,1.177-.227*i,i===1?navy:ink)
    put('rod',3.387+i*.621,2.839,1.916-.111*i,.56,.167,.56,black)
    put('rod',3.387+i*.621,2.946,1.916-.111*i,.453,.167,.453,[pink,ice,gold][i])
  }
  put('rod',2.195,3.436,1.93,.279,1.227,.279,ink,0,0,.313)
  put('rod',2.067,3.832,1.93,.315,.082,.315,steel,0,0,.313)
  put('bead',1.994,4.024,1.93,1.056,1.056,1.056,red)
  put('bulb',1.81,4.292,2.351,.264,.115,.063,milk,0,-.34,.39)
  for(let i=0;i<3;i++) {
    const x=3.323+i*.708,y=3.604+.113*i,c=[pink,ice,gold][i]
    disc(x,y,.79,.684,.397,ink)
    disc(x,y,1.05,.592,.219,c)
    disc(x,y,1.166,.511,.04,ink)
    racer(x+.032,y,1.216,.232,c)
  }
}

function commander(api) {
  const {box,put,ball}=api,{disc,sign,rack}=fixtures(api)
  const cobalt='#213b81',scarlet='#ce2335',iron='#364564',shell='#faf3df'
  const oval=(...args)=>put('bead',...args)
  const point=(...args)=>put('spire',...args)
  box(0,1.692,.082,9.783,3.38,.158,navy)
  box(0,.078,.698,9.798,.156,1.393,ink)

  // Smaller boxed builds below the open carton, with coordinated runs
  // of carded action figures on the two flanking peg boards (042 / 043).
  const sets=[
    ['023-01','023-02','023-03','023-04','023-05','055-03','055-01','055-05','057-02'],
    ['054-02','050-01','060-05','056-01','054-01','079-01','079-11','079-12','057-08'],
    ['133-02','133-01','133-01','133-02','133-01','133-01','133-02','133-01','133-01','133-02','133-01'],
  ]
  for(let j=0;j<3;j++) rack(0,.18+j*.501,1.37-.084*j,4.601,.388,sets[j],j===2?gold:steel)
  const wings=[
    [['042-10','042-13','042-15'],['042-02','042-03','042-04','042-05','042-06','042-07'],
     ['042-09','042-14','042-09','042-14'],['043-01','043-02','043-03','043-04','133-06','043-01']],
    [['043-07','043-14','043-16'],['043-11','043-12','043-13','043-11','043-12','043-13'],
     ['043-17','043-09','133-07','133-08'],['011-04','011-05','043-06','133-07','133-08','043-06']],
  ]
  for(const [i,s] of [-1,1].entries()){
    const x=s*3.562,edge=i?mint:orange
    box(x,1.772,.273,2.473,3.502,.525,cobalt)
    for(let j=0;j<4;j++) rack(x,.21+j*.761,1.227-j*.031,2.361,.617,wings[i][j],edge,j>0)
    box(x,3.293,.693,2.416,.232,1.357,ink)
    sign(i?'GALAXY RANGERS':'MASK MASTERS',x,3.292,1.379,2.239,.216,ink,edge)
    for(const side of [-1,1]){
      const a=x+side*1.235
      box(a,1.78,.721,.092,3.524,1.423,iron)
      box(a,1.78,1.438,.031,3.478,.021,edge)
    }
  }

  // The giant pack has peeled-open flaps, staggered foil rays and a
  // flight of punch-out stars. A bright ring frames the cyclops helmet.
  box(0,3.139,.243,4.644,2.617,.471,cobalt)
  // The winged badge spans the gap between the top row and the turbine.
  box(0,2.009,.767,4.628,.859,1.507,scarlet)
  box(0,2.052,1.551,3.532,.929,.085,ink)
  api.logo('botwall',0,2.062,1.623,3.25,.96)
  for(const s of [-1,1]) {
    box(2.298*s,3.205,.788,.173,2.411,1.338,scarlet)
    box(2.542*s,3.408,1.535,.778,1.946,.082,orange,0,-s*.615,-s*.143)
    for(let j=0;j<3;j++) box(s*(1.897+.134*j),2.017,1.54,.078,.503,.023,gold,0,0,-s*.336)
    for(let j=0;j<7;j++) {
      const a=-.475+.157*j
      box(s*(1.326+.06*(j%2)),3.341+.214*Math.sin(a),.555+.035*j,1.867,.122,.052,
        [gold,red,blue,mint][j%4],0,0,s*a)
    }
  }
  for(const [d,z,c] of [[2.452,.674,gold],[2.323,.713,orange],[2.142,.752,ink]]) disc(-.235,3.357,z,d,.094,c)

  // Four flying collector miniatures with matching boots, wind-up keys,
  // different eye counts and splayed arms.
  function junior(x,y,z,c,index) {
    box(x,y,z,.369,.29,.288,c)
    box(x,y+.258,z,.434,.239,.299,c)
    box(x,y+.258,z+.146,.387,.15,.056,ink)
    put('rod',x,y+.423,z,.032,.151,.032,steel)
    ball(x,y+.507,z,.084,gold)
    for(let k=0;k<=index%3;k++) disc(x+.115*(k-(index%3)/2),y+.263,z+.18,.083,.043,mint)
    for(const s of [-1,1]) {
      box(x+s*.228,y+.042,z,.14,.179,.251,iron)
      box(x+s*.335,y+.083*s,z,.116,.221,.153,c,0,0,-.757)
      disc(x+.406*s,y+.146*s,z+.036,.131,.17,shell)
      box(x+s*.115,y-.177,z,.105,.136,.157,steel)
      box(x+s*.13,y-.267,z+.027,.166,.131,.248,c)
    }
    disc(x,y,z+.143,.163,.061,black)
    disc(x,y,z+.18,.108,.029,gold)
  }
  for(const [i,x] of [-4.216,-3.131,3.131,4.216].entries()) {
    const y=3.81+.204*(i%2),z=.886
    disc(x,y+.089,.56,.996,.145,ink)
    disc(x,y+.089,.643,.867,.047,teal)
    junior(x,y,z,[orange,mint,gold,red][i],i)
    for(const s of [-1,1]) put('gem',x+s*.405,y+.264*s,.97,.126,.319,.098,gold)
  }

  // Stacked armor with a turbine heart and a three-lens pilot visor.
  box(-.07,2.514,1.066,1.391,.827,.931,iron)
  for(const s of [-1,1]) {
    box(-.107+s*.584,2.963,1.37,1.025,.576,.826,scarlet,0,-s*.238,s*.231)
    box(-.108+s*.638,3.049,1.791,.844,.126,.108,gold,0,-s*.238,s*.231)
    box(-.128+s*.811,2.86,1.814,.287,.183,.089,shell,0,-s*.238,s*.231)
    for(let j=0;j<3;j++) box(-.132+s*(.732+j*.082),2.863+j*.015,1.872,.038,.137,.064,iron,0,0,-.271)
  }
  for(const [i,c] of [ink,gold,iron,black,mint].entries()) disc(-.119,2.902,1.814+.056*i,.715-.106*i,.09,c)
  for(let i=0;i<10;i++) {
    const a=i*Math.PI/5
    box(-.119+.216*Math.cos(a),2.902+.216*Math.sin(a),1.995,.084,.035,.027,shell,0,0,a+.38)
  }
  oval(-.241,3.709,1.459,1.392,1.107,1.145,shell)
  box(-.241,3.611,1.679,1.202,.602,.656,shell)
  oval(-.241,3.674,1.971,1.27,.727,.405,ink)
  box(-.24,3.34,1.935,.474,.186,.242,cobalt)
  for(let i=-1;i<=1;i++) box(-.24+.11*i,3.344,2.067,.044,.125,.027,mint)
  for(const s of [-1,1]){
    disc(-.24+s*.642,3.716,1.664,.447,.286,scarlet)
    point(-.241+s*.769,4.082,1.587,.241,.968,.275,gold,0,0,-s*.497)
    box(-.24+s*.306,4.024,1.983,.704,.125,.131,scarlet,0,0,s*.176)
    ball(-.24+s*.378,3.688,2.132,.148,mint)
  }
  disc(-.24,3.676,2.144,.459,.12,gold)
  disc(-.24,3.676,2.213,.361,.052,teal)
  oval(-.24,3.677,2.246,.256,.254,.109,mint)
  ball(-.298,3.743,2.283,.072,milk)

  // The short arm ends in two open pincer jaws. The long arm's stacked
  // gauntlet and segmented knuckles reach three metres into the aisle.
  for(const s of [-1,1]) {
    oval(1.139*s,3.005,1.302,.863,.856,.96,iron)
    box(1.295*s,3.199,1.342,.801,.681,.872,cobalt,0,0,-s*.198)
    box(1.341*s,3.418,1.411,.849,.212,.889,red,0,0,-s*.198)
    disc(1.296*s,3.145,1.797,.458,.154,ink)
    disc(1.296*s,3.145,1.889,.324,.059,steel)
    disc(1.296*s,3.145,1.925,.159,.024,gold)
  }
  box(-1.637,2.873,1.63,.475,.524,.673,steel,0,0,.542)
  disc(-1.921,2.784,1.947,.676,.6,iron)
  disc(-1.921,2.784,2.239,.472,.091,orange)
  box(-2.039,3.183,2.088,.564,.621,.65,red,0,0,.302)
  box(-2.137,3.431,2.088,.746,.15,.741,gold,0,0,.302)
  disc(-2.229,3.596,2.088,.448,.55,iron)
  for(const s of [-1,1]) {
    box(-2.227+s*.239,3.783,2.114,.17,.507,.33,shell,0,0,-s*.89)
    box(-2.227+s*.409,4.026,2.114,.183,.374,.325,steel,0,0,s*.144)
    point(-2.227+s*.306,4.247,2.114,.218,.385,.325,shell,0,0,s*.918)
  }
  put('gem',-2.235,4.089,2.106,.524,.762,.549,mint)
  for(const [i,c] of [iron,steel,cobalt,blue,gold,ink].entries())
    disc(1.627+.061*i,2.842+.064*i,1.654+.177*i,[.678,.723,.915,1.02,1.103,.814][i],.238,c)
  box(1.968,3.179,2.745,1.054,.693,.485,scarlet,0,0,.146)
  for(let i=0;i<4;i++){
    const x=1.56+.254*i,y=3.17+.038*i
    box(x,y,3.01,.241,.406,.29,red,0,0,.146)
    box(x,y+.226,2.95,.242,.153,.373,orange,.193,0,.146)
    box(x,y-.228,2.99,.24,.146,.229,iron,0,0,.146)
  }
  box(1.528,2.979,3.115,.502,.258,.262,gold,0,0,-.286)
}

export const loopWalls=[
  {name:'Pocket Arcade',ref:30,key:'arcadewall',dept:10,side:-1,level:1,z:20.45,width:10.94,build:pocket},
  {name:'Robot Commander',ref:133,key:'botwall',dept:5,side:1,level:1,z:18.39,width:9.87,build:commander},
]
