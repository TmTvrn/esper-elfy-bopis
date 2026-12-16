// Bay 12 · Twin Tabletop Games · 070, 058
// Bay 19 · Prize Claw · 030 and the isolated claw toy 140-01
// The original displays and their stock stay in the centre of each bay.
const half=Math.PI/2,ink='#111335',paper='#fff5d2',cherry='#fa3149',gold='#ffb929'

// The claw and the little enamel pictures share the same press tooling.
function relief({put},x,y,z,yaw=0){
  const cs=Math.cos(yaw),sn=Math.sin(yaw)
  function shape(kind,u,h,v,w,H,d,c,rz=0,rx=0){
    put(kind,x+u*cs+v*sn,y+h,z-u*sn+v*cs,w,H,d,c,rx,yaw,rz)
  }
  const disc=(u,h,v,w,d,c)=>shape('rod',u,h,v,w,d,w,c,0,half)
  const bead=(...a)=>shape('bead',...a)
  const bar=(u,h,a,b,v,w,d,c)=>shape('box',(u+a)/2,(h+b)/2,v,Math.hypot(a-u,b-h),w,d,c,Math.atan2(b-h,a-u))
  return {shape,disc,bead,bar}
}

export function electronics(kit){
  const {box,ball,put,label,figure}=kit
  for(const side of [-1,1]){
    const moon=side<0,x=2.243*side
    const trim=moon?'#79faff':'#ffec79',paint=moon?'#294fa0':'#a54324'
    const enamel=moon?'#05bfed':'#ff9e14',dark=moon?'#20154d':'#162a37'
    const {disc,bar}=relief(kit,x,2.002,0)
    // A narrow trunk clears both ends of the game gondola. The wide
    // upper cabinet bridges the gap above its little catalogue stands.
    box(side*2.441,.065,-.442,.945,.13,1.086,ink)
    box(side*2.441,.5,-.473,.866,.789,.928,paint)
    box(x,1.107,-.485,1.323,.469,1.042,ink)
    for(let j=0;j<3;j++){
      box(x,1.047+j*.079,.045,1.137,.039,.043,paint)
      box(x-side*(.418-j*.049),1.05+j*.079,.069,.27+j*.097,.021,.011,j===2?trim:enamel)
    }
    box(x,1.383,-.377,1.394,.156,1.322,paint)
    box(x,1.425,-.376,1.41,.033,1.34,enamel)
    box(x,1.467,-.384,1.386,.043,1.308,ink)
    box(x,2.025,-1.049,1.377,1.106,.063,dark)
    box(x,2.544,-.493,1.38,.147,1.144,paint)
    box(x,2.616,-.525,1.166,.068,1.047,enamel)
    for(const s of [-1,1]){
      box(x+s*.647,1.986,-.502,.093,1.009,1.092,paint)
      box(x+s*.65,1.986,.048,.092,.813,.067,enamel)
      for(const t of [-1,1]){
        bar(s*.533,t*.453,s*.631,t*.354,.028,.08,.117,enamel)
        bar(s*.524,t*.431,s*.61,t*.343,.092,.021,.015,trim)
      }
      box(x+s*.609,2.002,.091,.018,.694,.014,trim)
      box(x,2.002+s*.43,.092,1.059,.021,.017,trim)
      box(x,2.002+s*.479,.026,1.26,.073,.118,enamel)
      for(let j=0;j<3;j++)box(x+s*(.482+.043*j),2.548,.091,.021,.072,.033,ink,0,0,-.26)
    }
    label(moon?'MOON WATCH':'RADAR RUN',x,2.543,.101,0,.824,.126,ink,trim)
    // Two raised buttons, a thumbwheel and the red ball stick are clear
    // of the real game cards at z +.51. The inboard stick is taller.
    const stick=x-side*.447
    put('rod',stick,1.503,.183,.196,.04,.139,enamel)
    put('rod',stick,1.534,.183,.131,.058,.101,'#424866')
    put('rod',stick,1.602,.183,.045,.145,.045,'#dfe7f1')
    put('bead',stick,1.699,.183,.167,.17,.166,cherry)
    ball(stick-.031,1.738,.246,.027,paper)
    for(const i of [0,1]){
      const u=x+side*(.31+i*.178)
      put('rod',u,1.499,.161,.147,.036,.147,'#60648b')
      put('bead',u,1.533,.161,.128,.082,.128,i?cherry:trim)
    }
    box(x,1.499,.211,.296,.028,.089,paint)
    for(let i=0;i<4;i++)box(x-.092+.061*i,1.521,.211,.037,.031,.072,i===3?trim:enamel)

    if(moon){
      // A receding crescent and a cut paper starfield. The cyan pedestal
      // catches the dark edge of the cloak below the two bright eyes.
      disc(-.329,.081,-.769,.605,.052,'#90efff')
      disc(-.243,.128,-.737,.537,.026,dark)
      for(const [u,v,h] of [[-.535,-.249,.06],[-.41,.266,.036],[-.027,.246,.103],
        [.158,.14,.042],[.413,.299,.062],[.344,-.152,.087],[.052,-.299,.05],[-.201,-.184,.043]]){
        const z=-.708
        box(x+u,2.002+v,z,h*.98,h*.205,.014,paper)
        box(x+u,2.002+v,z+.002,h*.209,h,.017,trim)
      }
      put('rod',x-.122,1.538,-.292,.591,.11,.384,'#593bd2')
      put('rod',x-.122,1.604,-.292,.527,.028,.349,trim)
      figure('four_phases_3d',x-.122,1.618,-.292,.738,.41)
    }else{
      // The radar is set a little outboard on the deep rear panel,
      // so the sweep is centred in the bezel on the aisle approach.
      const cx=.294
      for(let i=0;i<6;i++)disc(cx,.003,-.997+i*.011,.789-.23*(i>>1)-.029*(i%2),.018,
        i%2?'#043748':'#48d9ae')
      bar(cx-.582,0,cx+.375,0,-.925,.012,.012,'#6affcc')
      bar(cx,-.378,cx,.389,-.924,.012,.012,'#6affcc')
      bar(cx,0,cx-.245,.287,-.902,.036,.039,'#9cfc59')
      for(const [u,h,d] of [[-.013,.25,.049],[.598,-.161,.047],[.446,.209,.067],[-.121,-.109,.036]])
        ball(x+u,2.002+h,-.893,d,trim)
      box(x+.049,1.539,-.414,.929,.106,.989,'#095659')
      box(x+.049,1.602,-.414,.924,.024,.987,trim)
      figure('longsight',x+.069,1.614,-.372,.796,-.878)
    }
  }
}

