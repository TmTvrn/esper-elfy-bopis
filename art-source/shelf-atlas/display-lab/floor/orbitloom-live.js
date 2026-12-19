import {
  Color,CylinderGeometry,DynamicDrawUsage,Group,InstancedMesh,MeshPhongMaterial,
  Object3D,OctahedronGeometry,SphereGeometry,TorusGeometry,TubeGeometry,
  CatmullRomCurve3,Vector3
} from 'three'
import {bake,part} from './wonder.js'
import {loomSite} from './orbitloom-feature.js'

const {sin,cos,PI}=Math
const {x,y,z,axis}=loomSite
const ink=0x151235,blue=0x354ee3,aqua=0x38efd8,teal=0x08868b
const copper=0xff7733,brass=0xffba50,ivory=0xffefd6,pink=0xff3d99
const pegs=24,step=2*PI/pegs
const disc=new CylinderGeometry(1,1,1,56).rotateX(PI/2)
const pin=new CylinderGeometry(1,1,1,10).rotateX(PI/2)
const gem=new OctahedronGeometry(),seed=new SphereGeometry(1,10,6)
const hoop=new TorusGeometry(1,.024,6,64)
const polar=(a,r,h)=>[r*cos(a),r*sin(a),h]

// The sample cuff at the hub is made of two real strands twisting
// around each other. The clasp is built from the kit on the right.
function bracelet(g){
  for(const side of [-1,1]){
    const points=[]
    for(let i=0;i<144;i++){
      const a=i*PI/72,r=.164+side*.014*cos(16*a)
      points.push(new Vector3(...polar(a,r,.318+side*.014*sin(16*a))))
    }
    const cord=new TubeGeometry(new CatmullRomCurve3(points,true),216,.015,6,true)
    part(g,cord,side>0?blue:copper,0,0,0)
  }
  part(g,disc,brass,0,0,.305,.108,.108,.035)
  part(g,disc,ink,0,0,.324,.098,.098,.012)
  part(g,seed,aqua,0,0,.335,.081,.081,.048)
  part(g,seed,ivory,-.026,.027,.376,.019,.01,.01).rotation.z=.52
  for(let i=-3;i<=3;i++){
    const a=-PI/2+i*.286
    part(g,seed,brass,...polar(a,.191-.004*i*i,.347),.022,.074,.017).rotation.z=a-PI/2
    part(g,seed,i%2?teal:aqua,...polar(a,.189-.004*i*i,.357),.018,.063,.015).rotation.z=a-PI/2
  }
  part(g,gem,pink,0,-.137,.386,.051,.054,.031)
}

function mechanism(material){
  const frame=new Group(),rim=new Group()
  part(frame,disc,ink,0,0,.113,.785,.785,.036)
  part(frame,hoop,copper,0,0,.152,.795,.795,1.226)
  for(const s of [-1,1]){
    // Little enamel vanes rise from the crest of each bobbin case.
    for(let i=-2;i<=2;i++){
      const a=-.365*i,w=.209-.021*i*i
      const u=s*1.137-sin(a)*w,h=.58+cos(a)*w
      part(frame,seed,brass,u,h,0,.063,w+.031,.029).rotation.z=a
      part(frame,seed,i%2?teal:blue,u,h,.018,.05,w+.014,.024).rotation.z=a
      part(frame,seed,aqua,u-w*.62*sin(a),h+w*.62*cos(a),.037,.021,.049,.014).rotation.z=a
    }
    part(frame,seed,copper,s*1.137,.597,.047,.078,.068,.048)
    part(frame,gem,pink,s*1.137,.613,.073,.065,.085,.054)
  }
  bracelet(frame)
  part(rim,hoop,brass,0,0,.188,.752,.752,1.26)
  part(rim,hoop,copper,0,0,.17,.655,.655,.69)
  for(let i=0;i<pegs;i++){
    const a=i*step
    part(rim,pin,brass,...polar(a,.65,.198),.035,.035,.126)
    part(rim,seed,i%2?ivory:aqua,...polar(a,.65,.267),.028,.028,.019)
    part(rim,seed,i%2?blue:copper,...polar(a,.709,.2),.042,.063,.036).rotation.z=a
    part(rim,gem,ivory,...polar(a,.711,.234),.012,.039,.009).rotation.z=a
    part(rim,seed,pink,...polar(a+step/2,.753,.22),.018)
  }
  return {frame:bake(frame,material),wheel:bake(rim,material,true)}
}

