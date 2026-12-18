// The pocket tin lies on a sloping cradle. A pin passing through its
// two ears lets the lid travel left and show the chart on the inside.
import {
  CircleGeometry,Group,InstancedMesh,Matrix4,MeshPhongMaterial,TorusGeometry
} from 'three'
import {bake,part} from './wonder.js'
import {ball,box,cyl,pin,smooth} from './toy-workshop.js'
import {foldPrint} from './insert-prints.js'
import {mixSite,sampleTin} from './goo-shelf.js'

const {PI,sin,cos}=Math
const night=0x160e33,blue=0x184662,brass=0xffb128,acid=0xcaf639
const plum=0x530e6a,pink=0xfe468b,cyan=0x5bfdf1,white=0xefebfa

function casework(g){
  for(const s of [-1,1]){
    // Rest the body in the groove. The lips of the unopened lid and
    // the three bubbles all clear the rolled edge at the front.
    for(const x of [-115,115])part(g,box,blue,x+s*58,-51.5,-90,18,88,49).rotation.x=.5
    part(g,cyl,brass,0,s*31,0,9,26,9)
  }
  part(g,cyl,night,0,0,0,6,99,6)
  part(g,box,night,16,0,-18,26,48,24)
  // The spare recess catches the back of the lid. Three dimples mark
  // the three little gas bubbles that will come up from the pool.
  part(g,pin,night,-115,0,-62,108,108,22)
  part(g,new TorusGeometry(105,6,6,48),blue,-115,0,-48)
  for(let i=0;i<3;i++){
    const z=-49,x=-144+28*i,y=-31+29*i,r=10+7*i
    part(g,new TorusGeometry(r,3,6,22),i===2?brass:cyan,x,y,z)
    part(g,ball,white,x-r*.6,y+r*.6,z,r*.23,r*.23,r*.23)
  }
  part(g,pin,night,115,0,-42,110,110,69)
  part(g,pin,blue,115,0,-53,113,113,16)
  part(g,new TorusGeometry(102,5,6,48),brass,115,0,-8)
  part(g,new TorusGeometry(93,3.5,6,48),cyan,115,0,-8)
  // Concentric ripples in the viscous black liquid.
  for(let i=0;i<4;i++){
    const rim=new TorusGeometry(68-15*i,3,6,32)
    part(g,rim,[blue,0x81dd37,plum,0x8751ae][i],115-i*6,-11+i*6,-7,1,.64,1).rotation.z=.48
  }
  for(let i=0;i<18;i++){
    const t=.17*i,r=i%5===0?5:2.6
    part(g,ball,i%3?cyan:acid,115+82*cos(t),82*sin(t),-7,r,r,r*.75)
  }
}

function lid(g){
  part(g,cyl,brass,0,0,0,10,33,10)
  part(g,box,blue,8,0,13,18,28,13)
  part(g,pin,blue,115,0,17,112,112,22)
  part(g,new TorusGeometry(104,4,6,48),brass,115,0,6)
  part(g,new TorusGeometry(98,2,6,48),cyan,115,0,5)
  part(g,pin,night,115,0,30,101,101,12)
  part(g,new TorusGeometry(102,4,6,48),brass,115,0,30)
  part(g,new TorusGeometry(90,4,6,48),blue,115,0,35)
  part(g,pin,brass,115,19,38,46,46,9)
  // The same three stripes and setting sun as the lacquer tins.
  for(let j=0;j<3;j++)
    part(g,box,[cyan,pink,plum][j],115,2-j*14,44,149-j*22,11,5)
  part(g,ball,brass,221,0,17,15,23,16)
  part(g,ball,white,226,7,28,4,7,4)
}

export function lagoonChart(parent,shop,bus,reduced){
  const root=new Group(),axis=new Group()
  root.name='Black Lagoon • pocket tin'
  root.position.set(sampleTin.x,sampleTin.y,sampleTin.z)
  root.scale.setScalar(.001)
  root.rotation.x=-.5
  parent.add(root)
  const metal=new MeshPhongMaterial({vertexColors:true,shininess:81,specular:0x374356})
  const bowl=new Group(),top=new Group()
  casework(bowl)
  lid(top)
  root.add(bake(bowl,metal),axis)
  axis.name='Black Lagoon • hinge'
  const chart=foldPrint('lagoon-depths',new CircleGeometry(96.5,52))
  chart.position.set(115,0,5.4)
  chart.rotation.y=PI
  axis.add(bake(top,metal),chart)

  const foam=new Group()
  part(foam,ball,acid,0,0,0)
  part(foam,ball,cyan,0,.06,.34,.94,.91,.82)
  part(foam,ball,white,-.33,.43,1,.28,.16,.128)
  const drop=bake(foam,metal),bubbles=new InstancedMesh(drop.geometry,metal,3)
  bubbles.name='Black Lagoon • three gas bubbles'
  bubbles.frustumCulled=false
  root.add(bubbles)
  const matrix=new Matrix4()
  function pose(t){
    axis.rotation.y=-(PI-.168)*smooth(t/.65)
    bubbles.visible=t>.52
    for(let i=0;i<3;i++){
      const up=smooth((t-.52-.123*i)/.228)
      const r=(7+6*i)*up
      bubbles.setMatrixAt(i,matrix.makeScale(r,r,r).setPosition(100+13*i,-43+30*i+up*13,-9+up*27))
    }
    bubbles.instanceMatrix.needsUpdate=true
  }

  let now=0,start=0,value=shop?0:1,target=value,from=value
  pose(value)
  function tick(t){
    now=t
    if(value===target)return
    const dt=reduced?1:Math.min(1,(t-start)/1.32)
    value=dt===1?target:from+(target-from)*dt
    pose(value)
  }
  function demo(){
    target=1-target
    from=value
    start=now
    bus?.emit('sound',target?[[3,0,.08,.2,940],[8,.72,.16,.12,1750],[12,.89,.13,.15,2100],
      [19,1.07,.19,.15,2940]]:[[7,.31,.19,.16,1040],[-2,.79,.13,.2,740]])
    tick(now)
  }
  const {x:u,y:h,z:front}=sampleTin
  const slot={u,h,w:.51,height:.286,demo,
    get label(){return target?'Close Black Lagoon tin':'Open Black Lagoon tin'}}
  const bank={...mixSite,venue:'goo',y:0,yaw:0,front,reach:2.34,slots:[slot]}
  const stop={name:'Goo Crew • Black Lagoon',x:bank.x+u,y:0,z:bank.z+front+1.79,
    yaw:0,pitch:Math.atan2(h-1.65,1.79)}
  shop?.register(bank,[],()=>{},stop)
  return {root,tick}
}
