// The lid IS the spiral press. The same three-dimensional lettering goes
// on the two stackable tubs and the live sample, with the corrected name.
import {
  BufferGeometry,CatmullRomCurve3,Color,Float32BufferAttribute,Group,LatheGeometry,
  MeshPhongMaterial,SphereGeometry,TorusGeometry,TubeGeometry,Vector2,Vector3
} from 'three'
import {bake,part} from './wonder.js'

const {PI,sin,cos,min,max}=Math,tau=2*PI
const tub=0xf3d4a8,paper=0xffedce,clay=0xecc292,yellow=0xffc416,pink=0xfe528c
const purple=0x882cc4,blue=0x1062da,indigo=0x3b36aa,orange=0xfe6b24,teal=0x05af9d
const matte=()=>new MeshPhongMaterial({vertexColors:true,specular:0x191324,shininess:16})
const v=(...p)=>new Vector3(...p)
const pip=new SphereGeometry(1,7,4)
const pot=points=>new LatheGeometry(points.map(p=>new Vector2(...p)),28)
const loop=Array.from({length:10},(_,i)=>[11+11*cos(tau*i/10),11+11*sin(tau*i/10)])
const glyph={
  M:[30,[[0,0],[0,38],[3,40],[15,12],[27,40],[30,38],[30,0]]],
  o:[22,loop],
  n:[22,[[0,0],[0,15],[7,23],[16,23],[22,15],[22,0]]],
  d:[22,loop,[[22,8],[22,23],[22,40]]],
  m:[32,[[0,0],[0,15],[8,23],[16,15],[16,0]],[[16,14],[22,23],[30,20],[32,0]]],
  l:[6,[[1,40],[0,7],[1,2],[6,0]]]
}
export const doughWord='Mondomold'
const dyes=[purple,orange,teal,yellow,pink,blue,orange,yellow,teal]
function word(g){
  const text=[...doughWord]
  const gap=14
  let u=(gap-text.reduce((n,k)=>n+glyph[k][0]+gap,0))*.5
  for(const [i,k] of text.entries()){
    const [width,...paths]=glyph[k]
    const color=dyes[i%dyes.length]
    for(const path of paths){
      const coords=path.map(([x,y])=>{
        const a=(u+x)/158
        return v(142*sin(a),y+64+1.4*sin(i*71),142*cos(a))
      })
      const closed=path===loop,curve=new CatmullRomCurve3(coords,closed)
      part(g,new TubeGeometry(curve,max(5,path.length+3),6.4,7,closed),color,0,0,0)
      if(!closed)for(const p of [coords[0],coords.at(-1)])part(g,pip,color,p.x,p.y,p.z,6.45)
    }
    u+=width+gap
  }
}

