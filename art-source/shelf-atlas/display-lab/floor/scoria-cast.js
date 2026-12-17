// Scoria Dipp, Gallery 51. The mouth is the entire face. Both sets of
// teeth sit on the rim of a hollow furnace, with a pool of fire inside.
// This is the fixed pouring pose. Distances are millimetres on a 1 m cast.
import {BufferGeometry,Color,Float32BufferAttribute,Vector3} from 'three'

const {sin,cos,PI}=Math
const tau=2*PI
const v=(...xyz)=>new Vector3(...xyz)
const up=v(0,1,0),front=v(0,0,1)
const lava=0xff650a,shine=0xffdf49,white=0xfff8bf,coal=0x260e1c
const hide=0xc13c20,red=0x8f1a19,rock=0x302439,violet=0x5e4b6c
const brass=0xda8852,bone=0xefd2a5,iron=0x928085
const square=(x,k=.55)=>Math.sign(x)*Math.abs(x)**k

export function scoriaCast(){
  const vertices=[],colors=[],faces=[]
  const tone=new Color()
  const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i))
  function point(p,c,light=1,spark=0){
    tone.set(c).multiplyScalar(light)
    vertices.push(p)
    for(const channel of tone.toArray())colors.push(Math.min(1,Math.max(0,channel+spark)))
    return vertices.length-1
  }
  function join(a,b){
    a.forEach((p,i)=>{
      const j=(i+1)%a.length
      faces.push(p,a[j],b[j],p,b[j],b[i])
    })
  }
  function cap(row,reverse){
    const center=v(),rgb=new Color(0)
    for(const i of row){
      center.add(vertices[i])
      rgb.add(tone.fromArray(colors,i*3))
    }
    const p=point(center.divideScalar(row.length),rgb.multiplyScalar(1/row.length))
    row.forEach((a,i)=>{
      const b=row[(i+1)%row.length]
      if(reverse)faces.push(p,b,a)
      else faces.push(p,a,b)
    })
  }
  function shell(rows,closed=false){
    for(let i=1;i<rows.length;i++)join(rows[i-1],rows[i])
    if(closed)join(rows.at(-1),rows[0])
    else{cap(rows[0],true);cap(rows.at(-1),false)}
  }
  // Each profile runs up the part's own axis. Carry the section frame
  // around the bends of the tail, limbs and pour without twisting it.
  function sweep(path,n=9,side=front,fire=false){
    const centers=path.map(([x,y,z])=>v(x,y,z))
    let u=side.clone()
    shell(path.map(([,,,rx,c,rz=rx],i)=>{
      const d=centers[Math.min(i+1,path.length-1)].clone().sub(centers[Math.max(0,i-1)]).normalize()
      u.addScaledVector(d,-u.dot(d)).normalize()
      const w=v().crossVectors(d,u)
      return loop(n,(angle,j)=>{
        const a=fire?angle+.173*i:angle
        const q=centers[i].clone().addScaledVector(u,rx*cos(a)).addScaledVector(w,rz*sin(a))
        const N=u.clone().multiplyScalar(cos(a)).addScaledVector(w,sin(a))
        if(fire)return point(q,[0xff5400,shine,white,shine,lava,0xff9108][j%6],.97+.19*sin(i*1.6+j))
        const light=.7+.42*N.y-.27*N.x+.245*N.z+.133*cos(j*3.32+i*1.45)
        return point(q,c,light,.17*Math.max(0,.57*N.y-.51*N.x+.65*N.z)**12)
      })
    }))
  }
  // Thick, chipped basalt plates. A thin hot root gives way to cool
  // purple facets, then one edge of the crown catches the rim light.
  function plate(x,y,z,w,h,d,lean=0,heat=true){
    const phase=.25*sin(x+z)
    shell([[-1,.58,heat?red:coal],[-.46,.94,rock],[-.34,1,rock],[.49,.88,rock],[1,.43,violet]].map(([t,r,c],k)=>
      loop(6,(a,i)=>{
        const b=a+phase+.115*k
        const j=1+.13*cos(4*i+x+y)
        const tip=k===4?.26:0
        const p=v(x+lean*t+w*(r*j*sin(b)+tip*sin(y)),y+h*(t+.169*sin(7*i+z)),
          z+d*(r*j*cos(b)+tip*cos(x)))
        const glint=k===4&&i===5?.78:k===3&&i===1?.1:0
        const fissure=heat&&k===1&&((i+Math.round(x))%3===0)
        return point(p,fissure?0xff4410:c,
          fissure?1:.98+.81*t-.26*sin(b)+.27*cos(b)+.72*cos(3*i+x),glint)
      })))
  }

  // Arching tail, bent legs, and three weight-bearing claws per foot.
  sweep([[-494,288,-174,5,violet],[-474,246,-197,31,rock],[-429,199,-213,45,hide],
    [-367,186,-200,59,red],[-280,215,-157,69,hide],[-176,263,-94,87,red]],8)
  for(const [x,y,z,r] of [[-465,231,-199,31],[-415,213,-215,38],[-345,220,-196,43],[-273,252,-173,62]])
    plate(x,y,z,r,r,r,-9)
  for(const s of [-1,1]){
    const x=-125+s*176,z=-s*51
    sweep([[x,21,z,53,red],[x,65,z,62,hide],[x+s*9,119,z-8,56,red],
      [x-s*21,174,z-6,73,hide],[-126+s*81,254,0,91,red]],9)
    sweep([[x,0,z-15,54,coal,56],[x,14,z-15,58,rock,65],
      [x,36,z-15,55,red,71],[x,73,z-15,41,hide,52]],8)
    plate(x+s*15,126,z+32,47,54,44,s*13)
    for(let i=-1;i<=1;i++){
      const u=x+41*i+s*17,t=z+49-18*i*i
      shell([[0,25,58,coal],[12,27,61,rock],[39,25,51,violet],[55,14,37,rock]].map(([y,w,d,c])=>
        loop(6,a=>point(v(u+w*sin(a),y,t+d*cos(a)-y*.29),
          c,.72+.39*cos(a)-.23*sin(a)))))
    }
  }
  // The belly forms short, overlapping folds just above the belt.
  const belly=[[187,114,148,coal],[293,124,162,red],[363,149,183,hide],
    [387,162,192,0xb82a14],[417,157,180,red],[453,168,206,0xb33612],
    [485,160,215,hide],[506,149,225,red],[556,152,228,hide],
    [606,109,212,hide],[714,47,193,red],[761,44,151,rock]]
  shell(belly.map(([y,frontZ,width,c])=>loop(14,a=>{
    const t=cos(a),x=-125-.064*(y-263)+width*sin(a)
    const p=v(x,y+.016*(x+125),frontZ*t-13*(1-t))
    return point(p,c,.53+.35*t-.31*sin(a)+.18*sin(4*a+y))
  })))

  // A mantle of overlapping slabs continues down the back to the tail.
  for(const [x,y,z,w,h,d] of [
    [-355,510,-94,100,103,127],[-377,633,-73,116,124,129],[-339,736,-89,116,114,129],
    [-246,821,-93,111,106,112],[-131,864,-71,93,84,102],[-14,820,-54,82,85,111],
    [65,751,-76,90,102,121],[63,636,-78,91,113,129],[31,507,-72,76,93,102],
    [-235,724,-206,123,111,111],[-87,713,-193,98,112,104],[17,617,-176,83,124,83],
    [-284,582,-216,100,110,95],[-136,561,-244,115,113,130],[-39,465,-148,91,102,116],
    [-265,445,-178,96,103,99],[-163,409,-212,88,82,97]
  ])plate(x,y,z,w,h,d,x< -170?-17:14)

  // The leading shoulder overlaps the upper arm, like a shield.
  plate(-371,605,60,95,98,89,-18)
  plate(-388,547,65,64,66,84,-13)
  plate(-304,721,68,72,97,75,17)
  plate(26,710,16,58,96,50,10)
  // Buckskin skirt. The panels flare out over the legs with an uneven
  // chipped hem, thin dark returns, and a raised ridge down each pleat.
  for(let i=0;i<12;i++){
    const a=i*tau/12
    shell([0,.13,.88,1].map(t=>loop(8,b=>{
      const angle=a+(.264-.02*t)*sin(b)+.055*t
      const end=149+19*sin(i*2)+9*cos(i+4*sin(b))
      const trim=cos(b)*(12+4*t)+3*sin(b)
      const x=-125+(292-116*t+trim)*sin(angle)
      const z=(199-66*t+trim)*cos(angle)
      return point(v(x,end+(337-end)*t,z),t===0?(i%2?0x60291c:0x8c3a17):0xd4924e,
        .44+.12*t+.12*cos(angle)-.21*sin(angle)+.37*cos(b)+.26*sin(3*b+i+4*t))
    })))
  }
  sweep([[-125,311,0,156,coal,196],[-125,319,0,166,brass,209],[-125,326,0,166,0x75301b,209],
    [-125,343,0,166,0x8f4325,209],[-125,352,0,167,brass,209],[-125,368,0,153,0x65272a,199]],16)

  for(let i=-4;i<=4;i++){
    const a=i*tau/9,x=-125+207*sin(a),z=165*cos(a)
    sweep([[x,328,z,7,rock],[x,338,z,11,0xffbe61],[x,346,z,6,brass]],4)
  }

  // Work in face space so the block teeth follow the slope of the
  // enormous jaw. The innermost rings recede into the rock like a kiln.
  function face(x,y,z){
    return v(x,y,z).applyAxisAngle(front,.17).applyAxisAngle(up,.23).add(v(-128,734,6))
  }
  const jaw=[
    [129,104,-97,red],[177,151,-29,rock],[175,159,76,rock],
    [162,132,150,violet],[154,120,189,rock],[142,105,199,coal],
    [137,94,198,red],[131,84,196,lava],[125,78,183,red],
    [118,72,157,coal],[106,67,144,0x2f0718],[89,54,139,0x811206],
    [58,41,137,lava],[36,22,136,shine],[15,12,136,white]
  ]
  shell(jaw.map(([w,h,z,c],k)=>loop(24,(a,i)=>{
    const rough=k>1&&k<6?1+.022*sin(i*3+2):1
    const x=w*square(cos(a)),y=h*square(sin(a))
    const ridge=k===4||k===5?cos(i*2+4)*6+18*Math.abs(sin(a)):0
    const p=face(x*rough,y*rough,z+ridge-17*(x/w)**2)
    const glint=k===3&&(i===10||i===3)?.54:k===4&&i===8?.24:0
    return point(p,c,k>6?1:.72+.47*sin(a)-.33*cos(a)+.54*sin(i*1.52),glint)
  })))
  for(const s of [-1,1])for(let j=0;j<6;j++){
    const x=(j-2.5)*38,d=(x/110)**2,t=(s===1?41:49)+10*cos(j*2+s)
    shell([[s===1?t:88,.79],[64,1],[s===1?88:t,.8]].map(([h,r],k)=>
      loop(4,(a,i)=>{
        const u=x+sin(a+PI/4)*18*r
        return point(face(u,s*(h-13*d),186-12*d+cos(a+PI/4)*25*r),
          k===1?0xc6ae9c:0x776278,.36+(i===3?.85:i===0?.31:0))
      })))
  }

  // Eleven rounded rectangular links with alternating open and edge-on
  // faces. Each one has a real hole through the chamfered corners.
  const links=Array.from({length:11},(_,j)=>{
    const t=j/10
    return v(-302+t*393,674-196*t-38*sin(PI*t),120+76*sin(PI*t)-25*t)
  })
  links.forEach((p,i)=>{
    const d=links[Math.min(i+1,10)].clone().sub(links[Math.max(i-1,0)]).normalize()
    const e=v().crossVectors(front,d).normalize().applyAxisAngle(d,i%2?.896:-.33)
    const n=v().crossVectors(d,e)
    shell([[36,30,-8],[36,30,8],[21,15,8],[21,15,-8]].map(([a,b,z],j)=>
      loop(8,t=>{
        const x=a*square(cos(t+PI/8),.26),y=b*square(sin(t+PI/8),.26)
        return point(p.clone().addScaledVector(d,x).addScaledVector(e,y).addScaledVector(n,z),
          j===1?0xe1c6a3:iron,.73+.57*sin(t)-.47*cos(t))
      })),true)
  })

  // Bone haft, two clenched hands and four rope bindings per arm.
  const low=v(-241,275,227),high=v(308,741,212)
  const handle=high.clone().sub(low).normalize()
  const shaft=(t,r,c)=>[...low.clone().lerp(high,t).toArray(),r,c]
  sweep([shaft(0,30,iron),shaft(.037,36,brass),shaft(.13,22,bone),shaft(.63,18,bone),
    shaft(.866,24,bone),shaft(.88,29,coal),shaft(.886,29,brass),shaft(.903,25,0xad4e27),
    shaft(.924,28,brass),shaft(.946,28,violet),shaft(1,49,rock)],10)
  for(const s of [-1,1]){
    const near=s<0
    const grip=low.clone().lerp(high,near?.148:.747)
    const elbow=near?v(-374,473,94):v(64,482,77)
    const shoulder=near?v(-331,584,17):v(46,596,-32)
    const wrist=elbow.clone().lerp(grip,.715)
    sweep([[...shoulder.toArray(),91,red],[...elbow.toArray(),83,hide],
      [...wrist.toArray(),69,red],[...grip.toArray(),57,rock]],10)
    const cuff=(t,r,c)=>[...elbow.clone().lerp(wrist,t).toArray(),r,c]
    for(let j=0;j<4;j++){
      const t=.054+.233*j,r=96-j*4
      sweep([cuff(t,r-6,0x683830),cuff(t+.113,r,0xe0a666),cuff(t+.238,r-3,0x874028)],9)
    }
    plate(grip.x-12,grip.y+9,grip.z-34,67,74,60,5,false)
    for(const t of [-43,0,43]){
      const p=grip.clone().addScaledVector(handle,t)
      plate(p.x+11,p.y-8,p.z+26,35,40,35,-11,false)
    }
    plate(grip.x-28,grip.y+29,grip.z+24,46,32,33,8,false)
  }

  // A rock bowl tipped towards the aisle. Its layered lava surface
  // feeds the lip directly above the casting pot in the large display.
  const mouth=v(-.36,.58,.73).normalize()
  const rim=v().crossVectors(up,mouth).normalize(),rise=v().crossVectors(mouth,rim)
  const bowl=v(357,860,205)
  shell([[-139,40,coal],[-104,86,rock],[-53,128,red],[-47,136,rock],[-5,144,violet],
    [3,131,rock],[-7,115,red],[-13,112,lava],[-13,86,shine],[-11,57,lava],[-12,25,white]]
    .map(([z,r,c],k)=>loop(16,(a,i)=>{
      const p=bowl.clone().addScaledVector(mouth,z).addScaledVector(rim,r*cos(a)).addScaledVector(rise,r*sin(a))
      const hot=k>6&&(i+k)%4===0
      return point(p,hot?white:c,k>6?1+.22*sin(i*2+k):.86+.28*sin(a)-.21*cos(a)+.36*sin(i*3),k===4&&i===6?.45:0)
    })))
  // Molten stream. Hot, twisting stripes descend the outside of
  // the glassy tongue to a narrow point over the receiving crucible.
  sweep([[349,842,202,51,lava],[371,850,243,49,lava],[398,839,284,45,lava],
    [427,816,319,37,lava],[441,777,332,29,lava],[437,723,335,21,lava],
    [424,661,335,16,lava],[416,619,336,12,lava]],18,up,true)

  // A smaller strand separates at the lip and rejoins the pour.
  sweep([[392,829,275,11,lava],[392,808,309,16,white],[396,761,320,11,shine],
    [402,732,325,9,lava],[422,694,335,10,shine]],7)

  const g=new BufferGeometry()
  g.setIndex(faces)
  g.setAttribute('position',new Float32BufferAttribute(vertices.flatMap(p=>p.multiplyScalar(.001).toArray()),3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  // Centre on the mount and preserve the floor plane at y = 0.
  g.computeBoundingBox()
  const center=g.boundingBox.getCenter(v())
  const width=g.boundingBox.max.x-g.boundingBox.min.x
  g.translate(-center.x,0,-center.z)
  g.scale(1/width,1/width,1/width)
  return g
}
