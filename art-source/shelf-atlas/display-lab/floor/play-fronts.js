const sides=[-1,1],ink='#161933',navy='#12366b',pool='#268cc6'
const red='#e83839',gold='#ffb928',ice='#85f6fa',paper='#fff0c8'

// 03 • Motor Pool. The model city in 046-08 becomes two short stretches
// of road on the cap of the original window. The centre board is 3.4 m wide.
export function playsets({box,put,ball,figure}){
  const road=2.786
  function tower(x,h,tint,lit){
    box(x,road+h/2,-.722,.149,h,.143,tint)
    box(x,road+h-.016,-.721,.165,.035,.155,paper)
    for(let i=0;i<3;i++)box(x,road+h-.069-i*.055,-.644,.101,.026,.014,lit)
  }
  for(const s of sides){
    const x=s*2.308
    box(x,2.736,-.577,1.119,.052,.469,navy)
    box(x,2.774,-.51,1.113,.024,.468,ink)
    box(x,2.755,-.279,1.121,.039,.019,gold)
    // Two road markings on either side of the sample vehicle.
    for(const k of [-2,-1,1,2])box(x+k*.218,road+.003,-.322,.121,.006,.021,paper)
    // The stepped crown follows the miniature's blue-roofed towers.
    const u=s*2.748
    tower(u,.314,pool,ice)
    box(u,3.127,-.725,.108,.061,.114,navy)
    put('spire',u,3.213,-.725,.101,.116,.102,gold)
    tower(s*2.581,.209,navy,gold)
    tower(s*1.881,.244,s<0?navy:red,paper)
    // One small cantilever under each end of the projecting roadway.
    for(const t of sides)box(x+t*.447,2.712,-.451,.072,.046,.228,pool)
  }

  // The Space Base kit launches from the left. A plume of exhaust
  // holds a tiny rocket clear of the miniature skyline.
  put('bead',-1.881,3.042,-.722,.152,.124,.148,ice)
  put('rod',-1.881,3.12,-.722,.018,.087,.018,navy)
  ball(-1.881,3.165,-.722,.042,gold)
  const tilt=-.65, x=-2.309, y=3.048
  const X=(u,v)=>x+u*Math.cos(tilt)-v*Math.sin(tilt)
  const Y=(u,v)=>y+u*Math.sin(tilt)+v*Math.cos(tilt)
  for(const [u,v,d] of [[-.115,2.84,.108],[-.191,2.858,.142],[-.252,2.825,.078]])
    ball(x+u,v,-.47,d,paper)
  put('spire',X(0,-.21),Y(0,-.21),-.47,.121,.17,.121,gold,0,0,tilt+Math.PI)
  put('rod',X(0,-.132),Y(0,-.132),-.47,.14,.068,.14,navy,0,0,tilt)
  for(const s of sides)
    put('bead',X(s*.1,-.1),Y(s*.1,-.1),-.465,.09,.191,.091,red,0,0,tilt+s*.49)
  put('bead',x,y,-.47,.211,.35,.208,paper,0,0,tilt)
  put('spire',X(0,.16),Y(0,.16),-.47,.187,.149,.187,red,0,0,tilt)
  for(const [z,d,c] of [[-.373,.125,navy],[-.358,.084,ice]])
    put('rod',X(0,.022),Y(0,.022),z,d,.017,d,c,Math.PI/2)
  ball(x-.006,y+.041,-.345,.029,paper)

  // Race sets on the right. Two lights on a bent arm over the curb.
  box(1.919,2.932,-.402,.037,.292,.04,ink)
  box(1.974,3.076,-.402,.153,.039,.04,ink)
  box(2.028,3.053,-.389,.116,.211,.077,navy)
  for(const i of [0,1])ball(2.028,3.008+i*.091,-.348,.073,i?red:ice)
  figure('rollergeist',2.347,road,-.411,.422,-.442)
}

// 05 • Robot Commander (133). Open sample docks wrap the outer glass
// uprights, above the swinging floor cards and below the little TV stills.
export function robots({box,put,ball,figure,logo}){
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,Math.PI/2)
  const iron='#344467',silver='#afccdb',orange='#ff7325'
  for(const s of sides){
    const x=s*2.668,tint=s<0?red:pool,light=s<0?gold:ice
    // The heel of the dock grips the post. A circular contact faces
    // the toy's back, with two hinged fingers clear of its shoulders.
    box(s*2.829,1.866,.098,.088,.713,.039,iron)
    box(x,1.867,.098,.363,.544,.028,tint)
    disc(x,1.922,.115,.477,.039,ink)
    disc(x,1.922,.138,.431,.018,light)
    disc(x,1.922,.15,.379,.011,navy)
    for(const k of sides){
      const u=x+k*.218
      box(u,1.694,.177,.045,.202,.177,iron)
      box(u,1.794,.188,.053,.098,.146,silver)
      disc(u,1.758,.264,.083,.043,ink)
      disc(u,1.758,.292,.05,.018,orange)
      box(x+k*.135,2.103,.108,.057,.199,.055,tint,0,0,-k*.43)
      ball(x+k*.176,2.192,.124,.058,light)
    }
    // The lower badge sits over the poster tops. The original price
    // tickets stop at x ±2.365, inside the inner edge of each dock.
    box(x,1.542,.245,.496,.135,.329,ink)
    box(x,1.623,.246,.509,.031,.332,tint)
    box(x,1.644,.254,.465,.013,.302,light)
    logo('botwall',x,1.544,.416,.429,.123)
    figure(s<0?'peacekeeper':'verdigris',x,1.651,.296,.384,-s*.282)
  }
}
