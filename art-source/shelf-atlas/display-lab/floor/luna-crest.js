// Neon’s Luna Line study, built in relief on the cabin. Widen the plate
// for the view between the lamps, with a shallower crown under Veyro.
import { BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute, Mesh,
  MeshBasicMaterial, ShapeUtils, Vector2, Vector3 } from 'three'

const {cos,sin,PI}=Math
const ink='#171738',navy='#101a3b',bronze='#86432b',brass='#cd7631'
const gold='#ffbc47',silk='#ffe4a0',pearl='#fff9dc',lagoon='#087581',mint='#81ffe3'

// Molded capitals. Units of ten per cap height. The last contour of the
// A punches a window right through the brass return to the navy enamel.
const letters={
  L:[[0,0],[0,10],[2.25,10],[2.25,2],[6.5,2],[6.5,0]],
  U:[[0,10],[2.25,10],[2.25,3.75],[2.48,2.75],[3.06,2.2],[4.1,2],
    [5.14,2.2],[5.72,2.75],[5.95,3.75],[5.95,10],[8.2,10],[8.2,3.55],
    [7.86,1.96],[7,.84],[5.74,.2],[4.1,0],[2.46,.2],[1.2,.84],[.34,1.96],[0,3.55]],
  N:[[0,0],[0,10],[2.22,10],[6.28,3.85],[6.28,10],[8.5,10],[8.5,0],[6.28,0],[2.22,6.18],[2.22,0]],
  A:[[0,0],[3.52,10],[6.2,10],[9.72,0],[7.28,0],[6.59,2.1],[3.13,2.1],[2.44,0]],
  I:[[0,0],[0,10],[2.38,10],[2.38,0]],
  E:[[0,0],[0,10],[6.78,10],[6.78,8],[2.25,8],[2.25,6.1],
    [6.29,6.1],[6.29,4.1],[2.25,4.1],[2.25,2],[6.89,2],[6.89,0]],
}

