// Private reference bays, in wall coordinates. The art remains tied to its
// catalog crop, while the furnishings and characters are loose 3D pieces.
import { STOCK } from '../catalog/catalog.js'

const {sin,cos,PI:pi}=Math, half=pi/2
const sky='#89e3f4', ice='#a7ffe2', ivory='#fff0cf', pearl='#fffbdf', gold='#ffbb40'
const ink='#261c48', aubergine='#532951', rose='#ec4381', blush='#ffa7ad', grape='#8b58bd'
const teal='#157474', glass='#164550', honey='#e89437', bark='#774450', moss='#42866e'
const ratios=new Map(STOCK.map(s=>[s.id,s.w/s.h]))

function carton({art,box},id,x,bottom,v,maxW,maxH,side,a=0) {
  const ratio=ratios.get(id), h=Math.min(maxH,maxW/ratio), w=h*ratio
  box(x-.16*sin(a),bottom+h/2,v-.16*cos(a),w+.026,h+.02,.31,side,0,a)
  art(id,x,bottom+h/2,v,a,w,h)
}

function stock(api,ids,x,y,w,h,v,color) {
  const step=w/ids.length
  ids.forEach((id,i)=>carton(api,id,x-w*.5+step*(i+.5),y,v,step-.052,h,color))
}

