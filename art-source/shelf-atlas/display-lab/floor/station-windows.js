// Miniature working samples tucked into the catalogue stock. The lower
// board and the backing panel meet the same rails as the neighbouring toys.
const {PI,sin,cos}=Math
const ink='#171431',paper='#fff3d1',gold='#ffb32a',plum='#50183e'
const blue='#23409e',navy='#131e55',sky='#45d9ed',jade='#036065',mint='#70f7cb'
const orange='#ff5e20',red='#e12843',pink='#fa508a',lemon='#ffec52',honey='#b85c19'

function joinery({put,box,w,h},body,trim){
  box(0,h/2,.031,w-.01,h,.034,body)
  box(0,.041,.309,w-.006,.082,.586,body)
  box(0,.061,.607,w-.016,.018,.013,trim)
  const disk=(x,y,z,d,c,t=.012)=>put('rod',x,y,z,d,t,d,c,PI/2)
  const bar=(x,y,a,b,z,h,d,c)=>box((x+a)/2,(y+b)/2,z,Math.hypot(a-x,b-y),h,d,c,0,0,Math.atan2(b-y,a-x))
  return {disk,bar}
}

export function trackWindow(kit){
  const {box,figure,logo,ball,h,w}=kit
  const {disk,bar}=joinery(kit,navy,orange)
  // A pair of tilted collector tyres and a starting light count the
  // rollers down to the chequered stripe. Leave the grin unobstructed.
  for(const [x,y,d] of [[-.412,.695,.811],[.565,.398,.507]]){
    for(const [i,c] of [ink,sky,blue,navy].entries())disk(x,y,.061+i*.016,d*(1-i*.072),c)
    for(let i=0;i<8;i++){
      const a=PI*i/4+.13
      bar(x,y,x+.373*d*cos(a),y+.373*d*sin(a),.119,.033,.014,blue)
    }
  }
  box(0,.136,.34,w-.024,.108,.494,orange)
  for(let i=0;i<20;i++)for(let j=0;j<2;j++)
    box((i-9.5)*.084,.114+j*.049,.594,.084,.049,.014,(i+j)%2?ink:paper)
  box(.67,.854,.148,.213,.546,.085,ink)
  for(const [i,c] of [mint,lemon,red].entries()){
    disk(.67,.7+i*.159,.211,.135,c,.04)
    ball(.642,.727+i*.159,.232,.034,paper)
  }
  figure('rollergeist',-.149,.19,.379,.592,.26)
  figure('busling',.443,.19,.343,.426,-.56)
  logo('motor',-.054,h-.254,.445,1.539,.5)
}

export function flightWindow(kit){
  const {box,figure,logo,put,ball}=kit
  const {bar}=joinery(kit,blue,lemon)
  for(const [x,y,d] of [[.31,.365,.69],[.605,.263,.482],[-.69,.407,.438],[-.105,.238,.378]]){
    put('bead',x,y,.102,d,.413*d,.066,paper)
    put('bead',x-.063,y+.043,.105,d*.566,d*.614,.064,paper)
  }
  // The imp on the kite skims the tops of the clouds. A weathervane
  // lines up with a tail of knotted pennants pointing up to the mark.
  for(const [i,c] of [sky,red,paper].entries())bar(-.859,.114+i*.071,.867,.517+i*.071,.171,.044,.024,c)
  for(let i=0;i<5;i++){
    put('gem',-.74+.167*i,.39+i*.052,.29,.139,.122,.038,i%2?gold:red,0,0,.38)
    ball(-.74+.167*i,.39+i*.052,.319,.038,lemon)
  }
  figure('storm_imp',.48,.273,.389,.837,-.095)
  logo('racers',-.315,.923,.29,1.061,.49)
}

