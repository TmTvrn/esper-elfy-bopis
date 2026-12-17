// Quires, the pneumatic relatives of the ink Folds at Star Post. Each
// feeds its own line on the OUTER edge of the counter. Keep the inner
// views of the cars and the central dock for Tumbo open at both desks.
import { BoxGeometry, CylinderGeometry, Group, MeshBasicMaterial, OctahedronGeometry,
  SphereGeometry } from 'three'
import { bake,part } from './wonder.js'

const {PI,cos,sin}=Math
const ink='#21183e',deep='#103954',pool='#076c76',jade='#00b5ac',mint='#8dffdf'
const brass='#b95c2b',gold='#ffb845',cream='#fff0bc',paper='#fff9dc'
const berry='#a92851',coral='#ff5577',violet='#743791',lilac='#ca97ff'
const cube=new BoxGeometry(),kite=new OctahedronGeometry(.5)
const column=new CylinderGeometry(1,1,1,10),disc=new CylinderGeometry(1,1,1,14).rotateX(PI/2)
const globe=new SphereGeometry(.5,8,5),coat=new MeshBasicMaterial({vertexColors:true})
const bell=new CylinderGeometry(.117,.058,.123,10)
const box=(g,c,x,y,z,w,h,d,a=0)=>{part(g,cube,c,x,y,z,w,h,d).rotation.z=a}
const coin=(g,c,x,y,z,r,d)=>part(g,disc,c,x,y,z,r,r,d)
const pole=(g,c,x,y,z,r,h)=>part(g,column,c,x,y,z,r,h,r)
const gem=(g,c,x,y,z,w,h,d)=>part(g,kite,c,x,y,z,w,h,d)
const oval=(g,c,x,y,z,w,h,d)=>part(g,globe,c,x,y,z,w,h,d)

// Mechanical split flaps. The number is always legible at the low eye,
// including when a customer's nameplate fills the middle of desk 03.
function digit(g,x,n){
  box(g,deep,x,.617,1.046,.259,.431,.018)
  for(const top of [-1,1]){
    const y=.617+.096*top
    box(g,ink,x,y,1.057,.246,.184,.017)
    box(g,paper,x,.617+.153*top,1.07,.158,.046,.011)
    if(n!==3)box(g,paper,x-.075,.617+.079*top,1.07,.046,.158,.012)
    if(n!==6||top<0)box(g,paper,x+.075,.617+.079*top,1.07,.046,.158,.012)
  }
  if(n!==0)box(g,paper,x,.617,1.072,.158,.046,.012)
}

// A pair of service hatches in the teal joinery. A punched ticket and a
// wax-sealed parcel follow the visitor's line of brass floor stitches.
function desk(g,s,paint,light){
  box(g,deep,0,.136,1.016,3.59,.188,.04)
  box(g,gold,0,.227,1.032,3.584,.028,.02)
  box(g,ink,0,1.037,1.016,3.59,.102,.039)
  box(g,brass,0,1.055,1.039,3.59,.033,.02)
  for(const k of [-1,1]){
    box(g,ink,k*1.703,.587,1.023,.143,.923,.04)
    box(g,gold,k*1.706,.604,1.049,.073,.929,.025)
    box(g,cream,k*1.689,.625,1.066,.018,.881,.014)
    box(g,gold,k*1.699,.199,1.04,.195,.131,.045)
    // The post grows from the counter through a ferrule under the canopy.
    box(g,brass,k*1.724,1.281,.978,.132,.175,.182)
    box(g,gold,k*1.724,1.354,.973,.149,.043,.198)
    box(g,brass,k*1.727,2.626,.963,.095,.365,.122)
    box(g,gold,k*1.59,2.646,.966,.081,.388,.081,k*.815)
    box(g,ink,k*1.236,.608,1.019,.744,.642,.022)
    box(g,gold,k*1.236,.608,1.034,.699,.597,.015)
  }
  // Flip display on the operator side and ticket slot on the package side.
  const x=s*1.236
  for(const k of [-1,1])digit(g,x+k*.143,k<0?0:s>0?3:6)
  box(g,pool,-x,.608,1.048,.642,.536,.019)
  box(g,deep,-x,.671,1.06,.55,.151,.016)
  box(g,ink,-x,.685,1.07,.461,.063,.012)
  box(g,cream,-x,.612,1.078,.267,.169,.011)
  for(let i=0;i<3;i++)box(g,brass,-x,.566+i*.039,1.085,.163-i*.016,.017,.004)
  for(let i=-1;i<=1;i++)coin(g,i===s?mint:deep,-x+i*.098,.434,1.063,.027,.014)

  // Leave the full 1.46 m x .42 m Tumbo label band above the seal.
  box(g,deep,0,.613,1.024,1.629,.743,.032)
  box(g,pool,0,.615,1.045,1.549,.68,.017)
  for(const k of [-1,1])for(let i=0;i<3;i++)
    box(g,i===1?gold:cream,k*(.432-i*.041),.483-i*.071,1.063,.44-.084*i,.04,.013,k*.153)
  box(g,paper,0,.425,1.062,.342,.242,.019)
  box(g,paint,0,.427,1.074,.073,.251,.011)
  box(g,paint,0,.427,1.075,.348,.055,.014)
  box(g,gold,0,.427,1.085,.083,.083,.009,PI/4)
  // A shallow well of ink under the operator and a brass message socket.
  for(const [r,h,y,c] of [[.303,.042,1.221,ink],[.286,.035,1.252,gold],[.253,.024,1.28,paint]])
    pole(g,c,s*1.084,y,.611,r,h)
  for(const [r,h,y,c] of [[.192,.05,2.765,gold],[.154,.089,2.707,ink],
    [.128,.352,2.559,paint],[.151,.072,2.412,gold],[.14,.034,2.365,deep]])
    pole(g,c,s*1.503,y,.611,r,h)
  for(let i=0;i<3;i++)box(g,i===1?paper:light,s*1.503,2.519+i*.056,.739,.087,.022,.016)
  for(const [y,c] of [[2.777,ink],[2.748,gold]])box(g,c,0,y,.978,3.421,.036,.13)
  for(let i=-5;i<=5;i++)box(g,i===s*5?light:cream,i*.273,2.715,.978,.092,.037,.094)
}

