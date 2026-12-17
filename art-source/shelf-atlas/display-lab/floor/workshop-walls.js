// The back wall is a workbench. All the mechanisms, samples and packaging
// share the lower shelves' coordinates, with positive Z pointing into the aisle.
const pi=Math.PI, half=pi/2, {cos,sin}=Math
const ivory='#fff0cd', navy='#172348', cyan='#19cde4', raspberry='#f71c64', yellow='#ffcb1b'
const wine='#751f3d', walnut='#471b2a', night='#211933', maple='#ac5c2e', brass='#e7a24b', gold='#ffd579', teal='#148285'

function workshop({box,put,label,art},series,body,edge) {
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,half)
  const bead=(...a)=>put('bead',...a)
  const sign=(s,x,y,z,w,h,c=body,f=ivory)=>label(s,x,y,z,0,w,h,c,f)
  const deck=(x,ytop,z,w,h,c)=>box(x,ytop-h/2,z/2+.012,w,h,z-.024,c)
  // Small stamp refills and long boxed sets have different shelf pitches.
  function shelf(x,y,z,w,h,ids) {
    deck(x,y,z+.041,w,.092,body)
    box(x,y-.066,z+.05,w,.026,.021,edge)
    const pitch=(w-.05)/ids.length
    for(const [i,n] of ids.entries()){
      const u=x+pitch*(i+.5-ids.length/2)
      box(u,y+h/2,z-.18,pitch-.019,h,.36,body)
      art(series+'-0'+n,u,y+h/2,z+.004,0,pitch-.036,h-.016)
      if(!(i%2))box(u,y-.045,z+.067,.134,.052,.019,ivory)
    }
  }
  return {disc,bead,sign,deck,shelf}
}

