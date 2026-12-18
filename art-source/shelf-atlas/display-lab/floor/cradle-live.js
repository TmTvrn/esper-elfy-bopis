// Calyx Orbit. All geometry below uses the millimetre datum from Neon's
// crystal-cradle/dimensions.json. The carton origin is the centre of its base.
import {
  BoxGeometry,BufferGeometry,CanvasTexture,CircleGeometry,Color,CylinderGeometry,
  DoubleSide,ExtrudeGeometry,Float32BufferAttribute,Group,InstancedMesh,Matrix4,
  Mesh,MeshBasicMaterial,MeshPhongMaterial,OctahedronGeometry,Path,PlaneGeometry,
  RingGeometry,Shape,ShapeGeometry,SphereGeometry,SRGBColorSpace,TextureLoader,
  TorusGeometry,Vector2,Vector3
} from 'three'
import {part,bake,strut} from './wonder.js'
import {prisms,cradleBank,sample} from './cradle-feature.js'
import {openCalyx} from './calyx-launch.js'
import {initial} from './calyx-score.js'

const {PI,sin,cos}=Math,rad=PI/180
const board=0xfff0d6,ink=0x3b1828,stamp=0x994525,copper=0xed9249,gold=0xffd591
const velvet=0x50204a,night=0x230f2d,stock=.45
const block=new BoxGeometry(),pip=new SphereGeometry(1,9,6)
const box=(g,x,y,z,w,h,d,tint)=>part(g,block,tint,x,y,z,w,h,d)
const foil=()=>new MeshPhongMaterial({vertexColors:true,shininess:42,specular:0x55382b})
const polygon=points=>new Shape(points.map(([x,y])=>new Vector2(x,y)))
const relief=(shape,depth=stock)=>new ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:6})
const frame=(x,y,r=0,h=0)=>polygon(r?
  [[x-r,h-y],[x,h-y+r],[x,h+y-r],[x-r,h+y],[r-x,h+y],[-x,h+y-r],[-x,h-y+r],[r-x,h-y]]:
  [[x,h-y],[x,h+y],[-x,h+y],[-x,h-y]])
function punch(shape,hole){
  shape.holes.push(hole)
  return shape
}
function face(rear=false){
  const f=punch(frame(58,78,0,78),frame(40,47,10,85))
  if(rear){
    punch(f,new Path().absarc(0,149.5,1.8,0,2*PI))
    punch(f,frame(8,1.5,0,141.5))
  }
  return f
}

// One aperture cut through the assembled pair. Facing a wing the other way
// engages its projecting 8 × 3.2 tongue in the notch on the far bridge.
function wing(){
  const half=polygon([[0,-38],[44,-38],[44,38],[0,38],[0,34],[-3.2,34],[-3.2,26],
    [0,26],[0,22],[16,22],[22,16],[22,-16],[16,-22],[0,-22],[0,-26],[3.2,-26],[3.2,-34],[0,-34]])
  const ramp=relief(half).rotateX(-PI/2),p=ramp.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+40+Math.abs(p.getX(i))*18/44)
  ramp.computeVertexNormals()
  return ramp
}

// The tapered stone cannot balance on a 44 mm hole. A fine clip under
// the V carries its point at 42 mm without lowering it behind the lip.
function saddle(g){
  for(const s of [-1,1]){
    strut(g,[23*s,49,0],[0,41.3,0],.69,copper)
    box(g,s*22.55,49.66,0,1.04,.46,32,gold).rotation.z=s*Math.atan2(18,44)
  }
  part(g,new CylinderGeometry(4.7,.55,4.2,12,1,true),copper,0,43.85,0)
  part(g,new TorusGeometry(4.78,.52,5,16),gold,0,45.94,0).rotation.x=PI/2
  part(g,pip,gold,0,41.33,0,.7)
}

function orbitalRail(g){
  const rail=part(g,new TorusGeometry(31,.85,5,40),copper,0,83,0,1,.88,1)
  rail.rotation.set(-68*rad,15*rad,18*rad,'YZX')
  for(const a of [-38,142]){
    const bead=new Vector3(31*cos(a*rad),27.28*sin(a*rad),0).applyQuaternion(rail.quaternion)
    bead.y+=83
    strut(g,[bead.x*.65,bead.y,bead.z*.65],bead.toArray(),.6,copper)
    part(g,pip,a<0?gold:copper,bead.x,bead.y,bead.z,a<0?2.6:1.16)
  }
}

