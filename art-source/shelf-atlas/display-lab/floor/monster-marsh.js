// The four inhabitants tucked into the Swamp Club wordmark. A stepped
// carousel raises one at a time under the nozzle on the gallery shelf.
import {
  BufferGeometry,CatmullRomCurve3,Color,CylinderGeometry,Float32BufferAttribute,Group,
  LatheGeometry,MeshPhongMaterial,SphereGeometry,TorusGeometry,TubeGeometry,Vector2,Vector3
} from 'three'
import {bake,part} from './wonder.js'

const {PI,cos,sin,max}=Math
const lime=0xc6f322,moss=0x6cbe1b,jade=0x1a694c,ink=0x20172e,gold=0xffb92b
const blue=0x216dff,orange=0xf6690d,amber=0xdb5402,mint=0x2afbd6,ice=0xf4ffff
const rod=new CylinderGeometry(1,1,1,18),pip=new SphereGeometry(1,10,6)
const v=(...p)=>new Vector3(...p)
const drop=(g,c,...args)=>part(g,pip,c,...args)
const line=(g,c,path,r,n=12)=>part(g,new TubeGeometry(new CatmullRomCurve3(path),n,r,7,false),c,0,0,0)
function eye(g,x,y,z,r){
  drop(g,0xffe4a4,x,y,z,r)
  drop(g,ink,x,y,z+r*.61,r*.719,r*.734,r*.471)
  drop(g,ice,x-r*.172,y+r*.306,z+r*.974,r*.192)
}
function bellows(g){
  drop(g,amber,0,8,0,49,8,35)
  for(let i=0;i<3;i++){
    const r=43-6*i,z=19*i-21
    const path=Array.from({length:13},(_,j)=>v(r*cos(j*PI/12),16+r*sin(j*PI/12),z))
    line(g,amber,path,15)
    line(g,gold,path.map(p=>p.add(v(0,6,4))),11)
    for(const s of [-1,1])drop(g,orange,s*r,13,z,15,13,15)
    drop(g,0xfff09e,-r*.536,22+r*.91,z+12,7,4,4)
  }
  eye(g,0,20,24,13)
}
function orbit(g){
  for(const s of [-1,1]){
    const ring=new TorusGeometry(30,9,7,23)
    part(g,ring,blue,12*s,53,0,1.25,.86,1).rotation.set(s*.524,s*.38,s*.699)
    drop(g,ice,s*28,85,12*s,4.7)
  }
  drop(g,mint,0,51,14,14,19,14)
  drop(g,ice,-4,59,25,4)
  part(g,rod,blue,0,17,0,4,34,4)
}
function catcher(g){
  // A deep ruffled cup with a continuous suction foot and a pleated
  // inner wall. Its lenses sit at three different heights inside the lip.
  const points=[],index=[],colors=[],c=new Color(),n=35
  for(const [i,[r,y,tint]] of [
    [6,0,jade],[38,0,jade],[41,6,orange],[37,12,gold],[21,14,moss],[13,24,jade],
    [21,44,moss],[44,61,moss],[51,79,lime],[47,82,0xefff96],[42,75,jade],
    [34,63,jade],[15,48,moss],[2,45,jade]
  ].entries()){
    for(let j=0;j<n;j++){
      const a=2*PI*j/n,w=cos(a*7),b=Math.max(0,(r-12)/35)
      const d=y>20?r+5*w*b:r
      points.push(d*sin(a),y+(y>45?b*(4*w-16*cos(a)):0),d*cos(a))
      colors.push(...c.set(tint).multiplyScalar(.98+.18*w).toArray())
      if(i){
        const k=i*n+j,q=i*n+(j+1)%n
        index.push(k-n,q-n,k,q-n,q,k)
      }
    }
  }
  const shape=new BufferGeometry()
  shape.setIndex(index)
  shape.setAttribute('position',new Float32BufferAttribute(points,3))
  shape.setAttribute('color',new Float32BufferAttribute(colors,3))
  shape.computeVertexNormals()
  part(g,shape,null,0,0,0)
  for(const [x,y,z,r] of [[-19,77,0,11],[2,88,-9,13],[20,71,9,12]]){
    part(g,rod,moss,x,(50+y)/2,z,4,y-50,4)
    eye(g,x,y,z,r)
  }
}
function scoops(g){
  for(let i=-2;i<=2;i++){
    const a=i*.588,base=new Group()
    base.position.set(0,19,0)
    base.rotation.z=a
    g.add(base)
    drop(base,amber,0,36,0,16,35,11)
    drop(base,orange,0,46,5,16,23,8)
    drop(base,gold,0,52,10,12,12,4)
    drop(base,0xffff8c,4,58,12,4)
  }
  drop(g,orange,0,19,13,27,20,16)
  line(g,ink,[v(-16,21,25),v(-7,14,28),v(6,13,29),v(17,21,25)],2.9,9)
  for(const x of [-8,8])drop(g,ink,x,28,27,3.42)
}
export const inhabitants=['Amber bellows','Cobalt loop','Pleated cup','Tangerine fan']