export function brickWindow(kit){
  const {box,put,logo,figure,label}=kit
  joinery(kit,jade,gold)
  function brick(x,y,n,c){
    const w=.152*n-.009
    box(x,y+.067,.308,w,.131,.408,c)
    box(x,y+.112,.517,w-.028,.015,.012,paper)
    for(let j=0;j<n;j++)put('rod',x+.152*(j-(n-1)/2),y+.139,.381,.091,.03,.091,c)
  }
  // The casing is a three-stud block. A smaller, boxed Silt Mender
  // sits in the open front while the press delivers the next course.
  const x=.488
  box(x,.331,.112,.449,.487,.047,blue)
  put('rod',x,.351,.149,.375,.024,.375,sky,PI/2)
  for(const s of [-1,1])box(x+s*.211,.333,.322,.026,.467,.454,blue)
  box(x,.144,.334,.449,.124,.477,navy)
  label('SILT MENDER',x,.144,.58,0,.414,.096,navy,paper)
  box(x,.211,.338,.444,.01,.483,gold)
  figure('silt_mender',x,.216,.347,.362,-.061)
  brick(x,.511,3,blue)
  brick(-.184,.084,6,red)
  brick(-.183,.218,6,gold)
  // A cap tile bridges the studs under the stack and both boots.
  box(-.184,.362,.336,.9,.026,.478,lemon)
  figure('silt_mender',-.204,.375,.346,.824,.045)
  // Safety-yellow press at the right freezes with a brick on the plunger.
  box(.463,1.135,.143,.135,.432,.139,gold)
  box(.463,.793,.143,.064,.29,.062,paper)
  brick(.462,.687,3,red)
  for(let j=0;j<4;j++)box(.464,1.009+.092*j,.223,.122,.036,.023,ink,0,0,.42)
  logo('bricks',0,1.432,.443,1.427,.58)
}

export function marbleWindow(kit){
  const {figure,logo,marbles,box,ball}=kit
  const {bar,disk}=joinery(kit,navy,lemon)
  // A motor raises the marbles past the lifter. At the crest they
  // zigzag through three switchbacks and return to the elevator.
  const rail=[[-.678,1.487],[-.211,1.443],[-.155,1.39],[-.16,1.33],[-.213,1.276],
    [-.451,1.228],[-.511,1.184],[-.486,1.093],[-.427,1.057],[.059,.932],
    [.108,.89],[.115,.823],[.045,.784],[-.454,.681],[-.516,.627],[-.493,.535],
    [.651,.417],[.718,.346],[.645,.281],[-.678,.205],[-.678,1.487]]
  marbles(rail.map(([x,y])=>[x,y,.511]),.095,[mint,pink,gold,sky,paper,red])
  box(-.678,.875,.219,.202,1.565,.201,jade)
  for(let j=0;j<8;j++)box(-.678,.204+j*.194,.329,.156,.033,.011,sky)
  for(let j=0;j<rail.length-1;j++){
    const [x,y]=rail[j],[u,v]=rail[j+1]
    for(const z of [.481,.541])bar(x,y-.037,u,v-.037,z,.025,.021,j===rail.length-2?gold:orange)
  }
  for(const i of [0,3,6,10,14,17]){
    const [x,y]=rail[i]
    // The bottom pin of the turn sits beneath Plumb's gold platform.
    if(i===10)disk(x,y-.082,.253,.082,blue,.39)
    else disk(x,y-.042,.253,.158,blue,.39)
    ball(x,y-.042,.563,.053,lemon)
  }
  disk(.323,1.168,.066,.803,jade)
  disk(.323,1.168,.086,.751,sky)
  box(.407,.764,.277,.616,.167,.408,blue)
  box(.407,.839,.287,.64,.034,.424,gold)
  figure('plumb_deepwell',.362,.856,.304,.75,-.066)
  logo('falls',0,1.85,.302,1.566,.528)
}

export function boilerWindow(kit){
  const {box,put,logo,figure}=kit
  const {disk,bar}=joinery(kit,'#163542',mint)
  for(const [i,x] of [-.557,.588].entries()){
    const h=i?.67:1.12
    put('rod',x,h/2+.085,.19,.128,h,.128,honey)
    for(const y of [.155,h*.58,h+.048])put('rod',x,y,.19,.178,.056,.178,gold)
    disk(x,h,.291,.297,red,.038)
    disk(x,h,.321,.222,paper)
    bar(x,h,x+.062,h+.073,.34,.019,.012,ink)
  }
  for(let i=0;i<3;i++)put('bead',.492-.075*i,.971+.118*i,.17,.175,.16,.099,i%2?sky:paper)
  box(-.061,.181,.292,.771,.195,.446,honey)
  for(let i=-3;i<=3;i++)box(-.061+i*.094,.179,.524,.039,.088,.016,ink)
  figure('gauge_boiler',-.064,.279,.333,.823,.076)
  logo('invent',0,1.395,.374,1.512,.467)
}

