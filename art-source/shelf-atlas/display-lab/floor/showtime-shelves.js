// Department backs, in the same local frame as the front-facing stock.
// Keep the lights, props and figure silhouettes inside the shallow case.
const ink='#12132b',blue='#254eab',navy='#182553',gold='#ffbc39',brass='#bc692d'
const red='#d32941',wine='#781d46',cream='#fff0c7',violet='#57349a',pink='#ff73b9'
const aqua='#6df5df',teal='#0b818f',orange='#ff6b19',steel='#a6bbd1',iron='#374269'
const {PI,sin,cos}=Math

function fittings({box,put,art}){
  const disc=(x,y,z,r,d,c)=>put('rod',x,y,z,r,d,r,c,PI/2)
  const post=(x,y,z,w,h,c)=>put('rod',x,y,z,w,h,w,c)
  const pad=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const oval=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  function carton(id,x,y,z,w,h,c){
    box(x,y,z-.209,w,h,.408,c)
    art(id,x,y,z,0,w-.023,h-.022)
  }
  return {disc,post,pad,oval,carton}
}

// 003, mechanical orchestra and mini synth. The keyboard forms the apron
// of the stage. Each of the three open gift packs has a miniature duet.
export function orchestra(kit){
  const {box,put,ball,figure,logo}=kit
  const {disc,post,pad,oval,carton}=fittings(kit)
  box(0,1.342,.026,5.853,2.68,.049,navy)
  box(0,.049,.321,5.887,.098,.631,ink)
  box(0,.069,.641,5.883,.026,.019,brass)
  for(const s of [-1,1]){
    carton('003-08',s*2.538,.354,.585,.694,.508,cream)
    carton(s<0?'003-04':'003-01',s*1.831,.354,.553,.663,.508,cream)
  }
  for(const [i,id] of ['gourdmaestro','el_dorado_3d','tolling_hollow_small_3d'].entries()){
    const x=(i-1)*.973,c=[teal,wine,violet][i],s=i%2?-1:1
    box(x,.356,.137,.947,.515,.045,c)
    box(x,.356,.167,.883,.427,.027,navy)
    for(const j of [-1,1]){
      box(x+j*.451,.356,.367,.049,.511,.461,cream)
      box(x,.355+j*.222,.366,.948,.071,.475,cream)
      box(x+j*.394,.133,.612,.082,.048,.018,c)
    }
    figure(id,x-.159*s,.169,.392,.352,.188*s)
    // The El Dorado pack includes the Ring-Moon Hat from the locket window.
    if(id==='el_dorado_3d')figure('el_dorado_hat_3d',x+.33,.169,.45,.15,-.2)
    // A miniature snare and two crossed sticks under a bright cymbal.
    const u=x+.217*s
    post(u,.239,.406,.217,.141,c)
    for(const y of [.189,.311])post(u,y,.406,.242,.037,gold)
    post(u,.404,.354,.023,.206,steel)
    oval(u,.457,.355,.244,.052,.188,gold,-s*.183)
    for(const k of [-1,1])box(u+k*.043,.363,.486,.019,.211,.016,cream,0,0,k*.89)
    logo('noise',x,.571,.618,.269,.081)
  }
  box(0,.722,.32,5.885,.216,.631,ink)
  box(0,.822,.326,5.858,.037,.637,gold)
  for(let i=0;i<35;i++){
    const x=(i-17)*.158
    box(x,.718,.628,.149,.15,.024,cream)
    if(i%7!==2&&i%7!==6)box(x+.079,.758,.644,.075,.088,.018,ink)
  }

  // The two side galleries project over a set of gold bells and a tiny
  // brass band. Vary pipe lengths behind the lifted toys like an equalizer.
  for(const s of [-1,1]){
    const x=s*1.421
    for(let i=0;i<7;i++){
      const u=x+s*(i-3)*.103,h=.592+.224*cos(i*1.057)
      post(u,1.335+h/2,.089,.071,h,i%2?brass:gold)
      post(u,1.335+h,.089,.081,.046,cream)
    }
    // Room for Stave Rumble's cask between the gallery and the curtain.
    // Thin the right shelf from below, leaving room for the ninth bell.
    const underside=s<0?1.288:1.313
    box(x,(1.344+underside)/2,.345,.77,1.344-underside,.54,brass)
    box(x,1.329,.613,.768,.035,.035,gold)
    for(const t of [-1,1])post(x+t*.36,(.8405+underside)/2,.224,.044,underside-.8405,brass)
    if(s<0){
      for(const t of [-1,1]){
        post(x+t*.144,1.244,.378,.018,.125,gold)
        figure('tolling_hollow_small_3d',x+t*.144,.974,.378,.222,-t*.186)
        ball(x+t*.144,.949,.38,.056,pink)
      }
      figure('gourdmaestro',x,1.345,.37,.773,.24)
    }else{
      put('rod',x,2.292,.368,.027,.435,.027,gold)
      figure('thunderbell_3d',x,1.367,.368,.758,-.06)
      pad(x,.84475,.369,.664,.0085,.495,wine)
      figure('hark_ninefold',x,.849,.381,.602,-1.221)
    }
  }

  // The brass rim of the great bass drum frames the tuning fork. The two
  // side panels are brighter behind the darker singer and conductor.
  disc(0,1.517,.063,1.168,.025,brass)
  disc(0,1.517,.079,1.105,.022,gold)
  disc(0,1.517,.093,1.034,.015,blue)
  for(let i=0;i<14;i++){
    const a=i*PI/7
    ball(.535*cos(a),1.517+.535*sin(a),.103,.028,cream)
  }
  function drum(x,y,w,c){
    const h=y-.841
    pad(x,.841+h/2,.352,w,h,.488,c)
    for(const v of [.856,y-.017])pad(x,v,.352,w+.038,.033,.513,gold)
    for(let j=-2;j<=2;j++){
      const a=.442*j
      box(x+w*.493*sin(a),.841+h/2,.352+.241*cos(a),.023,h,.027,cream,0,a)
    }
  }
  for(const s of [-1,1]){
    const x=s*.716
    box(x,1.442,.063,.542,1.144,.022,s<0?violet:teal)
    disc(x,1.991,.062,.54,.026,s<0?violet:teal)
    drum(x,.967,.486,s<0?red:teal)
  }
  drum(0,1.057,.712,red)
  figure('maestro',0,1.058,.372,.928,.034)
  figure('brunhilde_3d',-.716,.968,.376,.961,-.16)
  figure('maestro_ohm_3d',.716,.968,.401,.984,-.49)
  drum(-2.157,.944,.579,violet)
  figure('keg_bruiser',-2.157,.945,.359,.79,.19)
  drum(2.157,1.057,.551,blue)
  figure('tolling_hollow_3d',2.157,1.058,.358,.464,-.07)
  post(2.157,1.656,.361,.026,.413,gold)

  // Velvet folds gather against the speakers. The bulbs step upwards
  // from both sides of the sign like eighth notes along a staff.
  box(0,2.649,.318,5.873,.135,.612,ink)
  box(0,2.696,.626,5.887,.034,.029,gold)
  for(const s of [-1,1]){
    box(2.887*s,1.667,.298,.086,1.851,.576,ink)
    for(let i=0;i<3;i++){
      const x=s*(2.614+i*.103)
      oval(x,1.693,.414,.187,1.82,.261,i%2?wine:red,s*(i-1)*.043)
      pad(x,1.422,.414,.198,.088,.282,gold)
    }
    const x=s*2.172
    box(x,2.168,.228,.642,.779,.333,ink)
    for(const [y,w] of [[2.045,.466],[2.412,.194]]){
      disc(x,y,.409,w,.061,steel)
      disc(x,y,.438,w*.839,.027,navy)
      oval(x,y,.471,w*.449,w*.449,.084,blue)
    }
    box(1.443*s,2.469,.363,.87,.23,.444,wine,0,0,s*.159)
    for(let i=0;i<5;i++)ball(s*(1.123+i*.153),2.419+i*.024,.592,.078,i%2?gold:cream)
  }
  box(0,2.393,.323,2.057,.566,.501,ink)
  logo('noise',0,2.403,.596,2.142,.637)
}

