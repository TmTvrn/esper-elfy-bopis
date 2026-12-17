// The Station's two wall displays follow atlas scenes 002 and 016. Everything
// is measured from the wall, with the customer on the positive Z side.
const {sin,cos,PI:pi}=Math, half=pi/2
const midnight='#161833',ink='#212146',silver='#b7c8dd',cream='#fff1c7',gold='#f7b23c'
const orange='#ec6c23',petrol='#124449',red='#d33338',snow='#f2faff'
const amethyst='#9554d9',plum='#422767',lemon='#e4fc7d',aqua='#60f3ea',lilac='#ccacff'

function hardware({box,put,art,label},scene,body,edge) {
  const oval=(...args)=>put('bead',...args)
  const gem=(...args)=>put('gem',...args)
  const disc=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c,half)
  const sign=(s,x,y,z,w,h,bg,fg)=>label(s,x,y,z,0,w,h,bg,fg)
  // A rod oriented between arbitrary points in the hall's YXZ kit.
  function link([x,y,z],[u,v,w],d,c) {
    const a=u-x,b=v-y,t=w-z
    put('rod',(u+x)/2,(v+y)/2,(w+z)/2,d,Math.hypot(a,b,t)+.003,d,c,
      Math.atan2(Math.hypot(a,t),b),Math.atan2(a,t))
  }
  function row(x,y,z,width,h,kits) {
    const spacing=width/kits.length
    box(x,y-.038,z/2+.022,width+.046,.075,z+.044,body)
    box(x,y-.047,z+.051,width+.046,.026,.015,edge)
    for(const [i,id] of kits.entries()) {
      const a=x+spacing*(i+.5)-width/2
      box(a,y+h/2,z-.153,spacing-.019,h,.306,body)
      art?.(scene+'-0'+id,a,y+h/2,z+.003,0,spacing-.032,h-.012)
      if(i%2===0) box(a,y-.038,z+.063,.145,.059,.016,cream)
    }
  }
  return {oval,gem,disc,sign,link,row}
}

