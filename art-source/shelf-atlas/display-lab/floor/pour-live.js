import {coffeePaper} from './counter-paper.js'
import {
  CatmullRomCurve3,CylinderGeometry,Group,MeshPhongMaterial,SphereGeometry,
  TorusGeometry,TubeGeometry,Vector3,
} from 'three'
import {bake,part,strut} from './wonder.js'
import {STEP} from './curve.js'
import cafe,{bellControl,cafeBank,cafeItems,center} from './pour-feature.js'

const {PI,cos,sin}=Math
const navy=0x091934,coffee=0x1036b8,lake=0x1b76d6,powder=0x9fd3fa
const pine=0x073e45,mint=0x97ffe7,cream=0xfff6d6
const yolk=0xffbd3e,peel=0xff7027,brass=0xd57730,rose=0xf44665,lilac=0xc8a7ff
const drum=new CylinderGeometry(1,1,1,32),bead=new SphereGeometry(1,12,8)
const ring=new TorusGeometry(.251,.114,12,36),edge=new TorusGeometry(1,.044,6,32)
const cup=new CylinderGeometry(.5,.392,.232,36),nozzle=new CylinderGeometry(.137,.057,.113,24)
const smallCup=new CylinderGeometry(.117,.081,.163,20)
const ball=(g,c,...p)=>part(g,bead,c,...p)
const disc=(g,c,u,h,z,r,d)=>part(g,drum,c,u,h,z,r,d,r)
const lip=(g,c,h,r)=>part(g,edge,c,0,h,0,r).rotation.x=PI/2
const lean=.247
const surface=2.013,axis=.859

function group(g,x,y,z,scale=1){
  const t=new Group()
  t.position.set(x,y,z)
  t.scale.setScalar(scale)
  g.add(t)
  return t
}

// The hollow grip carries the bowl. The large demonstration is tipped
// like the printed cross-section, so a child can see the concentric pour.
function mug(g,body,glaze,demo=false){
  disc(g,navy,0,.018,0,.277,.036)
  disc(g,body,0,.053,0,.26,.053)
  lip(g,yolk,.07,.244)
  part(g,ring,body,0,.412,0)
  const bowl=group(g,0,.946,0)
  if(demo)bowl.rotation.x=lean
  part(bowl,cup,glaze,0,-.157,0)
  lip(bowl,brass,-.264,.396)
  lip(bowl,body,-.055,.483)
  lip(bowl,peel,-.008,.498)
  disc(bowl,coffee,0,-.022,0,.494,.036)
  lip(bowl,lake,-.003,.466)
  if(!demo)lip(bowl,cream,0,.267)
  else{
    // Glaze pools at the rim. A gilt drop is pressed into the sleeve.
    for(let i=-6;i<=6;i++){
      const a=i*.213,r=.471
      ball(bowl,i%2?lake:powder,r*sin(a),-.104,r*cos(a),.022,.016,.022)
    }
    ball(bowl,yolk,0,-.142,.467,.075,.084,.017)
    ball(bowl,cream,0,-.142,.484,.064,.073,.012)
    ball(bowl,coffee,0,-.149,.497,.034,.035,.012)
    ball(bowl,coffee,.008,-.12,.497,.018,.031,.009).rotation.z=-.36
  }
}

// A winding ribbon of soft serve flattens into each fluted dessert cup.
// Compress the helix towards the tip and draw it out into the final curl.
function swirl(){
  const path=[]
  for(let i=0;i<=38;i++){
    const t=i/38,a=t*PI*5.74,r=.091*(1-t**1.57)
    path.push(new Vector3(r*cos(a)+.047*t**13,.164+t*.207+.069*t**12,r*sin(a)))
  }
  const curve=new CatmullRomCurve3(path)
  const form=new TubeGeometry(curve,46,.056,8,false)
  const p=form.attributes.position
  for(let j=0;j<=46;j++){
    const t=j/46,at=curve.getPointAt(t)
    for(let k=j*9;k<j*9+9;k++){
      const v=new Vector3().fromBufferAttribute(p,k).lerp(at,t**7)
      p.setXYZ(k,v.x,v.y,v.z)
    }
  }
  form.computeVertexNormals()
  return form
}

export function orders(root,paint){
  const piles=cafeItems.map(()=>[])
  const g=new Group()
  const coil=swirl()
  for(const tier of [0,1])for(const i of [-1,0,1]){
    const x=.42*i+1.507,y=tier?1.236:1.063,z=tier?.576:1.058
    const j=i+1
    mug(group(g,x,y,z,tier?.346:.314),[mint,powder,cream][j],[pine,coffee,lake][j])
    piles[j+3].push(bake(g,paint))
    g.clear()
    const dish=group(g,-x,y,z,tier?.82:.94)
    part(dish,smallCup,tier?brass:rose,0,.081,0)
    for(let n=-3;n<=3;n++){
      const a=.426*n
      strut(dish,[.08*sin(a),.019,.08*cos(a)],[.115*sin(a),.149,.115*cos(a)],.008,cream)
    }
    lip(dish,yolk,.155,.12)
    part(dish,coil,[lilac,cream,0xffacc2][j],0,0,0)
    // A little ivory drip carries the scalloped canopy onto each order.
    ball(dish,cream,.034,.133,.108,.019,.048,.014)
    // A loop of crunchy ruby jelly tucked into the cream.
    part(dish,edge,rose,-.07,.329,.032,.051,.072,.274).rotation.z=.53
    piles[j].push(bake(g,paint))
    g.clear()
  }
  const stock=new Map()
  for(const [i,p] of cafeItems.entries()){
    stock.set(p.id,piles[i])
    for(const [j,pack] of piles[i].entries()){
      pack.name=p.name+(j?' • reserve':' • front')
      root.add(pack)
    }
  }
  return (id,count)=>stock.get(id).forEach((o,i)=>{o.visible=i>=2-count})
}

