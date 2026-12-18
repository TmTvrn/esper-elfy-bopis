// Dimensions are in millimetres. The ledge runs from Y 240 to 1190,
// inside the 1650 mm silhouette of the Puzzle Palace wall.
import {CircleGeometry,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial} from 'three'
import {bake} from './wonder.js'
import {plates} from './finders-shelf-layout.js'
import {box,rounded,disc,bead,post,hoop} from './gearbench-parts.js'
import {group,label,line,finish} from './treats-parts.js'
import {book,buttons,sale,spread} from './finders-feature.js'
import {leftPage,rightPage,firstKey,brand,price,top,bottom,edition} from './finders-press.js'

const plum=0x301333,black=0x140f29,sea=0x0e4661,velvet=0x76113d,red=0xc72e49
const gold=0xf2a63e,trim=0xc67a33,cream=0xffe4aa,leaf=0xffd574,paper=0xffefc4
const signs=[-1,1]
const U=spread.u*1000,T=sale.u*1000

function corner(g,x,y,z,s,k){
  box(g,gold,x-18*s,y,z,41,10,6)
  box(g,gold,x,y-18*k,z,10,41,6)
  disc(g,cream,x-14*s,y-14*k,z,5,5)
}

function atlas(g){
  const cradle=group(g,U,spread.h*1000,1392)
  cradle.rotation.x=-.149
  // Leave a cloth valley between separate stacks of printed signatures.
  post(cradle,velvet,0,0,-32,24,648)
  for(const s of signs){
    const leafGroup=group(cradle)
    leafGroup.rotation.y=-s*.069
    rounded(leafGroup,velvet,s*321,0,-37,640,649,25,10)
    for(const [i,color] of [gold,cream,trim,paper].entries())
      box(leafGroup,color,s*320,0,-22+i*6,622-i*3,630-i*4,6)
    label(leafGroup,s<0?leftPage:rightPage,s*300,0,0,600,600)
    for(const k of signs){
      corner(leafGroup,627*s,312*k,2,s,k)
      box(leafGroup,trim,310*s,305*k,0,594,3,3)
    }
    for(let j=-2;j<=2;j++)box(leafGroup,red,s*635,j*93,-25,8,29,8)
  }
  // A bookmark peeps out of the head of the right leaf.
  for(const s of signs){
    box(cradle,red,442+s*13,294,42,27,62,5)
    box(cradle,red,442+s*14,265,42,21,21,5).rotation.z=Math.PI/4
  }
}

function stand(g){
  box(g,plum,0,710,1186,1792,940,155)
  box(g,black,0,258,1386,1806,36,325)
  for(const u of [-889,429,890]){
    box(g,velvet,u,718,1374,23,920,316)
    box(g,gold,u,718,1535,14,920,8)
    for(const s of signs)disc(g,leaf,u,722+417*s,1540,8,6)
  }
  box(g,trim,0,1132,1373,1798,97,320)
  box(g,velvet,0,1131,1539,1789,86,18)
  label(g,brand,U,1131,1550,611,87)
  for(const s of signs){
    box(g,gold,U+s*480,1131,1550,291,6,6)
    for(const k of [-1,0,1]){
      const d=k?14:24
      box(g,cream,U+s*(478+k*38),1131,1556,d,d,9).rotation.z=.785
    }
  }
  for(let i=0;i<9;i++){
    const h=i===4?43:i%2?24:17
    box(g,i%2?gold:leaf,T+(i-4)*44,1131,1550,h,h,6).rotation.z=.785
  }
  // The cover and the running row of tokens share the same enamel artwork.
  box(g,sea,U,350,1376,1294,169,227)
  for(const [i,{u,h}] of buttons.entries()){
    const x=u*1000,y=h*1000
    rounded(g,trim,x,y,1494,135,141,23,9)
    rounded(g,black,x,y,1509,126,131,17,6)
    label(g,firstKey+i,x,y,1519,113,113)
  }
  box(g,gold,U,430,1502,1290,16,24)
  box(g,plum,T,342,1380,429,165,300)
  box(g,gold,T,425,1381,433,12,304)
  label(g,price,T,349,1534,406,84)
  // A velvet-backed recess is still finished when all four books sell.
  for(const r of [98,117])hoop(g,trim,T,735,1269,r,4)
  disc(g,gold,T,735,1268,36,9)
  for(const s of signs)box(g,sea,T+204*s,487,1385,13,116,287)
}

