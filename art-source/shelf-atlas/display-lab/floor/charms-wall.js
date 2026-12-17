// Palace Charms. The costume counter in 036 opens into a jewelry box.
// Window cartons follow 044, the stair and little lit rooms come from 093.
const ink='#271737',wine='#741547',ruby='#c92859',rose='#f4638e',peach='#ffb69b'
const gold='#ffc461',brass='#b65c38',pearl='#fff3d5',lilac='#c195ff',iris='#653894'
const blue='#30377b',pool='#126c80',aqua='#84f1db'
const {sin,cos,PI}=Math
const dolls=[
  ['mira_shoal','MIRA',pool,aqua,.701,-.4],
  ['clover_dell','CLOVER',wine,peach,.695,-.1],
  ['bijou_elytra','BIJOU',iris,lilac,.688,-.34],
  ['kiki_voltage','KIKI',blue,gold,.711,.25],
  ['lumi_velvet','LUMI',pool,peach,.644,0],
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
    for(const x of [.26*s,.774*s]){
      const c=x<0?aqua:rose
      box(x,.464,1.127,.497,.586,.233,gold)
      box(x,.461,1.252,.446,.54,.023,ink)
      for(const u of [x-.103,x+.103]){
        ball(u,.627,1.298,.073,pearl)
        post(u,.548,1.299,.018,.104,.018,gold)
        jewel(u,.403,1.303,.165,.245,c)
      }
    }
  }

  // Each dress has a different color lining. A matching charm closes
  // the scalloped tab, with the doll's name printed on the drawer below.
  ledge(.897,.122)
  dolls.forEach(([model,title,lining,trim,size,a],i)=>{
    const x=(i-3.5)*.794,z=1.392-(i%2)*.039
    box(x,1.363,z-.663,.768,.927,.046,lining)
    box(x,.963,z-.331,.768,.121,.673,peach)
    box(x,1.785,z-.331,.768,.089,.673,trim)
    for(const s of [-1,1]){
      box(x+s*.359,1.368,z-.344,.049,.92,.659,trim)
      box(x+s*.358,1.363,z-.009,.031,.917,.031,gold)
    }
    oval(x,1.788,z+.014,.217,.148,.031,lining)
    gem(x,1.785,z+.047,.099,.12,gold)
    label(title,x,.967,z+.009,0,.634,.102,peach,ink)
    figure(model,x,1.025,z-.293,size,a)
  })
  ledge(1.992,.129)

  // Foldout vanity at left with petite bottles and a separate high niche
  // for the rose geode. Its oval knobs echo the larger drawer pull.
  for(const [i,id] of ['sillage','prism_heddle','dame_clast'].entries()){
    const x=-2.772,y=2.002+i*.917,c=i===1?pool:iris
    box(x,y+.439,.304,.899,.874,.266,c)
    box(x,y+.046,.818,.943,.092,1.228,peach)
    ball(x,y+.047,1.424,.094,gold)
    for(const s of [-1,1]){
      post(x+s*.426,y+.478,.514,.055,.803,.055,gold)
      put('bead',x+s*.425,y+.824,.506,.112,.164,.112,pearl)
    }
    figure(id,x,y+.093,.968,[.709,.737,.759][i],[-.42,.15,.1][i])
  }
  box(-2.772,4.765,.805,.951,.091,1.231,peach)

  // Enamel music box. The mirror behind the dancing horse is made of
  // inset ovals and a loop of pearls with four-point glints in the glass.
  const center=-1.191
  box(center,3.451,.116,2.225,2.926,.024,ruby)
  for(const [z,w,h,c] of [[.158,2.221,2.883,brass],[.202,2.154,2.768,gold],
    [.246,1.979,2.562,iris],[.286,1.814,2.407,blue]]){
    oval(center,3.526,z,w,h,.041,c)
  }
  for(let j=0;j<36;j++){
    const a=j*PI/18
    ball(center+1.033*sin(a),3.526+1.32*cos(a),.264,j%3?.077:.117,pearl)
  }
  for(const [u,y,k] of [[-.47,4.244,.264],[.643,3.42,.196],[-.683,3.843,.168],[.079,4.547,.177]]){
    star(center+u,y,.341,k)
  }
  for(const [y,w,h,d,c] of [[2.051,2.184,.118,1.296,gold],[2.242,2.077,.264,1.245,ruby],
    [2.409,2.184,.07,1.296,gold],[2.469,1.953,.05,1.216,pearl]]){
    post(center,y,.798,w,h,d,c)
  }
  for(let i=-2;i<=2;i++){
    const a=i*PI/6
    jewel(center+1.02*sin(a),2.24,.809+.617*cos(a),.14,.205,i%2?aqua:lilac)
  }
  figure('tundra_belle',center,2.495,.855,1.969,-.04)

  // Pearl stairs curve out into the aisle then back to the top landing.
  // Every other step carries a larger gemstone doll. The front of each
  // riser has a matching faceted jewel set into its fluted gold stem.
  box(1.598,3.434,.128,3.322,2.884,.05,iris)
  const steps=[
    ['opaline',.651,-.14,rose],['nacre',.903,0,pearl],['blush',.924,-.26,rose],
    ['rime',.91,-.1,aqua],['veil',.824,-.06,lilac],
  ]
  for(let i=0;i<=8;i++){
    const x=.244+.321*i,y=2.11+.224*i
    const regular=i%2===0,w=regular?.761:.344,d=regular?.798:.239
    // The intermediate treads come forward around each doll's feet.
    const v=.737+.26*sin(i*PI/8)+(regular?0:.347)
    const base=y-2.101
    if(i){
      post(x,1.992+base*.5,v,.184,base,.184,brass)
      post(x,2.051,v,.278,.115,.278,gold)
      put('spire',x,y-.213,v,.295,.222,.222,gold,PI)
    }
    post(x,y-.077,v,w,.069,d,regular?ruby:peach)
    post(x,y-.029,v,w+.011,.039,d+.014,gold)
    post(x,y-.013,v,w-.059,.026,d-.049,pearl)
    if(!regular)continue
    const [id,size,a,c]=steps[i/2]
    figure(id,x,y+.001,v,size,a)
    if(i){
      post(x,2.021+base*.5,v,.221,.249,.221,gold)
      jewel(x,2.021+base*.5,v+.128,.245,.298,c)
    }
  }

  // A crescent pendant hangs from twin strands in the empty space above
  // the first steps. Selene is the sister piece to the Afterlight lamp.
  const moon=.673
  for(const s of [-1,1])for(let i=0;i<10;i++){
    const t=i/9
    ball(moon+s*(.141+.638*t*t),4.781+.692*t,.47,.073,i%3?pearl:gold)
  }
  oval(moon,4.079,.287,1.487,1.521,.103,gold)
  oval(moon+.079,4.142,.361,1.28,1.32,.055,ink)
  star(moon+.364,4.438,.424,.17)
  post(moon,3.447,.713,.809,.078,.786,gold)
  figure('selene',moon,3.487,.763,1.164,.45)
  for(const [x,y] of [[1.697,4.111],[2.36,4.746],[-2.757,5.035]]){
    post(x,(y+5.607)*.5,.595,.019,5.607-y,.019,gold)
    ball(x,y+.194,.596,.103,pearl)
    jewel(x,y,.595,.247,.352,aqua)
  }

  // The open lid has a fan of gold-edged scallops and two miniature
  // turrets. Each tower wears the matching drop from the earring trays.
  for(let i=-3;i<=3;i++){
    const x=i*.855,h=5.689-.087*i*i
    for(const [depth,w,c] of [[.212,1.424,gold],[.264,1.343,i%2?ruby:wine]]){
      const z=depth-.012*Math.abs(i)
      oval(x,h,z,w,1.728-(depth-.212)*2,.081,c)
      box(x,(4.718+h)/2,z,w,h-4.717,.072,c)
    }
  }
  for(const s of [-1,1]){
    const x=s*3.154
    post(x,3.619,.239,.205,3.252,.205,brass)
    post(x,5.195,.239,.269,.123,.269,gold)
    put('spire',x,5.512,.245,.274,.519,.274,lilac)
    ball(x,5.816,.245,.112,pearl)
    jewel(s*2.685,5.24,.722,.458,.731,rose)
    for(let i=0;i<=10;i++){
      const a=i*PI/10
      ball(s*2.685+.407*cos(a),5.247+.508*sin(a),.704,.087,pearl)
    }
  }
  jewel(0,6.59,.459,.514,.778,lilac)
  for(const s of [-1,1]){
    jewel(s*.836,6.379,.452,.379,.581,aqua)
    star(s*1.56,6.04,.412,.326)
  }
  logo('charms',0,5.571,1.199,4.818,1.458)
}

export const charmsWall={name:'Palace Charms • Jewel Stair',key:'charms',ref:36,dept:8,level:2,gallery:true,x:-38.9,z:37.25,width:6.6,depth:1.48,build}