export function tumbleWindow(kit){
  const {box,put,logo,figure,ball}=kit
  const {disk,bar}=joinery(kit,'#0d526d',orange)
  // The giant pipe is the Wyrm's hiding place. Its plug hangs over
  // a tiny pool with a return tube instead of a second open drain.
  for(const [z,c,d] of [[.083,sky,1.034],[.11,blue,.925],[.129,ink,.862]])
    disk(-.205,.867,z,d,c)
  for(let i=0;i<10;i++){
    const a=i*PI/5
    ball(-.205+cos(a)*.487,.867+sin(a)*.487,.119,.042,mint)
  }
  figure('drain_wyrm_3d',-.204,.432,.363,.754,-.206)
  for(const [y,w,h,c] of [[.177,1.26,.183,red],[.278,1.39,.048,orange],[.31,1.294,.026,sky]])
    put('rod',-.078,y,.321,w,h,.526,c)
  bar(.664,.192,.664,1.103,.227,.17,.196,orange)
  for(let i=0;i<4;i++)box(.664,.397+i*.204,.24,.211,.041,.227,gold)
  bar(.666,1.036,.408,1.202,.229,.164,.194,orange)
  disk(.38,1.199,.31,.223,gold,.049)
  disk(.38,1.199,.341,.167,navy)
  for(const [i,d] of [.105,.072,.038].entries())ball(.384-i*.04,1.098-.117*i,.368,d,sky)
  logo('tumble',-.046,1.596,.458,1.506,.532)
}

export function bubbleWindow(kit){
  const {ball,figure,logo,put}=kit
  const {disk,bar}=joinery(kit,'#29135c',mint)
  function orb(x,y,d){
    disk(x,y,.073,d,sky)
    disk(x,y,.092,d*.933,blue)
    disk(x,y,.113,d*.74,'#8432cd')
    put('bulb',x-d*.218,y+d*.31,.138,d*.251,d*.092,.03,paper,0,0,.523)
    ball(x+d*.306,y-.178*d,.133,.055,mint)
  }
  orb(-.563,.665,.91)
  orb(.49,.448,.602)
  orb(.903,.695,.21)
  orb(.024,.726,.188)
  for(const [x,d] of [[-.56,.88],[.449,.783]]){
    put('rod',x,.122,.322,d,.064,.5,sky)
    put('rod',x,.167,.322,d-.06,.033,.462,mint)
  }
  // Soap bubbles slide down the strings of a golden lyre. Its arms
  // flare around the two outside pegs before curling back inward.
  const hub=-.56
  put('rod',hub,.217,.346,.398,.067,.271,honey)
  put('rod',hub,.246,.346,.462,.033,.289,gold)
  put('bead',hub,.316,.347,.517,.174,.198,pink)
  bar(hub-.28,.784,hub+.28,.784,.34,.054,.086,gold)
  for(const s of [-1,1]){
    const x=hub+.295*s
    bar(hub+.129*s,.31,x,.534,.339,.074,.087,gold)
    bar(x,.522,x,.786,.339,.072,.091,gold)
    disk(x,.808,.355,.14,gold,.093)
    disk(x,.808,.416,.075,jade,.036)
    ball(x,.808,.443,.039,paper)
  }
  for(let i=-2;i<=2;i++){
    const x=hub+i*.092
    bar(x,.341,x,.804,.341,.013,.016,paper)
    ball(x,.801,.341,.046,pink)
    const y=.549+.1*sin(i*1.3)
    ball(x,y,.36,.084,i%2?mint:sky)
    ball(x-.011,y+.017,.397,.021,paper)
  }
  figure('tidebauble',.446,.1835,.385,.497,-.34)
  logo('bubbles',.417,.988,.509,1.206,.458)
}