// Each step count gives the destination peg measured around the wheel.
// Two yarns run at different depths, the upper carries rows of glass beads.
const patterns=[
  {steps:[9,7],cord:[0xff9833,0x46ddd2],bead:[pink,ivory],note:4},
  {steps:[6,4],cord:[0x33d5ee,0x5861f4],bead:[aqua,brass],note:7},
  {steps:[8,5],cord:[0xfc53af,0xc387ff],bead:[ivory,0xff8c24],note:11}
]
function threadBank(rotor){
  const count=2*pegs
  const finish=new MeshPhongMaterial({shininess:65,specular:0x706775})
  function instances(geometry,n){
    const mesh=new InstancedMesh(geometry,finish,n)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    // The moving parts stay strictly within the tracked hoop.
    mesh.frustumCulled=false
    rotor.add(mesh)
    return mesh
  }
  const threads=instances(new CylinderGeometry(1,1,1,6),count)
  const beads=instances(seed,pegs*3),stamp=new Object3D()
  const tint=new Color(),p=new Vector3(),q=new Vector3()
  function dye({cord,bead}){
    for(let i=0;i<count;i++)threads.setColorAt(i,tint.set(cord[i%2]))
    for(let i=0;i<pegs;i++)for(let k=0;k<3;k++){
      beads.setColorAt(3*i+k,tint.set(k===1?bead[i%2]:brass))
    }
    threads.instanceColor.needsUpdate=beads.instanceColor.needsUpdate=true
  }
  function wind(time,steps){
    for(let i=0;i<count;i++){
      const yarn=i%2,peg=i>>1,a=peg*step
      const end=a+step*steps[yarn],h=yarn?.166:.223
      p.set(.65*cos(a),.65*sin(a),h)
      q.set(.65*cos(end),.65*sin(end),h)
      const length=p.distanceTo(q)
      stamp.position.lerpVectors(p,q,.5)
      stamp.rotation.z=(a+end)/2
      stamp.scale.set(.009,length,.009)
      stamp.updateMatrix()
      threads.setMatrixAt(i,stamp.matrix)
      if(yarn)continue
      const t=.5+.39*sin(time*1.38+a*4)
      for(let k=-1;k<=1;k++){
        stamp.position.lerpVectors(p,q,t+k*.04/length)
        stamp.scale.set(.022,k?.008:.033,.022)
        stamp.updateMatrix()
        beads.setMatrixAt(3*peg+k+1,stamp.matrix)
      }
    }
    beads.instanceMatrix.needsUpdate=threads.instanceMatrix.needsUpdate=true
  }
  return {dye,wind}
}

export default function orbitloomLive({scene,track,player,reduced,bus,cameras,controls}){
  const root=new Group()
  root.name='Orbit Loom'
  root.position.set(x,y+axis,z)
  root.rotation.y=PI
  const material=new MeshPhongMaterial({vertexColors:true,shininess:46,specular:0x583748})
  const {frame,wheel}=mechanism(material)
  root.add(frame,wheel)
  const {dye,wind}=threadBank(wheel)
  let browsing=false,index=0,changed=-1,time=0
  const steps=[...patterns[0].steps],start=[...steps]
  dye(patterns[0])
  bus.on('start',({mode})=>{browsing=mode==='browse'})
  bus.on('action',action=>{
    if(action!=='scan'||!browsing||!controls.active||cameras.active!==cameras.eyes)return
    const u=x-player.x,v=z-player.z,d=Math.hypot(u,v)
    if(Math.abs(player.y-y)>.15||v<.58||d>3.12||-u*sin(player.yaw)-v*cos(player.yaw)<d*.78)return
    start[0]=steps[0]
    start[1]=steps[1]
    changed=time
    index=(index+1)%patterns.length
    const pattern=patterns[index]
    dye(pattern)
    bus.emit('sound',[[pattern.note,0,.27,.31,3100],[pattern.note+7,.09,.38,.24,2800]])
  })
  function pose(t){
    time=t
    if(!root.visible)return
    const progress=reduced?1:Math.min(1,(t-changed)/.72)
    const ease=progress**2*(3-2*progress)
    for(let k=0;k<2;k++)steps[k]=start[k]+(patterns[index].steps[k]-start[k])*ease
    wheel.rotation.z=reduced?0:t*.158
    wind(reduced?0:t,steps)
  }
  pose(0)
  scene.add(root)
  track(root,20,.15)
  return pose
}
