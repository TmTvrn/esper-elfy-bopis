// A tray and a shallow colour panel fit between the stock rows. The
// individual toys have their own stands in front of this panel.
const {PI,cos,sin}=Math
const ivory='#fff2d4',gold='#ffbd40',sun='#ffef9e',coral='#ff4766',mint='#55eed7'

function windowKit({w,h,box,put,logo},mark,W,H,paper,felt,edge){
  box(0,h/2,.037,w-.022,h-.016,.038,paper)
  box(0,.041,.329,w-.018,.082,.544,felt)
  box(0,.061,.603,w-.022,.019,.012,edge)
  logo(mark,0,h-.016-H/2,.458,W,H)
  const pad=(...p)=>put('rod',...p)
  const cap=(...p)=>put('bead',...p)
  const face=(x,y,z,d,t,c)=>pad(x,y,z,d,t,d,c,PI/2)
  function join(x,y,u,v,z,t,d,c){
    box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.003,t,d,c,0,0,Math.atan2(v-y,u-x))
  }
  return {pad,cap,face,join}
}

// 041 • Lumi's drum float. The laces run around the front of the drum.
export function fluffWindow(kit){
  const {ball,put,figure}=kit
  const blue='#164572',scarlet='#b91746',pool='#1cd5d7'
  const {pad,cap,face,join}=windowKit(kit,'fluff',1.304,.401,'#12596b',blue,gold)
  for(const s of [-1,1]){
    // A pair of giant padded drumsticks on each flank of the float.
    join(.802*s,.245,.531*s,.975,.223,.043,.05,gold)
    cap(.531*s,.975,.223,.153,.157,.149,ivory)
    join(.504*s,.278,.76*s,1.127,.304,.055,.057,ivory)
    cap(.76*s,1.127,.304,.19,.205,.171,coral)
    cap(.742*s,1.162,.372,.078,.057,.034,'#ffbebb')
    for(const [x,y] of [[.46,1.169],[.833,.762],[.622,.641]]){
      put('gem',s*x,y,.096,.084,.145,.057,sun)
    }
  }
  pad(0,.336,.299,1.34,.213,.396,scarlet)
  pad(0,.233,.299,1.397,.046,.424,gold)
  pad(0,.43,.299,1.397,.048,.424,gold)
  pad(0,.452,.299,1.326,.027,.397,ivory)
  for(let i=0;i<8;i++){
    const a=(i-4)*.286,b=a+.286,y=i%2?.249:.408
    join(.667*sin(a),y,.667*sin(b),.657-y,.298+.201*cos((a+b)/2),.021,.035,sun)
  }
  for(const s of [-1,1]){
    const x=.459*s
    face(x,.231,.478,.294,.099,blue)
    face(x,.231,.534,.226,.024,pool)
    for(let k=0;k<3;k++){
      const x1=.101*sin(k*PI/3),y1=.101*cos(k*PI/3)
      join(x-x1,.231-y1,x+x1,.231+y1,.552,.023,.016,blue)
    }
    ball(x,.231,.565,.08,gold)
  }
  figure('lumi_velvet',0,.466,.35,.816,0)
}

// 042 • Dozer's blanket fort. The felt tent is held up by two crossed
// dowels. Tiny warm fairy lights run down both edges of the opening.
export function friendsWindow(kit){
  const {put,box,figure,ball}=kit
  const jam='#983962',lilac='#ad84e2',blue='#463573'
  const {cap,pad,join}=windowKit(kit,'friends',1.298,.398,'#20405c',jam,'#ffc591')
  for(const s of [-1,1]){
    join(.751*s,.123,.113*s,1.346,.22,.174,.306,jam)
    join(.751*s,.13,.107*s,1.373,.39,.18,.032,'#ffae9c')
    join(.675*s,.112,-.035*s,1.552,.426,.038,.042,sun)
    for(let i=0;i<5;i++){
      const x=.681-i*.09,y=.302+.187*i
      box(s*x,y,.414,.17,.07,.022,i%2?ivory:'#fc7887',0,0,s*.481)
      ball((x-.09)*s,y-.035,.446,.06,i%2?mint:sun)
    }
    put('gem',s*.682,1.047,.097,.097,.173,.046,sun)
    ball(s*.569,1.13,.09,.044,ivory)
  }
  // Two plump cushions with a piped edge and a knitted bolster.
  cap(0,.175,.338,1.245,.18,.524,lilac)
  pad(0,.173,.338,1.256,.023,.53,ivory)
  cap(-.464,.261,.349,.287,.133,.444,'#ffc17b',0,0,-.27)
  // Flatten the padded seat beneath the toes. The dream bubble
  // needs room to the right of the sleeper under the sloping roof.
  pad(-.105,.25,.361,.593,.032,.438,lilac)
  figure('dozer',-.105,.266,.355,.801,.211)
  // Star-shaped bedside light sits just outside the opening.
  pad(.599,.113,.507,.164,.062,.158,blue)
  pad(.599,.164,.507,.117,.051,.118,gold)
  for(const a of [0,PI/4])put('gem',.599,.269,.505,.205,.205,.138,sun,0,0,a)
  ball(.599,.269,.561,.076,ivory)
}