// Hand-torn paper and four soft pressure marks at the corners.
function label(){
  const points=[],index=[]
  for(let i=0;i<=52;i++)for(const s of [0,1]){
    const a=tau*i/52
    points.push(139*sin(a),16+131*s+2*sin(i*13.79+s)+.9*cos(i*17),139*cos(a))
    if(i&&s){
      const k=i*2
      index.push(k-2,k,k-1,k-1,k,k+1)
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
export function doughTub(closed=true){
  const g=new Group()
  part(g,pot([[0,0],[125,0],[133,3],[137,14],[137,150],[145,154],[145,164],[131,167],[129,154],[124,9],[0,9]]),tub,0,0,0)
  part(g,label(),paper,0,0,0)
  for(const side of [-1,1])for(const top of [0,1]){
    const c=side<0?top?yellow:teal:top?purple:pink
    for(let i=0;i<5;i++){
      const a=side*(1.46-i*.145),r=139
      part(g,pip,c,sin(a)*r,top?137-4*cos(i*2.89):26+4*sin(i*1.61),cos(a)*r,25,16,5).rotation.y=a
    }
  }
  word(g)
  if(closed){
    part(g,pot([[0,163],[144,163],[149,169],[149,194],[144,199.6],[0,199.6]]),paper,0,0,0)
    part(g,pot([[146,173],[150,173],[150,181],[146,181]]),teal,0,0,0)
  }else{
    part(g,pot([[0,129],[119,129],[126,134],[125,151],[107,154],[0,153]]),pink,0,0,0)
    // The fluted barrel seats the open lid at the back of the tub.
    for(const s of [-1,1]){
      part(g,pip,clay,s*24,162,-141,13,20,12)
      part(g,pot([[0,-21],[8,-21],[8,21],[0,21]]),s>0?teal:tub,s*21,175,-148).rotation.z=PI/2
    }
  }
  const m=bake(g,matte())
  m.name=closed?'Mondomold tub':'Dough basin'
  return m
}

function groove(){
  const points=[0,0,4],colors=[0,.29,.27],index=[]
  const depth=34,n=48,c=new Color()
  for(let i=1;i<=depth;i++){
    for(let j=0;j<n;j++){
      const r=i*130/depth,a=j*tau/n
      const w=.5-.5*cos(tau*(r-67)/42+a)
      const z=2+w*12*min(1,r/22)
      points.push(r*cos(a),r*sin(a),z)
      c.setHSL(.487,.914,.235+.19*w)
      colors.push(...c.toArray())
      const k=1+(i-1)*n+j,q=1+(i-1)*n+(j+1)%n
      if(i===1)index.push(0,k,q)
      else index.push(k-n,k,q,q,q-n,k-n)
    }
  }
  const g=new BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
}

function strand(open){
  const points=[]
  for(let j=0;j<23;j++){
    const t=max(0,(j-13)/9),a=2.212-.203*j+(open?1.428*t:0),r=67-42*a/tau
    const x=r*cos(a),y=r*sin(a)
    points.push(open?v(x+103*t*t,y+12*sin(3*PI*t),12+32*t*t):v(x,y,7))
  }
  const g=new Group()
  const path=new CatmullRomCurve3(points)
  const rope=new TubeGeometry(path,32,9.5,8,false)
  part(g,rope,pink,0,0,0)
  for(const p of [points[0],points.at(-1)])part(g,pip,pink,p.x,p.y,p.z,9.5)
  const body=bake(g,matte())
  body.name='Pink strand'
  return body
}

function garden(){
  const g=new Group(),flower=new Group()
  part(g,new SphereGeometry(1,21,9,0,tau,0,PI/2),indigo,0,0,0,101,54,85)
  for(let i=0;i<10;i++){
    const a=3.5*i,x=.81*sin(a),z=.81*cos(a)
    const o=part(g,new TorusGeometry(9.7,2.88,5,11),0x654ec1,101*x,31.7,85*z)
    o.quaternion.setFromUnitVectors(v(0,0,1),v(x,1.19,z).normalize())
  }
  for(const side of [-1,0,1]){
    const h=side?107:163,s=side||1,x=side*51
    const path=[v(x,1,0),v(x-5*s,h*.49,0),v(x,h*.83,0)]
    for(let i=0;i<=23;i++){
      const r=30-21*i/23,a=.362*i+PI
      path.push(v(x+s*(25+r*cos(a)),h-r*sin(a),0))
    }
    part(flower,new TubeGeometry(new CatmullRomCurve3(path),31,8,7,false),teal,0,0,0)
    const p=path.at(-1)
    part(flower,pip,0x57d2ad,p.x,p.y,p.z,8.7)
  }
  const bed=bake(g,matte()),stems=bake(flower,matte())
  const colors=stems.geometry.attributes.color
  for(let i=0;i<colors.count;i++){
    const gain=colors.getY(i)*2.37
    colors.setXYZ(i,gain,gain,gain)
  }
  bed.name='Spiral garden'
  stems.name='Three stems'
  bed.add(stems)
  stems.position.y=27
  return {bed,stems}
}

export function spiralPress(){
  const root=new Group(),base=doughTub(false),g=new Group()
  part(g,pot([[0,-21],[140,-21],[150,-17],[150,6],[145,11],[130,11],[128,1],[0,1]]),paper,0,0,0).rotation.x=PI/2
  part(g,groove(),null,0,0,0)
  part(g,new TorusGeometry(130,4,6,36),teal,0,0,7)
  part(g,new TorusGeometry(147,3,6,36),clay,0,0,6)
  const lid=bake(g,matte()),hinge=new Group()
  lid.name='Spiral press lid'
  const rope=strand(true)
  const open=rope.geometry.clone(),shut=strand(false).geometry
  hinge.add(lid,rope)
  hinge.position.set(0,177,-148)
  lid.position.y=rope.position.y=148
  base.add(hinge)
  base.position.x=-98
  const {bed,stems}=garden()
  bed.position.set(162,0,41)
  root.add(base,bed)
  function pose(closing=0,growth=1,tint=teal){
    hinge.rotation.x=PI*.5*closing
    const f=min(1,closing*1.76)
    for(const name of ['position','normal']){
      const from=open.attributes[name].array,to=shut.attributes[name].array
      const attr=rope.geometry.attributes[name]
      for(let i=0;i<from.length;i++)attr.array[i]=from[i]+(to[i]-from[i])*f
      attr.needsUpdate=true
    }
    stems.visible=growth>.12
    stems.scale.y=.052+.948*growth
    stems.rotation.y=.217*sin(growth*PI)
    stems.material.color.set(tint)
    stems.material.emissive.set(tint).multiplyScalar(.046)
  }
  pose()
  return {root,pose}
}
