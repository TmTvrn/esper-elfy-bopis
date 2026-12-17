// Tiny Titans, scene 079. The corner of the Loop opens onto a comic spread.
// The cheering section rises to the left of the ring. On the right the star
// ball from the reference bounces out of its own open-front bin.
const navy='#141632',royal='#163f94',azure='#117adc',cyan='#35dafe',paper='#fff1ca'
const cherry='#e92538',plum='#7b1845',yellow='#ffde32',orange='#ff8f17'
const half=Math.PI/2
const champs=['globbo_prime','voltkin']

function arena({box,put,ball,art,label,figure,logo}){
  const disc=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c,half)
  const sign=(s,x,y,z,w,h,bg,fg)=>label(s,x,y,z,0,w,h,bg,fg)
  const print=(id,x,y,z,w,h)=>art('079-'+String(id).padStart(2,'0'),x,y,z,0,w,h)
  const panel=(x,y,z,w,h,c)=>box(x,y,z/2+.013,w,h,z-.026,c)
  const dots=(x,y,cols,rows,c)=>{
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
      disc(x+.147*i+.064*(j%2),y+.147*j,.173,.029+j*.018,.018,c)
  }
  const rail=(x,y,z,w,c)=>{
    panel(x,y-.048,z,w,.096,navy)
    box(x,y-.058,z+.021,w,.03,.031,c)
  }
  function cartons(x,y,z,w,h,ids){
    rail(x,y,z+.039,w,paper)
    const pitch=(w-.064)/ids.length
    for(const [i,id] of ids.entries()){
      const u=x+(i+.5-ids.length/2)*pitch
      box(u,y+h/2,z-.139,pitch-.022,h,.276,royal)
      print(id,u,y+h/2,z+.004,pitch-.04,h-.021)
      if(!(i%2))box(u,y-.05,z+.065,.13,.056,.017,paper)
    }
  }
  // Printed speed lines and halftone. The color split continues through
  // the corner pads, ropes and the trading cards on the lower tier.
  const ring=-.431
  box(0,2.211,.058,9.611,4.417,.065,navy)
  box(-3.78,2.24,.11,1.885,4.207,.032,orange)
  box(3.381,2.24,.11,2.684,4.207,.032,royal)
  for(const side of [-1,1]){
    box(ring+side*1.193,2.393,.104,2.383,3.885,.025,side<0?azure:cherry)
    for(let i=-3;i<=3;i++){
      const a=i*.213
      box(ring+side*1.367,2.327+1.361*Math.tan(a),.133,1.822/Math.cos(a),
        .109+.03*(i%2),.024,side<0?cyan:orange,0,0,side*a)
    }
    box(side*4.738,2.156,.493,.103,4.256,.899,navy)
    box(side*4.739,2.148,.966,.051,4.196,.034,yellow)
  }
  dots(-4.621,3.43,11,6,cherry)
  dots(2.14,3.495,17,6,azure)
  panel(0,.066,1.519,9.581,.132,navy)
  box(0,.069,1.533,9.572,.048,.021,cyan)

  // One lineup of loose models in individual card stands, separated
  // from the boxed sets beneath them by a thin band of shelf labels.
  cartons(ring,.19,1.374,4.826,.435,[1,1,11,11,12,12,11,11,1,1])
  rail(ring,.765,1.435,4.836,yellow)
  for(let j=0;j<8;j++){
    const x=ring+(j-3.5)*.588,k=j<4?0:1
    box(x,1.046,.594,.564,.546,.082,k?plum:royal)
    print(k?12:11,x,1.053,.639,.491,.474)
    box(x,.826,.977,.567,.121,.721,k?cherry:azure)
    box(x,.825,1.342,.289,.038,.026,paper)
    // The last carton holds the Power punch fighter from window 36.
    // Leave headroom under the ring for Voltkin’s upper coils.
    const size=j===7?.492:k?.45:.427
    figure(j===7?'knuckle_vesper':champs[k],x,.887,1.068,size,(3.5-j)*.069)
  }

  // Raised show ring. Side ropes leave the nearest edge open so both
  // characters still read in three-quarter view from a child's eye level.
  panel(ring,1.443,1.542,4.887,.217,navy)
  panel(ring,1.562,1.553,4.911,.042,paper)
  for(const side of [-1,1]){
    const x=ring+side*2.298,c=side<0?azure:cherry
    sign(side<0?'GLOBBO PRIME':'VOLTKIN',ring+side*1.163,1.442,1.556,1.643,.171,navy,side<0?cyan:yellow)
    for(const z of [.271,1.443]){
      put('rod',x,2.106,z,.128,1.117,.128,navy)
      for(let j=0;j<3;j++)box(x,1.796+j*.294,z,.226,.212,.193,c)
      ball(x,2.69,z,.183,yellow)
    }
    for(let j=0;j<3;j++)put('rod',x,1.799+j*.293,.849,.044,1.172,.044,j===1?paper:c,half)
  }
  for(let j=0;j<3;j++)put('rod',ring,1.799+j*.293,.201,.044,4.586,.044,[azure,paper,cherry][j],0,0,half)
  figure(champs[0],ring-1.119,1.583,.915,1.562,.335)
  figure(champs[1],ring+1.143,1.583,.895,1.809,-.278)
  for(const [z,w,c] of [[.279,.635,navy],[.345,.551,yellow]])box(ring,2.604,z,w,w,.062,c,0,0,.785)
  sign('VS',ring,2.603,.383,.459,.251,yellow,navy)

  // A row of short banks of stadium lights above the ring apron.
  for(const side of [-1,1]){
    const x=ring+side*2.365,a=side*.339
    box(x,3.802,.584,.908,.603,.249,navy,0,0,a)
    for(let i=-1;i<=1;i++)for(const j of [-1,1]){
      const u=x+i*.26*Math.cos(a)-j*.137*Math.sin(a)
      const y=3.802+i*.26*Math.sin(a)+j*.137*Math.cos(a)
      disc(u,y,.714,.248,.047,orange)
      put('bulb',u,y,.75,.195,.195,.059,paper)
    }
  }
  logo('titans',ring,4.083,1.125,4.193,1.35)

  // The fan bleachers climb away from the aisle. One supporter holds
  // a huge foam number-one finger, with a dark comic-book ink outline.
  const club=-3.821
  for(let j=0;j<3;j++)cartons(club,.184+.544*j,1.303,1.776,.427,[12,11,12,11])
  for(let j=0;j<3;j++){
    const y=1.847+j*.317,z=1.258-j*.39
    rail(club,y,z+.196,1.826,orange)
    for(let i=-1;i<=1;i++){
      const k=(i+1+j)%2,x=club+i*.524
      figure(champs[k],x,y,z,k ? .42 : .381,.394+i*.054)
    }
  }
  sign('FAN CLUB',club,1.741,1.497,1.756,.166,royal,paper)
  for(const [z,c,t] of [[.448,navy,.096],[.558,cyan,0]]){
    const rect=(x,y,w,h)=>box(club+x,y,z,w+t,h+t,.108,c)
    rect(-.184,3.839,.298,.937)
    rect(.012,3.498,.713,.599)
    rect(-.461,3.543,.286,.369)
    rect(-.027,3.138,.622,.291)
    for(let i=0;i<2;i++)rect(.069+i*.246,3.724-i*.045,.225,.333)
  }
  sign('#1',club,3.498,.629,.379,.313,cyan,navy)

  // Each open tray comes with a miniature star ball. Above, a larger
  // sample follows a dotted arc from the ramp to the comic caption.
  function starBall(x,y,z,k){
    put('bead',x,y,z,k,k,k,cherry)
    for(const [d,a,c] of [[.884,.213,paper],[.765,.337,royal]])disc(x,y,z+k*a,k*d,k*.123,c)
    disc(x,y,z+k*.446,k*.565,k*.124,royal)
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4
      put('spire',x+.128*k*Math.sin(a),y+.128*k*Math.cos(a),z+.511*k,.185*k,.271*k,.06*k,yellow,0,0,-a)
    }
  }
  const bounce=3.37
  cartons(bounce,.192,1.351,2.58,.496,[9,10,9,10,9])
  cartons(bounce,.798,1.303,2.58,.467,[1,1,11,1,1])
  rail(bounce,1.384,1.403,2.609,yellow)
  for(let i=0;i<5;i++){
    const x=bounce+(i-2)*.504
    box(x,1.658,.732,.496,.535,.062,navy)
    print(8,x,1.674,.768,.416,.429)
    starBall(x,1.583,1.105,.367)
    box(x,1.441,1.312,.494,.114,.08,orange)
  }
  box(3.839,2.209,.826,1.22,.154,.753,yellow,0,0,.293)
  for(const x of [3.454,4.208]){
    const height=.825+(x-3.839)*Math.tan(.293)
    box(x,1.384+height/2,.541,.077,height,.263,navy)
  }
  for(let i=0;i<6;i++){
    const t=i/6
    ball(4.398-.923*t,2.51+.52*Math.sin(1.613*t),.902,.057+.052*t,paper)
  }
  starBall(2.978,2.689,.914,1.07)
  for(const [z,w,h,c] of [[.662,2.212,.944,navy],[.781,2.076,.834,cherry],[.897,1.724,.595,yellow]]){
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      const x=3.537+w*.393*Math.sin(a),y=3.891+h*.404*Math.cos(a)
      put('spire',x,y,z,.47,Math.abs(Math.sin(a))*.216+.556,.096,c,0,0,-a)
    }
    put('bead',3.537,3.891,z,w,h,.149,c)
  }
  sign('BOING!',3.535,3.901,.989,1.365,.351,yellow,navy)
}
export const titanWall={name:'Tiny Titans',key:'titans',ref:79,dept:36,level:1,side:1,z:40.08,width:9.66,build:arena}