// A lidded parcel ready to go and a returned one with the ties undone.
// The label, binding, dark roller tray and both handles read from outside.
function parcel(g,s,paint,light){
  const x=-s*1.285,z=.616,h=s>0?.227:.151
  box(g,deep,x,1.221,z,.739,.041,.677)
  for(const k of [-1,1]){
    box(g,gold,x+k*.352,1.252,z,.038,.059,.681)
    for(const v of [-.116,.116]){
      box(g,gold,x+k*.378,1.25,z+v,.073,.039,.039)
      box(g,brass,x+k*.398,1.286,z+v,.033,.107,.033)
    }
    box(g,deep,x+k*.398,1.342,z,.053,.043,.269)
  }
  for(let j=-2;j<=2;j++)
    pole(g,j%2?pool:jade,x,1.25,z+j*.126,.035,.664).rotation.z=PI/2
  const y=1.285
  box(g,paint,x,y+h/2,z,.55,h,.455)
  for(const k of [-1,1]){
    box(g,cream,x+k*.248,y+.045,z,.053,.09,.469)
    box(g,cream,x+k*.075,y+h*.57,z+k*.232,.167,.084,.013)
    for(let j=-2;j<=2;j++)box(g,ink,x+k*.075+.023*j,y+h*.57,z+k*.241,j%2?.008:.015,.058,.006)
  }
  if(s>0){
    box(g,gold,x,y+h,z,.578,.065,.476)
    box(g,light,x,y+h*.55,z,.058,h+.026,.489)
    box(g,light,x,y+h*.55,z,.589,h+.031,.05)
    for(const k of [-1,1])gem(g,light,x+k*.058,y+h+.061,z,.166,.077,.095).rotation.z=k*.41
  }else{
    box(g,ink,x,y+h,z,.538,.025,.44)
    box(g,cream,x,y+h+.026,z,.492,.038,.417)
    for(const k of [-1,1]){
      box(g,paint,x+k*.309,y+h+.051,z,.142,.026,.457,k*.899)
      box(g,gold,x,y+h+.036,z+k*.256,.554,.028,.109)
    }
    box(g,light,x,y+h+.064,z,.276,.053,.239)
  }
}

