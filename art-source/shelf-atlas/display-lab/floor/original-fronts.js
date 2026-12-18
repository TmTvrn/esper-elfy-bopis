// The original studies all have a solid cap at y 2.35. Its front edge
// is +.24 except at Hatchwood, where the whole cap sits .36 farther back.
// These toy fittings bolt to that cap, below the separate department mast.
const {cos,sin,PI}=Math
const sides=[-1,1],ink='#202441',paper='#fff4d7',gold='#ffc739'

function fittings({put,box}){
  const disc=(x,y,z,w,h,c)=>put('rod',x,y,z,w,h,w,c,PI/2)
  const drum=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const oval=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  const rail=(x,y,u,v,z,w,d,c)=>box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),w,d,c,0,0,Math.atan2(v-y,u-x))
  return {disc,drum,oval,rail}
}

// 021 · Tide and thunder. The smiling sun from Sky Science (013)
// sends a rainbow through the Prism Play viewer above the flume.
export function discovery(kit){
  const {box,ball,figure}=kit
  const {drum,disc,oval,rail}=fittings(kit)
  const ocean='#155174',pool='#09a6c6',foam='#a1ffec',copper='#ff853e'
  for(const s of sides){
    const x=s*2.088
    // Rise behind the crests of the existing wave. The two models can
    // be seen over the low point of each crest from the shopping aisle.
    box(x,2.391,-.469,.688,.082,.477,ocean)
    drum(x,2.544,-.375,.255,.24,.228,copper)
    drum(x,2.644,-.375,.325,.044,.296,pool)
    drum(x,2.691,-.303,.713,.077,.573,ocean)
    drum(x,2.744,-.303,.683,.03,.559,foam)
    for(const t of sides)drum(x+t*.27,2.449,-.574,.053,.037,.053,gold)
  }
  // The canal's tiny test boat has a copper hull and two ribbed sails.
  const boat=-2.088
  for(const [y,w,c] of [[2.788,.36,ocean],[2.833,.474,copper],[2.875,.553,gold]])
    drum(boat,y,-.284,w,.052,.231,c)
  box(boat,3.132,-.26,.026,.497,.031,ink)
  for(const side of sides)for(let i=0;i<8;i++){
    const w=(8-i)*.026
    box(boat+side*(.015+w/2),2.926+i*(side===1?.04:.05),-.252,w,side===1?.04:.05,.039,
      side===1?foam:i===2||i===3?copper:paper)
  }
  box(boat-.059,3.344,-.265,.119,.054,.026,copper)
  for(const s of sides)disc(boat+s*.097,2.836,-.17,.043,.021,ocean)
  // A little tabletop version of Color Lab. Stock Still's two lenses
  // study the rainbow between the cloud and the end of the waterway.
  const scope=2.137
  const spectrum=['#a576ff','#288fff',foam,gold,'#ff544d']
  for(const [i,color] of spectrum.entries()){
    const r=.272+.039*i
    const point=j=>[scope+r*cos(j*PI/14),2.918+r*sin(j*PI/14)]
    for(let j=0;j<14;j++)rail(...point(j),...point(j+1),-.489,.043,.043,color)
    for(const s of sides)box(scope+s*r,2.819,-.489,.043,.21,.043,color)
  }
  figure('stock_still',scope,2.759,-.211,.535,-.347)
  // A single slender stem carries the bubbles from the submerged pump.
  rail(-1.848,2.72,-1.63,3.066,-.135,.021,.024,pool)
  for(const [x,y,d,c] of [[-1.797,2.753,.099,foam],[-1.723,2.899,.164,'#3dc6fb'],[-1.632,3.056,.114,foam]]){
    oval(x,y,-.113,d,d,d,c)
    ball(x-d*.14,y+d*.212,-.113+d*.419,d*.234,paper)
  }
  const x=1.712,y=3.015
  rail(1.847,2.72,x,y,-.214,.026,.031,copper)
  for(let i=0;i<4;i++)box(x,y,-.186,.399,.04,.036,copper,0,0,i*PI/4)
  disc(x,y,-.145,.278,.07,gold)
  for(const s of sides)disc(x+s*.048,y+.014,-.105,.026,.022,ink)
  for(const s of sides)rail(x,y-.054,x+s*.044,y-.029,-.097,.016,.019,ink)
  for(const [u,v,d] of [[-.106,-.124,.116],[.017,-.145,.137],[.102,-.128,.091]])
    oval(x+u,y+v,-.081,d*1.48,d,.121,paper)
}

