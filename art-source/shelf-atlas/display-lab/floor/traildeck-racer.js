// Dirt Angel #14. Both wheels ride the moulded crater before the nose
// lifts. Two hinged wing plates swing down into independent landing skids.
import {Group} from 'three'
import {inset} from './rideprints.js'
import {beam,box,disc,merge,panel,rivet,rounded,step,
  honey,ink,steel,iron,white} from './gearbench-parts.js'
import {tube,wheel} from './traildeck-wheels.js'

const {PI,sin,cos,asin,acos,sqrt,max}=Math
const pink=0xff126c,rose=0xff84be,wine=0x711631,black=0x141322,chrome=0xd2e3e6
const axle=251,r=82,arm=182
const grade=[[-429,8],[2,8],[145,68],[198,68],[264,22],[348,8],[429,8]]

function hill(g){
  box(g,0x392039,0,4,0,858,8,482)
  // The terraced sunset continues the insert behind the free racer.
  box(g,0x502138,0,249,-361,834,482,17)
  disc(g,0xff7742,-206,342,-350,83,8)
  for(let j=0;j<3;j++){
    const y=328-j*86
    panel(g,[0x8e3943,0x65223b,0x351d38][j],[
      [-416,10],[-416,y+33],[-384,y+33],[-356,y+2],[-296,y+2],[-276,y-25],[-132,y-33],
      [-104,y-59],[115,y-79],[217,y-59],[255,y-36],[335,y-29],[358,y+7],[416,y+11],[416,10]
    ],-340+j*5,4,0)
  }
  for(const k of [-1,1])box(g,pink,0,8,k*235,852,2,7)
  panel(g,0xa65431,[...grade.slice(1,6),[348,5],[2,5]],0,156,0)
  for(let i=2;i<6;i++){
    const [x,y]=grade[i-1],[u,v]=grade[i]
    for(const s of [-1,1])beam(g,0xffaa4a,x,y-3,u,v-3,78*s,7,6)
  }
  for(const [x,y,r] of [[124,29,14],[166,38,8],[188,22,12],[220,29,10],[249,18,4]]){
    disc(g,0x753221,x,y,78,r,3)
    disc(g,0xc46838,x,y-2,80,r*.77,3)
  }
  for(let j=0;j<8;j++)for(let i=0;i<2;i++)
    box(g,(i+j)%2?pink:black,-403+j*21,9,146+i*21,21,2,21)
  for(const x of [-208,-163,-118])for(const s of [-1,1])
    box(g,rose,x,9,158+s*13,8,2,38).rotation.y=s*.645
}
function chassis(g,small){
  // Twin fork sliders and the spring behind the step in the saddle.
  for(const s of [-1,1]){
    const z=s*31
    beam(g,iron,0,0,113,7,z,16,10)
    beam(g,chrome,0,4,113,10,z+5*s,6,3)
    beam(g,steel,axle,0,191,162,z,11,11)
    beam(g,iron,211,105,190,164,z,18,17)
    beam(g,pink,0,3,79,84,z-12*s,12,12)
    if(!small)for(let j=0;j<6;j++)
      beam(g,rose,17+7*j,28+7*j,30+7*j,15+7*j,z-9*s,5,11)
    beam(g,wine,102,-12,164,-8,z,12,9)
    beam(g,pink,161,-8,189,109,z,13,12)
    disc(g,iron,axle,0,z+5*s,13,8)
  }
  disc(g,chrome,0,0,39,12,5)
  box(g,black,133,67,0,65,53,53).rotation.z=-.41
  for(let j=0;j<4;j++)beam(g,steel,126,47+7*j,161,36+7*j,33,4,6)
  rounded(g,iron,121,22,0,71,51,73,9)
  disc(g,black,111,22,37,27,7)
  disc(g,steel,111,22,42,21,5)
  disc(g,iron,111,22,46,16,4)
  if(!small)for(let j=0;j<6;j++){
    const a=j*PI/3
    disc(g,steel,111+12*cos(a),22+12*sin(a),49,2.1,3)
  }
  tube(g,0xbc7b42,[[149,63,-8],[171,42,-13],[157,-7,-16],[118,-15,-19],[79,12,-29],[26,90,-31]],7)
  panel(g,pink,[[-77,122],[-5,119],[61,96],[132,89],[165,127],[197,111],
    [143,72],[100,69],[76,43],[38,52],[11,83],[-76,113]],0,56)
  panel(g,black,[[-45,126],[0,125],[78,107],[115,116],[154,138],[173,128],[127,93],
    [73,90],[-11,116]],0,55,3)
  panel(g,pink,[[175,125],[219,132],[276,124],[315,102],[275,111],[204,112]],0,49,2)
  // Checker inlays follow the sloping flanks of the tank.
  for(const s of [-1,1]){
    panel(g,black,[[14,109],[80,90],[70,60],[28,78]],s*30,4)
    panel(g,pink,[[93,87],[150,124],[182,110],[153,79],[117,57]],s*31,7)
    for(let j=0;j<6;j++)for(let k=0;k<2;k++){
      const x=102+9*j+5*k,y=83+5*j-9*k
      box(g,(j+k)%2?pink:black,x,y,s*36,11,11,2).rotation.z=.507
    }
    beam(g,rose,21,99,62,79,s*33,5,4)
  }
  for(let j=0;j<16&&!small;j++){
    const x=j%2?-60+j*3:245+j*3
    box(g,0xb76429,x,(x<0?113-x*.09:121-(x-257)*.228)+2*sin(j*7),29,2+j%4,2,3).rotation.z=j*.94
  }
  tube(g,steel,[[183,179,-75],[190,161,0],[183,179,75]],5,6)
  for(const s of [-1,1]){
    box(g,black,183,179,s*74,16,16,54)
    box(g,pink,183,179,s*52,20,20,4)
    box(g,chrome,183,179,s*88,17,17,4)
  }
  const plate=new Group()
  panel(plate,white,[[-31,19],[30,19],[26,-17],[-24,-17]],0,9,4)
  box(plate,ink,-14,0,6,6,28,5)
  beam(plate,ink,-21,6,-15,12,6,6,5)
  box(plate,ink,14,0,6,6,28,5)
  box(plate,ink,8,-3,6,22,6,5)
  beam(plate,ink,0,-3,9,14,6,6,5)
  if(!small)plate.scale.set(1.23,1.18,1)
  plate.rotation.set(0,.271,-.27,'YXZ')
  plate.position.set(207,149,48)
  g.add(plate)
}
function fin(s,small){
  const g=new Group(),shoe=new Group()
  if(small){
    box(g,steel,0,-arm*.5,0,28,arm,16)
    box(g,pink,0,-arm*.5,10,9,arm*.7,5)
    box(shoe,chrome,0,0,0,87,16,25)
  }else{
    panel(g,steel,[[-14,1],[17,1],[22,-49],[12,-arm],[-17,-arm],[-19,-63]],0,11)
    for(const k of [-1,1]){
      panel(g,iron,[[-6,-19],[10,-26],[9,-62],[-5,-arm+24]],k*6,3)
      beam(g,chrome,11,-21,8,-arm+13,k*8,6,3)
      beam(g,pink,-8,-44,-9,-94,k*8,4,3)
      disc(g,iron,0,0,k*7,14,7)
      disc(g,chrome,0,0,k*12,7,5)
    }
    panel(shoe,chrome,[[-35,-4],[36,-4],[56,8],[27,5],[-41,5]],0,35)
    box(shoe,wine,0,-5,0,69,2,28)
    rivet(shoe,0,0,15,5.5,steel)
  }
  const leg=merge(s>0?'Near fin':'Far fin',g),pad=merge(s>0?'Near skid':'Far skid',shoe)
  pad.position.y=-arm
  leg.position.set(87,-10,s*57)
  leg.add(pad)
  return {leg,pad,s}
}
export function racer(small=false){
  const root=new Group(),g=new Group(),bike=new Group()
  root.name=small?'Pocket racer':'Dirt Angel'
  const rear=wheel('Rear knobblies',r,pink,honey,false,small)
  const front=wheel('Front knobblies',r,pink,honey,false,small)
  front.position.x=axle
  chassis(g,small)
  const fins=small?[fin(1,true)]:[fin(-1),fin(1)]
  bike.add(rear,front,merge('Number 14',g),...fins.map(f=>f.leg))
  root.add(bike)
  if(!small){
    const dirt=new Group()
    hill(dirt)
    // The replaceable track print clips to the terraced sunset. The
    // chequered ribbon stays above the jumping wheels and landing fins.
    inset(root,'dirt-angel-track',818,null,0,277,-319)
    box(dirt,0x3e1432,0,277,-324,832,423,8)
    root.add(merge('Crater',dirt,11))
  }
  function pose(t){
    const pull=step(0,.248,t),fly=step(.329,.718,t),open=step(.706,.981,t)
    const x=small?0:-181-127*pull+351*fly
    const y=small?0:height(x)
    let pitch=.171
    if(!small){
      pitch=0
      for(let i=0;i<6;i++)pitch=asin((height(x+axle*cos(pitch))-y)/axle)
      pitch+=step(.43,.659,t)*(.451-pitch)+.089*sin(PI*step(.558,.79,t))
    }
    bike.position.set(x,y,0)
    bike.rotation.z=pitch
    rear.rotation.z=-(x+181)/r
    front.rotation.z=rear.rotation.z-1.85*step(.593,.927,t)
    for(const {leg,pad,s} of fins){
      const rise=small?68:y+87*sin(pitch)-10*cos(pitch)-14
      // Counter-rotate the shoes to put both tread surfaces on the mat.
      const tilt=-s*step(0,.457,open)*acos(rise/arm)
      leg.rotation.set(tilt,0,-pitch-(1-open)*1.571,'ZXY')
      pad.rotation.set(-tilt,0,(1-open)*1.571*step(.05,.71,open))
    }
  }
  pose(small?1:0)
  return {root,pose}
}

// Highest axle point required by the piecewise-linear ramp. Project the
// wheel onto each finite segment, including the lip at the top.
function height(x){
  let high=r+8
  for(let i=1;i<grade.length;i++){
    const [u,y]=grade[i-1],[v,z]=grade[i]
    const d=Math.hypot(v-u,z-y)
    const p=Math.min(v,max(u,x+r*(z-y)/d))
    if(Math.abs(p-x)<=r)high=max(high,y+(z-y)*(p-u)/(v-u)+sqrt(r*r-(p-x)**2))
  }
  return high
}
