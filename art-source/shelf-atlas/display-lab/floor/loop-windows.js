// Seven open-front toy tableaux on the Loop. The cutouts supply only a
// back plane, so each little world has its own liner, scenery and stage.
const {cos,sin,PI}=Math
const sides=[-1,1],ink='#111432',milk='#fff0cc',gold='#ffc42c',red='#f63e32'
const sky='#4de7ef',berry='#f72982',blue='#1944ac',violet='#6831b8'

function scene({w,h,put,box},ground){
  box(0,h/2,.031,w-.004,h-.004,.038,ground)
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,PI/2)
  const oval=(x,y,z,w,h,d,c,a=0)=>put('bead',x,y,z,w,h,d,c,0,0,a)
  const drum=(x,y,z,w,h,d,c)=>put('rod',x,y,z,w,h,d,c)
  const stroke=(x,y,u,v,z,t,d,c)=>box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),t,d,c,0,0,Math.atan2(v-y,u-x))
  function star(x,y,z,r,c){
    put('gem',x,y,z,r*.31,r,.038,c)
    put('gem',x,y,z+.003,r*.79,r*.28,.037,c)
  }
  function base(y,c,trim){
    box(0,y*.5,.328,w-.012,y,.55,c)
    box(0,y*.69,.606,w-.025,.024,.014,trim)
  }
  return {disc,oval,drum,stroke,star,base}
}

// 033 • Bit Parade • Pocket pet. The egg and its three push-buttons
// follow the tiny virtual pet in the player's hand in 060.
export function bitWindow(kit){
  const {box,ball,figure,logo}=kit
  const {disc,oval,star,base}=scene(kit,'#29124d')
  const lilac='#be7cff',aqua='#57ffc6'
  base(.099,violet,sky)
  for(const s of sides){
    box(s*.691,.857,.071,.038,1.466,.026,violet)
    for(let i=0;i<3;i++)box(s*.69,1.34+i*.071,.097,.081,.035,.021,i===2?sky:berry)
  }
  // Shell, rim, recessed blue display and the warm pink feet of the pet.
  disc(0,.667,.115,1.196,.123,berry)
  disc(0,.686,.157,1.164,.064,lilac)
  disc(0,.708,.183,1.026,.036,sky)
  box(0,.687,.194,.946,.653,.045,'#342486')
  box(0,.687,.215,.887,.605,.019,ink)
  for(const s of sides){
    box(s*.439,.692,.232,.024,.553,.024,aqua)
    oval(s*.324,.159,.303,.242,.127,.334,berry)
    for(const i of [-1,0,1])ball(s*.517,.687+i*.113,.203,.043,i?milk:aqua)
  }
  box(0,.381,.356,.875,.044,.391,sky)
  figure('twitchbit',0,.403,.419,.677,.32)
  for(const [x,y] of [[-.346,.5],[.341,.561],[-.293,.915]])star(x,y,.257,.092,milk)
  // Stepped heart in the little window above the ears.
  for(const s of sides)box(s*.046,1.126,.216,.069,.053,.03,berry)
  for(let i=0;i<3;i++)box(0,1.086-i*.035,.217,.205-i*.062,.036,.033,berry)
  for(const i of [-1,0,1]){
    const x=i*.176,y=.225+i*i*.029
    disc(x,y,.218,.145,.057,ink)
    oval(x,y,.255,.118,.117,.085,[berry,gold,aqua][i+1])
    ball(x-.018,y+.028,.292,.021,milk)
  }
  logo('bit',0,1.431,.459,1.269,.404)
}