// 022 · Robot lift. Quakewright and a little tracked hauler work the
// same turquoise seam as the Bolt Crew crystal quarry endcap.
export function rescue(kit){
  const {box,ball,figure}=kit
  const {drum,disc,rail}=fittings(kit)
  const steel='#303445',yellow='#ffbf18',rust='#c13924',sky='#46daf0'
  box(0,2.394,-.232,2.868,.088,.763,steel)
  box(0,2.417,.155,2.861,.029,.024,yellow)
  for(const s of sides){
    const x=.971*s
    drum(x,2.461,-.169,.744,.046,.522,rust)
    for(const t of sides)disc(x+.297*t,2.389,.161,.036,.027,paper)
    box(s*1.349,2.508,-.397,.087,.14,.101,steel)
    ball(s*1.349,2.604,-.397,.099,sky)
  }
  figure('quakewright_3d',-.971,2.484,-.174,.582,.245)
  // The first crystal is on board, braced by the lugs of the tipper.
  // The smaller tread is on the left so the bed can tilt to unload.
  const cab=1.142,bed=.824
  box(.967,2.616,-.168,.597,.124,.316,steel)
  for(const [x,d] of [[.752,.188],[.952,.202],[1.171,.238]]){
    disc(x,2.484+d/2,-.168,d,.352,ink)
    disc(x,2.484+d/2,.019,d*.714,.03,yellow)
    disc(x,2.484+d/2,.047,d*.376,.031,steel)
  }
  box(cab,2.804,-.172,.239,.24,.272,rust)
  box(cab,2.827,-.031,.191,.146,.028,ink)
  box(cab-.031,2.839,-.012,.113,.096,.017,sky)
  box(cab,2.939,-.162,.27,.041,.292,yellow)
  ball(cab+.042,2.988,-.184,.079,paper)
  box(bed,2.708,-.148,.349,.081,.298,yellow)
  for(const s of sides)rail(bed+s*.141,2.7,bed+s*.188,2.844,.009,.054,.051,yellow)
  for(let j=-1;j<=1;j++)box(bed+j*.088,2.707,.017,.04,.068,.019,ink,0,0,.48)
  kit.put('gem',bed,2.856,-.162,.235,.294,.224,sky,0,0,.16)
  const x=-.421,z=-.131
  drum(x,2.485,z,.31,.094,.312,yellow)
  box(x,2.708,z,.191,.408,.143,steel)
  for(const s of sides)box(x+s*.091,2.706,z,.036,.405,.174,yellow)
  for(let i=0;i<3;i++)box(x,2.598+i*.096,-.051,.134,.038,.024,yellow,0,0,.408)
  rail(x,2.879,.287,3.031,z,.124,.155,yellow)
  rail(x,2.873,.267,3.021,-.044,.038,.021,steel)
  for(const [u,v] of [[x,2.879],[.287,3.031]]){
    disc(u,v,-.087,.163,.129,steel)
    disc(u,v,-.015,.105,.037,yellow)
    disc(u,v,.011,.047,.027,paper)
  }
  // The second crystal is suspended just off the deck between plated jaws.
  box(.287,2.887,z,.036,.224,.041,steel)
  kit.put('gem',.287,2.636,z,.242,.271,.232,sky,0,0,-.127)
  for(const s of sides){
    rail(.287,2.799,.287+s*.146,2.707,-.006,.043,.062,yellow)
    rail(.287+s*.146,2.707,.287+s*.109,2.608,-.005,.05,.065,steel)
    disc(.287+s*.145,2.708,.029,.069,.03,rust)
  }
  disc(.287,2.794,-.06,.116,.186,yellow)
}