function carton(material){
  const g=new Group(),ramp=wing()
  part(g,relief(face()),board,0,0,58-stock)
  part(g,relief(face(true)),board,0,0,-58)
  box(g,0,stock/2,0,116,stock,116-stock*2,board)
  part(g,relief(punch(frame(58,58),frame(38,38,10))),board,0,156-stock,0).rotation.x=-PI/2
  for(const s of [-1,1]){
    // Folded dust flaps end 2 mm outside the open skylight.
    box(g,s*(58-stock/2),78,0,stock,156,116-stock*2,board)
    box(g,49*s,156-1.5*stock,0,18,stock,114,board)
    box(g,51*s,1.5*stock,0,14,stock,76,board)
    box(g,44*s,29+stock/2,0,stock,58-stock,76,board)
    part(g,ramp,board,0,0,0).rotation.y=s>0?0:PI
    box(g,58.04*s,11,0,.1,22,116,ink)
    box(g,58.04*s,22.35,0,.1,.68,116,stamp)
    const logo=new Group()
    logo.position.set(58.12*s,94,0)
    logo.rotation.y=s*PI/2
    part(logo,new RingGeometry(21,22.1,36),stamp,0,0,0)
    part(logo,new RingGeometry(31,32.5,36),stamp,0,0,0,1,.39,1).rotation.z=.5
    for(let i=0;i<6;i++)part(logo,new CircleGeometry(1.8,9),stamp,29*cos(i*PI/3),29*sin(i*PI/3),0)
    g.add(logo)
  }
  box(g,0,11,-58.04,116,22,.1,ink)
  const line=punch(frame(43.6,50.6,11.9,85),frame(42.6,49.6,11.4,85))
  part(g,new ShapeGeometry(line),stamp,0,0,-58.12).rotation.y=PI
  const rim=punch(frame(42,42,12),frame(41,41,11))
  part(g,new ShapeGeometry(rim),stamp,0,156.12,0).rotation.x=-PI/2
  saddle(g)
  orbitalRail(g)
  const {geometry}=bake(g,material)
  // Keep light from flattening the folds. Occlude the interior edge
  // of each wall, the scored valley and the underside of the cradle.
  const {position:p,normal:n,color:c}=geometry.attributes
  for(let i=0;i<p.count;i++){
    if(c.getY(i)<.54||c.getZ(i)<.48)continue
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const inside=x*n.getX(i)+z*n.getZ(i)<-50
    const shade=inside ? .29+y*.0032 : y<2 ? .35 : y<59&&Math.abs(x)<45 ? .58+.007*Math.abs(x) : .93
    c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*(.18+.82*shade))
  }
  return geometry
}

function paper(w,h,paint){
  const mat=new MeshBasicMaterial({color:board})
  if(typeof document==='undefined')return mat
  const canvas=document.createElement('canvas')
  canvas.width=w*6
  canvas.height=h*6
  const ctx=canvas.getContext('2d')
  ctx.scale(6,6)
  paint(ctx)
  mat.color.set(0xffffff)
  mat.map=new CanvasTexture(canvas)
  mat.map.colorSpace=SRGBColorSpace
  mat.map.anisotropy=4
  return mat
}

function wrapper(){
  // The original 1160 × 1560 print maps only to paper. No panel spans
  // the portal, including while loading, and a local imprint works offline.
  const art=new ShapeGeometry(face()),{position:p,uv}=art.attributes
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/116+.5,p.getY(i)/156)
  art.translate(0,0,58.06)
  const mat=paper(116,156,ctx=>{
    ctx.fillStyle='#fff0d6'
    ctx.fillRect(0,0,116,156)
    ctx.fillStyle='#3b1828'
    ctx.fillRect(0,134,116,22)
    ctx.strokeStyle=ctx.fillStyle='#994525'
    ctx.textAlign='center'
    ctx.font='7px sans-serif'
    ctx.fillText('CALYX ORBIT',58,14)
    ctx.font='5px sans-serif'
    ctx.fillText('CRYSTAL CRADLE',58,129)
    ctx.translate(58,71)
    ctx.beginPath()
    for(const {x,y} of frame(43,50,11).getPoints())ctx.lineTo(x,y)
    ctx.closePath()
    ctx.stroke()
  })
  if(mat.map){
    const url=new URL('../studies/neon/vendor-art/structural/crystal-cradle/crystal-cradle-front.webp',import.meta.url)
    new TextureLoader().load(url.href,texture=>{
      texture.colorSpace=SRGBColorSpace
      texture.anisotropy=4
      mat.map.dispose()
      mat.map=texture
      mat.needsUpdate=true
    })
  }
  return {art,mat}
}

