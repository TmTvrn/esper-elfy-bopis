// A short dining car against the teal wall, facing the bottom of the first ramp.
const center = 10.5, half = Math.PI/2
const ink='#241c42', plum='#513051', red='#d52c4a', rose='#ff6372', cream='#fff2cb'
const gold='#ffb334', honey='#e28639', teal='#087781', mint='#5dead2', blue='#1f4882'
const frost='#c5faff', grape='#7446ad', berry='#ab1b51'

export const snackStop = {name:'Snack Express', x:10.86, z:3.65, yaw:.084, pitch:.008}

export function snacks({box,ball,put,label,solid,prop}) {
  const block=(x,...args)=>box(center+x,...args)
  const lamp=(x,...args)=>ball(center+x,...args)
  const part=(kind,x,...args)=>put(kind,center+x,...args)
  const disc=(x,y,z,w,d,c)=>part('rod',x,y,z,w,d,w,c,half)
  const sign=(text,x,y,z,w,h,bg,fg=cream)=>label(text,center+x,y,z,0,w,h,bg,fg)
  const stock=(id,x,...args)=>prop(id,center+x,...args)
  solid(snackStop.name,center-2.09,center+2.09,.12,1.02,0,3.69)

  // Lacquered frame and running gear. Brass rods tie the pairs of wheels together.
  block(0,1.22,.204,4.02,1.82,.15,ink)
  block(0,.236,.46,3.97,.435,.65,ink)
  block(0,.28,.832,4.035,.27,.098,red)
  for(const k of [-1,1]) {
    for(const x of [k*.67,k*1.61]) {
      disc(x,.208,.876,.415,.137,ink)
      disc(x,.208,.948,.309,.034,gold)
      disc(x,.208,.97,.24,.02,berry)
      disc(x,.208,.991,.106,.04,cream)
    }
    block(k*1.14,.208,.988,.94,.047,.021,honey)
    block(k*1.99,1.236,.556,.092,1.675,.809,red)
    block(k*1.986,1.226,.966,.034,1.681,.025,gold)
    // The ends face the front doors and the raceway.
    label('SNACKS',center+k*2.043,1.704,.553,k*half,.742,.178,red,cream)
    for(let j=-1;j<=1;j++) block(k*2.041,1.233+j*.08,.555,.018,.035,.707-Math.abs(j)*.112,gold)
    for(const [u,w,c] of [[2.053,.461,ink],[2.064,.384,gold],[2.075,.314,teal]]) {
      part('rod',k*u,1.233,.555,w,.018,w,c,0,0,half)
    }
    part('gem',k*2.079,1.233,.555,.019,.246,.178,cream)
  }
  for(const [y,h,c] of [[.408,.08,gold],[.464,.033,cream],[2.027,.107,gold]]) {
    block(0,y,.557,4.118,h,.855,c)
  }

  // Open-front milk-glass cooler, with a second row of stock on the lower shelves.
  const cold=-1.492
  block(cold,1.247,.319,.915,1.539,.077,blue)
  for(const k of [-1,1]) {
    const x=cold+k*.419
    block(x,1.227,.599,.077,1.492,.612,teal)
    block(x,1.207,.909,.046,1.413,.03,frost)
  }
  for(const [i,[id,count,w,h,y]] of [
    ['bottle',4,.133,.307,.481],['drink',4,.135,.258,.861],
    ['can',5,.113,.208,1.206],['bottle',4,.133,.301,1.508]
  ].entries()) {
    if(i) {
      block(cold,y-.025,.579,.773,.05,.572,mint)
      block(cold,y-.027,.866,.773,.028,.016,frost)
    }
    const step=.745/count
    for(let j=0;j<count;j++) for(const z of i===3?[.744]:[.744,.553]) {
      stock(id,cold+(j-(count-1)/2)*step,y,z,w,h,w,(j%3-1)*.057)
    }
  }
  block(cold,1.9,.594,.912,.165,.655,teal)
  sign('COLD DRINKS',cold,1.902,.928,.902,.147,blue,frost)

  // Two rows of crisps, then a stepped counter of individually cuffed bars.
  const rack=-.183
  block(rack,1.226,.32,1.661,1.489,.068,teal)
  for(const y of [.941,1.398]) {
    block(rack,y-.045,.596,1.678,.09,.601,honey)
    block(rack,y-.018,.915,1.684,.055,.047,gold)
  }
  for(const y of [.481,.941]) for(let j=-2.5;j<=2.5;j++) for(const z of [.54,.76]) {
    stock('chips',rack+j*.263,y,z,.23,.344,.136,-j*.035)
  }
  block(rack,1.491,.533,1.59,.186,.247,plum)
  for(let j=-4;j<=4;j++) for(const back of [0,1]) {
    const x=rack+j*.172, y=1.398+back*.186, z=.787-back*.206
    const c=[rose,mint,gold][(j+4+back)%3]
    stock('chocolate',x,y,z,.135,.313,.044,0)
    block(x,y+.082,z,.148,.164,.058,c)
    block(x,y+.164,z,.149,.027,.061,cream)
    part('gem',x,y+.086,z+.034,.059,.087,.018,ink)
  }
  sign('CHOCOLATE',rack,1.36,.944,.712,.099,ink)
  sign('CHIPS',rack,.904,.944,.474,.099,ink)

  // A little frost chest. Wrapped ice pops in the rear bin, lidded cups
  // in the front. The point-of-sale stand has its own clear counter.
  const chest=1.315
  block(.69,1.228,.593,.09,1.505,.625,gold)
  block(chest,1.342,.364,1.237,1.28,.154,blue)
  // Two layers of snow behind the till and the little wrapped pops.
  block(chest,1.142,.44,1.225,.237,.024,mint)
  part('bead',1.062,1.241,.44,.649,.265,.029,mint)
  part('bead',1.597,1.237,.44,.673,.395,.029,mint)
  part('bead',1.481,1.187,.453,.9,.293,.029,frost)
  block(chest,.722,.611,1.221,.489,.701,mint)
  block(chest,.722,.968,1.133,.376,.027,teal)
  block(chest,.985,.635,1.237,.083,.731,frost)
  const tray=1.097
  block(tray,1.027,.66,.664,.015,.568,ink)
  for(let j=-1.5;j<=1.5;j++) {
    const x=tray+j*.153, c=[rose,grape,mint,gold][j+1.5]
    block(x,1.151,.532,.13,.233,.097,c)
    block(x,1.262,.532,.14,.037,.089,cream)
    block(x,1.167,.584,.132,.035,.014,gold,0,0,-.27)
    part('rod',x,1.088,.806,.13,.111,.13,cream)
    part('rod',x,1.151,.806,.144,.034,.144,c)
  }
  // The recessed display sits 191 mm forward of the terminal's pivot.
  const turn=-.13, till=1.677
  stock('pos',till,1.0265,.681,.39,.357,.398,turn)
  label('$2.00',center+till+.191*Math.sin(turn),1.296,.681+.191*Math.cos(turn),
    turn,.232,.138,'#95ffe5',ink)
  sign('ICE POPS',chest,.73,.988,.803,.185,teal)
  for(const k of [-1,1]) part('gem',chest+k*.483,.73,.989,.108,.153,.034,frost)

  // Tilted twin rocket pops on the cold cabinet, with candy-striped tips.
  for(const k of [-1,1]) {
    const a=-k*.29, x=1.263+k*.155, y=1.557, s=Math.sin(a), c=Math.cos(a)
    function stripe(v,w,h,color,z=.513) {
      block(x-v*s,y+v*c,z,w,h,.102,color,0,0,a)
    }
    stripe(-.205,.059,.253,honey,.489)
    stripe(-.084,.227,.166,k<0?mint:rose)
    stripe(.04,.227,.084,cream)
    stripe(.144,.227,.126,k<0?gold:mint)
    part('bead',x-.207*s,y+.207*c,.513,.227,.215,.102,k<0?gold:mint,0,0,a)
    // One whistles, the other winks back.
    for(const j of [-1,1]) {
      const wink=k===1 && j===1
      part('bead',x+j*.053*c-.081*s,y+j*.053*s+.081*c,.567,
        wink ? .049 : .035,wink ? .016 : .05,.019,ink,0,0,a+(wink ? .27 : 0))
      disc(x+j*.076*c-.032*s,y+j*.076*s+.032*c,.566,.028,.013,rose)
    }
    disc(x-.036*s,y+.036*c,.568,k===1 ? .056 : .036,.012,ink)
    if(k===1) disc(x-.051*s,y+.051*c,.576,.057,.009,cream)
    part('bead',x-.061*c-.188*s,y-.061*s+.188*c,.564,.024,.075,.011,cream,0,0,a)
    for(const [u,v] of [[.474,1.74],[.388,1.566],[.065,1.893]]) {
      part('gem',1.312+u*k,v,.475,.057,.118,.047,k<0?frost:gold)
    }
  }

  // A striped canopy and a winged station board with rounded enamel ends.
  for(let i=-9;i<=9;i++) {
    const c=i%2?cream:red
    block(i*.218,2.131,.565,.218,.084,.821,c,.171)
    part('bead',i*.218,2.04,.947,.233,.174,.114,c)
  }
  for(const k of [-1,1]) {
    for(let j=0;j<3;j++) block(k*1.601,2.575-j*.099,.528,.824-.168*j,.074,.155,j===1?cream:gold)
    block(k*1.021,2.349,.537,.109,.372,.332,ink)
  }
  for(const [h,z,d,c] of [[.616,.639,.212,ink],[.551,.756,.068,gold],[.461,.793,.044,berry]]) {
    block(0,2.492,z,2.423,h,d,c)
    for(const k of [-1,1]) disc(k*1.211,2.492,z,h,d+.003,c)
  }
  sign('SNACK EXPRESS',0,2.492,.822,2.455,.439,berry)
  for(const k of [-1,1]) lamp(k*1.319,2.492,.833,.101,cream)

  // Cookie engineer riding a little brass engine. A trail of popcorn steam
  // drifts back over the cab. The locomotive wheels sit on top of the board.
  block(-.027,2.96,.529,1.808,.131,.384,red)
  block(-.498,3.197,.514,.584,.545,.328,teal)
  block(-.498,3.253,.681,.457,.347,.059,ink)
  block(-.498,3.474,.531,.736,.075,.47,gold)
  disc(-.495,3.247,.735,.327,.092,honey)
  disc(-.495,3.247,.786,.286,.026,gold)
  for(const k of [-1,1]) {
    disc(-.495+k*.061,3.252,.807,.048,.024,ink)
    lamp(-.503+k*.061,3.258,.821,.018,cream)
    disc(-.495+k*.091,3.201,.81,.035,.013,rose)
  }
  disc(-.495,3.194,.807,.067,.015,ink)
  disc(-.495,3.218,.814,.071,.008,gold)
  part('bead',-.495,3.173,.817,.036,.014,.009,rose)
  for(const [x,y] of [[-.6,3.296],[-.43,3.33],[-.547,3.143]]) disc(x,y,.807,.036,.018,plum)
  // A jaunty conductor's cap with a brass badge.
  part('bead',-.535,3.39,.803,.219,.119,.087,teal,0,0,.145)
  block(-.525,3.349,.831,.196,.038,.043,ink,0,0,.145)
  block(-.508,3.332,.845,.225,.015,.034,mint,0,0,.145)
  lamp(-.523,3.352,.862,.04,gold)
  part('rod',.264,3.134,.535,.366,.898,.366,red,0,0,half)
  for(const x of [-.122,.415,.703]) part('rod',x,3.134,.535,.39,.056,.39,gold,0,0,half)
  part('rod',.557,3.367,.528,.143,.225,.143,ink)
  part('rod',.557,3.469,.528,.197,.069,.197,gold)
  lamp(.779,3.137,.546,.172,cream)
  for(const [x,y,d] of [[.535,3.55,.08],[.407,3.598,.103],[.27,3.568,.145],[.129,3.592,.182],[-.004,3.555,.141]]) {
    part('bead',x,y,.537,d*1.31,d,.144,cream)
  }
  for(const x of [-.637,-.225,.213,.639]) {
    disc(x,2.934,.731,.271,.09,ink)
    disc(x,2.934,.788,.197,.037,mint)
    disc(x,2.934,.816,.103,.031,gold)
  }
}