function geode(api) {
  const {box,put,ball}=api
  const {oval,gem,disc,sign,link,row}=hardware(api,'002',midnight,amethyst)
  const facets=[plum,'#59349c',amethyst,'#7271d4',lilac], shine=[lilac,aqua,'#fff4fb']
  function crystal(x,y,z,h,r,angle,k) {
    const dx=-sin(angle), dy=cos(angle)
    put('rod',x+.32*h*dx,y+.32*h*dy,z,r,.64*h,r,facets[2+k%3],0,0,angle)
    put('spire',x+.817*h*dx,y+.817*h*dy,z,r,.37*h,r,shine[k%3],0,0,angle)
    if(h>.48) put('bulb',x+.5*h*dx-.12*r,y+.5*h*dy,z+.477*r,r*.114,h*.467,.026,shine[k%3],0,0,angle)
  }

  // Floor-to-crown amethyst slice. Each band traces the same vault, leaving
  // room inside for four bulging rows of grow kits and one narrow top row.
  // Unbroken aubergine behind the aperture, the dig table and the crawler.
  box(0,2.327,.041,11.243,4.624,.074,'#26143e')
  const cx=-3.536
  box(cx,1.397,.22,3.91,2.79,.439,midnight)
  // Leave clear air behind the low sweep of the crawler’s rear facets.
  oval(cx,2.502,.322,3.84,3.732,.342,midnight)
  for(let j=0;j<3;j++) row(cx,.136+.575*j,.894,2.73,.472,j===0?[2,4,3,2,3]:[1,1,1,1,1])
  box(cx,1.851,.713,2.786,.242,1.396,ink)
  box(cx,1.979,.713,2.808,.052,1.408,amethyst)
  sign('SHARDLING',cx,1.858,1.424,1.694,.207,midnight,lemon)
  // The large Shardling is the prototype. Smaller ones on either side
  // make the same amber eyes and purple silhouette visible at toy scale.
  api.figure('shardling',cx,2.006,1.194,1.609,.235)
  for(const s of [-1,1]){
    api.figure(s>0?'dame_clast':'shardling',cx+s*.914,2.006,1.206,.509,-s*.37)
    for(let i=0;i<4;i++)crystal(cx+s*(.684+.105*i),2.018,.682,.721+.105*i,.237,-s*.13,i)
  }
  for(let i=0;i<=32;i++) {
    const mid=i>=8&&i<=24, t=pi*Math.max(0,Math.min(1,(i-8)/16))
    const dx=-cos(t),dy=sin(t)
    const x=cx+1.681*dx,y=mid ? 2.214+1.82*dy : .38+Math.min(i,32-i)*.237
    const a=t-half
    gem(x,y,.746,.72,.788,1.157,i%2?ink:plum,0,0,a+.24)
    gem(x-.112*dx,y-.116*dy,1.086,.585,.652,.789,facets[i%3],0,0,a-.31)
    for(let j=0;j<3;j++){
      const k=i*3+j,q=.1*(j-1)
      const u=x-.19*dx+dy*q,v=y-.19*dy-dx*q
      gem(u,v,1.324,.161,.323+.09*sin(k*7),.353,facets[1+k%4],-.36,0,a+.36*cos(k))
      if(k%3===1) ball(u,v,1.474,.056,shine[i%3])
    }
  }
  box(cx,.095,.72,3.868,.19,1.434,ink)
  sign('GROW YOUR OWN',cx,.097,1.444,1.797,.153,ink,lemon)

  // The excavator's working end points into a pit of faceted gravel.
  box(.643,1.375,.124,4.465,2.75,.245,plum)
  box(.657,.608,.55,4.468,1.214,1.091,ink)
  row(.636,.128,1.299,4.393,.458,[3,3,4,2,2,4,3])
  row(.636,.69,1.294,4.393,.527,[2,3,3,4,4,2])
  box(.638,1.289,.77,4.407,.128,1.536,amethyst)
  box(.638,1.354,.779,4.388,.05,1.495,'#ba8b6a')
  for(let i=0;i<43;i++) {
    const x=-1.21+(i*17%42)*.092,z=.584+(i*13%31)*.026
    gem(x,1.394,z,.224,.137+.103*cos(4*i),.21,i%4?plum:aqua,0,i*.356)
  }
  for(let i=0;i<16;i++) {
    const x=-1.344+.258*i
    crystal(x,1.354,.392,.65+.285*sin(3*i)+.391*cos(.5*i),.247,.295*sin(i),i)
  }
  box(.64,1.45,1.488,4.413,.173,.099,midnight)
  for(let j=0;j<2;j++) for(let k=0;k<8;k++) {
    box(-1.433+j*3.185+k*.131,1.451,1.547,.073,.152,.018,gold,0,0,.432)
  }
  sign('TUNNEL DRILLER',.648,1.448,1.551,1.891,.15,midnight,lemon)
  const yellow='#f8c734'
  for(const z of [.761,1.165]) {
    box(1.395,1.632,z,.858,.25,.207,midnight)
    for(const s of [-1,1]) disc(1.395+s*.429,1.637,z,.258,.205,midnight)
    for(let j=-2;j<=2;j++) disc(1.395+j*.217,1.638,z+.112,.168,.033,silver)
  }
  box(1.391,1.797,.957,1.075,.163,.631,yellow)
  box(1.607,2.031,.944,.565,.403,.565,ink)
  box(1.607,2.069,1.229,.462,.246,.023,aqua)
  box(1.607,2.242,.944,.607,.063,.647,yellow)
  ball(1.795,2.317,.985,.119,orange)
  const boom=[[1.125,1.881,1.011],[.564,2.724,1.011],[-.354,1.912,1.011]]
  for(let i=1;i<3;i++) {
    link(boom[i-1],boom[i],.157,yellow)
    const [x,y,z]=boom[i]
    disc(x,y,z,.211,.206,midnight)
    disc(x,y,z+.106,.124,.04,gold)
  }
  link([1.11,1.883,1.115],[.816,2.458,1.115],.054,silver)
  put('spire',-.486,1.756,1.016,.311,.46,.311,silver,0,0,2.522)
  // Bracket the header over the dig table with two mine-shaft lights.
  for(const x of [-1.089,2.342]) {
    box(x,2.641,.472,.121,1.984,.16,midnight)
    link([x,2.439,.458],[x,3.043,.966],.096,gold)
    box(x,3.284,.636,.155,.467,.574,ink)
    box(x,2.784,.889,.212,.062,.197,midnight)
    ball(x,2.723,.893,.157,lemon)
    box(x,2.629,.889,.165,.053,.162,midnight)
  }
  // The nameplate sits in front of a luminous spray of crystals.
  for(let i=-5;i<=5;i++) {
    crystal(.616+.253*i,3.387,.71,1.118-.087*Math.abs(i)+.096*cos(i*2),.301,-.121*i,i+5)
  }
  box(.611,3.365,.904,3.986,.584,.126,midnight)
  api.logo('geode',.611,3.53,1.174,4.105,1.325)
  sign('CRYSTALS    •    CAVERNS    •    EXPLORERS',.611,2.889,1.159,3.387,.152,midnight,lilac)

  // Sort stones into four open bins. The shell of the cave crawler repeats
  // those colours and perches above the shelf on six jointed legs.
  const wing=4.186
  box(wing,1.518,.223,2.72,3.023,.44,midnight)
  box(wing,.477,.622,2.674,.945,1.223,plum)
  row(wing,.131,1.319,2.542,.492,[5,5,5,5,5])
  box(wing,.698,.799,2.673,.11,1.546,amethyst)
  box(wing,.859,1.502,2.673,.24,.121,midnight)
  sign('PICK A GEODE',wing,.856,1.572,1.944,.186,midnight,lilac)
  for(let i=0;i<=4;i++) {
    const x=wing+(i-2)*.649
    box(x,.901,1.034,.041,.342,.823,ink)
    if(i===4) break
    for(let k=0;k<12;k++) {
      const d=.17+.034*sin(k*13)
      const a=x+.132+.189*(k%3), y=.948+.095*cos(3*k+i), z=.751+.183*Math.floor(k/3)
      gem(a,y,z,d,d*1.214,d,[amethyst,aqua,gold,lilac][i],k,i)
      if(k%3===1) ball(a-.037,y+.072,z+.037,.041,snow)
    }
  }
  row(wing,1.239,.755,2.553,.463,[5,5,5,5,5])
  row(wing,1.819,.763,2.553,.469,[5,5,5,5,5])
  box(wing,2.482,.661,2.767,.3,1.302,plum)
  sign('CAVE CREATURES',wing,2.488,1.323,2.523,.252,plum,lemon)
  for(let k=0;k<3;k++) {
    const y=3.281+.209*sin(k),z=1.452-.367*k
    oval(wing,y,z,1.241-.133*k,1.116,.979,facets[k+1])
    for(const s of [-1,1]) {
      const joint=[wing+s*1.008,3.31+.215*k,1.949-.57*k]
      const toe=[wing+s*1.176,2.679,2.485-.647*k]
      link([wing+s*.353,y,z],joint,.186,amethyst)
      link(joint,toe,.123,plum)
      ball(...joint,.214,aqua)
      gem(...toe,.216,.466,.315,lilac)
    }
  }
  oval(wing,3.255,2.12,1.719,1.432,1.462,plum)
  oval(wing,3.212,2.609,1.527,1.083,.671,amethyst)
  oval(wing,3.186,2.809,1.419,.734,.426,midnight)
  for(let i=-1;i<=1;i++) {
    const x=wing+i*.417, y=3.23-.048*Math.abs(i),z=3.014-.051*Math.abs(i)
    oval(x,y,z,.246,i?.319:.408,.105,aqua)
    disc(x+.037,y,z+.047,.107,.032,plum)
    ball(x-.039,y+.075,z+.059,.063,snow)
  }
  for(let i=-2;i<=2;i++) crystal(wing+.216*i,3.823-.053*Math.abs(i),2.166,.758-.092*Math.abs(i),.235,-i*.276,i+2)
  for(const s of [-1,1]) {
    gem(wing+.29*s,2.771,2.727,.217,.42,.188,lemon,-.38,0,-s*.259)
    gem(wing+.139*s,2.829,2.731,.111,.232,.136,cream)
  }
}

