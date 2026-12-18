import {Group,InstancedMesh,Matrix4} from 'three'
import {box,disc,hoop,post,rounded} from './gearbench-parts.js'
import {group,label,line,finish} from './treats-parts.js'
import {smooth} from './toy-workshop.js'
import {glassPress} from './scentbar-art.js'
import feature,{action,bank,sale,trellis} from './lunarvine-feature.js'
import {brass,clay,crescent,frond,gold,linen,pine,stem} from './lunarvine-crescent.js'

const {sin,cos,PI}=Math
const center=-1230
export const editions=[
  ['retail__lunar-vine-grove','face',[18,0,475,512]],
  ['retail__lunar-vine-grove','mark',[0,36,512,439]]
]
const cells=[[8,8,475,512],[495,8,512,439],[495,455,510,92],[495,555,510,92],[8,550,458,81]]
function tickets(type){
  type(0,'LUNAR VINE','#ffdca3','#133a36','bold 67px serif')
  type(1,'','#fce8be','#143728','20px serif')
  type(2,'TURN THE WHEEL','#ffc65a','#172635','900 60px system-ui')
  type(3,'TRELLIS   $'+trellis.price,'#103831','#fff4cd','900 68px system-ui')
  type(4,'L U N A R   V I N E','#103831','#fff4cd','bold 53px serif')
}
export const leafPrints=(embedded,onReady)=>glassPress({editions,cells,width:1024,height:688,tickets},embedded,onReady)

function kit(){
  const g=group()
  rounded(g,clay,0,216,0,456,432,182,8)
  box(g,linen,0,215,0,451,420,185)
  label(g,1,0,242,94,373,320)
  box(g,pine,0,42,94,449,58,3)
  label(g,4,0,42,96,387,52)
  for(const s of [-1,1])box(g,brass,206*s,217,94,9,403,4)
  return g
}

function pier(press){
  const frame=group(),g=group(frame,center)
  rounded(g,pine,0,88,0,574,176,913,25)
  box(g,brass,0,181,0,568,13,907)
  box(g,linen,0,194,0,545,13,894)
  box(g,pine,0,414,-222,556,471,62)
  for(const s of [-1,1]){
    box(g,stem,s*255,427,114,34,470,643)
    box(g,gold,s*255,433,438,12,405,6)
    box(g,pine,s*253,762,16,36,521,231)
    // A warm root climbs each end panel into the copper collar.
    const root=group(g,275*s,396,88)
    root.rotation.y=s*PI/2
    for(let i=-2;i<=2;i++)
      line(root,brass,6,[[0,253,0],[29*i,186,0],[82*i,-3,0],[115*i,-169,0]],11)
  }
  box(g,pine,0,709,0,571,113,906)
  box(g,gold,0,773,0,566,15,902)
  label(g,2,0,709,455,508,90)
  label(g,3,0,113,457,494,90)
  // The handwheel and the large arch share the same solid shaft.
  post(g,pine,0,1691,0,138,1821)
  for(const h of [813,1504,1690,2335,2480])post(g,brass,0,h,0,157,48)
  disc(g,stem,0,1130,193,207,64)
  disc(g,pine,0,1130,229,191,11)
  hoop(g,brass,0,1130,236,178,7)
  disc(g,brass,0,1130,295,14,129)
  for(const side of [-1,1]){
    const banner=group(g,0,1886,198*side)
    if(side<0)banner.rotation.y=PI
    rounded(banner,brass,0,0,0,550,583,43,16)
    rounded(banner,linen,0,0,22,529,562,13,6)
    label(banner,0,0,0,30,486,524)
    for(const s of [-1,1]){
      const x=s*172
      post(banner,brass,x,354,0,8,142)
      line(banner,brass,8,[[x,416,0],[x,424,-58],[side*103,424,-149]],7)
    }
  }
  // The back of the case is a potted cutaway facing Seed Games.
  box(g,clay,0,245,-354,526,93,172)
  for(let i=-2;i<=2;i++){
    const x=i*91
    line(g,gold,8,[[x,274,-332],[x-27,398,-334],[x+9,519,-312]],9)
    frond(g,x+9,519,-311,.48,i%2?1.83:1.31)
  }
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const a=1.2*i
    line(g,stem,12,[[side*94,793,-112],[side*(120+63*sin(a)),1093,-189],
      [side*(106+56*cos(a)),1293+44*i,-218]],11)
    frond(g,side*(106+56*cos(a)),1293+44*i,-218,.727,1.57+side*(i-1.5)*.47,.35)
  }
  return finish(press,frame,'Trellis and roots')
}

function wheel(press){
  const g=group()
  hoop(g,brass,0,0,0,104,16)
  hoop(g,gold,0,0,6,103,11)
  for(let j=0;j<3;j++)box(g,gold,0,0,0,195,16,17).rotation.z=j*PI/3
  disc(g,brass,0,0,8,35,29)
  disc(g,pine,0,0,23,25,9)
  disc(g,clay,103,0,26,23,55)
  disc(g,linen,103,0,57,17,8)
  const rim=finish(press,g,'Moon wheel')
  rim.position.set(center,1130,364)
  return rim
}

export default function lunarvine({scene,track,bus,shop,cameras,reduced,press=leafPrints()}){
  const root=new Group()
  root.name=feature.stop.name
  root.position.set(bank.x,bank.y,bank.z)
  root.rotation.y=bank.yaw
  root.scale.setScalar(.001)
  const hand=wheel(press)
  const cartons=new InstancedMesh(press.mold(kit()),press.surface,trellis.capacity)
  cartons.name=trellis.name
  for(let i=0;i<trellis.capacity;i++)cartons.setMatrixAt(i,new Matrix4().makeTranslation(center,201,-91+201*i))
  root.add(pier(press),hand,cartons)
  const curl=crescent(root,press)
  let open=!!cameras?.fixed,clock=0,start=null
  function pose(t){
    hand.rotation.z=-4.19*smooth(t)
    curl(t)
  }
  pose(+open)
  const dial={...action,
    get label(){return open?'Curl the Lunar Vine':'Unfurl the Lunar Vine'},
    demo(){
      if(start!==null)return
      open=!open
      if(reduced)pose(+open)
      else start=clock
      bus?.emit('sound',[[6,0,.34,.09,1090],[17,.28,.39,.07,2400],[open?24:11,.73,.48,.09,3600]])
    }
  }
  shop?.register({...bank,slots:[dial,sale]},[trellis],(_,n)=>{cartons.count=n},feature.stop)
  scene.add(root)
  track(root,15,.137)
  return t=>{
    clock=t
    if(start===null)return
    const f=Math.min(1,Math.max(0,(t-start)/1.28))
    pose(open?f:1-f)
    if(f===1)start=null
  }
}
