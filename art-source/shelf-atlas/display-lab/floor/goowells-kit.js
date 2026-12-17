// The assembled Sludge Wink twin well. Use millimetres throughout this file.
// Origin at the centre of the base. +Z faces the shopper.
import {
  BoxGeometry,BufferGeometry,CylinderGeometry,ExtrudeGeometry,Float32BufferAttribute,Group,
  InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,MeshPhongMaterial,OctahedronGeometry,PlaneGeometry,
  Shape,ShapeGeometry,SRGBColorSpace,TextureLoader,Vector2
} from 'three'
import {part,bake} from './wonder.js'
import {atlas,stock,tiers,columns,kit} from './goowells-feature.js'

const plum=0x48165a,rim=0x280e38,tray=0x8040ab,foil=0xb7fff6
const lime=0xc7f81a,pink=0xff62ba,ivory=0xffeed9,berry=0xf4298d,mint=0x59faff
const cube=new BoxGeometry(),gem=new OctahedronGeometry(),pot=new CylinderGeometry(1,1,1,24)
const box=(g,c,...args)=>part(g,cube,c,...args)
const polygon=pts=>new Shape(pts.map(([x,y])=>new Vector2(x,y)))
const card=(outline,depth)=>new ExtrudeGeometry(outline,{depth,bevelEnabled:false,curveSegments:6})

// Follow the cut path, including the asymmetric divider and the two 45°
// windows. The layers on top of the walls are separate ink faces.
const apron=polygon([[-71,0],[71,0],[71,24],[11,24],[11,54],[1,54],[1,24],[-71,24]])
function header(){
  const p=new Shape()
  p.moveTo(-71,54)
  p.lineTo(-71,86)
  p.bezierCurveTo(-68,94,-59,97,-50,94)
  p.bezierCurveTo(-42,91,-38,103,-29,104)
  p.lineTo(29,104)
  p.bezierCurveTo(38,103,42,91,50,94)
  p.bezierCurveTo(59,97,68,94,71,86)
  p.lineTo(71,54)
  p.closePath()
  return p
}
const crown=header()

function structure(){
  const g=new Group()
  box(g,rim,0,.6,0,142,1.2,80)
  box(g,plum,0,27,-39.3,142,54,1.4)
  part(g,card(apron,1.2),rim,0,0,38.8)
  part(g,card(crown,1.6),lime,0,0,-40)
  const side=polygon([[-40,0],[40,0],[40,90],[10,54],[0,54],[-30,24],[-40,24]])
  const edge=polygon([[-40,22],[-30,22],[0,52],[0,54],[-30,24],[-40,24]])
  const wall=card(side,1.2),trim=card(edge,.24)
  for(const s of [-1,1]){
    part(g,wall,plum,s<0?-71:69.8,0,0).rotation.y=Math.PI/2
    part(g,trim,s<0?lime:pink,s<0?-71.16:70.92,0,0).rotation.y=Math.PI/2
    box(g,tray,66.5*s,26.5,0,6,48,76)
  }
  box(g,tray,0,2.8,0,139,3.2,77)
  box(g,tray,0,26.5,-36.5,139,48,4)
  // Two coated walls with a hollow 7 mm gap. The top lock folds back
  // 12 mm over the cap between the tub and the dry spout.
  for(const u of [1.75,10.25])box(g,tray,u,28.5,0,1.5,49,72)
  box(g,rim,6,53.2,0,10,1.6,74)
  box(g,plum,6,54.45,33,10,1,12)
  // Wet well. A bright fill, a parting line and a stepped 52 mm deck.
  const tub=(c,y,r,h)=>part(g,pot,c,-31,y,0,r,h,r)
  tub(0xa5db17,26.7,32,44.6)
  tub(0xe4ffa0,46.65,32.02,4.1)
  tub(plum,49,32.16,.60)
  tub(lime,51.22,32,3.94)
  tub(0xe4ff4c,53.58,26,.84)
  for(const a of [-.92,-.73,.66,.87]){
    part(g,gem,0xfaffb2,-31+31.8*Math.sin(a),35+4*Math.sin(a*12),31.8*Math.cos(a),2,4,2)
  }
  // Dry well. Leave the beads visible in a recess behind the ivory frame.
  box(g,ivory,37,26.7,-3,52,44.6,58)
  box(g,foil,37,30,26.3,44,31,.8)
  box(g,plum,37,30,26.95,42,30,.7)
  for(const s of [-1,1])box(g,ivory,37+s*23,26.7,29,6,44.6,6)
  box(g,ivory,37,47,29,40,4,6)
  box(g,ivory,37,10,29,40,11.2,6)
  for(let i=0;i<8;i++){
    const c=[pink,lime,mint,ivory,berry][i%5],x=(i%2?1:-1)*(i<4?16.9:11.6)
    part(g,gem,c,37+x,27+(i%4)*4.28+(i>3?4:0),29.6,2.55,2.5,2.3)
  }
  box(g,plum,37,49,0,52,.6,64)
  box(g,tray,37,51.6,-26,52,4.8,12)
  box(g,berry,37,51.6,6,52,4.8,52)
  const spout=polygon([[35,-32],[63,-32],[63,-4]])
  part(g,card(spout,.36),pink,0,53.87,0).rotation.x=-Math.PI/2
  return bake(g,new MeshPhongMaterial({vertexColors:true,shininess:44}))
}