// 043 • Peekaboo pockets. Each colourway has its own zipper with a
// dangling brass pull. Keep the dome and galaxy clear of the cuffs.
export function palsWindow(kit){
  const {box,put,figure,ball}=kit
  const berry='#d62f76',melon='#ff8443',denim='#313061'
  const {cap,face,join}=windowKit(kit,'pals',1.403,.444,denim,'#a31d58',mint)
  for(const s of [-1,1]){
    const x=.413*s,y=s<0?.419:.485,c=s<0?melon:berry,trim=s<0?'#ffcd71':'#ff83b1'
    face(x,y+.324,.079,.722,.034,s<0?'#743867':'#055378')
    cap(x,y-.138,.316,.771,.389,.495,c)
    box(x,(y+.02)/2,.312,.706,y-.144,.388,c)
    box(x,y-.22,.534,.566,.154,.053,c)
    box(x,y-.069,.512,.747,.14,.082,trim)
    box(x,y-.047,.56,.723,.069,.019,denim)
    for(let k=-4;k<=4;k++){
      box(x+.078*k,y-.047+.01*(k%2),.575,.048,.046,.015,gold)
    }
    const pull=x+.237*s
    join(pull,y-.035,pull+.036*s,y-.171,.586,.054,.024,gold)
    face(pull+.036*s,y-.178,.588,.12,.023,gold)
    face(pull+.036*s,y-.178,.603,.055,.008,c)
    for(let k=-2;k<=2;k++){
      box(x+k*.094,y-.255+.013*k*k,.564,.056,.012,.014,ivory,0,0,k*.207)
    }
    for(const [u,v] of [[.102,1.034],[.744,.897],[.639,1.104]]){
      if(u===.102&&s>0) continue
      put('gem',u*s,v,.135,.074,.12,.069,sun)
    }
    ball(.788*s,.708,.122,.061,ivory)
    // Rest the two Moon Buddies on the top seam. The cuff comes up
    // in front of the bases, with space behind for Orbitot’s dome.
    put('rod',x,y+.047,.326,.547,.04,.364,trim)
    box(x,y+.027,.527,.708,.099,.045,c)
    figure(s<0?'orbitot':'galaxy_stirrer',x,y+.068,.334,s<0?.633:.582,s<0?.211:-.235)
  }
}