// A Quire's hollow folded trunk contracts like a concertina. Its rolled
// tail is punched on both sides along the perforation line. The other
// end of the same roll opens upwards into a Bellowcone-like horn.
function quire(root,s,paint,light){
  const folds=new Group(),sheet=new Group(),socket=new Group(),receipt=new Group()
  for(let i=0;i<6;i++){
    const k=i%2?1:-1
    part(folds,cube,k>0?paint:cream,0,.025+i*.05,0,.274+.019*i,.022,.272).rotation.x=k*.184
    box(folds,k>0?gold:light,0,i*.05,k*.132,.293+.017*i,.025,.027)
  }
  // The open crimped ribbon turns out past the face on the inward side.
  for(let j=0;j<11;j++){
    const a=j*.384-.88,r=.32-j*.018
    const x=-s*(.142+r*cos(a)),y=.278+r*sin(a)
    box(sheet,j%2?gold:cream,x,y,-.027,.041,.134-j*.006,.171,-s*a)
    box(sheet,paint,x,y,.061,.031,.033,.015,-s*a)
    if(j<10)box(sheet,deep,x,y,-.117,.027,.029,.017,-s*a)
  }
  // Ink mask set in a pointed envelope, with a split nib for a collar.
  coin(sheet,paint,0,.174,.004,.239,.253)
  coin(sheet,gold,0,.174,.121,.212,.063)
  coin(sheet,ink,0,.174,.153,.193,.042)
  for(const k of [-1,1]){
    box(sheet,cream,k*.108,.006,.166,.263,.086,.065,k*.517)
    gem(sheet,light,k*.229,.159,.094,.131,.243,.132)
    if(s>0){
      oval(sheet,mint,k*.086,.195,.18,.09,.143,.028)
      oval(sheet,ink,k*.086+.004,.196,.192,.045,.104,.019)
      oval(sheet,paper,k*.085-.012,.227,.203,.027,.044,.013)
    }else{
      for(const p of [-1,1])box(sheet,paper,k*.087+p*.021,.204,.181,.031,.078,.027,p*.688)
      gem(sheet,mint,k*.08,.265,.177,.033,.047,.017)
    }
    for(let j=0;j<3;j++)oval(sheet,light,k*(.122+j*.018),.133+.014*j,.181,.018,.02,.01)
    box(sheet,cream,k*.018,.103,.18,.042,.015,.012,k*.42)
    // The untrimmed edges form a perforated address panel at the rear.
    box(sheet,cream,k*.079,.2,-.132,.158,.275,.024)
    for(let j=0;j<4;j++)box(sheet,paint,k*.127,.108+j*.061,-.149,.023,.029,.012)
  }
  for(let j=0;j<3;j++)box(sheet,deep,0,.149+j*.052,-.149,.123+j*.028,.017,.012)
  coin(sheet,gold,0,.001,.191,.066,.034)
  coin(sheet,coral,0,.001,.209,.049,.021)
  gem(sheet,cream,0,.001,.228,.057,.083,.024)
  // A diamond lozenge just above the mask registers the direction of flow.
  gem(sheet,gold,0,.409,.026,.151,.197,.203)
  gem(sheet,light,0,.421,.074,.103,.125,.145)
  // Elbow and flared mouth on the same axis as the overhead receiver.
  const x=s*.419
  pole(sheet,paint,s*.292,.113,0,.073,.261).rotation.z=PI/2
  pole(sheet,gold,s*.306,.113,0,.082,.038).rotation.z=PI/2
  pole(sheet,paint,x,.161,0,.077,.144)
  oval(sheet,paint,x,.109,0,.153,.153,.153)
  part(sheet,bell,light,x,.262,0)
  pole(sheet,gold,x,.322,0,.13,.037)
  pole(sheet,ink,x,.344,0,.109,.012)

  // A fixed-width socket slides inside the sleeve. Keep the slip
  // narrower than its bore, so the rim can actually swallow it.
  pole(socket,jade,0,.174,0,.104,.344)
  pole(socket,deep,0,.069,0,.119,.052)
  pole(socket,gold,0,.031,0,.146,.048)
  pole(socket,ink,0,.009,0,.114,.018)
  for(const z of [-.103,.103])box(socket,mint,0,.17,z,.028,.183,.008)
  box(receipt,paper,0,.068,0,.145,.136,.016)
  for(const z of [-.011,.011]){
    box(receipt,paint,0,.099,z,.097,.019,.009)
    for(let j=-2;j<=2;j++)box(receipt,ink,j*.02,.048,z,j%2?.007:.014,.048,.009)
  }
  const trunk=bake(folds,coat),head=bake(sheet,coat),tube=bake(socket,coat),slip=bake(receipt,coat)
  trunk.name='Bellows'
  head.name='Quire'
  tube.name='Receiver'
  slip.name='Slip'
  trunk.position.set(1.084*s,1.282,.611)
  head.position.copy(trunk.position)
  tube.position.set(1.503*s,2.212,.611)
  slip.position.copy(tube.position)
  root.add(trunk,head,tube,slip)

  function ramp(t,a,b){
    const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  return time=>{
    // The slip lifts as the chamber compresses and disappears inside
    // the receiver. A new one grows from the horn after it retracts.
    const t=(time+(s<0?2.62:0))%5.6
    const fill=ramp(t,0,1.5),puff=ramp(t,1.5,1.94),rest=ramp(t,2.47,3.73)
    const height=.264+.079*fill-.198*puff+.119*rest
    trunk.scale.y=height/.3
    head.position.y=1.282+height
    tube.position.y=2.227-.116*(ramp(t,1.5,2.02)-ramp(t,2.17,2.86))
    const lift=ramp(t,1.54,2.105)
    slip.position.y=(head.position.y+.349)*(1-lift)+(tube.position.y+.016)*lift
    slip.rotation.z=s*.19*sin(PI*lift)
    slip.visible=t<2.105||t>=3.085
    if(t>=3.085)slip.position.y=head.position.y+.349
    slip.scale.y=t<3.085?1:Math.max(.001,ramp(t,3.085,3.477))
  }
}

export function counterDispatch(scene,job){
  const frames=[]
  for(const [s,station,paint,light] of [
    [1,job.stations.bay,berry,coral],[-1,job.stations.wrongBay,violet,lilac]
  ]){
    const root=new Group(),g=new Group()
    root.name='Dispatch • '+station.label
    root.position.x=station.x
    desk(g,s,paint,light)
    parcel(g,s,paint,light)
    root.add(bake(g,coat))
    frames.push(quire(root,s,paint,light))
    scene.add(root)
  }
  function tick(time){for(const move of frames)move(time)}
  tick(0)
  return tick
}
