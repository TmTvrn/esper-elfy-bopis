import {
  BoxGeometry,CylinderGeometry,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,
  MeshPhongMaterial,OctahedronGeometry,Shape,ShapeGeometry
} from 'three'
import {bake,part} from './wonder.js'
import {board,pair,prism,specimen} from './deep-glow-pack.js'
import {bubble,packedPin,samplePin} from './plume-shard.js'
import {panels,printRun} from './deep-glow-art.js'
import {clasp,deck,deepBank,products,reserve,stage} from './deep-glow-feature.js'

const {PI,cos,sin}=Math
const ink=0x171431,indigo=0x36265a,violet=0x6935c2,lilac=0xcaa0ff
const copper=0xa65437,gold=0xffd177,ice=0x91ffec,silver=0xc2dbe6
const cube=new BoxGeometry(),base=new CylinderGeometry(1,1,1,16)
const pivot=new CylinderGeometry(1,1,1,10).rotateX(PI/2),jewel=new OctahedronGeometry(1)

// Millimetres from the center of the sorting wing, relative to the new
// shelf. Both rows of legs sit on the bin dividers, clear of the scoops.
function hardware(root,material,art,portable){
  const g=new Group()
  part(g,cube,indigo,0,-18,1192,2624,36,696)
  part(g,cube,ink,0,-38,1541,2624,76,26)
  for(const y of [-3,-72])part(g,cube,gold,0,y,1555,2624,6,5)
  for(let i=-2;i<=2;i++)for(const z of [939,1378]){
    part(g,base,copper,649*i,-137,z,12,202,14)
    for(const y of [-232,-42])part(g,base,gold,649*i,y,z,17,12,18)
  }
  for(const {u,model,edge} of products){
    if(!model)continue
    for(const s of [-1,1]){
      const x=u*1000+175*s
      part(g,cube,violet,x,6,1191,9,12,677)
      part(g,cube,edge,x,12,1191,4,2,677)
    }
  }
  const x=clasp.u*1000
  part(g,cube,ink,x,179,1247,26,358,24)
  part(g,pivot,silver,x,353,1355,3.2,3.2,251)
  part(g,pivot,gold,x,353,1481,4,4,8)
  // In the portable viewer the plinth separates from the shelf.
  // Keep the normal floor on one static draw.
  if(portable){
    const mount=new Group()
    plinth(mount)
    const stand=bake(mount,material)
    stand.name='Deep Glow • plinth'
    root.add(stand)
  }else plinth(g)
  const rack=bake(g,material)
  rack.name='Deep Glow • sorting rail'
  root.add(rack,new Mesh(panels(),art))
}

function plinth(g){
  for(const [y,h,r,d,tint] of [[6,12,357,294,ink],[14,4,354,294,gold],[23,14,348,281,indigo],
    [31,2,344,274,gold],[32.5,1,332,263,ink]])
    part(g,base,tint,stage.u*1000,y,1187,r,h,d)
  const center=stage.u*1000
  for(const z of [1248,1294]){
    part(g,cube,copper,center,34,z,549,2,9)
    part(g,cube,gold,center,35.5,z,547,1,2)
  }
  for(let i=-6;i<=6;i++){
    const a=i*.176
    part(g,jewel,i%2?ice:gold,center+299*sin(a),34,1187+230*cos(a),6,2,i%2?8:14).rotation.y=a
  }
}

// Slip a thin extension over the stock row behind the opening geode.
// Both the original lip and its artwork stay in place.
function upper(root,material,art){
  const g=new Group(),y=reserve[0].bottom
  // The dark return also masks thin strips of the lower row between
  // the hanger and the mechanism, with clearance for the outer cases.
  part(g,cube,ink,0,(y-12)/2,840,2578,y-12,6)
  part(g,cube,indigo,0,y-6,991,2578,12,432)
  part(g,cube,ink,0,y-17,1027,2578,22,360)
  part(g,cube,ink,0,y+226,790,2578,452,14)
  part(g,cube,gold,0,y-7,1208,2578,7,3)
  for(const item of reserve)pair(g,item)
  const shelf=bake(g,material)
  shelf.name='Deep Glow • sealed stock'
  shelf.add(new Mesh(panels('reserve'),art))
  root.add(shelf)
}

