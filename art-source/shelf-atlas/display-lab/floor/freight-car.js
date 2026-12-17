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

// Locksteps climb the iron fissures by fixing one magnetic pad while
// the other reaches higher. A spring between the pads carries ore up.
// Here the spring lifts a parcel. The paired poles come from Polewrack
// (Gallery 238) and Lode Bristle (537), the dial from Gaugewright (9).
function lockstep(parent){
  // Set the whole enamel relief *into* the rear panel. Local layers run
  // from 0 at the backing to 1 at the lip, 3 mm behind the cabin face.
  const g=new Group()
  g.position.z=1.455
  g.scale.z=.052
  parent.add(g)
  const coral=0xff725b, blue=0x2f7cf4, plum=0x6e39b7, white=0xfff9df
  const pip=(x,y,z,r,c)=>oval(g,c,x,y,-z,r,r,.023)
  const lozenge=(x,y,z,w,h,c)=>part(g,gem,c,x,y,-z,w,h,.035)
  function bar(x,y,u,v,z,w,c){
    box(g,c,(x+u)/2,(y+v)/2,-z,Math.hypot(u-x,v-y)+.011,w,.049).rotation.z=Math.atan2(v-y,u-x)
  }

  for(const s of sides){
    const color=s>0?coral:blue, y=1.652-s*.214
    // Alternating pads share a ribbed joint. Three teeth at each end
    // can lock into cracks while the other pad releases its grip.
    const nodes=[[.299,1.417],[.56,1.356-s*.051],[.794,y+.176*s],[1.082,y]]
    for(const [z,w,c] of [[.041,.216,ink],[.11,.17,gold],[.18,.111,color]]){
      for(let i=1;i<nodes.length;i++){
        const [x,h]=nodes[i-1],[u,v]=nodes[i]
        bar(x*s,h,u*s,v,z,w,c)
        pip(u*s,v,z,w*.5,c)
      }
    }
    for(const [x,h] of nodes.slice(1,3)){
      pip(x*s,h,.23,.108,ink)
      pip(x*s,h,.28,.083,bronze)
      lozenge(x*s,h,.34,.045,.06,cream)
    }
    for(const [z,r,c] of [[.23,.184,ink],[.295,.151,gold],[.362,.112,color]])
      oval(g,c,1.128*s,y,-z,r,r*1.992,.034)
    for(const k of [-1,0,1]){
      box(g,ink,1.268*s,y+k*.181,-.448,.207,.153,.053)
      box(g,color,1.281*s,y+k*.181,-.51,.187,.114,.045)
      box(g,cream,1.361*s,y+k*.181,-.563,.039,.11,.035)
    }
    for(let i=0;i<3;i++){
      const h=y+.416+.082*i
      for(const k of sides)bar(s*1.122,h,1.122*s+.097*k,h-.054,.146,.036,i===2?mint:gold)
    }
    for(let i=0;i<4;i++)
      lozenge((.68+.151*i)*s,s<0?1.173:2.268,.124,.028,.047,i%2?cream:mint)
  }

  // Two interleaved flexible vanes cradle the parcel above the dial.
  for(let j=0;j<4;j++){
    const y=1.821+j*.064
    bar(-.126,y,.126,y+.065,.193,.048,j%2?gold:cream)
    bar(.126,y,-.126,y+.065,.106,.042,bronze)
  }
  box(g,ink,0,2.245,-.253,.682,.345,.05)
  box(g,berry,0,2.252,-.326,.638,.304,.05)
  box(g,coral,0,2.346,-.388,.669,.106,.062)
  box(g,gold,0,2.251,-.468,.093,.311,.057)
  for(const s of sides){
    oval(g,gold,.101*s,2.416,-.507,.12,.047,.035).rotation.z=s*.269
    oval(g,berry,.106*s,2.417,-.584,.067,.018,.027).rotation.z=s*.269
    lozenge(s*.468,2.21,.414,.044,.079,mint)
    lozenge(s*.566,2.308,.413,.022,.041,cream)
  }
  lozenge(0,2.348,.625,.094,.098,ink)
  lozenge(0,2.348,.711,.066,.071,cream)

  // A pressure dial with three independently aimed lenses. A fan of
  // short and long ticks grades from cool mint to the coral red line.
  const cy=1.451
  for(const [z,r,c] of [[.282,.528,ink],[.358,.491,gold],[.437,.458,bronze],
    [.515,.429,plum],[.59,.35,ink]])pip(0,cy,z,r,c)
  for(let i=-8;i<=8;i++){
    const a=i*.218,dx=Math.sin(a),dy=Math.cos(a),r=i%2?.386:.364
    bar(dx*r,cy+dy*r,dx*.424,cy+dy*.424,.634,.019,i>4?coral:i<-4?mint:cream)
  }
  for(const [x,h,r] of [[-.212,1.453,.093],[-.034,1.536,.132],[.178,1.476,.111]]){
    pip(x,h,.661,r,gold)
    pip(x,h,.725,.845*r,white)
    lozenge(x-.008,h+.009,.801,r*.419,r*.734,ink)
    pip(x+.009,h+.036,.877,.189*r,mint)
  }
  for(const s of sides){
    bar(0,1.231,.111*s,1.267,.668,.029,cream)
    pip(s*.231,1.34,.692,.033,coral)
    for(let i=0;i<3;i++){
      const a=.37+.305*i
      pip(s*.39*Math.sin(a),cy-.39*Math.cos(a),.64,.021,mint)
    }
  }
}

