// Opaline, Gallery 722. A milky domed jester tilts back on three
// silver points and fans eight crystals from the raised hand.
import {front,up,ring,v,sculpt} from './cast-loft.js'

const {sin,cos,max}=Math
const opal=0xad9fb8,opalite=0xc9bed4,cloud=0x8b7e91,rose=0xf79fc1,
  mint=0x79ffd7,sky=0x86dfff,sun=0xffcd69,ice=0xfcffff,
  ember=0xfd4811,ruby=0xad1914,fire=0xff8e0c,lip=0x663336,
  ivy=0x6fcd18,sprout=0xcafe36,shadow=0x2a1c2f,
  linen=0xa39aab,hem=0xcac2c8,fold=0x625870,ash=0x847b8f,
  silver=0xe8ddd3,brass=0xc19d7d,tin=0x77615e,steel=0x453c4a

export function opalineCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,624-y,z).applyAxisAngle(up,.11)
  const flash=n=>max(0,-.49*n.x+.58*n.y+.65*n.z)**12
  function paint(p,n,c,i,j){
    const f=sin(p.x*.127+2.85*j)*cos(p.y*.179+4.31*i)
    const gem=c===opal||c===opalite||c===cloud
    const hue=gem?(f>.81?sun:f>.58?rose:f<-.8?mint:f<-.55?sky:c):c
    return vertex(p,hue,.68+.27*n.y-.19*n.x+.16*n.z+.18*f,
      (gem?.63:.18)*flash(n))
  }
  const line=(rows,n=7,painter=paint)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,front,painter)

  // All three legs narrow into silver tips. Ridges in the wrappings
  // slant around the ankles in the opposite direction on the far foot.
  for(const [x,z,u,h] of [[203,-55,257,524],[313,81,310,531],[417,-62,359,522]]){
    const rows=[[vertex(q(x,624,z),steel)]]
    for(const [i,[y,w,c,k=0]] of [[624,4,tin],[616,8,brass],
      [598,14,silver],[595,15,steel],[592,13,opal],[h+47,16,opalite],
      [h+46,19,fold,2],[h+41,20,linen,4],[h+34,19,hem,5],
      [h+28,19,fold,6],[h+23,22,ash,7],[h+14,23,linen,8],
      [h+8,22,fold,8],[h+4,24,hem,8],[h,22,opal,6],[475,31,opal],
      [449,34,cloud]].entries()){
      const t=((624-y)/175)**1.18
      rows.push(ring(8,(a,j)=>{
        const f=cos(a),s=sin(a),r=w*(1+.037*sin(j*2.74+i))
        const p=q(x+(u-x)*t+r*s,y+(x===417?-k:k)*s,z*(1-.5*t)+r*f)
        if(i<4)return vertex(p,j===7?silver:j%3?c:tin,.74+.21*f-.22*s)
        return paint(p,v(s,.12,f),c,i,j)
      }))
    }
    rows.push([vertex(q(u,414,z*.45),cloud)])
    loft(rows)
  }
  const body=[[vertex(q(311,510,6),cloud)]]
  for(const [i,[x,y,w,d,c]] of [[307,497,48,42,opal],[306,480,70,59,opal],
    [304,453,81,69,opalite],[302,422,80,70,opal],[302,396,79,68,opal],
    [302,366,74,63,cloud],[304,337,73,62,opal],[307,302,75,61,opalite],
    [311,271,73,58,opal],[318,244,66,54,opal],[326,212,52,48,cloud]].entries()){
    body.push(ring(16,(a,j)=>paint(q(x+w*sin(a),y+4*sin(a),d*cos(a)),
      v(sin(a),i<2?-.62:.31,cos(a)).normalize(),c,i,j)))
  }
  body.push([vertex(q(328,196,1),cloud)])
  loft(body)

  // A wandering loop of silk crosses its own tail. The crest of
  // each fold gets a silver thread, the tucked side stays deep grey.
  function sash(path){
    const rows=path.map(([x,y,z,w,a,f],i)=>ring(9,(b,j)=>{
      const h=w*sin(b),r=cos(b)*9+3*cos(3*b+i*.54)
      return vertex(q(x+r*sin(a)+h*f,y-h,z+r*cos(a)),
        j===0||j===8?linen:j===1||j===7?hem:fold,
        .71+.16*cos(a)-.11*sin(a)+.19*cos(2*b+i*.84))
    }))
    const [x,y,z]=path[0],[X,Y,Z]=path.at(-1)
    loft([[vertex(q(x+12,y,z-11),fold)],...rows,[vertex(q(X-11,Y,Z-13),fold)]].reverse())
  }
  sash([[246,456,-16,12,-1.9,.24],[220,440,1,21,-1.54,.17],
    [223,427,27,27,-1.11,.18],[241,414,48,24,-.77,.14],
    [271,399,67,21,-.44,.16],[309,391,72,20,.08,.18],
    [343,378,62,21,.5,.18],[369,363,39,19,1.03,.18],
    [380,348,12,16,1.42,.12],[369,335,-14,12,1.79,.06]])
  sash([[246,377,-9,13,-1.63,.18],[226,359,14,20,-1.44,.2],
    [235,348,36,22,-.97,.23],[265,335,56,24,-.54,.24],
    [301,317,67,23,0,.25],[338,298,59,18,.41,.22],
    [369,277,45,10,.87,.2],[374,273,31,5,1.12,.18]])
  line([[230,401,8,0,fold],[251,400,53,11,linen,17],[286,382,67,10,ash,18],
    [320,353,67,10,linen,19],[345,320,58,9,fold,17],
    [370,278,47,9,hem,11],[372,265,30,0,fold]],7)
  // The back is pleated to follow the same diagonal as the front.
  line([[225,347,17,0,fold],[231,345,-22,12,linen,18],[253,333,-48,12,ash,21],
    [293,314,-62,10,linen,22],[337,297,-52,10,ash,20],
    [370,284,-29,10,hem,17],[371,274,13,0,fold]],7)
  line([[222,433,17,0,fold],[226,425,-27,12,linen,23],[253,410,-57,10,ash,22],
    [299,389,-72,12,hem,22],[346,366,-56,12,linen,21],
    [371,346,-31,12,ash,17],[376,331,8,0,fold]],7)

  // A mercury bead pins the sash. The five coins follow the low
  // front of a chain sagging round the hips.
  line([[357,321,48,0,steel],[359,310,55,6,tin],[372,279,51,5,silver],
    [377,259,43,6,brass],[378,251,34,0,steel]],6)
  line([[371,275,26,0,steel],[371,276,50,13,brass],[371,276,56,11,silver],
    [371,276,61,8,steel],[373,276,66,0,shadow]],8)
  loft(ring(20,(a,i)=>ring(5,(b,j)=>{
    const r=3.6*cos(b)
    return vertex(q(302+(84+r)*sin(a),391+31*cos(a)+3.6*sin(b),
      (76+r)*cos(a)),j===1?steel:i%2?brass:silver,.8+.15*cos(a))
  })),true)
  for(let i=-2;i<=2;i++){
    const a=i*.436+.08,t=sin(a),f=cos(a)
    const x=302+84*t,y=391+31*f,z=76*f
    const X=x+4*t,Z=z+12*f
    line([[x,y-7,z-3,0,tin],[x,y,z,3,silver],[X,y+10,Z,3,brass],
      [X,y+18,Z,0,tin]],5)
    line([[X,y+19,Z-7,0,tin],[X,y+20,Z-3,12,tin],[X,y+20,Z+1,13,brass],
      [X,y+20,Z+3,11,silver],[X,y+20,Z+6,0,tin]],8)
    line([[X-8,y+16,Z-4,0,tin],[X-6,y+15,Z+4,3,ice],[X-1,y+17,Z+6,0,silver]],5)
  }

  // A curved plume falls over the back of the dome. Cross sections
  // grow broader before narrowing to a bright, turned-up point.
  line([[310,139,-27,0,cloud],[343,126,-43,43,opal,43],[376,120,-53,53,opalite,52],
    [408,121,-54,60,opal,58],[434,135,-53,62,opal,62],[454,156,-52,62,opal,60],
    [468,177,-51,58,opalite,58],[470,199,-49,54,opal,56],
    [470,246,-47,48,cloud],[472,288,-40,36,opal],[489,326,-30,23,opalite],
    [508,346,-23,10,opal],[525,358,-21,0,sky]],13)
  const head=[[vertex(q(349,251,0),cloud)]]
  for(const [i,[y,w,d,c,k]] of [[240,82,53,cloud,11],[231,112,69,opal,13],
    [217,130,81,opal,16],[197,140,88,opalite,17],[177,138,91,opal,17],
    [153,129,86,opal,17],[133,111,75,opalite,14],[117,85,64,opal,12],
    [105,56,48,opalite,9],[99,31,27,opal,3]].entries()){
    head.push(ring(26,(a,j)=>{
      const t=sin(a),f=cos(a),n=v(t,(176-y)/60,f).normalize()
      return paint(q(340+w*t,y+k*t,d*f),n,c,i,j)
    }))
  }
  head.push([vertex(q(340,96,1),ice)])
  loft(head)
  // A pair of fire opals sit in narrow pointed sockets. The green
  // tongue peeks out beneath them in the little upturned smile.
  for(const [x,y,z,w,b,k] of [[260,160,72,29,.48,.55],[383,183,86,40,-.31,-.12]]){
    const at=(u,h,d)=>q(x+u,y-h+k*u,z+b*u+d)
    const lens=[[vertex(at(0,0,-21),lip)]]
    for(const [s,h,d,c] of [[1.16,14,-1,cloud],[1,12,4,lip],[.93,10,6,ruby],
      [.7,9,9,ember],[.37,8,11,fire]]){
      lens.push(ring(10,(a,j)=>vertex(at(s*w*cos(a),h*sin(a)*Math.abs(sin(a))
        +2*sin(a)+3*sin(a)**2,d),j===4&&c===fire?sun:c,.92+.2*sin(a))))
    }
    lens.push([vertex(at(-2,2,13),sun)])
    loft(lens)
    sweep([[at(-12,0,4),0,ember],[at(-10,3,11),3,ice],[at(-7,5,7),0,sun]],5)
  }
  line([[285,182,70,0,lip],[294,190,85,3,lip],[308,195,88,7,shadow],
    [321,195,92,4,shadow],[335,194,89,2,lip],[341,189,76,0,rose]],7)
  line([[294,193,79,0,ivy],[302,196,92,4,ivy],[310,198,96,5,sprout],
    [318,197,94,3,ivy],[326,191,86,0,shadow]],6)
  for(const [x,y,z] of [[317,159,86],[327,139,81],[339,121,67]]){
    line([[x,y,z-10,0,cloud],[x,y,z,6,opalite],[x,y,z+3,5,ash],
      [x-2,y-2,z+5,0,rose]],6)
  }
  // A hand at the brow and the other palm opening to the crystals.
  line([[346,293,1,0,opal],[380,292,7,26,opal],[420,276,26,20,opalite],
    [449,255,54,17,opal],[462,218,74,15,opal],[456,188,89,15,opalite],
    [438,176,99,17,opal],[413,167,100,0,opalite]],9)
  for(let i=0;i<4;i++){
    const x=375+7*i,y=142+i*8,z=100+i*6
    line([[456,190-i,89,0,opal],[439,172+3*i,98+i*3,6,opalite],
      [408+i*3,y+14,z,5,opal],[x+13,y+5,z,5,opalite],[x,y,z-2,0,ice]],6)
  }
  line([[264,308,-4,0,cloud],[235,283,1,23,opal],[206,253,21,19,opalite],
    [176,219,43,14,opal],[157,184,63,12,opal],[150,163,73,21,opalite],
    [147,144,77,0,opal]],8)
  for(const [i,[x,y,z]] of [[105,135,81],[126,113,83],[162,109,82],[182,139,79]].entries()){
    line([[149+i,169,62,0,opal],[136+i*9,157,75,9,opal],
      [x*.7+45,y*.7+48,z,7,opalite],[x,y,z+3,0,ice]],6)
  }

  // Saturated faces, a paler edge and a sharp highlight on the ridge.
  // Keep the tiny glass stems between the fingertips and the prisms.
  for(const [i,[x,y,u,h,c,l]] of [[14,139,104,148,0xfe1016,0xff8752],
    [33,91,111,135,0xf72d15,0xffb24c],[67,55,121,127,0xff7407,0xffca60],
    [108,27,133,117,0xffc007,0xffef5b],[173,12,146,113,0x00cf72,0x83ff7d],
    [234,12,159,112,0x00b9f2,0x6beaff],[281,29,172,117,0x3b41e9,0x6a9dfc],
    [314,53,178,126,0xd321ed,0xfa85ff]].entries()){
    const z=84+i*1.5
    line([[146+i,159,75,0,opal],[(u+148)/2,(h+153)/2,z-6,.65,cloud],[u,h,z,.8,l],
      [.39*x+.61*u,.39*y+.61*h,z+4,8,c],
      [.64*x+.36*u,.64*y+.36*h,z,13,c],[x,y,z-5,0,l]],6,
    (p,n,hue,j,k)=>vertex(p,j===3&&k%2?l:hue,.69+.3*n.z-.28*n.x,
      .23*flash(n)+(j===4&&k===1?.32:0)))
  }
  // Slivers of coloured fire in the surface of the opal. Back and
  // front take different colours where the plume curls under the hat.
  for(const [x,y,z,s,r,c] of [[216,168,40,1,7,sun],[225,180,51,1,5,rose],
    [238,195,59,1,6,ice],[281,133,69,1,6,mint],[311,133,73,1,8,sky],
    [367,125,67,1,6,sun],[397,138,66,1,7,ice],[341,222,76,1,4,mint],
    [356,211,82,1,6,sun],[286,268,56,1,7,sun],[274,278,53,1,5,sky],
    [280,289,56,1,8,rose],[308,282,60,1,6,mint],[306,358,63,1,6,sun],
    [275,461,63,1,8,sun],[284,469,62,1,5,rose],[336,479,56,1,6,mint],
    [311,520,87,1,6,ice],[394,87,-97,-1,7,ice],[400,97,-103,-1,5,sun],
    [424,118,-108,-1,7,rose],[457,150,-112,-1,6,sky],[471,206,-103,-1,7,sun],
    [476,217,-96,-1,6,mint],[491,288,-69,-1,8,sun],[303,460,-68,-1,6,sky],
    [283,472,-60,-1,6,sun],[306,344,-63,-1,8,rose],[271,281,-47,-1,6,mint]]){
    line([[x+1,y,z-20*s,0,opal],[x,y,z,r*.56,c,r],
      [x-2,y-2,z+4*s,0,ice]],5)
  }
  return finish(.930998,1,.398633)
}
