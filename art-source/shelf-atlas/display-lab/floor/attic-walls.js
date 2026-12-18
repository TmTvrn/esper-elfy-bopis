import { nameplate } from './nameplate.js'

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
function rooms({box,put,ball,figure}) {
  function disk(x,y,z,w,h,c) { put('rod',x,y,z,w,.059,h,c,half) }
  function spindle(x,y,z,d,h,c) { put('rod',x,y,z,d,h,d,c) }
  // The usher at the night mirror has a matching punch on the landing.
  // A paper tongue unwinds past the brass jaws below one winking lens.
  function ticketPunch(x,base,z){
    const y=base+.16 // hold the bottom ticket above the handrail
    spindle(x,base+.148,z,.194,.296,glass)
    spindle(x,base+.028,z,.279,.056,gold)
    spindle(x,y+.103,z,.253,.033,gold)
    put('spire',x,y+.182,z,.356,.149,.339,teal,pi)
    spindle(x,y+.242,z,.398,.044,gold)
    spindle(x,y+.385,z,.367,.254,ink)
    spindle(x,y+.468,z,.343,.198,teal)
    // A roll of ivory paper and its hub, opposite the punch lever.
    put('rod',x-.194,y+.338,z,.14,.113,.14,ivory,0,0,half)
    put('rod',x-.246,y+.338,z,.08,.033,.08,honey,0,0,half)
    box(x+.192,y+.484,z,.05,.329,.058,gold,0,0,-.366)
    disk(x+.151,y+.355,z+.038,.092,.092,honey)
    ball(x+.251,y+.634,z,.098,rose)
    // Two glowing portholes and a tapered cap with a jewel finial.
    for(const s of [-1,1]){
      const u=x+.084*s,h=y+.48,v=z+.166
      disk(u,h,v,.155,.157,gold)
      disk(u,h,v+.024,.118,.118,glass)
      if(s<0){
        disk(u,h,v+.03,.086,.099,pearl)
        ball(u+.011,h,v+.069,.043,ink)
      }else for(const k of [-1,1])box(u+.019*k,h,v+.061,.05,.017,.019,ice,0,0,-k*.41)
    }
    spindle(x,y+.578,z,.419,.053,gold)
    put('spire',x,y+.648,z,.352,.137,.352,teal)
    put('gem',x,y+.722,z,.078,.119,.078,rose)
    // The strip turns down over the lip. Five holes separate the tickets.
    box(x,y+.329,z+.174,.249,.066,.056,gold)
    box(x,y+.329,z+.203,.215,.038,.016,ink)
    box(x,y+.323,z+.217,.151,.011,.072,ivory)
    box(x,y+.222,z+.254,.151,.212,.012,ivory)
    for(const h of [.17,.272])put('gem',x,y+h,z+.264,.052,.06,.013,rose)
    for(let i=-2;i<=2;i++)box(x+i*.032,y+.221,z+.263,i===0?.016:.013,.01,.009,bark)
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
    for(const k of [-1,1]) box(x+.295*k,y+1.207,.664,.032,.231,.02,ivory,0,0,-.53)
    // The mirror's reflection has climbed out onto the vanity.
    figure('mirrorwight',x,y+.666,.929,1.161,.136)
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
    const x=-.804+.161*j, h=.163*(j>=1&&j<=3?3:j+1)
    box(x,low+h/2,.704,.163,h,.878,grape)
    box(x,low+h,.704,.181,.04,.954,blush)
    box(x,low+h+.006,.704,.184,.049,.476,rose)
    if(j%2===0) {
      spindle(x,low+h+.176,1.173,.042,.353,gold)
      ball(x,low+h+.35,1.173,.09,pearl)
    }
  }
  box(0,low+1.318,1.174,2.357,.067,.059,gold,0,0,.791)
  // The ticket punch sits on a brass step beside the hanging lantern.
  spindle(-.482,low+.575,.832,.482,.133,teal)
  spindle(-.482,low+.645,.832,.486,.038,gold)
  ticketPunch(-.482,low+.664,.832)
  for(const y of [2.566,2.832]) spindle(-.861,y,.673,.203,.062,gold)
  put('bulb',-.861,2.7,.673,.17,.248,.167,pearl)
  spindle(-.861,3.035,.673,.021,.389,gold)
  dress(1.751,low,teal)
  dais(2.624,low,.844,grape)
  spindle(2.624,low+.176,.925,.048,.223,gold)
  figure('lady_aloft',2.624,low+.262,.925,1.469,-.54)
  for(let i=-2;i<=2;i++){
    const x=2.582+.192*i
    put('gem',x,low+1.817-.038*i*i,.568,.105,.193,.063,pearl,0,0,-i*.238)
  }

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
  figure('hypnia_lull',-2.236,high+.662,1.081,.884,.161)
  for(let i=-2;i<=2;i++){
    ball(-2.24+.271*i,high+1.648,1.526,.061,pearl)
    put('gem',-2.24+.271*i,high+1.557,1.516,.082,.131,.06,gold)
  }

  // Supper for the chair. The hanging ring of Chandelurk loops around
  // a brass pin, with its six crystal drops above the tiny cake stand.
  window(0,high+.337,1.134)
  spindle(0,high+1.941,1.031,.197,.119,gold)
  spindle(0,high+1.857,1.031,.041,.226,gold)
  ball(0,high+1.798,1.031,.084,pearl)
  figure('chandelurk',0,high+1.086,1.031,.854,-.1)
  figure('settee_snarl',-.531,high+.006,.966,1.033,.346)
  figure('valet_sine',.694,high+.006,.993,1.194,-.413)
  const table=.156
  spindle(table,high+.274,1.156,.065,.54,aubergine)
  spindle(table,high+.042,1.156,.341,.073,gold)
  spindle(table,high+.527,1.156,.595,.08,ivory)
  spindle(table,high+.573,1.156,.541,.025,gold)
  spindle(table,high+.598,1.156,.38,.038,teal)
  for(let i=0;i<3;i++)
    spindle(table,high+.648+i*.054,1.156,.274-i*.042,.061,i%2?rose:blush)
  for(const i of [-1,0,1])ball(table+.08*i,high+.8-.031*Math.abs(i),1.156,.091,rose)

  // Two of the capes on this rail peer out at the visitor.
  box(2.24,high+.91,.47,1.69,1.765,.488,aubergine)
  box(2.24,high+1.617,.901,1.669,.053,.058,gold)
  for(const i of [-1,0,1]) {
    const x=2.28+i*.56
    spindle(x,high+1.527,.921,.03,.224,gold)
    if(i===0){
      put('spire',x,high+.922,.962,.409,1.126,.433,blush,0,0,-.061)
      put('gem',x,high+.657,1.131,.097,.235,.102,gold)
    }else{
      box(x,high+.896,.769,.506,1.241,.051,i<0?grape:teal)
      // Sit each cloak on its own gilt-edged velvet stand. The drawer
      // top is at +.319 and the hems land exactly 23 mm above it.
      const front=i<0?1.056:1.098, support=front-(i<0?0:.085)
      put('rod',x,high+.324,support,.504,.01,.504,gold)
      put('rod',x,high+.3355,support,.491,.013,.491,i<0?grape:teal)
      figure(i<0?'huskwing':'sidelong',x,high+.342,front,1.132,i<0?-.161:-.723)
    }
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

// Costume samples in the tower windows. Thornwail grows from a little
// rose hedge. The other end has a guest box from the nightlight range.
function wardrobe({box,put,ball,figure,logo},x,side) {
  const u=x-.443*side,night=side>0
  const trim=night?ice:gold,base=night?glass:aubergine
  box(x,4.027,1.161,2.203,.063,.072,gold)
  for(let j=0;j<3;j++) {
    const v=x+side*(.4+j*.299)
    put('rod',v,3.93,1.162,.031,.192,.031,gold)
    put('spire',v,3.334,1.145,.468,1.077,.545,[grape,sky,rose][j],0,0,-.113*side)
    put('gem',v+.029,3.205,1.361,.098,.153,.09,gold)
  }
  // The day mirror sits flush in the panel, behind the spread of thorns.
  const face=night?.917:.788
  box(u,3.369,night?.859:.775,1.386,1.341,night?.116:.026,base)
  put('rod',u,3.393,face+.036,1.217,.042,1.187,night?grape:blush,half)
  put('rod',u,3.383,face+.064,1.143,.036,1.106,night?sky:ivory,half)
  for(const k of [-1,1]){
    put('rod',u+k*.629,3.375,1.028,.055,1.292,.055,gold)
    ball(u+k*.629,3.941,1.028,.092,trim)
  }
  put('rod',u,2.777,1.168,1.352,.169,.841,base)
  put('rod',u,2.855,1.168,1.368,.031,.844,trim)
  if(night){
    for(const k of [-1,1])for(let i=0;i<4;i++){
      put('gem',u+k*(.448+.069*cos(i*3)),3.056+i*.248,1.086,.094,.168,.084,ice)
    }
    figure('hushkeeper',u,2.875,1.279,1.028,-.481)
    logo('afterlight',u,4.032,1.403,1.113,.334)
  }else{
    // Frame both editions of Thornwail with two curved rose hedges.
    for(const k of [-1,1])for(let i=0;i<3;i++){
      const v=u+k*(.384+.094*i),h=2.935+.097*i
      put('bead',v,h,1.121,.217,.246,.236,i%2?teal:moss,0,0,k*.372)
      ball(v,h+.067,1.214,.101,rose)
      ball(v-.021*k,h+.084,1.252,.042,blush)
    }
    figure('thornwail',u,2.871,1.322,1.018,.478)
    logo('dollhouse',u,4.032,1.403,1.078,.319)
  }
}

// Matching take-home dolls flank the roadster. Slim silhouettes get
// tall windows, with the broader furniture on raised velvet pads.
function manorSets({box,put,figure,label,logo},side) {
  const cast=side<0?['hypnia_lull','mirrorwight','thornwail','settee_snarl','chandelurk']:
    ['valet_sine','hushkeeper','lady_aloft','huskwing','sidelong']
  const turns={mirrorwight:.11,lady_aloft:-.45,sidelong:-.612,thornwail:.287}
  for(const [i,id] of cast.entries()){
    const x=side*2.211+(i-2)*.457,z=1.509-.044*(i%2)
    const wide=['thornwail','settee_snarl','chandelurk'].includes(id)
    const base=i%2?aubergine:ink,c=i%2?blush:sky
    box(x,.61,z-.46,.442,.831,.064,base)
    put('bead',x,.626,z-.422,.393,.68,.044,c)
    for(const k of [-1,1])box(x+k*.21,.613,z-.388,.015,.809,.052,gold)
    box(x,.263,z-.22,.446,.151,.44,base)
    box(x,.951,z-.22,.446,.147,.44,base)
    const y=wide?.434:.364
    // The two reclining poses brace on opposite corners of the pad.
    const reclined=id==='hypnia_lull'
    if(reclined)box(x,(y+.337)/2,z-.215,.426,y-.337,.426,c)
    else put('rod',x,(y+.337)/2,z-.174,.393,y-.337,.389,c)
    logo('dollhouse',x,.952,z+.017,.403,.117)
    label(nameplate(id),x,.266,z+.017,0,.417,.109,base,ivory)
    figure(id,x,y,z-(reclined?.215:.151),wide?.393:.492,turns[id]??-.127*x)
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
      ['044-01','044-02','044-03','044-04','044-09','044-09'],
      ['044-05','044-06','093-01'],
      ['036-04','036-05','036-06','036-07','036-08']
    ]:[
      ['044-12','044-13','044-13','044-12'],
      ['044-10','044-11','093-01'],
      ['036-12','036-13','036-14','036-15','036-12']
    ]
    sets.forEach((row,i)=>stock(api,row,x,.232+i*.825,2.332,.655,1.478,c))
    wardrobe(api,x,side)
    label(side<0?'STAR CAPES':'MOON MASKS',x,2.636,1.613,0,2.264,.348,base,ivory)
    // A fan of folded jewel lancets after Vitreel (Gallery): upright,
    // faceted glass in gold leading, read as glasswork rather than a face.
    for(const k of [-1,1]) {
      const tower=x+1.003*k
      put('rod',tower,5.564,.843,.429,.612,.429,ivory)
      put('spire',tower,6.361,.843,.624,1.047,.624,c)
      ball(tower,6.958,.843,.169,gold)
    }
    for(const [u,h,a,glass] of [[-.66,.7,.34,ice],[-.35,.9,.17,c],[0,1.05,0,blush],[.35,.9,-.17,c],[.66,.7,-.34,ice]]){
      const v=4.38+h/2, z=1.27+(u?0:.04)
      put('gem',x+u,v,z,.4,h+.1,.34,gold,0,0,a)
      put('gem',x+u,v,z+.05,.3,h-.04,.28,glass,0,0,a)
      put('gem',x+u-Math.sin(a)*h*.12,v+Math.cos(a)*h*.12,z+.1,.12,h*.42,.2,pearl,0,0,a)
      // Cross leading, not a central quill, so no lancet reads as a feather.
      for(const t of [-.2,.16]){
        const w=.3*(1-Math.abs(t)*1.6)
        put('rod',x+u-Math.sin(a)*h*t,v+Math.cos(a)*h*t,z+.16,.024,w,.024,gold,0,0,a+half)
      }
    }
    put('spire',x,5.841,.798,2.359,1.101,1.258,base)
    for(let j=-5;j<=5;j++) ball(x+j*.215,5.233,1.614,.082,pearl)
  }
  box(0,.584,.469,6.814,1.115,.615,ink)
  box(0,.093,.817,6.812,.186,1.504,rose)
  for(const side of [-1,1])manorSets(api,side)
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
  api.logo('dollhouse',0,5.987,2.103,4.921,1.458)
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
    // Put the lower trunk behind the curved stock rail. Only step
    // forward to meet the bough above the row of young Sapwells.
    branch(x,1.622,x+.166*k,3.045,.357,.534,.412,bark)
    branch(x+.15*k,2.858,x+.384*k,4.946,.868,.549,.743,bark)
    branch(x+.4*k,4.755,x,6.321,.922,.387,.582,bark)
    branch(x+.197*k,3.837,x+1.552*k,5.67,.925,.32,.565,bark)
    for(let i=-2;i<=2;i++) {
      const xx=x+k*(.725+.376*i), y=6.151+.289*cos(i*1.76+x)
      put('bead',xx,y,1.058,.943,1.118,.775,i%2?moss:leaf)
      put('gem',xx,y+.465,1.232,.354,.666,.326,i%2?sea:lime,0,0,-.42*i)
    }
  }
  // Sapwells gather sap in a warm lantern on the bough. One wick turns
  // back on itself to watch the light ripen below. The bend comes from
  // Lampstalker (Gallery 317), the amber from Resin (735) and the shingled
  // mantle from Fadefrond (380). The young have a shorter, lower arch.
  function sapwell(x,y,z,size,c,n,giant=false) {
    const reach=giant?1:.783, rise=giant?1:.746+.035*cos(n*4.6)
    const part=(type,u,v,t,w,h,d,color,a=0)=>
      put(type,x+u*size*reach,y+v*size*rise,z+t*size,w*size*reach,h*size*rise,d*size*reach,color,0,0,a)
    const puff=(...args)=>part('bulb',...args)
    const facet=(...args)=>part('gem',...args)
    // A ring of grippers fits the curve of the branch. The gold inside
    // the well shines through its split and runs down the middle root.
    part('bead',-.087,.361,0,.952,.638,.658,ink)
    part('bead',-.079,.356,.033,.867,.592,.662,c)
    for(const k of [-1,0,1]){
      const u=-.074+k*.344,v=Math.abs(k)
      puff(u,.128+.033*v,.153-.106*v,.295,.254,.384,c,k*.649)
      if(giant)facet(u-.043*k,.148+.038*v,.343-.113*v,.136,.257,.062,teal,k*.639)
    }
    puff(-.074,.371,.281,.506,.474,.211,aubergine)
    part('bead',-.074,.373,.313,.46,.435,.213,'#ff7037')
    facet(-.074,.345,.423,.293,.395,.108,gold)
    facet(-.079,.347,.472,.133,.23,.059,pearl,.045)
    if(giant){
      for(let j=0;j<7;j++){
        const u=-.42+j*.119
        facet(u,.623-.014*(j-3)**2,.269,.211,.27,.118,j%2?sea:teal,-.237*(j-3))
      }
      for(const k of [-1,1]){
        // Bright streaks in the polished amber and a dark framing edge.
        facet(-.074+k*.185,.362,.407,.049,.133,.025,ivory,.261*k)
        facet(-.074+k*.331,.223,.346,.201,.421,.129,teal,-k*.525)
        facet(-.074+k*.331,.236,.409,.063,.246,.032,ice,-k*.525)
        puff(-.071+k*.306,.339,.315,.059,.059,.047,ivory)
        puff(-.073+k*.257,.254,.331,.044,.044,.041,ivory)
      }
      puff(-.073,.119,.365,.093,.099,.059,gold)
    }
    // An open arch, visibly hollow between the rising stem and the lens.
    const vine=[[-.345,.504],[-.582,.746],[-.62,1.121],[-.455,1.401],
      [-.179,1.501],[.09,1.429],[.171,1.275]]
    for(let i=1;i<vine.length;i++){
      const [x,y]=vine[i-1],[u,v]=vine[i]
      const a=Math.atan2(y-v,x-u)
      const ribbon=(z,w,d,tint)=>part('box',(x+u)/2,(y+v)/2,z,Math.hypot(x-u,y-v)+w*.424,w,d,tint,a)
      ribbon(-.016,.164,.215,ink)
      ribbon(.061,.112,.119,c)
      if(giant)ribbon(.131,.032,.033,sea)
      if(giant&&i%2===1){
        puff(u,v,.059,.176,.178,.172,teal)
        puff(u,v,.144,.075,.078,.054,gold)
        facet(u-.114,v+.034,.054,.157,.359,.148,sea,1.141)
        facet(u-.123,v+.037,.128,.055,.245,.057,ice,1.141)
      }
    }
    // The gaze follows the seed. A dark shade and the bright opening
    // inside it are visible from the shelf and from below the bough.
    const dx=.13+.036*sin(4.6*n)
    part('bead',dx,.997,.127,.676,.667,.523,ink,.172)
    part('bead',dx-.027,.966,.201,.56,.518,.462,gold,.172)
    puff(dx-.049,.959,.357,.453,.416,.252,ivory)
    puff(dx-.079,.935,.431,.275,.287,.162,ink)
    facet(dx-.101,.914,.504,.103,.218,.05,ice,-.229)
    if(giant){
      // Seven facets under the lit shade focus the lens on the reservoir.
      for(let i=-3;i<=3;i++){
        const a=i*.413
        facet(dx-.034+.267*sin(a),.971-.25*cos(a),.323,.076,.121,.047,
          i%2?sea:gold,a)
      }
    }
    puff(dx-.029,1.005,.499,.066,.066,.04,pearl)
    part('bead',dx+.022,1.223,.09,.813,.317,.647,c,.151)
    for(let k=-1;k<=1;k++){
      facet(dx+.251*k,1.227+.028*k,.379-.045*Math.abs(k),.305,.265,.153,c,.047-.268*k)
      if(giant)facet(dx+.251*k,1.234+.028*k,.452-.045*Math.abs(k),.107,.141,.042,ice,-.268*k)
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
    // A moss bolster lifts even the shortest roots above the wavy lip.
    put('bead',x,1.804,front(x)-.229,.561,.299,.491,i%2?moss:teal)
    sapwell(x,1.945,front(x)-.222,.498+.056*cos(i*7.67),[lime,sea,sky,grape,rose,blush][Math.floor((i+9)/3)%6],i)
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
  sapwell(-3.263,3.451,1.862,2.338,lime,1,true)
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
    // Brace the low level from the rear so the props can be seen.
    branch(x0,y-.716,x0+.904,y,y<3?.597:1.502,.155,.337,bark)
    for(const [x,w,c,cap] of houses) cottage(x,y+.081,1.544,w,c,cap)
    for(let x=x0+.118;x<x1;x+=.419) {
      put('gem',x,y-.111,2.119,.227,.288,.115,sea,0,0,.534*sin(13*x))
      ball(x+.111,y-.068,2.188,.077,pearl)
    }
  }
  sapwell(3.433,2.886,1.749,.871,sky,2)
  sapwell(2.744,4.249,1.716,.868,rose,3)
  box(.145,3.916,2.497,3.212,.723,.218,bark)
  box(.145,3.916,2.612,3.074,.598,.046,glass)
  api.logo('village',.145,3.966,2.694,3.735,1.186)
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