// 034 • Pocket Pixels • Coin chase. Miniature arcade games in 030,
// recast as one wide handheld with a sculpted level inside the screen.
export function pixelsWindow(kit){
  const {box,ball,figure,logo}=kit
  const {disc,oval,star,base}=scene(kit,'#291053')
  const shell='#138ccd',mint='#7affc6',black='#110d2c'
  base(.118,blue,berry)
  box(0,.631,.136,1.643,1.072,.163,shell)
  for(const s of sides){
    oval(s*.775,.63,.243,.399,1.067,.389,sky)
    box(s*.769,.636,.232,.333,.802,.323,shell)
  }
  box(0,.645,.196,1.267,.974,.206,ink)
  box(0,.654,.287,1.201,.896,.059,berry)
  box(0,.654,.309,1.164,.853,.03,black)
  for(let j=0;j<3;j++){
    const x=-.419+.133*j,y=.87+j*.061
    disc(x,y,.346,.102,.032,'#ed8312')
    disc(x,y,.367,.076,.021,gold)
    box(x,y,.381,.022,.056,.014,milk)
  }
  for(const [x,y] of [[-.167,.642],[.431,.979],[.047,.917],[-.49,.502]])star(x,y,.362,.084,sky)
  // The lower platform springs up to the coins. The splat guards
  // the last jump from the step on the right.
  for(const [x,y,w] of [[-.39,.253,.373],[-.115,.295,.173],[.279,.341,.612]]){
    box(x,(y+.175)*.5,.439,w,y-.175,.291,blue)
    box(x,y-.017,.449,w,.034,.298,mint)
  }
  const launch=-.37
  box(launch,.281,.431,.278,.056,.184,berry)
  for(let i=0;i<4;i++){
    const s=i%2?-1:1
    box(launch,.328+i*.046,.433,.195,.024,.033,mint,0,0,.247*s)
  }
  box(launch,.492,.434,.297,.052,.176,berry)
  box(launch,.53,.432,.295,.024,.175,gold)
  // Stepped arrow at the top of the jump in the same chunky pixel
  // grid as the cabinet buttons. Leave a quiet gap below the coin row.
  for(const [j,w] of [3,3,7,5,3,1].entries())
    box(launch,.601+j*.037,.449,w*.035,.038,.063,j<2?sky:mint)
  figure('chrome_splat',.212,.341,.472,.54,-.25)
  // Recessed D-pad, two action keys and a short speaker grille.
  disc(-.781,.677,.401,.307,.042,blue)
  for(const a of [0,PI/2])box(-.781,.677,.449,.251,.081,.066,black,0,0,a)
  disc(-.781,.677,.486,.062,.023,'#494e86')
  for(const s of sides){
    disc(.781+s*.065,.695+s*.079,.415,.158,.065,black)
    disc(.781+s*.065,.695+s*.079,.462,.119,.069,s<0?berry:gold)
    ball(.757+s*.065,.717+s*.079,.496,.021,milk)
    for(let i=0;i<4;i++)box(s*.765,.317+i*.043,.4,.135,.018,.034,blue,0,0,-.17)
  }
  logo('pixels',0,1.404,.468,1.628,.437)
}

// 035 • Hero Hall • Brainstorm. A two-storey comic panel inspired by
// 079's foil figures. The lower hero is charging the professor's tower.
export function heroesWindow(kit){
  const {box,put,ball,figure,logo}=kit
  const {disc,drum,stroke,base}=scene(kit,'#191452')
  const violetFlash='#ee7dff',night='#302580'
  base(.481,ink,gold)
  box(0,.243,.589,1.446,.429,.031,blue)
  logo('heroes',0,.24,.611,1.285,.444)
  // A ribbed copper riser gives the villain a high perch.
  const x=.336
  drum(x,.612,.347,.545,.262,.447,night)
  for(let i=0;i<3;i++)drum(x,.514+i*.081,.347,.565,.032,.472,i===1?red:gold)
  drum(x,.741,.337,.584,.059,.499,sky)
  for(const [z,d,c] of [[.068,.745,violet],[.085,.694,violetFlash],[.101,.64,night],
    [.119,.526,sky],[.135,.469,blue]])disc(x,1.447,z,d,.022,c)
  for(const s of sides){
    const u=s*.679
    box(u,.872,.122,.052,.746,.106,blue)
    for(let i=0;i<3;i++)box(u,.959+i*.093,.16,.098,.038,.119,sky)
    ball(u,1.258,.127,.101,violetFlash)
  }
  const thunder=[[-.677,1.262],[-.461,1.513],[-.5,1.379],[-.239,1.713],[-.251,1.554],[.059,1.712]]
  for(let i=1;i<thunder.length;i++)stroke(...thunder[i-1],...thunder[i],.114,.051,.036,gold)
  for(let i=0;i<4;i++){
    const u=-.611+i*.109
    stroke(u,.562,u+.222,.925+i*.093,.102,.052,.041,i%2?red:blue)
  }
  put('rod',-.304,.516,.362,.695,.07,.427,red)
  figure('jet_knuckle',-.287,.551,.362,.912,-.36)
  figure('cerebrax_3d',x,.771,.366,1.048,-.46)
}

