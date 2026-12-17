// Puffclock, Gallery 758. The dandelion globe is open between the
// little parachutes so the face and trailing seeds read through it.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI,abs}=Math
const snow=0xfffef4,tuft=0xffede0,silk=0xfffaf2,shade=0xbfafab,wire=0xd5c4a8
const core=0x7f9131,leaf=0x657718,grass=0xb4c335,vein=0xdce775,shoot=0x596415
const olive=0xa09e43,wheat=0xe3b266,straw=0xffdc8d,hay=0xaa7730,twine=0xc0a232
const rose=0xda8981,pink=0xf4aea1,pod=0x5e341e,tan=0xba8251,root=0x462e23
const ink=0x1a111d,glint=0xfffef8

export function puffclockCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,634-y,z).applyAxisAngle(up,.51)
  function plant(rows,n=8){
    loft(rows.map(([x,y,z,w,d,c,k=0,t=0],i)=>w?ring(n,(a,j)=>
      vertex(q(x+w*sin(a),y+k*sin(a)+t*(j%2?1:-1),z+d*cos(a)),
        (c===pod||c===tan)&&j%2?root:c,.85+.26*cos(a)-.2*sin(a)+.29*cos(j*3.1+i*.31))):
      [vertex(q(x,y,z),c)]))
  }

  // The stem curves back on itself. The pointed green collar and
  // straw skirt each flare from a different bend in the stalk.
  plant([[265,495,7,0,0,wheat],[271,482,8,15,14,pink],
    [277,463,6,19,18,straw],[288,427,1,21,21,grass],[297,382,-3,26,24,leaf],
    [283,318,1,25,27,vein,-12],[266,288,7,26,20,leaf,-16],
    [245,272,8,55,47,shoot,-24,15],[235,253,9,30,27,grass,-15],
    [222,236,12,17,19,leaf,-8],[202,184,19,21,17,grass],
    [187,143,18,0,0,shoot]],8)
  plant([[301,436,-3,0,0,hay],[298,451,-4,69,44,wheat,8,13],
    [303,420,-2,56,42,straw,7,7],[309,398,0,50,41,hay,-5],
    [308,367,0,37,32,wheat,-10],[304,363,0,43,35,shoot,-11],
    [301,352,1,43,34,twine,-12],[297,349,1,35,33,olive,-13],
    [290,323,2,28,29,straw,-15],[281,303,4,0,0,hay]],10)

  for(const [x,y,z] of [[243,436,8],[263,450,27],[304,458,40],[337,468,34],[361,455,11]]){
    sweep([[q(300+x*.019,371,14),0,hay],[q(x+4,y-23,z),5,wheat],
      [q(x,y,z),0,straw]],3)
  }
  // Taper the ribbed brown pods right to the two touching points.
  for(const s of [-1,1]){
    const x=s<0?197:267,z=s<0?26:-35
    plant([[x+29,634,z+17,0,0,root],[x+29,634,z+17,3,4,pod],
      [x+17,619,z+12,20,22,tan,-7],[x+4,601,z+4,24,24,tan,-8],
      [x,584,z,21,20,root,-4],[x,577,z,20,20,twine],
      [x,572,z,10,12,pod],[x+2,554,z,8,10,rose],[x+(s<0?12:3),537,z,11,12,wheat],
      [x+(s<0?29:6),518,z*.79,9,9,rose],[266+s*7,488,z*.23,8,9,pink],
      [273,470,s*4,0,0,straw]],6)
    for(const k of [-1,1]){
      sweep([[q(x+k,581,z),0,pod],[q(x+12*k,578,z+16),4,twine],
        [q(x+20*k,572,z+11),4,straw],[q(x+27*k,570,z-3),0,hay]],4)
    }
  }

  // A thin central vein gives the two saw-edged leaves a raised ridge.
  for(const s of [-1,1]){
    const rows=s<0?[
      [47,345,2],[76,344,1,8,3],[89,348,2,7,27],[103,349,4,27,14],
      [116,354,5,12,39],[128,354,7,9,14],[144,352,6,10,21],
      [155,351,5,8,9],[177,346,5,4,15],[183,343,7,4,5],
      [212,319,7,4,5],[232,285,6,6,7],[241,269,4]
    ]:[
      [247,271,1],[277,281,2,6,7],[312,298,1,6,6],[358,303,8,6,5],
      [372,301,11,12,6],[383,301,12,5,13],[395,298,12,25,11],
      [400,296,12,12,16],[415,292,14,12,30],[419,291,13,8,12],[428,283,13,10,15],[454,274,11]
    ]
    loft(rows.map(([x,y,z,a,b])=>a?[
      vertex(q(x,y-a,z),grass),vertex(q(x,y,z+5),grass),
      vertex(q(x,y+b,z),leaf)
    ]:[vertex(q(x,y,z),olive)]))
  }

  // A tuft of green between the stalks. The round black eyes sit
  // above two puffed cheeks and a tiny O of surprise.
  plant([[194,199,35,0,0,shoot],[190,186,34,41,35,leaf,4],
    [184,157,33,52,43,olive,-10],[178,128,26,45,41,grass,-8],
    [181,110,18,27,27,core],[178,98,9,0,0,shoot]],10)
  for(const s of [-1,1]){
    const x=206+s*23,y=163-s*6,z=66-s*8
    plant([[x,y+20,z,0,0,leaf],[x,y+9,z,20,18,grass],
      [x,y-7,z,20,18,vein],[x,y-19,z,0,0,core]],7)
    const u=x-3*s-3,h=y-22
    plant([[u,h+9,z,0,0,root],[u,h+4,z,8,9,ink],
      [u,h-4,z,8,9,ink],[u,h-9,z,0,0,pod]],6)
    plant([[u-2,h-1,z+6,0,0,ink],[u-2,h-3,z+8,2.6,3,glint],
      [u-2,h-5,z+7,0,0,snow]],4)
  }
  plant([[207,174,63,0,0,shoot],[207,166,75,5,6,pod],
    [207,161,74,0,0,ink]],5)

  // Draw each silver tuft as an alternating star of long and
  // short hairs. Bend them forward at the tips like an umbrella.
  function fan(p,n,r,count=6){
    const U=n.clone().cross(abs(n.y)>.94?front:up).normalize()
    const V=n.clone().cross(U)
    const at=(a,d,h)=>p.clone().addScaledVector(U,d*cos(a))
      .addScaledVector(V,d*sin(a)).addScaledVector(n,h)
    loft([[vertex(at(0,0,-2.5),shade)],ring(count,(a,i)=>vertex(
      at(a+p.x*.117,i%2?r*.16:r,i%2?0:r*.68),i%2?snow:tuft)),
      [vertex(at(0,0,3),snow)]])
  }
  const centre=q(178,145,0)
  function ray(base,tip,w,c){
    const n=tip.clone().sub(base).normalize()
    const U=n.clone().cross(abs(n.y)>.95?front:up).normalize()
    const V=n.clone().cross(U)
    loft([[vertex(base,c)],ring(3,a=>vertex(tip.clone().addScaledVector(n,-12)
      .addScaledVector(U,w*cos(a)).addScaledVector(V,w*sin(a)),silk)),[vertex(tip,snow)]])
  }
  const out=(a,d,h)=>q(178+1.24*d*cos(a),145-.965*d*sin(a),h)
  for(const [count,r,z,phase] of [[24,117,0,.09],[12,84,87,.37],[10,88,-87,.19]]){
    for(let i=0;i<count;i++){
      const a=2*PI*i/count+phase
      const p=out(a,r+5*sin(a*5+.72),z+(z?9:31)*cos(i*4.17))
      const n=p.clone().sub(centre).normalize()
      ray(centre.clone().lerp(p,.04),p.clone().addScaledVector(n,1),1.3,wire)
      n.z+=z<0?-.67:.95
      fan(p,n.normalize(),z?24:31,i%3?6:8)
    }
  }
  // The last five seeds carry long brown hulls away on the breeze.
  for(const [x,y,z,r] of [[361,108,9,15],[412,69,11,25],[406,151,29,24],
    [486,80,36,37],[495,191,45,43]]){
    const p=q(x,y,z),n=q(110,0,16).sub(q(0,80,0)).normalize()
    const from=t=>p.clone().addScaledVector(n,-t*r)
    const rootPoint=q(177+(x-178)*.021,143+(y-145)*.04,z*.06)
    ray(rootPoint,from(1.73),.42,shade)
    sweep([[from(2.31),0,pod],[from(1.69),4.3,root],[from(1.28),2.3,tan],
      [from(.1),1.4,straw],[from(-.04),0,snow]],3)
    n.z+=.19
    fan(p,n.normalize(),r,12)
  }
  return finish(.60305,1,.44246)
}