const blue='#1860b4',sky='#35def0',rose='#f6286f',mint='#79df83',grape='#541e47'

// Three opposing fingers. The two front ones share a steel crank pin at
// each knuckle. The rear finger is visible between the prize's horns.
function crane(kit){
  const {box,ball}=kit
  const x=2.411,z=-.249
  box(2.914,1.281,-.545,.078,2.562,.081,blue)
  box(2.474,2.592,-.349,.98,.119,.547,blue)
  box(2.474,2.555,-.067,.982,.04,.025,cherry)
  for(let i=0;i<8;i++)ball(2.071+i*.115,2.612,-.055,.04,i%2?gold:paper)
  const {shape,disc,bar,bead}=relief(kit,x,1.705,z,-.55)
  const drum=(y,w,h,c)=>shape('rod',0,y,0,w,h,w,c)
  drum(.784,.046,.141,ink)
  drum(.71,.187,.084,cherry)
  drum(.653,.238,.051,blue)
  drum(.551,.284,.188,gold)
  drum(.441,.251,.049,blue)
  shape('box',0,.346,-.121,.064,.178,.091,gold)
  shape('box',0,.273,-.157,.046,.124,.051,blue)
  // Velvet body, floppy limbs, a threaded green button and a zigzag seam.
  const wine='#9b3b61',plush='#bc557e'
  for(const s of [-1,1]){
    bead(s*.111,-.284,.012,.107,.194,.11,wine,s*.209)
    bead(s*.118,-.359,.042,.128,.105,.137,plush,s*.32)
    bead(s*.249,-.045,0,.104,.159,.131,wine,s*.645)
    shape('spire',s*.13,.202,.028,.081,.128,.081,gold,-s*.267)
  }
  bead(0,0,0,.438,.492,.372,plush)
  disc(-.04,.103,.168,.109,.027,grape)
  disc(-.04,.103,.185,.095,.018,mint)
  disc(-.04,.103,.194,.074,.01,'#52b863')
  for(const s of [-1,1])for(const t of [-1,1])disc(-.04+s*.013,.103+t*.013,.201,.011,.009,ink)
  const stitch=i=>[-.093+i*.036,.004+.005*i-(i%2?.024:0)]
  for(let i=0;i<6;i++)bar(...stitch(i),...stitch(i+1),.182,.011,.019,grape)
  for(const s of [-1,1]){
    shape('box',s*.136,.555,.098,.068,.142,.096,blue)
    bar(s*.128,.537,s*.232,.318,.055,.076,.114,blue)
    const arm=[[s*.144,.465],[s*.243,.288],[s*.205,.099]]
    for(let i=0;i<2;i++){
      bar(...arm[i],...arm[i+1],.106,.09,.094,gold)
      bar(...arm[i],...arm[i+1],.157,.041,.012,'#db8c15')
    }
    for(const [u,h] of arm){
      disc(u,h,.122,.105,.098,gold)
      disc(u,h,.177,.063,.026,blue)
      disc(u,h,.197,.032,.017,paper)
    }
    bar(s*.205,.095,s*.174,.037,.099,.067,.079,blue)
    bead(s*.173,.018,.091,.077,.154,.094,gold,-s*.61)
  }
}