// The same strip spans the seal deck, rolls over the lip, then follows
// the side. Both 16.8 mm perforations meet the lid joint at exactly 49.
function inkFaces(){
  const points=[],coords=[],index=[]
  function point(tile,x,y,z,u,v){
    const [a,b,w,h]=atlas.tiles[tile]
    coords.push((a+w*u)/atlas.width,1-(b+h*v)/atlas.height)
    points.push(x,y,z)
  }
  function face(tile,shape,z,top,height){
    const g=new ShapeGeometry(shape,6),p=g.attributes.position
    const start=points.length/3
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i)
      point(tile,x,y,z,.5+x/142,(top-y)/height)
    }
    for(const i of g.index.array)index.push(start+i)
  }
  face('tex_crown_front',crown,-38.31,104,50)
  face('tex_collar_front',apron,40.09,54,54)
  for(const round of [true,false]){
    const n=round?10:1
    const tile=round?'tex_seal_lime':'tex_seal_pink'
    // Columns give distance along the print, height, and forward offset
    // from each well. The dry cap starts 6 mm further forward.
    const rows=round?
      [[0,54.22,-16],[16,54.22,0],[38,54.22,22],[42,54.22,26],
        [42.8,53.63,31.81],[43.6,53.18,32.49],[47,49,32.49],[96,0,32.37]]:
      [[0,54.37,-10],[16,54.37,6],[42,54.37,31.9],[42.6,53.94,32.22],
        [47,49,32.22],[96,0,32.22]]
    for(const [row,[t,y,z]] of rows.entries()){
      const start=points.length/3
      for(let j=0;j<=n;j++){
        const dx=32*(j/n-.5),curve=round&&t>=42.8
        const u=curve?z*Math.sin(dx/z):dx,v=curve?z*Math.cos(dx/z):z
        point(tile,(round?-31:37)+u,y,v,j/n,t/96)
        if(j&&row){
          const a=start+j-n-2,b=start+j-1
          index.push(a,b,a+1,a+1,b,b+1)
        }
      }
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('uv',new Float32BufferAttribute(coords,2))
  g.setIndex(index)
  return g
}

function print(){
  const ink=new MeshBasicMaterial({alphaTest:.38})
  if(typeof document!=='undefined'){
    const url=new URL('../prints/vendors/goowells-kit.webp',import.meta.url)
    ink.visible=false
    new TextureLoader().load(url.href,map=>{
      map.colorSpace=SRGBColorSpace
      map.anisotropy=8
      ink.map=map
      ink.visible=ink.needsUpdate=true
    })
  }
  return ink
}

export function kits(group){
  const box=structure(),ink=print()
  const packs=new InstancedMesh(box.geometry,box.material,kit.capacity)
  const decals=new InstancedMesh(inkFaces(),ink,kit.capacity)
  packs.name='Twin wells'
  decals.name='Wink seals'
  const pose=new Matrix4().makeScale(.001,.001,.001)
  let i=0
  for(const {y,z} of tiers)for(const x of columns){
    pose.setPosition(x,y,z)
    packs.setMatrixAt(i,pose)
    decals.setMatrixAt(i++,pose)
  }
  const [a,b,w,h]=atlas.tiles.wink
  const logo=new PlaneGeometry(.631,.631*h/w),uv=logo.attributes.uv
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,(a+uv.getX(i)*w)/atlas.width,1-(b+(1-uv.getY(i))*h)/atlas.height)
  }
  const mark=new Mesh(logo,ink)
  mark.name='Sludge Wink'
  mark.position.set(stock,1.914,1.053)
  group.add(packs,decals,mark)
  return (_,n)=>{packs.count=decals.count=n}
}
