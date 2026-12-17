// Atlas 023's crane and four-across kit cartons, with the stepped sample
// stands of 018 and the working instrument counter of 013.
const ink='#102032',iron='#183745',teal='#00636b',enamel='#0b9796',aqua='#85f3df'
const copper='#ac5724',brass='#da8624',gold='#ffbe27',cream='#fff1c5'
const red='#e93428',wine='#8e2030',steel='#b6d2d8',white='#f8ffff'
const strider='goggle_strider',boiler='gauge_boiler'
const half=Math.PI/2

function bench({put,box,ball,art,label,logo,figure}){
  const disc=(x,y,v,d,t,c)=>put('rod',x,y,v,d,t,d,c,half)
  const beam=(x,y,X,Y,v,h,d,c)=>box((x+X)/2,(y+Y)/2,v,Math.hypot(X-x,Y-y),h,d,c,0,0,Math.atan2(Y-y,X-x))
  const tag=(s,x,y,v,w,h,bg=ink,fg=cream)=>label(s,x,y,v,0,w,h,bg,fg)
  function cog(x,y,v,d,c){
    disc(x,y,v,d*.8,.064,c)
    for(let i=0;i<4;i++)box(x,y,v,d*.994,d*.142,.058,c,0,0,i*Math.PI/4)
    disc(x,y,v+.041,d*.426,.028,ink)
    disc(x,y,v+.064,d*.234,.028,steel)
  }
  function dial(x,y,v,d,angle){
    disc(x,y,v,d,.17,copper)
    disc(x,y,v+.098,d*.942,.057,gold)
    disc(x,y,v+.134,d*.808,.028,ink)
    disc(x,y,v+.154,d*.734,.024,cream)
    for(let i=0;i<=10;i++){
      const a=i*.4189-.524
      box(x+.286*d*Math.cos(a),y+.286*d*Math.sin(a),v+.176,
        d*(i%2?.065:.11),d*.027,.018,i<3?red:ink,0,0,a)
    }
    beam(x,y,x+.244*d*Math.cos(angle),y+.244*d*Math.sin(angle),v+.202,.046*d,.035,red)
    disc(x,y,v+.225,.115*d,.045,wine)
    ball(x,y,v+.259,.066*d,gold)
  }

  // A carpenter's bench with two parts trays, rolling tool drawers,
  // and the take-home construction kits between the two drawer stacks.
  box(0,2.37,.076,6.13,4.74,.088,iron)
  box(0,.096,.801,6.044,.192,1.488,ink)
  box(0,.758,.445,5.99,1.14,.568,ink)
  for(const s of [-1,1]){
    box(s*3.004,2.39,.302,.128,4.768,.536,teal)
    box(s*3.004,2.407,.575,.055,4.674,.035,brass)
    const u=s*2.299
    box(u,.758,1,1.44,1.15,.958,iron)
    for(let k=0;k<2;k++){
      const y=.337+k*.289
      box(u,y,1.466,1.384,.269,.11,k?red:wine)
      box(u,y+.025,1.539,.713,.073,.048,ink)
      box(u,y+.059,1.569,.753,.032,.032,steel)
    }
    for(let j=-1;j<=1;j++){
      const x=u+.465*j
      box(x,.988,1.411,.44,.394,.157,ink)
      cog(x,1.045,1.494,.341,j?brass:enamel)
      box(x,.889,1.566,.444,.19,.054,gold)
      box(x,.895,1.597,.154,.052,.006,cream)
    }
  }
  for(let row=0;row<2;row++){
    const y=.214+row*.545
    box(0,y-.032,.957,3.166,.064,1.137,teal)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.777
      box(x,y+.242,1.167,.753,.483,.547,brass)
      art((j<2)===(row===0)?'023-02':'023-03',x,y+.242,1.45,0,.744,.477)
      box(x-.199,y-.023,1.534,.149,.041,.012,cream)
    }
  }
  box(0,1.348,.814,6.139,.158,1.524,copper)
  box(0,1.424,.814,6.146,.069,1.535,gold)
  for(const x of [-2.843,2.843])for(let i=0;i<3;i++)box(x+(i-1)*.118,1.335,1.582,.064,.108,.015,ink,0,0,-.58)
  tag('PERISCOUT',-2.038,1.328,1.585,1.075,.127)
  tag('GAUGEWRIGHT',2.053,1.328,1.585,1.057,.127)
  tag('BUILD YOUR OWN',0,1.328,1.584,1.514,.126)

  // Centre pegboard. A pinned parts drawing shows the wheel, axle and
  // fork in order. The real wheel hangs in the crane claw beside the plan.
  box(0,2.48,.169,2.612,2.064,.087,teal)
  for(let j=-7;j<=7;j++)for(let k=0;k<11;k++){
    if(k>=6&&Math.abs(j)<5 || k<5&&Math.abs(j)<7)continue
    box(j*.169,1.603+k*.176,.217,.039,.039,.01,ink)
  }
  box(0,2.91,.246,1.665,1.003,.048,cream)
  box(0,2.91,.277,1.592,.934,.025,'#145377')
  tag('01   •   WHEEL ASSEMBLY',0,3.239,.302,1.241,.178,'#145377',white)
  for(const s of [-1,1]){
    ball(s*.735,3.309,.31,.073,red)
    box(s*.697,2.553,.307,.016,.084,.019,aqua)
    beam(s*.21,2.88,s*.304,2.88,.335,.018,.024,cream)
    beam(s*.255+.046,2.88,s*.255+.005,2.923,.335,.017,.022,cream)
    beam(s*.255+.046,2.88,s*.255+.005,2.837,.335,.017,.022,cream)
  }
  box(0,2.551,.306,1.393,.013,.019,aqua)
  cog(-.494,2.88,.34,.337,aqua)
  put('rod',0,2.88,.344,.101,.312,.101,steel,0,0,half)
  for(const s of [-1,1]){
    box(s*.116,2.88,.351,.044,.179,.13,aqua)
    box(.496+s*.121,2.871,.351,.054,.294,.046,aqua)
  }
  box(.496,2.721,.35,.296,.046,.043,aqua)
  // Red rubber grips echo the two tools on the shop sign.
  for(const s of [-1,1]){
    const x=s*1.052
    disc(x,3.353,.298,.073,.209,steel)
    box(x,2.916,.377,.082,.746,.084,steel)
    put('bead',x,2.667,.389,.189,.477,.147,red)
    for(let k=0;k<3;k++)put('rod',x,2.588+.075*k,.391,.198,.023,.158,wine)
    if(s<0){
      disc(x,3.161,.379,.353,.12,steel)
      box(x,3.281,.43,.164,.256,.138,teal)
    }else{
      box(x,3.195,.376,.167,.2,.151,steel)
      box(x,3.26,.379,.041,.076,.159,iron)
    }
  }

  // Peg cards have die-cut hanging tabs, moulded lower ledges and narrow
  // glints at opposite corners of the blister so the actual toy stays clear.
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.579,walk=i<2,c=walk?gold:red
    disc(x,2.319,.347,.043,.27,steel)
    box(x,1.953,.436,.533,.817,.04,c)
    box(x,2.313,.459,.127,.036,.019,ink)
    disc(x,2.31,.486,.047,.044,steel)
    box(x,1.884,.464,.479,.579,.031,ink)
    box(x,1.622,.652,.471,.042,.353,steel)
    box(x-.179,2.121,.808,.101,.014,.018,white,0,0,.71)
    box(x-.216,2.072,.822,.012,.122,.019,aqua)
    box(x+.216,1.732,.822,.012,.103,.019,aqua)
    tag(walk?'STRIDER':'BOILER',x,2.229,.474,.447,.092,ink,cream)
    figure(walk?strider:boiler,x,1.644,.647,walk?.455:.413,walk?.22:-.13)
  }

  // The crane is mounted at one end, leaving its lift clear of the
  // strider's goggles. Twin cables carry a gripper and a loose cog.
  box(-2.804,2.642,.377,.205,2.366,.303,brass)
  box(-2.804,2.642,.548,.099,2.354,.057,ink)
  for(let i=0;i<5;i++)disc(-2.804,1.844+.334*i,.596,.062,.048,steel)
  beam(-2.808,3.681,-1.4,4.463,.478,.294,.278,gold)
  beam(-2.808,3.681,-1.4,4.463,.628,.093,.042,ink)
  for(const [x,y] of [[-2.808,3.681],[-1.4,4.463]]){
    disc(x,y,.668,.374,.118,copper)
    disc(x,y,.746,.286,.061,ink)
    disc(x,y,.796,.14,.068,steel)
  }
  for(const s of [-1,1]){
    box(-1.4+s*.063,3.962,.728,.032,.848,.035,ink)
    beam(-1.4+s*.041,3.481,-1.4+s*.191,3.261,.809,.072,.084,red)
    beam(-1.4+s*.191,3.261,-1.4+s*.131,3.112,.809,.073,.084,wine)
  }
  disc(-1.4,3.531,.788,.217,.149,gold)
  disc(-1.4,3.531,.879,.094,.06,ink)
  cog(-1.4,3.09,.873,.347,gold)

  // Paired pressure gauges grow out of the boiler station.
  for(const [x,y,d,a] of [[2.411,4.067,1.124,.81],[1.671,3.717,.691,2.17]]){
    put('rod',x,(y+1.45)/2,.254,.155,y-1.45,.155,copper)
    for(const h of [2.03,2.84,y-d*.53])put('rod',x,h,.254,.231,.107,.231,gold)
    dial(x,y,.401,d,a)
  }
  logo('invent',.083,4.175,.871,2.79,1.052)
  // Periscout's four pegs sit near the corners of a square. Give them
  // the same support at the back as at the sides of the display.
  for(const [id,x,d,h,yaw] of [[strider,-2.114,1.394,1.734,.292],[boiler,2.151,1.511,1.566,.129]]){
    put('rod',x,1.517,.897,d,.116,id===strider?d:1.303,teal)
    put('rod',x,1.59,.897,d*.944,.034,id===strider?d*.944:1.21,gold)
    figure(id,x,1.607,.897,h,yaw)
  }
}

export const inventWall={name:'Little Inventors',key:'invent',ref:23,dept:29,level:0,x:-25.6,z:45.98,width:6.18,build:bench}