// 036 • Tiny Titans • Power punch. Take the impact star and striped
// bouncing ball from 079 and make a speed bag with a sliding score dial.
export function titansWindow(kit){
  const {box,put,ball,figure,logo}=kit
  const {disc,oval,drum,stroke,base}=scene(kit,'#0e2e76')
  const lemon='#ffe24d',chili='#e62318'
  base(.123,ink,red)
  for(let i=0;i<11;i++){
    const a=i*PI*2/11,u=-.163+.326*cos(a),y=.621+.291*sin(a)
    put('gem',u,y,.081,.284,.439,.043,i%2?chili:'#ff7417',0,0,a-PI/2)
  }
  disc(-.163,.626,.104,.815,.022,lemon)
  disc(-.163,.626,.118,.678,.012,gold)
  drum(-.136,.157,.332,1.162,.069,.48,blue)
  drum(-.136,.204,.332,1.125,.03,.466,sky)
  figure('knuckle_vesper',-.203,.219,.421,.986,.18)
  // The post and hinge sit behind the bag. Its brass pointer is at the top.
  box(.695,.603,.222,.135,.978,.166,ink)
  box(.695,.596,.311,.088,.866,.02,blue)
  for(let i=0;i<8;i++)box(.694,.227+.103*i,.331,i%2?.046:.074,.044,.026,i===7?red:lemon)
  box(.605,1.042,.342,.395,.074,.416,red)
  drum(.496,.95,.404,.059,.156,.062,ink)
  oval(.496,.798,.404,.255,.337,.249,chili)
  oval(.496,.733,.404,.317,.295,.313,red)
  drum(.496,.722,.404,.33,.091,.33,milk)
  drum(.496,.722,.404,.336,.047,.336,blue)
  ball(.448,.826,.533,.042,milk)
  for(const i of [-1,0,1])stroke(.316,.748+i*.048,.257,.769+i*.106,.557,.029,.027,milk)
  logo('titans',0,1.265,.487,1.257,.39)
}

// 037 • Adventure Club • Explorer's compass. In the lantern-lit pines
// of 029, the mapmaker sets a course with a giant brass pocket compass.
export function adventureWindow(kit){
  const {box,put,ball,figure,logo}=kit
  const {disc,drum,base}=scene(kit,'#173c3a')
  const brass='#d78329',fern='#2e974d',pine='#1a6758',lemon='#ffeb72'
  base(.145,'#783629',gold)
  const x=-.251,y=.736
  box(x,1.251,.109,.111,.168,.084,brass)
  disc(x,1.297,.108,.19,.068,gold)
  disc(x,1.297,.148,.117,.021,pine)
  for(const [z,d,c] of [[.083,1.084,brass],[.123,1.035,gold],[.156,.971,milk],[.181,.897,pine]])
    disc(x,y,z,d,.047,c)
  for(let i=0;i<16;i++){
    const a=i*PI/8
    box(x+.394*sin(a),y+.394*cos(a),.213,.027,i%4?.066:.117,.019,i%4?milk:gold,0,0,-a)
  }
  for(const s of sides){
    const a=.68*s
    put('gem',x+.166*s*sin(.68),y+.166*s*cos(.68),.261,.16,.481,.088,s===1?red:milk,0,0,-.68)
    put('gem',x-.105*s*cos(.68),y+.105*s*sin(.68),.226,.096,.263,.051,a>0?lemon:brass,0,0,.891)
  }
  disc(x,y,.31,.135,.089,gold)
  ball(x,y,.365,.078,milk)
  function fir(u,v,h,width,c){
    drum(u,.218,v,.053,.143,.05,brass)
    for(let i=0;i<3;i++)put('spire',u,.238+h*(.195+i*.222),v,width*(1-i*.19),h*.574,width*(1-i*.19),i===1?fern:c)
  }
  fir(-.698,.377,.451,.314,pine)
  fir(-.491,.444,.258,.218,'#95cc39')
  fir(.708,.244,.986,.306,pine)
  drum(.342,.193,.366,.632,.098,.439,brass)
  drum(.342,.251,.366,.604,.021,.414,lemon)
  figure('meridian_ask',.357,.262,.397,1.097,.1)
  logo('adventure',0,1.584,.459,1.415,.494)
}