// Four ticket-shaped enamels between the five original hanging strips.
// Relief stays shallow so the paper ticket prices still read obliquely.
function tickets(kit){
  const {box,logo,put}=kit
  for(const [i,x] of [-1.225,-.175,.86,1.88].entries()){
    const {disc,bar,bead}=relief(kit,x,.481,.339)
    const trim=i%2?sky:gold
    box(x,.481,.312,.815,.525,.024,blue)
    box(x,.481,.313,.728,.608,.023,blue)
    box(x,.481,.327,.761,.496,.011,ink)
    for(const s of [-1,1]){
      box(x,.481+s*.261,.331,.722,.021,.019,trim)
      for(const t of [-1,1])disc(s*.344,t*.21,0,.029,.017,paper)
    }
    // A dotted arc of stars leads from the dispenser to its prizes.
    for(let j=0;j<7;j++){
      const u=(j-3)*.1,h=.156*Math.cos((i+j/6)*Math.PI)
      disc(u,h,.002,.032,.012,j%2?rose:gold)
    }
    if(!i){
      logo('caps',x,.483,.375,.697,.207)
    }else if(i===1){
      for(const [u,h,d,c] of [[-.212,.049,.171,rose],[.213,-.046,.148,mint],[.002,.01,.268,sky]]){
        bead(u,h+d*.118,.024,d,d*.74,.092,c)
        bead(u,h-d*.112,.025,d,d*.751,.096,blue)
        box(x+u,.481+h,.415,d,.018,.018,paper)
        put('bulb',x+u-d*.163,.481+h+d*.246,.404,.03,.021,.022,paper)
      }
    }else if(i===2){
      bar(0,.219,0,.114,.019,.037,.026,sky)
      disc(0,.114,.035,.148,.04,cherry)
      for(const s of [-1,1]){
        bar(s*.05,.101,s*.161,-.039,.047,.046,.026,gold)
        bar(s*.161,-.039,s*.093,-.145,.047,.046,.026,gold)
        disc(s*.161,-.039,.067,.059,.027,sky)
      }
      put('gem',x,.393,.405,.135,.168,.046,mint)
    }else{
      for(const s of [-1,1]){
        put('spire',x+s*.099,.621,.362,.069,.119,.039,gold,0,0,-s*.241)
        bead(s*.159,-.032,.021,.069,.09,.043,rose,s*.44)
        bead(s*.073,-.148,.024,.087,.106,.042,rose)
      }
      bead(0,0,.028,.303,.313,.099,'#ea779d')
      disc(-.031,.049,.078,.081,.026,mint)
      for(let j=0;j<4;j++)bar(-.072+j*.039,-.041+.022*(j%2),-.033+j*.039,-.019-.022*(j%2),.078,.012,.013,grape)
    }
  }
}

export function pocketToys(kit){
  const {box,ball,figure}=kit
  // The turning promo above the original red dispensers tops out at
  // 2.16 m. Both uprights are behind the entire rack, including its cards.
  const x=-2.557
  for(const s of [-1,1])box(x+s*.328,1.094,-.463,.044,2.188,.06,blue)
  box(x,2.198,-.264,.76,.059,.517,blue)
  box(x,2.188,.002,.753,.022,.019,cherry)
  for(let i=0;i<7;i++)ball(x+(i-3)*.109,2.21,.014,.032,i%2?paper:gold)
  figure('dispensary_kiosk',x,2.228,-.224,.454,.603)
  crane(kit)
  tickets(kit)
}
