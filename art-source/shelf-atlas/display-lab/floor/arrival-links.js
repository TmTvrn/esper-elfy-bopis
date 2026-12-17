// The curb, platform and two-way crossing keep their existing clear widths.
// The two fittings sit entirely in the side pockets of the Luna Line deck.
const {sin,cos,PI}=Math, half=PI/2, sides=[-1,1]
const ink='#211635',navy='#213367',plum='#592c88',violet='#864cdb'
const teal='#066075',jade='#15baac',mint='#74ffe0',milk='#fff4be'
const ruby='#ac2547',coral='#ff6256',gold='#ffbc38',brass='#be682a'

export function platformLinks(api){
  wayfinder(api)
  cartShelter(api)
}

// A pressure gauge copied from Veyro's crest. The same two faces point
// back to the shop from the visitor stop and straight on from the cabin.
function wayfinder({box,put,ball,label,solid}){
  const x=-4.47,z=-32.59
  solid('Luna wayfinder',-5.83,-3.24,-33.53,-31.72,0,3.18)
  box(-4.54,.113,z,2.57,.236,1.65,ink)
  box(-4.54,.248,z,2.58,.057,1.653,gold)
  box(-4.54,.362,z,2.535,.179,1.602,teal)
  for(const k of sides){
    const u=x+.779*k
    put('rod',u,.97,z,.197,1.287,.197,brass)
    put('rod',u,.573,z,.32,.245,.32,jade)
    put('rod',u,.708,z,.34,.062,.34,gold)
    box(u,.886,z,.14,.148,k>0?.64:1.04,teal)
  }
  box(x,1.58,z,.242,1.548,.629,navy)
  for(const s of sides){
    // A shallow V keeps each face readable from the centre of the path.
    const yaw=s>0?.286:PI-.286
    const at=(u,y,d)=>[x+cos(yaw)*u+sin(yaw)*d,y,z+s*.415-sin(yaw)*u+cos(yaw)*d]
    const slab=(u,y,d,w,h,t,c,a=0)=>box(...at(u,y,d),w,h,t,c,0,yaw,a)
    const dial=(d,r,t,c)=>put('rod',...at(0,2.339,d),r,t,r,c,half,yaw)
    function stroke(u,y,U,Y,w,c){
      slab((u+U)/2,(y+Y)/2,.231,Math.hypot(u-U,y-Y)+.022,w,.044,c,Math.atan2(Y-y,U-u))
    }
    slab(0,1.248,0,2.169,1.046,.173,gold)
    slab(0,1.248,.093,2.083,.955,.063,ink)
    slab(0,1.013,.136,2.075,.468,.044,teal)
    label('STORE',...at(0,1.487,.144),yaw,1.877,.444,ink,milk)
    if(s>0)label('TURN AROUND',...at(0,1.016,.163),yaw,1.91,.368,teal,mint)
    else{
      label('PICKUP  03 / 06',...at(-.192,1.016,.163),yaw,1.616,.34,teal,milk)
      stroke(.675,.947,.675,1.079,.055,milk)
      stroke(.675,1.079,.924,1.079,.055,milk)
      for(const k of sides)stroke(.826,1.079+k*.084,.924,1.079,.052,milk)
    }
    for(const k of sides){
      for(let i=0;i<3;i++){
        const u=k*(.714+i*.143),y=2.184-.129*i
        slab(u,y,-.006,.292,.221,.12,i===1?ruby:coral,k*.21)
        ball(...at(u,y+.061,.062),.089,milk)
      }
    }
    dial(0,1.371,.182,brass)
    dial(.083,1.345,.078,gold)
    dial(.127,1.236,.065,teal)
    dial(.165,.984,.045,ink)
    for(let i=0;i<14;i++){
      const a=i*PI/7
      slab(.548*sin(a),2.339+.548*cos(a),.166,.044,.078,.035,i%2?gold:mint,-a)
    }
    if(s>0){
      // A hooked arrow. Construct the arc rather than relying on a font.
      const pt=a=>[.214*cos(a),2.395+.214*sin(a)]
      for(let i=0;i<8;i++)stroke(...pt(i*PI/8),...pt((i+1)*PI/8),.087,milk)
      stroke(-.214,2.395,-.214,2.086,.087,milk)
      stroke(.214,2.395,.214,2.121,.087,milk)
      for(const k of sides)stroke(.214+k*.134,2.232,.214,2.094,.084,milk)
    }else{
      stroke(0,2.044,0,2.63,.112,milk)
      for(const k of sides)stroke(k*.232,2.404,0,2.644,.106,milk)
    }
  }
  put('rod',x,2.358,z,1.28,.482,1.28,teal,half)
  put('gem',x,2.968,z,.342,.413,.363,gold)
  for(const s of sides)put('gem',x,2.998,z+s*.104,.172,.259,.228,mint)
}