// A breakaway tower in Smoulderjaw's path. Press the orange tab at
// street level and its upper storeys tip away on the exposed brass hinge.
// The stacked windows line up again when the roof clicks into place.
function tipTower({box,ball},{drum,disc,stroke}){
  const x=-.897,y=.41,a=.536,c=cos(a),s=sin(a)
  const sea='#00abc0',foam='#a6fff7',navy='#184074',tangerine='#ff6631'
  drum(-.782,.164,.365,.523,.116,.462,'#28b69a')
  drum(-.782,.206,.365,.555,.031,.471,milk)
  for(const upper of [false,true]){
    const u=(h,k)=>x+(upper?c*h-s*k:h)
    const v=(h,k)=>y+(upper?s*h+c*k:-k)
    const piece=(h,k,z,w,H,d,t)=>box(u(h,k),v(h,k),z,w,H,d,t,0,0,upper?a:0)
    piece(.129,.098,.346,.247,.157,.244,navy)
    for(let j=0;j<3;j++)for(let i=0;i<2;i++){
      piece(.059+j*.07,.072+i*.06,.471,.042,.034,.016,(j+i)%2?gold:foam)
      piece(.013,.073+i*.06,.276+j*.07,.027,.032,.041,j%2?milk:gold)
    }
    piece(.129,.021,.351,.296,.041,.285,sea)
    piece(.129,.169,.351,.294,.037,.277,sea)
    piece(.129,.041,.494,.293,.016,.017,foam)
    if(upper){
      piece(.129,.205,.351,.227,.044,.208,foam)
      piece(.129,.234,.354,.162,.029,.16,tangerine)
      piece(.129,.283,.405,.024,.081,.032,ink)
      ball(u(.129,.326),v(.129,.326),.405,.047,gold)
    }
  }
  for(const [d,z,t] of [[.127,.439,ink],[.096,.496,gold],[.054,.53,navy]])
    disc(x,y,z,d,.066,t)
  box(x,y,.566,.042,.014,.013,milk,0,0,a)
  box(x+.128,.184,.567,.128,.056,.054,ink)
  box(x+.128,.184,.595,.096,.042,.034,tangerine)
  // A burst of light through the opening, just clear of the hot claws.
  for(let j=-1;j<=1;j++){
    const b=a*.53+j*.174
    stroke(x+.25*cos(b),y+.25*sin(b),x+.322*cos(b),y+.322*sin(b),.513,.017,.021,j?tangerine:gold)
  }
}

// 038 • Vinyl Vault • Monster city. The oversized character at the end
// of the street in 043 becomes a pair of monsters toppling the skyline.
export function vinylWindow(kit){
  const {box,figure,logo}=kit
  const city=scene(kit,'#0a4f56')
  const {disc,drum,base}=city
  const tomato='#e72c2c',jade='#28b69a',orange='#ff8026'
  base(.106,tomato,gold)
  disc(.616,.79,.068,.855,.033,orange)
  disc(.616,.79,.086,.776,.022,'#ffd14a')
  for(let j=0;j<3;j++)box(.616,.571+j*.078,.102,.714+.045*j,.032,.012,orange)
  for(const [i,h] of [.534,.333,.487,.634,.468,.672,.425,.747].entries()){
    const x=-.917+i*.259
    box(x,.116+h/2,.12,.235,h,.026,i%2?ink:'#1b3265')
    if(i%2)box(x,.146+h,.119,.027,.112,.029,ink)
    for(let j=0;j<3;j++)box(x+(j%2?.04:-.04),h+.052-j*.069,.139,.055,.036,.014,i%2?gold:sky)
  }
  tipTower(kit,city)
  for(const [id,x,size,y,z,a] of [
    ['smoulderjaw',-.143,.691,.149,.39,-.27],
    ['zippermaw',.589,.79,.23,.377,-.12]
  ]){
    const w=.744
    drum(x,(y+.105)/2,.365,w,y-.105,.462,jade)
    drum(x,y-.016,.365,w+.032,.031,.471,milk)
    figure(id,x,y,z,size,a)
  }
  logo('vinyl',-.409,.98,.452,1.193,.363)
}