// 044 • Roll for a wish. The winning piece pops up from the last tile.
export function gamesWindow(kit){
  const {box,put,figure,ball}=kit
  const ink='#272060',violet='#772794',sky='#2dd6ff',red='#e32741'
  const {face,pad,cap}=windowKit(kit,'games',1.459,.431,ink,violet,gold)
  // A radiant sunburst behind the prize, kept inside the dark surround.
  face(0,.683,.079,1.074,.036,violet)
  for(let i=0;i<11;i++){
    const a=(i-5)*.287
    put('gem',.597*sin(a),.612+.461*cos(a),.104,.051,.224,.029,i%2?gold:sun,0,0,-a)
  }
  pad(0,.156,.32,1.057,.148,.477,ink)
  pad(0,.224,.32,.969,.051,.467,gold)
  pad(0,.257,.32,.887,.035,.428,'#e14282')
  figure('midas_jinn_3d',0,.274,.324,.883,.211)
  // The two pawns follow a curve of candy-coloured squares past the die.
  const tiles=[red,gold,mint,'#ed65ab',sky,gold,mint,red,sky]
  for(let i=0;i<9;i++){
    const z=.529-.013*(4-i)**2
    box((i-4)*.192,.123,z,.181,.082,.153,tiles[i])
  }
  const die=-.738
  box(die,.326,.294,.324,.324,.325,red)
  for(const [x,y] of [[0,0],[-1,-1],[1,-1],[-1,1],[1,1]]){
    face(die+.089*x,.326+.089*y,.461,.059,.015,ivory)
  }
  for(const j of [-1,1])pad(die+.065*j,.494,.294+.066*j,.054,.012,.054,ivory)
  for(const [x,z,k,c] of [[.775,.288,1,gold],[.572,.434,.71,mint]]){
    pad(x,.164+.033*k,z,.272*k,.066*k,.27*k,c)
    put('spire',x,.164+.198*k,z,.236*k,.331*k,.236*k,c)
    cap(x,.164+.349*k,z,.183*k,.183*k,.183*k,c)
  }
  for(const s of [-1,1]){
    ball(.808*s,.728,.095,.062,sky)
    put('gem',.767*s,.964,.095,.124,.214,.064,gold)
  }
}

// 045 • Palmseer's jewel pairs. Match the three stones along the bottom
// to the ones set into the arch. The centre pair share the palm stripes.
export function puzzleWindow(kit){
  const {put,box,ball,figure}=kit
  const wine='#661545',violet='#5428a1',pink='#ff56ef',blue='#12345b',brass='#b96c28'
  const {join,face}=windowKit(kit,'puzzle',1.293,.416,blue,wine,gold)
  face(0,1.005,.08,1.189,.033,'#066c78')
  // The inside of the arch is kept flat and shallow behind the hands.
  for(let i=0;i<10;i++){
    const a=(i-5)*PI/10,b=a+PI/10
    join(.58*sin(a),.965+.565*cos(a),.58*sin(b),.965+.565*cos(b),.126,.077,.067,gold)
  }
  for(const s of [-1,1]){
    const x=.586*s
    box(x,.715,.134,.112,.601,.108,brass)
    box(x,.715,.201,.062,.597,.032,gold)
    for(const y of [.492,.956])box(x,y,.174,.192,.071,.176,gold)
    put('gem',x,.723,.239,.111,.189,.083,violet)
    box(.659*s,1.52,.093,.057,.509,.069,brass)
    ball(.659*s,1.269,.096,.079,sun)
    ball(.659*s,1.139,.096,.047,pink)
  }
  box(0,.253,.331,1.374,.342,.481,brass)
  box(0,.253,.572,1.297,.282,.021,wine)
  box(0,.451,.333,1.399,.066,.498,gold)
  box(0,.53,.332,.852,.095,.453,violet)
  // Carry the low ribbon out from the arch on the deeper gilt step.
  box(0,.584,.354,.693,.036,.445,gold)
  figure('palmseer',.029,.602,.397,.844,-.235)
  for(const [j,c] of [mint,pink,'#ff6846'].entries()){
    for(const row of [0,1]){
      const x=(j-1)*(row?.393:.432),y=row?1.505-.13*Math.abs(j-1):.249
      const z=row?.215:.593
      face(x,y,z-.014,.253,.027,gold)
      face(x,y,z,.213,.018,violet)
      if(j===1){
        for(const k of [-1,0,1])box(x,y+k*.047,z+.014,k?.127:.177,.028,.008,c)
      }else if(j===0){
        put('gem',x,y,z+.012,.153,.197,.012,c)
      }else face(x,y,z+.014,.133,.009,c)
    }
  }
}

