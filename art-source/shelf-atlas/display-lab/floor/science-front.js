// Bay 16, Sky & Water. A storm column and a paddle experiment from 013
// and 027 fit the returns of the original, fully stocked chemistry bench.
const navy='#083450',blue='#145390',pool='#108bc5',teal='#0e938e',mint='#86f5e2'
const white='#fffae1',gold='#ffc535',orange='#fc6722',red='#e72e42',steel='#adc8d5'
const {PI,sin,cos}=Math

export function skyAndWater({box,put,ball,figure,rotor,art,label}){
  const disk=(x,y,v,d,t,c)=>put('rod',x,y,v,d,t,d,c,PI/2)
  const stem=(x,y,v,d,h,c)=>put('rod',x,y,v,d,h,d,c)
  const oval=(x,y,v,w,h,d,c,a=0)=>put('bead',x,y,v,w,h,d,c,0,0,a)
  const sill=(x,top,v,w,d,c)=>{
    box(x,top-.042,v,w,.084,d,navy)
    box(x,top-.052,v+d/2,w-.009,.026,.013,c)
  }
  function carton(id,x,bottom,front,w,h,c){
    box(x,bottom+h/2,front-.108,w,h,.21,c)
    art(id,x,bottom+h/2,front+.011,0,w-.012,h-.012)
  }

  for(const s of [-1,1]){
    const air=s<0,x=2.371*s,tint=air?gold:mint
    // The rails fasten to the back above the floor exhibits. The stem of
    // the original Lott's card passes behind the water station's lintel.
    box(x,1.895,-.571,1.131,1.541,.073,air?blue:teal)
    box(x,1.919,-.52,1.018,1.257,.034,air?'#388abe':'#116980')
    for(const j of [-1,1]){
      const u=x+.55*j
      box(u,1.88,-.361,.06,1.538,.406,navy)
      box(u,1.909,-.148,.031,1.478,.019,tint)
    }
    box(x,2.561,-.17,1.153,.213,.627,navy)
    box(x,2.67,-.17,1.152,.028,.622,tint)
    label(air?'AIR':'WATER',x,2.555,.151,0,.831,.179,navy,white)
    for(const j of [-1,1]){
      disk(x+j*.487,2.554,.157,.089,.027,tint)
      disk(x+j*.487,2.554,.176,.045,.016,navy)
    }
    for(let i=0;i<4;i++)box(x+(i-1.5)*.212,2.445,-.025,.16,.019,.209,white)
  }

  // The shelf clears the cabinet's carry handle at 1.178. A spare
  // tornado kit hangs on the inner cheek beside the original cabinet.
  const cloud=-2.384
  sill(cloud,1.306,-.141,1.154,.798,gold)
  box(-1.916,1.037,-.251,.254,.382,.047,blue)
  box(-1.916,.857,-.096,.263,.045,.358,navy)
  carton('013-01',-1.915,.881,.056,.228,.307,blue)
  put('rod',cloud,1.338,-.133,1.022,.065,.722,teal)
  put('rod',cloud,1.377,-.133,.998,.027,.699,mint)
  figure('grinning_pyrocumulus_3d',cloud,1.392,-.126,.991,.4)

  // A sliver of sunshine behind the ash and a cup anemometer in the
  // open space beside the narrow stem of the cloud.
  for(let j=0;j<10;j++){
    const a=j*PI/5
    put('spire',-2.038+.169*sin(a),2.212+.169*cos(a),-.451,.077,.087,.033,orange,0,0,-a)
  }
  disk(-2.038,2.212,-.415,.269,.055,gold)
  for(const [x,y,d] of [[-1.935,2.097,.137],[-2.059,2.113,.206],[-2.18,2.082,.118]]){
    oval(x,y,-.36,d,d*.721,.089,white)
  }
  const vane=-2.762
  stem(vane,1.405,.134,.152,.189,navy)
  stem(vane,1.622,.134,.024,.343,steel)
  for(let i=0;i<3;i++){
    const a=i*2*PI/3+.17,u=cos(a),v=-sin(a)
    box(vane+.066*u,1.778,.134+.066*v,.14,.019,.018,steel,0,a)
    oval(vane+.133*u,1.776,.134+.133*v,.092,.067,.093,i===1?red:gold)
  }
  ball(vane,1.791,.134,.064,white)
  // The graduated strip runs up a narrow instrument fixed to the shelf.
  box(-1.94,1.643,-.315,.143,.674,.083,navy)
  stem(-1.989,1.584,-.258,.028,.465,orange)
  ball(-1.989,1.401,-.251,.056,gold)
  for(let j=0;j<7;j++){
    box(-1.921,1.538+.062*j,-.258,j%3?.049:.078,.017,.041,j<4?white:gold)
  }

  // Two levels leave the standing pink booklet on top of the Ecolab
  // stack and the suspended card at 2.06 in clear view from the aisle.
  const basin=2.023
  sill(basin,1.143,-.122,.482,.749,mint)
  put('rod',basin,1.156,-.079,.466,.029,.491,blue)
  put('rod',basin,1.177,-.079,.449,.018,.477,mint)
  figure('drowned_bather_3d',basin,1.188,-.067,.817,-.442)
  for(const [x,y,d] of [[1.892,2.061,.081],[1.961,2.17,.042],[1.883,2.248,.103],[1.998,2.329,.061]]){
    disk(x,y,-.255,d,.018,mint)
    disk(x+.002,y+.002,-.239,d*.686,.015,pool)
    ball(x-.169*d,y+.194*d,-.227,d*.19,white)
  }
  carton('027-04',2.653,1.029,.048,.281,.281,pool)
  sill(2.601,1.469,-.117,.714,.748,mint)

  // The little faucet and wheel echo Splashworks. The rotating buckets
  // clear the nozzle, trough and the hanging card's lower edge.
  const x=2.559,y=1.75
  disk(x,y,-.389,.169,.267,teal)
  disk(x,y,-.217,.557,.089,navy)
  disk(x,y,-.163,.506,.031,pool)
  disk(x,y,-.059,.087,.188,steel)
  rotor('paddle',x,y,.081,.239,-1.037)
  const tap=2.886
  stem(tap,1.905,.031,.099,.865,steel)
  for(const h of [1.541,2.169])stem(tap,h,.031,.136,.079,white)
  put('rod',2.815,2.281,.031,.102,.178,.103,steel,0,0,PI/2)
  oval(2.733,2.273,.031,.121,.113,.112,steel)
  stem(2.733,2.223,.031,.116,.079,white)
  stem(tap,2.353,.031,.042,.084,navy)
  box(tap,2.392,.031,.19,.034,.048,red,0,-.48)
  ball(tap,2.405,.031,.053,gold)
  for(let j=-1;j<=1;j++){
    stem(2.733+.024*j,2.057,.034+.016*j,.026,.263,j?mint:pool)
  }
  for(let j=-3;j<=3;j++){
    oval(2.561+j*.074,1.477+.018*cos(j*2),.185,.108,.071,.061,j%2?mint:white)
  }
}
