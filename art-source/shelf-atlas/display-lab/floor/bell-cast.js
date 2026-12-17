// Ashen Tollbeast, Gallery 4. Study after casting/refs/bell_crawler.jpg.
// The tilted mouth, chipped eyes and chain should read even on the bottom
// shelf at Witching Hour. The original bell stays in scenery/loop.glb.
import { BufferGeometry, Color, Float32BufferAttribute, ShapeUtils, Vector2, Vector3 } from 'three'

const {cos,sin,PI,abs}=Math
const tau=2*PI
const vector=(...p)=>new Vector3(...p)
const bronze=0x97603d, shadow=0x503036, brass=0xd19a54, edge=0xffdb8c
const patina=0x3e8579, rust=0x99412c, iron=0x5e3838, black=0x211525
const stone=0xe0c7a9, bone=0xffefd6, clay=0xb89588, plum=0x713547
const circle=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i))

export function bellCast(){
  const position=[],color=[],indices=[],ink=new Color()
  function vertex(p,paint,light=1,glint=0){
    position.push(...p)
    ink.set(paint).multiplyScalar(light)
    color.push(Math.min(1,ink.r+glint),Math.min(1,ink.g+.9*glint),Math.min(1,ink.b+.7*glint))
    return position.length/3-1
  }
  function join(a,b,omit=()=>false){
    for(let j=0;j<a.length;j++){
      if(omit(j))continue
      const k=(j+1)%a.length
      indices.push(a[j],a[k],b[j],a[k],b[k],b[j])
    }
  }
  function cap(row,center,reverse=false){
    row.forEach((a,j)=>{
      const b=row[(j+1)%row.length]
      if(reverse)indices.push(b,a,center)
      else indices.push(a,b,center)
    })
  }

  // Lean away from the viewer so the inner skirt and tongue are visible.
  function bell(x,h,z){
    const y=.92*h+.392*z
    return vector(.994*x+.108*y,366-.108*x+.994*y,34+.92*z-.392*h)
  }
  const panels=48,step=tau/panels
  const wall=(a,h,r)=>bell(r*sin(a),h,r*cos(a))
  const sheen=a=>.67+.26*cos(a+.4)+.13*sin(4*a+.1)
  const glint=a=>.42*Math.max(0,cos(4*a+1.24))**8
  let last
  // Sweep one continuous profile from the dark hollow, around a chipped
  // lower rim, up the skirt, over the crown and under the bail.
  function ring(h,r,c,skipEyes=false){
    const row=circle(panels,(a,j)=>{
      // A narrow fold with two bright torn edges makes a deep crack from
      // the crown. Keep the back of the dark fold outside the hollow.
      const fold=h>=211&&r>77 ? 2 : h<78&&h>=0&&r>=228 ? 45 : -9
      const d=j-fold
      const notch=abs(d)<=1
      if(notch)a=step*(fold+.42*sin(h*.174)+.32*d)
      const cut=notch&&d===0
      const dark=c===black
      const chip=h<22&&h>=0&&[8,19,31,40].includes(j)
      const mottling=sin(5*a+h/23)+.55*cos(13*a-h/29)+.42*cos(9*a+h/11)
      const paint=cut?black:dark?c:notch?brass:c===bronze&&mottling>.73?patina:
        c===bronze&&mottling<-.91?rust:c===brass&&mottling<-.73?bronze:c
      return vertex(wall(a,h+(chip?10:0),r-(cut?(h<78?6:11):0)),paint,
        dark?.65:sheen(a)+.083*mottling+.13*cos(a*18+h*.1),
        !cut&&(c===brass||c===edge)?glint(a):0)
    })
    if(last)join(last,row,j=>skipEyes&&(j<8||j>=panels-8))
    else cap(row,vertex(bell(0,h,0),black),true)
    last=row
    return row
  }
  for(const row of [
    [379,77,black],[318,133,black],[207,167,black],[86,190,black],[17,212,shadow],
    [5,216,bronze],[0,225,brass],[0,242,bronze],[5,247,edge],[15,246,brass],
    [22,241,bronze],[49,229,bronze],[54,229,brass],[59,225,shadow]
  ])ring(...row)
  const lower=ring(78,220,bronze),upper=ring(211,189,bronze,true)

  // Triangulate the two front patches in angle and height, then return
  // each jagged boundary into the metal around a deeply recessed socket.
  for(const s of [-1,1]){
    const outline=[[41,194],[63,175],[75,175],[91,158],[101,164],[111,153],[137,145],
      [135,133],[153,123],[141,116],[147,95],[124,101],[118,93],[109,105],[88,107],
      [72,129],[55,131],[61,149],[48,155],[50,171]]
    const cavity=outline.map(([u,y])=>new Vector2(u*s,y+(s<0?4:0)))
    if(ShapeUtils.isClockWise(cavity))cavity.reverse()
    const ids=[],border=[]
    function outer(j,row,y){
      border.push(new Vector2(j*step*200,y))
      ids.push(row[(j+panels)%panels])
    }
    const start=s<0?-8:0
    for(let j=start;j<=start+8;j++)outer(j,lower,78)
    for(let j=start+8;j>=start;j--)outer(j,upper,211)
    let rim
    for(const [scale,depth,c] of [[1,0,rust],[.96,3,bronze],[.91,-6,shadow],[.87,-17,black]]){
      const row=cavity.map(p=>{
        const a=(92*s+(p.x-92*s)*scale)/200,h=141+(p.y-141)*scale
        const r=220-(h-78)*31/133
        const stained=p.y<124&&depth===3?brass:depth===0&&p.y>151?patina:c
        return vertex(wall(a,h,r+depth),stained,depth<0?.51:sheen(a)+.14*sin(p.x))
      })
      if(rim)join(rim,row)
      else{
        ids.push(...row)
        for(const tri of ShapeUtils.triangulateShape(border,[cavity]))indices.push(...tri.map(i=>ids[i]))
      }
      rim=row
    }
    cap(rim,vertex(wall(.46*s,141,182),0x100e1b))
  }
  for(const row of [
    [217,190,shadow],[221,194,brass],[228,194,edge],[232,189,bronze],
    [268,183,bronze],[307,178,bronze],[313,184,edge],[321,183,brass],[325,176,shadow],
    [346,170,bronze],[370,154,bronze],[394,127,brass],[409,91,bronze],[414,72,shadow],
    [417,79,brass],[432,78,bronze],[437,74,edge]
  ])ring(...row)
  cap(last,vertex(bell(0,437,0),bronze))

  // A transported cross-section keeps the facets aligned around joint
  // bends. Chain links close on themselves instead of ending in caps.
  function sweep(path,n,axis,closed=false){
    const count=path.length, first=path[0][0]
    let prev,start
    for(const [j,[center,r,paint]] of path.entries()){
      const before=path[j>0?j-1:closed?count-1:0][0]
      const after=path[j<count-1?j+1:closed?0:count-1][0]
      const tangent=after.clone().sub(before).normalize()
      axis.addScaledVector(tangent,-axis.dot(tangent)).normalize()
      const v=new Vector3().crossVectors(tangent,axis)
      const row=circle(n,a=>{
        const normal=axis.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a))
        const marble=paint===stone||paint===clay||paint===bone
        const grain=marble?.19*cos(4*a+.4*j)+.09*sin(5*a-j*3):.11*sin(3*a+j)
        const light=.66+.25*normal.y-.20*normal.x+.13*normal.z+grain
        const shine=Math.max(0,-.51*normal.x+.72*normal.y+.47*normal.z)**8
        return vertex(center.clone().addScaledVector(normal,r),paint,light,shine*(marble?.12:.32))
      })
      if(prev)join(prev,row)
      else{
        start=row
        if(!closed)cap(row,vertex(first,paint),true)
      }
      prev=row
    }
    if(closed)join(prev,start)
    else cap(prev,vertex(path.at(-1)[0],path.at(-1)[2]))
  }

  // A frieze of twelve pointed arches follows the taper of the bell.
  for(let i=0;i<12;i++){
    const path=[[-2,230],[-2,263],[-1.6,285],[-.85,298],[0,308],
      [.85,298],[1.6,285],[2,263],[2,230]]
    sweep(path.map(([q,h])=>[wall((i*4+q*.89)*step,h,188-(h-232)*.14),5,h>280?brass:bronze]),
      5,vector(sin(4*i*step),0,cos(4*i*step)))
  }
  sweep([[-55,425],[-55,504],[-30,530],[30,530],[55,504],[55,425]]
    .map(([x,h])=>[bell(x,h,0),17,h>510?brass:bronze]),6,vector(0,0,1))

  // Each alternating oval link passes through the preceding loop.
  for(const s of [-1,1]){
    const curve=[[63,476],[126,451],[167,411],[201,362],[216,304],[225,245],[237,185],[248,126]]
      .map(([x,h])=>bell(s*x,h,(h-480)*.22))
    for(let i=0;i<curve.length;i++){
      const center=curve[i]
      const dir=curve[Math.min(7,i+1)].clone().sub(curve[Math.max(0,i-1)]).normalize()
      const cross=new Vector3().crossVectors(dir,bell(0,0,1).sub(bell(0,0,0))).normalize()
      const plane=i%2?cross:new Vector3().crossVectors(dir,cross)
      const axis=new Vector3().crossVectors(dir,plane)
      const w=i===0?33:24
      const link=[[-45,-12],[-31,-w],[31,-w],[45,-12],[45,12],[31,w],[-31,w],[-45,12]]
      sweep(link.map(([u,v])=>[center.clone().addScaledVector(dir,u).addScaledVector(plane,v),
        8.9,u>30?bronze:iron]),5,axis,true)
    }
  }

  // A fluted clapper curls out of the hollow. The crease runs along
  // both faces so the tongue still reads when viewed from behind.
  const tongue=[[-116,722,23,19],[-73,626,17,16],[-35,517,20,18],[49,469,34,28],[95,413,56,39],[146,373,73,47],[191,338,76,54],
    [226,295,76,51],[245,258,71,48],[248,225,65,45],[242,194,58,39],
    [231,171,40,29],[221,162,21,14]]
  let tail
  for(const [j,[z,y,w,d]] of tongue.entries()){
    const before=tongue[Math.max(0,j-1)],after=tongue[Math.min(tongue.length-1,j+1)]
    const dir=vector(0,before[1]-after[1],before[0]-after[0]).normalize()
    const x=j<3?32-j*15:-18+(j-3)*2+sin((j-3)*.82)*6
    const row=circle(16,(a,k)=>{
      const groove=k===4||k===12
      const b=sin(a)*d*(groove?.67:1+.04*cos(j*1.7+k))
      const p=vector(x+w*cos(a),y-dir.z*b,z+dir.y*b)
      return vertex(p,j<3?shadow:groove||j<6?plum:0xcd8186,.63+.19*sin(a)-.1*cos(a)+.15*cos(j*3+k*.8),k===5||k===3?.1:0)
    })
    if(tail)join(tail,row)
    else cap(row,vertex(vector(x,y,z),plum),true)
    tail=row
  }
  cap(tail,vertex(vector(6,158,217),plum))

  // Stone limbs start inside the skirt at four different shoulder
  // sockets. Shape the knuckle rows and the broad square fingertips.
  function cuff(a,b,r){
    const delta=b.clone().sub(a)
    const u=new Vector3().crossVectors(delta,vector(0,0,1)).normalize()
    const v=new Vector3().crossVectors(delta,u).normalize()
    let prev
    for(const [t,w,c] of [[0,.91,shadow],[.03,1,edge],[.14,1,brass],[.19,.94,shadow],
      [.48,.97,brass],[.79,.94,shadow],[.85,1,brass],[.96,1,edge],[1,.91,shadow]]){
      const row=circle(10,(a0,i)=>{
        const p=a.clone().addScaledVector(delta,t===.48?(i%2?.29:.68):t)
        p.addScaledVector(u,w*r*cos(a0)).addScaledVector(v,w*r*sin(a0))
        return vertex(p,c,.75+.31*sin(a0)-.15*cos(a0))
      })
      if(prev)join(prev,row)
      else cap(row,vertex(a,shadow),true)
      prev=row
    }
    cap(prev,vertex(b,shadow))
  }
  for(const s of [-1,1])for(const front of [true,false]){
    const shoulder=bell(152*s,front?141:145,front?123:-105)
    const elbow=front?vector(361*s,s<0?352:315,166):vector(s*391,s<0?311:274,-191)
    const wrist=front?vector(s<0?-334:258,144,210):vector(378*s,150,-219)
    const palm=wrist.clone().add(vector(s*5,-59,front?32:3))
    const turn=front?(s<0?-.35:.08):2.11*s
    const knuckles=palm.clone().add(vector(sin(turn)*26,-22,cos(turn)*26))
    const lerp=(a,b,t)=>a.clone().lerp(b,t)
    const limb=[
      [shoulder,47,shadow],[lerp(shoulder,elbow,.32),53,bronze],
      [lerp(shoulder,elbow,.63),43,clay],[lerp(shoulder,elbow,.75),38,stone],
      [elbow,front?55:47,bone],[lerp(elbow,wrist,.30),44,stone],
      [lerp(elbow,wrist,.47),42,clay],[lerp(elbow,wrist,.72),33,stone],
      [wrist,32,stone],[lerp(wrist,palm,.54),43,stone],[palm,55,stone],[knuckles,41,clay]
    ]
    sweep(limb,8,vector(0,0,1))
    cuff(lerp(shoulder,elbow,.16),lerp(shoulder,elbow,.49),64)
    cuff(lerp(elbow,wrist,.76),wrist,46)
    for(let i=0;i<4;i++){
      const u=i-1.5,dx=52*u,dz=99-14*u*u
      // The square fingertips flatten on the shelf. Tip the next rings
      // back over the knuckles before they converge inside the palm.
      const rows=[
        [0,1,1,18,0,clay],[8,1,1,24,0,stone],[37,.96,1,23,.08,stone],
        [56,.91,.92,24,.55,bone],[67,.78,.71,22,.95,stone],
        [74,.57,.38,20,1.22,clay],[80,.27,.08,18,1.23,stone]
      ]
      let bottom
      for(const [h,t,f,r,bend,c] of rows){
        const local=(w,v)=>vector(palm.x+cos(turn)*w+sin(turn)*v*cos(bend),
          h+v*sin(bend),palm.z-sin(turn)*w+cos(turn)*v*cos(bend))
        const row=circle(6,a=>{
          const v=cos(a)*r,point=local(sin(a)*r,v)
          point.x+=cos(turn)*dx*t+sin(turn)*dz*f
          point.z+=-sin(turn)*dx*t+cos(turn)*dz*f
          return vertex(point,c,.67+.18*cos(a+turn)-.22*sin(a+turn)+.16*sin(3*a+h*.17+i))
        })
        if(bottom)join(bottom,row)
        else cap(row,vertex(local(dx,dz),clay),true)
        bottom=row
      }
      cap(bottom,vertex(vector(palm.x,86,palm.z-7*cos(turn)),stone))
    }
  }

  const g=new BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new Float32BufferAttribute(position,3))
  g.setAttribute('color',new Float32BufferAttribute(color,3))
  g.computeBoundingBox()
  const center=g.boundingBox.getCenter(new Vector3()),width=g.boundingBox.max.x-g.boundingBox.min.x
  g.translate(-center.x,-g.boundingBox.min.y,-center.z)
  g.scale(1/width,1/width,1/width)
  return g
}