// 046 • Snowflake carousel. The brass uprights disappear into a scalloped
// peppermint canopy, leaving the full sweep of the crystal wand visible.
export function dressWindow(kit){
  const {put,figure,ball}=kit
  const wine='#9c1452',flame='#f43862',indigo='#292351',ice='#8becfc'
  const {pad,cap}=windowKit(kit,'dress-circle',1.355,.427,indigo,wine,gold)
  for(const [y,w,t,d,c] of [[.119,1.569,.074,.52,gold],[.203,1.5,.107,.505,wine],
    [.263,1.565,.035,.527,gold],[.291,1.431,.024,.473,'#ffe6ba']]){
    pad(0,y,.321,w,t,d,c)
  }
  // Tiny lights set into the curved edge, one below each scallop.
  for(let j=-4;j<=4;j++){
    const a=j*.335,x=.76*sin(a),z=.329+.225*cos(a)
    ball(x,.208,z+.017,.059,j%2?ice:sun)
    cap(x,1.304,z-.029,Math.abs(j)>2?.191:.27,.204,.117,j%2?ivory:flame)
    ball(x,1.235,z+.01,.042,sun)
  }
  for(const x of [-.627,-.092,.627]){
    const z=x===-.092?.159:.325
    pad(x,.837,z,.04,1.106,.04,gold)
    for(const y of [.368,1.17])cap(x,y,z,.091,.123,.091,gold)
    if(Math.abs(x)>.4){
      put('gem',x,.712,z,.125,.211,.115,ice)
      put('gem',x,.955,z,.08,.135,.074,ivory)
    }
  }
  put('spire',0,1.485,.32,1.659,.263,.529,wine)
  pad(0,1.359,.317,1.673,.055,.553,gold)
  pad(0,1.318,.318,1.566,.045,.524,flame)
  figure('tundra_belle',.013,.303,.36,.869,.211)
}

// 047 • Tea for two. A little café with warm casement windows. The tray
// holds two matching cups, a full pot and a stack of sugared macarons.
export function homesWindow(kit){
  const {box,put,ball,figure}=kit
  const fir='#165855',teal='#13988a',wood='#833749',peach='#ffc38c',tea='#7f382c'
  const {pad,cap,join,face}=windowKit(kit,'homes',1.339,.432,fir,wood,gold)
  for(const s of [-1,1]){
    const x=.616*s
    box(x,.895,.081,.395,.864,.048,wood)
    box(x,.891,.113,.329,.802,.022,peach)
    box(x,.894,.135,.025,.827,.025,wood)
    for(const y of [.739,1.055])box(x,y,.137,.36,.025,.025,wood)
    box(x,.49,.163,.463,.056,.084,ivory)
    for(let k=-1;k<=1;k++){
      cap(x+.135*k,1.312,.159,.147,.166,.166,k?coral:ivory)
    }
    box(x,1.388,.159,.428,.067,.156,wood)
  }
  // The lacquered serving tray has a flared rim and two raised handles.
  pad(0,.117,.327,1.298,.07,.442,wood)
  pad(0,.169,.327,1.741,.066,.538,gold)
  pad(0,.208,.327,1.64,.029,.51,teal)
  for(const s of [-1,1]){
    box(.855*s,.262,.321,.035,.032,.282,gold)
    for(const z of [.191,.452])box(s*.838,.218,z,.03,.113,.03,gold,0,0,-.336*s)
  }
  figure('sommelier_3d',-.126,.222,.352,1.119,-.235)
  // Curled spout and loop handle on the porcelain pot.
  cap(.474,.459,.26,.351,.391,.301,ivory)
  pad(.474,.294,.26,.221,.145,.199,ivory)
  pad(.474,.617,.26,.249,.028,.213,gold)
  cap(.474,.643,.26,.213,.083,.195,ivory)
  ball(.474,.699,.26,.068,coral)
  join(.599,.427,.713,.553,.26,.069,.082,ivory)
  join(.702,.537,.764,.558,.26,.058,.083,ivory)
  face(.294,.487,.251,.177,.071,gold)
  face(.294,.487,.289,.107,.014,fir)
  for(const s of [-1,1]){
    const x=.454*s
    pad(x,.24,.49,.289,.035,.222,gold)
    cap(x,.312,.489,.194,.137,.176,ivory)
    pad(x,.36,.489,.192,.031,.178,ivory)
    pad(x,.379,.489,.162,.01,.141,tea)
    face(x+s*.101,.323,.497,.085,.033,gold)
    face(x+s*.101,.323,.517,.04,.013,teal)
    put('gem',x,.316,.576,.049,.066,.019,coral)
  }
  for(const [j,c] of [coral,peach,mint].entries()){
    const y=.267+j*.083,x=-.644+.024*(j%2)
    cap(x,y,.315,.235,.108,.221,c)
    pad(x,y,.315,.239,.021,.224,ivory)
  }
}
