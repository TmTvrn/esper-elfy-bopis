// Amber Spile, Gallery 529. The four strings meet at the point of
// the tap. Every bead hangs from a string, except the one on the tongue.
import {v,ring,front,up,sculpt} from './cast-loft.js'

const {sin,cos,PI,max}=Math
const root=0x4a2826,bark=0x67382b,wood=0x884c34,chip=0xb97144,rind=0x5f342b
const straw=0xdfab6e,cut=0xc88c56,oak=0xac7043,loam=0x382025,ink=0x21131b
const moss=0x6a682f,fern=0x87833c,lime=0xb9ac5a,shade=0x4d5026,bog=0x373221
const hide=0x854627,cord=0xc88e58,twine=0xefca91,hoop=0x6b3b28
const spice=0xc15a0b,syrup=0xffa008,amber=0xffcf24,spark=0xfff6b0
const rose=0xec8573,pink=0xffb9a1,red=0xab4948,lip=0x8d3c34

export function amberSpileCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,630-y,z)
  const mottled=(p,n,c,i,j)=>vertex(p,c,.78+.33*n.y-.29*n.x+.25*n.z+.17*sin(7*i-3.8*j))
  const glossy=(p,n,c)=>vertex(p,c,.83+.33*n.y-.25*n.x+.2*n.z,
    .38*max(0,.55*n.y-.48*n.x+.68*n.z)**12)
  const limb=(rows,n=7,normal=front,paint=mottled)=>
    sweep(rows.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,normal,paint)
  function lathe(rows,n=9,fleck=.18,staves=false){
    loft(rows.map(([x,y,z,w,d,c,k=0,b=0],i)=>w?ring(n,(a,j)=>{
      const u=sin(a),t=cos(a)
      const grain=staves?(j%2?.64:-.25)+.42*sin(j*12.7):sin(17*i+j*3.5)
      return vertex(q(x+w*u,y+k*u+b*t,z+d*t),c,.79+.24*t-.33*u+fleck*grain)
    }):[vertex(q(x,y,z),c)]))
  }

  // Short, rooted legs have an outer layer of overlapping shingles.
  // Each shingle has its own ridge, lit edge and dark underside.
  function scale(x,y,z,a,w,h,c=bark){
    const u=sin(a),t=cos(a)
    const pt=(k,d,l,col,g)=>vertex(q(x+t*w*k+u*d,y+h*l,z-u*w*k+t*d),col,g)
    loft([[pt(0,1,.57,chip)],
      [pt(0,12,.29,c,1.48),pt(.91,4,.2,c,.89),pt(0,-12,.16,root),pt(-.91,4,.22,wood)],
      [pt(0,10,-.17,c,1.31),pt(1,-1,-.21,c,.74),pt(0,-13,-.22,rind),pt(-1,-1,-.19,c)],
      [pt(0,-23,-.6,root)]])
  }
  lathe([[261,575,-4,0,0,root],[262,555,-4,96,78,rind],[266,523,-7,151,102,bark],
    [266,471,-7,170,118,wood],[268,402,-2,163,121,bark],
    [271,350,0,138,101,rind],[269,281,-2,103,91,root],[274,244,-5,0,0,bark]],12)
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=263+s*(t>0?104:147),z=t*78
    lathe([[x,630,z,0,0,rind],[x,630,z,45,41,root],[x,616,z,47,43,wood],
      [x-3*s,598,z,34,37,bark],[x-11*s,566,z,38,40,wood],
      [x-23*s,531,z-15*t,51,45,bark],[x-35*s,486,z-18*t,54,46,rind],
      [x-45*s,447,z-35*t,0,0,root]],7)
    for(let i=0;i<6;i++){
      const a=i*PI/3+.22
      scale(x-14*s+39*sin(a),562,z-5*t+38*cos(a),a,24,69,i%2?wood:bark)
      if(i!==3)scale(x+42*sin(a),602,z+41*cos(a),a,24,44,i%2?chip:wood)
    }
  }
  for(let j=0;j<2;j++)for(let i=0;i<13;i++){
    const a=(i+.5*j)*PI*2/13
    scale(268+(178-11*j)*sin(a),480-42*j+11*sin(7*a),-6+(122-3*j)*cos(a),a,
      48-6*j,85-14*j,i%3?wood:bark)
  }

  // Bark arms splay apart to pull the sap taut. A moss binding wraps
  // each wrist in uneven folds.
  limb([[235,357,-6,0,root],[184,326,-7,63,bark],[134,286,3,58,wood],
    [90,223,8,53,rind],[68,147,22,47,bark],[62,117,31,39,wood],
    [68,63,29,0,root]],9)
  limb([[345,361,-9,0,root],[402,332,0,59,bark],[475,307,7,56,wood],
    [539,266,19,52,rind],[575,207,30,43,bark],[581,170,38,42,wood],
    [582,135,57,0,root]],9)
  for(const [x,y,z,w,d,k] of [[78,212,15,53,55,-24],[548,264,17,52,53,26]]){
    const s=k/24
    lathe([[x-17*s,y+60,z,0,0,bog],[x-13*s,y+34,z,w-2,d,shade,k],
      [x-10*s,y+24,z,w+8,d+7,fern,k],[x-5*s,y+14,z,w+1,d+1,shade,k],
      [x,y+7,z,w+12,d+9,moss,k*.7],[x+4*s,y-7,z,w+11,d+10,fern,k*.7],
      [x+6*s,y-15,z,w,d,shade,k*.78],[x+9*s,y-24,z,w+6,d+9,moss,k],
      [x+13*s,y-36,z,w,d+4,fern,k],[x+16*s,y-60,z,0,0,bog]],8)
  }
  for(const [x,y,z,a] of [[103,264,45,-.69],[129,257,55,.13],[161,294,57,.92],
    [69,159,61,-.28],[43,142,56,-.88],[91,159,57,.92],[418,323,59,-.42],
    [449,293,56,-.13],[481,305,59,.62],[500,283,52,.79],[559,207,66,-.2],
    [583,191,73,.45],[599,181,63,.92]])scale(x,y,z,a,25,68)

  // The end-grain rings of three fingertips at right take the strain
  // of the strings. Two more grip a dark, hollow spile at left.
  function twig(rows){
    const [x,y,z,w]=rows.at(-2),[u,h,t]=rows.at(-1)
    if(rows.at(-1)[4]===oak){
      rows.splice(-1,0,[(x+u)/2,(y+h)/2,(z+t)/2,.66*w,oak])
      rows.at(-1)[4]=chip
    }
    limb(rows,8,up)
  }
  twig([[78,153,17,0,root],[64,115,31,33,rind],[54,73,37,30,bark],
    [72,39,46,26,wood],[87,30,57,27,cut],[91,27,63,21,straw],[95,22,78,0,oak]])
  twig([[26,168,9,0,root],[39,123,26,33,bark],[45,94,60,32,wood],
    [69,89,84,31,rind],[80,86,93,30,cut],[86,84,99,23,straw],[91,82,105,0,oak]])
  twig([[55,122,-17,0,root],[85,98,-9,29,bark],[104,65,9,24,wood],
    [118,62,43,22,bark],[126,78,52,0,root]])
  twig([[559,213,2,0,root],[572,167,23,40,bark],[581,117,22,24,wood],
    [572,78,41,23,bark],[556,61,60,27,cut],[551,58,67,23,straw],[544,53,77,0,oak]])
  twig([[566,203,28,0,root],[575,161,12,29,wood],[617,117,54,25,bark],
    [598,114,92,24,cut],[592,111,99,19,straw],[584,104,107,0,oak]])
  twig([[588,204,35,0,root],[557,184,57,26,bark],[533,181,82,19,wood],
    [501,172,101,22,bark],[494,168,109,22,cut],[491,166,114,17,straw],[484,162,124,0,oak]])
  limb([[40,84,5,0,ink],[86,65,29,32,root],[122,64,48,27,loam],
    [166,71,78,22,rind],[199,85,105,12,root],[222,98,118,0,chip]],9,up,glossy)
  for(let i=0;i<2;i++)limb([[137+i*15,77,63,0,root],[135+i*15,86,90,5,rind],
    [138+i*15,114,96,4,hide],[149+i*11,132,82,0,loam]],5)
  lathe([[152,164,83,0,0,root],[152,156,83,18,18,rind],[152,126,83,25,25,wood],
    [152,120,83,24,24,cut],[152,122,83,20,20,loam],[152,139,83,0,0,ink]],8)

  // A moss hood with an oval opening. Turn the lip back on itself
  // around the face to give the heavy brow its own green lining.
  lathe([[267,456,-19,0,0,bog],[267,424,-19,181,145,shade,8],
    [267,397,-20,166,138,moss],[267,355,-22,158,137,fern,-10],
    [258,286,-26,117,114,shade,-12],[260,231,0,83,100,moss,-10],
    [273,207,12,58,64,fern,-7],[274,200,7,0,0,lime]],12)
  const hood=(w,h,z,c)=>ring(13,(a,i)=>{
    const u=cos(a),t=sin(a)
    return vertex(q(272+u*w,292-h*t-9*u,z-19*t+6*sin(i*11)),c,
      .84-.24*u+.32*t+.19*sin(i*7.3))
  })
  loft([hood(79,62,59,bog),hood(106,74,46,shade),hood(113,89,74,moss),
    hood(106,86,94,fern),hood(93,81,106,lime),hood(86,77,103,moss),
    hood(84,71,98,bog)],true)
  limb([[314,314,55,0,shade],[318,358,155,23,moss,44],
    [327,400,166,16,fern,42],[322,439,158,13,moss,39],
    [300,467,143,0,shade]],7)
  // The dark opening is sandwiched between two separate overhanging
  // plates. All four amber pupils tilt up towards the drops.
  lathe([[278,350,61,0,0,ink],[278,333,66,78,61,loam,-7],
    [280,296,69,88,68,ink,-9],[281,255,63,77,53,loam],
    [275,228,49,0,0,ink]],10)
  lathe([[278,291,66,0,0,ink],[280,287,75,91,73,root,-12],
    [280,278,77,92,74,wood,-12],[278,253,71,77,65,bark,-12],
    [275,227,57,64,50,rind,-7],[270,215,48,46,41,bark],
    [269,207,32,0,0,root]],12)
  lathe([[273,366,54,0,0,root],[275,348,71,58,52,bark],
    [280,317,77,81,67,wood,-10],[280,305,75,86,69,root,-12],
    [279,306,68,0,0,loam]],11)
  for(const [x,y,z,w] of [[247,238,119,13],[286,229,116,12],[258,259,139,15],[307,249,132,14]]){
    const eye=(t,r,c)=>ring(8,a=>vertex(q(x+w*r*cos(a),y-.8*w*r*sin(a)-2*cos(a),
      z+t-w*.4*r*sin(a)),c,1-.2*cos(a)+.19*sin(a)))
    loft([[vertex(q(x,y,z-17),root)],eye(-4,1.1,rind),eye(0,1,loam),eye(2,.79,spice),
      eye(5,.66,amber),eye(7,.42,spark),[vertex(q(x,y,z+9),syrup)]])
    limb([[x-1,y-9,z,0,ink],[x-1,y-4,z+7,2.8,ink],
      [x+1,y+4,z+9,2.5,loam],[x+2,y+8,z+8,0,ink]],4,front,glossy)
  }
  limb([[258,294,92,0,lip],[290,290,133,21,red,12],[316,289,156,21,pink,12],
    [340,304,171,19,rose,13],[361,317,175,16,pink,11],[379,310,171,14,rose,8],
    [386,294,164,13,rose,8],[382,284,153,0,pink]],8,front,glossy)

  // A thick timber hoop carries two staved pails. Alternating bands
  // of ochre continue around the back where the ropes meet the handles.
  function hoopPoint(a,t,r,c){
    const u=sin(a),d=cos(a)
    return vertex(q(268+u*(222+r*cos(t)),365+13*u+7*d+r*sin(t),
      -2+d*(142+r*cos(t))),c,.84-.24*u-.39*sin(t)+.16*d)
  }
  loft(ring(24,a=>ring(6,t=>hoopPoint(a,t,16,oak))),true)
  for(const k of [-1.06,-.47,.54,1.08,2.46,-2.42]){
    for(let i=-1;i<=1;i++){
      const a=k+i*.051
      loft([[vertex(q(268+222*sin(a-.035),365+13*sin(a)+7*cos(a),-2+142*cos(a)),root)],
        ring(7,t=>hoopPoint(a-.018,t,21,hide)),ring(7,t=>hoopPoint(a+.016,t,22,i?cord:twine)),
        [vertex(q(268+222*sin(a+.035),365+13*sin(a)+7*cos(a),-2+142*cos(a)),root)]])
    }
  }
  for(const s of [-1,1]){
    const x=273+s*201,z=72,y=414+19*s
    lathe([[x,y+115,z,0,0,root],[x,y+110,z,49,48,loam],
      [x,y+104,z,61,59,hoop],[x,y+97,z,64,61,hide],
      [x,y+92,z,63,60,straw],[x,y+21,z,61,57,cut],
      [x,y+16,z,58,55,root],[x,y+10,z,63,61,hoop],
      [x,y+2,z,62,60,oak],[x,y-11,z,29,28,straw],[x,y-16,z,0,0,cut]],12,.34,true)
    for(let i=-2;i<=2;i++){
      const a=i*.52,d=cos(a),u=sin(a)
      limb([[x+57*u,y+17,z+54*d,0,hoop],[x+61*u,y+24,z+57*d,2.1,oak],
        [x+63*u,y+88,z+60*d,2,oak],[x+61*u,y+95,z+55*d,0,hoop]],3)
    }
    lathe([[x,y-7,z,0,0,oak],[x,y-13,z,10,11,hoop],[x,y-23,z,15,14,oak],
      [x,y-33,z,12,11,cord],[x,y-36,z,0,0,straw]],7)
    for(const t of [-1,1]){
      limb([[x+50*t,y+21,z,0,hoop],[x+60*t,y+9,z,6,cord],[x+56*t,y-5,z,6,twine],
        [x+40*t,y-17,z,6,cord],[x+18*t-6*s,374+13*s,z,7,twine],
        [x+9*t-8*s,364+13*s,z,7,cord],[x+2*t-8*s,353+13*s,z-4,0,hide]],5)
    }
  }

  function drop(x,y,z,h,w){
    lathe([[x,y+h,z,0,0,spark],[x,y+h-5,z,w*.8,w*.8,amber],
      [x,y+h-13,z,w,w,syrup],[x,y+h-19,z,w*.57,w*.57,amber],
      [x,y+1,z,2.5,2.5,spice],[x,y-5,z,0,0,spark]],6,.03)
  }
  const strings=[[552,61,66,44],[571,101,45,44],[595,118,87,54],[495,164,111,53]]
  for(const [i,[x,y,z,h]] of strings.entries()){
    const p=t=>[214+t*(x-214),94+1.8*i*(1-t)+t*(y-94)+4*t*(1-t)*h,
      113+t*(z-113)+(32+16*i)*t*(1-t)]
    const notes=[[1],[9],[2],[4,6,9]][i]
    limb([[204+i*1.5,90+i*1.1,107+i,0,spice],...Array.from({length:11},(_,j)=>
      [...p(j/10),j===0?4:3.2,j%2?syrup:amber]),[x+10,y,z,0,spice]],5,front,glossy)
    for(const j of notes)drop(...p(j/10),j===6?56:44,j===6?10:8)
  }
  drop(383,255,165,40,11)
  return finish(1,.95801,.5074)
}
