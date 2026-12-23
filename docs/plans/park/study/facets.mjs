// Small flat-shaded primitives for the paper model. One mesh per moving assembly.
import * as T from '../../../../archive/gray-store/node_modules/three/build/three.module.js'
export {T}
export const {sin,cos,sqrt,PI,abs,min,max,pow}=Math
export const tau=PI*2
export const V=(x,y,z)=>new T.Vector3(x,y,z)
export const color=c=>c.isColor?c:new T.Color(c)
export const mix=(a,b,t)=>color(a).clone().lerp(color(b),clamp(t))
export const clamp=n=>max(0,min(1,n))
export const fade=(a,b,t)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
export const curve=points=>new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p)))
export const along=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
export const ring=(cx,cy,cz,rx,rz)=>t=>V(cx+rx*cos(t*tau),cy,cz+rz*sin(t*tau))
export const gold='#ffc674',brass='#a65327',warm='#fff2b9',cream='#fffce0'
export const aqua='#66fffe',teal='#155fb1',ink='#1a1139',grape='#563071',rose='#ff67ac'
export function random(seed=2147){
 return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
}

const e1=V(),e2=V(),front=V(-.51,.76,.41).normalize()
const triColor=new T.Color()
export class Facets {
  constructor(){
    this.pos=[]
    this.rgb=[]
  }
  tri(a,b,c,tint,amount=.7){
    e1.subVectors(b,a).cross(e2.subVectors(c,a)).normalize()
    const exposure=1+amount*(abs(e1.dot(front))-.66)
    triColor.copy(color(tint)).multiplyScalar(exposure)
    for(const v of [a,b,c]){
      this.pos.push(v.x,v.y,v.z)
      this.rgb.push(triColor.r,triColor.g,triColor.b)
    }
  }
  quad(a,b,c,d,tint,amount){
    this.tri(a,b,c,tint,amount)
    this.tri(a,c,d,tint,amount)
  }
  // Parametric surfaces and flat-colour gradients.
  skin(n,m,point,tint,amount){
    let prev
    for(let j=0;j<=m;j++){
      const row=along(n,u=>point(u,j/m,j))
      if(prev)for(let i=0;i<n;i++){
        const c=typeof tint==='function'?tint((i+.5)/n,(j-.5)/m,i,j):tint
        this.quad(prev[i],prev[i+1],row[i+1],row[i],c,amount)
      }
      prev=row
    }
  }
  ball(x,y,z,w,h,d,c,n=12,m=8,angle=0,amount=.73){
    this.skin(n,m,(u,v,j)=>{
      const a=(u+(j%2)*.38/n)*tau, b=(v-.5)*PI
      const X=w*cos(a)*cos(b),Y=h*sin(b)
      return V(x+X*cos(angle)-Y*sin(angle),y+Y*cos(angle)+X*sin(angle),z+d*sin(a)*cos(b))
    },c,amount)
  }
  box(x,y,z,w,h,d,c){
    const p=Array.from({length:8},(_,i)=>V(x+(i&1?.5:-.5)*w,y+(i&2?.5:-.5)*h,z+(i&4?.5:-.5)*d))
    for (const [a,b,f,g] of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])
      this.quad(p[a],p[b],p[f],p[g],c)
  }
  drum(x,y,z,r,R,h,c,n=24,d=1){
    this.skin(n,1,(u,v)=>V(x+(r+(R-r)*v)*cos(u*tau),y+h*v,z+(r+(R-r)*v)*sin(u*tau)*d),c)
    for(const [height,radius] of [[y,r],[y+h,R]]){
      if(radius===0) continue
      const side=ring(x,height,z,radius,radius*d)
      for(let i=0;i<n;i++)this.tri(V(x,height,z),side(i/n),side((i+1)/n),c,.2)
    }
  }
  line(path,radius,c,n=16,k=6){
    const points=typeof path==='function'?along(n,path):path
    const r=new T.Vector3(),s=new T.Vector3()
    let prev
    // Transport the circular section around the curve, including vertical runs.
    for(let i=0;i<points.length;i++){
      const dir=V().subVectors(points[min(i+1,points.length-1)],points[max(0,i-1)]).normalize()
      if(!i)s.set(0,abs(dir.y)>.95?0:1,abs(dir.y)>.95?1:0)
      r.crossVectors(dir,s).normalize()
      s.crossVectors(r,dir).normalize()
      const w=typeof radius==='function'?radius(i/(points.length-1)):radius
      const row=along(k,u=>points[i].clone().addScaledVector(r,w*cos(tau*u)).addScaledVector(s,w*sin(tau*u)))
      if(prev)for(let j=0;j<k;j++)this.quad(prev[j],prev[j+1],row[j+1],row[j],c)
      prev=row
    }
  }
  arc(points,r,c,n=14,k=6){
    const path=curve(points)
    this.line(t=>path.getPoint(t),r,c,n,k)
  }
  mesh(name,opacity=1){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
    const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1})
    material.forceSinglePass=true
    this.node=new T.Mesh(geo,material)
    this.node.name=name
    return this.node
  }
}
