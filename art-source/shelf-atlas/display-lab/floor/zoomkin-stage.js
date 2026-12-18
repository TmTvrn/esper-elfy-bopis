import {
  BufferGeometry,Color,CylinderGeometry,DirectionalLight,DoubleSide,Float32BufferAttribute,
  FogExp2,Group,HemisphereLight,Mesh,MeshBasicMaterial,MeshPhongMaterial,PerspectiveCamera,
  Points,PointsMaterial,Scene,TorusGeometry,WebGLRenderer
} from 'three'
import {scooterModel} from './glidebay-scooter.js'
import {circuit} from './zoomkin-course.js'
import {road} from './zoomkin-lap.js'

const {PI,sin,cos,max,min}=Math
function theatre(scene){
  scene.background=new Color(0x150f31)
  scene.fog=new FogExp2(0x331a63,.014)
  const key=new DirectionalLight(0xfff3d8,2.13)
  key.position.set(6.3,10.7,4.8)
  const rim=new DirectionalLight(0x9694ff,2.16)
  rim.position.set(-6,5,-9)
  scene.add(key,rim,new HemisphereLight(0xf3f6ff,0xaf82ff,1.92))
  const bowl=new Mesh(new CylinderGeometry(1,1.02,.82,80),new MeshPhongMaterial({color:0x292254}))
  bowl.position.y=-.79
  bowl.scale.set(15,1,11)
  scene.add(bowl)
  const points=[]
  for(let i=0;i<280;i++){
    const a=2.399963*i
    points.push(32*cos(a),3+(i%31)*.75,32*sin(a))
  }
  const stars=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(points,3))
  scene.add(new Points(stars,new PointsMaterial({color:0xffedc2,size:.094})))
}

function vehicle(scene,reduced){
  const roadFrame=new Group(),body=new Group(),model=new Group()
  const {machine,rings}=scooterModel()
  model.add(machine,rings)
  model.scale.setScalar(.00248)
  body.add(model)
  roadFrame.add(body)
  scene.add(roadFrame)
  const shadow=new Mesh(new CylinderGeometry(1,1,.01,30),
    new MeshBasicMaterial({color:0x060723,transparent:true,opacity:.47,depthWrite:false}))
  shadow.scale.set(.742,1,.225)
  shadow.position.y=.049
  roadFrame.add(shadow)
  const glow=new MeshBasicMaterial({color:0x5bd6ff,side:DoubleSide})
  for(const x of [-.459,.459]){
    const echo=new Mesh(new TorusGeometry(.147,.014,5,24),glow)
    echo.rotation.x=PI/2
    echo.position.set(x,.062,0)
    roadFrame.add(echo)
  }
  // In the fixed, distant view, a bright track marker keeps the player
  // visible between the gate arches even on narrow phones.
  const marker=new Mesh(new TorusGeometry(.9,.079,6,36),
    new MeshBasicMaterial({color:0xfff9ba,transparent:true,depthTest:false,depthWrite:false}))
  marker.rotation.x=PI/2
  marker.position.y=.077
  marker.renderOrder=3
  roadFrame.add(marker)
  return (lap,table)=>{
    marker.visible=table
    const p=road(lap.distance,lap.lane)
    const before=road(lap.distance-.23,lap.lane),after=road(lap.distance+.23,lap.lane)
    roadFrame.position.set(p.x,p.y,p.z)
    roadFrame.rotation.set(Math.atan(p.bank),PI+p.heading,-Math.atan2(after.y-before.y,.46),'YXZ')
    const racing=lap.phase==='running'
    body.position.y=.221+(racing&&!reduced ? .019*sin(lap.time*4.7):0)
    body.rotation.set(reduced?0:-lap.lean*.65,-.37*Math.atan2(lap.sideSpeed,max(2,lap.speed)),0)
    rings.material.emissive.setHex(0x1164ff).multiplyScalar(1.24+.14*lap.speed)
    glow.color.setHex(lap.speed>4?0xff9952:0x63d5ff)
  }
}

// Only this small canvas renders while the shop is paused. Release its
// WebGL resources on return. The store's renderer and camera stay put.
export function makeStage(canvas,{reduced,url,refresh}){
  const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false})
  const scene=new Scene(),camera=new PerspectiveCamera(50,1,.03,95)
  theatre(scene)
  const updateGate=circuit(scene,url,refresh),drive=vehicle(scene,reduced)
  let width=0,height=0
  function draw(lap,table,preview){
    if(width!==canvas.clientWidth||height!==canvas.clientHeight){
      width=canvas.clientWidth
      height=canvas.clientHeight
      if(!width||!height)return
      renderer.setPixelRatio(min(1.6,window.devicePixelRatio||1))
      renderer.setSize(width,height,false)
      camera.aspect=width/height
    }
    if(!width||!height)return
    const aspect=camera.aspect,show=!preview&&(lap.phase==='ready'||lap.phase==='finished')
    drive(lap,!show&&table)
    updateGate(lap,!table)
    if(show){
      camera.fov=40
      const zoom=max(1,.99/aspect)
      camera.position.set(.978*zoom,1.075+.68*zoom,4.9+2.31*zoom)
      camera.lookAt(0,1.005,4.9)
    }else if(table){
      const distance=max(26,6.4+30/aspect)
      camera.fov=46
      camera.position.set(0,distance*.74,distance*.673)
      camera.lookAt(0,.95,0)
    }else{
      const p=road(lap.distance-2.99,lap.lane*.43)
      const aim=road(lap.distance+1.055,lap.lane*.55)
      camera.fov=58+max(0,1.2-aspect)*18
      camera.position.set(p.x,p.y+1.81,p.z)
      camera.lookAt(aim.x,aim.y+.701,aim.z)
    }
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
  }
  return {draw,dispose(){
    const geometries=new Set(),materials=new Set()
    scene.traverse(o=>{
      if(o.geometry)geometries.add(o.geometry)
      if(o.material)materials.add(o.material)
    })
    for(const geometry of geometries)geometry.dispose()
    for(const material of materials){
      material.map?.dispose()
      material.dispose()
    }
    renderer.dispose()
    renderer.forceContextLoss()
  }}
}