// One tier of the cutaway is a miniature shop in its own right. The room
// positions share an opening size, but the furniture varies in every room.
function rooms({box,put,ball}) {
  function disk(x,y,z,w,h,c) { put('rod',x,y,z,w,.059,h,c,half) }
  function spindle(x,y,z,d,h,c) { put('rod',x,y,z,d,h,d,c) }
  function pendant(x,ceiling) {
    spindle(x,ceiling-.136,.99,.027,.272,gold)
    spindle(x,ceiling-.282,.99,.234,.081,gold)
    for(const i of [-1,0,1]) {
      const y=ceiling-.387+.078*Math.abs(i)
      box(x+.129*i,y+.048,.99,.262,.027,.029,gold)
      put('bulb',x+.245*i,y-.03,.99,.119,.203,.119,pearl)
      put('gem',x+.245*i,y-.188,.99,.078,.148,.078,sky)
    }
  }
  function window(x,y,w) {
    for(const [z,t,c] of [[.214,.14,grape],[.278,.074,gold],[.323,0,glass]]) {
      box(x,y+.457,z,w+t,.845,.043,c)
      disk(x,y+.879,z,w+t,w+t,c)
    }
    for(let i=-2;i<=2;i++) ball(x+.142*i,y+.72+.212*cos(i*5+x),.367,.057,pearl)
    box(x,y+.68,.38,.046,1.255,.035,blush)
    box(x,y+.707,.38,w,.052,.036,blush)
    for(const k of [-1,1]) {
      put('spire',x+.532*w*k,y+.357,.428,.267,.713,.177,rose)
      put('spire',x+.532*w*k,y+.967,.428,.368,.651,.182,rose,pi,0,k*.208)
      spindle(x+.532*w*k,y+.65,.428,.173,.092,gold)
    }
  }
  function dais(x,y,d,c) {
    spindle(x,y+.034,.925,d,.068,c)
    spindle(x,y+.079,.925,d*.836,.028,gold)
  }
  function dress(x,y,c) {
    dais(x,y,.507,aubergine)
    spindle(x,y+.721,.925,.077,1.27,gold)
    put('spire',x,y+.622,.925,.845,.848,.748,c)
    put('spire',x,y+1.049,.925,.52,.336,.397,c,pi)
    spindle(x,y+.927,.925,.283,.088,gold)
    put('gem',x,y+.956,1.077,.133,.158,.087,pearl)
    for(const k of [-1,1]) {
      put('bead',x+k*.283,y+1.117,.925,.238,.235,.27,ivory)
      put('gem',x+k*.207,y+.439,1.124,.105,.21,.064,gold)
    }
    put('gem',x,y+1.43,.925,.135,.209,.135,pearl)
  }
  function vanity(x,y) {
    disk(x,y+1.188,.497,1.22,1.207,aubergine)
    disk(x,y+1.188,.566,1.112,1.117,gold)
    disk(x,y+1.188,.623,.863,.913,sky)
    for(let j=0;j<14;j++) {
      const a=pi*j/7
      ball(x+.51*sin(a),y+1.188+.51*cos(a),.636,.077,pearl)
    }
    for(const k of [-1,1]) box(x+.16*k,y+1.21,.664,.049,k>0?.407:.627,.02,ivory,0,0,-.53)
    box(x,y+.601,.737,1.639,.128,.662,ivory)
    for(const k of [-1,1]) {
      box(x+.592*k,y+.295,.745,.403,.566,.536,blush)
      for(let j=0;j<3;j++) {
        box(x+.592*k,y+.112+.173*j,1.027,.359,.141,.052,rose)
        ball(x+.592*k,y+.112+.173*j,1.069,.067,gold)
      }
      spindle(x+.637*k,y+.762,.821,.128,.173,k>0?grape:teal)
      spindle(x+.637*k,y+.882,.821,.081,.093,gold)
    }
    spindle(x,y+.177,1.286,.092,.331,gold)
    put('bead',x,y+.375,1.286,.626,.204,.419,rose)
    spindle(x,y+.041,1.286,.385,.068,grape)
  }

  // Ground gallery. A staircase sweeps past the lit fanlight.
  const low=1.19, high=3.356
  vanity(-2.24,low)
  window(0,low+.403,1.3)
  for(let j=0;j<11;j++) {
    const x=-.804+.161*j, h=.163*(j+1)
    box(x,low+h/2,.704,.163,h,.878,grape)
    box(x,low+h,.704,.181,.04,.954,blush)
    box(x,low+h+.006,.704,.184,.049,.476,rose)
    if(j%2===0) {
      spindle(x,low+h+.176,1.173,.042,.353,gold)
      ball(x,low+h+.35,1.173,.09,pearl)
    }
  }
  box(0,low+1.318,1.174,2.357,.067,.059,gold,0,0,.791)
  dress(1.845,low,rose)
  dress(2.683,low,teal)
  pendant(2.247,high-.065)

  // Upper gallery. A canopied bed, a supper table and the costume rail.
  window(-2.24,high+.368,1.123)
  box(-2.24,high+.32,.943,1.592,.316,.951,rose)
  box(-2.24,high+.523,.943,1.655,.154,1.014,ivory)
  box(-2.005,high+.611,.943,1.158,.102,1.02,grape)
  put('bead',-2.763,high+.654,.934,.457,.203,.782,blush)
  box(-2.24,high+1.651,.938,1.813,.121,1.164,rose)
  for(const k of [-1,1]) for(const z of [.443,1.425]) {
    const x=-2.24+.81*k
    spindle(x,high+.845,z,.047,1.637,gold)
    ball(x,high+1.755,z,.149,pearl)
    put('spire',x,high+1.24,z,.239,.73,.214,blush,pi)
  }
  pendant(0,high+1.994)
  window(0,high+.337,1.134)
  spindle(0,high+.335,.914,.127,.596,aubergine)
  spindle(0,high+.671,.914,.99,.115,ivory)
  spindle(0,high+.786,.914,.169,.17,teal)
  for(const j of [-1,0,1]) put('gem',j*.088,high+.921-.048*Math.abs(j),.914,.132,.204,.117,rose,0,0,-.54*j)
  for(const k of [-1,1]) {
    box(.739*k,high+.423,.879,.418,.106,.537,rose)
    box(.885*k,high+.689,.879,.09,.495,.51,aubergine)
    for(const i of [-1,1]) box(.739*k,high+.208,.879+i*.206,.245,.408,.064,aubergine)
    spindle(.33*k,high+.761,.919,.087,.103,gold)
  }
  box(2.24,high+.91,.47,1.69,1.765,.488,aubergine)
  box(2.24,high+1.617,.901,1.669,.053,.058,gold)
  for(let i=-2;i<=2;i++) {
    const x=2.24+i*.297
    spindle(x,high+1.515,.895,.033,.188,gold)
    put('spire',x,high+.922,.911,.401,1.126,.433,[sky,rose,ivory,teal,blush][i+2],0,0,-.061)
    put('gem',x,high+.657,1.044,.097,.235,.102,gold)
  }
  box(2.24,high+.164,.83,1.754,.31,.745,rose)
  for(let i=-1;i<=1;i++) ball(2.24+.546*i,high+.173,1.205,.088,gold)
}