// Forty-eight sharp faces. Stagger the two crowns by half a facet, so
// each pavilion catches a different colour from the adjacent cut.
function stone({tint,glow}){
  const vertices=[],paint=[],shade=new Color(tint).multiplyScalar(.18),light=new Color(glow)
  const tones=[shade,shade.clone().lerp(new Color(tint),.47),new Color(tint),
    new Color(tint).lerp(light,.42),light,new Color(0xfffbee)]
  const ring=(y,r,a)=>Array.from({length:8},(_,i)=>[r*cos(i*PI/4+a),y,-r*sin(i*PI/4+a)])
  const foot=ring(58,17,PI/8),waist=ring(79,26.5,0),crown=ring(104,22,PI/8)
  function facet(a,b,c,t){
    vertices.push(...a,...b,...c)
    for(const [x,y,z] of [a,b,c]){
      // An amber or violet flash at the foot, cool sky at the crown.
      // Paint the two sides of the same facet from separate directions.
      const glint=x*.008+z*.006+(y-83)*.009
      const color=tones[t].clone()
      color.lerp(glint<0?shade:light,Math.abs(glint)*.68)
      if(y===42)color.lerp(light,.82)
      if(y===124)color.lerp(tones[5],.78)
      paint.push(...color.toArray())
    }
  }
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    facet([0,42,0],foot[j],foot[i],i%3)
    facet(foot[i],foot[j],waist[j],1+i%3)
    facet(foot[i],waist[j],waist[i],i%2?0:2)
    facet(waist[i],waist[j],crown[i],i%2?3:1)
    facet(waist[j],crown[j],crown[i],i%2?2:4)
    facet(crown[i],crown[j],[0,124,0],i%3===2?5:3+i%2)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new Float32BufferAttribute(paint,3))
  g.computeVertexNormals()
  return g
}

const tiers=[{y:888,z:533},{y:942,z:400},{y:996,z:267}]
function tray(root){
  const g=new Group(),mid=1026
  for(const [i,{y,z}] of tiers.entries()){
    const h=y-854
    box(g,mid,854+h/2,z,470,h,133,velvet)
    box(g,mid,y-4,z,470,3,133,copper)
    box(g,mid,y-.8,z,466,1.6,132,night)
    for(const {u,tint} of prisms){
      const x=u*1000
      box(g,x,y-.47,z,126,1,125,tint)
      box(g,x,y-.2,z,121,.54,121,ink)
      for(const s of [-1,1]){
        box(g,x+63*s,y+4,z,2,8,120,copper)
        box(g,x+63*s,y+9,z,2.2,2,120,gold)
      }
    }
    if(i>0)box(g,mid,y-11,z+66.6,470,1,.5,gold)
  }
  // The shoulders of the pick rail are 35 mm high. Drop the centre so
  // even the small inscription beneath the aperture stays visible.
  box(g,mid,877,604,470,46,10,ink)
  for(const y of [857,897])box(g,mid,y,609,470,2,2,gold)
  for(const u of [799,947,1105,1253]){
    box(g,u,883.5,603,8,53,10,copper)
    part(g,new OctahedronGeometry(1),gold,u,915,603,6,8,6)
  }
  const rail=paper(462,34,ctx=>{
    ctx.fillStyle='#3b1828'
    ctx.fillRect(0,0,462,34)
    ctx.textAlign='center'
    for(const {u,label,tint,price} of prisms){
      const x=u*1000-795
      ctx.fillStyle='#fff0d6'
      ctx.font='bold 13px serif'
      ctx.fillText(label.toUpperCase()+'   $'+price,x,21)
      ctx.fillStyle='#'+tint.toString(16).padStart(6,'0')
      for(const side of [-1,1]){
        ctx.save()
        ctx.translate(x+side*53,17)
        ctx.rotate(PI/4)
        ctx.fillRect(-3.3,-3.3,6.6,6.6)
        ctx.restore()
      }
    }
  })
  const label=new Mesh(new PlaneGeometry(462,34),rail)
  label.position.set(mid,877,609.5)
  root.add(bake(g,foil()),label)
}

