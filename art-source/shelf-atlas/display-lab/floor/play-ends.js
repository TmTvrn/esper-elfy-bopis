// The paper kits sit below the demo in both aisles. Set the neighbouring
// cartons at slightly different depths to expose their coloured spines.
const {PI,cos,sin}=Math
const ink='#15132f',cream='#fff4d7',gold='#ffbc32',sky='#47efec'

function kits({box,put,art},ids,paper,edge){
  const pitch=1.692/ids.length
  box(0,.039,.273,1.776,.078,.5,ink)
  box(0,.063,.525,1.771,.017,.013,edge)
  box(0,.46,.272,1.778,.072,.508,paper)
  box(0,.475,.529,1.77,.021,.008,edge)
  for(const [i,id] of ids.entries()){
    const x=(i+.5-ids.length/2)*pitch,z=.491-.029*(i%2)
    box(x,.251,z-.174,pitch-.009,.341,.338,ink)
    art(id,x,.251,z+.006,0,pitch-.027,.326)
    box(x,.033,.524,.103,.033,.013,cream)
  }
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.012,d,c,PI/2)
  const pad=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  function line(x,y,u,v,z,w,d,c){
    box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.004,w,d,c,0,0,Math.atan2(v-y,u-x))
  }
  return {disc,pad,line}
}

// 019. Foresight's lens, the Clue Dept. decoder and the safe dial are
// enlarged to frame the riddle. Count the pips to find the missing number.
export function puzzleEnd(kit){
  const {box,put,ball,label,figure,logo}=kit
  const wine='#67113b',scarlet='#df2341',teal='#025363',blue='#232961'
  const {disc,line}=kits(kit,['019-01','019-02','019-03','019-04','019-05'],wine,gold)
  box(0,1.038,.029,1.733,2.073,.029,blue)
  for(const s of [-1,1]){
    box(s*.833,1.268,.068,.048,1.49,.048,gold)
    box(s*.777,1.813,.104,.162,.321,.099,wine)
    box(s*.777,1.931,.168,.185,.043,.059,gold)
    for(const t of [-1,1])box(s*.777+t*.056,1.995,.152,.064,.101,.075,scarlet)
    put('gem',s*.777,1.794,.167,.079,.142,.054,gold)
  }
  logo('puzzle',0,1.906,.334,1.322,.399)

  // Three stands form the sum. The missing number is also the one
  // on the opposite face of a five-pip die.
  box(0,.665,.45,1.026,.154,.029,ink)
  for(const s of [-1,1]){
    const x=s*.595,c=s<0?teal:wine
    box(x,.65,.263,.482,.298,.427,c)
    box(x,.65,.481,.434,.252,.018,gold)
    label(s<0?'?':'7',x,.65,.497,0,.403,.226,c,cream)
    box(x,.796,.273,.513,.041,.453,gold)
  }
  box(0,.749,.28,.452,.476,.426,scarlet)
  box(0,.749,.501,.421,.44,.022,cream)
  for(const [x,y] of [[0,0],[-1,-1],[1,-1],[-1,1],[1,1]])
    disc(x*.116,.747+y*.118,.522,.076,x?ink:scarlet)
  box(-.291,.665,.485,.097,.031,.035,sky)
  box(-.291,.665,.485,.031,.105,.035,sky)
  for(const y of [.64,.696])box(.291,y,.485,.099,.025,.036,sky)
  box(0,1.002,.264,.51,.05,.438,gold)

  // The little detective leans out of the big magnifying glass.
  line(-.681,1.269,-.796,.969,.133,.069,.078,gold)
  line(-.695,1.207,-.796,.969,.166,.068,.081,wine)
  for(const [z,d,c] of [[.055,.488,ink],[.076,.452,gold],[.092,.385,sky]])
    disc(-.587,1.434,z,d,c)
  ball(-.686,1.561,.114,.043,cream)
  figure('foresight',-.582,.818,.298,.649,.19)
  for(const [z,d,c] of [[.054,.717,scarlet],[.072,.675,gold],[.088,.582,teal]])
    disc(0,1.381,z,d,c)
  for(let i=0;i<16;i++){
    const a=i*PI/8
    box(.314*sin(a),1.381+.314*cos(a),.094,.013,.039,.014,i%2?wine:ink,0,0,-a)
  }
  figure('spiral_stitcher',0,1.029,.306,.647,.1)

  // The sphinx's curling tail reads in profile. Above it the savant
  // suspends a little red wire cube around the dark bead in its pose.
  figure('sphinxrechaun_3d',.6,.818,.298,.396,-1.22)
  figure('sphinxrechaun_pots_3d',.6,.818,.455,.426)
  box(.591,1.229,.209,.464,.039,.313,teal)
  box(.591,1.247,.209,.455,.012,.327,sky)
  figure('cube_savant',.637,1.255,.279,.431,-.13)
  for(const k of [-1,1]){
    const x=.579+.059*k,y=1.638+.052*k
    for(const j of [-1,1]){
      const z=.307+.056*j
      box(.579,y-.012*j,z,.127,.012,.012,scarlet)
      box(x,1.638-.012*j,z,.012,.113,.012,scarlet)
      box(x,1.638+.052*j,.307,.012,.012,.118,scarlet,.213)
      ball(x,1.626+.052*j,.363,.022,gold)
    }
  }
}