function inkParade(api){
  const {box,put,logo,ball,art}=api
  const {disc,bead,deck,shelf,sign}=workshop(api,'022',navy,cyan)
  const inks=[cyan,raspberry,yellow], blue='#1558be'
  box(0,2.185,.104,12.58,4.37,.158,navy)
  box(0,2.32,.197,12.36,3.939,.07,ivory)
  deck(0,.126,1.431,12.57,.126,blue)
  for(const k of [-1,1]){
    box(k*6.183,1.948,.662,.128,3.863,1.26,blue)
    box(k*6.183,2.717,1.312,.057,2.202,.044,yellow)
  }

  // Three oversized ink tubes feed a rack of colour cartridges. The nozzles
  // sit directly above the open bottles, turned at different angles.
  const left=-4.497
  for(let i=0;i<3;i++){
    const x=left+(i-1)*1.021, c=inks[i], a=(1-i)*.227, y=i===1?3.254:3.037
    const tube=(t,w,h,d,color,type='rod')=>put(type,x-sin(a)*t,y+cos(a)*t,.893,w,h,d,color,0,0,a+(type==='spire'?pi:0))
    tube(.43,.704,.931,.703,blue)
    tube(.468,.726,.682,.713,c)
    tube(.757,.727,.042,.717,ivory)
    tube(.003,.263,.14,.265,navy)
    tube(.097,.736,.213,.703,ivory,'spire')
    tube(.949,.736,.166,.603,c,'box')
    tube(1.044,.753,.071,.152,navy,'box')
    disc(x-.441*sin(a),y+.441*cos(a),1.249,.338,.051,ivory)
    disc(x-.441*sin(a),y+.441*cos(a),1.28,.209,.038,navy)
    const ht=y-2.552
    bead(x,2.502+ht/2,.891,.141,ht+.094,.141,c)
    bead(x,2.495,.887,.30,.213,.291,c)
    put('rod',x,2.131,.886,.729,.59,.723,navy)
    put('rod',x,2.161,.886,.738,.457,.734,c)
    put('rod',x,2.426,.886,.781,.08,.77,ivory)
    put('rod',x,2.471,.886,.708,.044,.708,c)
    for(let k=0;k<3;k++)bead(x-.186+k*.18,2.393,1.231,.118,.334-.094*((i+k)%3),.089,c)
    for(const s of [-1,1])bead(x+s*.276,2.621+(i%2)*.13,.884,.126,.246,.126,c,0,0,-s*.622)
    box(x,1.811,.792,.986,.124,1.393,c)
  }
  deck(left,1.76,1.382,3.198,.266,blue)
  sign('MIX YOUR OWN',left,1.622,1.394,3.166,.263,blue)
  shelf(left,.18,1.339,3.19,.602,[1,1,2,2,3,3])
  shelf(left,.89,1.305,3.19,.58,[5,4,5])
  for(const k of [-1,1])box(left+k*1.559,1.827,.562,.081,.771,1.074,blue)

  // A chamfered marquee with registration marks and an overhanging lit hood.
  const centre=-.162
  for(const [i,tint] of [raspberry,cyan,navy].entries()) {
    const x=centre-.077+i*.073,z=.684+i*.202
    box(x,3.682,z,4.932,1.496-i*.021,1.014,tint)
    // The rounded caps stop short of the clips and the leftmost mat.
    for(const s of [-1,1])put('rod',x+s*2.45,3.682,z,.798,1.014,1.497-i*.021,tint,half)
  }
  for(const s of [-1,1]){
    const x=centre+s*2.621
    for(let i=0;i<3;i++)disc(x,3.682+(i-1)*.278,1.663,.21,.065,inks[i])
  }
  logo('printshop',centre,3.696,1.769,4.81,1.495)
  deck(centre,2.989,1.729,5.19,.12,blue)
  for(let i=0;i<16;i++)ball(centre+(i-7.5)*.299,2.86,1.651,.081,ivory)
  for(const s of [-1,1])box(centre+s*2.451,2.113,.51,.095,1.61,.538,navy)

  // A patterned paper strip runs through the rollers. Each station adds
  // another layer to the little splat character waiting at the far end.
  function splat(x,y,z,k,c,phase){
    for(let j=0;j<7;j++){
      const a=2*j*pi/7
      bead(x+.297*k*sin(a),y+.297*k*cos(a),z,.187*k,.473*k,.145*k,c,0,0,-a)
    }
    bead(x,y,z,.794*k,.673*k,.244*k,c)
    if(phase>0)for(const s of [-1,1]){
      bead(x+s*.128*k,y+.074*k,z+.119*k,.208*k,.257*k,.122*k,ivory)
      bead(x+s*.128*k+.032*k,y+.061*k,z+.171*k,.098*k,.139*k,.06*k,navy)
    }
    if(phase>1){
      bead(x,y-.136*k,z+.119*k,.226*k,.131*k,.055*k,navy)
      bead(x,y-.159*k,z+.147*k,.116*k,.061*k,.023*k,raspberry)
    }
  }
  box(centre,1.939,.572,4.827,.73,.139,blue)
  box(centre,1.958,.731,4.767,.63,.168,ivory)
  for(let i=0;i<3;i++){
    const x=centre-1.459+1.45*i
    splat(x,1.938,.857,.603,inks[i],i)
    put('rod',x,2.645,1.02,.135,.45,.135,navy)
    box(x,2.446,1.012,.932,.206,.507,inks[i])
    box(x,2.337,1.012,.846,.047,.472,navy)
    disc(x,2.449,1.277,.095,.032,ivory)
  }
  for(const s of [-1,1]){
    const x=centre+s*2.147
    box(x,1.962,1.144,.145,.812,.215,navy)
    disc(x,1.977,1.288,.38,.135,raspberry)
    disc(x,1.977,1.376,.196,.062,yellow)
  }
  deck(centre,1.576,1.52,5.167,.272,navy)
  sign('PRINT     •     STAMP     •     DESIGN',centre,1.434,1.531,3.946,.225,navy,yellow)
  shelf(centre,.183,1.405,5.173,.551,[4,4,5,5])
  shelf(centre,.85,1.383,5.173,.433,[3,2,1,3,1,2,3,3,2,1])

  // A clothesline, a bright specimen pinned across the paper and flat
  // files below it, stocked with boxed stamps and separately sold ink pads.
  const right=4.339, rail=1.393
  for(const s of [-1,1])box(right+s*1.508,3.924,rail/2,.052,.052,rail,navy)
  box(right,3.924,rail,3.094,.056,.073,navy)
  for(let i=0;i<3;i++){
    const x=right+(i-1)*1.044,y=3.228-.146*(i%2)
    box(x,y,rail-.022,.948,1.357,.043,inks[i])
    box(x,y,rail+.015,.851,1.237,.042,ivory)
    if(i===1)splat(x,y,rail+.057,.797,raspberry,2)
    else art('022-08',x,y,rail+.051,0,.796,1.145)
    for(const s of [-1,1])box(x+s*.294,3.876,rail+.067,.096,.349,.093,navy,0,0,-s*.149)
  }
  deck(right,2.326,1.229,3.349,.122,raspberry)
  deck(right,2.237,1.229,3.349,.242,raspberry)
  sign('STAMP BAR',right,2.128,1.24,3.344,.248,raspberry)
  shelf(right,.18,1.345,3.342,.409,[6,6,6,6])
  shelf(right,.68,1.327,3.342,.288,[7,7,7,7,7,7])
  deck(right,1.135,1.519,3.343,.119,yellow)
  for(let row=0;row<2;row++)for(let j=0;j<7;j++){
    const x=right+(j-3)*.459,z=1.263-.58*row,t=inks[(j+row)%3],h=1.135+.295*row
    if(row)box(x,h-.148,z,.462,.296,.571,blue)
    box(x,h+.049,z,.391,.098,.348,t)
    put('rod',x,h+.181,z,.108,.177,.108,maple)
    bead(x,h+.296,z,.26,.139,.23,brass)
  }
}

