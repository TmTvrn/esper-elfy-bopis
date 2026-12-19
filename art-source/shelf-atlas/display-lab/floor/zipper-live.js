// Plush sampler. Each soft key is a single mesh, pivoted on the table at its
// lower seam. The knobs, patches, stitches and stuffed letters travel together.
import {BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, MeshPhongMaterial,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3} from 'three'
import {bake,part} from './wonder.js'
import {at,slots} from './zipper-feature.js'

const {PI,sin,cos,abs}=Math
const charcoal=0x191024,plum=0x50235b,shadow=0x2f1b3e,cream=0xffedc3,denim=0x183f5e
const pink=0xfb5681,gold=0xffb529,lemon=0xecff54,teal=0x009b92,jade=0x46ffc6
const orange=0xff730e,violet=0xb745fc,blue=0x176bff,red=0xf62b4c
const stitch=new BoxGeometry(),bead=new SphereGeometry(1,10,7)
const rib=new CylinderGeometry(1,1,1,14),hem=new TorusGeometry(1,.124,6,20)
const dot=(g,c,...p)=>part(g,bead,c,...p)
const tab=(g,c,...p)=>part(g,stitch,c,...p)

// A superellipsoid gives the broad upholstered faces a round plump edge
// without importing an extra mesh or baking a separate normal texture.
function padding(){
  const geo=new SphereGeometry(.5,20,12)
  const {position,normal}=geo.attributes
  const f=(v,p)=>abs(v)<1e-6?0:Math.sign(v)*abs(v)**p
  for(let i=0;i<normal.count;i++){
    const x=normal.getX(i),y=normal.getY(i),z=normal.getZ(i)
    position.setXYZ(i,f(x,.32)/2,f(y,.32)/2,f(z,.32)/2)
    const n=new Vector3(f(x,1.68),f(y,1.68),f(z,1.68)).normalize()
    normal.setXYZ(i,n.x,n.y,n.z)
  }
  return geo
}
const puff=padding()
const pad=(g,c,...p)=>part(g,puff,c,...p)
function hose(g,c,r,points,z){
  const path=new CatmullRomCurve3(points.map(([x,y])=>new Vector3(x,y,z)))
  part(g,new TubeGeometry(path,points.length*3,r,10,false),c,0,0,0)
  for(const [x,y] of [points[0],points.at(-1)])dot(g,c,x,y,z,r)
}
function spark(g,x,y,z,r,c){
  for(let i=0;i<2;i++)dot(g,c,x,y,z,r,.26*r,.26*r).rotation.z=i*PI/2
}

// A smaller creature peers through the mismatched cuff samples. Its bright
// split gaze also identifies the crinkly insert in the purple o below.
function sleeper(g,x,y,z,k){
  dot(g,charcoal,x,y,z,.121*k,.109*k,.066*k)
  dot(g,jade,x,y,z+.047*k,.102*k,.067*k,.032*k)
  dot(g,charcoal,x,y,z+.074*k,.044*k,.054*k,.014*k)
  dot(g,cream,x-.022*k,y+.013*k,z+.087*k,.012*k)
  for(const s of [-1,1]){
    dot(g,plum,x-.01*k*s,y+.073*k*s,z+.049*k,.119*k,.047*k,.037*k).rotation.z=.183
    for(let j=-1;j<2;j++)
      tab(g,pink,x+.046*j*k,y+.076*k*s+.009*k*j,z+.084*k,.025*k,.009*k,.008*k).rotation.z=.22
  }
}

