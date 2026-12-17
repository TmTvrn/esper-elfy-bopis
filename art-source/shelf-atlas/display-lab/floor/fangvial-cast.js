// Fangvial, Gallery 234. A dark carapace protects the two purple vials.
// The paired hollow dispensers stay clear of the ground between the claws.
import {v,up,ring,sculpt} from './cast-loft.js'

const {cos,sin,max}=Math
const soot=0x1c1423,coal=0x2f2531,bronze=0x675035,reed=0x817136,gilt=0xd2b557
const fig=0x421943,wine=0x7c2b6b,plum=0x581670,violet=0xb024bf,fluor=0xf555fa
const light=(x,y,z)=>max(.16,.69-.34*x+.37*y+.12*z)

export function fangvialCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const put=(p,c,t=1,g=0)=>vertex(p.applyAxisAngle(up,.33),c,t,g)
  const armor=[
    [-336,405,0,0,soot],[-310,412,127,112,bronze],[-232,437,159,149,reed],
    [-154,448,196,162,bronze],[-106,442,204,171,gilt],[-66,411,186,144,coal],[-36,393,192,143,reed],
    [42,369,197,161,reed],[119,353,198,154,bronze],[206,344,176,133,coal],
    [281,316,120,126,reed],[350,299,126,110,gilt],[363,305,106,83,soot],
    [349,302,0,0,soot]
  ]
  // A raised keel runs over the back and divides the twin sockets.
  loft(armor.map(([z,y,w,h,c],i)=>w?ring(10,(a,j)=>{
    const t=a+Math.PI/10,s=cos(t),k=sin(t),ridge=j===2
    const p=v(w*s,y+h*k+(ridge&&i<8?33:0),z+(j%2&&i<10?9:0))
    let dye=c
    if(i===12||k<-.83)dye=soot
    else if(k<0)dye=coal
    else if(j===1||j===3)dye=i<=4?coal:i===7?wine:soot
    else if(!ridge&&i%3===0)dye=bronze
    return put(p,dye,light(s,k,0)*(i%2?.76:1.06))
  }):[put(v(0,y,z),c)]))

  for(const side of [-1,1]){
    // Faceted fluid reservoir set in a flared brass cuff. Dark veins
    // carry round from the rim to meet the luminous pool at its center.
    const center=v(side*183,352,208)
    const normal=v(side*.478,0,.878),u=up.clone().cross(normal)
    const at=d=>center.clone().addScaledVector(normal,d)
    const profile=[[-81,0,soot],[-27,143,bronze],[1,145,reed],[16,127,soot],
      [52,121,plum],[85,94,violet],[110,56,0xe53cdf],[128,0,0x7c209b]]
    loft(profile.map(([d,r,c],i)=>r?ring(10,(a,j)=>{
      const t=a+.1*i*side,x=cos(t),h=sin(t)
      const q=at(d).addScaledVector(u,r*x).addScaledVector(up,r*h*.96)
      const n=q.clone().sub(center).normalize()
      const crack=i>3&&(j===3||j===7&&i<6||j===9&&i>4||j===1&&i===5||(j===5&&i===6))
      const gloss=max(0,-.415*n.x+.48*n.y+.772*n.z)**30
      const highlight=i===5&&j===(side>0?4:2)
      const spark=highlight?.25:!crack&&i>3?.24*gloss:0
      return put(q,crack?fig:c,light(n.x,n.y,n.z),spark)
    }):[put(at(d),c)]))

    // Taper into two pipettes. Turning the last ring inwards and back
    // leaves real rims and recessed bores visible from the shelf.
    const line=[[327,302,0,soot],[317,329,45,bronze],[283,351,43,reed],
      [248,367,36,coal],[154,431,34,0x66504a],[91,478,30,plum],[59,508,28,fluor],
      [59,508,19,plum],[103,466,16,soot],[126,442,0,soot]]
    loft(line.map(([y,z,r,c],i)=>r?ring(6,(a,j)=>{
      const x=cos(a),h=sin(a),pitch=i<4?.53:.941
      const p=v(50*side+x*r,y+h*r*pitch,z+h*r*(i<4?.85:.34))
      return put(p,j===1&&i>=3&&i<=4?0xdac177:j===1&&i===5?fluor:c,light(x,h*.75,h*.65))
    }):[put(v(50*side,y,z),c)]))

    // Four bowed legs with anklets. The top of each foot widens into a
    // palm. Its flat underside takes the weight, leaving the talons free.
    for(const rear of [false,true]){
      const x=rear?201:279,z=rear?-264:242
      const angle=(rear?2.31:.85)*side
      const outward=v(sin(angle),0,cos(angle))
      const axis=up.clone().cross(outward)
      const joint=[[0,0,0,0,coal],[0,0,61,0,soot],[15,68,91,.03,reed],
        [-12,112,45,-.1,gilt],[12,164,44,-.09,coal,35],[55,235,62,.64,reed,104],
        [-6,274,59,1.02,gilt,89],[-133,rear?364:300,63,1.24,bronze,25],
        [-186,rear?411:356,0,0,soot]]
      loft(joint.map(([d,y,r,pitch,c,bend=0],i)=>{
        const p=v(x*side,y,z+(rear?bend:-bend)).addScaledVector(outward,d)
        return r?ring(6,(a,j)=>{
          const s=sin(a),t=cos(a)
          const n=outward.clone().multiplyScalar(t*cos(pitch))
            .addScaledVector(up,t*sin(pitch)).addScaledVector(axis,s)
          const q=p.clone().addScaledVector(n,r)
          return put(q,j===1&&i>=4?fig:j===4||j===0&&i===3?soot:c,light(n.x,n.y,n.z))
        }):[put(p,c)]
      }))

      for(const k of [-1,0,1]){
        const claw=(d,y,t)=>v(t*k,y,d).applyAxisAngle(up,angle).add(v(x*side,0,z))
        // A rectangular base folds down into three pointed claws.
        const path=[[claw(17,42,27),0,soot],[claw(52,58,40),34,0x453536],
          [claw(101,55,49),29,0x625342],[claw(k?126:143,3,72),0,soot]]
        sweep(path.map(([p,r,c])=>[p.applyAxisAngle(up,.33),r,c]),4,up,(q,n,c)=>
          vertex(q,c,light(n.x,n.y,n.z)))
      }
    }
  }
  return finish(.973,.652,1)
}
