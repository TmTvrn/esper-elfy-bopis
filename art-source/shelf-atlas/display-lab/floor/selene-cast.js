// Selene, Gallery 739. The two tips of the moon cradle an orb.
// A strand of diminishing crescents returns to her outstretched finger.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {cos,sin,PI,max}=Math
const moon=0xb6bfea,cyan=0x91e3ff,lilac=0xc6bbdd,cloud=0xe2dbe9,
  blue=0x588ae1,frost=0xf1faff,glow=0xb7eeff,iris=0x507cad,
  rose=0xc07593,peach=0xffcbac,dusk=0x677596,
  navy=0x16152f,velvet=0x10102b,black=0x090922,ridge=0x232f67,
  indigo=0x131943,silver=0xe5d6be,gold=0x956f57,ivory=0xfff6db,
  silk=0xa7a7bf,pearl=0xe3dfe9,steel=0x76778c

export function seleneCast(){
  const {sweep,vertex,loft,stitch,finish}=sculpt()
  const q=(x,y,z)=>v(x,635-y,z).applyAxisAngle(up,-.069)
  function sheen(p,n,c,i,j){
    const k=max(0,n.y*.49+n.z*.84-n.x*.22)**10
    return vertex(p,c,.81+.15*n.y+.18*n.z-.13*n.x+.17*sin(i*4.6+j*3.87),k*.32)
  }
  const line=(rows,n=7)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,sheen)

  // Her lifted ankle is just visible through the split in the train.
  line([[236,263,-9,0,steel],[234,337,-14,34,steel],[232,376,-20,27,silk],
    [222,406,-36,27,steel],[221,444,-49,21,silk],[215,461,-47,11,pearl],
    [214,476,-42,10,moon],[219,497,-33,7,blue],[225,510,-27,0,cloud]],8)
  line([[215,485,-51,0,black],[216,497,-43,12,indigo],[222,508,-34,12,navy],
    [229,516,-27,10,silver],[236,526,-21,0,ivory]],7)
  const pant=[[vertex(q(290,556,55),steel)]]
  for(const [i,[x,y,z,r,c]] of [[289,548,53,15,pearl],[286,543,52,13,silk],
    [284,532,49,24,steel],[275,511,51,32,silk],[265,481,45,29,pearl],
    [257,441,35,28,silk],[253,403,32,31,silk],[256,362,24,31,pearl],
    [251,314,13,28,silk],[251,273,11,26,steel]].entries()){
    pant.push(ring(16,(a,j)=>{
      const k=sin(5*a+i*.93),w=r*(1+.15*k)
      return vertex(q(x+w*sin(a),y+w*.31*sin(a),z+w*cos(a)),
        j%4===1?pearl:c,.83+.17*cos(a)-.13*sin(a)+.23*k)
    }))
  }
  pant.push([vertex(q(253,241,8),steel)])
  loft(pant)
  line([[284,530,50,0,blue],[288,548,55,11,silk],[294,569,61,10,moon],
    [300,587,67,15,cloud],[314,604,79,12,cyan],[329,617,88,0,moon]],8)
  const shoe=[[vertex(q(332,635,95),gold)]]
  for(const [y,x,z,w,d,c] of [[635,332,95,4,5,silver],[630,326,91,9,10,ivory],
    [617,318,85,18,16,gold],[613,315,84,19,18,indigo],
    [599,302,71,19,17,navy],[584,291,60,15,12,ridge],[575,289,58,13,11,indigo]]){
    shoe.push(ring(8,(a,j)=>sheen(q(x+w*sin(a),y,z+d*cos(a)),v(sin(a),0,cos(a)),c,y,j)))
  }
  shoe.push([vertex(q(289,571,58),navy)])
  loft(shoe)

  // A lined robe. Two open surfaces meet along the rolled silver edges,
  // all the way from the narrow waist to the offset tips of the hem.
  const outside=[],inside=[]
  for(const [i,[x,y,z,w,d,g,h]] of [[244,540,-28,108,85,1.01,44],
    [242,535,-28,108,85,1.01,44],
    [218,492,-33,103,83,.95,22],[229,458,-21,94,78,.82,17],
    [242,421,-15,83,75,.71,15],
    [242,358,-4,66,62,.47,10],[248,284,2,49,49,.27,5],
    [252,233,1,35,36,.08,2],[250,193,1,42,40,.04,0]].entries()){
    const outer=[],inner=[]
    for(let j=0;j<=20;j++){
      const t=j===0?0:j===20?1:.014+(j-1)*.054,a=g+.37+t*(2*PI-2*g),u=sin(a),f=cos(a)
      const pleat=max(0,i-1)
      const wave=sin(a*6+pleat*.83)+.41*cos(a*4-pleat)
      const k=wave*(9-pleat*.83)
      const point=r=>q(x+(w+k+r)*u,y+h*(-.25*sin(a*2)-.63*u+.12*wave),(d+k+r)*f+z)
      const c=j===0||j===20?ivory:i===0?silver:wave>.39?ridge:wave>-.4?indigo:velvet
      outer.push(vertex(point(0),c,.78+.27*f-.23*u+.33*wave))
      inner.push(vertex(point(-10),j%20===0?silver:navy,.65-.21*f))
    }
    if(i){
      stitch(outside[i-1],outer)
      stitch(inner,inside[i-1])
    }
    outside.push(outer)
    inside.push(inner)
  }
  stitch(inside[0],outside[0])
  stitch(outside.at(-1),inside.at(-1))
  stitch(outside.map(r=>r[0]),inside.map(r=>r[0]))
  stitch(inside.map(r=>r.at(-1)),outside.map(r=>r.at(-1)))
  line([[252,321,2,0,navy],[252,230,0,33,velvet,38],[248,192,-1,40,indigo,44],
    [250,170,-1,35,velvet,48],[253,154,0,23,indigo,31],[252,142,0,0,navy]],10)
  line([[259,160,0,0,dusk],[259,146,0,18,lilac],[259,133,0,14,moon],
    [260,113,1,13,dusk],[248,99,0,0,blue]],8)

  // The collar folds into a V over two silver crescent brooches.
  const collar=[[vertex(q(250,175,0),navy)]]
  for(const [i,[y,w,d,c,k]] of [[158,52,44,steel,32],[153,53,46,silver,32],
    [150,55,47,ivory,32],[148,49,42,dusk,27],[142,37,32,moon,14],
    [136,19,19,lilac,6]].entries()){
    collar.push(ring(16,(a,j)=>{
      const u=sin(a),f=cos(a),h=max(0,cos(a-.38))**5
      return sheen(q(253+w*u,y+k*h-9*u,d*f),v(u,.24,f),c,i,j)
    }))
  }
  collar.push([vertex(q(258,138,0),dusk)])
  loft(collar)
  line([[271,168,33,0,steel],[272,181,43,3,ivory],
    [270,207,43,2,silver],[267,233,35,3,gold],[263,251,24,0,steel]],6)
  for(const y of [189,216]){
    line([[265,y-9,23,0,gold],[266,y,41,3,silver],[271,y+5,44,4,ivory],
      [278,y+3,39,3,silver],[282,y-10,29,0,ivory]],5)
  }

  // Slender arms. A pair of bangles sits just above the falling hand.
  line([[236,158,-4,0,dusk],[213,173,1,19,lilac],[202,198,9,16,moon],
    [179,245,26,11,lilac],[163,267,34,14,cyan],[152,292,38,11,moon],
    [138,331,41,8,lilac],[136,351,43,0,moon]],8)
  for(const y of [323,333]){
    line([[141,y-9,37,0,gold],[141,y-3,41,11,steel],[139,y,41,12,ivory],
      [137,y+3,41,11,gold],[137,y+9,41,0,silver]],7)
  }
  line([[135,326,40,0,moon],[135,344,43,8,moon],[133,366,47,13,lilac,16],
    [130,380,49,11,cloud],[130,393,47,0,dusk]],6)
  for(const [x,y] of [[119,405],[125,415],[131,424],[137,416],[148,401]]){
    line([[132,358,45+x*.012,0,moon],[x,373,49,5,moon],[x-2,y-17,51,4,cloud],
      [x+1,y-6,55,3,lilac],[x+6,y,55,0,frost]],5)
  }
  line([[270,134,-7,0,lilac],[293,149,-7,16,lilac],[317,178,-4,15,moon],
    [339,195,3,13,moon],[350,201,7,16,cloud],[373,189,12,14,moon],[397,172,20,10,cyan],
    [413,157,24,8,lilac],[429,147,25,0,dusk]],8)
  line([[401,169,22,0,dusk],[415,157,24,10,lilac],[429,144,28,12,cloud],
    [439,140,26,9,moon],[448,139,25,0,dusk]],6)
  for(const [x,y,z] of [[456,110,18],[474,124,24],[478,138,29],[472,153,33]]){
    line([[417,158,26+y*.013,0,moon],[430,142+(y-135)*.4,28,5,moon],
      [437,134+(y-135)*.64,28,4,cloud],[x-11,y-2,z,3.5,moon],
      [x-4,y,z+1,2.5,lilac],[x,y+1,z,0,frost]],5)
  }
  line([[411,162,22,0,iris],[421,159,31,6,moon],[434,152,39,5,lilac],
    [442,150,43,4,moon],[452,153,47,0,frost]],6)

  // Moon bowl, wider below the eyes. A pale rim and cool blue
  // reflections run round the back as well as across the cheeks.
  line([[197,12,-6,0,frost],[187,24,-4,9,moon],[182,42,-2,14,cyan],
    [187,62,0,20,moon],[205,82,0,26,lilac],[217,89,0,28,moon],[230,93,0,30,moon],
    [257,94,0,30,moon],[281,89,-3,28,cloud],[291,84,-4,26,moon],[302,76,-6,23,lilac],
    [312,57,-11,17,moon],[312,38,-13,14,cyan],[304,19,-17,8,lilac],
    [286,3,-20,0,frost]],16,(p,n,c,i,j)=>{
      const glow=max(0,n.y*.58+n.z*.48-n.x*.49)**8
      return vertex(p,j===1||j===15&&i%2?cyan:c,.68+.23*n.z-.15*n.x+.14*n.y+.30*sin(i*3.51+j*2.2),glow*.86)
    })
  for(const path of [[[210,92,15,0,iris],[224,96,27,2.6,indigo],[240,96,31,2.4,navy],
    [253,93,31,2,iris],[264,86,29,0,navy]],
    [[292,80,20,0,iris],[299,78,19,2.2,navy],[310,73,14,2.2,indigo],[318,66,8,0,iris]]]){
    line(path,5)
  }
  line([[270,83,19,0,lilac],[279,84,28,7,lilac],[286,89,34,0,peach]],4)
  line([[272,103,15,0,peach],[280,101,27,4,rose],[286,99,26,4,navy],[295,99,16,0,peach]],5)
  line([[269,107,14,0,dusk],[279,105,23,2.5,peach],[285,104,25,2.5,cloud],
    [295,99,18,0,lilac]],5)
  line([[273,71,9,0,blue],[275,72,28,5,cyan],[278,71,36,0,frost]],6)
  line([[255,75,0,0,blue],[255,61,0,2,cyan],[255,43,0,2,dusk],[255,35,0,0,moon]],4)
  line([[255,55,0,0,blue],[255,50,0,12,dusk],[255,44,0,17,moon],
    [255,39,0,18,iris],[255,30,0,16,blue],[255,23,0,10,cloud],[255,20,0,0,frost]],12,
    (p,n,c,i,j)=>vertex(p,j%4===3?moon:c,.84+.25*n.z+.32*sin(i*2.36+j*1.72),
      max(0,.79*n.z-.6*n.x)**8*.32))
  line([[252,28,7,0,dusk],[249,31,13,2.5,glow],[249,31,16,0,frost]],5)

  const phases=[[357,84,-24,20],[381,76,-16,18],[405,73,-7,16],[427,77,0,14],
    [447,84,6,12],[462,95,12,10],[472,107,18,7],[469,117,23,5]]
  line([[345,88,-27,0,dusk],...phases.map(([x,y,z,r])=>[x-.61*r,y,z-1,.78,dusk]),
    [454,129,24,0,blue]],4)
  for(const [x,y,z,r] of phases){
    line([[x+.43*r,y-r,z,0,glow],[x-.08*r,y-r*.81,z,r*.15,cyan],
      [x-.46*r,y-r*.53,z,r*.19,glow],
      [x-.58*r,y-r*.12,z,r*.23,frost],[x-.55*r,y+.31*r,z,r*.23,glow],
      [x-.2*r,y+.79*r,z,r*.19,cyan],[x+.52*r,y+.88*r,z,0,frost]],6)
  }
  return finish(.577532,1,.305368)
}