// 031. The 3–2 scoreboard over the original glass arena becomes the
// stands for the cheering pair. The game's ball crowns an orbital trophy.
export function sportsEnd(kit){
  const {box,ball,put,figure,label,logo}=kit
  const purple='#5f29c1',night='#331572',lime='#c5fa43',orange='#ff6d18'
  const pitch='#138369',brass='#c56922'
  const {disc,pad,line}=kits(kit,['031-11','031-06','031-16','031-14'],night,lime)
  box(0,1.019,.028,1.731,2.032,.027,night)
  box(0,1.387,.053,1.662,.611,.021,purple)
  box(0,1.914,.102,1.564,.283,.116,ink)
  logo('sports',0,1.899,.314,1.413,.417)

  // Two tiny islands of turf lie either side of the cup. Its handles
  // curl out into the raised score boxes, under the stadium lights.
  pad(0,.516,.27,1.743,.038,.467,cream)
  pad(0,.541,.27,1.683,.022,.451,pitch)
  box(0,.554,.273,.019,.004,.435,cream)
  for(const s of [-1,1]){
    const x=s*.561,c=s<0?lime:orange
    pad(x,.563,.28,.472,.021,.393,c)
    pad(x,.578,.28,.448,.016,.376,ink)
    box(x,1.16,.27,.575,.126,.427,ink)
    box(x,1.222,.27,.587,.019,.445,c)
    label(s<0?'3':'2',x,1.161,.494,0,.206,.112,ink,c)
    for(const t of [-1,1]){
      for(let j=0;j<2;j++)box(x+t*(.163+.057*j),1.157,.491,.031,.074,.023,c,0,0,-.374*s)
    }
    box(s*.816,1.233,.077,.028,1.424,.037,cream)
    for(let i=0;i<4;i++)ball(s*.816,1.771+i*.084,.113,.063,i%2?c:cream)
    for(let i=0;i<3;i++){
      const y=.782+i*.074
      line(.817*s,y,.362*s,y+.18,.053,.024,.014,purple)
    }
    for(let j=0;j<=10;j++){
      const a=.303+1.655*PI*j/10,u=s*(.218+.121*cos(a)),v=.972+.156*sin(a)
      if(j){
        const b=a-1.655*PI/10
        line(s*(.218+.121*cos(b)),.972+.156*sin(b),u,v,.195,.036,.032,gold)
      }
    }
  }
  figure('ozeki_kappa_3d',-.557,.591,.291,.489,.113)
  figure('kaiser_unbroken',.551,.591,.29,.484,-1.14)
  figure('strutcrest',-.566,1.235,.298,.462,-.2)
  figure('pompom_pyra_3d',.574,1.235,.263,.466,-1.14)

  pad(0,.594,.292,.408,.072,.368,ink)
  pad(0,.641,.292,.337,.036,.315,gold)
  pad(0,.742,.292,.084,.198,.084,brass)
  put('bead',0,.963,.292,.432,.338,.347,gold)
  pad(0,1.052,.292,.446,.083,.351,brass)
  pad(0,1.096,.292,.485,.037,.388,gold)
  put('gem',0,.952,.471,.151,.162,.046,purple)
  put('gem',0,.952,.498,.075,.106,.026,cream)

  // The tilted ring passes behind the ball and returns over its face.
  // It shares the green edge and orange ball of the wordmark.
  const y=1.395
  ball(0,y,.286,.378,orange)
  put('rod',0,y,.286,.384,.028,.384,ink,.192,0,.629)
  put('rod',0,y,.286,.384,.023,.384,ink,-.137,0,2.199)
  ball(-.069,y+.097,.427,.042,cream)
  const orbit=t=>[.304*cos(t)-.047*sin(t),y+.144*cos(t)+.077*sin(t),.286-.202*sin(t)]
  for(let j=0;j<24;j++){
    const [x,h,z]=orbit(j*PI/12),[u,v,w]=orbit((j+1)*PI/12)
    const a=u-x,b=v-h,d=w-z
    put('rod',(x+u)/2,(h+v)/2,(z+w)/2,.026,Math.hypot(a,b,d)+.006,.026,j<12?sky:lime,
      Math.atan2(Math.hypot(a,d),b),Math.atan2(a,d))
  }
  for(let i=0;i<3;i++)disc(.22-i*.096,1.642-i*.022,.093,.049-.01*i,sky)
}
