// Palace Charms. The costume counter in 036 opens into a jewelry box.
// Window cartons follow 044, the stair and little lit rooms come from 093.
const ink='#271737',wine='#741547',ruby='#c92859',rose='#f4638e',peach='#ffb69b'
const gold='#ffc461',brass='#b65c38',pearl='#fff3d5',lilac='#c195ff',iris='#653894'
const blue='#30377b',pool='#126c80',aqua='#84f1db'
const midnight='#152550',lagoon='#064960',foam='#c3ffea',opal='#efcafa'
const {sin,cos,PI}=Math
const dolls=[
  ['mira_shoal','MIRA',pool,aqua,.701,.343],
  ['clover_dell','CLOVER',wine,peach,.695,-.1],
  ['bijou_elytra','BIJOU',iris,lilac,.688,-.34],
  ['kiki_voltage','KIKI',blue,gold,.711,.25],
  ['nacrelle','NACRELLE',pool,pearl,.682,-.222],
  ['nova_twinkle','NOVA',iris,gold,.673,-.48],
  ['truffle_dot','TRUFFLE',wine,aqua,.692,.07],
  ['senna_prick','SENNA',blue,lilac,.631,-.58],
]

function build({box,put,ball,logo,label,art,figure}){
  const post=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const oval=(x,y,z,w,h,t,c)=>put('rod',x,y,z,w,t,h,c,PI/2)
  const gem=(x,y,z,w,h,c)=>put('gem',x,y,z,w,h,w*.589,c)
  const ledge=(h,t)=>{
    box(0,h-t/2,.75,6.55,t,1.399,wine)
    box(0,h-.03,1.458,6.552,.042,.015,gold)
  }
  function star(x,y,z,h){
    put('gem',x,y,z,h*.21,h,.047,pearl)
    put('gem',x,y,z+.002,h*.815,h*.215,.047,gold)
  }
  // Each jewel sits inside a gold setting. Glass drops alternate with
  // paired pearl earrings in the trays at the foot of the display.
  function jewel(x,y,z,w,h,c){
    gem(x,y,z,w,h,gold)
    gem(x,y,z+w*.091,w*.806,h*.84,c)
    ball(x-w*.107,y+h*.129,z+w*.276,w*.111,pearl)
  }
  box(0,2.507,.061,6.536,5.006,.084,wine)
  ledge(.171,.171)
  for(const s of [-1,1]){
    const kits=s<0?[3,3,4,4,8]:[13,13,14,14,8]
    kits.forEach((id,i)=>{
      const x=s*(1.27+.421*i),z=1.343-.061*(i%2)
      box(x,.464,z-.189,.406,.586,.377,i%2?ruby:iris)
      art('036-'+String(id).padStart(2,'0'),x,.462,z+.004,0,.385,.551)
      box(x,.071,1.455,.118,.042,.012,pearl)
    })
    const x=.774*s
    const c=x<0?aqua:rose
    box(x,.464,1.127,.497,.586,.233,gold)
    box(x,.461,1.252,.446,.54,.023,ink)
    for(const u of [x-.103,x+.103]){
      ball(u,.627,1.298,.073,pearl)
      post(u,.548,1.299,.018,.104,.018,gold)
      jewel(u,.403,1.303,.165,.245,c)
    }
  }

  // A pocket version of the dancer fits between the earring trays.
  box(0,.474,.979,.941,.594,.05,pool)
  for(const s of [-1,1])box(s*.448,.473,1.154,.045,.592,.347,gold)
  box(0,.225,1.16,.941,.108,.413,lagoon)
  label('NACRE',0,.224,1.371,0,.734,.097,pool,pearl)
  figure('nacre',0,.28,1.294,.437,.02)

  // Each dress has a different color lining. A matching charm closes
  // the scalloped tab, with the doll's name printed on the drawer below.
  ledge(.897,.122)
  dolls.forEach(([model,title,lining,trim,size,a],i)=>{
    const x=(i-3.5)*.794,z=1.392-(i%2)*.039
    box(x,1.363,z-.663,.768,.927,.046,lining)
    box(x,.963,z-.331,.768,.121,.673,peach)
    box(x,1.785,z-.331,.768,.089,.673,trim)
    // Clover's wider silhouette needs a thinner lining under the gold trim.
    const side=model==='clover_dell' ? .031 : .049
    for(const s of [-1,1]){
      box(x+s*.359,1.368,z-.344,side,.92,.659,trim)
      box(x+s*.358,1.363,z-.009,.031,.917,.031,gold)
    }
    oval(x,1.788,z+.014,.217,.148,.031,lining)
    gem(x,1.785,z+.047,.099,.12,gold)
    label(title,x,.967,z+.009,0,.634,.102,peach,ink)
    // Mira's bubble chain and tail trade sides between the two editions.
    if(model==='mira_shoal')figure(model,x-.068,1.025,z-.198,size,a)
    else figure(model,x,1.025,z-.293,size,a)
  })
  ledge(1.992,.129)

  // A scallop big enough to stand in. Each rib casts a gilt shadow,
  // catches a band of a second colour, then turns to milk at the lip.
  // The lower halves disappear into the dark enamel of the recess.
  function fluting(x,y,z,rx,ry,n,step){
    for(let i=-n;i<=n;i++){
      const a=i*step, dx=rx*sin(a),dy=ry*cos(a)
      const w=rx*step*1.42,h=Math.hypot(dx,dy)
      const tilt=-Math.atan2(dx,dy)
      const rib=(f,d,t,l,c)=>put('bead',x+dx*f,y+dy*f,z+d,w*t,h*l,.094,c,0,0,tilt)
      const hue=[foam,opal,peach,lilac][Math.abs(i)%4]
      rib(.62,0,1.06,.81,gold)
      rib(.615,.043,.906,.774,hue)
      rib(.755,.077,.622,.386,i%2?aqua:opal)
      rib(.851,.104,.472,.244,pearl)
    }
  }
  // A pearl cabochon in a gilt socket. The high spot faces the windows.
  function cabochon(x,y,z,d){
    oval(x,y,z,d,d,.036,gold)
    put('bead',x,y,z+.032,.84*d,.84*d,.46*d,opal)
    ball(x-d*.081,y+d*.056,z+.032+d*.061,d*.64,pearl)
    ball(x-d*.222,y+d*.178,z+.032+d*.334,d*.185,'#ffffff')
  }

  // Nacre stands between the two flights of the Jewel Stair. Her
  // graduated necklace comes back as a second loop inside the shell.
  box(0,3.475,.128,6.477,2.964,.047,midnight)
  fluting(0,3.229,.22,1.467,1.883,10,.154)
  for(const [z,w,h,c] of [[.353,2.113,2.918,gold],[.388,2.02,2.823,lagoon],[.421,1.767,2.604,midnight]]){
    oval(0,3.416,z,w,h,.032,c)
  }
  for(const s of [-1,1]){
    for(let i=0;i<13;i++){
      const a=(i+.5)*.174
      ball(s*.954*sin(a),3.416+1.335*cos(a),.451,.048+.079*i/12,pearl)
    }
    for(let i=0;i<4;i++){
      const x=s*(1.136+.073*i)
      put('bead',x,2.694+.079*i,.531,.177,.978-.087*i,.138,i%2?foam:lilac,0,0,-s*.245)
    }
    star(s*.735,3.819,.471,.174)
    star(s*.632,2.91,.471,.248)
  }
  for(const [y,w,h,d,c] of [[2.031,2.29,.078,1.28,gold],[2.21,2.227,.28,1.251,lagoon],
    [2.369,2.292,.038,1.28,gold],[2.411,2.149,.046,1.246,foam]]){
    post(0,y,.792,w,h,d,c)
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const a=.517+.201*i
    cabochon(s*1.104*sin(a),2.216,.793+.627*cos(a),.207-.032*i)
  }
  box(0,2.21,1.412,.875,.235,.075,gold)
  label('NACRE',0,2.21,1.454,0,.836,.197,midnight,pearl)
  figure('nacre',.096,2.435,.889,2.049,.02)

  // Follow Opaline's spectral shards up the stairs to Prism Heddle's
  // loom. The last step shows the finished six-strand pendant.
  function pendant(x,y,z){
    const edge=.134,h=y+.409
    post(x,y+.019,z,.468,.038,.311,gold)
    post(x,y+.049,z,.403,.024,.267,pool)
    post(x,y+.328,z,.036,.567,.036,brass)
    oval(x,h+.289,z+.011,.115,.132,.032,gold)
    oval(x,h+.289,z+.031,.061,.076,.023,ink)
    for(const [w,v,c] of [[.431,.028,gold],[.391,.052,midnight]])
      box(x,h,z+v,w,w,.038,c,0,0,PI/4)
    // Coordinates along and across the bias of the fabric. The gold
    // ferrules bind the two ends. Every other crossing comes forward.
    const colors=[rose,peach,gold,aqua,lilac,opal]
    function silk(u,v,side,length,depth,tint){
      box(x+side*(u-v),h+u+v,z+depth,.064,length,.02,tint,0,0,side*PI/4)
    }
    for(let i=-1;i<=1;i++)for(const side of [-1,1]){
      const u=i*.087,tint=colors[i+1+(side>0?3:0)]
      silk(u,0,side,.379,side>0?.106:.082,tint)
      for(const t of [-edge,edge])ball(x+side*(u-t),h+u+t,z+.104,.048,pearl)
      if(side<0)for(let j=-1;j<=1;j++)if((i+j)%2===0)
        silk(u,.087*j,side,.095,.13,tint)
    }
    jewel(x,h-.322,z+.084,.101,.144,lilac)
    for(const s of [-1,1])star(x+s*.29,h+.155,z+.083,.128)
  }
  const flights=[
    [['opaline',.623,-.14,rose],['prism_heddle',.774,.15,aqua],[null,0,0,lilac]],
    [['blush',.866,-.26,rose],['rime',.845,-.1,aqua],['veil',.778,-.06,lilac]]
  ]
  for(const [side,row] of flights.entries()){
    const s=side?1:-1
    for(let i=0;i<3;i++){
      const x=s*(1.531+.662*i)
      oval(x,2.648+.248*i,.184,.717,.959,.047,i===2?pool:blue)
    }
    for(let i=0;i<=4;i++){
      const x=s*(1.531+.331*i),y=2.127+.132*i,v=.831+.133*sin(i*PI/4)+(i%2?.349:0)
      const w=i%2?.334:.726,d=i%2?.241:.763
      const h=y-.109-1.992
      post(x,1.992+h/2,v,.19,h,.19,brass)
      if(i){
        post(x,2.036,v,.286,.088,.286,gold)
        put('spire',x,y-.19,v,.292,.176,.264,gold,PI)
      }
      post(x,y-.074,v,w,.07,d,ruby)
      post(x,y-.028,v,w+.012,.036,d+.013,gold)
      post(x,y-.012,v,w-.044,.024,d-.047,pearl)
      if(i%2)continue
      const [id,size,a,c]=row[i/2]
      if(id)figure(id,x,y+.001,v,size,a)
      else pendant(x,y,v)
      if(i)jewel(x,1.992+h/2,v+.126,.212,.256,c)
    }

    // Two pendants hang from the lid. Nova's crescent holds three
    // satellite moons. Blush stands inside a split rose quartz geode.
    const x=s*2.254,moon=s<0
    for(const k of [-1,1])for(let j=0;j<8;j++){
      const t=j/7
      ball(x+k*(.103+.432*t*t),4.822+.518*t,.492,.075,j%3?pearl:gold)
    }
    oval(x,4.084,.272,1.746,1.696,.128,gold)
    if(moon){
      oval(x+.118,4.157,.365,1.489,1.486,.073,blue)
      for(const [u,y,d] of [[.485,4.49,.152],[.606,4.307,.106],[.671,4.125,.064]]){
        ball(x+u,y,.471,d,pearl)
        ball(x+u+.027,y+.018,.497,d*.794,blue)
      }
      star(x-.43,4.496,.456,.192)
    }else{
      oval(x,4.084,.368,1.627,1.586,.071,wine)
      for(const k of [-1,1])for(let j=0;j<5;j++){
        const a=k*(.603+j*.384)
        put('gem',x+.654*sin(a),4.084+.64*cos(a),.463,.328,.583,.133,j%2?rose:lilac,0,0,-a)
        put('gem',x+.649*sin(a),4.084+.63*cos(a),.517,.145,.368,.061,j%2?peach:opal,0,0,-a)
      }
      star(x-.386,4.456,.59,.197)
      star(x+.486,4.025,.59,.164)
    }
    box(x,3.48,.445,.248,.096,.283,brass)
    post(x,3.489,.761,1.023,.101,.921,gold)
    post(x,3.553,.761,.962,.027,.859,moon?aqua:peach)
    figure(moon?'nova_twinkle':'blush',x-.073*s,3.568,.808,1.006,moon?-.48:-.26)
  }

  // The raised lid repeats Nacre's scalloped headdress above the wordmark.
  // Two turret earrings echo the handmade pairs on the counter below.
  oval(0,5.584,.239,5.487,1.841,.113,brass)
  oval(0,5.584,.315,5.341,1.726,.064,wine)
  fluting(0,5.139,.466,3.211,2.072,10,.138)
  cabochon(0,6.608,.743,.797)
  for(const s of [-1,1]){
    post(s*3.164,3.641,.27,.168,3.292,.168,brass)
    post(s*3.164,5.322,.27,.244,.128,.244,gold)
    put('spire',s*3.164,5.649,.27,.228,.532,.228,lilac)
    ball(s*3.164,5.931,.27,.124,pearl)
    jewel(s*2.735,5.384,.774,.483,.73,s<0?aqua:rose)
    for(let i=0;i<=10;i++){
      const a=i*PI/10
      ball(s*2.735+.399*cos(a),5.391+.501*sin(a),.738,.086,pearl)
    }
    star(s*.748,6.578,.745,.371)
    star(s*1.564,6.279,.745,.219)
  }
  logo('charms',0,5.571,1.199,4.818,1.458)
}

export const charmsWall={name:'Palace Charms • Jewel Stair',key:'charms',ref:36,dept:8,level:2,gallery:true,x:-38.9,z:37.25,width:6.6,depth:1.48,build}