// 133, Robot Commander. Boxed figures below the line, open samples on
// the belt, a parts locker on the left and an overhead lift on the right.
export function robotShop(kit){
  const {box,put,ball,logo,figure,label}=kit
  const {disc,post,pad,carton}=fittings(kit)
  const stripe=(x,y,z,c,n=4)=>{
    for(let j=0;j<n;j++)box(x+(j-(n-1)/2)*.108,y,z,.061,.117,.016,c,0,0,-.51)
  }
  function hinge(x,y,z,d){
    disc(x,y,z,d,.094,ink)
    disc(x,y,z+.054,d*.766,.035,steel)
    disc(x,y,z+.078,d*.438,.029,iron)
    box(x,y,z+.096,d*.347,.021,.009,ink,0,0,.514)
  }
  box(0,1.356,.026,5.884,2.708,.048,navy)
  box(0,.061,.32,5.895,.122,.631,ink)
  box(0,.034,.639,5.899,.029,.024,red)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(1.488+i*.558),z=i===1?.562:.611
      carton(i===1?'133-02':'133-01',x,.538,z,.537,.827,iron)
      box(x,.073,.642,.18,.049,.012,cream)
    }
    box(s*2.916,1.387,.34,.067,2.524,.513,iron)
    box(s*2.919,1.444,.605,.041,2.435,.036,red)
  }
  // Three window boxes with angular foil corners and punch-out markers.
  for(const [i,id] of ['palm_sentinel','peacekeeper','rivet_warden'].entries()){
    const x=(i-1)*.791,c=[blue,red,teal][i]
    box(x,.536,.171,.767,.822,.083,c)
    box(x,.527,.222,.676,.726,.026,ink)
    for(const s of [-1,1]){
      box(x+s*.358,.539,.397,.046,.809,.423,c)
      box(x+s*.295,.537+s*.293,.607,.195,.072,.036,steel,0,0,-.767)
      box(x,.536+s*.353,.41,.762,.112,.414,c)
    }
    pad(x,.261,.402,.479,.047,.36,iron)
    figure(id,x,.2845,i===2?.425:.412,.535,(1-i)*.16)
    logo('botwall',x,.187,.626,.455,.13)
    put('gem',x+.268,.881,.625,.117,.153,.048,gold)
  }

  // A row of riveted wheels between the return belt and the loading bed.
  box(0,1.071,.313,5.884,.225,.565,iron)
  for(const y of [.981,1.165])box(0,y,.334,5.91,.055,.597,ink)
  for(let j=-12;j<=12;j++){
    const x=j*.231
    disc(x,1.071,.604,.171,.049,ink)
    disc(x,1.071,.627,.112,.028,j%3?steel:orange)
    disc(x,1.071,.644,.061,.018,iron)
    box(x,1.202,.349,.218,.026,.528,j%3?iron:orange)
  }

  // Two open-front service lockers have matching offset trays of parts.
  for(const [i,id] of ['bulwark_3d','rivet_warden'].entries()){
    const x=-2.318,y=1.215+i*.706,s=i?1:-1,c=i?blue:red
    box(x,y+.335,.092,1.064,.651,.075,c)
    box(x,y+.335,.137,.92,.591,.02,navy)
    for(const k of [-1,1])box(x+k*.502,y+.34,.332,.073,.686,.527,c)
    box(x,y+.679,.338,1.067,.065,.566,steel)
    box(x,y+.681,.618,.811,.04,.027,c)
    pad(x+s*.151,y+.0225,.391,.536,.045,.41,ink)
    figure(id,x+s*.151,y+.045,.39,i ? .523 : .595,i ? .121 : -.27)
    if(!i)figure('pilot_quib_3d',-2.491,1.777,.395,.055,-.12)
    const u=x-s*.282
    box(u,y+.322,.236,.281,.52,.173,iron)
    for(const h of [.195,.446])hinge(u,y+h,.352,.188)
    for(const k of [-1,1])ball(x+k*.483,y+.677,.628,.049,aqua)
  }

  // A stamped turbine in the carton behind the big orange mech. The
  // hazard flashes and three status lamps match the little window boxes.
  const hub=-.345
  for(let j=0;j<20;j++){
    const a=j*PI/10
    box(hub+.558*sin(a),1.699+.558*cos(a),.076,.106,.209,.037,
      j%2?steel:iron,0,0,-a+.325)
  }
  disc(hub,1.699,.111,1.168,.043,iron)
  disc(hub,1.699,.13,1.069,.027,aqua)
  disc(hub,1.699,.146,.991,.021,blue)
  pad(hub,1.247,.37,1.081,.064,.521,orange)
  pad(hub,1.292,.37,1.003,.033,.527,ink)
  figure('dome_mech',hub,1.31,.406,.997,-.153)
  figure('palm_sentinel',-1.299,1.218,.378,.831,.19)
  for(let i=0;i<4;i++){
    box(-1.64+i*.092,1.705,.089,.037,.728,.05,i%2?red:orange,0,0,-.334)
    const x=.434+i*.183
    box(x,1.831,.065,.106,1.148,.025,iron)
    box(x,1.802,.083,.055,1.057,.023,ink)
    ball(x,2.211+i*.048,.116,.071,i===3?orange:aqua)
  }
  // The forward boot of the packed Verdigris sits left of centre.
  pad(.637,1.253,.341,.751,.079,.497,teal)
  pad(.637,1.308,.341,.738,.032,.505,aqua)
  figure('verdigris',.673,1.325,.378,.804,-.28)
  box(-.327,2.663,.332,2.868,.093,.582,iron)
  // Match the lower border to the ink panel and leave room for Pilot Mite's dome.
  box(-.545,2.395,.287,2.365,.477,.451,red)
  box(-.54,2.394,.532,2.224,.445,.057,ink)
  logo('botwall',-.54,2.404,.593,1.962,.574)
  stripe(.852,2.521,.559,gold)
  box(.852,2.521,.323,.55,.168,.445,ink)

  // The repair lift opens the turbine stamped behind the big orange mech.
  // One vane waits on a test rig. Peacekeeper has the rest in the jaws.
  const lift=2.033
  box(lift,1.906,.072,1.613,1.347,.042,blue)
  for(const s of [-1,1]){
    const x=lift+s*.778
    box(x,1.934,.181,.13,1.438,.224,iron)
    box(x,1.953,.308,.073,1.382,.034,orange)
    for(let j=0;j<5;j++)box(x,1.358+j*.257,.335,.091,.061,.033,ink)
    box(lift+s*.556,2.308,.353,.111,.457,.096,orange,0,0,-s*.386)
    box(lift+s*.452,2.029,.354,.088,.22,.087,steel,0,0,-s*.292)
    box(lift+s*.373,1.935,.354,.194,.055,.088,orange)
    hinge(lift+s*.638,2.509,.365,.161)
    hinge(lift+s*.471,2.101,.365,.143)
    hinge(lift+s*.417,1.939,.365,.112)
  }
  box(lift,2.623,.33,1.736,.187,.517,orange)
  for(const s of [-1,1])stripe(lift+s*.599,2.622,.606,ink)
  label('REPAIR BAY',lift,2.622,.609,0,.731,.142,ink,cream)
  post(lift,2.481,.371,.046,.147,steel)
  const center=2.112
  disc(lift,center,.324,.609,.249,ink)
  disc(lift,center,.45,.566,.048,steel)
  disc(lift,center,.476,.496,.035,navy)
  function vane(x,y,z,a){
    box(x,y,z,.105,.165,.054,orange,0,0,a+.37)
    box(x,y,z+.031,.071,.127,.025,gold,0,0,a+.37)
  }
  for(let i=0;i<8;i++){
    const a=PI*i/4,u=-sin(a),v=cos(a)
    box(lift+u*.295,center+v*.295,.425,.111,.065,.166,iron,0,0,a)
    disc(lift+u*.29,center+v*.29,.513,.036,.018,cream)
    if(i!==3)vane(lift+.159*u,center+.159*v,.516,a)
  }
  disc(lift,center,.526,.212,.072,ink)
  disc(lift,center,.572,.162,.026,aqua)
  disc(lift,center,.596,.098,.026,teal)
  box(lift,center,.617,.057,.057,.018,cream,0,0,PI/4)

  // Each tooth on the dial corresponds to one vane. The eighth glows
  // beside the empty socket while the replacement rests in its clamp.
  const rig=lift-.342
  box(rig,1.258,.372,.508,.086,.399,ink)
  box(rig,1.279,.575,.51,.036,.017,orange)
  box(rig-.046,1.36,.31,.169,.142,.117,steel)
  disc(rig-.046,1.514,.337,.38,.181,iron)
  disc(rig-.046,1.514,.438,.309,.034,ink)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    disc(rig-.046-.127*sin(a),1.514+.127*cos(a),.461,.045,.018,i===3?gold:aqua)
  }
  vane(rig-.046,1.514,.491,3*PI/4)
  for(const s of [-1,1])box(rig-.046+s*.102,1.501,.536,.051,.092,.061,steel)
  box(rig+.197,1.389,.353,.034,.188,.034,steel,0,0,-.201)
  ball(rig+.217,1.484,.353,.085,red)
  pad(lift+.342,1.237,.367,.447,.044,.421,ink)
  figure('peacekeeper',lift+.342,1.26,.374,.464,-.322)
}
