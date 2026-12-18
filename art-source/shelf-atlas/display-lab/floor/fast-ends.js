const {PI,sin,cos}=Math
const navy='#172044',paper='#fff7de',gold='#ffc035',orange='#ff6c16',red='#ed3039'

function counter({box,art,put},prefix,kits,body,trim,sky){
  box(0,.039,.271,1.776,.078,.502,navy)
  box(0,.065,.526,1.776,.016,.012,trim)
  // Preserve the different aspect ratios of the package fronts.
  let left=-.847
  for(const [i,[id,pitch]] of kits.entries()){
    const x=left+pitch/2,z=.492-.022*(i%2)
    box(x,.261,z-.182,pitch-.008,.362,.351,body)
    art(prefix+id,x,.261,z,0,pitch-.025,.332)
    box(x,.033,.525,.113,.031,.012,paper)
    left+=pitch
  }
  box(0,.482,.273,1.782,.076,.505,body)
  box(0,.497,.527,1.782,.019,.012,trim)
  box(0,1.313,.026,1.759,1.586,.026,sky)
  const pad=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.018,d,c,PI/2)
  return {pad,disc}
}

// 006. Turn the Skypost wind tunnel sideways for the last gate of
// the race. The control tower doubles as the pilot's winners' podium.
export function kiteEnd(kit){
  const {box,ball,put,logo,figure}=kit
  const blue='#23589c',sky='#6dd4f3',ice='#c9faff',royal='#3451bd'
  const kits=[[1,.541],[2,.294],[3,.22],[4,.213],[5,.132],[2,.294]]
  const {pad,disc}=counter(kit,'006-0',kits,blue,orange,sky)

  // The two narrow chequered pennants frame the hanging marquee.
  box(0,1.906,.162,1.377,.383,.252,blue)
  for(const s of [-1,1]){
    const x=.849*s
    pad(x,1.315,.112,.026,1.58,.026,navy)
    ball(x,2.079,.112,.056,gold)
    for(let i=0;i<2;i++)for(let j=0;j<5;j++)
      box(x-s*.071*(i+.5),2.018-j*.071,.136,.071,.071,.017,(i+j)%2?navy:paper)
    box(x-s*.071,1.688,.136,.142,.022,.019,orange)
  }
  logo('kite',0,1.913,.325,1.331,.398)

  // A bank of clouds, with short streaks of sky showing through.
  for(const [x,y,k] of [[-.55,1.551,1],[-.577,.928,.78],[.55,1.124,.88]]){
    for(const [u,v,d,h] of [[-.172,0,.248,.123],[.102,.012,.357,.148],[-.044,.071,.224,.202]])
      put('bead',x+u*k,y+v*k,.06,d*k,h*k,.039,paper)
    box(x,y-.093*k,.062,.344*k,.016,.019,ice)
  }
  // Tangent strips carry the orange tunnel rim. Every fourth seam
  // has a runway light pointing out along the flight path.
  const cx=.261,cy=1.163,r=.497
  for(let i=0;i<24;i++){
    const a=i*PI/12,x=cx+r*sin(a),y=cy+r*cos(a)
    box(x,y,.089,.14,.062,.091,i%6===0?navy:orange,0,0,-a)
    if(i%4===0)ball(x,y,.141,.041,paper)
  }
  for(const s of [-1,1]){
    const x=cx+s*.186
    box(x,.642,.094,.058,.214,.079,blue)
    box(x,.572,.097,.123,.058,.102,navy)
  }
  box(0,.54,.275,1.773,.04,.495,navy)
  for(const z of [.071,.491])box(0,.564,z,1.738,.008,.019,paper)
  for(let i=-5;i<=5;i++)box(i*.151,.565,.264,.092,.009,.024,paper)
  for(let i=-4;i<=4;i++)ball(i*.202,.549,.516,.027,i%2?gold:ice)

  // The radio tower deck sits under Zip's boots. Her scarf streams
  // off the left side once the figure turns to watch the other lane.
  const tx=-.396,tz=.344
  pad(tx,.617,tz,.205,.112,.214,paper)
  pad(tx,.691,tz,.33,.037,.289,orange)
  pad(tx,.76,tz,.416,.11,.294,navy)
  for(let i=-2;i<=2;i++){
    const a=i*.57
    box(tx+.21*sin(a),.761,tz+.147*cos(a),.081,.074,.014,sky,0,a)
  }
  pad(tx,.824,tz,.461,.031,.342,blue)
  pad(tx,.846,tz,.44,.017,.338,gold)
  figure('zip_zephyr_3d',-.585,.855,.263,.679,1.08)

  // The twin's purple lens faces the aisle. Support its needle tip,
  // offset from the centre of the long swept wing.
  pad(.026,.58,.294,.166,.037,.168,blue)
  pad(.026,.774,.294,.019,.351,.019,ice)
  figure('cutter_kites_twin_3d',.322,.944,.32,.905,-.31)

  // A banked, propeller-driven sample from the glider blister cards.
  const x=.533,y=.787,bank=-.235
  pad(x,.581,.294,.184,.035,.166,royal)
  pad(x,.669,.294,.022,.155,.022,ice)
  put('bead',x,y,.301,.104,.112,.314,orange)
  put('bead',x+.009,y+.048,.313,.073,.071,.141,blue)
  for(const [w,z,d] of [[.528,.313,.083],[.227,.174,.058]]){
    box(x,y,z,w,.027,d,paper,0,0,bank)
    for(const s of [-1,1]){
      const u=s*(w/2-.026)
      box(x+u*cos(bank),y+u*sin(bank),z,.054,.031,d+.004,red,0,0,bank)
    }
  }
  box(x+.014,y+.054,.169,.024,.116,.072,red,0,0,bank)
  disc(x,y,.46,.082,navy)
  box(x,y,.483,.026,.196,.018,blue,0,0,.486)
  ball(x,y,.496,.044,gold)
}