function stockroom(root,material,art){
  const stock=new Map(),pose=new Matrix4()
  const pet=new MeshPhongMaterial({color:0xc5ffff,transparent:true,opacity:.095,
    depthWrite:false,shininess:87,specular:0xd4edff})
  for(const [i,p] of products.entries()){
    const layers=[]
    function copies(name,geometry,surface){
      const m=new InstancedMesh(geometry,surface,p.capacity)
      m.name=name
      // Both gravity lanes and the single peg feed forward after a sale.
      // Toe the outer cases in toward the visitor. Rotate around the
      // middle of each box to keep the back stock ahead of the original
      // grow kits. The physical 218 mm pitch still clears adjacent lids.
      const yaw=p.model?-p.u*.13:0
      for(let j=0;j<p.capacity;j++){
        const z=p.model?1408+102*cos(yaw)-218*j:1462-67*j
        pose.makeRotationY(yaw).setPosition(p.u*1000+102*sin(yaw),p.model?0:31,z)
        m.setMatrixAt(j,pose)
      }
      m.computeBoundingSphere()
      layers.push(m)
      root.add(m)
    }
    copies(p.id,p.model?specimen(p,material):packedPin(material),material)
    copies(p.id+' • print',panels(i),art)
    if(!p.model)copies('Plume Shard • blister',bubble(),pet)
    stock.set(p.id,layers)
  }
  return (id,count)=>{for(const layer of stock.get(id))layer.count=count}
}

// A sawn stone on a pair of linear slides. The tiers step down into the
// cavity. Each tooth sits just inside the last translucent mineral band.
function halfRock(side,material){
  const g=new Group(),outer=[[0,40],[69,48],[122,92],[161,150],[175,224],
    [156,310],[113,396],[54,441],[0,459]]
  function band(r,R,start,end,c){
    const section=new Shape()
    const point=([x,h],q)=>[x*q*side,235+(h-235)*q]
    section.moveTo(...point(outer[0],R))
    for(const p of outer.slice(1))section.lineTo(...point(p,R))
    if(r)for(let i=outer.length-1;i>=0;i--)section.lineTo(...point(outer[i],r))
    section.closePath()
    part(g,board(section,end-start),c,0,0,start)
  }
  band(0,1,-46,-20,ink)
  for(const [a,b,h,c] of [[.91,1,40,indigo],[.87,.91,48,violet],[.84,.87,45,gold],
    [.78,.84,43,0x3e327c],[.74,.78,41,lilac],[.703,.74,36,violet],[.68,.703,32,ice],
    [.61,.68,29,0x158d9f],[.51,.61,22,0x204c79]])
    band(a,b,-20,h,c)
  const crystal=prism(clasp)
  for(let i=0;i<15;i++){
    const a=(i+.5)*PI/15,r=.95+.055*sin(i*7+side)
    const x=side*104*sin(a)*r,y=235+117*cos(a)*r
    const h=35+21*cos(i*4.1+side)
    part(g,crystal,null,x,y,29,11,h,12).rotation.z=side*(PI-a)
    part(g,jewel,i%2?lilac:gold,x*1.4,235+(y-235)*1.47,49,7,13,5).rotation.z=-side*a
  }
  for(let i=0;i<6;i++){
    const a=i*PI/6+.28
    part(g,jewel,i%2?ice:lilac,side*45*sin(a),235+61*cos(a),-15,3,8,2)
  }
  // The rose seen on the clasp is first visible as a split stone.
  // Both cuts ride with the corresponding slide, leaving a perfect keyway.
  for(const [w,h,z,tint] of [[40,63,-7,silver],[35,57,2,0xa2266b],[25,48,9,0xf7509e],[12,34,15,0xffbcde]]){
    const kite=new Shape()
    kite.moveTo(0,235-h)
    kite.lineTo(w*side,235)
    kite.lineTo(0,235+h)
    kite.closePath()
    part(g,board(kite,15),tint,0,0,z)
  }
  part(g,cube,copper,side*47,42,0,85,12,77)
  const half=bake(g,material)
  half.name=side>0?'Agate • right':'Agate • left'
  return half
}