function stockroom(root){
  const max=prisms.length*tiers.length,pose=new Matrix4(),active=[]
  function copies(name,geometry,material,count=max){
    const m=new InstancedMesh(geometry,material,count)
    m.name=name
    root.add(m)
    return m
  }
  const {art,mat}=wrapper()
  const shell=foil()
  const body=copies('Crystal Cradle',carton(shell),shell)
  const labels=copies('Calyx Orbit',art,mat)
  const jewel=new MeshPhongMaterial({vertexColors:true,shininess:82,specular:0xaabbd0})
  const jewels=prisms.map(p=>copies(p.id,stone(p),jewel,tiers.length))
  const flash=polygon([[0,1],[.16,.16],[.75,0],[.16,-.16],[0,-1],[-.16,-.16],[-.75,0],[-.16,.16]])
  const lights=copies('Glints',new ShapeGeometry(flash),new MeshBasicMaterial({color:0xfffee9,side:DoubleSide}))
  const count=new Map(prisms.map(p=>[p.id,p.capacity]))
  function show(id,n){
    if(id)count.set(id,n)
    active.length=0
    for(const [i,p] of prisms.entries()){
      const x=p.u*1000,mesh=jewels[i]
      mesh.count=count.get(p.id)
      // Stock feeds forward. The last piece is always at the pick rail.
      for(let j=0;j<mesh.count;j++){
        const {y,z}=tiers[j]
        pose.makeTranslation(x,y,z)
        mesh.setMatrixAt(j,pose)
        body.setMatrixAt(active.length,pose)
        labels.setMatrixAt(active.length,pose)
        active.push([x-9,y+101,z+25,j*3+i])
      }
      mesh.instanceMatrix.needsUpdate=true
    }
    body.count=labels.count=active.length
    body.instanceMatrix.needsUpdate=labels.instanceMatrix.needsUpdate=true
    lights.count=0
  }
  function shimmer(time){
    let n=0
    for(const [x,y,z,i] of active){
      const pulse=Math.max(0,cos(1.64*time+2.4*i))**20
      if(pulse<.03)continue
      const r=5.3*pulse
      lights.setMatrixAt(n++,pose.makeScale(r,r,1).setPosition(x,y,z))
    }
    lights.count=n
    lights.instanceMatrix.needsUpdate=true
  }
  // A glint can start its life behind a different carton every frame.
  lights.frustumCulled=false
  show()
  return {show,shimmer}
}