function cuffs(g){
  const bend=new TorusGeometry(.214,.105,10,24,PI).rotateZ(PI)
  part(g,bend,violet,0,1.824,-.044)
  // Checkered bottom, striped and dotted upper tubes. Yellow sleeve joins
  // bridge the change in stitch direction between the three toy pieces.
  for(let i=0;i<10;i++){
    const a=(i+.5)*PI/10
    for(const s of [-1,1]){
      const r=.214+s*.041
      tab(g,(i+s/2+.5)%2?0x7936ce:0xe790ff,r*cos(a),1.824-r*sin(a),.054,
        .081,.31*r,.015).rotation.z=-a
    }
  }
  for(const s of [-1,1]){
    const x=s*.214,c=s>0?teal:orange
    part(g,rib,c,x,2.02,-.044,.105,.399,.105)
    dot(g,c,x,2.218,-.044,.105,.108,.105)
    for(let i=0;i<4;i++){
      if(s<0)part(g,rib,cream,x,1.946+i*.086,-.044,.106,.034,.106)
      else for(let j=0;j<5;j++){
        const a=(j+.5*(i%2))*2*PI/5
        dot(g,cream,x+.102*sin(a),1.935+.082*i,-.044+.102*cos(a),.024)
      }
    }
    for(let i=0;i<4;i++)part(g,rib,gold,x,1.795+.025*i,-.044,.119,.022,.119)
    part(g,hem,lemon,x,1.889,-.044,.111).rotation.x=PI/2
  }
  sleeper(g,0,1.88,-.008,1.21)
}

function cabinet(g){
  pad(g,shadow,0,1.428,-.344,2.766,1.424,.36)
  tab(g,plum,0,1.406,-.375,2.655,1.251,.304)
  for(const s of [-1,1]){
    // Stitched fabric spine, piping and a handle on each side.
    pad(g,s>0?teal:pink,s*1.32,1.428,-.353,.17,1.329,.381)
    pad(g,cream,s*1.317,.774,.113,.132,.066,.937)
    for(let i=0;i<10;i++)tab(g,cream,s*1.397,.917+.115*i,-.35,.013,.052,.025)
    part(g,hem,gold,s*1.348,.368,0,.149,.108,.121).rotation.y=PI/2
    for(let i=0;i<8;i++){
      const u=s*(.412+i*.124)
      dot(g,[pink,gold,teal,cream][i%4],u,2.114,-.278,.073,.078+.024*sin(i*.9),.067)
    }
    // Paired rows of alternating teeth meet at the ends of the name tape.
    for(let i=0;i<21;i++){
      const u=s*(.582+.036*i)
      tab(g,i%2?gold:cream,u,.65+(i%2?.017:-.017),.605,.026,.056,.021)
    }
    pad(g,pink,s*.575,.647,.607,.068,.118,.035)
    for(let i=0;i<12;i++)tab(g,gold,s*(.045+i*.112),.643,-.607,.056,.018,.014)
    for(let i=0;i<7;i++){
      const x=s*(.106+i*.179)
      part(g,rib,[pink,teal,violet,blue,gold,red,orange][i],x,1.897,-.505,.067,.186,.067)
      for(const k of [-1,1])part(g,rib,cream,x,1.897+k*.089,-.505,.074,.025,.074)
    }
  }
  cuffs(g)
}

function letter(g,i){
  const c=[orange,violet,blue,red][i]
  pad(g,plum,0,.326,0,.601,.648,.492)
  pad(g,charcoal,0,.324,.016,.591,.63,.507)
  for(const s of [-1,1])for(let j=0;j<6;j++){
    tab(g,c,-.149+j*.059,.329+s*.287,.219,.035,.009,.012)
    tab(g,c,s*.278,.167+j*.063,.211,.012,.039,.011)
  }
  if(i===0){
    hose(g,c,.094,[[.133,.487],[.037,.532],[-.118,.511],[-.172,.424],
      [-.113,.347],[.115,.288],[.173,.2],[.1,.119],[-.043,.105],[-.142,.146]],.252)
    spark(g,-.148,.433,.345,.081,charcoal)
    for(let k=0;k<3;k++)dot(g,cream,.046*k+.028,.157,.336,.012)
  }else if(i===1){
    part(g,new TorusGeometry(.193,.091,10,28),c,0,.299,.252,.972,1.003,1)
    sleeper(g,0,.297,.249,1)
    dot(g,lemon,.098,.494,.335,.019,.044,.015)
    dot(g,lemon,.14,.507,.312,.016,.022,.016)
  }else if(i===2){
    hose(g,c,.092,[[-.066,.1],[-.066,.41],[-.038,.491],[.044,.527],[.135,.516]],.252)
    hose(g,c,.071,[[-.18,.313],[.138,.313]],.251)
    for(let k=0;k<3;k++)tab(g,denim,-.066,.118+k*.041,.344,.097,.019,.01).rotation.z=-.37
    part(g,hem,cream,.108,.318,.327,.068)
    dot(g,denim,.108,.318,.325,.064,.064,.011)
    for(let k=0;k<3;k++)dot(g,jade,.08+k*.028,.305+.024*(k%2),.343,.014)
  }else{
    hose(g,c,.091,[[-.047,.535],[-.047,.195],[0,.125],[.08,.11],[.137,.131]],.252)
    hose(g,c,.081,[[-.173,.359],[.149,.359]],.252)
    part(g,hem,cream,-.023,.356,.333,.079)
    dot(g,shadow,-.023,.356,.333,.076,.076,.04)
    spark(g,-.023,.355,.375,.046,lemon)
  }
  for(const s of [-1,1]){
    const u=i%2?s*.207:s*-.209
    tab(g,cream,u,.56,.216,.073,.022,.011).rotation.z=s*.65
  }
}

