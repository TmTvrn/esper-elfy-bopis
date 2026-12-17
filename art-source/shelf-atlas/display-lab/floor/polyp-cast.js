// Polyp, Gallery 731. The four branching arms repeat the ring of
// pink feelers that crowns the coral. A chain of bubbles rises from
// the flower-shaped mouth to a spiny circlet on the last bubble.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const coral=0xe55a57,salmon=0xff8f86,blush=0xffb9ad,red=0xbe3531,
  grotto=0x8d2728,plum=0x50121e,poppy=0xff5121,claret=0x9c3528,
  sun=0xffa916,yolk=0xffdf41,iris=0x462022,black=0x160c14,
  shell=0xffe7d1,sand=0xce9d85,silk=0xfffcef,cream=0xffd5b8,
  knot=0x6d431a,gilt=0xbf8c2d,lemon=0xe9d35a,moss=0x8c831e,
  olive=0x59501e,sea=0x293342,ink=0x18131f,glint=0xf3fcff,
  glass=0x98abce,sheen=0xc5e9ff,lilac=0xaa94bb,ray=0xffb8d9

export function polypCast(){
  const {vertex,sweep,loft,finish}=sculpt()
  const q=(x,y,z)=>v(x,619-y,z).applyAxisAngle(up,.349)
  const pores=[]
  const gleam=n=>max(0,-.52*n.x+.58*n.y+.625*n.z)**14
  const damp=(p,n,c,i,j)=>{
    const f=sin(i*4.3+j*1.79+p.x*.16)*cos(p.z*.24-j*.18)
    return vertex(p,f<-.72?grotto:c,.77+.19*n.y-.24*n.x+.11*n.z+.36*f,.17*gleam(n))
  }
  const wet=(p,n,c)=>vertex(p,c,.74+.21*n.y-.21*n.x+.16*n.z,.43*gleam(n))
  const dry=(p,n,c)=>vertex(p,c,.74+.21*n.y-.27*n.x+.23*n.z)
  const line=(rows,n=6,u=front,paint=wet)=>sweep(rows.map(([x,y,z,r,c,w=r])=>
    [q(x,y,z),r,c,w]),n,u,paint)

  // The skirt spills into twelve scallops. A level central pad fits
  // the small boxed toy as well as the ice base in the reef tank.
  const skirt=[[vertex(q(266,619,0),grotto)]]
  for(const [i,[x,y,w,d,k,c]] of [[267,619,110,92,0,claret],[267,602,149,122,.43,red],
    [268,589,178,147,.81,coral],[268,574,197,163,1,salmon],
    [269,559,203,168,1,coral],[271,543,197,164,.98,salmon],
    [275,515,177,150,.83,coral],[282,481,146,131,.67,salmon],
    [287,445,126,109,.43,coral],[289,420,126,115,.32,red],
    [289,391,125,113,.21,coral],[286,355,116,101,.13,salmon],
    [283,319,104,89,.03,red],[280,288,77,68,.02,coral]].entries()){
    skirt.push(ring(36,(a,j)=>{
      const t=sin(a),f=cos(a),b=cos(12*a+.22*i),r=k*(14*b+7*cos(5*a-.34*i))
      const N=v(t,i>5?.54:-.24,f).normalize()
      const p=q(x+(w+r)*t,y+k*(13*b+12*f-8*t),-4+(d+r)*f)
      if(i===6&&j%3===0||i===8&&j%6===1||i===10&&j%5===0){
        pores.push([p,N.clone().applyAxisAngle(up,.349),9+3*cos(j*3.6+i)])
      }
      return damp(p,N,j%3?c:salmon,i,j)
    }))
  }
  skirt.push([vertex(q(277,277,-5),salmon)])
  loft(skirt)

  // Two twisted cords at the waist and a loose knotted fringe.
  for(const s of [-1,1]){
    loft(ring(38,a=>ring(5,t=>{
      const w=6*cos(t)+6*s*cos(11*a)
      return vertex(q(289+(131+w)*sin(a),420-13*sin(a)+5*s*sin(11*a)+6*sin(t),
        -3+(119+w)*cos(a)),s>0?gilt:moss,.83+.32*cos(t)+.23*sin(11*a))
    })),true)
  }
  const edge=[]
  for(let j=0;j<24;j++){
    const a=j*PI/12,t=sin(a),f=cos(a),b=cos(a*12)
    const x=272+(198+7*b)*t,y=541+11*f-11*t+8*b,z=(168+9*b)*f
    edge.push([q(x,y,z),4.5,j%2?gilt:olive])
    if(j%2)continue
    for(const s of [-1,1]){
      const u=x+8*s*f,v0=z-8*s*t,h=46+6*sin(j*4.7+s)
      line([[x-10*t+s,y-4,z-10*f,0,olive],[u,y+8,v0,5,knot],
        [u+11*t,y+19,v0+15*f,7,moss],[u+14*t+5*s,y+36,v0+19*f,6,lemon],
        [u+24*t+7*s,y+h,v0+25*f,0,moss]],5,front,dry)
    }
  }
  for(let i=0;i<3;i++){
    const arc=[]
    for(let j=0;j<=10;j++){
      const [p,r,c]=edge[(8*i+j)%24]
      arc.push([j===0||j===10?p.clone().addScaledVector(up,i+.25):p,j===0||j===10?0:r,c])
    }
    sweep(arc,5,up,dry)
  }

  // A dark cowrie is laced onto the braid through a golden slit.
  line([[321,425,95,0,sea],[333,423,114,17,ink,18],[351,419,118,21,sea,25],
    [376,412,106,20,ink,25],[393,406,91,13,sea,17],[405,402,74,0,black]],10)
  line([[319,426,94,0,knot],[327,424,122,5,gilt],[351,418,139,4,lemon],
    [375,410,127,4,gilt],[394,404,101,5,moss],[409,398,81,0,knot]],6)
  for(let j=0;j<6;j++){
    const x=339+8*j,y=422-2.2*j,z=137-1.7*(j-2)**2
    line([[x-5,y-9,z-11,0,knot],[x-2,y-3,z+1,2.4,lemon],
      [x+2,y+4,z,2.6,gilt],[x+4,y+8,z-9,0,olive]],4)
  }

  // A ribbed fan shape serves for both the necklace and the four cuffs.
  function scallop(x,y,z,w,h,b,tilt,n=12){
    const shellPoint=(t,d,k)=>q(x+w*t,y+h*k+tilt*t,z+b*k+d)
    const rows=[[vertex(shellPoint(0,-3,0),sand)]]
    for(const [k,r,d,c] of [[.24,.45,8,sand],[.6,.84,12,cream],
      [.89,1,11,shell],[.99,.89,6,sand]]){
      rows.push(ring(n,(a,j)=>{
        const u=cos(a),f=sin(a),w0=j%2?.9:1.08
        return vertex(shellPoint(r*u*w0,d*f*w0,k-.13*u*u),j%2?c:f>0?silk:sand,
          .77+.21*f-.17*u+.16*cos(a*6))
      }))
    }
    rows.push([vertex(shellPoint(0,0,1.03),cream)])
    loft(rows)
  }
  for(let j=0;j<10;j++){
    const a=(j-.3)*PI/5,t=sin(a),f=cos(a)
    const x=278+90*t,y=289+10*f-9*t,z=74*f
    scallop(x,y,z,39,47,42*f,7*t,f>0?12:8)
    for(const s of [-1,1]){
      line([[x-14,y-9*s,z-4,0,olive],[x-9,y-6*s,z+7*f,4,moss],
        [x+10,y+7*s,z+13*f,4,lemon],[x+18,y+10*s,z+3*f,0,knot]],4)
    }
  }
  scallop(280,318,107,36,47,17,-1)
  // Boughs of coral terminate in fluted shells with a spray of cilia.
  function feeler(x,y,z,dx,dy,dz,r){
    const arch=Math.min(1,max(0,(Math.hypot(dx,dz)-25)/36))
    line([[x,y,z,0,red],[x+.1*dx,y-.29*dy,z+.17*dz,r,coral],
      [x+.31*dx,y-.65*dy,z+.41*dz,r*.9,ray],
      [x+.69*dx,y-(.87+.14*arch)*dy,z+.7*dz,r*.75,lilac],
      [x+dx,y-(1-.08*arch)*dy,z+dz,r*.64,sheen],
      [x+dx*1.13,y-(1.14-.31*arch)*dy,z+dz*1.13,0,glint]],4)
  }
  line([[256,328,12,0,grotto],[213,343,21,39,salmon],[181,373,29,39,coral],
    [153,386,39,36,blush],[125,378,42,31,coral],
    [91,354,52,28,salmon],[75,331,56,24,red],[64,303,57,0,blush]],10,front,damp)
  line([[182,386,18,0,grotto],[156,373,21,29,red],[137,346,16,27,coral],
    [133,315,11,24,blush],[129,289,12,0,red]],9,front,damp)
  line([[322,320,-29,0,grotto],[357,337,-21,43,coral],[401,320,-19,42,salmon],
    [441,298,-17,32,coral],[482,289,-16,31,blush],
    [510,268,-18,29,coral],[522,240,-19,0,red]],10,front,damp)
  line([[404,339,-34,0,red],[414,307,-24,31,salmon],[437,270,-18,30,coral],
    [445,237,-18,26,blush],[449,211,-19,0,red]],9,front,damp)
  for(const [x,y,z,dx] of [[76,305,67,-42],[132,279,22,-23],[448,207,-4,14],[523,229,-4,38]]){
    scallop(x,y,z,27,35,15,dx*.25)
    for(let i=-2;i<=2;i++){
      feeler(x+i*3,y+15,z-9,dx+i*24,69-7*i*i,19*i,9)
    }
  }

  line([[287,356,-6,0,red],[280,310,-3,75,coral],[272,279,-2,76,salmon],
    [257,246,-6,74,red],[238,222,-6,0,grotto]],11,front,damp)
  const head=(x,y,z)=>[234+x+.29*y,180+y-.22*x,26+z]
  const pot=[[vertex(q(...head(0,114,0)),claret)]]
  for(const [i,[h,w,d,c]] of [[94,66,67,red],[75,92,91,coral],[51,110,105,salmon],
    [24,116,111,coral],[-6,118,114,salmon],[-31,114,109,coral],
    [-50,106,97,salmon],[-62,94,88,red],[-66,78,72,blush],
    [-61,67,61,coral],[-46,62,56,grotto],[-20,55,49,claret]].entries()){
    pot.push(ring(20,(a,j)=>{
      const f=sin(a),t=cos(a),r=sin(7*a+1.31*i)*4
      const p=q(...head((w+r)*f,h+.6*r,(d+r)*t))
      const N=v(f,(i-4)*.24,t).normalize()
      if((i===2||i===5)&&j%2===1||i===7&&j%4===0){
        pores.push([p,N.clone().applyAxisAngle(up,.349),7+2*sin(j+3.3*i)])
      }
      return damp(p,N,c,i,j)
    }))
  }
  pot.push([vertex(q(...head(0,2,0)),plum)])
  loft(pot)
  for(let j=0;j<22;j++){
    const a=j*PI/11,t=sin(a),f=cos(a),h=69+23*cos(3.17*j+.81)
    const [x,y,z]=head(92*t,-39,81*f)
    feeler(x,y,z,t*71-19-12*f,h-24*t*t,74*f,11+2*sin(j*4.72))
  }

  for(const [x,y,z,r] of [[99,360,74,6],[118,371,69,7],[147,383,74,7],[176,379,64,6],
    [445,294,14,8],[480,279,14,7]]){
    pores.push([q(x,y,z),front,r])
  }
  // A pale rim and a sunken centre mark each of the coral pores.
  for(const [p,n,r] of pores){
    const U=n.clone().cross(up).normalize(),V=n.clone().cross(U)
    const at=(a,w,h)=>p.clone().addScaledVector(U,r*w*cos(a))
      .addScaledVector(V,r*w*sin(a)).addScaledVector(n,r*h)
    loft([[vertex(at(0,0,-1.1),grotto)],
      ring(6,a=>vertex(at(a,1,.16),salmon,.91+.29*sin(a))),
      ring(6,(a,j)=>vertex(at(a,.64,.47),j%2?claret:red)),
      [vertex(at(0,0,.23),plum)]])
  }

  // A warm orange bowl around each black pupil and a little white
  // reflection, then a ring of eight pink petals around the mouth.
  for(const s of [-1,1]){
    const x=s<0?-12:79,h=s<0?0:-19,z=s<0?110:79
    const eye=(u,t,d)=>q(...head(x+u,h-t,z+d-u*(s<0?-.11:.76)))
    const lens=[[vertex(eye(0,0,-21),plum)]]
    for(const [r,d,c] of [[26,-4,grotto],[24,5,poppy],[20,6,sun],
      [16,3,yolk],[13,4,iris],[10,8,black]]){
      lens.push(ring(11,a=>vertex(eye(1.08*r*cos(a),.91*r*sin(a),d),c,.92+.26*sin(a))))
    }
    lens.push([vertex(eye(0,0,10),black)])
    loft(lens)
    sweep([[eye(1,-6,4),0,iris],[eye(5,-6,10),2.7,glint],[eye(8,-4,6),0,glass]],5)
  }
  const lip=(u,h,d)=>q(...head(56+u,35-h,98+d-.46*u+.16*h))
  loft([[vertex(lip(0,0,-28),claret)],
    ring(12,a=>vertex(lip(35*cos(a),34*sin(a),0),grotto)),
    ring(12,a=>vertex(lip(27*cos(a),26*sin(a),8),plum)),
    [vertex(lip(0,0,6),plum)]])
  for(let j=0;j<8;j++){
    const a=j*PI/4,u=cos(a),t=sin(a)
    sweep([[lip(u*17,t*17,1),0,red],[lip(u*24,t*24,10),6,coral],
      [lip(u*32,t*32,17),8,salmon],[lip(u*41,t*41,14),6,blush],
      [lip(u*51,t*51,6),0,red]],6,front,wet)
  }

  // A glass thread running inside the bubbles reaches back into
  // the mouth. The outer sphere carries a hoop of thorny coral.
  const arc=[[312,204,139,6],[329,197,140,8],[346,189,138,10],
    [365,181,136,12],[385,170,134,15],[410,157,132,21],
    [442,137,129,26],[483,113,128,38],[552,78,124,65]]
  line([[297,208,115,0,lilac],...arc.slice(0,-1).map(([x,y,z])=>
    [x,y,z,1.8,glass]),[557,76,125,0,sheen]],4)
  for(const [x,y,z,r] of arc){
    const n=r>50?14:r>21?10:7
    const orb=[[vertex(q(x,y+r,z),glint)]]
    const facets=r>32?[[.88,.48,ray],[.59,.82,glass],[.24,.97,sheen],
      [-.12,1,glass],[-.5,.86,lilac],[-.78,.65,glass],[-.94,.35,sheen]]:
      [[.71,.72,ray],[.21,.98,glass],[-.36,.94,lilac],[-.79,.64,sheen]]
    for(const [i,[t,k,c]] of facets.entries()){
      orb.push(ring(n,(a,j)=>{
        const u=sin(a),f=cos(a)
        return vertex(q(x+r*k*u,y+r*t,z+r*k*f),j===n-1&&i===facets.length-1?glint:c,
          .79-.12*t-.16*u+.18*cos(i*4.23+j),.12*abs(u)**3)
      }))
    }
    orb.push([vertex(q(x,y-r,z),glint)])
    loft(orb)
    if(r>24){
      const at=(t,h,d)=>q(x+r*t,y+r*h,z+r*d)
      sweep([[at(-.72,-.22,.41),0,lilac],[at(-.61,-.48,.62),r*.08,sheen],
        [at(-.42,-.69,.58),r*.09,glint],[at(-.19,-.82,.53),r*.06,sheen],
        [at(.14,-.78,.23),0,glass]],5,front,wet)
    }
  }
  loft(ring(30,(a,i)=>ring(4,b=>{
    const w=(i%2?60:73)+6*cos(b)
    return vertex(q(552+w*sin(a),78+13*sin(a)+(i%2?4:18)*sin(b),124+w*cos(a)),
      i%2?red:blush,.72+.23*cos(b)-.2*sin(a))
  })),true)
  return finish(.810327,1,.687643)
}
