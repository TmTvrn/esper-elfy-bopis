// Rampart • The lower arch and its chain bridge follow 028. A pair of
// Clockwork Keep cartons supports the outlying watch posts on the walk.
const ink='#170f27',iron='#35314a',slate='#64607a',stone='#9994a6'
const garnet='#4e0d25',wine='#931437',red='#de3340',orange='#ff803a'
const lead='#152348',blue='#0962bc',sky='#14c2f7',ice='#95efff'
const brass='#aa5520',gold='#ffbd33',light='#fff198',cream='#fff4da'
const {PI,cos,sin}=Math

export function rampart(kit){
  const {put,box,ball,figure,art,logo,label}=kit
  const round=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const disk=(x,y,z,w,h,c)=>put('rod',x,y,z,w,.005,h,c,PI/2)
  const jewel=(x,y,z,w,h,c)=>put('gem',x,y,z,w,h,.025,c)
  const sides=[-1,1]
  // Dusk behind the silhouette of the fortress. Keep the sky shallow
  // so the crown and snout of the stone head have the whole bay.
  box(0,1.366,.013,5.922,2.728,.024,ink)
  box(0,1.368,.029,3.884,2.698,.006,garnet)
  disk(0,1.294,.035,2.282,2.282,wine)
  disk(0,1.294,.041,1.871,1.871,red)
  disk(0,1.294,.047,1.551,1.551,orange)
  for(const k of sides){
    for(let i=0;i<6;i++){
      const h=.367+.21*((i*3)%5)
      box(k*(.883+i*.191),.72+h/2,.061,.186,h,.018,ink)
    }
    for(const [x,y,w] of [[1.72,1.83,.036],[1.585,2.21,.06],[1.791,2.34,.024],[.793,1.855,.043],[.552,1.961,.029]]){
      jewel(k*x,y,.087,w,2.3*w,light)
    }
    box(k*2.934,1.367,.316,.05,2.714,.591,iron)
    box(k*2.931,1.367,.62,.037,2.703,.023,brass)
    box(k*1.948,1.36,.266,.045,2.698,.498,ink)
    box(k*1.948,1.36,.519,.025,2.698,.022,gold)
  }
  box(0,.054,.331,5.917,.106,.636,ink)
  box(0,.084,.651,5.913,.024,.01,gold)
  box(0,.034,.651,5.913,.028,.01,wine)

  // The crown towers have real drum windows and pennants at different
  // depths. The smaller outer towers bring the sentries toward the aisle.
  function watchTower(k){
    const x=k*1.236,z=.308
    round(x,1.42,z,.415,1.052,.409,iron)
    for(const [y,w,c] of [[.995,.489,slate],[1.057,.47,brass],[1.61,.443,stone],[1.775,.465,brass],[1.842,.511,slate],[1.906,.534,gold]]){
      round(x,y,z,w,.061,w,c)
    }
    for(const a of [-PI/6,0,PI/6]){
      const u=x+.204*sin(a),v=z+.204*cos(a)
      box(u,1.403,v,.071,.279,.022,ink,0,a)
      box(u+.01*sin(a),1.426,v+.01*cos(a),.032,.196,.021,gold,0,a)
      put('gem',u,1.54,v,.072,.104,.038,gold,0,a)
    }
    put('spire',x,2.199,z,.554,.547,.554,lead)
    put('spire',x,2.268,z,.437,.497,.437,blue)
    put('spire',x,2.421,z,.196,.238,.196,sky)
    round(x,2.563,z,.023,.242,.023,gold)
    ball(x,2.685,z,.056,light)
    box(x+k*.099,2.598,z,.184,.113,.029,wine)
    for(const s of sides){
      box(x+k*.226,2.598+s*.028,z,.123,.043,.024,red,0,0,k*s*.17)
    }
    jewel(x+k*.082,2.598,z+.021,.049,.081,gold)
    const u=1.701*k
    round(u,1.017,.377,.361,.303,.381,slate)
    round(u,1.073,.377,.393,.049,.419,brass)
    round(u,1.142,.377,.429,.09,.439,iron)
    round(u,1.196,.377,.415,.025,.428,gold)
  }

  // Foundation course with the two removable expansion kits.
  box(0,.51,.258,2.251,.801,.453,iron)
  for(const k of sides){
    const x=k*1.522
    box(x,.476,.329,.765,.735,.478,lead)
    box(x,.476,.574,.737,.561,.02,gold)
    art('028-06',x,.476,.59,0,.712,.534)
    for(const y of [.159,.793])box(x,y,.571,.754,.018,.015,brass)
    watchTower(k)
    // Hanging split-colour standards between the gate and the stores.
    const u=k*.858
    box(u,.483,.509,.365,.733,.078,slate)
    box(u,.533,.559,.245,.507,.021,gold)
    jewel(u,.283,.561,.258,.285,gold)
    box(u,.549,.577,.206,.498,.015,k<0?blue:wine)
    jewel(u,.316,.58,.219,.251,k<0?blue:wine)
    jewel(u,.524,.599,.147,.256,gold)
    jewel(u,.524,.616,.073,.128,k<0?sky:red)
    box(u,.769,.604,.323,.028,.022,brass)
    for(const s of sides)ball(u+s*.157,.769,.607,.038,light)
  }

  // The teeth over the tunnel echo the jaw upstairs. Each alternating
  // link on the lifting chains is visible outside the laid planks.
  for(const [d,z,c] of [[.815,.489,slate],[.681,.498,brass],[.609,.508,ink]]){
    disk(0,.481,z,d,d,c)
    box(0,.303,z,d,.358,.008,c)
  }
  for(let i=-4;i<=4;i++){
    const a=i*PI/8
    box(.384*sin(a),.477+.384*cos(a),.535,.121,i?.112:.144,.072,i===0?gold:i%2?stone:slate,0,0,-a)
  }
  for(let i=-2;i<=2;i++){
    const y=.663-.018*i*i
    box(.092*i,y+.042,.534,.039,.116,.041,brass)
    put('spire',i*.092,y-.05,.534,.07,.096,.055,gold,0,0,PI)
  }
  for(const k of sides){
    for(let i=0;i<3;i++)box(k*.386,.175+.113*i,.531,.109,.102,.086,i%2?stone:slate)
    for(let i=0;i<10;i++){
      const t=i/9
      put('bead',k*(.325-.057*t),.53-.378*t,.565+.08*t,i%2?.038:.02,.06,.024,i%2?gold:brass)
    }
  }
  for(let i=0;i<5;i++){
    box(0,.222-.02*i,.524+.026*i,.526,.029,.031,i%2?brass:'#d07833',.66)
  }
  // Castle walk and cap stones. The wall pose already contains the face
  // and jaw. The brow and tusk exports each include another entire wall.
  box(0,.894,.333,3.813,.087,.593,ink)
  box(0,.949,.334,3.817,.045,.612,slate)
  box(0,.936,.645,3.809,.024,.012,gold)
  for(const k of sides)for(let i=0;i<5;i++){
    box(k*(.493+.146*i),.981,.593,.091,.09,.086,stone)
  }
  // A raised keep in the sunset. Fit the back of the stone jaw in front
  // of the sky and the whole base between the parapet and the painted wall.
  box(0,1.002,.342,.553,.059,.561,iron)
  box(0,1.055,.342,.514,.047,.534,slate)
  box(0,1.091,.342,.539,.024,.554,brass)
  for(const k of [-1,0,1])jewel(k*.161,1.028,.626,.047,.071,gold)
  figure('bastion_wall_3d',.012,1.104,.338,.574,1.187)
  for(const [id,x,y,z,size,yaw] of [
    ['ser_aurelian_3d',-.676,.973,.394,.596,-.18],
    ['pledge_link',.792,.973,.391,.377,-.23],
    ['rivet_brute',-1.701,1.209,.377,.414,-.035],
    ['hazard_ogre',1.701,1.209,.377,.413,-.41],
  ])figure(id,x,y,z,size,yaw)

  // Gilded hanging board under the two pennants.
  box(0,2.311,.175,1.974,.579,.079,brass)
  box(0,2.311,.224,1.946,.554,.026,ink)
  for(const k of sides){
    box(k*.895,2.653,.168,.027,.146,.026,gold)
    jewel(k*.922,2.312,.248,.058,.191,light)
  }
  logo('rampart',0,2.317,.266,1.775,.532)

  // Open presentation cartons. Opposing foils and the two colours of
  // the gate standards identify the two companies on the parapet.
  function carton(k,upper,id,name,size,yaw,z){
    const x=k*2.438,b=upper?1.411:.114
    const trim=upper?sky:red,cover=upper?lead:garnet,foil=upper?ice:gold
    box(x,b+.623,.072,.904,1.222,.047,cover)
    disk(x,b+.632,.103,.761,.827,trim)
    disk(x,b+.632,.113,.717,.785,upper?blue:wine)
    for(const side of sides){
      box(x+side*.444,b+.622,.344,.033,1.217,.556,cover)
      box(x+side*.441,b+.622,.626,.022,1.185,.015,trim)
      for(const y of [.192,1.017]){
        jewel(x+side*.422,b+y,.634,.058,.1,foil)
      }
    }
    const lift=upper?.188:.218
    box(x,b+.074,.344,.916,.146,.551,cover)
    box(x,b+1.126,.344,.916,.183,.551,cover)
    for(const y of [.139,1.049,1.212])box(x,b+y,.626,.896,.018,.019,trim)
    // End the iron support at the underside of the foil.
    const ironTop=lift-.016
    round(x,b+(ironTop+.13)/2,.355,.664,ironTop-.13,.474,iron)
    round(x,b+lift-.008,.355,.682,.016,.49,foil)
    figure(id,x,b+lift,z,size,yaw)
    logo('rampart',x,b+1.133,.64,.478,.154)
    label(name,x,b+.071,.644,0,.782,.105,cover,cream)
  }
  for(const k of sides)box(k*2.438,1.368,.334,.923,.072,.615,iron)
  carton(-1,true,'ser_aurelian_3d','SER AURELIAN',.818,-.18,.358)
  carton(1,true,'pledge_link','PLEDGE LINK',.763,-.23,.389)
  carton(-1,false,'rivet_brute','COVERBREAKER',.727,-.21,.36)
  carton(1,false,'hazard_ogre','SNORKMAW',.748,-.41,.333)
}