export function lunaCrest(){
  const positions=[],colors=[],faces=[]
  function vertex(x,y,z,paint){
    positions.push(x,y,z)
    const c=new Color(paint)
    colors.push(c.r,c.g,c.b)
    return positions.length/3-1
  }
  function bridge(a,b){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      faces.push(a[i],b[i],a[j],a[j],b[i],b[j])
    }
  }

  // Each piece has a closed rim. Only the deepest casting needs a rear
  // face. The remaining rims all run into their mounting surface.
  function plate(shape,z,paint,back=z,edge=bronze,hole){
    const path=points=>points.map(([x,y])=>new Vector2(x,y))
    const triangles=ShapeUtils.triangulateShape(path(shape),hole?[path(hole)]:[])
    const outline=hole?shape.concat(hole):shape
    const front=outline.map(([x,y])=>vertex(x,y,z,paint))
    for(const [a,b,c] of triangles)faces.push(front[a],front[b],front[c])
    if(back===z)return
    const rear=outline.map(([x,y])=>vertex(x,y,back,edge))
    const lip=outline.map(([x,y])=>vertex(x,y,z,edge))
    bridge(lip.slice(0,shape.length),rear.slice(0,shape.length))
    if(hole)bridge(lip.slice(shape.length),rear.slice(shape.length))
    if(back<0)for(const [a,b,c] of triangles)faces.push(rear[a],rear[b],rear[c])
  }
  function disc(x,y,r,z,c,back=z,n=12){
    plate(Array.from({length:n},(_,i)=>[x+r*cos(i*2*PI/n),y+r*sin(i*2*PI/n)]),z,c,back)
  }
  function strap(x,y,u,v,w,z,c,back=z){
    const f=w*.5/Math.hypot(x-u,y-v),dx=f*(v-y),dy=f*(x-u)
    plate([[x+dx,y+dy],[x-dx,y-dy],[u-dx,v-dy],[u+dx,v+dy]],z,c,back)
  }
  function bolt(x,y,r,z){
    disc(x,y,r,z,bronze,z-.024,8)
    disc(x,y+.006,r*.72,z+.004,silk,z+.004,8)
  }

  // An arched shoulder keeps the vents and instruments in one casting.
  // The back sinks into the green roof and seats on the two door posts.
  function shell(r,rise){
    const right=Array.from({length:15},(_,i)=>{
      const a=PI*(i/14-.5)
      return [1.313+r*cos(a),r*sin(a)]
    })
    const crown=rise?Array.from({length:11},(_,i)=>{
      const a=PI*i/10
      return [.918*cos(a),r+rise*sin(a)]
    }):[]
    return [...right,...crown,...right.map(([x,y])=>[-x,-y]),...crown.map(([x,y])=>[-x,-y])]
  }
  plate(shell(.493,.324),.001,brass,-.369,bronze)
  plate(shell(.47,.318),.027,silk,0)
  plate(shell(.45,.305),.033,gold,.027)
  plate(shell(.379,.281),.044,bronze,.033)
  plate(shell(.352,.253),.052,ink,.044)
  plate(shell(.35,0),.072,gold,.051)
  plate(shell(.319,0),.077,silk,.072)
  plate(shell(.29,0),.093,navy,.077)
  for(const s of [-1,1]){
    strap(s*1.224,-.628,s*1.224,-.412,.149,-.071,gold,-.399)
    strap(s*1.975,-.583,s*1.975,.131,.132,-.948,brass,-1.071)
    for(const t of [-1,1]){
      bolt(s*.848,t*.472,.038,.066)
      bolt(s*1.154,t*.411,.032,.057)
      // Diagonal turnbuckles pin the four corners to the cabin.
      const x=s*1.51,y=t*.23,u=s*1.975,v=t*.493
      strap(x,y,u,v,.072,.109,bronze,.053)
      strap(x,y,u,v,.038,.113,silk)
      strap(s*1.716,t*.344,s*1.864,t*.431,.111,.123,gold,.077)
      strap(s*1.743,t*.36,s*1.84,t*.417,.042,.126,bronze)
      disc(x,y,.058,.118,gold,.09)
      bolt(x,y,.032,.139)
      bolt(s*1.618,t*.264,.024,.060)
      disc(u,v,.073,.103,brass,-.071)
      bolt(u,v,.051,.126)
      // Angle the upper pins back down onto the roof, under the widest
      // part of the living chamber. The lower pins meet the same posts.
      const collar=(dy,z)=>Array.from({length:8},(_,i)=>{
        const a=i*PI/4
        return vertex(u+.046*cos(a),dy+.046*sin(a),z,i<4?gold:brass)
      })
      bridge(collar(v,-.047),collar(t>0?.067:v,-1.016))
    }
    bolt(s*1.729,0,.057,.056)
  }

  const title=[...'LUNA LINE'].map(key=>({key,shape:letters[key]}))
  const advance=({shape})=>shape?Math.max(...shape.map(([x])=>x))+1.43:3.92
  let cursor=-(title.reduce((w,l)=>w+advance(l),0)-1.43)/2
  for(const letter of title){
    const point=([x,y])=>[(x+cursor)*.039,(y-5)*.039]
    if(letter.shape){
      const hole=letter.key==='A'?[[3.71,4],[4.86,7.68],[6.01,4]].map(point):undefined
      plate(letter.shape.map(point),.14,pearl,.093,gold,hole)
    }
    cursor+=advance(letter)
  }

  // An open bend of jade tubing feeds the gauge. Extend the centreline
  // along the last tangent to turn the flared mouth towards the visitor.
  const line=new CatmullRomCurve3([
    [.104,.575,.1],[-.104,.469,.114],[-.303,.496,.116],[-.377,.635,.118],
    [-.324,.788,.122],[-.174,.842,.113],[-.096,.831,.102],[-.049,.807,.152],
  ].map(p=>new Vector3(...p)))
  const shades=['#076974','#0cbab7','#61ecce','#0bc3b5','#087682','#16355c','#084b58','#104962']
  function tube(t,r,paint){
    const end=Math.min(1,t),v=line.getTangentAt(end)
    const p=line.getPointAt(end).addScaledVector(v,t-end)
    const u=new Vector3(v.y,-v.x,0).normalize(),w=new Vector3().crossVectors(u,v)
    return shades.map((c,k)=>{
      const a=k*PI/4
      const q=p.clone().addScaledVector(u,r*cos(a)).addScaledVector(w,r*sin(a))
      return vertex(q.x,q.y,q.z,paint||c)
    })
  }
  let previous=tube(0,.057)
  for(let i=1;i<=20;i++){
    const ring=tube(i/20,.057)
    bridge(previous,ring)
    previous=ring
  }
  const joint=tube(.033,.071,brass),collar=tube(.082,.071,gold)
  bridge(tube(.033,.053,brass),joint)
  bridge(joint,collar)
  bridge(collar,tube(.082,.053,gold))
  bridge(previous,tube(1.053,.097,'#0d7d82'))
  const rim=tube(1.075,.096,gold),lip=tube(1.075,.069,silk),bore=tube(1.034,.049,ink)
  bridge(tube(1.053,.097,brass),rim)
  bridge(rim,lip)
  bridge(lip,bore)
  const throat=vertex(...line.getPointAt(1).toArray(),ink)
  bore.forEach((k,i)=>faces.push(k,bore[(i+1)%8],throat))
  // Only one needle, no digits. Match the live glass above the stays.
  const x=.269,y=.573
  disc(x,y,.234,.129,bronze,.021,24)
  disc(x,y,.22,.167,gold,.129,24)
  disc(x,y,.186,.176,ink,.167,24)
  for(let i=-6;i<=6;i++){
    const a=i*PI/8,r=i%2?.147:.124
    strap(x+r*sin(a),y+r*cos(a),x+.169*sin(a),y+.169*cos(a),.015,.181,i%2?mint:silk)
  }
  plate([[x-.059,y-.019],[x+.109,y+.12],[x-.017,y-.063]],.199,gold,.176)
  disc(x,y,.033,.214,pearl,.199)

  // The three pressure outlets share a sill above the Wonder Wheel gem.
  for(const x of [-.317,0,.317]){
    disc(x,-.497,.132,.095,brass,.048,16)
    disc(x,-.497,.113,.113,gold,.095,16)
    disc(x,-.497,.09,.124,lagoon,.113)
    disc(x,-.497,.072,.141,mint,.124)
    disc(x-.016,-.476,.03,.144,pearl)
  }
  const star=Array.from({length:8},(_,i)=>{
    const r=i%2?.077:.17
    return [r*sin(i*PI/4),r*cos(i*PI/4)]
  })
  disc(0,-.756,.132,.086,bronze,-.032,16)
  plate(star.map(([x,y])=>[x,y-.756]),.121,silk,.012)
  const facets=['#7743b2','#5a3092','#9a5dc9','#66327d','#b380ea','#874abb','#edc9ff','#b07de8']
  for(const [i,c] of facets.entries()){
    const [x,y]=star[i],[u,v]=star[(i+1)%8]
    faces.push(vertex(0,-.756,.193,c),vertex(.84*x,.84*y-.756,.122,c),vertex(.84*u,.84*v-.756,.122,c))
  }

  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.setIndex(faces)
  const crest=new Mesh(geometry,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}))
  crest.name='Luna Line • Veyro pressure crest'
  crest.position.set(0,3.425,-35.245)
  crest.rotation.x=PI/15
  return crest
}
