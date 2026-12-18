// Sky Forge. The mining kits from 002 sit under the foundry, while the
// castings ride down from a kiln built into the side of the volcano.
const {PI,sin,cos}=Math
const iron='#13172d',petrol='#0d4057',blue='#246989',steel='#91afbc'
const rust='#893720',copper='#df702d',red='#f43018',orange='#ff780b',gold='#ffbd22',cream='#fff3a0'

function build({box,put,ball,art,figure,logo,label}){
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,PI/2)
  const post=(x,y,z,d,h,c)=>put('rod',x,y,z,d,h,d,c)
  const hot=(x,y,z,w,h,d,c,a=0)=>put('bulb',x,y,z,w,h,d,c,0,0,a)
  const stone=(x,y,z,w,h,d,c,a)=>put('gem',x,y,z,w,h,d,c,0,0,a)
  function deck(x,top,w,v,h){
    box(x,top-h/2,v/2+.016,w,h,v-.032,petrol)
    box(x,top-.02,v+.006,w,.035,.022,copper)
    box(x,top-h+.015,v+.006,w,.03,.021,iron)
  }
  function kit(x,y,v,w,h,id){
    box(x,y+h/2,v-.206,w,h,.405,iron)
    art('002-0'+id,x,y+h/2,v,0,w-.018,h-.013)
    box(x,y-.048,v+.051,.14,.037,.012,cream)
  }

  // Cast-iron flanges and copper rivets on the drive wheels.
  function wheel(x,y,z,d){
    for(const [v,r,c] of [[0,1,iron],[.032,.871,copper],[.063,.754,petrol],[.081,.311,steel]])
      disc(x,y,z+v,d*r,.059,c)
    for(let i=0;i<6;i++)ball(x+.299*d*cos(i*PI/3),y+.299*d*sin(i*PI/3),z+.099,.077*d,gold)
  }
  // The press stamps the three curling flames on Rook Emberfang's
  // raised hand (Gallery 65). The cooled casting on the belt shows
  // the same relief in reverse. Hot at the roots, pale at the points.
  function firemark(x,y,z,s,casting){
    const flip=casting?-1:1
    for(let k=-1;k<=1;k++){
      const v=y-s*.028*Math.abs(k),u=x+s*k*.079*flip
      stone(u,v,z,.077*s,.157*s,.037*s,casting?gold:iron,-flip*.208)
      stone(u+flip*.028*s,v+.078*s,z,.055*s,.143*s,.035*s,casting?cream:copper,-flip*.648)
      hot(u-.004*flip*s,v-.016*s,z+.02*s,.034*s,.073*s,.018*s,casting?cream:orange,-flip*.147)
    }
  }
  function press(x){
    post(x,1.593,1.04,.506,.074,iron)
    post(x,1.642,1.04,.407,.032,copper)
    box(x,1.705,1.064,.371,.089,.317,steel)
    box(x,1.762,1.059,.29,.033,.259,iron)
    hot(x,1.787,1.073,.223,.051,.176,gold)
    for(const k of [-1,1]){
      post(x+k*.171,1.929,.937,.046,.589,steel)
      for(const y of [1.886,2.136])post(x+k*.171,y,.937,.083,.071,copper)
    }
    post(x,1.962,1.062,.077,.256,iron)
    box(x,1.842,1.064,.234,.061,.193,copper)
    box(x,2.189,.988,.441,.103,.331,petrol)
    // The flywheel drives the ram below it through a small eccentric.
    for(const [d,z,c] of [[.406,1.127,iron],[.353,1.171,copper],[.309,1.207,gold]])
      disc(x,2.132,z,d,.058,c)
    firemark(x,2.096,1.248,.844,false)
    // Offset the crank above the relief, where the handle stays visible
    // without passing over the central flame from the cart sightline.
    box(x-.121,2.302,1.279,.199,.035,.03,steel,0,0,-.693)
    disc(x-.043,2.239,1.262,.063,.079,iron)
    disc(x-.199,2.365,1.319,.067,.128,red)
  }
  function die(x,y,z){
    // The braces hold the open mould facing the aisle.
    for(const k of [-1,1]){
      box(x+k*.144,y+.099,z-.032,.062,.242,.071,petrol,-.616)
      box(x+k*.144,y+.033,z,.075,.064,.409,copper)
    }
    const u=y+.219
    for(const [d,v,c] of [[.418,.072,iron],[.378,.116,steel],[.327,.145,petrol]])
      disc(x,u,z+v,d,.054,c)
    firemark(x,u-.033,z+.189,1,true)
    for(let i=0;i<6;i++){
      const a=i*PI/3
      ball(x+.18*sin(a),u+.18*cos(a),z+.145,.029,cream)
    }
    for(let i=0;i<3;i++)put('bead',x-.048+.041*sin(3*i),y+.434+i*.067,z+.02,.089+i*.019,.109,.09,steel)
  }
  // The left end starts beyond the Glacier Pass shelves that return
  // around the corner. Keep the pour visible past the engine overhead.
  box(.266,1.777,.043,5.589,3.526,.074,iron)
  deck(.265,.161,5.617,1.393,.161)
  // Four individual figure trays echo the blisters from 043 beneath
  // the oversized foundry scene.
  deck(-1.152,.762,2.756,1.394,.095)
  deck(-1.152,1.556,2.758,1.407,.183)
  for(let j=0;j<5;j++)kit(-2.244+j*.546,.165,1.347,.532,.492,[3,4,2,5,3][j])
  const crew=['arc_welder','ash_cartographer_3d','scrollforge','magma_ladler']
  for(const [i,id] of crew.entries()){
    const x=-2.178+.684*i,c=i%2?rust:blue
    box(x,1.064,.653,.667,.594,.094,c)
    disc(x,1.065,.728,.557,.054,iron)
    box(x,.803,1.021,.668,.079,.701,petrol)
    for(const s of [-1,1]){
      box(x+s*.309,.976,1.018,.048,.407,.687,c)
      box(x+s*.309,1.173,1.017,.053,.031,.689,gold)
    }
    box(x,.872,1.375,.667,.172,.039,iron)
    logo('forge',x,.871,1.401,.547,.154)
    figure(id,x,.843,1.053,.504,.116-i*.058)
  }
  label('FOUNDRY  CREW',-1.152,1.454,1.427,0,1.644,.152,petrol,cream)
  for(const s of [-1,1])for(let i=0;i<3;i++)
    box(-1.152+s*(.923+i*.151),1.464,1.418,.079,.123,.018,gold,0,0,-s*.48)

  // The long row breaks into a stair of boxed tunnel machines under
  // the belt. Each cart has level feet even on the sloping track.
  for(let j=0;j<3;j++)kit(1.532+j*.601,.165,1.344,.586,.467,[2,3,4][j])
  deck(2.128,.727,1.821,1.39,.082)
  kit(2.727,.731,1.343,.597,.469,5)
  deck(2.727,1.304,.638,1.389,.085)
  // A recessed hoist behind the belt carries the two projecting stages.
  for(const x of [.491,1.279,2.067,2.855]){
    box(x,1.267,.194,.128,2.212,.18,blue)
    box(x,1.267,.299,.047,2.212,.034,steel)
  }
  for(const y of [.868,1.554,2.207]){
    box(1.673,y,.319,2.491,.089,.066,petrol)
    for(const x of [.491,1.279,2.067,2.855])ball(x,y,.366,.052,copper)
  }
  wheel(1.268,1.836,.427,.796)
  wheel(.569,1.516,.435,.504)
  wheel(1.918,1.451,.454,.489)
  const incline=.542,angle=Math.atan(incline),track=x=>.46+(x-.484)*incline
  const belt=(width,z,h,d,c,dy=0)=>box(1.711,track(1.711)+dy,z,width,h,d,c,0,0,angle)
  belt(2.848,.835,.189,.959,iron)
  belt(2.843,1.333,.171,.087,petrol)
  belt(2.839,1.385,.031,.027,gold,.062)
  for(let i=0;i<=16;i++){
    const x=.495+.152*i
    disc(x,track(x),1.388,.119,.044,i%2?steel:copper)
    disc(x,track(x),1.413,.047,.025,iron)
  }
  const products=[null,'kilnmouth','smogtusk','kindlejaw']
  for(const [i,id] of products.entries()){
    const x=.861+i*.565,y=track(x)+.258,v=1.007
    for(const k of [-1,1]){
      const a=x+k*.175,h=y-track(a)-.106
      box(a,y-h/2,v,.071,h,.526,copper)
    }
    box(x,y-.035,v,.507,.069,.571,steel)
    box(x,y-.049,1.307,.513,.103,.041,iron)
    hot(x,y-.044,1.337,.313,.026,.018,i%2?orange:cream)
    if(id)figure(id,x,y,v,.449,-.28+i*.059)
    else die(x,y,v)
  }
  // Fresh ingots tip into an open bin below the last roller.
  box(.727,.253,1.005,.947,.184,.749,petrol)
  for(let j=0;j<7;j++){
    const x=.402+(j%4)*.197,h=.363+.075*Math.floor(j/4)
    box(x,h,1.193-j*.046,.179,.089,.287,j%2?copper:gold,0,j*.65,.293*sin(j))
  }
  box(.729,.296,1.395,.971,.212,.057,blue)
  logo('forge',.728,.301,1.428,.693,.208)
  for(const x of [.273,1.182])box(x,.333,1.02,.061,.335,.757,copper)

  // Banded chimneys, a brass valve on the left and a pressure gauge
  // in the opening between the ladle and the volcano.
  for(const [x,h] of [[-2.394,3.548],[-2.158,3.884],[.316,3.186]]){
    post(x,(1.556+h)/2,.288,.181,h-1.556,blue)
    for(let i=0;i<4;i++)post(x,h-.077-i*.386,.288,.215,.078,copper)
    post(x,h,.288,.256,.132,steel)
    hot(x,h+.104,.288,.113,.207,.113,orange)
  }
  for(let i=0;i<4;i++){
    box(-2.292,1.828+i*.379,.534,.464,.068,.153,steel)
    ball(-2.448,1.828+i*.379,.621,.043,gold)
  }
  wheel(-2.269,2.828,.681,.514)
  for(const [d,z,c] of [[.647,.401,copper],[.563,.453,iron],[.478,.497,cream]])disc(.316,3.134,z,d,.081,c)
  for(let i=-4;i<=4;i++){
    const a=i*.373
    box(.316+.186*sin(a),3.134+.186*cos(a),.551,.019,.055,.021,i>2?red:petrol,0,0,-a)
  }
  box(.379,3.182,.576,.028,.202,.029,red,0,0,-.926)
  ball(.316,3.134,.608,.061,iron)
  // The cast already contains the beginning of the pour. Carry it from
  // the last droplet at the lip into the bright oval of the casting pot.
  put('rod',-1.344,1.586,.806,1.493,.06,1.188,steel)
  figure('magma_ladler',-1.109,1.616,.772,1.74,.255)
  const pot=-.261
  put('spire',pot,1.648,1.144,.559,.164,.526,iron)
  post(pot,1.713,1.144,.237,.163,steel)
  put('spire',pot,1.819,1.144,.535,.196,.528,petrol,PI)
  for(const [y,d,c] of [[1.874,.538,copper],[1.932,.59,iron],[1.967,.506,orange]])
    post(pot,y,1.144,d,.064,c)
  hot(pot,1.998,1.144,.443,.083,.438,gold)
  hot(pot,2.339,1.155,.098,.751,.091,orange)
  hot(pot+.012,2.335,1.191,.042,.686,.032,cream)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    hot(pot+.181*cos(a),2.059+.143*sin(i*3.8)**2,1.124+.176*sin(a),
      .044,.077+.046*cos(i*4.27),.046,i%2?gold:cream,-.627*cos(a))
  }
  press(-2.272)

  // The furnace throat is a ring of wedge blocks. A bronze chimney
  // creature stands on the sill above the descending belt.
  const peak=1.925
  // Recess the underside above Kindlejaw without lifting the upper deck.
  box(1.85,2.365,.569,2.406,.125,1.083,petrol)
  deck(peak,2.449,2.219,1.399,.135)
  label('FURNACE  BEASTS',peak,2.374,1.422,0,1.376,.106,petrol,cream)
  for(let i=-3;i<=3;i++){
    const x=peak+.275*i,top=4.239-.246*Math.abs(i)+.086*sin(i*4)
    put('spire',x,(2.211+top)/2,.362,.674,top-2.211,.518,i%2?rust:blue)
    stone(x,top-.427,.544,.563,1.059,.449,i%2?iron:petrol,i*.113)
    hot(x,top-.224,.653,.059,.626,.068,i%2?orange:gold,-.189*i)
  }
  for(const [d,z,c] of [[1.79,.699,rust],[1.536,.751,orange],[1.371,.783,iron]]){
    disc(peak,2.883,z,d,.091,c)
    box(peak,2.66,z,d,.454,.095,c)
  }
  for(let i=0;i<=12;i++){
    const a=i*PI/12,x=peak+.851*cos(a),y=2.883+.851*sin(a)
    box(x,y,.816,.291,.217,.223,i%2?petrol:blue,0,0,a)
    ball(x,y,.932,.069,i%2?gold:copper)
  }
  for(const s of [-1,1])for(let i=0;i<2;i++)
    box(peak+s*.851,2.55+i*.207,.819,.303,.197,.246,i?petrol:blue)
  figure('kiln_cantor_3d',peak,2.449,1.137,1.058,-.109)
  // A narrow side platform juts past the rock. The knight's brazier and
  // the sparks leaping from the summit repeat the flame in the wordmark.
  for(const x of [.285,.669]){
    post(x,1.948,.399,.101,.896,copper)
    box(x,2.204,.684,.087,.086,.852,steel,-.456)
  }
  deck(.488,2.501,.732,1.263,.109)
  figure('brazier_knight_3d',.49,2.503,.968,.789,-.174)
  hot(peak,4.094,.484,.786,.191,.512,red)
  hot(peak,4.154,.502,.565,.126,.398,gold)
  for(let i=-4;i<=4;i++){
    const y=4.241+.312*cos(i*.43)**2
    hot(peak+i*.169,y,.52,.063,.116+.061*cos(i*4),.059,i%2?gold:orange,-i*.23)
  }
  // The summit is stepped, so the narrow rim of the arched furnace
  // can pass below Rook's sash. A brass bracket supports the launch rail.
  for(const u of [2.352,2.814]){
    box(u,3.546,.646,.104,.684,.098,petrol,.684)
    ball(u,3.802,.907,.077,gold)
  }
  box(2.56,3.839,.859,.889,.083,.59,blue)
  box(2.56,3.858,1.158,.896,.04,.041,gold)
  figure('cinder_imp',2.586,3.881,1.015,.753,-.188)
  logo('forge',-.354,4.046,1.204,3.516,1.121)
}

export const forgeWall={name:'Sky Forge',key:'forge',ref:2,dept:13,level:0,x:25.6,z:45.98,width:6.18,depth:1.45,build}
