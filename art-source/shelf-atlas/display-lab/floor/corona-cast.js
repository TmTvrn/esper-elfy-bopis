// Corona • Gallery 744. A hinged pair of amber facets forms the face.
// Eight graduated spheres follow a golden filament from the open palm.
import {v,ring} from './cast-loft.js'
import {mineral} from './mineral-cast.js'

const {sin,cos}=Math
const ember=0xab3713,amber=0xeb6117,apricot=0xff963b,gold=0xffbc40,sun=0xffef74
const honey=0xe89a36,leather=0x753820,shade=0x442235,ink=0x39112a,cream=0xfffbe2

export function coronaCast(){
  const {loft,vertex,stone,facet,inset,trail,finish}=mineral()

  // The ridge runs from the chin to the crown. Both eye wells and the
  // narrow mouth fold around those same two planes of calcite.
  const face=(x,y,d)=>{
    const u=x-(46-.2*(y-545))
    return v(x,y,91+d+(u<0?.64:-1.25)*u)
  }
  const rim=[[-59,543],[55,500],[80,580],[31,620]]
  loft([[vertex(v(0,562,-38),ember)],
    rim.map(([x,y],i)=>vertex(v(x-16,y-7,-8),i===3?apricot:amber)),
    rim.map(([x,y],i)=>vertex(face(x*.98,y,.01),[gold,amber,apricot,gold][i])),
    [vertex(face(46,545,0),ember)]])
  // Unequal triangular teeth catch a rim of light over the back edge.
  for(let i=0;i<7;i++){
    const x=-66+14*i,y=544+11*i
    stone(4,[[x+6,y-21,0,0,0,ember],[x+4,y,11,12,15,amber,.53],
      [x,y+8,11,8,12,gold,.53],[x-6,y+15+i*1.7,9,0,0,cream]])
  }
  const eye=[[-1,-.48],[1,-.4],[.19,1]]
  for(const [x,y,w] of [[11,557,25],[60,574,13]]){
    inset(eye,[[x,y,-23,0,0,ink],[x,y,2,w,14,ink],
      [x+1,y-1,4,w*.66,10,amber],[x+1,y-2,5,w*.58,8,sun],[x+2,y-3,6,0,0,cream]],
      (a,b,d)=>face(a,b+.29*(a-x),d))
  }
  inset([[-1,0],[-.16,-.93],[.51,-.74],[1,.6],[-.05,.39]],
    [[49,535,-30,0,0,ink],[49,535,4,21,11,ink],[49,535,6,16,7,sun],[49,535,8,0,0,cream]],
    (x,y,d)=>face(x,y+.55*(x-49),d))

  // The collar sits behind a brass pendant. The belt and tobacco-coloured
  // trouser laces are distinct from the glowing arms at shelf scale.
  stone(6,[[21,457,8,0,0,ember],[20,481,11,31,30,amber],[23,519,18,33,38,apricot],
    [26,560,24,0,0,ember]])
  facet(6,[[9,280,-1,0,0,leather],[11,330,0,56,47,leather],
    [10,371,1,62,49,honey,.01],[6,451,3,83,56,0xc97216,.04],
    [7,486,1,73,41,0xe88c22,.16],[15,494,5,37,37,leather],
    [18,484,5,0,0,shade]])
  const hem=[[-.52,-1.26],[.72,-.94],[1,.69],[.16,.82],[-1,.78]]
  inset(hem,[[11,279,-49,0,0,leather],[10,280,0,74,78,0xae4f1b],
    [15,271,50,65,78,0xc45b18],[8,266,61,0,0,honey]],(x,y,z)=>v(x,y+.10*x,z))
  stone(8,[[7,320,0,0,0,shade],[9,332,1,63,55,shade,.15],
    [10,352,1,61,53,leather,.15],[9,365,0,0,0,shade]])
  const disk=ring(10,a=>[cos(a),sin(a)])
  function coin(x,y,z,r){
    inset(disk,[[x,y,z-24,0,0,leather],[x,y,z-5,r,r,leather],
      [x,y,z,r,r,gold],[x,y,z+2,r*.82,r*.82,honey],[x-3,y+4,z+4,0,0,sun]],v)
  }
  coin(21,343,65,14)
  coin(29,434,74,22)
  for(const s of [-1,1])
    trail([[s*37+11,471,21,0,honey],[s*36+14,480,40,3.6,gold],
      [s*19+26,457,56,3,honey],[27+s,431,66,0,gold]],4)
  trail([[21,348,48,0,leather],[23,334,65,8,shade],[11,256,76,8,leather],[8,244,72,0,shade]],4)

  for(const s of [-1,1]){
    const x=s<0?-122:78,z=s<0?58:-54,t=s<0?-1:.62
    // Doubled sandal straps cross a crystal instep. Feet point apart.
    stone(6,[[x,0,z,0,0,shade],[x,0,z,33,56,shade,.13],
      [x,10,z,34,55,leather,.1],[x,21,z,32,50,apricot,.25],
      [x,44,z-19,25,28,amber],[x-t*9,54,z-17,0,0,ember]],
      p=>p.z>z+34&&p.y>11?gold:undefined)
    for(const j of [0,1]){
      const u=x-3*j,a=z+26-42*j,b=28+21*j
      trail([[u-25,b-24,a,0,shade],[u-32,b-7,a,7,leather],[u,b+3,a,7,honey],
        [u+32,b-7,a,7,leather],[u+25,b-24,a,0,shade]],4)
    }
    stone(5,[[x,19,z-18,0,0,ember],[x,37,z-17,22,22,apricot,.1],
      [x-6*t,78,z-21,21,25,gold,.12],[x-22*t,139,z-14,33,35,amber],
      [x-28*t,173,z-16,0,0,ember]])
    const knee=x-26*t
    facet(5,[[knee,127,z-14,0,0,shade],[knee,146,z-10,39,38,leather,.04],
      [knee-12*t,181,z-13,48,44,0x935031,.1],
      [36*s,298,0,49,52,leather,.09],[12*s,327,1,0,0,shade]])
    const stitch=[]
    for(let j=0;j<=7;j++){
      const t=j/7
      const u=knee*(1-t)+s*41*t, d=(z-11)*(1-t)+t*2
      stitch.push([u+(j%2?31:14)*s,160+j*18,d+36,j===0||j===7?0:3,j%2?gold:honey])
    }
    trail(stitch,4)
  }

  trail([[-26,448,3,0,ember],[-68,459,2,33,amber],[-114,423,-4,17,apricot],
    [-139,413,6,20,gold],[-182,422,32,13,amber],[-202,424,43,0,apricot]],6)
  // The raised thumb and three splayed fingertips cradle the first light.
  stone(5,[[-204,396,47,0,0,amber],[-203,405,45,26,24,apricot],
    [-205,423,48,32,27,gold],[-199,436,45,0,0,sun]])
  for(const i of [-1,0,1])
    trail([[-211,414,47+i*7,0,amber],[-227,410+i*4,48+i*14,10,gold],
      [-249,414+i*6,49+i*20,8,apricot],[-261,422+i*9,55+i*23,0,sun]],5)
  trail([[-186,418,33,0,amber],[-195,431,36,10,gold],[-210,450,26,9,apricot],
    [-221,460,23,0,sun]],5)
  trail([[33,438,11,0,ember],[80,458,-2,27,amber],[115,423,-15,18,apricot],
    [142,405,-12,22,amber],[134,377,6,18,apricot],[94,341,47,13,amber],
    [77,332,52,0,gold]],6)
  for(let i=0;i<3;i++)
    trail([[101,348,34+i,0,amber],[91,342-i*6,45+i*9,9,apricot],[73,345-i*7,55+i*5,9,gold],
      [62,335-i*9,54+i*5,0,sun]],4)

  // Graduation in radius and a shallow dip give the lights a direction.
  const pearls=[[-196,440,6],[-161,424,8],[-123,412,10],[-78,400,12],
    [-26,394,14],[39,392,17],[113,398,20],[195,414,24]]
  trail([[-199,419,50,0,amber],...pearls.map(([x,y])=>[x,y,111,1.65,gold]),[203,418,111,0,gold]],4)
  for(const [x,y,r] of pearls){
    const arc=ring(8,a=>[cos(a),sin(a)])
    inset(arc,[[x,y,111-r,0,0,cream],[x,y,111-r*.67,r*.72,r*.72,sun],
      [x,y,111,r,r,apricot],[x,y,111+r*.69,r*.7,r*.7,cream],[x,y,111+r,0,0,0xffffff]],v)
  }
  return finish(.72951,1,.34571)
}