// 023 · First hatch. An amber egg lit from the rim as in 014, with
// a pair of wind-up flowers to echo the Clockwork Garden shelf below.
export function hatchery(kit){
  const {put,box,ball,figure}=kit
  const {drum,disc,oval,rail}=fittings(kit)
  const bark='#602d35',amber='#e9912d',moss='#237557',leaf='#80c84c',rose='#f57975'
  box(0,2.384,-.619,2.648,.068,.591,bark)
  box(0,2.393,-.316,2.614,.022,.022,amber)
  // Overlapping enamel ovals form the high point and broad base of
  // the egg. The nest is wide enough to hold both of Yolk's little feet.
  for(const [v,w,h,c] of [[-.895,.858,.824,amber],[-.842,.781,.764,gold],[-.796,.689,.693,bark]]){
    oval(0,2.766,v,w,h,.123,c)
    oval(0,2.944,v,w*.755,h*.809,.122,c)
  }
  drum(0,2.446,-.522,.948,.065,.622,moss)
  drum(0,2.489,-.522,.799,.027,.552,amber)
  figure('yolk',0,2.503,-.51,.591,0)
  for(const s of sides){
    // Brass stems return to the brown plinth behind each turned leaf.
    const x=s*.905,y=s<0?2.83:2.893
    rail(s*.736,2.403,x,y,-.589,.046,.063,gold)
    rail(s*.805,2.593,s*1.201,2.702,-.593,.036,.05,amber)
    oval(s*1.138,2.606,-.536,.371,.14,.111,moss,-s*.38)
    oval(s*1.221,2.754,-.55,.273,.121,.107,leaf,s*.732)
    oval(s*.674,2.624,-.51,.288,.123,.084,leaf,-s*.912)
    for(let j=0;j<3;j++)oval(x,y,-.536,.139,.467,.093,s<0?rose:paper,j*PI/3)
    disc(x,y,-.463,.195,.076,amber)
    disc(x,y,-.411,.139,.049,gold)
    disc(x,y,-.383,.069,.023,bark)
    for(let j=0;j<3;j++){
      const u=s*(.314+j*.07)
      oval(u,2.503-j*.021,-.308,.215,.083,.072,j%2?leaf:moss,s*.445)
    }
    for(let j=0;j<3;j++){
      const a=.32+j*.456
      const u=s*.372*cos(a),v=2.769+.374*sin(a)
      disc(u,v,-.8,.039,.126,amber)
      ball(u,v,-.733,.039,paper)
    }
    disc(s*.384,2.749,-.805,.044,.138,amber)
    put('gem',s*.384,2.749,-.731,.069,.145,.061,paper)
  }
}

// 024 · Orbital game. The violet orbit in 067 runs between a pilot
// and the crescent target. The side buttons echo the equalizer bars.
export function arcade(kit){
  const {put,box,ball,figure}=kit
  const {drum,disc,oval,rail}=fittings(kit)
  const sky='#67fff0',coral='#ff6866',plum='#6633c7',blue='#354692',lilac='#cb89ff'
  box(0,2.398,-.238,2.871,.096,.766,ink)
  box(0,2.417,.152,2.827,.031,.022,sky)
  for(const s of sides){
    const x=.989*s
    drum(x,2.49,-.197,.66,.088,.574,blue)
    drum(x,2.537,-.197,.616,.029,.544,s<0?coral:sky)
    for(let j=0;j<3;j++)ball(x+(j-1)*.102,2.49,.09,.044,[gold,sky,coral][j])
  }
  figure('pilot_quib_3d',-.989,2.552,-.203,.521,.19)
  // A ball has just cleared the right flipper. The golden crescent
  // marks the high-value bumper on the upper edge of the playfield.
  const moon=.989
  box(moon,2.737,-.329,.435,.374,.068,blue)
  disc(moon,2.878,-.332,.533,.103,sky)
  disc(moon,2.878,-.263,.491,.042,ink)
  disc(moon,2.898,-.231,.39,.036,gold)
  disc(moon+.052,2.948,-.205,.328,.022,ink)
  put('gem',moon+.074,2.946,-.175,.046,.151,.035,paper)
  put('gem',moon+.074,2.946,-.17,.139,.041,.036,paper)
  for(const s of sides){
    const u=moon+s*.203
    disc(u,2.688,-.253,.101,.083,coral)
    disc(u,2.688,-.193,.056,.04,paper)
    rail(u,2.688,moon+s*.045,2.611,-.146,.065,.074,coral)
    oval(u,2.688,-.143,.086,.086,.082,gold)
  }
  ball(moon+.106,2.797,-.122,.097,sky)
  ball(moon+.091,2.819,-.081,.026,paper)
  drum(0,2.489,-.181,.485,.086,.397,plum)
  drum(0,2.535,-.181,.383,.035,.326,lilac)
  // Catch both curls of the tail above the orbit.
  drum(0,2.569,-.181,.32,.04,.264,sky)
  figure('nebulurk',0,2.589,-.181,.709,-.13)
  // The slanted hoop passes under the near wing and over the far one.
  // Its two short stanchions support the ends at different elevations.
  const orbit=a=>[.516*cos(a),2.764+.161*cos(a)-.113*sin(a),-.173+.313*sin(a)]
  for(const s of sides){
    const [x,y,z]=orbit(s===1?0:PI)
    drum(x,(2.446+y)*.5,z,.032,y-2.446,.032,blue)
    ball(x,y,z,.089,s<0?sky:coral)
  }
  for(let i=0;i<18;i++){
    const [x,y,z]=orbit(i*PI/9),[u,v,w]=orbit((i+1)*PI/9)
    const dx=u-x,dy=v-y,dz=w-z
    box((x+u)*.5,(y+v)*.5,(z+w)*.5,Math.hypot(dx,dy,dz)+.009,.026,.026,
      i<9?sky:lilac,0,Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)))
  }
  for(const a of [.668,2.501,4.396])put('gem',...orbit(a),.078,.105,.075,gold)
}