function cartShelter({put,box,ball,label,solid}){
  const x=4.632,z=-32.48
  solid('Luna carts',3.45,5.84,-33.675,-31.24,0,2.941)
  // The handles face west. Cantilever the cover from the far rail so
  // there isn't a post in the way of either cart as it rolls out.
  box(5.694,.393,z,.272,.796,2.354,teal)
  for(const s of sides){
    const v=z+s*1.039
    put('rod',5.651,1.372,v,.155,1.952,.155,brass)
    put('rod',5.651,1.407,v,.159,1.12,.159,gold)
    box(5.37,1.937,v,.757,.125,.146,jade,0,0,-.742)
    box(4.666,.127,v,2.341,.148,.124,teal)
    box(4.666,.208,v,2.337,.05,.105,gold)
    ball(3.568,.205,v,.174,milk)
    basket({put,box,ball},4.279,z+s*.493,s>0?mint:coral)
    put('rod',x,2.108,z+s*.493,.719,.076,.716,ink)
    put('bulb',x,2.067,z+s*.493,.63,.111,.628,milk)
    box(x,2.314,z+s*1.115,2.257,.519,.138,gold)
    // On the road side the stem of the station lamp falls over the
    // badge instead of crossing the lettering in the visitor view.
    if(s>0){
      box(x,2.314,z+1.185,2.154,.437,.011,ink)
      label('CARTS',4.27,2.314,z+1.195,0,1.427,.412,ink,milk)
      for(const [w,h] of [[.393,.116],[.137,.368]])put('gem',5.338,2.314,z+1.204,w,h,.049,mint)
    }else label('CARTS',x,2.314,z-1.19,PI,2.12,.436,ink,milk)
  }
  box(x,2.197,z,2.284,.121,2.247,teal)
  // The cover folds like the bell cab sails. Two pools of milk glass
  // light the differently coloured handles, one for each family.
  for(let i=-3;i<=3;i++){
    const u=x+.063+i*.293
    const c=i%2?jade:teal
    put('bead',u,2.536-.016*i*i,z,.419,.777-.109*Math.abs(i),2.206,c)
    for(const s of sides)put('bulb',u,2.072,z+s*1.095,.33,.143,.135,c)
    put('bulb',3.556,2.068,z+i*.331,.153,.136,.351,c)
  }
  box(3.553,2.31,z,.156,.523,2.358,gold)
  label('FAMILY',3.469,2.31,z,-half,2.204,.436,ink,milk)
  for(const s of sides)ball(3.555,2.61,z+s*1.066,.181,milk)
}

// A child seat, star badge and brass wire basket echo the Star Post carts.
function basket({put,box,ball},x,z,accent){
  box(x,-.002,z,1.531,.006,.809,ink)
  for(const k of sides)box(x-.564,.004,z+k*.332,.296,.004,.041,accent,0,-k*.265)
  box(x,.199,z,1.163,.085,.44,plum)
  box(x-.42,.46,z,.081,.469,.485,plum)
  box(x-.264,.329,z,.301,.095,.456,violet)
  box(x+.269,.345,z,.589,.203,.478,plum)
  for(const s of sides){
    for(const end of [-1,1]){
      const u=x+end*.389
      put('rod',u,.1245,z+s*.264,.247,.086,.247,ink,half)
      put('rod',u,.1245,z+s*.314,.188,.026,.188,gold,half)
      ball(u,.1245,z+s*.329,.091,teal)
    }
    box(x,.26,z+s*.229,1.11,.052,.052,gold)
    box(x+.254,.655,z+s*.247,.62,.044,.045,gold)
    for(let i=0;i<4;i++)box(x-.032+i*.19,.548,z+s*.247,.023,.184,.023,gold)
    box(x-.547,.533,z+s*.243,.041,.698,.041,brass,0,0,.131)
    ball(x-.591,.863,z+s*.275,.091,accent)
    box(x-.472,.536,z+s*.173,.061,.224,.069,ink,0,0,s*.34)
  }
  for(const u of [-.039,.545])box(x+u,.654,z,.047,.046,.523,gold)
  put('rod',x-.591,.861,z,.074,.532,.074,accent,half)
  for(const [d,r,c] of [[.476,.345,brass],[.489,.289,ink]]){
    put('rod',x-d,.545,z,r,.019,r,c,0,0,half)
  }
  for(const [h,w] of [[.231,.089],[.081,.194]])put('gem',x-.503,.545,z,.039,h,w,accent)
}