// 046. The garage's test track becomes a service lift. A big brass key
// winds the dented racer while the mechanics wait for the green light.
export function pitEnd(kit){
  const {box,ball,art,put,figure,logo,label}=kit
  const blue='#1c4996',steel='#83afca',teal='#19c2bd',green='#64ffad'
  const kits=[[4,.462],[5,.385],[4,.462],[5,.385]]
  const {disc}=counter(kit,'046-0',kits,blue,gold,blue)
  box(0,1.914,.169,1.758,.362,.301,navy)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)box(s*.799,1.829+.087*i,.33,.102,.036,.017,i===1?orange:gold,0,0,.188)
    box(s*.85,1.111,.13,.067,1.176,.181,navy)
  }
  logo('motor',0,1.916,.349,1.304,.389)
  box(0,1.699,.147,1.779,.052,.212,orange)
  box(0,1.703,.261,1.775,.013,.017,gold)

  // Two open service bays with striped roller shutters. Blister cards
  // and spare tyres sit one shelf above the mechanics.
  for(const s of [-1,1]){
    const x=.579*s,left=s<0
    box(x,.916,.071,.515,.702,.055,teal)
    for(let j=0;j<6;j++)box(x,.665+.102*j,.106,.512,.016,.012,steel)
    box(x,.572,.279,.563,.104,.457,navy)
    box(x,.602,.514,.564,.021,.017,orange)
    label(left?'01':'02',x,.562,.522,0,.142,.061,navy,gold)
    figure(left?'bin_brawler':'boss_glower',x,left?.626:.624,.307,left?.481:.506,-s*.15)
    box(x,1.174,.247,.567,.076,.396,navy)
    box(x,1.188,.453,.569,.021,.016,orange)
    if(left){
      for(const dx of [-.122,.122])for(const y of [1.313,1.515]){
        const u=x+dx
        box(u,y,.176,.237,.199,.151,blue)
        art('046-01',u,y-.01,.258,0,.219,.162)
        disc(u,y+.083,.266,.028,paper)
      }
      continue
    }
    for(let j=-1;j<=1;j++){
      const u=x+.154*j
      box(u,1.575,.185,.139,.148,.134,navy)
      disc(u,1.578,.262,.121,steel)
      ball(u,1.578,.274,.089,[green,gold,red][j+1])
    }
    for(const t of [-1,1]){
      const u=x+.125*t
      put('rod',u,1.333,.133,.233,.176,.233,navy,PI/2)
      disc(u,1.333,.232,.148,steel)
      disc(u,1.333,.25,.103,blue)
      disc(u,1.333,.268,.049,gold)
      for(let i=0;i<5;i++){
        const a=i*2*PI/5
        box(u+.041*sin(a),1.333+.041*cos(a),.267,.017,.049,.011,steel,0,0,-a)
      }
    }
  }

  // Orange track rails wrap around the scissor jack at both ends.
  for(const h of [.551,.995]){
    box(0,h,.274,.584,.062,.486,red)
    box(0,h,.513,.609,.065,.023,orange)
    if(h<.6)box(0,h+.01,.527,.592,.016,.011,gold)
  }
  box(0,.766,.074,.551,.392,.056,navy)
  for(const z of [.166,.415]){
    for(const s of [-1,1]){
      box(0,.772,z+s*.021,.598,.059,.04,s<0?steel:teal,0,0,s*.689)
      for(const h of [.592,.952])disc(s*.216,h,z+.056,.053,navy)
    }
    disc(0,.772,z+.056,.092,orange)
    disc(0,.772,z+.075,.039,paper)
  }
  for(let i=0;i<2;i++)for(let j=0;j<10;j++)
    box((j-4.5)*.054,.985+i*.028,.529,.054,.027,.009,(i+j)%2?navy:paper)
  figure('scrapjaw',0,1.026,.302,.504,-.08)

  // A two-loop winding key peeks up at an angle behind the rear axle.
  box(-.141,1.483,.167,.051,.285,.046,gold,0,0,.465)
  for(const s of [-1,1]){
    const x=-.2+s*.066,y=1.596+s*.033
    disc(x,y,.171,.138,orange)
    disc(x,y,.19,.122,gold)
    disc(x,y,.209,.067,blue)
  }
}
