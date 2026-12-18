// Scene 013 supplies the weather kits and the smiling cloud. The little
// orchestra from 003 plays in the resonator below a giant toy xylophone.
const ink='#191747',indigo='#263680',blue='#196095',roseCheek='#ff939d'
const milk='#fff5d9',ice='#ccedff',foam='#fffaff',aqua='#77eaff'
const keys=['#f63067','#ff762e','#ffd62d','#8eda35','#1cdcbc','#19aafd','#7864ff','#dc51de']
const [pink,orange,gold,,mint]=keys
const {PI,sin,cos}=Math
const packs=[
  ['forecaster',.523,.33],['hornwhisper',.56,-.3],['frostlung',.53,0],
  ['thunder_yob',.557,.08],['frostine',.563,-.21],['lagoon',.548,-.12],
  ['fulgur',.554,.13],['mistral',.578,.11],
]

function build({box,put,ball,art,logo,figure,label}){
  const puff=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  const disk=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,PI/2)
  const stem=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  const link=(x,y,u,h,z,t,c)=>put('rod',(x+u)/2,(y+h)/2,z,t,Math.hypot(u-x,h-y)+.014,t,c,0,0,Math.atan2(x-u,h-y))
  function ledge(top,h,c){
    box(0,top-h/2,.745,6.082,h,1.394,ink)
    box(0,top-.024,1.448,6.077,.033,.021,c)
  }
  function drop(x,y,z,size,c){
    put('spire',x,y+.13*size,z,.492*size,.645*size,.443*size,c)
    puff(x,y-.176*size,z,.514*size,.526*size,.451*size,c)
    puff(x-.073*size,y-.107*size,z+.201*size,.061*size,.168*size,.046*size,foam,-.216)
  }
  function note(x,y,z,k,c){
    puff(x,y,z,k*.319,k*.216,k*.143,c,.387)
    link(x+.127*k,y+.025*k,x+.127*k,y+.532*k,z,.063*k,c)
    link(x+.127*k,y+.533*k,x+.309*k,y+.416*k,z,.071*k,c)
  }
  box(0,2.286,.07,6.093,4.563,.073,indigo)
  for(const side of [-1,1]){
    box(side*3.012,1.587,.651,.095,3.173,1.21,blue)
    box(side*3.012,1.585,1.271,.055,3.159,.034,mint)
  }

  // Wide weather stations alternate with narrow tornado kits.
  ledge(.146,.146,aqua)
  for(let j=-2;j<=2;j++){
    const x=j*1.181
    for(const [u,id,w] of [[-.388,1,.379],[.184,2,.725]]){
      const z=1.362-(j%2?.057:0)
      box(x+u,.414,z-.228,w+.012,.535,.45,blue)
      art('013-0'+id,x+u,.416,z,0,w,.508)
    }
    box(x,.058,1.452,.172,.049,.016,milk)
  }
  ledge(.796,.106,gold)
  packs.forEach(([id,size,a],i)=>{
    const x=(i-3.5)*.736,c=keys[i],z=1.36-.036*(i%2)
    box(x,1.181,z-.673,.714,.762,.052,c)
    box(x,1.158,z-.64,.642,.637,.024,i%2?blue:indigo)
    for(const s of [-1,1])box(x+s*.339,1.157,z-.326,.035,.692,.649,c)
    box(x,.859,z-.324,.712,.121,.665,c)
    box(x,1.522,z-.324,.712,.071,.665,c)
    // Leave room below the middle cloud for Forecaster's glass globe.
    const globe=id==='forecaster',height=globe ? .113 : .169
    for(let j=-1;j<=1;j++)puff(x+j*.208,1.519,z,.278,j ? .094 : height,.073,foam)
    logo('choir',x,.866,z+.016,.485,.149)
    figure(id,globe ? x-.058 : x,.921,z-(globe ? .224 : .31),size,a)
  })
  ledge(1.728,.15,aqua)
  label('RAIN  BAND',-.718,1.633,1.447,0,1.723,.113,ink,milk)
  label('SKY  DUET',2.191,1.633,1.447,0,1.23,.113,ink,milk)

  // A sunburst peeks out of the rainbow. Each colored arc is assembled
  // from short cylindrical beads with a slight overlap at their ends.
  const sun=-2.221
  for(let i=0;i<12;i++){
    const a=i*PI/6
    put('spire',sun+.624*sin(a),4.844+.624*cos(a),.236,.211,.365,.083,orange,0,0,-a)
  }
  disk(sun,4.844,.29,1.12,.147,gold)
  puff(sun,4.844,.364,1.04,.991,.126,gold)
  for(let row=0;row<6;row++){
    const r=2.803-row*.143
    for(let i=0;i<21;i++){
      const a=PI*(i+.5)/21
      put('rod',-.078+r*cos(a),3.747+r*sin(a),.418+row*.017,.168,r*.154,.168,keys[row],0,0,a)
    }
  }

  // As each of the eight scoops passes the spillway it tips a little
  // rain onto one of the coloured chimes. The order matches the keys
  // on the instrument above. A crank lets a child start the tune.
  function rainWheel(x,z){
    const y=2.332
    for(const s of [-1,1]){
      link(x+s*.254,1.943,x,y,z-.166,.087,blue)
      link(x+s*.254,1.943,x,y,z-.116,.026,gold)
      puff(x+.233*s,1.974,z,.278,.101,.349,mint)
    }
    disk(x,y,z-.068,.672,.102,indigo)
    disk(x,y,z,.634,.061,milk)
    disk(x,y,z+.033,.582,.044,ink)
    for(const [j,c] of keys.entries()){
      const a=(j+.24)*PI/4,s=sin(a),k=cos(a)
      const r=.213,h=.152-j*.008
      const u=x+r*s,v=y+r*k
      box(u,v,z+.079,.116,h,.072,c,0,0,-a)
      puff(x+.325*s,y+.325*k,z+.035,.124,.093,.131,c,-a)
      ball(u,v,z+.118,.028,foam)
    }
    disk(x,y,z+.086,.227,.082,gold)
    disk(x,y,z+.145,.155,.077,blue)
    link(x,y,x+.159,y-.148,z+.208,.041,foam)
    disk(x+.161,y-.148,z+.256,.072,.134,pink)
    ball(x,y,z+.212,.056,ice)
    // One falling bead and the splash that has already reached the drum.
    drop(x-.347,2.567,z+.014,.166,aqua)
    drop(x-.298,2.086,z+.117,.148,aqua)
    for(const k of [-1,0,1])
      puff(x-.279+.059*k,2.034-.033*k*k,z+.119,.038,.089,.038,aqua,-.873*k)
  }

  // The four-piece band stands under the bars. Each has its own drum
  // pedestal, padded head, bright rims and crossed tension cords.
  const band=[
    ['tollmother_gong',.776,.083],['puddle',.786,-.17],
    ['encore',.771,-.242],[null],
  ]
  band.forEach(([model,size,a],i)=>{
    const x=-2.364+i*1.085,z=.943,c=keys[i*2]
    stem(x,1.81,z,.895,.16,c)
    for(const h of [1.754,1.897])stem(x,h,z,.944,.039,milk)
    for(let j=-1;j<=1;j++)box(x+j*.171,1.822,1.39-j*j*.034,.021,.15,.023,ink,0,0,j%2?.62:-.62)
    if(model)figure(model,x,1.917,z,size,a)
    else rainWheel(x,z)
  })
  const cloud=-.733
  box(cloud,2.811,.724,4.419,.118,1.288,ink)
  box(cloud,2.797,1.374,4.444,.043,.039,gold)
  // Each key has two inset pins and a rounded end. The bass end is
  // longer, like the bar on the matching pocket-size music toy.
  for(let i=0;i<8;i++){
    const x=cloud+(i-3.5)*.54,h=.599-i*.029,c=keys[i],a=-.482
    box(x,3.052,1.031,.487,h,.141,c,a)
    for(const s of [-1,1]){
      put('rod',x,3.052+s*h*.483*cos(a),1.031+s*h*.483*sin(a),.142,.487,.142,c,0,0,PI/2)
      ball(x,3.085+s*h*.27*cos(a),1.112+s*h*.27*sin(a),.068,ink)
    }
  }

  // Rounded plush conductor, with its headphones over the side tufts
  // and two different mallet heights so the silhouette reads mid-beat.
  const cy=4.102
  for(const s of [-1,1]){
    const x=cloud+s*1.022
    puff(x,cy-.102,.78,1.257,1.234,.663,ice)
    puff(x,cy-.071,.892,1.168,1.11,.621,foam)
    puff(cloud+s*.601,cy+.407,.764,1.085,.977,.699,foam)
    puff(cloud+s*1.536,cy-.133,.851,.526,.876,.697,ink)
    puff(cloud+s*1.615,cy-.133,1.018,.357,.662,.476,pink)
    puff(cloud+s*1.644,cy-.122,1.195,.187,.396,.2,gold)
  }
  puff(cloud,cy+.443,.803,1.466,1.295,.777,foam)
  puff(cloud,cy-.045,.877,2.531,1.528,.954,foam)
  for(const s of [-1,1]){
    const x=cloud+s*.464
    puff(x,cy+.042,1.342,.212,.294,.092,ink)
    ball(x-.043,cy+.112,1.387,.068,foam)
    puff(cloud+s*.685,cy-.145,1.279,.294,.151,.054,roseCheek)
    const hand=cloud+s*1.284,hit=cloud+s*.755,y=s>0?3.388:3.661
    puff(hand,3.409,1.104,.475,.439,.423,ice)
    link(hand,3.407,hit,y,1.303,.064,gold)
    ball(hit,y,1.309,.285,s>0?mint:pink)
  }
  puff(cloud,cy-.112,1.357,.459,.353,.045,ink)
  puff(cloud,cy-.191,1.38,.271,.145,.027,pink)
  puff(cloud,cy+.044,1.372,.546,.191,.043,foam)

  // A row of tuned glass pipes supports the little raincoat singer.
  // The cloud shearer stands in front of the pipes at shelf height.
  for(let j=-2;j<=2;j++){
    const x=2.235+j*.279,v=.324,h=1.343-.113*Math.abs(j)
    stem(x,1.733+h/2,v,.218,h,keys[j+3])
    stem(x,1.741+h,v,.265,.083,foam)
    box(x-.041,1.736+h/2,v+.104,.021,h*.901,.022,foam)
  }
  stem(2.23,1.774,.934,1.053,.09,ice)
  figure('fleece_cumula',2.224,1.822,.935,1.053,.3)
  for(let j=-2;j<=2;j++){
    puff(2.238+j*.289,3.076,.812,.514,.357+.069*(j%2),.728,ice)
  }
  put('rod',2.229,3.201,.834,1.387,.084,.901,foam)
  figure('rain_belle',2.231,3.244,.997,1.432,-.104)
  for(const [x,y,h] of [[-2.786,3.605,.663],[1.262,4.181,1.132],[1.663,4.534,.816],[2.83,4.614,.663]]){
    stem(x,y+h/2,.743,.019,h,ice)
    drop(x,y,.743,.533,aqua)
  }
  note(-2.653,4.527,.87,.97,indigo)
  note(1.214,3.486,.873,.874,gold)
  note(2.412,4.974,.837,.799,pink)
  logo('choir',-.147,5.684,1.232,4.866,1.468)
}
export const choirWall={name:'Cloud Choir',key:'choir',ref:13,dept:43,level:2,x:25.6,z:45.98,width:6.18,depth:1.48,build}
