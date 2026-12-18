// Keybrat, Gallery 359. A scowling open bow, a punched tag and
// mismatched wards. Opal on one side, battered brass on the other.
import {v,ring,sculpt} from './cast-loft.js'

const {cos,sin,max}=Math
const brass=0x975a20,gilt=0xe2ab57,shine=0xffda8e,patina=0x694224
const lock=0x4c4344,rim=0x8a7463,iron=0x2c262a,wine=0x401322
const mint=0x6ff5da,ice=0xcbffe9,lilac=0xc58ded,reef=0x217d72,opal=0x7da4ee

export function keybratCast(){
  const {loft,vertex,finish}=sculpt()
  const glint=(a,j)=>.19*max(0,cos(3*a+.21*j+.6))**11
  // A single bevelled loop keeps the opening clean from either side.
  loft([[98,-26,patina],[119,-26,brass],[129,-15,gilt],[129,15,brass],
    [123,25,shine],[98,26,brass],[90,17,patina],[90,-17,patina]]
    .map(([r,t,c],j)=>ring(12,(a,i)=>{
      const x=cos(a),y=sin(a)
      return vertex(v(-34+x*r,476+y*r,t),c,.7+.24*y-.16*x+.36*sin(8*i+j*.46),glint(a,j))
    })),true)
  for(const s of [-1,1]){
    const lens=(x,y,d)=>v(-34+s*(54+x),470+y+.41*x+15*s,d)
    const trap=[[1,-22],[25,-23],[56,27],[-30,13],[-27,-11]]
    const eye=s>0?trap:trap.toReversed()
    loft([[vertex(lens(0,0,-20),opal)],...[[-16,1,rim],[13,1,iron],[18,.86,lock],[19,.69,opal]]
      .map(([d,k,c],j)=>eye.map(([x,y],i)=>vertex(lens(k*x,k*y,d),
        j<3?c:[lilac,reef,ice,mint,lilac][i],.85+y*.006))),
      [vertex(lens(0,-2,21),mint)]])
  }
  loft([[-107,412],[-86,427],[-67,415],[-48,424],[-24,404],[5,437],[22,423],[43,447],[55,433]]
    .map(([x,y],i)=>!i||i===8?[vertex(v(x,y,3),wine)]:
      [[-34,-8,iron],[0,-8,iron],[0,9,iron],[-43,9,wine]]
        .map(([h,t,c])=>vertex(v(x,y+h,t),c))))

  // The tag swings from a forged link. Both the link and eyelet
  // have real bores, visible around the edge of the bow.
  const tag=[[27,13],[8,28],[-23,19],[-29,-4],[-21,-32],
    [24,-87],[94,-128],[122,-106],[111,-55]]
  loft([[-13,.89,rim],[-9,1,brass],[9,1,brass],[13,.9,lock],[14,.77,rim],
    [14,0,lock],[10,-1,patina],[-13,-1,iron]].map(([t,k,c],i)=>
    tag.map(([x,y],j)=>{
      const f=1/Math.hypot(x,y),q=k>0?k+(1-k)*22*f:(k===0?19:12)*f
      return vertex(v(120+q*x,516+q*y,t),c,.91+.23*cos(j+i*.54))
    })),true)
  loft(ring(11,a=>ring(5,t=>{
    const d=41+9*cos(t),k=9*sin(t)
    return vertex(v(92+d*cos(a)*.942+k*.337,536-d*cos(a)*.337+k*.942+23*sin(a),
      (40+9*cos(t))*sin(a)),t>3?patina:brass,.81+.24*sin(a)+.14*sin(t),glint(a,2))
  })),true)

  // Short square sections use one continuous chamfer along the shaft,
  // ferrules and each tooth. The opal has a different flash on each face.
  function stock(rows,gem=false,at=v){
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
    const end=([x,y,z],c)=>[vertex(at(x,y,z),c)]
    loft([end(rows[0],gem?reef:patina),...rows.map(([x,y,z,w,d,c,k=0],i)=>
      corners.map(([a,b],j)=>vertex(at(x+w*a,y+k*a,z-d*b),
        gem?[reef,opal,ice,lilac,mint][(i*3+j)%5]:c,.88-.14*a-.13*b+.24*sin(j*5+i)))),
      end(rows.at(-1),gem?mint:brass)])
  }
  stock([[-43,170,0,21,31,patina,-6],[-34,208,0,31,31,brass,-9],
    [-18,253,0,31,32,gilt,-9],[-11,274,0,31,32,patina,-9],
    [1,325,0,29,32,gilt,-9],[-9,364,0,43,32,brass,-8],[-14,380,0,32,26,patina,-6]])
  // A diagonal nick interrupts the sheen down the shaft.
  loft([[vertex(v(-42,233,33),brass)],ring(5,a=>
    vertex(v(-16+5*sin(a),254-4*sin(a),32+4*cos(a)),cos(a)>0?lock:gilt)),
    [vertex(v(15,282,33),iron)]])
  for(const [x,y] of [[-9,324],[-40,190]]){
    stock([[x,y-17,0,44,35,iron,-13],[x,y-13,0,49,41,lock,-14],
      [x,y+14,0,49,41,rim,-14],[x,y+19,0,44,36,brass,-13]])
    for(const s of [-1,1]){
      const bolt=(a,d)=>v(x+32*s+9*cos(a),y-9*s+9*sin(a),d)
      loft([[vertex(bolt(0,31),patina)],ring(6,a=>vertex(bolt(a,45),brass,.85+.37*sin(a))),
        [vertex(bolt(1,49),shine)]])
    }
  }

  // The brass foot kicks out while the end of the opal key sits flat.
  const kick=(x,y,z)=>v(-132+.868*x+.496*y,178+.868*y-.496*x,z)
  stock([[30,-15,-7,16,19,patina],[38,9,-9,20,23,brass],[57,37,-10,15,20,gilt]],false,kick)
  stock([[0,-20,0,44,26,patina],[0,16,0,44,26,brass],[0,23,0,38,20,shine]],false,kick)
  stock([[-6,-73,-2,17,23,patina],[-6,-16,-2,17,23,brass]],false,kick)
  stock([[-20,-94,1,31,24,patina],[-20,-66,1,31,24,brass],[-20,-60,1,26,18,gilt]],false,kick)
  stock([[-37,0,9,48,22],[-40,10,9,52,25],[-40,37,9,50,25],[-45,45,9,44,22]],true)
  stock([[-66,22,6,21,24],[-55,81,5,22,23],[-42,128,4,22,22],[-30,181,5,20,21]],true)
  stock([[-8,82,9,30,21,reef,-5],[-7,91,9,35,23,opal,-5],
    [0,119,9,35,23,opal,-5],[0,125,9,29,21,mint,-4]],true)
  return finish(.91637,1,.19192)
}
