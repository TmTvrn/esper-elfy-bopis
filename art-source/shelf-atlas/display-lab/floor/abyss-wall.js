// Atlas 001. The aquarium runs behind the stock, from a tower of luminous
// jellies to a walk-in-scale version of the boxed exploration submarine.
const ink='#0a1941',deep='#082e61',blue='#125196',sea='#1082ad',aqua='#18d6d1'
const ice='#a2fff7',paper='#fff6de',gold='#ffc23c',brass='#c2742c',red='#ef4650'
const pink='#ff8dba',lilac='#bd8eff',half=Math.PI/2

function reef({put,box,ball,figure,logo,label,art}){
  const disc=(x,y,z,d,c)=>put('rod',x,y,z,d,.057,d,c,half)
  const tag=(s,x,y,z,w,h,bg,fg)=>label(s,x,y,z,0,w,h,bg,fg)
  const diver='patinaut',guard='porthole_golem'
  box(0,2.396,.059,11.923,4.784,.074,deep)
  box(0,3.857,.12,11.82,1.807,.06,blue)
  box(0,4.579,.155,11.82,.355,.058,sea)
  for(const s of [-1,1]){
    box(5.896*s,2.404,.409,.13,4.803,.704,ink)
    box(5.896*s,2.404,.767,.084,4.803,.053,gold)
  }
  // Ripples of light along the underside of the tank hood.
  for(let i=0;i<21;i++)put('bulb',(i-10)*.548,4.579+.089*Math.sin(i*2),.243,
    .677,.109+.046*Math.sin(i),.085,i%3?aqua:ice)
  box(0,4.741,.437,11.84,.135,.758,ink)
  box(0,4.696,.825,11.84,.033,.029,ice)
  logo('abyss',-1.765,4.038,1.174,4.747,1.462)

  // Keep the tank open to the aisle. Three hanging bells have different
  // skirts, with thin luminous filaments dipping toward the refill boxes.
  function jelly(x,y,v,d,c){
    put('bead',x,y,v,d,.631*d,.729*d,c)
    put('rod',x,y-.135*d,v,d,.088*d,.741*d,ice)
    for(let j=-2;j<=2;j++){
      const h=d*(.78+.29*Math.cos(j*2.49+x))
      put('bead',x+j*.131*d,y-.13*d-h/2,v+.066*j,.064*d,h,.068*d,j%2?c:ice,0,0,.104*j)
    }
    ball(x-.186*d,y+.124*d,v+.284*d,.102*d,paper)
  }
  jelly(-5.274,4.167,.772,.869,pink)
  jelly(-4.632,3.434,1.104,.743,lilac)
  jelly(-5.34,2.734,.796,.644,aqua)
  for(const [x,y,d] of [[-4.67,4.054,.103],[-4.53,4.282,.159],[-5.238,3.318,.193],
    [.663,3.584,.127],[.773,3.894,.197],[.985,4.211,.096],[5.389,4.306,.225],[5.623,4.531,.083]]){
    disc(x,y,.392,d,ice)
    disc(x+.057*d,y-.074*d,.451,d*.72,sea)
  }
  // The smaller reef sentry stands below the sign, between coral fans.
  function fan(x,h,s,c){
    for(let j=-2;j<=2;j++){
      const a=j*.381,L=s*(1-.069*j*j)
      const u=x+Math.sin(a)*L,v=h+Math.cos(a)*L
      put('rod',(x+u)/2,(h+v)/2,.819,.121*s,L,.124*s,c,0,0,-a)
      put('bead',u,v,.819,.154*s,.479*s,.162*s,c)
      ball(u,v+.182*s,.821,.13*s,gold)
    }
  }
  fan(-3.312,1.694,.947,red)
  fan(-.297,1.694,.764,pink)
  fan(.475,1.697,.838,aqua)
  for(let j=0;j<14;j++){
    const x=-3.856+j*.366
    put('bulb',x,1.746+.066*Math.cos(j*1.43),1.153,.52,.302,.53,j%3?sea:lilac)
  }
  put('rod',-1.803,1.761,.88,1.683,.081,1.37,ink)
  put('rod',-1.803,1.82,.88,1.655,.052,1.357,ice)
  figure(guard,-1.803,1.846,.88,1.446,.076)

  // The gold bathyscaphe is shown in section. Its captain looks through
  // a riveted cutaway into the aisle, just above the take-home versions.
  const cap=3.677
  put('bead',3.42,2.99,.318,4.567,2.628,.264,gold)
  put('bead',3.368,2.599,.411,4.268,1.87,.192,brass)
  box(3.243,4.119,.304,1.188,.459,.35,red)
  box(3.243,4.345,.314,1.335,.088,.38,gold)
  put('rod',3.401,4.499,.379,.182,.273,.182,brass)
  put('rod',3.526,4.596,.381,.188,.383,.188,gold,0,0,half)
  put('rod',3.731,4.596,.381,.204,.071,.204,ice,0,0,half)
  for(const k of [-1,1]){
    put('bead',1.283,2.977+k*.386,.493,.321,.94,.322,red,0,0,-.332)
    put('rod',3.42+k*.932,2.079,.737,.173,.443,.18,brass)
  }
  put('rod',1.382,2.978,.49,.322,.876,.322,ink,0,0,half)
  put('rod',5.533,3.018,.428,.758,.317,.758,red,0,0,half)
  put('bead',5.689,3.018,.428,.25,.576,.582,ice)
  for(let j=0;j<3;j++)box(1.924+j*.162,2.948,.495,.086,.521,.091,ink,0,0,-.16)
  for(const [v,d,c] of [[.484,2.361,ink],[.544,2.222,gold],[.605,1.913,deep]])disc(cap,3.047,v,d,c)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    ball(cap+1.03*Math.sin(a),3.047+1.03*Math.cos(a),.585,.085,paper)
  }
  put('rod',cap,2.085,.84,1.984,.287,1.45,ink)
  put('rod',cap,2.191,.84,2.056,.052,1.457,gold)
  figure(diver,cap-.067,2.229,1.074,1.676,-.05)

  // Cream cartons with illustrated fronts, then open window editions on
  // the second shelf. Each release has a different colour under the foil.
  box(0,.087,.798,11.89,.174,1.497,ink)
  function sets(x,y,w,h,ids){
    const pitch=w/ids.length
    for(const [i,id] of ids.entries()){
      const u=x+(i+.5-ids.length/2)*pitch
      box(u,y+h/2,1.111,pitch-.018,h,.659,paper)
      art('001-0'+id,u,y+h/2,1.448,0,pitch-.044,h-.031)
    }
    box(x,y-.053,.838,w,.106,1.472,deep)
    box(x,y-.091,1.581,w,.024,.023,gold)
    for(let i=0;i<ids.length;i+=2)box(x+(i+.5-ids.length/2)*pitch,y-.044,1.587,.146,.061,.023,paper)
  }
  function windowSet(x,y,w,h,model){
    const sub=model===diver,c=sub?gold:aqua
    box(x,y+h/2,.829,w,h,.072,sea)
    for(const k of [-1,1])box(x+k*(w/2-.031),y+h/2,1.16,.061,h,.715,paper)
    box(x,y+.056,1.16,w,.112,.719,c)
    box(x,y+h-.081,1.16,w,.162,.719,paper)
    tag(sub?'PATINAUT':'PORTHOLE GOLEM',x,y+.059,1.531,w-.047,.092,ink,c)
    logo('abyss',x,y+h-.079,1.539,.527,.165)
    figure(model,x,y+.113,1.174,h-.316,0)
  }
  sets(-5.024,.222,1.613,.685,[6,6,6])
  sets(-5.024,1.022,1.613,.691,[6,6,6])
  sets(-1.618,.222,5.146,.582,[3,3,4,4,4,3])
  sets(-3.377,.913,1.615,.654,[1,1])
  sets(.122,.913,1.664,.654,[5,5])
  box(-1.618,.804,.838,1.878,.024,1.472,deep)
  for(const x of [-2.087,-1.15])windowSet(x,.816,.909,.744,guard)
  sets(3.406,.222,4.847,.738,[4,4,2,2,2])
  sets(1.691,1.075,1.406,.737,[5,5])
  sets(5.348,1.075,.961,.737,[2])
  box(3.655,.959,.838,2.425,.024,1.472,deep)
  for(const x of [2.849,3.655,4.461])windowSet(x,.971,.778,.843,diver)
  for(const [x,y,w,text] of [[-5.024,1.816,1.613,'LUMINOUS'],[-1.618,1.648,5.146,'CORAL HABITAT'],
    [3.406,1.897,4.847,'EXPLORATION SUBMARINE']]){
    box(x,y,.843,w,.16,1.475,ink)
    tag(text,x,y,1.593,Math.min(w-.044,text.length*.131),.141,ink,ice)
  }
}

export const abyssWall={name:'Abyss Club',key:'abyss',ref:1,dept:37,level:1,side:-1,z:38.9,width:11.98,build:reef}
