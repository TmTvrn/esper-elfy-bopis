// Chrysalis, Gallery 771. The ends of the jade feelers meet in the
// little hanging arch, with the folded wings visible inside the pod.
import {v,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,max,abs}=Math
const shell=0x849963,fern=0x5a7448,leaf=0x94b67e,dew=0xd6eeac,
  vein=0x455d3c,amber=0xc9914c,ochre=0x967239,pollen=0xe1b35f,
  shadow=0x394736,jet=0x15131a,clove=0x392718,silk=0x38353e,
  lining=0xdf5a0a,welt=0x973306,boot=0x27232b,lace=0xe4d4b3,
  gold=0xf9ac20,brass=0x875119,gleam=0xffef93,pearl=0xfffde0

export function chrysalisCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,620-y,z)
  const glaze=(p,n,c,i,j)=>vertex(p,c,.69+.27*n.z+.18*n.y-.22*n.x+.1*cos(i*7.3+j*2.4),
    .39*max(0,.55*n.y-.57*n.x+.61*n.z)**12)
  const line=(rows,n=6)=>sweep(rows.map(([x,y,z,r,c,w=r])=>[q(x,y,z),r,c,w]),n,front,glaze)
  function bead(x,y,z,r){
    loft([[vertex(q(x,y+r,z),brass)],ring(5,(a,i)=>
      vertex(q(x+r*sin(a),y+.29*r,z+r*cos(a)),i%2?gold:brass)),
      ring(5,(a,i)=>vertex(q(x+r*.83*sin(a),y-.49*r,z+r*.83*cos(a)),i%2?gleam:gold)),
      [vertex(q(x,y-r,z),pearl)]])
  }

  // Each leg tapers under the crossed laces, with a flash of orange
  // at the sole. The split tips point down as they hang.
  for(const s of [-1,1]){
    const x=290+s*11,z=-16-s*9
    line([[x,382,z,0,jet],[x+7,409,z,13,jet],[x+1,447,z,15,silk],
      [x-3,473,z,13,boot],[x-2,492,z,12,jet],[x,521,z,10,boot],
      [x,542,z,0,jet]],8)
    for(const side of [-1,1]){
      const cord=[[q(x+.7*side,440,z),0,jet]]
      for(let j=0;j<14;j++){
        const a=side*(j*PI*.247+.36),t=j/13,d=17.8-4.1*t
        cord.push([q(x-2+d*sin(a),449+74*t,z+d*cos(a)),1.62,j%2?lace:pearl])
      }
      cord.push([q(x+side,530,z),0,jet])
      sweep(cord,3)
    }
    const shoe=[[vertex(q(x+15,615,z+29),jet)]]
    for(const [u,y,b,w,d,c] of [[11,605,25,12,8,jet],[6,590,17,16,11,boot],
      [2,567,8,14,12,jet],[1,553,1,12,14,boot],[0,540,0,12,13,jet],
      [0,536,0,16,17,silk],[0,529,0,14,15,boot]]){
      shoe.push(ring(8,(a,i)=>vertex(q(x+u+w*sin(a),y,z+b+d*cos(a)),
        i===5&&y>542?lining:c,.86-.28*sin(a)+.14*cos(a))))
    }
    shoe.push([vertex(q(x,523,z),jet)])
    loft(shoe)
    line([[x+8,582,z+19,0,jet],[x+14,595,z+24,6,boot,8],
      [x+20,611,z+33,6,jet,7],[x+22,619,z+36,0,lining]],5)
  }

  // Sweep the wing pattern around the body as the case twists. The
  // amber cells have dark ribs and disappear at both ends of the fold.
  const ribs=[[299,418,23,24],[301,400,39,37],[304,379,51,49],[306,363,58,58],
    [307,346,65,65],[308,329,72,71],[309,311,78,75],[309,294,84,80],
    [309,275,89,84],[309,256,90,85],[308,238,87,81],[308,220,84,79],
    [309,202,80,75],[310,184,77,68],[311,166,72,64],[313,147,65,55],
    [314,131,47,45]]
  const pod=[[vertex(q(297,427,-3),fern)]],seam=[]
  for(const [i,[x,y,w,d]] of ribs.entries()){
    const k=.05+.44*sin(i*.165)
    pod.push(ring(32,(a,j)=>{
      const b=a+k,t=sin(b),f=cos(b)
      const u=abs(j>16?32-j:j),r=sin(5*a-i*.43)
      const wing=u>=3&&u<9&&i>=2&&i<14
      const cell=(i+u*2)%4===0||u===3||u===8||i===2||i===13
      const arm=u>0&&u<4&&i>7&&abs(abs(i-11)-.7*u)<.8
      const c=wing?cell?vein:(i+u)%3?ochre:amber:
        j===0?i%2?dew:leaf:arm?shadow:u===1&&i>4&&i<13?fern:
        i%3?leaf:shell
      const gain=.67+.39*abs(t)+.11*f-.15*t+.06*r+.085*sin(a*7.3+i*2.4)
      return vertex(q(x+(w+1.5*r)*t,y+6*cos(b-.3),d*f),
        c,gain,.23*max(0,-.89*t+.45*f)**14)
    }))
    seam.push([x+w*sin(k),y+6*cos(k-.3),d*cos(k)])
  }
  pod.push([vertex(q(314,115,0),vein)])
  loft(pod)
  line([[297,423,0,0,fern],...seam.map(([x,y,z],i)=>[x+1,y,z+.66,1.99,i%3?vein:dew]),
    [315,120,32,0,fern]],3)
  for(let j=0;j<24;j++){
    const a=j*2*PI/24
    bead(309+89*sin(a),268+16*cos(a),84*cos(a),5.7)
  }

  // Orange silk hood. The folded black edge dips below the brooch.
  const hood=[[vertex(q(309,153,-5),welt)]]
  for(const [i,[y,w,d,c,k]] of [[160,67,56,jet,6],[159,76,62,welt,9],
    [151,78,62,boot,8],[135,66,58,jet,10],[113,70,62,silk,16],
    [101,63,59,jet,23],[99,59,56,welt,24],[106,51,51,lining,23],
    [115,40,42,welt,19]].entries()){
    hood.push(ring(14,(a,j)=>{
      const t=sin(a),f=cos(a)
      return vertex(q(311+w*t,y+k*cos(a-.39)+5*sin(5*a+i*.28),-2+d*f),
        c,.83+.2*f-.23*t+.19*sin(j*4.79+i*2))
    }))
  }
  hood.push([vertex(q(315,126,-5),clove)])
  loft(hood)
  bead(339,146,54,8)
  bead(268,173,52,5.5)
  bead(374,176,31,4.6)
  line([[311,148,5,0,shadow],[317,131,14,20,fern],[326,109,26,21,shell],
    [334,93,36,20,fern],[339,75,41,0,shell]],7)

  // Compound honey eyes on a tapering face. Light gathers along the
  // brow ridges and on a single crest running up the forehead.
  const face=[[vertex(q(344,134,64),fern)]]
  for(const [i,[x,y,z,w,d,c]] of [[343,124,59,13,13,leaf],[344,113,53,26,24,shell],
    [346,96,48,36,31,fern],[348,77,39,43,38,leaf],[348,57,35,43,37,shell],
    [346,39,32,33,25,leaf],[340,26,25,20,16,fern]].entries()){
    face.push(ring(12,(a,j)=>glaze(q(x+w*sin(a),y+4*sin(a),z+d*cos(a)),
      v(sin(a),.25,cos(a)).normalize(),c,i,j)))
  }
  face.push([vertex(q(331,18,20),dew)])
  loft(face)
  for(const s of [-1,1]){
    const x=s<0?335:370,z=s<0?79:69
    const eye=(u,t,d)=>q(x+u,93-t-.7*s*u,z+d-.59*s*u-.15*t)
    const lens=[[vertex(eye(0,0,-19),vein)]]
    for(const [w,h,d,c] of [[19,14,-4,fern],[18,12,1,vein],
      [16,11,3,clove],[10,8,6,brass]]){
      lens.push(ring(9,(a,j)=>vertex(eye(w*cos(a),h*sin(a),d),
        j%2?c:d>4?ochre:c,.69+.36*sin(a)-.22*cos(a))))
    }
    lens.push([vertex(eye(-1,1,7),pollen)])
    loft(lens)
    sweep([[eye(-22,7,-10),0,fern],[eye(-16,10,-2),4,leaf],
      [eye(0,12,2),4,dew],[eye(16,10,-3),3,shell],[eye(21,9,-13),0,vein]],5)
  }
  line([[340,30,40,0,shell],[353,47,65,3.6,leaf],[360,66,76,4,dew],
    [358,88,80,3,shell],[353,110,78,2,leaf],[350,116,68,0,fern]],5)
  line([[338,117,63,0,fern],[343,120,73,1.7,shadow],
    [349,121,74,1.7,vein],[356,119,67,0,fern]],4)

  // A silk wire joins nine gold drops along the front of the shell.
  const drops=[[349,235,88],[351,265,87],[337,307,82],[349,340,74],
    [330,367,62],[345,394,53],[337,429,46],[348,461,40],[339,495,33]]
  line([[344,207,59,0,fern],...drops.slice(0,-1).map(([x,y,z])=>[x,y,z,1.15,brass]),
    [339,495,34,0,gold]],4)
  for(const [i,[x,y,z]] of drops.entries()){
    const k=i%2?-6:6
    line([[x-k,y+10,z,0,brass],[x-.5*k,y+5,z,4,gold,5],
      [x,y,z+1,5,gleam,6],[x+.5*k,y-5,z,4,gold,5],[x+k,y-10,z-2,0,pearl]],5)
  }

  // Both flat peaks rest against the underside of the hanging pin.
  for(const s of [-1,1]){
    const arch=[[vertex(q(268+s*5,104,-18),fern)]]
    for(const [i,[x,y,z,w]] of [[273,74,-11,5],[282,46,-6,5],
      [295,19,1,4],[306,11.8,6,4],[314,10,9,4],[326,11.6,17,4],
      [338,20,30,5],[345,42,43,4]].entries()){
      arch.push(ring(5,a=>vertex(q(x+s*3,y-w*cos(a),z+s*5+w*sin(a)),
        cos(a)>.9?dew:i%2?fern:shell,.84+.31*cos(a))))
    }
    arch.push([vertex(q(346+s*3,56,51),leaf)])
    loft(arch)
  }
  return finish(.301645,1,.277963)
}