export function pocketMarsh(){
  const root=new Group(),wheel=new Group(),casts=[],posts=[]
  const gloss=new MeshPhongMaterial({vertexColors:true,shininess:66,specular:0x49644f})
  const deck=new Group()
  for(const [h,r,H,c] of [[9,191,18,ink],[20,198,6,lime],[26,194,8,jade],[33,189,6,mint],[37,184,5,ink]])
    part(deck,rod,c,0,h,0,r,H,r)
  for(const [i,make] of [bellows,orbit,catcher,scoops].entries()){
    const a=i*PI/2,x=118*sin(a),z=118*cos(a)
    const g=new Group()
    part(g,rod,moss,0,5,0,61,10,61)
    part(g,rod,lime,0,12,0,63,4,63)
    const body=new Group()
    body.position.y=14
    g.add(body)
    make(body)
    const cast=bake(g,gloss)
    cast.name=inhabitants[i]
    cast.position.set(x,0,z)
    cast.rotation.y=a
    const stem=new Group()
    part(stem,rod,jade,0,.5,0,42,1,42)
    for(let j=0;j<3;j++)part(stem,rod,j%2?orange:lime,0,.187+.29*j,0,43,.045,43)
    const post=bake(stem,gloss)
    post.position.set(x,39,z)
    const socket=new Group()
    socket.position.set(x,0,z);socket.rotation.y=a
    part(deck,rod,jade,x,41,z,67,6,67)
    for(const s of [-1,1]){
      drop(socket,lime,s*46,49,37,8)
      drop(socket,moss,s*51,53,-23,10,26,14).rotation.z=-s*.584
    }
    deck.add(socket)
    wheel.add(post,cast)
    casts.push(cast);posts.push(post)
  }
  part(deck,rod,moss,0,56,0,47,37,47)
  drop(deck,mint,0,75,0,41,32,41)
  wheel.add(bake(deck,gloss))
  root.add(wheel)
  const glint=new Group()
  part(glint,new LatheGeometry([[0,-18],[11,-15],[18,-6],[18,4],[10,18],[1,37],[0,37]]
    .map(p=>new Vector2(...p)),14),mint,0,0,0)
  drop(glint,ice,-6,4,15,4,7,3)
  const dew=bake(glint,gloss)
  dew.name='Catch a drop'
  const burst=new Group()
  for(let i=0;i<7;i++){
    const a=2*PI*i/7
    drop(burst,i%3?mint:ice,53*sin(a),19+11*cos(3*a),45*cos(a),6,10,6)
  }
  const splash=bake(burst,gloss)
  splash.name='Caught mist'
  root.add(dew,splash)
  function pose(turn=0,fall=0,bounce=0){
    wheel.rotation.y=-PI*turn/2
    for(const [i,cast] of casts.entries()){
      const up=max(0,cos(PI*(i-turn)/2))**6
      const height=7+104*up
      posts[i].scale.y=height
      cast.position.y=39+height
      const size=.88+.514*up
      cast.scale.set(size,size*(1-.209*bounce*up),size)
      cast.rotation.z=.118*sin(2*PI*turn)*up
    }
    const target=[241,258,271,251][Math.round(turn)%4]
    dew.position.set(0,402-(402-target)*fall,118)
    dew.scale.setScalar(1-.965*fall)
    splash.visible=bounce>0
    splash.position.set(0,target+37*bounce,118)
    splash.scale.setScalar(bounce)
  }
  pose()
  return {root,pose}
}
