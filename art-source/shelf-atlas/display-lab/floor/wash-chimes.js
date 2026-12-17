// Drizzle Bead collects dew along its strings. Here a pair of those
// harps crowns each washstand, feeding one glass drop per second into
// the rim. Everything is mounted inside the room, away from the doors.
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry,
  MeshBasicMaterial, OctahedronGeometry, Shape, TorusGeometry, Vector2 } from 'three'
import { part,bake } from './wonder.js'
import { guestStop } from './guest.js'
import { staffStops } from './staff.js'

const {PI,cos,sin}=Math
const ink='#21183f',teal='#09636d',jade='#10c6b5',mint='#9dffe8',sky='#56dffa'
const gold='#ffba42',brass='#bd662f',cream='#fff5ba',white='#fffbe6',pink='#ff739e',lilac='#bc9aff'
const crew=name=>staffStops.find(p=>p.name===name+' washroom').x
const rooms=[
  {name:'Family',x:guestStop.x,offset:.49,y:1.62,z:.445,front:.95,colors:[pink,mint,sky]},
  {name:'Sun',x:crew('Sun'),offset:1.14,y:1.93,z:.228,front:1.15,colors:[cream,gold,pink]},
  {name:'Moon',x:crew('Moon'),offset:-1.14,y:1.93,z:.228,front:1.15,colors:[lilac,sky,mint]}
]
const material=new MeshBasicMaterial({vertexColors:true}),cube=new BoxGeometry()
const cylinder=new CylinderGeometry(1,1,1,10),disk=new CylinderGeometry(1,1,1,12).rotateX(PI/2)
const jewel=new OctahedronGeometry(1)
const drop=new LatheGeometry([[0,-1],[.68,-.63],[.78,-.07],[0,1.41]].map(p=>new Vector2(...p)),7)
const rim=new TorusGeometry(.977,.111,6,40),lip=new TorusGeometry(1.072,.026,5,40)
const box=(g,c,x,y,z,w,h,d,a=0)=>{part(g,cube,c,x,y,z,w,h,d).rotation.z=a}
const rod=(g,c,x,y,z,r,h)=>part(g,cylinder,c,x,y,z,r,h,r)
const pin=(g,c,x,y,z,r,d)=>part(g,disk,c,x,y,z,r,r,d)

// Sweep the yoke up to a point, leaving air behind the six strings.
const bridge=new Shape()
bridge.moveTo(.03,1.167)
bridge.bezierCurveTo(.49,.964,.854,.636,1.52,1.28)
bridge.bezierCurveTo(1.307,.805,.851,.516,.32,.9)
bridge.lineTo(.03,.981)
const arm=new ExtrudeGeometry(bridge,{depth:.14,bevelEnabled:false,curveSegments:10})
const stripe=new Shape()
stripe.moveTo(.365,.959)
stripe.bezierCurveTo(.78,.723,1.145,.891,1.412,1.179)
stripe.bezierCurveTo(1.129,.81,.818,.67,.365,.959)
const inlay=new ExtrudeGeometry(stripe,{depth:.184,bevelEnabled:false,curveSegments:9})

function harp(g,lit,{name,y,z,colors}){
  const family=name==='Family',sun=name==='Sun'
  const [a,b]=colors
  function frame(parent){
    const f=new Group()
    parent.add(f)
    f.position.set(0,y,z)
    f.scale.set(family?.48:.56,family?.52:.56,.48)
    return f
  }
  const h=frame(g),lights=frame(lit)
  for(const k of [-1,1]){
    const side=new Group()
    h.add(side)
    side.rotation.y=k<0?PI:0
    // Both sides of the harp are cast through the full depth.
    part(side,arm,brass,0,0,-.07)
    part(side,arm,gold,0,.035,-.081,1,1,.162/.14)
    part(side,inlay,ink,0,0,-.092)
    for(let j=0;j<3;j++){
      const u=1.154+.128*j,end=sun?-.336+.297*j:.25-.292*j
      const x=k*u,top=[.916,.983,1.086][j]
      box(h,cream,x,(top+end)/2,0,.014,top-end,.016)
      pin(h,ink,x,top,.082,.049,.034)
      pin(h,white,x,top,.101,.02,.016)
      for(const v of [end+.167,end+.258])part(h,jewel,gold,x,v,0,.04,.055,.04)
      part(h,drop,colors[j],x,end,0,.085,.128,.084)
      part(h,jewel,white,x-.022,end-.01,.061,.017,.048,.015)
    }
  }
  part(h,rim,ink,0,0,.007)
  part(h,lip,gold,0,0,.04)
  for(let j=0;j<20;j++){
    // Leave a clear break at six so the long tap cannot conceal
    // a second when looking up at the dial from the cart.
    const t=(j<10?1:-1)*(.216+.285*Math.min(j,19-j))
    const x=.974*sin(t),v=.974*cos(t)
    part(h,drop,j%5===4?(sun?gold:a):teal,x,v,.112,.08,.062,.06).rotation.z=-t
    part(lights,drop,white,x,v,.128,.093,.071,.072).rotation.z=-t
  }
  // The nursery crown repeats the unequal bores of the Chimepuffs
  // over the entrance. At Sun and Moon a fan or a crescent holds the gem.
  if(family){
    for(const k of [-1,0,1]){
      const flute=new Group()
      h.add(flute)
      flute.position.set(k*.22,1.183,0)
      flute.rotation.z=-k*.43
      const v=k<0?.514:k?.395:.715
      rod(flute,jade,0,v/2,0,.103,v)
      rod(flute,teal,0,v-.123,0,.113,.081)
      rod(flute,gold,0,v,0,.147,.133)
      rod(flute,pink,0,v+.072,0,.105,.024)
      rod(flute,ink,0,v+.087,0,.075,.013)
      part(flute,jewel,mint,0,v+.221,0,.059,.084,.059)
    }
    for(const [x,d] of [[-.133,.096],[-.244,.031]])box(h,white,x,.128,.11,d,1.03,.014,-.64)
  }else if(sun){
    for(let i=-3;i<=3;i++){
      const t=i*.407
      part(h,jewel,gold,.29*sin(t),1.042+.29*cos(t),.02,.063,.087,.059).rotation.z=-t
    }
  }else{
    pin(h,mint,0,1.13,0,.26,.104)
    pin(h,ink,.087,1.181,.058,.209,.063)
  }
  const v=family?1.322:1.182,r=family?.251:.184
  pin(h,gold,0,v,.079,r,.166)
  pin(h,ink,0,v,.165,r*.827,.049)
  part(h,drop,family?pink:b,0,v-.041,.213,r*.59,r*.537,r*.45)
  part(h,jewel,white,-r*.181,v-.031,r*.368+.211,.034,.048,.023)
}