function cabin(){
  const g=new Group()
  // Lap the recessed panels behind the end walls. Looking along either
  // wall from a corner must not reveal the moving shaft or the deck below.
  box(g,steel,0,-.062,.03,3.2,.138,2.892)
  box(g,ink,0,2.706,.03,3.2,.204,2.892)
  box(g,ink,0,1.306,1.498,3.2,2.612,.058)
  box(g,deep,0,1.681,1.462,2.942,1.687,.016)
  for(const y of [.211,.874,2.503])box(g,gold,0,y,1.426,3.1,.036,.029)
  lockstep(g)
  for(const s of sides){
    box(g,steel,s*1.608,1.306,0,.046,2.612,2.95)
    box(g,ink,s*1.406,1.309,-1.422,.41,2.618,.039)
    for(const y of [.216,.876,2.473])box(g,gold,s*1.568,y,0,.026,.044,2.8)
    for(let j=-2;j<=2;j++){
      const z=j*.55
      box(g,deep,s*1.58,1.702,z,.02,1.445,.503)
      box(g,ink,s*1.58,.53,z,.02,.467,.503)
      for(const y of [1.07,2.344])oval(g,gold,s*1.57,y,z,.016,.036,.036)
    }
    box(g,cream,s*1.326,2.604,0,.114,.016,2.329)
    box(g,bronze,s*1.331,.009,0,.061,.006,2.64)
    for(let i=-5;i<=5;i++)box(g,gold,s*1.183,.011,i*.219,.158,.006,.086).rotation.y=s*.565
    // Both corner strips are recessed into the two end walls.
    for(const k of sides){
      box(g,bronze,s*1.494,1.305,k*1.438,.109,2.61,.056)
      box(g,mint,s*1.484,1.68,k*1.407,.051,1.406,.011)
    }
  }
  for(const [y,c] of [[.015,gold],[2.587,cream]]){
    part(g,ring,c,0,y,0,.857,.857,.17).rotation.x=Math.PI/2
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      part(g,gem,i%2?jade:c,.688*Math.cos(a),y,.688*Math.sin(a),.116,.005,.038).rotation.y=-a
    }
  }
  oval(g,cream,0,2.627,0,.48,.044,.48)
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
  car.name='Lockstep freight car'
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