const notes=[
  [[5,0,.176,.58,3200],[12,.09,.21,.32,4100]],
  [[0,0,.24,.55,1260],[7,.046,.12,.17,1600]],
  [[9,0,.091,.51,3700],[9,.069,.111,.39,3900],[9,.143,.121,.28,3300]],
  [[12,0,.091,.53,3950],[17,.11,.18,.32,4100]]
]
const chorus=[0,5,9,12,17].map((note,i)=>[note,.28+i*.143,.58,.35,2850])
const deck=.777

export default function zipperLive({scene,track,bus,player,cameras,controls,reduced}){
  const root=new Group()
  root.name='Oddsock Club & Soft Apocalypse'
  root.position.set(at.x,at.y,at.z)
  const cloth=new MeshPhongMaterial({vertexColors:true,shininess:7,specular:0x191129})
  const still=new Group()
  cabinet(still)
  root.add(bake(still,cloth))
  const keys=slots.map((u,i)=>{
    const parts=new Group()
    letter(parts,i)
    const mesh=bake(parts,cloth.clone())
    mesh.position.set(u,deck,.15)
    root.add(mesh)
    return mesh
  })
  scene.add(root)
  track(root,22,.1)

  // Sound uses the same volume, mute control and pause rules as the store.
  // Hit the last block to play a short answer in four parts.
  let browsing=false,step=0,hit=-20,time=0,finish=-20
  const hits=slots.map(()=>-20)
  bus.on('start',({mode})=>{
    browsing=mode==='browse'
    hit=finish=-20
    hits.fill(-20)
    step=0
  })
  const near=()=>{
    const u=player.x-at.x,v=player.z-at.z
    return browsing&&controls.active&&cameras.active===cameras.eyes&&
      abs(player.y-at.y)<.15&&v>.62&&v<3.12&&abs(u)<2.13&&
      cos(player.yaw)>.26&&abs(u-(v-.32)*Math.tan(player.yaw))<1.47
  }
  bus.on('action',action=>{
    if(action!=='scan'||!near()||time-hit<.21||time-finish<1.14)return
    hits[step]=hit=time
    const cue=notes[step]
    step=(step+1)%4
    if(!step)finish=time
    bus.emit('sound',step?cue:cue.concat(chorus))
  })
  function pose(t){
    // The simulation clock pauses under reduced motion. Retain timed color
    // and sound feedback there while holding the four soft bodies still.
    time=reduced?performance.now()*.001:t
    if(!root.visible)return
    const local=near()
    for(const [i,mesh] of keys.entries()){
      const elapsed=time-hits[i],echo=time-finish-.28-.143*i
      const dt=echo>=0&&echo<.5?echo:elapsed
      const pressed=dt>=0&&dt<.5
      mesh.material.emissive.setHex(pressed?0x58312b:local&&i===step?0x21132a:0)
      if(reduced)continue
      const squash=pressed?.27*sin(PI*dt/.25)*(1-2*dt):0
      mesh.scale.set(1+.26*squash,1-squash,1+.43*squash)
      mesh.rotation.x=pressed?.09*sin(dt*PI/.5):0
    }
  }
  pose(0)
  return pose
}