// The small open-top car below the stairs is the first thing at child height.
function roadster({box,put,ball}) {
  box(0,.237,.953,2.16,.099,1.231,aubergine)
  box(0,.623,.869,1.622,.234,.728,rose)
  put('bead',0,.579,.869,1.958,.352,.843,rose)
  put('bead',-.203,.726,.869,.811,.134,.615,ink)
  put('bead',.553,.718,.869,.832,.187,.738,blush)
  box(.194,.85,.869,.057,.339,.664,sky,0,0,.303)
  box(.136,1.013,.869,.062,.047,.712,gold)
  for(const s of [-1,1]) {
    put('bead',-.444,.821,.869+s*.168,.182,.331,.259,ivory,0,0,.237)
    put('gem',-.752,.784,.869+s*.285,.436,.201,.131,blush,0,0,-.69)
    ball(.914,.633,.869+s*.196,.137,pearl)
    for(const [d,z,w,c] of [[.421,1.233,.211,ink],[.339,1.353,.054,ivory],
        [.229,1.388,.047,teal],[.086,1.419,.05,gold]]) {
      put('rod',s*.612,.489,z,d,w,d,c,half)
    }
  }
  box(0,.592,1.302,.727,.033,.038,gold)
  put('gem',0,.611,1.341,.133,.159,.08,pearl)
  for(const k of [-1,1]) {
    box(k*1.037,.618,.911,.063,.816,1.281,blush)
    for(let j=0;j<5;j++) ball(k*1.037,.334+j*.153,1.561,.059,pearl)
  }
}