function cabinet(g,{name,colors}){
  const paint=name==='Sun'?'#b82f43':'#60329b'
  box(g,ink,0,.461,.978,1.206,.737,.021)
  for(const k of [-1,1]){
    box(g,paint,k*.298,.482,.997,.563,.665,.029)
    for(const j of [-1,1]){
      box(g,brass,k*.298+j*.224,.482,1.015,.017,.537,.019)
      box(g,gold,k*.298,.482+j*.269,1.015,.465,.017,.019)
      box(g,gold,k*.572,.477+j*.166,1.018,.061,.078,.039)
    }
    pin(g,ink,k*.171,.557,1.021,.079,.032)
    pin(g,gold,k*.171,.557,1.064,.049,.067)
    part(g,jewel,colors[0],k*.171,.557,1.098,.035,.035,.02)
  }
}

function nursery(g){
  // A wall pump within reach of the low basin, fresh folded towels
  // above the changing mat and a paper roll tucked under the WC rail.
  box(g,brass,-.456,1.015,.413,.192,.284,.061)
  box(g,ink,-.456,1.015,.466,.17,.253,.106)
  box(g,pink,-.456,1.035,.523,.136,.168,.019)
  part(g,drop,white,-.456,1.028,.534,.041,.047,.016)
  rod(g,gold,-.456,.902,.506,.036,.076)
  box(g,ink,.981,1.46,.47,.356,.435,.15)
  for(const k of [-1,1])box(g,gold,.981+k*.16,1.445,.497,.046,.482,.198)
  for(let j=0;j<4;j++)box(g,[mint,white,pink,cream][j],.981,1.328+.084*j,.508,.27,.076,.146)
  box(g,gold,.981,1.247,.556,.334,.053,.103)
  rod(g,white,-2.126,.586,1.156,.076,.123).rotation.z=PI/2
  rod(g,brass,-2.126,.586,1.156,.032,.158).rotation.z=PI/2
  box(g,white,-2.126,.528,1.227,.117,.155,.013)
}

function washstand(scene,room){
  const {x,offset,front,name}=room
  const g=new Group(),lit=new Group(),water=new Group()
  harp(g,lit,room)
  if(name==='Family')nursery(g)
  else cabinet(g,room)
  const family=name==='Family',door=family?4.26:4
  const top=family?1.055:1.284,z=family?.63:.656,base=family?.881:1.047
  rod(g,brass,0,top,z,.044,.046)
  rod(g,gold,0,top-.025,z,.038,.022)
  rod(water,sky,0,(top+base)/2,z,.018,top-base-.02)
  rod(water,white,-.006,(top+base)/2,z+.015,.005,top-base-.02)
  rod(water,mint,0,base+.002,z,.077,.014)
  const mount=bake(g,material),drops=bake(lit,material),flow=bake(water,material)
  mount.name=name+' Dew Harp'
  mount.position.x=x+offset
  mount.add(drops,flow)
  mount.visible=flow.visible=false
  drops.name='Glass seconds'
  flow.name='Spout'
  const step=drops.geometry.index.count/20
  drops.geometry.setDrawRange(0,0)
  scene.add(mount)
  let start
  return (p,time,reduced)=>{
    // The door starts opening 1.1 m from its threshold. Never render
    // through a closed door or run a tap from a gallery overhead.
    const dx=Math.abs(p.x-x)
    mount.visible=p.y<3.3&&p.z>0&&(p.z<door?dx<2.22:dx<1.41&&p.z<door+1.1)
    const margin=start===undefined?0:.12
    const near=mount.visible&&Math.abs(p.x-mount.position.x)<.428+margin&&p.z>=front&&p.z<front+.86+margin
    if(!near||reduced){
      if(start===undefined)return
      start=undefined
      flow.visible=false
      drops.geometry.setDrawRange(0,0)
      return
    }
    if(start===undefined||time<start)start=time
    const elapsed=Math.min(20,Math.floor(time-start))
    flow.visible=elapsed<20
    drops.geometry.setDrawRange(0,step*elapsed)
  }
}

export function washChimes(scene){
  const stands=rooms.map(room=>washstand(scene,room))
  return (p,time,reduced=false)=>{
    for(const wash of stands)wash(p,time,reduced)
  }
}
