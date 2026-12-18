// The wet sample pops the W up on a column of stretchy ooze. The second
// control tips the dry carton into the cup. Beads stay until the next pop.
import {
  Color,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,MeshPhongMaterial,SphereGeometry,TorusGeometry,Vector3
} from 'three'
import {gooSite,gooBank,wet,dry,plinth,wellZ,kit} from './goowells-feature.js'
import {kits} from './goowells-kit.js'
import {wetSample,drySample,wink,toppings,stretch,piston} from './goowells-demo.js'

const {PI,sin,cos,min,max}=Math,tau=2*PI
const y=plinth+.017,surface=y+.237,mouth=dry-.156
const pop=[[1,0,.16,.24,1060],[8,.12,.135,.19,1960],[16,.252,.38,.21,3100],[11,.693,.24,.17,2210]]
const pour=[[9,0,.173,.19,2100],[6,.267,.21,.13,1720],
  ...toppings.map((_,i)=>[3+(i*7)%13,.72+.104*i,.16,.146,2300]),
  [13,1.69,.317,.215,2570],[20,1.86,.462,.17,2900]]
const mix=(a,b,t)=>a+(b-a)*t
function step(t,a,b){
  const u=min(1,max(0,(t-a)/(b-a)))
  return u*u*(3-2*u)
}

function spray(group){
  const drops=new InstancedMesh(new SphereGeometry(1,8,5),new MeshPhongMaterial({shininess:52}),32)
  drops.name='Mix-ins'
  drops.frustumCulled=false
  group.add(drops)
  const pose=new Matrix4(),color=new Color()
  function add(c,x,h,z,r,f=1){
    pose.makeScale(r,r*f,r).setPosition(x,h,z)
    drops.setColorAt(drops.count,color.set(c))
    drops.setMatrixAt(drops.count++,pose)
  }
  function paint(t,popping,filling,charged){
    drops.count=0
    if(filling){
      // A staggered stream from the folded spout to the clear side of
      // the basin. Every arc ends inside the 180 mm raised inner lip.
      for(let i=0;i<21;i++){
        const f=(t-.666-.034*i)/.365
        if(f<0||f>1)continue
        const x=mix(mouth-.151,wet+.109+.027*cos(i),f)
        const h=mix(y+.363,surface,f)+.123*f*(1-f)
        const z=wellZ+mix(.122+.028*cos(i*3),.076+.022*sin(i*4),f)
        add(toppings[i%6],x,h,z,.014+.003*sin(i))
      }
    }
    for(let i=0;i<12;i++){
      const a=tau*i/12
      if(popping){
        const f=(t-.147-.043*(i%4))/.596
        if(f<0||f>1)continue
        const radius=.101+.093*f
        const ht=surface+(.106+.021*(i%5))*4*f*(1-f)
        add(charged?toppings[i%6]:i%2?0xebff63:0x98ef00,wet+radius*cos(a),ht,
          wellZ+.154*sin(a),.019*(1-.37*f),1+.78*Math.abs(f-.5))
      }else if(charged){
        const f=filling?step(t,1.027+.052*i,1.151+.052*i):1
        if(f>0)add(toppings[i%6],wet+.145*cos(a),surface-.004,
          wellZ+.139*sin(a),.02*f,1.08)
      }
    }
    drops.visible=drops.count>0
    if(drops.visible){
      drops.instanceMatrix.needsUpdate=true
      drops.instanceColor.needsUpdate=true
    }
  }
  return paint
}

export default function gooWells({scene,track,bus,reduced,shop}){
  const table=new Group()
  table.name='Gloop Lab • Sludge Wink'
  table.position.set(gooSite.x,0,gooSite.z)
  table.rotation.y=gooSite.yaw
  const show=kits(table)
  const {toy,blink,syrup}=wink(),{body,fold}=drySample()
  const cup=wetSample()
  cup.position.set(wet,y,wellZ)
  const column=stretch()
  const rim=new Mesh(new TorusGeometry(1,.027,5,36),new MeshBasicMaterial({color:0xf5ffc3}))
  rim.rotation.x=-PI/2
  rim.position.set(wet,surface+.004,wellZ)
  table.add(cup,toy,body,column,rim)
  const paint=spray(table)
  const arm=piston()
  const base=new Vector3(dry,y-.011,wellZ-.228),axle=new Vector3(),up=new Vector3(0,1,0)
  table.add(arm)
  scene.add(table)
  let clock=0,start=-10,action=-1,charged=false

  function draw(t){
    const popping=action===0&&t<1.27, filling=action===1&&t<2.38
    const wind=popping?step(t,0,.147)-step(t,.147,.24):0
    const jump=popping?step(t,.125,.373)-step(t,.41,.793)+.21*(step(t,.784,.923)-step(t,.935,1.15)):0
    const lift=filling?step(t,.073,.619)-step(t,1.583,2.065):0
    const tip=filling?step(t,.323,.685)-step(t,1.435,1.874):0
    const flap=filling?step(t,0,.307)-step(t,1.932,2.286):0
    body.position.set(mouth-.135*lift,y+.266+.097*lift,wellZ)
    body.rotation.z=1.727*tip
    fold.rotation.x=-2.831*flap
    axle.set(.156,-.136,-.228).applyQuaternion(body.quaternion).add(body.position)
    arm.position.copy(base)
    arm.scale.y=axle.distanceTo(base)
    arm.quaternion.setFromUnitVectors(up,axle.sub(base).normalize())
    syrup.position.y=18*jump-27*wind
    const bounce=reduced||!shop?0:.004*sin(clock*2.91)
    const height=.15*jump+bounce+(reduced&&action===0?.045:0)
    toy.position.set(wet-.049*lift,surface-.024+height,wellZ)
    toy.scale.set(1+.076*wind-.19*lift,1-.334*wind+.096*jump-.136*lift,1)
    toy.rotation.z=.194*jump+.154*lift-.105*wind
    toy.rotation.y=.156*lift+3*bounce
    const winked=jump>.42||tip>.12||(reduced&&action===1)
    blink(winked?1:reduced||!shop?0:Math.max(0,cos(1.62*clock+2.7))**138)
    column.position.set(wet,surface-.012,wellZ)
    column.scale.set(.152,.023+height,.106)
    const wave=popping?step(t,.621,1.173):filling?step(t,.981,1.85):0
    rim.visible=wave>0&&wave<1
    rim.scale.setScalar(.069+.112*wave)
    paint(t,popping,filling,action===1||(popping&&charged))
  }
  function touch(i){
    if(!reduced&&clock-start<(action===0?1.2:2.33))return
    charged=action===1
    start=clock
    action=i
    draw(reduced?3:0)
    bus?.emit('sound',i===0?pop:pour)
  }
  const slots=gooBank.slots.map((s,i)=>s.id?s:{...s,demo:()=>touch(i)})
  shop?.register({...gooBank,slots},[kit],show)
  // For catalogue shots hold the dry well mid-pour. Explore starts with
  // both wells on their plinths. With motion off, show only the outcome.
  if(!shop)action=1
  draw(shop?0:1.16)
  track(table,12,.065)
  return time=>{
    clock=time
    if(!reduced&&shop&&table.visible)draw(clock-start)
  }
}