// 039 • Odd Squad • Bubble trouble. The display flask and lime goo
// of 020 become a bubble trumpet with a dipping wand in the top chamber.
export function oddWindow(kit){
  const {box,put,ball,figure,logo}=kit
  const {oval,drum,base,stroke}=scene(kit,'#411270')
  const plum='#881999',lime='#bbef20',orange='#ff7a16',pool='#096776'
  base(.161,plum,lime)
  // The lower end of the tube disappears into the bubbling pump.
  box(.514,.496,.241,.172,.707,.209,pool)
  box(.495,.517,.358,.059,.706,.051,sky)
  for(let i=0;i<3;i++)drum(.514,.269+i*.252,.258,.248,.068,.294,orange)
  // Extend the bright rim beneath the trumpet player's fingertips.
  drum(-.188,.205,.35,.983,.089,.597,berry)
  drum(-.188,.259,.35,.953,.024,.579,lime)
  figure('rimebellow',-.284,.271,.362,.602,.438)
  for(const [u,h,d] of [[.157,.575,.102],[.261,.694,.15],[.149,.783,.082],[.348,.84,.069],[-.551,.687,.089]]){
    ball(u,h,.478,d,h>.7?lime:sky)
    ball(u-d*.16,h+d*.21,.478+d*.419,d*.221,milk)
  }
  // Twin glass rails leave an open view through the flask. A stream
  // of bright drops catches on the inside of the shoulders.
  const x=.071
  drum(x,.929,.322,1.272,.152,.553,berry)
  drum(x,.999,.322,1.206,.045,.553,lime)
  box(x,1.311,.067,1.1,.612,.03,pool)
  box(x,1.632,.077,.72,.195,.04,pool)
  for(const s of sides){
    const u=x+s*.536
    box(u,1.305,.219,.066,.604,.107,sky)
    stroke(u,1.581,x+s*.232,1.798,.221,.072,.099,sky)
    box(u-.024,1.27,.279,.018,.354,.018,milk)
    for(let i=0;i<3;i++)oval(x+s*(.329+.047*i),1.564-i*.164,.232,.121,.255-i*.038,.079,i===1?sky:lime)
  }
  drum(x,1.764,.28,.48,.109,.387,pool)
  drum(x,1.831,.306,.585,.064,.422,orange)
  drum(x,1.908,.293,.454,.094,.401,berry)
  // The handle is tipped toward the pump. The striped film bows
  // through the brass hoop, catching a broad white reflection.
  drum(x+.141,1.056,.33,.223,.069,.169,ink)
  stroke(x+.14,1.072,x+.036,1.247,.336,.07,.078,orange)
  const u=x-.049,y=1.421
  for(let i=0;i<12;i++){
    const a=i*PI/6,b=a+PI/6
    stroke(u+.239*cos(a),y+.239*sin(a),u+.239*cos(b),y+.239*sin(b),
      .338,.052,.068,gold)
  }
  oval(u,y,.341,.448,.448,.235,sky)
  oval(u,y+.01,.385,.397,.391,.184,violet)
  oval(u,y+.056,.42,.382,.304,.142,berry)
  oval(u,y+.091,.441,.316,.217,.112,sky)
  oval(u-.095,y+.126,.499,.145,.061,.023,milk,.616)
  ball(u+.119,y-.082,.476,.048,milk)
  for(const [u,y,d] of [[-.543,1.72,.146],[-.35,1.876,.109],[.588,1.745,.134],[.481,1.896,.076]]){
    oval(u,y,.337,d,d,d,sky)
    ball(u-d*.216,y+d*.231,.337+d*.38,d*.222,milk)
  }
  logo('odd',0,2.216,.44,1.402,.443)
}
