// The station faces +Z. Everything mounts on the existing metal rack,
// clear of the shelf lips and the player's collision radius.
import { BoxGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, DoubleSide, Group,
  InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, Raycaster, SRGBColorSpace, TorusGeometry } from 'three'
import { assetUrl } from '../lab/api.js'
import { stops, items } from './pickup-route.js'
import { pin } from './pickup-order.js'
import { distance } from './pickup-walk.js'
import { bake, part } from './wonder.js'

const ink='#20193b',mint='#7af2cd',gold='#ffcf59',teal='#08787e',paper='#fff1cc',berry='#e54750'
const cube=new BoxGeometry(),button=new CylinderGeometry(1,1,1,12).rotateX(Math.PI/2)
function mold(build){
  const g=new Group()
  const box=(x,y,z,w,h,d,c,a=0)=>{part(g,cube,c,x,y,z,w,h,d).rotation.z=a}
  const stud=(x,y,z,r,c)=>part(g,button,c,x,y,z,r,r,.016)
  build(box,stud,g)
  return bake(g,new MeshBasicMaterial({vertexColors:true}))
}

function print(text,c,x,y,z,w,h,strip=false){
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=192
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=ink
  ctx.beginPath()
  ctx.roundRect(0,0,512,192,23)
  ctx.fill()
  ctx.strokeStyle=c
  ctx.lineWidth=8
  ctx.strokeRect(12,12,488,168)
  ctx.fillStyle=c
  ctx.font='950 104px system-ui'
  ctx.textAlign='center'
  ctx.fillText(text,256,strip?108:131,436)
  if(strip){
    for(let i=0;i<34;i++)ctx.fillRect(54+i*12,124,2+(i*7%8),34)
  }
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  const plate=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map,alphaTest:.5}))
  plate.position.set(x,y,z)
  return plate
}

const rack=stops.retrieve.x-stops.stage.x
function counter(){
  const station=new Group()
  station.position.set(stops.stage.x,1.416,stops.stage.z)
  // Allow a 10 cm near plane even when walking flush against the rack.
  station.scale.z=.72
  station.add(mold((box,stud)=>{
    // Rubber bumpers, a brass bezel and turquoise scan line.
    box(0,0,.042,1.089,.493,.081,ink)
    box(0,0,.091,1.025,.447,.049,gold)
    for(const s of [-1,1]){
      box(s*.515,0,.092,.066,.325,.079,teal)
      for(const y of [-.173,.173])stud(s*.492,y,.121,.022,paper)
      box(s*.11,-.209,.12,.193,.019,.021,mint)
    }
    // A chunky reader docked on the left, trigger facing the grip.
    box(-.766,-.075,.043,.344,.294,.078,ink)
    box(-.747,-.021,.09,.129,.403,.064,gold,-.23)
    box(-.769,-.101,.126,.085,.195,.035,teal,-.23)
    box(-.659,.031,.1,.064,.09,.072,berry,-.23)
    box(-.705,.144,.089,.33,.187,.099,ink,-.23)
    box(-.705,.147,.145,.277,.094,.026,teal,-.23)
    box(-.705,.146,.162,.207,.024,.011,mint,-.23)
    // A thermal printer feeds the duplicate from its lower slot.
    box(0,.594,.045,.847,.401,.09,ink)
    box(0,.611,.098,.787,.308,.049,teal)
    box(0,.692,.127,.736,.084,.036,mint)
    box(0,.566,.125,.55,.077,.032,ink)
    stud(.323,.576,.141,.035,gold)
    box(0,.443,.139,.456,.216,.016,paper)
    // Recessed bag cubby, locator lights and a fluted shelf edge.
    box(rack,.097,.009,1.038,.729,.017,ink)
    box(rack,.092,.022,.91,.634,.014,'#18465c')
    box(rack,-.248,.089,1.068,.081,.17,teal)
    box(rack,-.241,.173,1.068,.029,.008,mint)
    for(const s of [-1,1]){
      box(rack+s*.49,.101,.056,.054,.69,.091,teal)
      box(rack+s*.49,.244,.108,.028,.183,.012,mint)
      stud(rack+s*.49,-.138,.104,.027,gold)
    }
    box(rack,.454,.059,1.035,.069,.096,gold)
  }))
  station.add(print('STAGE 03',gold,0,.004,.118,.891,.363,true),
    print('RILL  03',paper,0,.445,.149,.419,.174,true))
  return station
}

function parcel(){
  const bag=new Group()
  bag.add(mold((box,stud,g)=>{
    const loop=new TorusGeometry(.166,.021,6,20,Math.PI)
    for(const z of [-.042,.042]){
      part(g,loop,berry,0,.229,z)
      for(const s of [-1,1])box(.166*s,.189,z,.042,.09,.042,berry)
    }
    box(0,0,0,.669,.412,.112,'#ffad43')
    box(0,-.171,0,.689,.071,.121,'#dd6131')
    box(0,.181,0,.708,.059,.12,gold)
    for(const s of [-1,1]){
      box(.321*s,.012,.06,.04,.364,.012,'#f88136',-.074*s)
      stud(.166*s,.176,.067,.024,berry)
    }
    box(0,-.017,.066,.526,.278,.016,paper)
    box(0,.121,.079,.117,.036,.008,mint,-.105)
  }))
  bag.add(print('BAG 1',mint,0,-.019,.076,.489,.231,true))
  return bag
}