export function keyWindow(kit){
  const {put,logo,figure,box,ball}=kit
  const {disk,bar}=joinery(kit,plum,gold)
  // A brass wind-up key forms the crown of the marching toy. The
  // teeth on the drum follow the same rhythm as the dial behind it.
  for(const [z,d,c] of [[.081,1.281,honey],[.101,1.196,gold],[.119,1.089,ink]])disk(0,.856,z,d,c)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    bar(sin(a)*.42,.856+cos(a)*.42,sin(a)*.524,.856+cos(a)*.524,.137,.036,.027,i%3?gold:mint)
  }
  for(const s of [-1,1]){
    disk(.134*s,1.377,.167,.315,gold)
    disk(.134*s,1.377,.181,.172,plum)
    for(let j=0;j<3;j++){
      const x=s*(.439+.084*j)
      put('rod',x,.494+.135*j,.379,.076,.816+.27*j,.078,gold)
      ball(x,.914+.27*j,.38,.097,paper)
    }
  }
  box(0,1.228,.173,.087,.324,.081,gold)
  // Clear the clock behind both versions of the winding key.
  const drum=.373
  put('rod',0,.235,drum,.787,.305,.438,red)
  for(const y of [.113,.376])put('rod',0,y,drum,.846,.055,.458,gold)
  for(let i=-3;i<=3;i++)box(i*.083,.248,drum+.204-.008*i*i,.029,.219,.03,paper,0,0,i%2?.41:-.41)
  figure('windup_envoy',0,.404,drum-.007,.46,-.211)
  logo('clockshop',0,1.807,.397,1.466,.483)
}

export function bedtimeWindow(kit){
  const {logo,figure,ball,box,put}=kit
  const {disk}=joinery(kit,navy,pink)
  // Nod Corker's flask becomes the night light. Keep the centre open
  // so even the little bottle in Nod's hand is visible from the aisle.
  const violet='#53228a',lilac='#c88dff',aqua='#65fffb'
  disk(0,.748,.058,1.278,violet)
  disk(0,.748,.073,1.19,'#2b1758')
  const glass=[[0,.161],[.209,.186],[.392,.276],[.539,.419],[.616,.57],[.641,.75],
    [.608,.944],[.526,1.082],[.387,1.199],[.211,1.279],[.189,1.381]]
  for(const s of [-1,1]){
    for(let i=1;i<glass.length;i++){
      const [x,y]=glass[i-1],[u,v]=glass[i]
      const width=Math.hypot(u-x,v-y),a=Math.atan2(v-y,s*(u-x))
      box(s*(x+u)/2,(y+v)/2,.109,width+.022,.094,.083,'#0d96b5',0,0,a)
      box(s*(x+u)/2,(y+v)/2,.159,width+.011,.047,.039,aqua,0,0,a)
    }
    // A pair of warm highlights on the belly of the bottle.
    put('bulb',s*.51,.935,.181,.049,.205,.044,paper,0,0,s*.419)
    ball(s*.448,1.054,.181,.046,paper)
    for(let j=0;j<3;j++){
      const x=s*(.625+.055*(j%2)),y=1.184+j*.152
      put('gem',x,y,.081,.111,.132,.041,j===1?pink:gold)
    }
  }
  // The tilted cork lets a few wisps escape towards the moon on the sign.
  for(const [z,w,y,h,c] of [[.19,.524,1.356,.117,honey],[.19,.565,1.383,.069,gold],
    [.194,.493,1.311,.033,pink]])put('rod',0,y,z,w,h,.284,c)
  put('rod',.185,1.486,.217,.215,.186,.181,honey,0,0,-.439)
  put('rod',.219,1.554,.217,.224,.045,.192,gold,0,0,-.439)
  for(const [x,y,d] of [[-.074,1.431,.101],[-.162,1.491,.127],[-.319,1.514,.089],[-.426,1.588,.057]]){
    ball(x,y,.215,d,lilac)
    ball(x-d*.187,y+d*.149,.215+d*.427,d*.287,paper)
  }
  // Soft scallops, piped edge and a pull switch under the flask.
  put('rod',0,.146,.306,1.285,.128,.488,plum)
  put('rod',0,.21,.306,1.307,.045,.511,gold)
  for(let i=-2;i<=2;i++){
    const x=i*.238,y=.236+.012*(i%2)
    put('bead',x,y,.309,.39,.178,.462,pink)
    put('bead',x,y+.044,.328,.384,.148,.456,paper)
  }
  box(0,.189,.552,.086,.154,.037,plum)
  disk(0,.174,.571,.143,gold,.048)
  disk(0,.174,.605,.083,lemon)
  // Angle the single eye to the right-hand approach and bring the
  // flask forward enough to clear the back of the miniature night sky.
  put('rod',-.011,.356,.351,.68,.026,.462,lilac)
  figure('nod_corker',-.011,.369,.381,.699,-.111)
  logo('cuddle',0,1.805,.421,1.522,.482)
}