function dressingRoom(api) {
  const {box,ball,put,label}=api
  box(0,2.645,.08,11.98,5.29,.16,aubergine)
  // Each side has its own costume collection. Narrow fronts bracket
  // wide accessory sets, with a real hanging rail one storey higher.
  for(const side of [-1,1]) {
    const x=4.709*side, c=side<0?rose:grape, base=side<0?'#963457':ink
    box(x,2.694,.454,2.478,5.367,.609,base)
    for(const y of [.155,.98,1.805,2.63,4.282,5.267]) {
      box(x,y,.819,2.473,.119,1.494,c)
      box(x,y+.023,1.572,2.48,.052,.057,gold)
    }
    const sets=side<0?[
      ['044-01','044-02','044-03','044-04','044-02','044-03'],
      ['044-05','044-06','044-06'],
      ['036-04','036-05','036-06','036-07','036-08']
    ]:[
      ['044-12','044-13','044-13','044-12'],
      ['044-10','044-11','044-10'],
      ['036-12','036-13','036-14','036-15','036-12']
    ]
    sets.forEach((row,i)=>stock(api,row,x,.232+i*.825,2.332,.655,1.478,c))
    box(x,4.027,1.161,2.203,.063,.072,gold)
    for(let j=-3;j<=3;j++) {
      const u=x+j*.299
      put('rod',u,3.93,1.162,.031,.192,.031,gold)
      put('spire',u,3.334,1.145,.468,1.077,.545,[grape,sky,rose,ivory,teal,blush,grape][j+3],0,0,-.113)
      put('gem',u+.029,3.205,1.361,.098,.153,.09,gold)
    }
    label(side<0?'STAR CAPES':'MOON MASKS',x,2.636,1.613,0,2.264,.348,base,ivory)
    // A two-tone masquerade crest floats between the turrets.
    for(const k of [-1,1]) {
      put('gem',x+k*.563,4.853,1.235,1.231,.932,.428,c,0,0,k*.42)
      put('rod',x+k*.398,4.792,1.471,.53,.092,.491,gold,half)
      put('rod',x+k*.398,4.792,1.535,.37,.097,.314,ink,half)
      ball(x+k*.358,4.839,1.604,.126,pearl)
      const tower=x+1.003*k
      put('rod',tower,5.564,.843,.429,.612,.429,ivory)
      put('spire',tower,6.361,.843,.624,1.047,.624,c)
      ball(tower,6.958,.843,.169,gold)
    }
    put('gem',x,4.889,1.443,.442,.97,.318,gold)
    put('spire',x,5.841,.798,2.359,1.101,1.258,base)
    for(let j=-5;j<=5;j++) ball(x+j*.215,5.233,1.614,.082,pearl)
  }
  box(0,.584,.469,6.814,1.115,.615,ink)
  box(0,.093,.817,6.812,.186,1.504,rose)
  stock(api,['044-01','093-01','044-02','044-09','044-09'],-2.197,.203,2.175,.847,1.466,blush)
  stock(api,['044-03','093-01','044-04','044-09','044-09'],2.197,.203,2.175,.847,1.466,blush)
  roadster(api)
  for(const [i,x] of [-2.24,0,2.24].entries()) {
    for(const [row,y] of [1.166,3.332].entries()) {
      const c=[blush,'#955b91','#e38373'][(i+row)%3]
      box(x,y+1.026,.171,2.223,2.049,.029,c)
      for(let j=-4;j<=4;j++) box(x+.218*j,y+1.035,.191,.018,1.974,.008,ivory)
    }
  }
  rooms(api)
  for(const y of [1.129,3.295,5.464]) {
    box(0,y,.823,6.925,.123,1.562,ivory)
    box(0,y-.029,1.584,6.958,.066,.087,gold)
    for(let i=-14;i<=14;i++) ball(i*.23,y-.075,1.567,.089,pearl)
  }
  for(const x of [-3.368,-1.12,1.12,3.368]) {
    box(x,3.208,.844,.124,4.434,1.327,rose)
    box(x,3.285,1.519,.076,4.397,.084,gold)
    for(const y of [1.267,3.153,3.436,5.322]) box(x,y,1.466,.245,.16,.295,ivory)
  }
  // Twin fabric roof pitches meet under a gold star.
  for(const side of [-1,1]) {
    box(side*1.733,6.172,.981,3.735,.259,1.897,rose,0,0,-side*.373)
    box(side*1.733,6.217,1.936,3.735,.117,.089,gold,0,0,-side*.373)
    for(let i=0;i<9;i++) box(side*(i+.5)*.376,6.127-.075*i,.873,.381,1.211-.136*i,1.378,grape)
  }
  box(0,5.976,1.825,4.979,.787,.311,aubergine)
  label('OTHERSELF',0,5.976,1.994,0,4.684,.66,aubergine,ivory)
  put('gem',0,6.83,1.896,.571,1.072,.498,gold)
  put('gem',0,6.83,1.896,1.211,.341,.359,ivory)
}

