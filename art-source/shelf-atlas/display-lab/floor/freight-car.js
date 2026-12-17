import { Group, BoxGeometry, SphereGeometry, TorusGeometry, OctahedronGeometry, MeshBasicMaterial } from 'three'
import { part, bake } from './wonder.js'
import { freightShaft } from './freight.js'
import { STEP } from './curve.js'

const ink=0x201933, steel=0x423464, violet=0x9366ce, gold=0xffbf49, bronze=0xc16c31
const deep=0x095261, jade=0x14b29b, mint=0x81ffe0, cream=0xffefbb, berry=0xd63c60
const block=new BoxGeometry(), bead=new SphereGeometry(1,16,10)
const gem=new OctahedronGeometry(), ring=new TorusGeometry(1,.022,6,56)
const box=(g,c,...p)=>part(g,block,c,...p)
const oval=(g,c,...p)=>part(g,bead,c,...p)
const sides=[-1,1]

// Fluted enamel wings, a riveted breastplate and a bound parcel carried
// aloft between the front legs. Every boss faces the gallery (-Z).
function scarab(g){
  for(const s of sides){
    for(let j=0;j<5;j++){
      const x=s*(.818-.054*j),y=1.901-.128*j
      for(const [c,h,z] of [[gold,.096,1.352],[j%2?jade:violet,.067,1.337]]){
        oval(g,c,x,y,z,.474-.036*j,h,.027).rotation.z=s*(.37+.035*j)
      }
      oval(g,cream,x+s*(.364-.034*j),y+.142,1.308,.025)
    }
    for(const [u,y,a] of [[.348,2.045,-.73],[.362,1.49,.37],[.323,1.205,.86]]){
      box(g,gold,s*u,y,1.32,.411,.048,.048).rotation.z=s*a
      oval(g,cream,s*(u+.18*Math.cos(a)),y+.18*Math.sin(a),1.303,.055)
    }
  }
  oval(g,ink,0,1.55,1.322,.367,.452,.047)
  oval(g,gold,0,1.557,1.285,.327,.407,.046)
  oval(g,bronze,0,1.887,1.28,.214,.158,.066)
  for(const s of sides){
    oval(g,mint,s*.099,1.922,1.221,.044,.041,.019)
    oval(g,deep,s*.139,1.512,1.251,.135,.309,.035).rotation.z=-s*.16
    oval(g,jade,s*.156,1.529,1.239,.088,.201,.032).rotation.z=-s*.16
    for(let i=0;i<3;i++)oval(g,cream,s*.232,1.478+.071*i,1.211,.016)
  }
  part(g,gem,gold,0,1.74,1.216,.092,.137,.056)
  part(g,gem,berry,0,1.744,1.184,.057,.091,.036)
  box(g,bronze,0,2.181,1.329,.509,.302,.064)
  box(g,gold,0,2.211,1.289,.523,.064,.031)
  box(g,berry,0,2.18,1.264,.084,.305,.025)
  part(g,gem,cream,0,2.21,1.243,.066,.066,.022)
}

function cabin(){
  const g=new Group()
  box(g,steel,0,-.062,0,3.16,.138,2.832)
  box(g,ink,0,2.706,0,3.16,.204,2.836)
  box(g,ink,0,1.306,1.429,3.15,2.612,.058)
  box(g,deep,0,1.681,1.391,2.942,1.687,.016)
  for(const y of [.211,.874,2.503])box(g,gold,0,y,1.382,3.1,.036,.029)
  scarab(g)
  for(const s of sides){
    box(g,steel,s*1.58,1.306,0,.06,2.612,2.8)
    box(g,ink,s*1.377,1.309,-1.422,.352,2.618,.039)
    for(const y of [.216,.876,2.473])box(g,gold,s*1.543,y,0,.022,.044,2.8)
    for(let j=-2;j<=2;j++){
      const z=j*.55
      box(g,deep,s*1.537,1.702,z,.029,1.445,.503)
      box(g,ink,s*1.537,.53,z,.028,.467,.503)
      for(const y of [1.07,2.344])oval(g,gold,s*1.517,y,z,.024,.036,.036)
    }
    box(g,cream,s*1.326,2.604,0,.114,.016,2.329)
    box(g,bronze,s*1.331,.009,0,.061,.006,2.64)
    for(let i=-5;i<=5;i++)box(g,gold,s*1.183,.011,i*.219,.158,.006,.086).rotation.y=s*.565
    for(const z of [-1.36,1.36]){
      box(g,bronze,s*1.494,1.305,z,.109,2.61,.075)
      box(g,mint,s*1.484,1.68,z-.043,.051,1.406,.025)
    }
  }
  for(const [y,c] of [[.015,gold],[2.587,cream]]){
    part(g,ring,c,0,y,0,.857,.857,.17).rotation.x=Math.PI/2
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      part(g,gem,i%2?jade:c,.688*Math.cos(a),y,.688*Math.sin(a),.116,.005,.038).rotation.y=-a
    }
  }
  oval(g,cream,0,2.607,0,.48,.044,.48)
  return g
}

// The cabin and each landing have separate shutter tracks. Three rigid
// leaves telescope above the lintel without crossing the cart footprint.
function shutter(index){
  const g=new Group()
  box(g,index===1?deep:steel,0,0,0,2.416,.871,.009)
  for(const s of sides){
    for(const k of sides){
      box(g,gold,0,.399*s,.005*k,2.408,.035,.005)
      box(g,ink,s*1.142,0,.005*k,.102,.767,.005)
      if(index===1){
        box(g,gold,s*.19,0,.006*k,.097,.644,.005).rotation.z=-s*.52
        part(g,gem,mint,s*.669,0,.007*k,.136,.249,.003)
      }else{
        for(let i=1;i<=6;i++)box(g,index?bronze:gold,s*(.16*i-.066),0,.006*k,.068,.424,.006).rotation.z=-s*.44
      }
    }
  }
  return g
}

export function addFreightCar(scene){
  const {x,z}=freightShaft
  const enamel=new MeshBasicMaterial({vertexColors:true})
  const car=bake(cabin(),enamel)
  car.name='Scarab freight car'
  car.position.set(x,0,z)
  scene.add(car)
  const leaves=[0,1,2].map(j=>bake(shutter(j),enamel))
  function gate(parent,depth){
    const panels=leaves.map((leaf,j)=>{
      const mesh=leaf.clone()
      mesh.position.set(parent===car?0:x,0,depth+j*.023)
      parent.add(mesh)
      return mesh
    })
    return (base,open)=>{
      for(const [j,panel] of panels.entries())panel.position.y=base+.435+.866*(j+(3-j)*open)
    }
  }
  const cabinGate=gate(car,-1.489)
  const landings=[0,1,2].map(()=>gate(scene,42.637))
  function update(y,open){
    car.position.y=y
    const fraction=Math.max(0,Math.min(1,open))
    cabinGate(0,fraction)
    landings.forEach((set,i)=>set(i*STEP,Math.abs(y-i*STEP)<.001?fraction:0))
  }
  update(0,0)
  return update
}