function windwonder(api) {
  const {box,put,logo,ball}=api
  const {disc,bead,deck,shelf,sign}=workshop(api,'032',walnut,brass)
  const mint='#7ee2cc', coral='#db5256'
  box(0,2.177,.094,12.573,4.351,.14,wine)
  for(const x of [-6.117,-2.844,2.681,6.117]){
    box(x,2.148,.481,.179,4.287,.875,walnut)
    box(x,2.131,.945,.068,4.168,.057,brass)
    box(x,4.274,.526,.328,.148,.915,brass)
    box(x,.156,.603,.326,.295,1.141,maple)
  }
  deck(0,.128,1.46,12.572,.128,walnut)
  box(0,.091,1.466,12.574,.035,.039,brass)
  box(0,4.272,.311,12.575,.107,.431,brass)

  function gear(x,y,z,d,n,c){
    disc(x,y,z,d,d*.107,c)
    disc(x,y,z+.038*d,d*.719,d*.079,walnut)
    for(let j=0;j<n;j++){
      const a=j*2*pi/n
      box(x+d*.507*sin(a),y+d*.507*cos(a),z,d*.147,d*.176,d*.097,c,0,0,-a)
      if(j%2===0)box(x+d*.177*sin(a),y+d*.177*cos(a),z+.086*d,.071*d,.421*d,.042*d,c,0,0,-a)
    }
    disc(x,y,z+.104*d,d*.227,.069*d,c)
    disc(x,y,z+.133*d,d*.099,.046*d,ivory)
  }

  // The clock hangs above a working-height opening for the pendulum.
  const clock=-4.482
  box(clock,1.185,.377,2.979,2.319,.409,night)
  for(const s of [-1,1]){
    const x=clock+s*1.01
    for(let j=0;j<3;j++)shelf(x,.194+j*.623,1.17,.922,.492,j===0?[3,2]:[6,5])
    box(clock+s*.521,1.045,.876,.062,1.689,.643,maple)
    box(clock+s*.519,1.038,1.211,.026,1.66,.028,gold)
  }
  box(clock+.11,1.331,1.207,.082,1.74,.071,brass,0,0,.149)
  disc(clock+.221,.594,1.234,.493,.17,brass)
  disc(clock+.221,.594,1.326,.341,.051,gold)
  put('gem',clock+.221,.594,1.38,.153,.255,.118,teal)
  for(const [d,z,c] of [[2.913,.656,walnut],[2.784,.855,brass],[2.631,1.037,wine],[2.373,1.179,gold],[2.266,1.262,ivory]]){
    disc(clock,3.088,z,d,.243,c)
  }
  for(let i=0;i<36;i++){
    const a=i*pi/18,big=i%3===0
    const x=clock+.98*sin(a),y=3.088+.98*cos(a)
    box(x,y,1.396,big ? .081 : .028,big ? .237 : .073,.022,walnut,0,0,-a)
    if(big)ball(clock+1.248*sin(a),3.088+1.248*cos(a),1.213,.072,gold)
  }
  for(const [a,l] of [[pi/3,.834],[-pi/3,.651]]){
    box(clock+.5*l*sin(a),3.088+.5*l*cos(a),1.478,.096,l,.066,night,0,0,-a)
    put('gem',clock+.803*l*sin(a),3.088+.803*l*cos(a),1.49,.205,.438,.138,night,0,0,-a)
  }
  disc(clock,3.088,1.559,.242,.113,coral)
  for(const s of [-1,1]){
    bead(clock+.324*s,2.908,1.428,.123,.219,.062,night)
    disc(clock+.506*s,2.79,1.415,.13,.032,coral)
  }
  for(let i=-3;i<=3;i++)disc(clock+.061*i,2.677+.009*i*i,1.428,.052,.041,walnut)
  box(clock,1.93,1.244,2.304,.282,.337,wine)
  sign('PENDULUM  KITS',clock,1.93,1.422,2.221,.253,wine,gold)

  // A cutaway village of roofs, warm windows and a stepped brass viaduct.
  // The fluted canopy throws the clockworks into silhouette.
  const cx=-.091
  box(cx,2.347,.224,5.364,1.894,.097,night)
  for(let i=0;i<48;i++)ball(cx+sin(i*79)*2.567,1.519+((i*19)%47)*.036,.301,.029+.019*(i%3),ivory)
  gear(-1.551,2.689,.356,1.034,14,brass)
  gear(-.631,2.516,.355,.744,12,gold)
  for(let i=0;i<9;i++){
    const x=cx+.551*(i-4),y=1.545+.511+(i*3%5)*.087
    box(x,(1.435+y)/2,.604,.47,y-1.435,.357,i%2?maple:wine)
    box(x,y,.606,.521,.066,.421,gold)
    put('spire',x,y+.198,.603,.703,.47,.639,i%3?teal:coral)
    ball(x,y+.441,.604,.089,gold)
    for(const s of [-1,1])for(let j=0;j<2;j++){
      box(x+.11*s,y-.169-.217*j,.79,.113,.142,.043,ivory)
      box(x+.11*s,y-.239-.217*j,.833,.132,.026,.054,brass)
    }
  }
  for(let i=0;i<11;i++){
    const x=cx+(i-5)*.466,y=1.667+.11*cos((i-5)*.47)
    box(x,(1.414+y)/2,.993,.472,y-1.414,.226,maple)
    disc(x,y-.18,1.118,.263,.055,walnut)
    box(x,y-.261,1.118,.263,.185,.055,walnut)
    box(x,y,1.042,.472,.049,.365,brass)
  }
  // The tiny passenger dirigible carries its own wind-up key.
  bead(1.425,2.614,1.358,1.525,.603,.537,teal)
  for(const s of [-1,1])bead(1.425+s*.268,2.614,1.489,.102,.596,.533,gold)
  box(1.445,2.238,1.331,.662,.257,.358,maple)
  for(let j=-1;j<=1;j++)box(1.448+j*.18,2.246,1.515,.122,.115,.041,ivory)
  for(const s of [-1,1]){
    bead(2.164,2.621+s*.137,1.358,.371,.187,.108,coral,0,0,s*.528)
    disc(1.384+s*.103,3.025,1.379,.205,.091,brass)
    disc(1.384+s*.103,3.025,1.439,.114,.036,night)
  }
  deck(cx,1.434,1.509,5.349,.26,wine)
  sign('CLOCKWORK   VILLAGE',cx,1.306,1.521,3.374,.218,wine,gold)
  shelf(cx,.179,1.396,5.352,.5,[3,2,3,4,4,3,2,3,2,3])
  // The airship boxes carry keyholes on their wings. Between them, keys
  // match the two perforated lobes on Windup Envoy's winder (Gallery 329).
  deck(cx,.777,1.415,5.352,.092,walnut)
  box(cx,.711,1.424,5.352,.026,.021,brass)
  for(let i=-3;i<=3;i++){
    const x=cx+i*.757
    box(x,.966,1.181,.738,.378,.36,walnut)
    if(i%2){
      api.art('032-04',x,.966,1.37,0,.361*139/129,.361)
      for(const s of [-1,1]){
        const u=x+s*.279
        disc(u,.966,1.371,.142,.025,brass)
        disc(u,.984,1.39,.054,.021,night)
        box(u,.947,1.391,.031,.058,.014,night)
      }
      box(x,.732,1.441,.134,.052,.019,ivory)
      continue
    }
    box(x,.966,1.366,.709,.323,.019,i?teal:wine)
    box(x+.091,.966,1.387,.351,.068,.03,brass)
    for(const s of [-1,1]){
      disc(x-.142,.966+s*.065,1.395,.158,.041,gold)
      disc(x-.142,.966+s*.065,1.42,.076,.018,night)
      box(x+.195+s*.059,.913,1.391,.049,.099,.033,gold)
    }
  }
  deck(cx,3.261,1.842,5.435,.117,maple)
  for(let j=0;j<17;j++)ball(cx+.318*(j-8),3.107,1.767,.065,ivory)
  box(cx,3.78,.929,5.391,1.234,1.32,walnut)
  box(cx,3.783,1.603,5.273,1.192,.092,wine)
  for(const s of [-1,1])box(cx,3.794+s*.57,1.674,5.278,.05,.047,gold)
  logo('clockshop',cx,3.844,1.891,4.655,1.448)

  // Porcelain wind-ups on individual saucers, over the narrow cup kits.
  function cup(x,y,z,k,c){
    const oval=(u,h,v,w,H,d,color)=>bead(x+u*k,y+h*k,z+v*k,w*k,H*k,d*k,color)
    const plate=(h,d,t,color)=>put('rod',x,y+h*k,z,d*k,t*k,d*k,color)
    plate(.051,1.236,.102,brass)
    plate(.121,1.139,.064,ivory)
    plate(.199,.512,.1,teal)
    for(let j=0;j<10;j++){
      const a=j*pi/5
      oval(.486+.168*cos(a),.524+.178*sin(a),0,.143,.14,.139,gold)
    }
    oval(0,.592,0,.904,.787,.86,c)
    plate(.834,.965,.089,brass)
    plate(.886,.867,.031,walnut)
    for(const s of [-1,1]){
      oval(s*.152,.59,.401,.084,.149,.081,night)
      oval(s*.129,.622,.441,.023,.043,.028,ivory)
    }
    oval(0,.495,.436,.117,.075,.056,wine)
  }
  const right=4.382
  gear(3.59,3.607,.419,1.251,16,brass)
  gear(4.722,3.786,.431,.772,10,gold)
  gear(5.543,3.416,.415,.863,12,brass)
  for(let j=0;j<2;j++)shelf(right,.176+j*.645,1.291,3.199,.539,j?[8,8,8,8,8]:[7,7,7,7,7,7,7])
  deck(right,1.719,1.518,3.237,.294,wine)
  sign('TEA CUP PARADE',right,1.571,1.529,2.339,.244,wine,gold)
  for(let i=0;i<3;i++){
    const x=right+(i-1)*.992, h=(i===1 ? .749 : .111)
    put('rod',x,1.719+h*.5,.869,.62,h,.62,maple)
    cup(x,1.719+h,.869,i===1?1.021:.694,[mint,ivory,coral][i])
  }
}

export const workshopWalls=[
  {name:'Ink Parade',key:'printshop',ref:22,dept:15,level:0,x:-16,z:45.98,width:12.6,build:inkParade},
  {name:'Windwonder',key:'clockshop',ref:32,dept:32,level:1,x:-16,z:45.98,width:12.6,build:windwonder},
]
