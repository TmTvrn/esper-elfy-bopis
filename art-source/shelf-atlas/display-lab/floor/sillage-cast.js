// Sillage, Gallery 504. A cut-glass stopper, a slanting line of
// violet perfume and a second, round atomizer in the extended hand.
import {v,up,ring,sculpt} from './cast-loft.js'

const {cos,sin,max,abs,PI}=Math
const white=0xfffffe,pearl=0xffede0,frost=0xe3dcff,blush=0xebc2cc,
  dawn=0xf8e5fc,lilac=0xc6a5d6,glass=0xb6a6c4,mist=0x9288ae,smoke=0x726982,
  dusk=0x574466,coal=0x413451,ink=0x21192b,grape=0x5b2b7b,violet=0x88389c,
  wine=0x75263c,rose=0xb74865,satin=0xe37c91,
  fold=0x79334e,leather=0x582133,jam=0x9d374b,ruby=0xc55067,
  lavender=0xb08cc0,plum=0x775680,berry=0x916b9e,
  honey=0xe0a554,gold=0xf9ca80,brass=0x8b5525,cream=0xfff3b7

export function sillageCast(){
  const {loft,vertex,sweep,stitch,finish}=sculpt()
  const q=(x,y,z)=>v(x,635+.106*z-y,z).applyAxisAngle(up,.295)
  const face=v(0,0,1).applyAxisAngle(up,.295)
  function cloth(p,n,c,i,j){
    return vertex(p,c,.8+.23*n.z+.23*n.y-.22*n.x+.16*cos(i*2.3+j*.56))
  }
  function metal(p,n,c,i,j){
    return vertex(p,c,.76+.32*n.y-.21*n.x+.43*cos(j*2.87+i*.19),
      .38*max(0,n.y*.55+n.z*.68-n.x*.47)**7)
  }
  const line=(path,n=6,paint=cloth)=>sweep(path.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,face,paint)

  // Every broad facet has a bevel just a fraction of its width.
  // Its two edges can catch light independently of the next facet.
  const clear=[smoke,mist,pearl,glass,dusk,blush,glass,frost]
  const edge=[pearl,white,blush,dawn,glass,pearl,mist,white]
  const dark=[dusk,smoke,glass,smoke,coal,lilac,dusk,glass]
  const scent=[violet,grape,lilac,grape,dusk,grape,lilac,violet]
  const pink=[lilac,blush,white,mist,dusk,glass,pearl,dawn]
  function cut(path,n=8){
    loft(path.map(([x,y,z,w,d,b,k,t,palette],i)=>{
      if(!w)return [vertex(q(x,y,z),pearl)]
      return ring(2*n,(_,j)=>{
        const a=2*PI*(j>>1)/n+(j%2?.017:-.017)+b
        const f=cos(a),u=sin(a),zz=z+d*f
        const facet=((j+1)>>1)%n
        const c=palette[(facet+(n===9?i:0))%8]
        const h=y?y+k*u+t*f:635+.106*zz
        return vertex(q(x+w*u,h,zz),c,
          .81+.31*cos(2.35*i+4.1*j)-.16*u,j%8===i%8?.32:0)
      })
    }))
  }
  // The flat point of the bottle rests on the gilt perfume stand.
  cut([[227,635-.106*42,-42],[227,0,-42,4,4,.11,0,0,pink],
    [245,574,-42,12,13,.24,2,-6,clear],[268,536,-42,23,25,.2,12,-3,pink],
    [291,498,-38,37,34,.34,11,-1,scent],[320,449,-33,58,49,.3,3,5,scent],
    [336,404,-26,73,57,.04,-25,2,scent],[337,397,-25,74,59,.1,-25,2,edge],
    [348,360,-19,77,62,.21,-21,6,clear],[353,329,-15,71,63,.12,3,9,dark],
    [361,283,-10,53,53,.06,10,0,clear],[366,245,-4,30,28,.1,11,-4,pink],
    [371,216,2,13,14,.19,2,0,dark],[376,186,3,20,17,.16,7,-2,clear],
    [370,163,2]])
  // The decanter leans to one side above the tied neck.
  cut([[376,200,9],[374,190,8,20,19,-.2,2,-3,edge],
    [360,160,8,67,51,-.2,-6,18,clear],[362,149,7,71,56,-.13,-7,2,edge],
    [369,115,6,75,58,.07,-22,22,dark],
    [368,102,5,73,57,.04,-15,10,clear],[357,88,3,57,52,-.16,-20,11,clear],
    [348,77,4,38,34,-.15,-14,7,edge],[345,62,3]])
  cut([[346,88,2],[344,74,2,24,22,-.1,-9,4,dark],
    [330,47,1,57,46,-.09,-23,5,clear],[327,39,-1,56,46,-.1,-23,7,edge],
    [328,24,-2,41,34,-.13,-15,7,dark],[335,12,-2,25,21,-.17,-5,4,pink],
    [340,5,-2]])
  const lip=[[vertex(q(351,94,3),dusk)]]
  for(const [h,r,c] of [[11,29,smoke],[8,37,dawn],[4,37,white],
    [1,28,dusk],[-3,38,glass],[-7,38,white],[-10,28,smoke]]){
    lip.push(ring(9,(a,j)=>vertex(q(345+.33*h+r*sin(a),73+h-.36*r*sin(a),
      3+1.08*r*cos(a)),j%3?c:j===6?white:mist,.68-.23*sin(a)+.28*cos(3*a))))
  }
  lip.push([vertex(q(338,50,3),glass)])
  loft(lip)

  // The cape billows behind the decanter. A darker lining curls
  // back at the lower edge to show the folds from a low angle.
  const cape=[]
  for(const [i,[x,y,w,d,t]] of [[313,431,168,128,1],[314,413,166,121,.95],
    [333,362,169,112,.73],[347,301,152,88,.42],[359,248,113,69,.21],
    [365,225,59,42,0]].entries()){
    const row=[]
    for(let j=0;j<30;j++){
      const back=j>14,k=back?29-j:j,u=k/7-1
      const b=sin(4.05*k+t*.29),r=1-u*u
      row.push(vertex(q(x+(w+9*t*b)*u,y-26*t*u*u+9*t*b+10*u,
        -8-8*(1-t)-d*r+21*b*t+16*t*u*u-(back?11:0)),
      !i?jam:back?satin:i<2?rose:wine,.73+.41*b-.15*u+.14*cos(j+i*3)))
    }
    cape.push(row)
  }
  loft(cape)
  for(const row of [cape[0],cape.at(-1)]){
    const a=row.slice(0,15),b=row.slice(15).reverse()
    if(row===cape[0])stitch(b,a)
    else stitch(a,b)
  }

  // Crystal arms change to lavender kid gloves below the elbow.
  line([[407,307,-4,0,dusk],[444,322,-5,19,mist],[504,350,2,19,lilac],
    [531,358,8,17,pearl],[531,327,16,18,mist],[521,295,25,0,glass]],7,metal)
  line([[531,331,16,0,plum],[521,310,28,24,berry],[520,304,31,23,lilac],
    [516,292,36,23,berry],[500,246,49,17,lavender],[478,192,65,10,lavender],
    [456,184,69,12,berry],[430,175,67,12,lavender],[412,169,64,0,plum]],7)
  for(const [j,path] of [
    [[445,179],[421,166],[407,162],[389,176]],
    [[446,178],[422,169],[411,177],[398,189]],
    [[448,176],[431,181],[416,192],[398,204]],
    [[444,178],[428,184],[419,197],[409,212]]
  ].entries()){
    line(path.map(([x,y],i)=>[x,y,[68,74,72,55][i]+j*2,i===1?8:i===2?6:0,i%2?berry:lavender]),5)
  }
  line([[340,255,-13,0,smoke],[286,269,7,21,dusk],[246,300,42,24,glass],
    [223,316,68,20,frost],[198,306,95,0,smoke]],7,metal)
  line([[264,282,23,0,berry],[245,299,48,28,berry],[238,303,57,29,lilac],
    [232,308,65,26,plum],[210,312,91,31,lavender],[179,304,118,21,berry],
    [136,290,128,37,plum],[94,262,114,17,berry],[92,223,114,14,lavender],
    [92,183,115,11,berry],[122,149,121,13,plum],[109,131,146,13,lavender],
    [95,146,178,11,lilac],[85,169,181,0,berry]],8)

  // A high collar with two sloping folds gathered under a pearl.
  const mantle=[[vertex(q(355,287,-4),leather)]]
  for(const [i,[x,y,w,d,tilt,h]] of [[366,320,137,83,19,1],[366,311,130,83,19,.92],
    [365,288,118,77,17,.49],[357,267,102,69,24,.21],
    [357,248,85,59,27,.1],[357,239,77,52,23,0],[357,247,62,46,19,0]].entries()){
    mantle.push(ring(16,(a,j)=>{
      const u=sin(a),f=cos(a),b=sin(5*a+.41*i)
      const sag=h*(44*abs(u)-63*u*u-40*max(0,f)**12-36*u)
      const yy=y+tilt*u+sag+22*f+5*b
      return vertex(q(x+w*u+22*f,yy,(d+6*b)*f*(f<0?.64:1)),i===0||i===5?satin:i===6||i===3?wine:i===2?ruby:rose,
        .68+.27*f-.15*u+.39*b+.15*cos(j+i))
    }))
  }
  mantle.push([vertex(q(357,276,-9),leather)])
  loft(mantle)
  line([[388,286,55,0,wine],[388,287,78,9,honey],[388,285,84,8,pearl],
    [387,281,95,0,white]],8,metal)

  // A narrow gold ribbon loops around the stem.
  for(const s of [-1,1]){
    loft(ring(9,a=>ring(4,b=>{
      const u=cos(a),r=cos(b),h=sin(a)
      return vertex(q(373+s*(20+(21+2*r)*u),219+s*(5+5*u+12*h+2*r*h),
        20+4*sin(b)+4*u),h>.4?gold:h<-.4?honey:brass,.95-.18*r)
    })),true)
    line([[372+s*2,216,15,0,brass],[373+s*7,228,22,2,gold,5],
      [374+s*17,249,36,2,honey,5],[375+s*25,276,57,0,cream]],4,metal)
  }

  // Atomizer. The bright facets run right around the underside.
  cut([[154,322,156],[154,310,156,31,33,-.34,0,0,edge],
    [154,291,156,54,55,.04,0,2,clear],[154,270,156,64,62,.3,0,4,pink],
    [155,251,156,61,59,.03,0,3,dark],[155,231,156,47,48,.31,0,3,pink],
    [155,219,156,30,32,-.04,0,2,edge],[155,212,156]],9)
  line([[155,236,156,0,brass],[155,220,156,34,honey],[155,215,156,31,gold],
    [155,200,156,22,brass],[155,198,156,24,cream],[155,193,156,12,brass],
    [155,172,156,10,gold],[155,163,156,0,honey]],7,metal)
  const spout=[[vertex(q(92,178,152),brass)]]
  for(const [x,h,z,r,c] of [[117,176,156,8,honey],[129,174,159,7,gold],
    [159,169,166,6,honey],[169,167,168,9,brass],[176,166,169,9,cream],
    [177,166,169,5,brass],[170,166,169,4,ink]]){
    spout.push(ring(8,(a,j)=>vertex(q(x-.54*r*cos(a),h+r*sin(a),z+r*cos(a)),
      j===7&&x<177&&r>5?cream:c,.65-.39*sin(a)+.19*cos(a))))
  }
  spout.push([vertex(q(164,166,169),ink)])
  loft(spout)
  line([[43,182,151,0,wine],[53,181,151,21,jam],[69,179,151,32,ruby],
    [90,178,151,37,jam],[107,177,151,33,ruby],[122,175,153,15,wine],
    [128,173,155,8,gold],[133,172,155,0,brass]],9)
  line([[64,176,150,0,wine],[52,187,151,9,jam],[46,202,154,10,ruby],
    [45,212,156,8,wine],[43,223,158,15,jam],[39,293,167,23,ruby],
    [38,307,169,24,jam],[38,304,168,0,wine]],12,(p,n,c,i,j)=>
    vertex(p,c,.75+.28*n.z-.22*n.x+.61*cos(PI*j)))
  for(const path of [
    [[115,264,107],[82,282,149],[72,266,171],[79,254,178],[109,241,191]],
    [[121,289,121],[104,306,154],[99,300,181],[110,282,200],[144,263,221]],
    [[165,299,128],[165,323,153],[142,325,181],[149,312,200],[184,290,212]]
  ]){
    line(path.map(([x,y,z],i)=>[x,y,z,[0,15,14,13,0][i],i===1?plum:i===2?berry:lavender]))
  }
  // Knife-edge flashes pick out a few facets across the shoulders,
  // the line of the perfume and the small cut bottle.
  for(const [x,y,z,w,u,h,b] of [
    [293,42,16,3,9,-13,-8],[316,45,38,3,9,13,6],
    [345,96,48,3,13,-6,-1],[347,143,59,4,23,-2,9],
    [414,117,49,3,13,-15,-10],[326,406,28,3,19,-6,2],
    [290,447,9,3,4,-18,11],[299,478,2,3,8,-9,7],
    [135,243,204,4,2,-10,-6],[158,242,207,4,6,-10,-5],
    [164,269,214,5,1,-9,0],[184,263,202,5,4,-8,-4],
    [152,293,210,5,2,-8,4],[525,361,24,3,7,6,-5]
  ]){
    const d=Math.hypot(u,h)
    loft([[vertex(q(x,y,z-13),glass)],ring(4,(a,j)=>
      vertex(q(x+u*cos(a)+w*h/d*sin(a),y+h*cos(a)-w*u/d*sin(a),
        z+b*cos(a)+1),j%2?white:dawn)),[vertex(q(x,y,z+4),white)]])
  }
  return finish(.761193,1,.487381)
}