// A little measuring bell with a single movable lens and a fan of three
// hollow feelers. Its brass side hoops pivot on the wall's two bosses.
function bell(g){
  for(const s of [-1,1]){
    const u=.492*s
    strut(g,[u,2.63,.322],[u,2.63,axis],.043,brass)
    strut(g,[u,2.63,axis],[.29*s,2.63,axis],.061,yolk)
    part(g,edge,peel,u*.761,2.638,axis,.163,.238,.683).rotation.z=-s*.528
    ball(g,yolk,u,2.63,axis,.076)
    ball(g,cream,u,2.63,axis+.059,.035)
  }
  for(const i of [-1,0,1]){
    const a=-.635*i,x=.221*i,y=i?2.952:3.012
    part(g,edge,mint,x,y,axis,.094,.167,.58).rotation.z=a
    ball(g,i?rose:yolk,x-.164*sin(a),y+.164*cos(a),axis,.052)
  }
  disc(g,brass,0,2.757,.616,.086,.55).rotation.x=PI/2
  ball(g,brass,0,2.612,axis,.346,.278,.192)
  ball(g,yolk,0,2.645,axis,.347,.272,.209)
  ball(g,peel,0,2.388,axis,.154,.061,.122)
  part(g,nozzle,brass,0,2.321,axis)
  disc(g,yolk,0,2.271,axis,.074,.032)
  ball(g,pine,0,2.628,1.018,.269,.199,.077)
  ball(g,mint,0,2.628,1.046,.227,.16,.07)
  for(const s of [-1,1])for(let i=-1;i<=1;i++)
    ball(g,cream,s*(.304-.009*Math.abs(i)),2.628+.047*i,.955,.014)
}

export default function pour({scene,track,player,reduced,bus,controls,cameras,shop}){
  const paint=new MeshPhongMaterial({vertexColors:true,shininess:35,specular:0x564d49})
  const root=new Group()
  root.name='The Daily Pour • Measuring bell'
  root.position.set(center,STEP,0)
  function mount(draw,x=0,y=0,z=0){
    const g=new Group()
    draw(g)
    const mesh=bake(g,paint)
    mesh.position.set(x,y,z)
    root.add(mesh)
    return mesh
  }
  const show=orders(root,paint)
  mount(g=>{
    bell(g)
    disc(g,brass,0,1.026,axis,.389,.047)
    disc(g,yolk,0,1.056,axis,.37,.023)
    mug(group(g,0,surface-.946,axis),powder,coffee,true)
  })
  root.add(coffeePaper(axis,surface,lean))
  const iris=mount(g=>{
    ball(g,lake,0,0,0,.115,.124,.042)
    ball(g,navy,0,0,.016,.091,.1,.045)
    ball(g,cream,-.037,.042,.061,.028)
    ball(g,mint,.043,-.038,.056,.013)
  },0,2.628,1.104)
  const stream=mount(g=>{
    part(g,new CylinderGeometry(.031,.014,1,12),cream,0,-.5,0)
    ball(g,cream,0,-.976,0,.034,.109,.034)
  },0,2.266,axis)
  const foam=mount(g=>{
    for(const r of [.117,.252,.388])part(g,edge,cream,0,0,0,r,r,.306)
  },0,surface,axis)
  foam.rotation.x=lean-PI/2

  let browsing=false,clock=0,start=-10
  const facing=()=>{
    const x=player.x-center,z=player.z-axis,d=Math.hypot(x,z)
    return browsing&&controls.active&&cameras.active===cameras.eyes&&
      Math.abs(player.y-STEP)<.18&&z>.52&&d<3.48&&x*sin(player.yaw)+z*cos(player.yaw)>.72*d
  }
  bus.on('start',({mode})=>{browsing=mode==='browse';start=-10})
  function demo(){
    if(!reduced&&clock-start<1.52)return
    start=clock
    bus.emit('sound',[[4,0,.23,.26,1350],[11,.236,.35,.25,1750],[16,.537,.48,.25,2550]])
  }
  const slots=[...cafeBank.slots,{...bellControl,demo}]
  // Shop handles E for this specific button. Taking an adjacent cup must
  // not also start the valve. The legacy view has no shopping session.
  if(shop)shop.register({...cafeBank,slots},cafeItems,show,cafe.stop)
  else bus.on('action',action=>{if(action==='scan'&&facing())demo()})
  function pose(t){
    clock=t
    if(!root.visible)return
    const age=t-start,active=age<1.52,ready=facing()&&!cameras.fixed
    // Idle demonstration is silent. The running stream first reaches
    // the pool, then the tail falls away from the valve under gravity.
    const phase=active?age:ready?2.5:(t+.6)%4.36
    const head=Math.min(1,(phase/.212)**2)
    const tail=Math.min(1,(Math.max(0,phase-1.165)/.212)**2)
    const open=reduced?1:head-tail
    stream.visible=open>.001
    stream.position.y=2.266-(reduced?0:tail*.253)
    stream.scale.y=.253*open
    const spread=reduced?(active?.99:.81):phase<.212?.55:phase<1.52?.55+.45*sin(2.4*(phase-.212)):.55
    foam.scale.set(spread,spread,1)
    iris.position.x=ready&&!reduced?Math.max(-.085,Math.min(.085,.06*(player.x-center))):0
    iris.position.y=2.628-(active?.024:0)
    iris.scale.y=!reduced&&phase<.248?1-.87*sin(PI*phase/.248):1
  }
  pose(0)
  scene.add(root)
  track(root,26)
  return pose
}
