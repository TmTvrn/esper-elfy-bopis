// Brack, Gallery 755. Based on casting/refs/brack.jpg and the walking
// rock pool in Save Sparky's brack_draw.mjs (1dd77aad). The Gallery views
// him from above. Tip the pool forward to show its face from the aisle.
import {BufferGeometry,Color,Float32BufferAttribute,Vector3} from 'three'

const {sin,cos,abs,PI}=Math,turn=2*PI
const vec=(x,y,z)=>new Vector3(x,y,z)
const up=vec(0,1,0),right=vec(1,0,0),front=vec(0,0,1)
const basalt=0x2d3031,shale=0x4e5250,stone=0x8d8267,lichen=0xb6ae7e
const sand=0xe4c393,ivory=0xffeed0,anemone=0xec7b98,coral=0xa43856
const navy=0x0c2441,deep=0x045565,teal=0x129eaa,sea=0x27d4bc
const ripple=0xabf6ce,foam=0xe4fffb,white=0xffffff
const rope=0x282128,braid=0x4c4036,red=0xe34934,cork=0xc87e46
const copper=0xc47843,bronze=0x824026,gold=0xffca7b,canvas=0x406899

export function brackCast(){
  const xyz=[],rgb=[],triangles=[],ink=new Color()
  const pool=(x,y,z)=>vec(x,56+y*cos(.63)-z*sin(.63),y*sin(.63)+z*cos(.63))
  const rim=(a,y,r)=>pool(r*sin(a),y,r*cos(a))
  const light=a=>.78+.2*cos(a)-.2*sin(a)
  function put(point,color,gain=1){
    xyz.push(point.x,point.y,point.z)
    ink.set(color).multiplyScalar(gain)
    rgb.push(Math.min(ink.r,1),Math.min(ink.g,1),Math.min(ink.b,1))
    return xyz.length/3-1
  }

  // Closed lofts. A one-vertex row is a pole and the cord can wrap
  // around the basin by sharing its first row with the last one.
  const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(turn*i/n,i))
  function join(a,b){
    const n=Math.max(a.length,b.length)
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      if(a.length>1)triangles.push(a[i],a[j],b[i%b.length])
      if(b.length>1)triangles.push(a[j%a.length],b[j],b[i])
    }
  }
  function loft(rows,close=false){
    for(let i=1;i<rows.length;i++)join(rows[i-1],rows[i])
    if(close)join(rows.at(-1),rows[0])
  }
  // Pass an oval section along a path. Each station has a center,
  // radius, paint and optional second radius.
  function tube(path,n=7,axis=front,close=false,paint){
    let u=axis.clone()
    const rows=path.map(([p,r,c,w=r],i)=>{
      if(!r)return [put(p,c)]
      const a=path[i-1]??(close?path.at(-1):path[0])
      const b=path[i+1]??(close?path[0]:path.at(-1))
      const dir=b[0].clone().sub(a[0]).normalize()
      if(abs(dir.dot(u))>.99)u.copy(abs(dir.x)>.8?front:right)
      u.addScaledVector(dir,-dir.dot(u)).normalize()
      const v=dir.clone().cross(u)
      return ring(n,(t,j)=>{
        const x=cos(t),y=sin(t)
        const normal=u.clone().multiplyScalar(x).addScaledVector(v,y)
        const point=p.clone().addScaledVector(u,x*r).addScaledVector(v,y*w)
        const shine=.78+.33*normal.y-.27*normal.x+.25*normal.z
        if(paint)return paint(point,c,shine,i,j)
        return put(point,c,shine)
      })
    })
    loft(rows,close)
  }
  const branch=(path,n)=>tube(path.map(([x,y,z,r,c])=>[vec(x,y,z),r,c]),n)
  function bead(p,r,c,top=c,n=6){
    const at=t=>p.clone().addScaledVector(up,t*r)
    tube([[at(-1),0,c],[at(-.42),r*.91,c],[at(.42),r*.91,top],[at(1),0,top]],n)
  }

  // A thick bowl with a distinct inside wall behind the enamel pool.
  const rock=[[0,-27,basalt],[19,-27,shale],[27,-23,basalt],[33,-19,shale],
    [38,-12,stone],[40,-7,shale],[42,-3,stone],[42,1,shale],[40,3,lichen],
    [37,3,stone],[34.6,1,basalt],[34,-6,deep],[0,-7,deep]]
  loft(rock.map(([r,h,c],i)=>!r?[put(pool(0,h,0),c)]:ring(36,(a,j)=>{
    const noise=sin(7.6*i+4.2*j)*cos(5*a+j)
    const radius=r+(i<10?.88:.18)*noise
    const stoneTone=.92*light(a)+.32*noise+.25*sin(13*a+.8*i)
    return put(rim(a,h+.64*noise,radius),c,Math.max(.13,stoneTone))
  })))

  // Cool edges and sunlit sand, with thin glints on the water. The
  // eyes, smile and shallow-water pebbles sit above the ripple pattern.
  const water=[[0,-4,deep],[35.5,-3.6,deep],[35.6,-.3,deep],[32,0,teal],[29,.2,sea],
    [24,.33,teal],[20,.42,sea],[16,.52,ripple],[12,.59,sea],[7,.64,ripple],[0,.68,sea]]
  loft(water.map(([r,h,c],i)=>!r?[put(pool(0,h,0),c)]:ring(32,(a,j)=>{
    const phase=sin(j*3.8+sin(i*.92)*2)+cos(i*3.34+1.88*cos(a*4))
    return put(rim(a+.068*sin(i*2+j*.48),h+.13*phase,r),c,.87+.23*phase)
  })))
  for(const side of [-1,1]){
    const x=side*13.2
    const eye=[[-1,0,deep],[.29,6.55,deep],[.84,5.93,0x092e56],[1.64,4.7,navy],
      [2.12,3,0x102d55],[2.68,0,0x1f477b]]
    loft(eye.map(([h,r,c])=>!r?[put(pool(x,h,-1.45),c)]:ring(14,a=>
      put(pool(x+r*sin(a),h,-1.45+r*cos(a)*.98),c,light(a)))))
    bead(pool(x-1.81,2.42,-2.8),1.25,foam,white,7)
    bead(pool(x+2.03,2.11,.25),.56,teal,foam,5)
  }
  tube([[-7.6,7,0],[-6.9,8.1,1.12],[-4,10.7,1.3],[0,11.7,1.34],[3.7,10.85,1.29],
    [6.6,8.1,1.15],[7.3,6.1,0]].map(([x,z,r])=>[pool(x,r?.9:-.2,z),r,0x075269]),7,up)
  for(const [x,z,r] of [[9,20,2.64],[14,17,2.44],[18,19,1.93]]){
    bead(pool(x,.16,z),r,0xf16a18,0xffb533,7)
  }
  for(const side of [-1,1]){
    for(const [i,x] of [0,3,6].entries()){
      const arr=[[17.8,19,0],[20,15,.91],[19+x*.57,11,.87],[19+x,7,.78],[19+1.27*x,2+1.6*i,0]]
      tube(arr.map(([a,z,r])=>[pool(side*a,r?.65:-.32,z+(side<0?0:-2*i)),r,
        side<0?0x8a383f:0x618532]),5)
    }
  }

  // Spring Tide rises from the back of the face. The crest bends to
  // Brack's right, then turns towards the viewer with a lip of foam.
  const froth=[]
  tube([[pool(5,-8,-18),0,deep],[pool(5,-1,-17),21,sea,8.5],
    [vec(6,69,-15),17.5,sea,7],[vec(7,76,-14),12.5,teal,5.5],
    [vec(7,85,-10),10.1,sea,4.6],[vec(2,91,-5),10,sea,3.65],
    [vec(-5,94,2),9,0x41d7bf,2.56],[vec(-12,95,8),11,ripple,1.94],
    [vec(-18,92,13),8,white,1.6],[vec(-21,88,15),0,foam]],24,right,false,(p,c,shine,i,j)=>{
      const crest=i===8||(i===7&&j%2===0)||(i===6&&j%5===0)||(i===5&&j%8===0)
      if(crest)froth.push(p)
      const stripe=sin(j*2.68+.83*i+.71*sin(i*1.73+j*.42))
      const intensity=.81+.27*stripe+.19*sin(i*3+j*4)
      const hue=crest?foam:stripe>.87&&i>2?0x70f6d4:stripe<-.82?0x068395:c
      if(i===2)p.z+=.82*sin(j*1.32)
      return put(p,hue,crest?1:Math.max(.28,shine*intensity))
    })
  froth.forEach((p,i)=>bead(p,.94+1.59*abs(sin(i*7.76)),0x83dcdc,white,5))
  for(const [x,y,z,r] of [[-24,84,16,1.6],[-29,76,18,1.8],[-18,83,19,1.36],
    [-9,81,18,1.12],[-20,73,23,1.11],[1,61,8,1.27],[0,66,9,1.78]]){
    branch([[x,y-r,z,0,deep],[x,y-.25*r,z,r,teal],[x,y+.5*r,z,r*.74,foam],
      [x+.44*r,y+1.62*r,z,0,foam]],8)
  }

  for(const s of [-1,1]){
    const flow=[[23,-17,0],[22,-13,.46],[19,-11,.51],[15,-10,.37],[9,-10,0]]
    tube(flow.map(([x,z,r])=>[pool(x*s+4,.24,z),r,ripple]),5,up)
  }

  // The fan of pink gills is ribbed down both sides.
  for(let j=0;j<6;j++){
    const a=2.1+j*.16,foot=rim(a,1.5,39)
    const path=[[foot,0,coral]]
    const angle=1.25-j*.223
    const len=18.7+5*sin(j*.65)
    for(let i=1;i<=13;i++){
      const t=i/13,phi=angle+.36*(1-2*t)
      const p=foot.clone().add(vec(len*t*sin(phi),len*t*cos(phi),-4*t))
      const w=(i%2?3.58:2.16)*sin(t*PI)+.62
      path.push([p,i<13?w:0,i===13?0xffc3d9:i%2?anemone:0xc74e7c,w*.48])
    }
    tube(path,6,right,false,(p,c,shine,i,j)=>
      put(p,j%3===0?0xffc5cd:c,shine*(i%2?1:.72)))
  }

  // Jointed rock limbs. The forward pair crouch under the lowered lip.
  // Each stump carries a ring of seven dark, iridescent mussel shells.
  for(const s of [-1,1])for(const f of [-1,1]){
    const fore=f>0,z=fore?17:-21,knee=fore?17:24
    const leg=[[0,0,21,z,basalt],[0,7,21,z,basalt],[2,7.9,21,z,shale],
      [6,6.8,21,z,stone],[10,5.8,21,z,shale],[knee-2,5.7,23,z-f*4,stone],
      [knee+2,6.7,23,z-f*6,shale],[knee+6,5.8,21,z-f*9,stone],
      [fore?29:42,7.6,16,fore?1:-23,shale],[fore?34:48,0,16,fore?-3:-24,basalt]]
    loft(leg.map(([h,r,x,d,c],i)=>!r?[put(vec(x*s,h,d),c)]:ring(10,(a,j)=>{
      const w=r+.64*sin(5.57*j+i*4.79)
      return put(vec(x*s+w*sin(a),h,d+w*cos(a)),c,light(a)+.38*sin(i*15+j*2.8))
    })))
    for(let j=0;j<7;j++){
      const a=turn*j/7+.21*f
      const shell=(r,h)=>vec(21*s+r*sin(a),h,z+r*cos(a))
      tube([[shell(7.5,2.5),0,navy],[shell(7.26,4.1),2.65,0x1c2443,1.63],
        [shell(6.67,6.4),2.16,0x7188ac,1.4],[shell(5.57,9.45),0,basalt]],
        6,vec(cos(a),0,-sin(a)))
    }
  }
  for(const s of [-1,1]){
    // Raised right claw, lower left claw reaching for the next foothold.
    const arm=(x,y,z)=>vec(x*s,49-s*y,z)
    const pose=path=>tube(path.map(([x,y,z,r,c])=>[arm(x,y,z),r,c]),8,front,false,
      (p,c,shine,i,j)=>put(p,c,shine*(.91+.41*cos(i*4+j*3))))
    pose([[29,4*s,-5,0,basalt],[35,4*s,-5,5.74,basalt],[42,2+2*s,-5,5.22,stone],
      [49,6,-3,4.26,shale],[54,7,-2,4.12,stone],[56,8,-1,0,basalt]])
    bead(arm(54,7,-2),4.73,basalt,stone,9)
    pose([[55,4,-4,0,basalt],[54,7,-2,4.2,basalt],[53,10,0,4.7,stone],
      [51,18,4,4.17,shale],[50,19,4,3.56,basalt],[50,22,5,0,shale]])
    bead(arm(50,19,4),4.06,basalt,shale,9)
    pose([[50,16,4,0,basalt],[50,19,4,3.7,basalt],[50,21,5,5.15,stone],
      [49,23,6,5.69,shale],[49,25,6,0,basalt]])
    for(const d of [-1,1]){
      pose([[49,20,5,0,basalt],[49+d*3,22,5,3.54,shale],[49+d*6,25,6,3.43,stone],
        [49+d*6.7,29,7,2.9,shale],[48+d*5.5,32,8,2.08,lichen],
        [48+d*2.8,37+d*1.94,8,0,sand]])
      pose([[49+d*6,26,6,0,shale],[49+d*4.8,27,6,2.09,lichen],[49+d*2.1,29,7,0,sand]])
    }
  }

  // Rings of tarred rope and a pair of taut diagonals under each span.
  for(const [h,r] of [[-6,40.55],[-15,36.4]]){
    tube(ring(36,(a,i)=>[rim(a,h+.35*sin(a*3),r),1.26,i%2?braid:rope]),6,up,true)
  }
  const knots=[.69,2.45,turn-2.45,turn-.69]
  for(const [i,a] of knots.entries()){
    const next=knots[i+1]??turn+knots[0]
    for(const sign of [-1,1]){
      const line=ring(9,(_,j)=>{
        const t=j/8,h=-10.5+sign*4.5*(2*t-1)
        const r=38.65+.48*(h+10.5)+1.04*sin(t*PI)
        return [rim(a+(next-a)*t,h,r),.86,j%2?rope:braid]
      })
      tube([[line[0][0].clone().addScaledVector(up,-.5),0,rope],...line,
        [line.at(-1)[0].clone().addScaledVector(up,.5),0,rope]],5)
    }
    for(const delta of [-.027,.027]){
      tube([[35,-3],[34.5,.6],[36,3.7],[40,4.17],[42.8,2.27],[43,-1],[41.4,-5],[39.5,-7]]
        .map(([r,h],j)=>[rim(a+delta+.019*sin(j),h,r),j===0||j===7?0:1.41,j%2?rope:braid]),6)
    }
    const knot=rim(a,-6,41.36)
    bead(knot,2.65,rope,braid,8)
    const plumb=h=>knot.clone().add(vec((1.48-.08*h)*sin(a),h,2.79*cos(a)))
    tube([[plumb(-15),0,rope],[plumb(-14.4),1,rope],[plumb(-13.9),3.25,cork],
      [plumb(-12.31),3.63,sand],[plumb(-11.76),3.73,red],[plumb(-7.55),3.73,red],
      [plumb(-6.98),3.64,cork],[plumb(-6.14),3.18,sand],[plumb(-5.85),.79,rope],
      [plumb(-2),.72,braid],[knot,0,rope]],9)
  }

  // White barnacles have a thick lip and a dark recessed aperture.
  function barnacle(p,n,r){
    const u=right.clone().cross(n).normalize(),v=n.clone().cross(u)
    loft([[-.7,0,shale],[-.26,1,stone],[.55,.72,ivory],[.68,.48,sand],
      [.35,0,basalt]].map(([h,w,c])=>{
        const q=p.clone().addScaledVector(n,r*h)
        return w===0?[put(q,c)]:ring(6,a=>
          put(q.clone().addScaledVector(u,w*r*cos(a)).addScaledVector(v,w*r*sin(a)),c,light(a)))
      }))
  }
  for(const a of [.12,.48,1.36,1.98,2.9,3.9,4.46,5.18,5.83]){
    const normal=rim(a,1,.76).sub(pool(0,0,0)).normalize()
    for(const [delta,r,h,size] of [[0,39,3,2.18],[.07,40.5,2,1.63],[-.06,41,2,1.41]]){
      barnacle(rim(a+delta,h,r),normal,size)
    }
    bead(rim(a-.122,2.44,39),1.85,coral,anemone)
  }
  for(const s of [-1,1]){
    barnacle(vec(s*53,49-s*13,5),front,1.9)
    barnacle(vec(s*51,49-s*15,6),front,1.44)
    barnacle(vec(s*22,9,22.44),front,1.52)
    barnacle(vec(s*19.8,8,22.52),front,1.27)
    barnacle(vec(s*54,49-s*7,1.9),front,1.7)
    barnacle(vec(s*51.7,49-s*6,1.31),front,1.18)
  }

  // A folded blue bib slung from the cord, with a sun-bleached
  // border and a bowed top edge. Join the two sides through the hem.
  const cloth=[[7.3,0x213b64],[7.8,sand],[8.36,canvas],[9.74,0x7193b2],
    [10.36,canvas],[15.4,0x36537a],[21.51,0x203357],[23,canvas],
    [23.7,0x92a9bf],[24.36,canvas],[24.94,0x2b465f]]
  const width=14
  const hem=cloth.map(([y,c],i)=>{
    const edge=side=>Array.from({length:width+1},(_,j)=>{
      const x=2*j/width-1,t=i/(cloth.length-1)
      const point=vec(13.32*x-4+1.14*t,y+2.4*x*x*t-1.6*x,
        33+3.9*t-3.3*x*x+1.15*sin(x*7)+.73*side)
      const color=j===1||j===width-1?0x9b99a2:c
      return put(point,color,(.79+.26*sin(x*9+.83*t)+.16*cos(x*12))*(side<0?.56:1))
    })
    return [...edge(1),...edge(-1).reverse()]
  })
  loft(hem)
  for(const row of [hem[0],hem.at(-1)]){
    const back=j=>row.at(-1-j)
    for(let j=0;j<width;j++){
      const cap=[row[j],row[j+1],back(j),back(j),row[j+1],back(j+1)]
      triangles.push(...(row===hem[0]?cap.reverse():cap))
    }
  }
  for(const s of [-1,1]){
    const x=-3+11.87*s,y=26.6-s*1.43
    branch([[x,y+1,25,0,navy],[x,y+1,28,1.54,canvas],[x,y+2,31.38,1.62,0x8eacc6],
      [x+.57*s,y,34.44,1.59,canvas],[x+s,y-2,35.4,1.12,0x7795ae],
      [x+2*s,y-5,35,1.03,canvas],[x+s*2.6,y-5.6,35,0,sand]],7)
  }

  // A copper ladle with a rolled lip and a recessed bowl.
  branch([[16,28,24,0,bronze],[16,27,28,.81,copper],[18,24,32,1,gold],
    [17.8,19,34,.81,bronze],[17.6,13,36,.92,copper],[17.4,11,36,0,bronze]],7)
  const ladle=[[0,-4,bronze],[3,-3,bronze],[4.19,-1,copper],[4.6,.58,copper],
    [4.72,1.21,gold],[4.02,1.34,gold],[3.81,.6,0x67361c],[3.1,-1,bronze],
    [2.16,-1.47,copper],[0,-1.67,0x81c5a5]]
  loft(ladle.map(([r,z,c])=>{
    const at=(u,v)=>vec(17+u,9.36+v*cos(.36)+z*sin(.36),36+z*cos(.36)-v*sin(.36))
    if(!r)return [put(at(0,0),c)]
    return ring(14,a=>put(at(r*cos(a),r*sin(a)),c,.89+.22*sin(a)-.23*cos(a)+.28*sin(3*a)))
  }))

  const g=new BufferGeometry()
  g.setIndex(triangles)
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new Float32BufferAttribute(rgb,3))
  g.computeBoundingBox()
  const center=g.boundingBox.getCenter(new Vector3())
  const span=g.boundingBox.max.x-g.boundingBox.min.x
  g.translate(-center.x,-g.boundingBox.min.y,-center.z)
  g.scale(1/span,1.038/span,1.137/span)
  return g
}