function mechanism(root,material,bus,still){
  const rig=new Group(),left=halfRock(-1,material),right=halfRock(1,material)
  const {sample,roseCut,spread}=samplePin(material)
  rig.name='Deep Glow • sliding geode'
  rig.position.x=stage.u*1000
  sample.scale.setScalar(3.44)
  const column=new Group()
  // Keep the openwork fan legible against the bright grow kit covers.
  part(column,pivot,indigo,0,251,949,321,245,9)
  part(column,pivot,ink,0,251,956,311,236,6)
  part(column,cube,ink,0,189,1006,36,314,38)
  part(column,pivot,gold,0,344,1019,36,36,78)
  const stem=new Mesh(pivot,new MeshPhongMaterial({color:copper}))
  const star=new Shape()
  star.moveTo(0,1)
  for(const p of [[.17,.21],[.84,0],[.17,-.21],[0,-1],[-.17,-.21],[-.84,0],[-.17,.21]])star.lineTo(...p)
  star.closePath()
  const glints=new InstancedMesh(new ShapeGeometry(star),new MeshBasicMaterial({color:0xfffcd9}),7)
  glints.frustumCulled=false
  rig.add(bake(column,material),stem,left,right,sample,glints)
  root.add(rig)
  const matrix=new Matrix4()
  function open(split,travel,fan,turn){
    left.position.set(-2-164*split,0,1271)
    right.position.set(2+164*split,0,1271)
    const z=1116+331*travel
    sample.position.set(0,344,z)
    stem.position.set(0,344,(z+1018)/2)
    stem.scale.set(11,11,z-1066)
    roseCut.rotation.z=turn*PI
    spread(fan)
  }
  // The slide must clear the thick folded clasp before the shaft advances.
  // Only after the pin reaches the visitor side can the fan spread.
  function smooth(t,a,b){
    const f=Math.min(1,Math.max(0,(t-a)/(b-a)))
    return f*f*(3-2*f)
  }
  let clock=0,start=-7
  function play(){
    if(clock-start<6)return
    start=clock
    bus.emit('sound',[[0,0,.44,.25,980],[7,.21,.6,.15,1410],[12,.68,.65,.15,1950],
      [19,1.06,.72,.18,2600],[24,1.31,.67,.15,3150],[28,1.49,.78,.14,3600],
      [31,1.71,.7,.14,3800],[24,2.03,1.11,.19,3140],[19,2.51,1.4,.15,2350]])
  }
  function tick(t){
    if(still){clock=performance.now()/1000;return}
    clock=t
    const age=t-start
    const f=(a,b,c,d)=>smooth(age,a,b)-smooth(age,c,d)
    const fan=f(1.36,2.08,4.13,4.78)
    open(f(0,.8,5.23,6),f(.8,1.36,4.78,5.23),fan,f(1.13,1.78,4.28,4.85))
    let n=0
    if(age>=6){
      const r=7+5*sin(t*2.7)
      glints.setMatrixAt(n++,matrix.makeScale(r,r,1).setPosition(-11,251,1304))
    }
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const pulse=Math.max(0,cos(t*2.6+j*1.8+s*.47))**24
        if(pulse<.06)continue
        const x=fan===1?115+65*j:95+33*sin(j*2)
        const y=fan===1?205+89*j:348-j*105
        const r=14*pulse
        if(fan>0&&fan<1)continue
        glints.setMatrixAt(n++,matrix.makeScale(r,r,1).setPosition(s*(x+(fan?0:right.position.x)),y,fan?1489:1331))
      }
    }
    glints.count=n
    glints.instanceMatrix.needsUpdate=true
  }
  glints.count=0
  if(still)open(1,1,1,1)
  else open(0,0,0,0)
  return {tick,play}
}

export default function deepGlow({scene,track,bus,shop,reduced,cameras,art=printRun(),portable=false}){
  const root=new Group()
  const material=new MeshPhongMaterial({vertexColors:true,shininess:39,specular:0x586179})
  root.name='Deep Glow • Crack the geode'
  root.position.set(deepBank.x,deck/1000,deepBank.z)
  root.rotation.y=deepBank.yaw
  root.scale.setScalar(.001)
  hardware(root,material,art,portable)
  if(!portable)upper(root,material,art)
  const show=stockroom(root,material,art)
  const {tick,play}=mechanism(root,material,bus,reduced||cameras?.fixed)
  const slots=[...deepBank.slots,{...stage,demo:play}]
  shop?.register({...deepBank,slots},products,show)
  scene.add(root)
  track(root,11,.04)
  return time=>{if(root.visible)tick(time)}
}