// Local +Z follows the motor's nose. The small clearance behind the cab
// belongs to its folded vanes when it's parked. No trim extends past a tire.
export function motorKit({box,put,ball,label},x,z,face,model,skin){
  function part(type,u,y,v,w,h,d,c,rx=0,rz=0){
    put(type,x+face*u,y,z+face*v,w,h,d,c,rx,face<0?PI:0,rz)
  }
  const plate=(u,y,v,w,h,d,c,a=0)=>part('box',u,y,v,w,h,d,c,0,a)
  const lens=(u,y,v,w,h,d,c)=>part('bulb',u,y,v,w,h,d,c)
  const kite=(u,y,v,w,h,d,c,a=0)=>part('gem',u,y,v,w,h,d,c,0,a)

  // A seat and steering control are still visible in an unoccupied cab.
  lens(0,1.49,-.287,1.281,.606,.449,navy)
  plate(0,1.401,.536,.958,.086,.104,ink)
  plate(0,1.315,.587,.122,.263,.132,brass)
  lens(0,1.416,.596,.162,.128,.062,mint)
  for(const k of sides){
    plate(k*.393,1.419,.537,.242,.126,.129,gold)
    part('rod',k*.64,1.04,1.899,.404,.102,.404,ink,half)
    part('rod',k*.64,1.04,1.946,.349,.041,.349,gold,half)
    // Rear lamps sit on either side of the landing beacon.
    lens(k*.615,.932,-1.823,.327,.332,.217,ink)
    lens(k*.615,.932,-1.901,.238,.239,.135,coral)
    lens(k*.615,.964,-1.952,.139,.114,.058,milk)
    plate(k*.254,.956,-2.049,.503,.072,.087,gold,k*.224)
    if(model===1){
      plate(k*.703,1.786,-.611,.086,1.053,.109,navy,k*.115)
      plate(k*.776,1.744,-1.028,.485,.115,.482,navy,k*.298)
      // Stacked, folded sails pick up the side-band signal of the pilot.
      for(let i=0;i<3;i++){
        const u=k*(.956-.141*i),y=1.641+.17*i
        kite(u,y,-1.194,.389,1.043-.142*i,.539,[teal,brass,ruby][i],-.52*k)
        kite(u,y,-1.295,.224,1.046-.142*i,.473,[mint,gold,coral][i],-.52*k)
      }
      lens(k*.941,1.493,-1.452,.242,.242,.151,gold)
    }
    if(model===2){
      // Edge clasps on the segmented load case.
      for(const u of [-.642,.642])plate(u,2.121,k*.818-1.18,.172,.362,.051,brass)
      plate(k*1.003,1.47,-1.18,.037,.378,.613,ink)
      for(let j=-1;j<=1;j++)plate(k*1.032,1.47+j*.091,-1.18,.041,.039,.48,mint)
    }
  }
  kite(0,.899,-2.094,.302,.324,.104,brass)
  kite(0,.899,-2.141,.195,.228,.039,mint)
  if(model===2){
    // The winged parcel on the locked rear matches the holding counter.
    for(const k of sides){
      for(let i=0;i<3;i++)plate(k*(.414-i*.047),1.874-i*.092,-2.043,.477-.086*i,.067,.041,milk,k*.19)
    }
    plate(0,1.779,-2.045,.413,.361,.054,plum)
    plate(0,1.779,-2.08,.369,.303,.039,gold)
    plate(0,1.779,-2.109,.071,.316,.035,milk)
  }
  if(x<=-36&&x>=-48&&z>-10){
    // A matching parking pass hangs in the windscreen above the crew stop.
    const u=x+face*.496,v=z+face*.515
    box(u,1.994,v,.026,.414,.027,brass)
    box(u,1.774,v,.497,.293,.049,gold)
    for(const k of sides)label('CREW',u,1.774,v+k*.03,k>0?0:PI,.452,.219,plum,milk)
  }
  if(!skin)return
  for(const k of sides){
    lens(k*.477,1.426,.226,.267,.254,.581,teal)
    lens(k*.415,1.468,.497,.194,.173,.222,skin)
  }
  function eye(u,y,v,r){
    lens(u,y,v,r*1.3,r*1.49,.123,milk)
    lens(u,y+.009,v+.038,r,r*1.217,.113,ink)
    lens(u-r*.118,y+r*.213,v+.098,r*.305,r*.314,.045,milk)
  }
  if(model===1){
    // Rill and the other bell-cab drivers hear the curb calls with a
    // radial fan of tuning pins. Their middle lens looks above the hood.
    for(const k of sides)for(let i=-1;i<=1;i++){
      const h=1.756+.159*i
      kite(k*.529,h,-.138,.395,.119,.155,skin,i*k*.341)
      lens(k*(i?.65:.703),h+i*.059,-.131,.126,.125,.108,i?mint:gold)
    }
    part('bead',0,1.749,-.021,1.102,.704,.803,skin)
    lens(0,1.805,-.337,.797,.478,.238,teal)
    kite(0,1.831,-.466,.252,.318,.091,mint)
    eye(0,1.859,.354,.221)
    for(const k of sides){
      eye(k*.318,1.764,.293,.148)
      lens(k*.291,1.597,.279,.138,.067,.081,coral)
      plate(k*.045,1.622,.373,.121,.029,.046,ink,k*.354)
    }
  }else{
    // A heavy crystal collar protects the pilot's floating sight-glass.
    for(const k of sides){
      for(let i=0;i<3;i++)kite(k*(.494-.079*i),1.736+.134*i,.018,.313,.582,.54,
        i===1?violet:skin,-k*(1.086-.354*i))
    }
    lens(0,1.725,0,.927,.759,.722,skin)
    lens(0,1.771,.238,.744,.586,.301,teal)
    eye(0,1.795,.384,.351)
    kite(0,1.796,.492,.156,.184,.065,mint)
  }
}
