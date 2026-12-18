// Stamen, Gallery 768. Pollen caught between the split anthers
// dusts the fingertips and arcs away from the pointing hand.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI}=Math
const honey=0xc0680f,orange=0xe18a16,amber=0xffaa13,gold=0xffc522,
  lemon=0xffde49,pollen=0xffea6a,butter=0xffed9a,shine=0xfffee0,
  straw=0xeabf78,raffia=0xb28349,twine=0x966438,seed=0x6a3d24,umber=0x442816,
  pink=0xe04481,rose=0xce236c,wine=0x8e1341,blush=0xff9f96,silk=0xffdfb2,
  pale=0xe4e187,stem=0xbbc85b,grass=0x919935,lime=0xc1ca4d,olive=0x777626,
  moss=0x505c19,leaf=0x47571b,bud=0x657a1b,deep=0x202d10,sap=0x94a932,
  brown=0x65230c,mouth=0x8b2e0b,tongue=0xdd6335,eye=0x160d0d,iris=0x462721

export function stamenCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,622+.105*z-y,z).applyAxisAngle(up,-.137)
  const shade=(p,n,c,i,j)=>vertex(p,c,.81+.32*n.y+.17*n.z-.15*n.x+.21*cos(3*i+4.29*j))
  const line=(path,n=7,paint=shade,u=front)=>sweep(path.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,u,paint)
  const cord=(path,r,c,d,n=5)=>line(path.map(([x,y,z],i)=>[x,y,z,i&&i<path.length-1?r:0,i%2?c:d]),n)

  // Raffia slippers. The three pleats on each toe come together
  // beneath a carved seed button, with the left heel kicked up.
  for(const s of [-1,1]){
    const left=s<0,x=left?137:369,y=left?499:555,z=left?-40:52
    const X=left?179:339,Y=left?448:478,Z=left?-22:30
    line([[283+7*s,346,3*s,0,deep],[282,365,2,21,bud],[left?222:320,left?408:426,9*s,13,stem],
      [X,Y,Z,12,pale],[X+8*s,Y+12,Z+s*3,10,lime],[x,y,z,9,grass],
      [x+12*s,y+32,z+12,14,pale],[x+24*s,y+51,z+18,0,grass]],8)
    const fuzz=[[vertex(q(x+s*6,y+10,z-1),moss)]]
    for(let j=0;j<7;j++){
      const k=j/7,r=13+4*sin(k*PI)
      fuzz.push(ring(13,(a,i)=>{
        const radius=r+(j%2===i%2?3:-2),f=cos(a),u=sin(a)
        return vertex(q(x+k*(X-x)+radius*u,y+k*(Y-y)-.63*s*radius*u,
          z+k*(Z-z)+radius*f),[moss,grass,lime,olive][(i+j*3)%4],
        .78+.23*f-.17*u+.32*sin(4.29*i+3.75*j))
      }))
    }
    fuzz.push([vertex(q(X,Y-8,Z),grass)])
    loft(fuzz)
    for(const j of [0,1]){
      loft(ring(10,a=>ring(4,b=>{
        const r=13+2*cos(b),u=sin(a),f=cos(a)
        return vertex(q(x+r*u,y+4*j-7*s*u+1.7*sin(b)+3*f,z+r*f),j?straw:raffia,.77+.26*f-.31*sin(b))
      })),true)
    }
    const body=[[vertex(q(x+19*s,y+42,z+25),seed)]]
    for(const [i,[k,w,d,c]] of [[0,38,19,twine],[8,47,22,straw],
      [15,45,22,raffia],[21,39,17,straw],[25,33,14,twine]].entries()){
      body.push(ring(14,(a,j)=>{
        const r=sin(a),f=cos(a),knot=i?cos(j*PI)*1.8:0
        const X=x+25*s+w*r,Z=z+25+d*f+16*s*r
        const Y=left?555-16*r-k-.5*f:622+.105*Z-k-11*Math.max(0,.72-r)**2
        return vertex(q(X,Y-knot,Z),j%3?c:twine,.83+.24*f-.19*r+.2*sin(j))
      }))
    }
    body.push([vertex(q(x+17*s,y+19,z+11),seed)])
    loft(body)
    for(let j=-1;j<=1;j++){
      const a=x+16*s,b=y+27,c=z+18
      line([[a-23*s,b-7,c-10+j*6,0,twine],[a-13*s,b+3,c+j*8,12,raffia,11],
        [a+6*s,b+9,c+12+j*13,12,straw,14],[a+30*s,b+21,c+19+j*12,10,twine,12],
        [a+41*s,b+27,c+22+j*9,8,straw,9],[a+47*s,b+31,c+22+j*7,0,raffia]],6)
    }
    const u=x+27*s,w=y+31,t=z+50
    line([[u-6*s,w+9,t-22,0,umber],[u-3*s,w+4,t-11,15,twine],
      [u,w,t,14,seed,10],[u,w-1,t+4,11,raffia,8],[u,w-2,t+7,0,straw]],10,
    (p,n,c,i,j)=>shade(p,n,j%2||i<2?c:twine,i,j))
  }

  // Crossed seams and narrow strands along the binding.
  for(const [x,y,z,s] of [[107,531,7,-1],[396,585,99,1]]){
    for(const j of [-1,1]){
      cord([[x-8*s,y+j,z],[x,y+4*j,z+7],[x+10*s,y+j*4,z+5],
        [x+22*s,y+11+j*5,z+7],[x+31*s,y+19+j*3,z+2],[x+36*s,y+21+j*2,z-12]],1.8,twine,seed,4)
    }
  }

  // Narrow stalks and forked hands. The pointing finger continues
  // as a thread beneath eight separate grains of diminishing size.
  line([[224,161,-4,0,moss],[226,190,3,20,stem],[250,243,9,16,pale],
    [265,286,8,19,lime],[276,332,-4,23,leaf],[283,361,-1,19,bud],[280,383,1,0,deep]],11)
  line([[256,251,0,0,leaf],[200,262,-4,13,grass],[156,280,-9,8,pale],
    [105,297,-13,8,stem],[90,294,-15,8,pale],[36,268,-21,7,stem],
    [34,257,-18,10,grass,12],[45,248,-18,9,pale,13],[54,246,-19,0,honey]],8)
  line([[231,266,-8,0,moss],[289,233,1,13,grass],[317,213,10,9,pale],
    [364,185,21,9,stem],[378,181,26,12,pale],[394,178,30,14,grass],
    [402,174,31,11,gold],[411,171,32,0,honey]],8)
  for(const path of [
    [[31,267,-21],[31,244,-25],[38,223,-27],[48,212,-25],[56,208,-22]],
    [[36,261,-21],[43,243,-14],[53,230,-7],[69,225,-5],[80,223,-8]],
    [[37,266,-20],[49,252,-9],[56,249,1],[67,250,5],[76,254,4]],
    [[385,179,26],[396,190,41],[399,201,45],[392,206,48],[383,208,51]],
    [[391,177,25],[408,188,32],[414,201,31],[414,216,32],[411,225,35]],
    [[393,177,23],[415,181,21],[429,188,23],[436,202,25],[438,212,29]],
    [[393,175,31],[411,165,37],[427,159,42],[445,154,44],[456,154,47]]
  ]){
    line(path.map(([x,y,z],i)=>[x,y,z,[0,7,4.8,6,0][i],[grass,stem,amber,gold,orange][i]]),7,
      (p,n,c,i,j)=>shade(p,n,i>1&&j%3?c:lemon,i,j))
  }
  const dust=[[475,143,55,19],[508,128,63,15],[535,115,72,13],[558,102,82,10],
    [576,88,91,9],[590,76,99,7],[604,66,107,5],[615,57,116,3.5]]
  cord([[437,157,42],...dust],.85,honey,lemon,4)
  for(const [x,y,z,r] of dust){
    const ball=[[vertex(q(x,y+r,z),honey)]]
    for(const [j,[h,k,c]] of [[.67,.8,orange],[.1,1,gold],[-.49,.89,amber],[-.87,.5,lemon]].entries()){
      ball.push(ring(r>10?11:8,(a,i)=>{
        const u=sin(a+j*.15),f=cos(a+j*.15),s=k+(i%2===j%2?.14:-.09)
        return vertex(q(x+r*s*u,y+r*h,z+r*s*f),i%3?c:pollen,.86+.17*f-.2*u+.26*cos(i*2.1+j*3.4))
      }))
    }
    ball.push([vertex(q(x,y-r,z),pollen)])
    loft(ball)
  }

  // Each folded leaf has a pale keel facing out. Two tips overlap
  // at the waist while the skirt blows clear of the lifted leg.
  function blade(path,u=front){
    line(path,14,(p,n,c,i,j)=>{
      const ridge=j===0||j===7
      const base=ridge?(i%2?bud:sap):j%3===1?deep:c
      return shade(p,n,base,i,j)
    },u)
  }
  blade([[291,357,0,0,deep],[261,371,-25,16,leaf,22],
    [221,391,-56,16,moss,32],[185,396,-67,12,leaf,18],
    [154,410,-71,8,bud,13],[136,439,-72,0,sap]])
  blade([[287,336,-16,0,bud],[254,361,-46,21,leaf,29],
    [263,389,-52,25,moss,42],[296,413,-57,21,leaf,39],
    [327,441,-52,13,leaf,27],[354,469,-56,0,grass]])
  blade([[282,308,5,0,deep],[285,349,21,23,leaf,38],
    [292,382,33,29,deep,46],[291,426,36,24,leaf,42],
    [274,458,37,16,moss,21],[255,496,48,0,bud]])
  blade([[270,359,-9,0,moss],[252,324,-12,23,deep,31],
    [234,303,-21,34,moss,32],[217,273,-19,35,leaf,26],
    [209,245,-13,24,bud,15],[214,220,-12,0,deep]])
  blade([[275,363,-2,0,deep],[287,337,-9,31,leaf,30],[291,303,-7,30,moss,25],
    [288,265,2,30,bud,24],[282,235,13,22,leaf,15],[296,211,23,0,grass]])
  blade([[293,369,13,0,moss],[277,338,23,16,leaf,21],
    [263,297,30,25,leaf,30],[233,271,32,26,moss,27],
    [206,262,24,17,leaf,16],[173,266,16,0,sap]])
  for(const [x,y,z,s] of [[236,265,58,-1],[287,244,39,1]]){
    line([[x-8*s,y-7,z-19,0,deep],[x,y,z,9,umber],[x+5*s,y+4,z+7,5,twine],
      [x+11*s,y+18,z+22,3,raffia],[x+25*s,y+35,z+43,0,straw]],7)
  }
  for(const j of [-1,0,1]){
    loft(ring(16,a=>ring(4,(b,i)=>{
      const r=46+3.4*cos(b),u=sin(a),f=cos(a)
      return vertex(q(278+r*u,344+4*j-11*u+15*j*u+7*f*j+4*sin(b),6+1.06*r*f),
        i===1?raffia:silk,.87+.15*f-.19*u-.19*sin(b)+.075*cos(a*11))
    })),true)
  }

  // Six petals, each with the central rib picked out in cream.
  for(const [j,[x,y,z,w,h,d,w2]] of [
    [96,247,18,143,217,21,25],[187,272,106,193,228,82,32],
    [283,214,61,260,199,47,13],[351,143,-4,294,174,7,34],
    [272,110,-109,246,146,-77,24],[143,157,-96,174,167,-79,17]
  ].entries()){
    const X=225+j*.6,Y=175+j*1.2,Z=-8+j*4
    line([[X,Y,Z,0,straw],[(X+w)/2,(Y+h)/2,(Z+d)/2,12,blush,w2*.81],
      [w,h,d,14,pink,w2],[(x+w)/2,(y+h)/2,(z+d)/2,12,rose,w2*.85],
      [x+(w-x)*.17,y+(h-y)*.17,z+(d-z)*.17,7,rose,w2*.51],
      [x,y,z,0,wine]],12,(p,n,c,i,j)=>{
      const rib=j===0||j===6
      return shade(p,n,rib?i<3?shine:blush:j%2?c:i<3?silk:rose,i,j)
    })
  }

  for(const path of [
    [[221,184,7],[177,201,29],[145,217,36],[124,226,34],[101,243,18]],
    [[211,189,38],[199,207,73],[189,226,104],[185,245,110],[188,266,103]],
    [[245,178,3],[279,179,21],[300,170,23],[331,154,13],[348,144,-3]],
    [[233,188,13],[253,196,57],[267,202,64],[281,212,59]]
  ])cord(path,1.7,silk,blush,4)
  for(const path of [
    [[262,337,26],[291,365,60],[293,392,63],[287,419,64],[273,459,57],[256,493,48]],
    [[246,370,19],[263,397,56],[272,405,61],[289,410,59]],
    [[264,455,33],[280,430,61],[304,404,62],[317,397,51]],
    [[286,375,60],[308,390,59],[327,391,51],[328,381,34]]
  ])cord(path,1.2,sap,moss,4)

  // The anthers swell either side of a furrow and tilt together.
  const face=(x,y,z)=>q(214+.957*x+.29*y,112+.957*y-.29*x,z)
  for(const s of [-1,1]){
    const far=s>0,dx=far?-3:3,dz=far?14:27
    const burrs=[]
    const rows=[[vertex(face(12*s,73,6),honey)]]
    for(const [j,[x,y,r,d,c]] of [[31,76,36,51,honey],[52,66,56,65,orange],
      [62,54,68,76,amber],[70,32,74,84,gold],[71,3,76,87,amber],
      [67,-26,68,76,gold],[63,-47,58,62,gold],[61,-64,48,49,lemon],
      [60,-76,29,31,pollen],[59,-81,13,15,lemon]].entries()){
      rows.push(ring(30,(a,i)=>{
        const u=sin(a),f=cos(a),t=i*7.192+j*5.36
        const k=cos(t*1.7)*2.1+1.7*cos(t*5)
        const p=face(s*x+dx+(r+.69*k)*u,y+k,dz+(d+k)*f)
        if((i+5*j)%9===0&&j>0&&j<9){
          const direction=p.clone().sub(face(s*x+dx,y,dz)).normalize()
          burrs.push([p,direction])
        }
        const color=(i+3*j)%9===0?orange:(i*5+j)%8===1?pollen:c
        return vertex(p,color,.58+.16*f-.16*u+.38*cos(t*2.72)+.059*j)
      }))
    }
    rows.push([vertex(face(54*s+dx,-83,dz),butter)])
    loft(rows)
    // Little golden burrs break the silhouette of each pollen sac.
    for(const [j,[p,direction]] of burrs.entries()){
      const spot=r=>p.clone().addScaledVector(direction,r)
      sweep([[spot(-11),0,honey],[spot(2),3.1,j%2?pollen:amber],
        [spot(5),0,butter]],3,front,shade)
    }
  }

  // Two dark glassy eyes over an open, pointed smile.
  line([[203,104,12,0,honey],[211,114,42,32,honey,49],
    [220,124,65,53,amber,54],[226,125,80,31,amber,39],[231,125,88,0,gold]],12)
  for(const [x,y,z] of [[209,112,88],[232,104,86]]){
    line([[x-4,y,z-19,0,honey],[x-2,y,z-6,14,honey],[x,y,z,10.6,brown],
      [x,y,z+3,9,iris],[x+2,y,z+6,7,eye],[x+3,y,z+8,0,eye]],12)
    line([[x+1,y-5,z,0,iris],[x+2,y-4,z+6,3.1,shine],[x+2,y-4,z+10,0,shine]],6)
  }
  line([[224,116,83,0,orange],[226,119,94,5,straw],[228,119,99,4,butter],
    [231,119,101,0,gold]],7)
  const rim=[[vertex(q(222,136,65),honey)]]
  for(const [j,[r,z,c]] of [[1.07,86,orange],[1,90,gold],[.9,94,honey],[.69,95,brown]].entries()){
    rim.push([[204,133],[213,133],[225,131],[241,123],[249,114],[246,128],
      [241,144],[237,158],[232,164],[224,158],[214,146]].map(([x,y],i)=>
      vertex(q(228+r*(x-228),137+r*(y-137),z+.137*(230-x)),
        j===2&&i<4?straw:j>1&&i>6?tongue:c,.89+.17*cos(i))))
  }
  rim.push([vertex(q(231,141,97),mouth)])
  loft(rim.reverse())
  line([[214,134,90,0,shine],[221,133,94,2,butter],[232,131,95,2,shine],
    [240,125,94,0,butter]],5)

  return finish(.944609,1,.458083)
}
