// An oval, variable-width sweep for the soft grips and ribbon bodies.
// The transverse axis follows the face of the toy. Corduroy channels
// run along the whole bend without jumping across the apex of a loop.
import {BufferGeometry,CatmullRomCurve3,Color,Float32BufferAttribute,Vector3} from 'three'
import {tau} from './toy-workshop.js'

export function ribbon(points,paint,texture='',n=26,k=16,thickness=.78){
  const curve=new CatmullRomCurve3(points.map(([x,y,z])=>new Vector3(x,y,z)))
  const color=new Color(paint),positions=[],colors=[],indices=[]
  const axis=new Vector3(),side=new Vector3(),v=new Vector3()
  for(let j=0;j<=n;j++){
    const t=j/n,h=t*(points.length-1),l=Math.min(Math.floor(h),points.length-2)
    const p=curve.getPoint(t),tangent=curve.getTangent(t)
    const radius=points[l][3]*(1+l-h)+points[l+1][3]*(h-l)
    axis.set(-tangent.y,tangent.x,0).normalize()
    side.crossVectors(tangent,axis)
    for(let i=0;i<k;i++){
      const a=tau*i/k
      let r=1,light=1
      if(texture==='rib'){
        const rib=Math.cos(a*12)
        r+=rib*.041
        light+=rib*.31
      }else if(texture==='curl'){
        const pip=Math.cos(a*11+j*.57)*Math.sin(j*1.91)
        r+=pip*.117
        light+=pip*.36
      }else if(texture==='pile'){
        const seed=Math.sin(a*7.532+j*61.37)*43758.5453
        const tuft=seed-Math.floor(seed)
        r+=tuft*.151
        light+=tuft*.96-.42
      }
      v.copy(p).addScaledVector(axis,r*radius*Math.cos(a)).addScaledVector(side,r*radius*thickness*Math.sin(a))
      positions.push(v.x,v.y,v.z)
      colors.push(color.r*light,color.g*light,color.b*light)
      if(j===n)continue
      const q=j*k+i,u=j*k+(i+1)%k
      indices.push(q,u,q+k,q+k,u,u+k)
    }
  }
  for(let j=1;j<k-1;j++)indices.push(0,j+1,j,n*k,n*k+j,n*k+j+1)
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
