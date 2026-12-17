// The back of the open compact keeps its original pink shell. Seat a
// second heart in that shell, echoing the mirror and pendant on the front.
import {BufferGeometry,Float32BufferAttribute,Shape,Vector3} from 'three'
import {part} from './wonder.js'
import {bead,panel} from './gearbench-parts.js'
import {finish,group,line} from './treats-parts.js'
import {gold,linen} from './scentbar-glass.js'

const ruby=0x9d2445,brass=0xc07530,pearl=0xfff2ce,mint=0x65edd8,plum=0x411a4e
const outline=new Shape()
outline.moveTo(0,-360)
outline.bezierCurveTo(156,-246,394,-63,394,122)
outline.bezierCurveTo(394,309,174,422,0,221)
outline.bezierCurveTo(-174,422,-394,309,-394,122)
outline.bezierCurveTo(-394,-63,-156,-246,0,-360)
const edge=outline.getPoints(10).slice(0,-1)

// A ring of narrow quads follows the crown of the lid. Large triangles
// across the entire heart would disappear into the dome at its centre.
function band(g,color,outer,back,inner,front){
  const geometry=new BufferGeometry(),points=[],faces=[]
  for(const [i,{x,y}] of edge.entries()){
    points.push(x*outer,y*outer,back,x*inner,y*inner,front)
    const a=2*i,b=(a+2)%(2*edge.length)
    faces.push(a,b,a+1)
    if(inner)faces.push(a+1,b,b+1)
  }
  geometry.setAttribute('position',new Float32BufferAttribute(points,3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  part(g,geometry,color,0,0,0)
}

function sparkle(g,x,y,z,r,c){
  const points=[[0,1],[.17,.2],[.76,0],[.17,-.2],[0,-1],[-.17,-.2],[-.76,0],[-.17,.2]]
  panel(g,c,points.map(([a,b])=>[x+a*r,y+b*r]),z,16,2)
}

export function cameo(press){
  const g=group()
  band(g,ruby,1,-20,1,13)
  band(g,ruby,1,13,.953,21)
  band(g,gold,.953,21,.907,33)
  band(g,linen,.907,33,.888,32)
  band(g,brass,.888,32,.846,18)
  band(g,plum,.846,18,.405,21)
  band(g,plum,.405,21,0,24)
  const moon=new Shape()
  moon.moveTo(-12,207)
  moon.bezierCurveTo(-283,190,-272,-159,-29,-145)
  moon.bezierCurveTo(80,-139,128,-57,127,-5)
  moon.bezierCurveTo(100,-55,21,-80,-48,-44)
  moon.bezierCurveTo(-145,2,-140,153,-12,207)
  const crescent=group(g,-8,-11,0)
  crescent.scale.set(.88,.88,1)
  panel(crescent,gold,moon.getPoints(12).map(({x,y})=>[x,y]),35,36,5).glass=true
  line(crescent,pearl,6,[[-68,183,55],[-135,143,55],[-173,77,55],[-181,11,55]],15)
  // The cut jewel repeats the green drops suspended over the bow.
  panel(g,brass,[[72,186],[134,94],[72,3],[10,94]],35,26,4)
  panel(g,mint,[[72,169],[123,94],[72,21],[21,94]],51,18,4).glass=true
  panel(g,0x149c9d,[[72,93],[121,93],[72,22]],59,5,0)
  panel(g,0xc9ffed,[[72,167],[72,94],[22,94]],59,5,0)
  for(const [x,y,r] of [[209,124,37],[190,35,18],[-222,-9,22],[3,-224,32],[-13,38,23]])
    sparkle(g,x,y,29,r,pearl)
  for(const s of [-1,1]){
    // Turn the mirror's curling gold border out toward the two shoulders.
    line(g,brass,10,[[s*413,134,3],[s*450,198,3],[s*502,127,3],[s*447,-54,3],
      [s*414,-128,3],[s*459,-139,3],[s*478,-93,3]],25)
    bead(g,gold,s*479,-89,5,19)
    sparkle(g,s*535,4,0,45,gold)
    sparkle(g,s*354,-201,0,25,linen)
  }
  const jewel=finish(press,g,'Moon and pendant')
  const {position,normal}=jewel.geometry.attributes,n=new Vector3()
  // Quadratic fit to the outer face of compact.glb, in counter space.
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i)
    const z=.086*x+.23*y-.000095*x*x-.00012*y*y-.000014*x*y
    position.setZ(i,position.getZ(i)+z)
    n.fromBufferAttribute(normal,i)
    n.x-=(.086-.00019*x-.000014*y)*n.z
    n.y-=(.23-.00024*y-.000014*x)*n.z
    n.normalize()
    normal.setXYZ(i,n.x,n.y,n.z)
  }
  jewel.position.set(-42,1210,937)
  return jewel
}