export const stationWalls=[
  {name:'Deep Glow',ref:2,key:'geode',dept:16,side:-1,level:0,z:30.18,width:11.25,build:geode},
  {name:'Summit Line',ref:16,key:'summit',dept:3,side:1,level:0,z:38.7,width:12.42,build:summit},
]

function summit(api) {
  const {box,put,ball}=api
  const {oval,disc,sign,link,row}=hardware(api,'016',petrol,gold)
  const spruce='#155355',lichen='#679b73',sky='#8acfe3',basalt='#49506c',stone='#929cb3'
  const copper='#b97435',cherry='#b4253f',window='#90f1fb'
  const post=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  const cone=(x,y,z,w,h,d,c)=>put('spire',x,y,z,w,h,d,c)
  // Raised terrain in shallow relief behind the miniature railway.
  // An offset second row of snowy peaks leaves the mountain skyline uneven.
  box(-2.154,.725,.531,7.949,1.45,1.054,petrol)
  box(-2.168,1.874,.133,7.928,1.263,.253,spruce)
  row(-2.161,.123,1.165,7.845,.481,[1,1,2,2,3,3,4,4,6,6,5,5,7])
  row(-2.161,.707,1.175,7.845,.475,[4,1,2,7,7,1,1,4,4,2,1,7])
  box(-2.158,1.273,.785,7.969,.147,1.566,copper)
  box(-2.166,1.362,.792,7.988,.06,1.577,cream)
  for(const [i,[x,w,h]] of [[-5.15,1.98,4.188],[-4.12,2.49,4.55],[-2.841,2.374,3.884],
    [-1.967,2.641,4.343],[-.699,1.828,3.684],[.429,2.657,4.573],[1.613,1.845,3.57]].entries()){
    const d=h-1.63,z=.467+.103*(i%2)
    cone(x,1.63+d/2,z,w,d,.884,i%2?stone:basalt)
    cone(x,h-d*.152,z,.365*w,d*.306,.349,snow)
    cone(x-.036,1.988,z+.173,.735*w,1.936,.608,spruce)
  }
  function pine(x,y,z,h) {
    box(x,y+h*.194,z,h*.092,h*.388,h*.092,copper)
    for(let i=0;i<3;i++) {
      const d=h*(.555-.089*i)
      cone(x,y+h*(.397+.209*i),z,d,h*.44,d,i===2?snow:i?lichen:spruce)
    }
  }
  for(let i=0;i<14;i++) {
    const x=-5.841+i*.537
    pine(x,2.165,.796,.802+.146*sin(2*i)+.116*cos(i))
  }
  // Open arches made from stone voussoirs. The train and cab roofs stand
  // forward of the arches so their profiles read clearly from the side.
  function arch(x,y,z,r,w,depth,n) {
    for(let i=0;i<n;i++){
      const a=pi*(i+.5)/n
      box(x+r*cos(a),y+r*sin(a),z,w,2*(r+w/2)*Math.tan(half/n),depth,
        i===Math.floor(n/2)?cream:i%2?stone:silver,0,0,a)
    }
  }
  for(let i=0;i<7;i++) {
    const x=-5.557+i*1.039
    box(x,1.823,.868,1.052,.901,.337,basalt)
    disc(x,1.641,1.047,.907,.035,midnight)
    arch(x,1.64,1.09,.462,.121,.196,9)
    box(x-.515,1.512,1.083,.173,.273,.238,silver)
  }
  box(-2.439,2.185,1.073,7.474,.112,.458,stone)
  box(-2.439,2.258,1.088,7.476,.041,.383,midnight)
  box(-2.439,2.282,1.26,7.482,.023,.035,gold)
  for(let i=0;i<4;i++) {
    const x=-4.873+i*1.326
    box(x,2.529,1.085,1.235,.346,.318,red)
    box(x,2.674,1.086,1.265,.081,.361,midnight)
    box(x,2.539,1.249,1.178,.142,.019,cream)
    for(let k=-2;k<=2;k++) box(x+k*.218,2.537,1.266,.173,.111,.022,ink)
    for(const s of [-1,1]) {
      disc(x+s*.417,2.353,1.229,.146,.079,midnight)
      disc(x+s*.417,2.353,1.274,.064,.012,gold)
    }
  }
  // A covered station and clock anchor the line beneath the cable lift.
  box(.661,2.501,1.02,1.379,.759,.516,cream)
  for(const s of [-1,1]) {
    box(.661+s*.397,3.014,1.026,.951,.145,.657,petrol,0,0,-.407*s)
    box(.661+s*.397,3.077,1.027,.949,.068,.674,snow,0,0,-.407*s)
    box(.661+s*.43,2.503,1.291,.231,.241,.034,spruce)
    box(.661+s*.43,2.503,1.318,.021,.247,.021,cream)
  }
  box(.661,2.549,1.318,.323,.559,.057,copper)
  disc(.661,2.931,1.349,.333,.081,petrol)
  disc(.661,2.931,1.4,.27,.031,snow)
  box(.661,2.98,1.421,.018,.095,.024,midnight)
  box(.707,2.931,1.422,.095,.019,.023,midnight)
  const cable=x=>3.898+.045*(x+5.613)
  for(const x of [-5.613,1.239]) {
    const top=cable(x)
    for(const s of [-1,1]) link([x+.251*s,2.393,1.255],[x+.039*s,top,1.255],.058,petrol)
    box(x,top,1.521,.333,.073,.782,midnight)
    disc(x,top,1.894,.187,.14,midnight)
    disc(x,top,1.974,.088,.029,cream)
  }
  for(const u of [-.01,.038]) link([-5.613,cable(-5.613)+u,1.911],[1.239,cable(1.239)+u,1.911],.022,midnight)
  for(const x of [-4.417,-2.862,-.946]) {
    const y=cable(x)
    disc(x,y+.043,1.912,.126,.116,ink)
    link([x,y,1.914],[x,y-.278,1.914],.044,midnight)
    box(x,y-.517,1.917,.579,.491,.379,red)
    box(x,y-.469,1.917,.592,.215,.393,midnight)
    box(x,y-.278,1.917,.615,.071,.399,cherry)
    for(const i of [-1,1])box(x+.136*i,y-.465,2.118,.212,.17,.019,window)
    ball(x,y-.665,2.115,.083,cream)
  }
  // Birch track along the lip of the case, with three magnetic cars.
  box(-2.135,1.421,1.316,7.891,.061,.447,'#d29958')
  for(let i=0;i<33;i++) box(-5.927+.235*i,1.461,1.35,.066,.026,.307,copper)
  for(const z of [1.238,1.466]) box(-2.135,1.481,z,7.862,.033,.037,cream)
  for(let k=0;k<3;k++) {
    const x=-5.691+.571*k
    box(x,1.599,1.354,.502,.119,.255,midnight)
    box(x,1.731,1.354,.389,.182,.237,[red,gold,sky][k])
    for(const s of [-1,1]) disc(x+s*.158,1.555,1.481,.128,.048,red)
    if(!k) post(x-.101,1.889,1.354,.106,.147,ink)
  }
  api.logo('summit',-2.232,1.693,1.626,3.539,.839)
  for(const x of [-.079,.224,.519,.832,1.166]) pine(x,1.476,1.303,.419+.249*sin(x*7))

  // No. 2039 breaks out over the aisle. The bridge and wheels remain
  // entirely above head height, with three tiers of freight kits below.
  const cx=3.923
  box(cx,1.13,.469,4.261,2.254,.934,petrol)
  row(cx,.137,1.296,4.129,.571,[1,3,3,7,7,2])
  row(cx,.805,1.298,4.129,.571,[2,4,4,3,3,1])
  row(cx,1.474,1.296,4.129,.563,[5,5,6,6,2,7,7,7])
  box(cx,2.146,.726,4.31,.164,1.45,ink)
  sign('GLACIER PASS',cx,2.145,1.461,3.459,.148,ink,cream)
  disc(cx,2.791,.44,3.311,.511,midnight)
  arch(cx,2.754,.686,1.673,.391,.845,15)
  for(const s of [-1,1]) {
    const x=cx+s*1.695
    box(x,2.483,.621,.423,.577,1.057,stone)
    box(x,2.73,.649,.568,.171,1.182,cream)
    box(x,2.432,1.246,.224,.473,.243,ink)
    ball(x,2.601,1.392,.172,lemon)
    box(cx+s*.927,2.338,1.694,.18,.117,2.746,midnight)
    box(cx+s*.927,2.388,1.699,.203,.043,2.752,silver)
  }
  box(cx,2.344,1.52,2.291,.146,2.878,petrol)
  for(let i=0;i<8;i++) box(cx,2.393,.776+.298*i,2.32,.081,.14,copper)
  // The cab behind the boiler has a broad roof and two gold window trims.
  box(cx,3.362,.891,2.179,1.702,.789,cherry)
  box(cx,4.194,.942,2.338,.115,.973,midnight)
  box(cx,4.24,.943,2.279,.041,.948,copper)
  for(const s of [-1,1]) {
    const x=cx+s*.761
    box(x,3.826,1.291,.483,.528,.061,gold)
    box(x,3.826,1.333,.426,.457,.026,sky)
    box(x,3.826,1.353,.032,.477,.016,midnight)
    box(cx+s*1.034,3.116,1.362,.083,1.254,.082,gold)
    for(let k=0;k<3;k++) {
      const z=1.121+.594*k
      put('rod',cx+s*.891,2.699,z,.497,.164,.497,ink,0,0,half)
      put('rod',cx+s*.96,2.699,z,.401,.086,.401,red,0,0,half)
      put('rod',cx+s*1.015,2.699,z,.184,.034,.184,gold,0,0,half)
    }
    box(cx+s*1.044,2.699,1.721,.047,.069,1.231,silver)
    box(cx+s*.967,2.968,1.962,.333,.127,1.657,midnight)
    link([cx+s*.886,3.462,1.34],[cx+s*.886,3.462,2.652],.066,gold)
    for(const z of [1.711,2.531]) link([cx+s*.748,3.462,z],[cx+s*.886,3.462,z],.046,gold)
  }
  disc(cx,3.347,1.881,1.575,1.604,red)
  for(const z of [1.413,1.872,2.406]) disc(cx,3.347,z,1.63,.067,gold)
  for(const [z,d,h,c] of [[2.714,1.707,.16,cherry],[2.811,1.561,.071,gold],[2.89,1.425,.168,midnight],
    [2.979,1.291,.055,basalt],[3.018,1.123,.091,ink],[3.07,.794,.047,midnight]])disc(cx,3.347,z,d,h,c)
  for(let k=0;k<16;k++) {
    const a=k*pi/8
    disc(cx+.649*cos(a),3.347+.649*sin(a),2.985,.068,.081,silver)
  }
  sign('2039',cx,3.346,3.101,.716,.286,midnight,cream)
  box(cx,2.649,2.798,2.286,.262,.313,cherry)
  box(cx,2.763,2.802,2.308,.053,.342,gold)
  for(const s of [-1,1]) {
    disc(cx+s*.875,2.634,3.012,.324,.202,midnight)
    disc(cx+s*.875,2.634,3.13,.245,.062,stone)
    disc(cx+s*.896,2.943,2.784,.274,.315,midnight)
    ball(cx+s*.896,2.943,2.926,.212,cream)
  }
  disc(cx,4.12,2.596,.361,.337,midnight)
  disc(cx,4.12,2.786,.324,.062,gold)
  ball(cx,4.12,2.834,.265,snow)
  for(const [y,d,h,c] of [[4.131,.391,.265,ink],[4.294,.512,.119,midnight],[4.328,.532,.041,gold]]) {
    post(cx,y,1.796,d,h,c)
  }
  // Three billows drift sideways under the ceiling.
  for(const [i,[dx,y,d]] of [[.062,4.454,.265],[-.26,4.489,.314],[-.577,4.454,.379]].entries()) {
    oval(cx+dx,y,1.787,d*1.313,d,d,i===1?snow:silver)
  }
}