// A palm-sized armillary. The jewel turns on the inner brass hoop and
// throws six petals of light onto the fixed resonators around the rim.
function armillary(root,bus,reduced){
  const stand=new Group(),swivel=new Group(),petals=new Group()
  const base=new CylinderGeometry(1,1,1,40)
  for(const [y,h,r,tint] of [[-128,6,76,copper],[-117,16,73,ink],[-107,4,72,gold],
    [-100,10,63,velvet],[-94,2,54,copper],[-83,20,12,copper],[-72,4,19,gold]])
    part(stand,base,tint,0,y,0,r,h,r)
  part(stand,base,night,0,-92,0,51,2,51)
  for(const r of [46,29])part(stand,new TorusGeometry(r,.8,5,40),gold,0,-90.8,0).rotation.x=PI/2
  const inlay=new OctahedronGeometry(1)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    part(stand,inlay,i%2?gold:prisms[(i/2)%3].tint,37*sin(a),-91,37*cos(a),3,2,6).rotation.y=a
  }
  part(stand,new TorusGeometry(70,2.4,7,60),copper,0,0,0)
  part(stand,new TorusGeometry(65,.88,5,60),gold,0,0,0)
  for(const y of [-63,63])part(stand,base,gold,0,y,0,3,14,3)
  part(swivel,new TorusGeometry(57,1.6,6,48),gold,0,0,0)
  for(const s of [-1,1])part(swivel,base,copper,0,s*49,0,1.45,17,1.45)
  const tear=new OctahedronGeometry(1)
  // A miniature flower on the inner hoop marks the listening ring.
  const shape=new Shape()
  shape.moveTo(-2,26)
  shape.bezierCurveTo(-6,34,-17,43,-2,52)
  shape.lineTo(0,55)
  shape.bezierCurveTo(3,49,16,47,7,33)
  shape.lineTo(2,26)
  const bud=new ExtrudeGeometry(shape,{depth:.9,bevelSize:.6,bevelThickness:.7,bevelSegments:1,curveSegments:5})
  for(let i=0;i<6;i++){
    const a=i*PI/3,tone=prisms[i%3]
    const leaf=new Group()
    leaf.rotation.z=a-PI/2
    swivel.add(leaf)
    part(leaf,bud,board,0,0,-16)
    strut(leaf,[0,55,-15.6],[0,57,0],1,copper)
    for(const s of [-1,1])strut(leaf,[0,29,-14.2],[s*4,41,-14.2],.39,copper)
    part(leaf,pip,tone.tint,0,48,-13.7,2.44)
    const adorn=(g,r,tint,w,h,d,z)=>part(g,tear,tint,r*cos(a),r*sin(a),z,w,h,d).rotation.z=a
    adorn(stand,68,gold,9,7,5,0)
    adorn(stand,68,tone.tint,6,4.4,3,3)
    adorn(petals,45,tone.glow,15,5,3,8)
    adorn(petals,45,tone.tint,11,3.2,2,10)
    adorn(petals,68,tone.glow,6.6,4.9,3,4)
  }
  const mount=bake(stand,foil()),turn=bake(swivel,foil())
  const prism=new Mesh(stone(prisms[1]).translate(0,-83,0),
    new MeshPhongMaterial({vertexColors:true,specular:0xb2d5ef,shininess:82}))
  turn.add(prism)
  const rays=bake(petals,new MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false}))
  rays.visible=false
  turn.name='Orbit'
  rays.name='Prism bloom'
  mount.position.set(sample.u*1000,sample.h*1000,530)
  mount.add(turn,rays)
  root.add(mount)
  let clock=0,start=-5
  function play(){
    if(clock-start<2.5)return
    start=clock
    bus.emit('sound',[[9,0,.47,.19,2100],[16,.27,.56,.18,2600],[21,.54,.63,.17,3100],
      [25,.81,.84,.17,3300],[16,1.18,.69,.17,2400],[21,1.52,.91,.2,2900]])
  }
  function tick(t){
    clock=reduced?performance.now()/1000:t
    if(reduced)return
    const u=Math.min(1,Math.max(0,(clock-start)/2.5))
    turn.rotation.y=.52*sin(t*.92)+2*PI*u*u*(3-2*u)
    rays.visible=u>0&&u<1
    if(!rays.visible)return
    const bloom=sin(u*PI)
    rays.material.opacity=bloom
    rays.scale.setScalar(.56+.44*bloom)
  }
  prism.name='Listening prism'
  let selected=1
  function dress(i){
    if(i===selected)return
    const color=prism.geometry.attributes.color
    color.copyArray(stone(prisms[i]).attributes.color.array)
    color.needsUpdate=true
    selected=i
  }
  return {play,tick,dress}
}

export default function cradle(context,launch=openCalyx){
  const {scene,track,shop,reduced,bus}=context
  const root=new Group()
  root.name='Calyx Orbit • Crystal Cradle'
  root.position.set(cradleBank.x,0,cradleBank.z)
  root.rotation.y=cradleBank.yaw
  root.scale.setScalar(.001)
  tray(root)
  const {show,shimmer}=stockroom(root)
  const {play,tick,dress}=armillary(root,bus,reduced)
  let state=initial()
  const change=s=>{state=s;dress(s.edition)}
  bus?.on?.('start',()=>change(initial()))
  const slots=[...cradleBank.slots,{...sample,demo(){
    play()
    launch(context,{start:state,change,returnLabel:'Return to shelf'})
  }}]
  shop?.register({...cradleBank,slots},prisms,show)
  scene.add(root)
  track(root,10,.025)
  return time=>{
    if(!root.visible)return
    tick(time)
    if(!reduced)shimmer(time)
  }
}