// The forest has no island or centerpiece on the floor. Walk the whole
// length of the meandering shelf and look up through the branches.
function forest(api) {
  const {box,put,ball,label}=api
  const lime='#a9d86b', night='#163553', sea='#35bca0', dusk='#64579f', leaf='#1c654e'
  box(0,3.607,.079,12.447,7.214,.149,night)
  function branch(x,y,X,Y,z,w,d,c) {
    box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y),w,d,c,0,0,Math.atan2(Y-y,X-x))
  }
  // Night sky and two shaded tree lines recede behind the lit homes.
  for(let j=0;j<31;j++) {
    const x=(j-15)*.385,y=6.411+.605*cos(5.674*j)
    ball(x,y,.188,j%4?.065:.105,ivory)
    const h=2.5+.88*cos(j*12.93)+.46*sin(j*1.77)
    put('spire',x,2.89+h/2,.551,.789,h,.616,j%2?teal:glass)
  }
  put('rod',-.052,6.187,.371,1.886,.136,1.886,gold,half)
  put('rod',.277,6.359,.459,1.734,.092,1.734,night,half)
  put('gem',.293,6.255,.614,.184,.554,.241,pearl)
  put('gem',.293,6.255,.614,.531,.174,.194,gold)
  for(const [x,k] of [[-5.644,1],[-1.141,-1],[1.421,1],[5.615,-1]]) {
    branch(x,1.622,x+k*.384,4.946,.922,.549,.653,bark)
    branch(x+.4*k,4.755,x,6.321,.922,.387,.582,bark)
    branch(x+.197*k,3.837,x+1.552*k,5.67,.925,.32,.565,bark)
    for(let i=-2;i<=2;i++) {
      const xx=x+k*(.725+.376*i), y=6.151+.289*cos(i*1.76+x)
      put('bead',xx,y,1.058,.943,1.118,.775,i%2?moss:leaf)
      put('gem',xx,y+.465,1.232,.354,.666,.326,i%2?sea:lime,0,0,-.42*i)
    }
  }
  // A cuff of colourful tassels, with low floppy paws resting on the lip.
  function plush(x,y,z,size,c,n,giant=false) {
    const p=(type,u,v,w,a,b,d,color,rz=0)=>put(type,x+u*size,y+v*size,z+w*size,a*size,b*size,d*size,color,0,0,rz)
    p('bead',0,.409,0,.866,.75,.725,c)
    p('bead',0,.815,.087,1.031,.79,.748,c)
    p('bulb',0,.612,.375,.694,.398,.159,ivory)
    p('gem',0,.699,.473,.124,.075,.062,aubergine)
    for(const s of [-1,1]) {
      p('gem',s*.369,1.088,.012,.271,.59,.268,n%2?ice:blush,-s*(n%3?.59:.966))
      p('bead',s*.288,.154,.208,.333,.317,.378,c)
      p('bead',s*.22,.865,.425,.166,.205,.097,ink)
      p('bulb',s*.22-.022,.892,.477,.04,.047,.02,pearl)
      if(giant) {
        p('bead',s*.343,.724,.373,.147,.073,.024,blush)
        p('bead',s*.596,.587,.198,.547,.63,.433,sea,-s*.833)
        p('gem',s*.684,.768,.355,.23,.521,.124,ice,-s*.823)
        p('gem',s*.438,.952,.274,.124,.309,.105,lime,-s*.97)
        p('bead',s*.291,.167,.395,.211,.105,.053,ivory)
      }
    }
    if(giant) {
      for(const i of [-1,0,1]) p('gem',i*.134,1.207-.04*Math.abs(i),.093,.155,.391,.138,gold,-i*.368)
      p('gem',0,.355,.386,.187,.237,.088,gold)
      for(let k=-4;k<=4;k++) p('box',k*.057,.562+.024*k*k*.21,.456,.028,.013,.014,bark,.147*k)
    }
  }

  // Follow the tangent of the front edge so packages face the shopper
  // even on the return of the S-curve. Box bodies sit behind their art.
  const front=x=>1.266+.183*sin(1.36*x)+.059*sin(.64*x)
  const facing=x=>-Math.atan(.249*cos(1.36*x)+.038*cos(.64*x))
  box(0,.842,.377,12.31,1.665,.648,glass)
  for(let j=-15;j<=15;j++) {
    const x=j*.395,z=front(x),a=facing(x)
    for(const y of [.162,.961,1.662]) {
      box(x,y,z*.5,.396,.106,z,bark)
      box(x,y+.026,z,.425,.123,.171,moss,0,a)
      box(x,y+.054,z+.085,.421,.038,.041,gold,0,a)
    }
    box(x,1.811,z+.027,.421,.218,.087,leaf,0,a)
    if(j%2===0) ball(x,1.824,z+.085,.058,ivory)
  }
  const wide=['026-02','026-03','026-04','026-05','026-06','040-07','040-04','040-06']
  const narrow=['014-01','014-02','014-03','014-04','014-05','014-06']
  for(const [i,range] of [wide,narrow].entries()) {
    const count=i?21:16, step=12.042/count
    for(let j=0;j<count;j++){
      const x=(j-(count-1)/2)*step
      carton(api,range[j%range.length],x,i?1.057:.258,front(x)-.068,step-.072,i?.526:.611,i?aubergine:moss,facing(x))
    }
  }
  for(let i=-9;i<=9;i++) {
    const x=i*.63
    plush(x,1.727,front(x)-.222,.498+.056*cos(i*7.67),[lime,sea,sky,grape,rose,blush][Math.floor((i+9)/3)%6],i)
  }

  // A shelf-sized creature peeks over a broad bough, its smaller siblings
  // can be found in the tree hollows on the other side of the sign.
  branch(-5.667,3.543,-3.417,3.123,1.466,.327,1.075,bark)
  branch(-3.477,3.118,-.891,3.757,1.466,.307,1.075,bark)
  for(let j=-5;j<=5;j++) {
    const x=-3.21+j*.422,y=3.451+.013*j*j
    put('bead',x,y,1.779,.664,.435,.78,j%2?moss:leaf)
    put('gem',x+.074,y-.262,2.071,.215,.361,.129,j%2?lime:sea,0,0,j*.13)
  }
  plush(-3.263,3.451,1.862,2.338,lime,1,true)
  for(const [i,x] of [-5.297,-4.365,-2.623,-1.607].entries()) {
    const y=3.453+.079*(x+3.21)**2
    box(x,y-.333,1.732,.025,.704,.025,gold)
    put('bulb',x,y-.719,1.732,.191,.328,.191,pearl)
    put('spire',x,y-.539,1.732,.279,.193,.279,honey)
  }

  function cottage(x,y,z,w,c,cap=false) {
    const p=(type,u,v,d,W,H,D,color,rz=0)=>put(type,x+u*w,y+v*w,z+d*w,W*w,H*w,D*w,color,0,0,rz)
    p('box',0,.357,0,.876,.711,.623,c)
    p('box',0,.133,.333,.253,.288,.084,bark)
    p('bulb',0,.274,.352,.134,.139,.083,gold)
    for(const k of [-1,1]) {
      p('box',k*.276,.395,.32,.187,.281,.032,glass)
      p('bulb',k*.276,.395,.349,.138,.221,.056,pearl)
      p('box',k*.276,.401,.387,.18,.023,.02,bark)
    }
    if(cap) {
      p('bead',0,.834,0,1.195,.645,1.061,rose)
      p('rod',0,.689,0,1.099,.055,.98,ivory)
      for(const j of [-1,0,1]) p('bulb',j*.298,.907+j%2*.03,.482-.101*Math.abs(j),.124,.081,.067,ivory)
    } else {
      p('box',.245,.937,-.06,.126,.49,.144,bark)
      for(const k of [-1,1]) p('box',k*.258,.869,0,.707,.113,.853,teal,-k*.66)
      p('gem',0,.759,.317,.172,.211,.067,gold)
    }
  }

  const village=[
    [2.796,.45,5.759,[[1.018,.937,blush],[2.213,1.153,gold,true],[4.552,.828,ivory],[5.365,.724,blush,true]]],
    [4.164,.731,5.494,[[1.474,1.196,gold,true],[3.866,.99,ivory],[4.968,.895,blush]]],
    [5.631,2.497,4.849,[[2.99,1.043,ivory],[4.213,1.151,gold,true]]]
  ]
  for(const [y,x0,x1,houses] of village) {
    branch(x0,y,x1,y,1.428,.158,1.394,bark)
    branch(x0,y+.065,x1,y+.065,2.11,.061,.146,lime)
    branch(x0,y-.716,x0+.904,y,1.502,.155,.201,bark)
    for(const [x,w,c,cap] of houses) cottage(x,y+.081,1.544,w,c,cap)
    for(let x=x0+.118;x<x1;x+=.419) {
      put('gem',x,y-.111,2.119,.227,.288,.115,sea,0,0,.534*sin(13*x))
      ball(x+.111,y-.068,2.188,.077,pearl)
    }
  }
  plush(3.433,2.886,1.749,.871,sky,2)
  plush(2.744,4.249,1.716,.868,rose,3)
  box(.145,3.916,2.497,3.212,.723,.218,bark)
  box(.145,3.916,2.612,3.074,.598,.046,glass)
  label('MOSS & MOON',.145,3.916,2.644,0,2.999,.533,glass,ivory)
  for(const k of [-1,1]) {
    const x=.145+k*1.264
    box(x,5.104,2.497,.026,1.719,.026,gold)
    put('gem',x,3.42,2.497,.219,.462,.187,gold)
  }
}

export const atticWalls=[
  { name:'Otherself Manor', ref:44, key:'dollhouse', dept:47, side:-1, level:2, z:20.34, width:12.08, build:dressingRoom },
  { name:'Moss & Moon', ref:26, key:'village', dept:42, side:1, level:2, z:32.17, width:12.54, build:forest },
]