// The shopper's eye camera belongs to the player rig. Keep the tote in
// its lower left corner at a depth just beyond the 10 cm near plane.
function cart(eye){
  const tote=new Group()
  const tag=print('TOTE 03',mint,0,-.126,.172,.54,.187,true)
  eye.add(tote)
  tote.add(mold((box,stud)=>{
    box(0,-.11,0,.986,.306,.325,teal)
    box(0,.017,-.16,1.024,.057,.056,mint)
    for(const s of [-1,1]){
      box(.48*s,-.012,0,.057,.114,.389,mint)
      stud(s*.416,-.079,.172,.038,gold)
    }
    box(0,.021,.171,1.046,.064,.054,mint)
    box(0,-.023,.181,.986,.024,.029,gold)
  }),tag)
  const boxes=items.map((item,i)=>{
    const box=new Mesh(cube,new MeshBasicMaterial({color:[0xaac2ff,0x168bcc,0xf4ab38][i]}))
    box.scale.set(.277,.342,.13)
    box.position.set((i-1)*.298,.125+(i%2)*.061,-.032)
    box.rotation.z=(i-1)*-.049
    const tex=new CanvasTexture(document.createElement('canvas'))
    tex.colorSpace=SRGBColorSpace
    const img=new Image()
    img.onload=()=>{
      const [u,v,r,t]=item.uv
      tex.image.width=tex.image.height=128
      const ctx=tex.image.getContext('2d')
      ctx.fillStyle=paper
      ctx.fillRect(0,0,128,128)
      ctx.drawImage(img,u*img.width,(1-t)*img.height,(r-u)*img.width,(t-v)*img.height,0,0,128,128)
      tex.needsUpdate=true
    }
    img.src=assetUrl(item.source)
    const face=new Mesh(new PlaneGeometry(.95,.76),new MeshBasicMaterial({map:tex}))
    face.position.set(0,.09,.506)
    box.add(face)
    tote.add(box)
    return box
  })
  return {tote,boxes,tag}
}

export function pickupProps(scene,eye){
  const station=counter(),bag=parcel(),{tote,boxes,tag}=cart(eye)
  const reader=new Raycaster(), center={x:0,y:0}
  const code=print(pin,mint,stops.bay.x,1.14,-4.555,1.14,.43)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let lift=0,previous,changed=0
  const trail=new InstancedMesh(new CircleGeometry(.095,8),new MeshBasicMaterial({color:gold,side:DoubleSide}),90)
  const stamp=new Object3D()
  stamp.rotation.x=-Math.PI/2
  trail.frustumCulled=false
  const group=new Group()
  group.add(station,code,trail)
  scene.add(group)
  group.visible=tote.visible=false
  return {
    hide(){group.visible=tote.visible=false;previous=null},
    scanTote(){
      if(!tote.visible||lift<1)return null
      tag.updateWorldMatrix(true,false)
      reader.setFromCamera(center,eye)
      return reader.intersectObject(tag,false).length?'tote03':null
    },
    show(order,ready){
      group.visible=tote.visible=true
      trail.visible=!ready
      code.visible=['verify','handoff'].includes(order.phase)
      const staged=order.phase==='retrieve'
      const packed=code.visible||order.phase==='stage'||order.phase==='tag'
      bag.visible=staged||packed
      bag.children[1].visible=order.phase!=='tag'
      const mount=staged?station:tote
      if(bag.parent!==mount)mount.add(bag)
      if(staged)bag.position.set(rack,0,.089)
      else bag.position.set(0,.156,0)
      // Bring the receiving tag under the scanner. A second scan on the
      // package itself cannot put it into the cart.
      if(order.phase!==previous){changed=order.elapsed; previous=order.phase}
      const receiving=order.phase==='tote'||order.phase==='cart'
      const t=reduced||order.phase==='cart'?1:Math.min(1,(order.elapsed-changed)/.22)
      lift=receiving?t*t*(3-2*t):0
      const span=.145*Math.tan(eye.fov*Math.PI/360)
      const size=span*Math.min(.54+.55*lift,eye.aspect*(.353+.694*lift))
      tote.scale.setScalar(size)
      tote.position.set(-.647*eye.aspect*span*(1-lift),-.79*span*(1-lift)+.17*size*lift,-.145)
      tote.rotation.set(-.32*(1-lift),.44*(1-lift),0)
      boxes.forEach((b,i)=>{
        const held=order.phase==='tote'&&i===order.index
        b.visible=!packed&&!staged&&(held||i<order.picked)
        b.position.y=.125+(i%2)*.061+(held?.104:0)
      })
    },
    trace(player,points){
      let previous=player,n=0
      for(const p of points){
        const len=distance(previous,p)
        for(let k=.27;k<len&&n<90;k+=.49){
          const t=k/len
          stamp.position.set(previous.x+(p.x-previous.x)*t,previous.y+(p.y-previous.y)*t+.048,previous.z+(p.z-previous.z)*t)
          stamp.updateMatrix()
          trail.setMatrixAt(n++,stamp.matrix)
        }
        previous=p
      }
      trail.count=n
      trail.instanceMatrix.needsUpdate=true
    }
  }
}
