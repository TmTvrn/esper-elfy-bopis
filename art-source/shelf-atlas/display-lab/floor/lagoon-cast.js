// Lagoon, Gallery 763. The five layers in the drop repeat down
// the glass dancer. A linen sash spirals from shoulder to hip.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,max,abs,PI}=Math
const pool=0x35b9c4,teal=0x207386,sea=0x70dbd6,clear=0xacfff7,
  water=0x9ec9c7,silver=0xdbe8dd,blue=0x40768d,navy=0x223e5d,
  sun=0xffcd58,amber=0xcc791f,brass=0x9f6229,lemon=0xffefa8,
  berry=0xb4236d,rose=0xf03993,pink=0xffa6a8,peach=0xe86356,
  grape=0x60208c,velvet=0x390753,lilac=0xc266e6,indigo=0x372066,
  cream=0xf4e6cf,pearl=0xfff8ea,silk=0xdcc5ad,shade=0xb19789,
  black=0x111b22,white=0xffffff

export function lagoonCast(){
  const {vertex,loft,stitch,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,627-y,z).applyAxisAngle(up,.095)
  function glass(p,n,c,i,j){
    const f=n.z,s=max(0,.74*f+.52*n.y-.48*n.x)**28
    const edge=abs(f)<.24
    const k=edge?.23:0
    return vertex(p,c,.47+.36*f+.22*n.y-.21*n.x+.24*sin(i*4.61+j*3.19),
      k+s*1.25+(j===1&&i%3===2?.18:0))
  }
  const line=(rows,n=7,coat=glass)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,coat)
  const glaze=(p,n,c,i,j)=>vertex(p,c,.8+.16*n.z-.1*n.x+.18*n.y+.13*sin(i*4.13+j*3.1))

  // The standing leg is behind the knee that crosses in front.
  line([[304,329,-6,0,rose],[301,361,-7,32,berry],[300,372,-9,31,rose],
    [300,377,-9,30,velvet],[304,415,-12,18,grape],[308,436,-11,14,indigo],
    [310,443,-9,18,sun],[312,450,-9,15,amber],[314,454,-8,14,berry],
    [325,488,-5,18,rose],[326,495,-5,17,berry],[328,498,-5,16,velvet],
    [337,537,-2,12,grape],[342,569,0,0,velvet]],9)
  line([[335,316,10,0,peach],[340,338,15,29,rose],[341,355,19,27,berry],
    [339,367,22,27,velvet],[326,404,29,17,grape],[322,426,32,16,indigo],
    [322,432,33,17,amber],[322,440,33,13,sun],[321,450,32,0,rose]],9)
  line([[315,440,35,0,sun],[329,435,31,14,peach],[350,426,24,14,rose],
    [356,424,18,13,berry],[360,423,14,13,velvet],[379,423,-5,12,grape],
    [395,427,-13,0,grape]],8)

  // A curled toe with the sole flat on the plinth, and the other
  // boot turned sole-out. Both have blue bands and a little brooch.
  const shoe=[[vertex(q(323,627,18),shade)]]
  for(const [i,[x,y,z,w,d,c]] of [[324,627,17,12,15,silk],[326,620,16,21,23,cream],
    [330,609,12,20,24,pearl],[339,594,4,16,21,silk],[345,578,0,21,22,cream],
    [343,561,-2,19,17,silk],[341,558,-1,20,19,blue],[340,553,-1,20,20,navy],
    [339,548,-2,20,19,cream],[338,544,-2,21,20,blue],
    [338,539,-2,23,22,silk],[337,530,-2,20,20,pearl]].entries()){
    shoe.push(ring(9,(a,j)=>glaze(q(x+w*sin(a),y-(i>3?5:0)*sin(a),z+d*cos(a)),
      v(sin(a),0,cos(a)),c,i,j)))
  }
  shoe.push([vertex(q(337,538,-1),shade)])
  loft(shoe)
  line([[400,393,-16,0,cream],[394,400,-14,15,silk],[394,421,-14,21,cream],
    [398,445,-11,20,silk],[392,461,-8,14,cream],[387,469,-8,0,pearl]],9,glaze)
  line([[405,429,-19,0,shade],[392,425,-12,20,silk],[388,425,-10,22,navy],
    [384,425,-7,22,blue],[380,424,-5,22,navy],[376,424,-4,21,silk],
    [370,424,1,21,cream],[366,424,4,0,shade]],9,glaze)
  for(const [x,y,z] of [[322,558,16],[386,450,10]]){
    line([[x+1,y-2,z-21,0,navy],[x,y,z-2,9,navy],
      [x,y,z+2,8,blue],[x-1,y-1,z+11,0,clear]],7)
  }

  // Repeat the refractive step between each colour. A narrow band
  // of scattered light tracks the meniscus of every liquid.
  function bottle(rows,poles,n){
    const shape=[[vertex(q(...poles[0]),grape)]]
    for(const [i,[x,y,z,w,d,c]] of rows.entries()){
      shape.push(ring(n,(a,j)=>{
        const u=sin(a),f=cos(a)
        const streak=j===n-1&&i>2&&i<rows.length-2
        const color=j===3&&i%3===1?silver:c
        return vertex(q(x+w*u,y,z+d*f),color,
          .58+.42*f+.18*u+.17*sin(i*2.85+j*5.65),
          streak?(i%4===1?.84:.27):f<.1?.12:0)
      }))
    }
    shape.push([vertex(q(...poles[1]),clear)])
    loft(shape)
  }
  bottle([[188,243,47,10,9,grape],[188,221,47,28,25,velvet],
    [188,215,47,32,27,lilac],[188,212,47,34,29,berry],
    [188,194,47,42,36,rose],[188,190,47,43,37,pink],
    [188,187,47,43,37,amber],[188,168,47,42,36,sun],
    [188,165,47,42,36,lemon],[188,162,47,41,35,water],
    [188,144,47,35,32,water],[188,126,47,27,26,silver],
    [188,123,47,26,25,teal],[188,93,47,14,16,pool],
    [187,68,47,7,9,teal],[186,43,47,4,5,sea]],
    [[188,249,47],[185,34,47]],11)
  bottle([[316,378,0,34,31,grape],[318,365,0,45,36,velvet],
    [319,362,0,48,36,berry],[319,336,0,51,39,rose],
    [317,332,0,52,40,pink],[316,329,0,52,41,peach],
    [316,300,0,49,39,amber],[319,270,0,39,33,sun],
    [321,252,0,34,29,amber],[323,226,0,40,35,sun],
    [324,222,0,41,36,lemon],[325,219,0,42,36,water],
    [326,197,0,43,37,water],[327,192,0,42,36,silver],
    [328,189,0,42,35,teal],[332,171,0,36,28,pool],
    [340,160,1,17,16,sea],[344,140,4,12,13,teal],
    [349,120,7,18,18,pool]],
    [[315,390,0],[351,110,9]],12)
  // A pair of slender arms with just enough bend in each wrist
  // to separate the fingers in silhouette.
  line([[343,179,-3,0,teal],[365,187,0,18,pool],[377,203,0,16,water],
    [381,209,1,14,teal],[384,213,3,14,water],[398,236,4,13,silver],
    [400,240,4,13,sun],[410,259,7,14,amber],[417,267,9,14,peach],
    [446,283,11,11,berry],[463,291,13,7,rose],[468,293,14,9,water],
    [482,296,17,13,sea],[498,294,23,8,teal],[507,292,24,0,amber]],8)
  for(const [i,[x,y,z,c]] of [[526,278,17,sun],[537,304,29,rose],
    [523,323,32,peach],[506,330,34,blue],[500,311,54,sun]].entries()){
    line([[480+2*i,294,13,0,pool],[488+i,296,21+2*i,5,sea],
      [(x+493)*.5,(y+294)*.5,z-5,4,amber],[x-5,y,z+1,3,c],[x,y,z,0,c]],5)
  }
  line([[327,182,0,0,teal],[305,170,1,17,pool],[280,142,5,13,water],
    [277,138,7,13,amber],[258,116,14,14,sun],[255,107,16,14,peach],
    [247,83,20,11,rose],[246,80,21,11,berry],[232,38,32,12,water],
    [220,31,38,13,sea],[206,34,44,12,water],[190,38,47,8,pool],
    [177,38,48,5,lilac],[172,37,48,0,silver]],8)
  for(let i=0;i<3;i++){
    line([[199+i*7,28,37,0,teal],[201+i*7,39,44+4*i,6,sun],
      [209+i*6,55,52+4*i,5,amber],[216+i*4,66-2*i,51+4*i,4,i===1?rose:sun],
      [222+i*4,65-3*i,47+4*i,0,silver]],5)
  }
  line([[182,30,47,0,pool],[182,42,52,6,water],[181,54,53,4,sea],
    [179,62,48,0,teal]],5)

  // The cloth is a double-sided curved ribbon. The fold at the hip
  // peels away from the glass so the purple leg remains visible.
  function wrap(rows){
    const cloth=[]
    for(const [i,[x,y,z,w,d,h,b]] of rows.entries()){
      const row=[]
      for(let j=0;j<22;j++){
        const k=j>10?21-j:j,t=k/10
        const a=b+t*2.37,r=4*sin(k*2.73+i*.62)-(j>10?8:0)
        row.push(vertex(q(x+(w+r)*sin(a),y+h*t+2*sin(k*2.73+i*.62),z+(d+r)*cos(a)),
          j>10?shade:i%2?cream:silk,.83+.13*cos(a)+.19*sin(k*2.73+i*.62)))
      }
      cloth.push(row)
    }
    loft(cloth)
    for(const edge of [cloth[0],cloth.at(-1)]){
      const a=edge.slice(0,11),b=edge.slice(11).reverse()
      if(edge===cloth[0])stitch(b,a)
      else stitch(a,b)
    }
  }
  wrap([[317,444,-11,77,67,-56,-3.08],[314,422,-9,74,65,-62,-2.97],
    [314,392,-4,73,63,-61,-2.62],[315,361,0,69,58,-58,-2.26],
    [318,325,0,63,53,-38,-1.88],[318,296,0,55,45,-21,-1.56],
    [319,256,0,41,37,5,-1.29]])
  line([[320,155,-5,0,cream],[312,170,22,7,cream],[305,192,32,10,silk],
    [308,213,38,11,pearl],[326,242,36,10,silk],[345,260,26,8,cream],
    [367,285,9,0,silk]],7,glaze)
  line([[311,169,11,0,silk],[299,191,29,7,pearl],[294,213,35,8,silk],
    [298,230,31,8,cream],[309,251,34,7,silk],[319,258,22,0,shade]],6,glaze)
  line([[357,267,-12,0,cream],[368,292,-15,14,silk],[387,318,-18,19,cream],
    [387,341,-22,24,silk],[371,368,-21,17,cream],[355,391,-15,0,shade]],7,glaze)
  loft(ring(17,(a,j)=>ring(7,(b,k)=>{
    const u=sin(a),f=cos(a)
    return vertex(q(320+(42+7*cos(b))*u,256+7*u-9*sin(b),(37+7*cos(b))*f),
      j%2?shade:k%2?navy:silk,.88+.2*f+.17*sin(j*4.36+k))
  })).reverse(),true)
  line([[342,270,-2,0,shade],[357,274,21,10,blue],[367,285,30,17,navy],
    [368,288,37,12,blue],[363,284,42,0,clear]],8)

  // Stoppered ponytail. The liquid in the hanging end forms
  // a distinct surface of its own below the blue glass.
  line([[369,67,8,0,pool],[386,46,9,16,teal],[391,42,8,19,brass],
    [397,37,7,21,sun],[401,34,6,20,navy],[405,30,5,20,blue],
    [410,27,4,20,brass],[415,25,2,17,teal],[428,26,-3,15,sea],
    [446,42,-14,17,pool],[453,76,-24,20,teal],[451,111,-33,25,sea],
    [448,124,-34,28,pool],[447,128,-34,28,silver],[442,148,-34,26,water],
    [438,162,-31,18,sea],[436,168,-29,11,teal],[432,172,-28,0,clear]],10)
  const head=[[vertex(q(333,145,11),teal)]]
  for(const [i,[x,y,w,d,c]] of [[337,132,23,23,pool],[346,114,40,37,sea],
    [355,91,46,42,pool],[363,71,44,40,sea],[371,54,35,34,pool],
    [378,40,19,21,teal]].entries()){
    head.push(ring(13,(a,j)=>{
      const u=sin(a),f=cos(a)
      return glass(q(x+w*u,y+.44*w*u,d*f+12),v(u,(91-y)/55,f).normalize(),c,i,j)
    }))
  }
  head.push([vertex(q(385,36,11),clear)])
  loft(head)
  for(const [x,y,z,r] of [[319,84,34,11],[369,103,52,14]]){
    line([[x+8,y-4,z-19,0,teal],[x+2,y-1,z-2,r+2,brass],
      [x,y,z+4,r,sun],[x-1,y,z+7,r*.67,lemon],
      [x-1,y,z+8,r*.37,black],[x-2,y,z+10,0,black]],9,glaze)
    line([[x-4,y-3,z+5,0,black],[x-3,y-3,z+10,1.6,lemon],[x-4,y-4,z+13,0,white]],5,glaze)
  }
  // Bright pinpricks and the flared reflections move across
  // different facets of the glass as the dancer turns.
  for(const [x,y,z,r] of [[353,66,51,4],[345,75,51,2],[365,54,48,3],
    [330,203,37,3],[320,211,35,2],[201,157,80,3],[192,134,74,2],
    [438,148,-11,3],[454,95,-7,3],[336,395,46,2]]){
    line([[x,y,z-12,0,blue],[x,y,z+1,r,clear],[x,y-1,z+4,0,white]],5,glaze)
  }
  line([[323,105,24,0,teal],[326,111,43,1.6,blue],[333,116,46,1.6,navy],
    [342,118,47,1.6,teal],[348,117,40,0,pool]],5,glaze)
  line([[171,107,49,0,pool],[168,123,65,1.6,clear],
    [163,144,72,2,white],[158,165,73,1.6,pearl],
    [158,181,73,2,white],[161,199,71,1.4,pink],[166,217,60,0,rose]],5,glaze)
  return finish(.588153,1,.29255)
}