function collector(){
  const g=group()
  box(g,paper,0,0,0,366,512,43)
  for(let j=-2;j<=2;j++)box(g,trim,184,0,j*7,3,507,1)
  for(const k of signs){
    rounded(g,sea,0,0,25*k,381,525,10,4)
    for(let j=-2;j<=2;j++)box(g,trim,0,256*k,j*8,356,1,1.5)
  }
  post(g,velvet,-183,0,0,33,525)
  for(const y of [-224,-191,184,218])post(g,trim,-183,y,0,34,11)
  box(g,black,7,0,31,332,488,4)
  for(const s of signs){
    for(const k of signs)corner(g,7+158*s,233*k,36,s,k)
    box(g,leaf,7+s*158,0,36,4,369,4)
  }
  label(g,top,7,202,35,213,61)
  label(g,bottom,7,148,35,224,56)
  rounded(g,gold,7,-25,36,267,267,10,4)
  label(g,firstKey,7,-25,43,256,256)
  box(g,velvet,7,-194,38,271,56,8)
  label(g,edition,7,-194,43,218,56)
  return g
}

function loupe(root,press){
  const g=group()
  // The near rim and the brighter bevel also carry a pair of glints.
  for(const [r,d,c] of [[92,10,trim],[89,7,gold],[79,4,cream]])
    hoop(g,c,0,0,d===10?-3:4,r,d)
  line(g,cream,4,[[-67,46,8],[-49,66,8],[-24,77,8]],7)
  bead(g,cream,50,-69,9,5)
  post(g,gold,0,-110,0,16,37)
  post(g,velvet,0,-148,0,19,51)
  post(g,gold,0,-169,0,21,12)
  rounded(g,trim,0,-184,-10,82,28,38,6)
  disc(g,leaf,0,-182,12,10,6)
  const ring=finish(press,g,'Finders • travelling magnifier')
  root.add(ring)
  const lens=new Mesh(new CircleGeometry(76,30),new MeshBasicMaterial({map:press.surface.map}))
  lens.name='Finders • reading glass'
  ring.add(lens)
  const {position,uv}=lens.geometry.attributes
  const [x,y,w,h]=plates[0]
  function slide(u){
    // Keep the outermost crop on the paper. A 1.8× circle reads the
    // same illustration under the moving brass bezel, including its fold.
    ring.position.set(u,615,1509)
    const center=Math.min(556,Math.max(-556,u-U))
    for(let i=0;i<position.count;i++){
      const a=.5+(center+position.getX(i)/1.8)/1200
      const b=.5+(spread.h*1000-615-position.getY(i)/1.8)/600
      uv.setXY(i,(x+a*w)/press.size.width,1-(y+b*h)/press.size.height)
    }
    uv.needsUpdate=true
  }
  slide(buttons[1].u*1000)
  return {ring,slide}
}

export function binding(root,press){
  const g=group()
  stand(g)
  atlas(g)
  root.add(finish(press,g,'Finders • two leaves and key tray'))
  const books=new InstancedMesh(press.mold(collector()),press.surface,book.capacity)
  books.name='Finders and Keepers • collector books'
  const pose=new Matrix4()
  for(let i=0;i<book.capacity;i++)books.setMatrixAt(i,pose.makeTranslation(T+10,696,1307+i*69))
  root.add(books)
  // A single instanced row of jewelled lamps appears in discovery order.
  const frame=group()
  const lightMat=new MeshBasicMaterial({color:0x66ffda})
  for(const s of signs){
    box(frame,cream,59*s,0,0,5,120,3)
    box(frame,cream,0,59*s,0,118,5,3)
  }
  box(frame,cream,0,60,2,16,16,5).rotation.z=Math.PI/4
  const lamps=new InstancedMesh(bake(frame,lightMat).geometry,lightMat,buttons.length)
  lamps.name='Keepers • lit keys'
  lamps.count=0
  root.add(lamps)
  function light(found){
    lamps.count=found.length
    for(const [i,index] of found.entries()){
      lamps.setMatrixAt(i,pose.makeTranslation(buttons[index].u*1000,buttons[index].h*1000,1523))
    }
    lamps.instanceMatrix.needsUpdate=true
    if(lamps.count)lamps.computeBoundingSphere()
  }
  return {...loupe(root,press),light,show:(id,n)=>{if(id===book.id)books.count=n}}
}
