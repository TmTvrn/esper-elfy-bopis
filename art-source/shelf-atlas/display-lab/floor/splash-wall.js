import {tideCase} from './tide-feature.js'
import {sipzipCase} from './sipzip-feature.js'
// 027 puts the overshot wheel above the boxed canals and the tap at the
// other end of the aisle. Follow the orange raceway to find the tap kits.
const ink='#092e56',navy='#114888',pool='#0e93c3',lagoon='#0acfc8',foam='#abfaff'
const red='#ed3747',orange='#ff7622',gold='#ffce39',paper='#fffbe8',steel='#94b1cb'
const half=Math.PI/2
function play(kit){
  const {put,box,ball,art,label,logo,figure,rotor}=kit
  const disc=(x,y,z,d,t,c)=>put('rod',x,y,z,d,t,d,c,half)
  const tube=(x,y,z,w,h,c)=>put('rod',x,y,z,w,h,w,c)
  const tag=(s,x,y,w)=>label(s,x,y,1.577,0,w,.161,ink,foam)
  function shelf(x,top,w,c){
    box(x,top-.067,.791,w,.134,1.526,c)
    box(x,top-.029,1.563,w,.029,.02,foam)
  }
  function cartons(x,y,w,h,list){
    const pitch=w/list.length
    list.forEach((id,i)=>{
      const u=x+(i+.5-list.length/2)*pitch,front=1.467-.055*(i%2)
      box(u,y+h/2,front-.246,pitch-.024,h,.477,paper)
      art('027-'+String(id).padStart(2,'0'),u,y+h/2,front,0,pitch-.042,h-.02)
      if(!(i%2))box(u,y-.087,1.571,.144,.043,.014,paper)
    })
  }
  box(0,1.892,.141,10.92,3.784,.224,ink)
  for(const [x,w,top,color] of [[-3.589,3.716,4.166,navy],[.232,3.922,3.742,pool],[3.804,3.213,3.927,navy]]){
    box(x,top/2,.239,w,top,.098,color)
    for(let i=0;i<4;i++){
      const u=x+(i-1.5)*w/4
      box(u,top-.161,.321,w/4-.013,.29,.052,i%2?lagoon:pool)
    }
  }
  shelf(0,.199,10.965,navy)
  cartons(-3.613,.207,3.572,.644,[3,3,4,4,4,9,9])
  tideCase(kit)
  cartons(4.846,.207,1.101,.644,[7,10,5])
  shelf(-1.841,1.015,7.283,orange)
  shelf(4.881,1.015,1.203,orange)
  sipzipCase(kit)
  cartons(-3.613,1.029,3.572,.61,[6,6,5,5,9,9,4,4])
  cartons(4.846,1.029,1.101,.61,[11,11])
  // Two alternating casts seated in trays with illustrated header cards.
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.593
    box(x,1.323,.785,.567,.603,.134,paper)
    box(x,1.278,.867,.539,.461,.053,i%2?ink:navy)
    box(x,1.06,1.188,.571,.076,.598,pool)
    // The last tray seats the Drowned Bather from the Sky & Water basin.
    figure(i===5?'drowned_bather_3d':i%2?'drip_harpist':'dewdrop_minnow',x,1.098,1.198,.416,i%2?.19:-.19)
    logo('splash',x,1.555,.911,.417,.115)
    box(x,1.084,1.486,.561,.083,.037,i%2?gold:orange)
  }
  shelf(0,1.808,10.965,ink)
  tag('WATERWHEEL FACTORY',-3.609,1.719,2.817)
  tag('POND PALS',0,1.719,1.428)
  tag('PIPE BUILDER',4.848,1.719,1.082)

  // A sculpted spillway pours onto the right-hand blades. The axle stays
  // still while the buckets rotate clockwise back through the blue trough.
  const wheel=-3.624,cy=3.063
  disc(wheel,cy,.345,2.884,.106,ink)
  disc(wheel,cy,.412,2.71,.057,pool)
  disc(wheel,cy,.596,.361,.319,gold)
  rotor('paddle',wheel,cy,.918,1.127,-.563)
  for(const k of [-1,1]){
    const x=wheel+k*1.474
    tube(x,2.941,.621,.173,2.267,pool)
    for(const y of [2.09,3.947])tube(x,y,.621,.239,.256,orange)
    ball(x,4.103,.621,.205,gold)
  }
  box(wheel,1.958,.888,3.119,.295,1.046,navy)
  box(wheel,2.086,1.392,3.198,.092,.118,lagoon)
  for(let i=0;i<16;i++)put('bead',wheel+(i-7.5)*.187,2.118+.052*Math.cos(i*2),1.349,.31,.173,.215,i%3?foam:paper)
  box(-1.913,4.24,.885,1.631,.14,.362,orange,0,0,.09)
  for(let i=0;i<4;i++)tube(-2.624+i*.084,3.952,.742+i*.071,.096,.498,i%2?foam:lagoon)
  tube(-1.153,3.084,.886,.222,2.37,pool)
  tube(-1.153,4.322,.886,.304,.23,gold)
  logo('splash',-.524,4.129,1.204,3.281,1.106)

  // A loose sample glides over a lock. Small boats at different heights
  // mark the steps, echoing the white cartons immediately beneath them.
  for(let j=0;j<3;j++){
    const x=-1.3+j*1.062,y=2.025+j*.132
    box(x,(y+1.809)/2,.868,1.061,y-1.809,1.145,navy)
    box(x,y,.891,1.072,.068,1.188,lagoon)
    for(const k of [-1,1])box(x+k*.502,y+.069,1.458,.083,.268,.13,orange)
    box(x,y-.08,1.483,.902,.044,.032,foam)
    if(j===1)figure('dewdrop_minnow',x,y+.039,.924,1.221,.214)
    else{
      put('bead',x,y+.127,1.139,.884,.25,.41,j?red:gold)
      box(x-.063,y+.292,1.139,.434,.198,.331,paper)
      for(const k of [-1,1])disc(x-.063+k*.115,y+.299,1.309,.113,.036,ink)
      tube(x-.147,y+.482,1.135,.138,.206,orange)
    }
  }
  // Oversized toy faucet with a four-lobed knob and clear resin stream.
  const tap=2.19
  tube(tap-.74,2.915,.704,.348,2.216,steel)
  for(const y of [2.192,3.523])tube(tap-.74,y,.704,.452,.166,paper)
  put('rod',tap-.369,3.746,.704,.38,.826,.38,steel,0,0,half)
  put('bead',tap,3.746,.704,.413,.385,.413,paper)
  tube(tap,3.539,.704,.46,.248,steel)
  tube(tap-.74,4.154,.704,.133,.494,ink)
  for(const d of [-1,1])box(tap-.74,4.383,.704,.883,.15,.239,red,0,d*.77)
  ball(tap-.74,4.44,.704,.216,gold)
  for(let j=-2;j<=2;j++)tube(tap+j*.076,2.716,.705+.026*j*j,.102,1.418,j%2?pool:foam)
  tube(tap,1.965,.758,1.073,.314,orange)
  tube(tap,2.142,.758,1.048,.087,lagoon)
  for(let j=0;j<9;j++)ball(tap+.432*Math.sin(j*.698),2.194+.098*(j%2),.758+.432*Math.cos(j*.698),.141,foam)

  // Behind the water harp a loop of flexible pipe becomes a listening horn.
  const stage=4.021
  for(const k of [-1,1]){
    tube(stage+k*.966,3.065,.513,.155,2.347,k>0?gold:pool)
    for(const y of [2.505,3.639,4.132])tube(stage+k*.966,y,.513,.233,.19,orange)
    disc(stage+k*.966,4.203,.662,.42,.255,gold)
    disc(stage+k*.966,4.203,.795,.241,.02,navy)
  }
  box(stage,4.198,.475,1.917,.161,.162,pool)
  // Support the tips on the foam cap and clear the rear fins in both poses.
  const depth=.891
  tube(stage,1.927,depth,1.461,.225,orange)
  tube(stage,2.051,depth,1.421,.074,foam)
  figure('drip_harpist',stage,2.088,depth,1.563,-.097)
  for(let i=0;i<5;i++)ball(stage+(i-2)*.247,3.849+.089*Math.sin(i*1.73),.505,.083+i*.025,foam)
}
export const splashWall={name:'Splashworks',key:'splash',ref:27,dept:28,level:0,side:1,z:20,width:11.03,build:play}
