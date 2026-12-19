// Standalone browser study. Register landscapeSource() with Vite at build time.
import {surroundings} from 'virtual:park-valley'
import {kit} from 'virtual:park-kit'
import {arrival} from '../../../../art-source/shelf-atlas/display-lab/floor/arrival.js'
import {STEP} from '../../../../art-source/shelf-atlas/display-lab/floor/curve.js'
import {windows} from '../../../../art-source/shelf-atlas/display-lab/floor/windows.js'
import {lunaCrest} from '../../../../art-source/shelf-atlas/display-lab/floor/luna-crest.js'
import {lunaLine} from '../../../../art-source/shelf-atlas/display-lab/floor/luna-line.js'

// Keep the surveyed triangles and instance matrices at full precision.
// Half floats preserve highlights above 1.0 in Claude's baked gradients.
function pack(T,root){
  const seen=new Set()
  root.traverse(mesh=>{
    if(!mesh.isMesh || mesh.material.map || seen.has(mesh.geometry))return
    const g=mesh.geometry
    seen.add(g)
    g.deleteAttribute('uv')
    for(const key of ['color','normal']){
      const attr=g.getAttribute(key)
      if(!attr?.isBufferAttribute || !(attr.array instanceof Float32Array))continue
      const half=Uint16Array.from(attr.array,T.DataUtils.toHalfFloat)
      g.setAttribute(key,new T.Float16BufferAttribute(half,attr.itemSize))
    }
  })
}

// Claude’s warped PlaneGeometry is a rectilinear grid. Locate the cell
// with two binary searches and follow the actual b–d triangle diagonal.
export function groundAt(scene){
  const geo=scene.getObjectByName('Valley and mountain').geometry
  const p=geo.attributes.position
  const {widthSegments:nx,heightSegments:nz}=geo.parameters,stride=nx+1
  function cell(n,get,t){
    let lo=0,hi=n
    while(hi-lo>1){
      const mid=(lo+hi)>>1
      if(get(mid)<=t)lo=mid
      else hi=mid
    }
    return lo
  }
  const X=i=>p.getX(i),Z=j=>p.getZ(j*stride)
  return (x,z)=>{
    const i=cell(nx,X,x),j=cell(nz,Z,z)
    const u=(x-X(i))/(X(i+1)-X(i)),v=(z-Z(j))/(Z(j+1)-Z(j))
    const a=i+j*stride,b=a+stride,c=b+1,d=a+1
    return u+v<=1?p.getY(a)*(1-u-v)+p.getY(b)*v+p.getY(d)*u
      :p.getY(c)*(u+v-1)+p.getY(b)*(1-u)+p.getY(d)*(1-v)
  }
}

// Study only. Scatter used analytic heights. Extend each foot into the
// rendered triangles, keeping its upper endpoint and every crown in place.
function plantFeet(T,valley){
  const ground=groundAt(valley),m=new T.Matrix4()
  for(const name of ['Tree trunks','Flower and lollipop stems','Toadstool stalks']){
    const mesh=valley.getObjectByName(name),p=mesh.geometry.attributes.position
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      const e=m.elements
      let gap=e[13]-ground(e[12],e[14])
      for(let k=0;k<p.count;k++)if(p.getY(k)===0){
        const foot=new T.Vector3().fromBufferAttribute(p,k).applyMatrix4(m)
        gap=Math.max(gap,foot.y-ground(foot.x,foot.z))
      }
      const extra=Math.max(0,gap+.1)
      e[13]-=extra
      e[5]+=extra
      mesh.setMatrixAt(i,m)
    }
    mesh.instanceMatrix.needsUpdate=true
    mesh.computeBoundingSphere()
  }
}

// Study-only repair. Conifers and their trunks roll independent heights in
// 8029539f. Extend the final run of trunks into the lower cones after the
// scatter pass. This preserves every random draw, root and canopy position.
function joinFirs(T,valley){
  const trunks=valley.getObjectByName('Tree trunks')
  const firs=valley.getObjectByName('Conifers')
  const trunk=new T.Matrix4(),cone=new T.Matrix4()
  for(let i=0;i<firs.count;i++){
    const j=trunks.count-firs.count+i
    trunks.getMatrixAt(j,trunk)
    firs.getMatrixAt(i,cone)
    // Both meshes start from the same root. The bottom cone begins at 0.50.
    trunk.elements[5]=Math.max(trunk.elements[5],.60*cone.elements[5])
    trunks.setMatrixAt(j,trunk)
  }
  trunks.instanceMatrix.needsUpdate=true
  trunks.computeBoundingSphere()
}

// Study-only backdrop. The exterior viewer omits the shop interior. Recess
// a dark arcade behind the real glazing to keep the meadow out of the windows.
function backdrop({box,ball}){
  box(0,1.5*STEP,4.1,60,3*STEP,.1,'#20153d')
  for(let i=0;i<3;i++){
    const y=i*STEP
    box(0,y-.06,2,60,.12,4,i?'#39224e':'#d89465')
    box(0,y+STEP-.36,2,60,.6,4,'#39224e')
    box(0,y+STEP-.8,3.9,60,.08,.1,'#dc764a')
    for(let col=-19.8;col<=20;col+=4.4){
      box(col,y+2.5,3,.33,5,.28,'#4e345d')
      for(let j=-2;j<=2;j++)ball(col+j*.85,y+3.65,2.7,.12,'#ffc880')
    }
  }
  box(0,.005,2,5.54,.01,4,'#105563')
}

// Keep lettering local and reuse repeated plates such as the cart signs.
function lettering(T,group){
  const signs=new Map()
  return (text,x,y,z,yaw,w,h,bg,fg)=>{
    const key=[text,w,h,bg,fg].join('|')
    if(!signs.has(key)){
      const canvas=document.createElement('canvas')
      canvas.height=96
      canvas.width=Math.ceil(96*w/h)
      const ctx=canvas.getContext('2d')
      ctx.fillStyle=bg
      ctx.fillRect(0,0,canvas.width,96)
      ctx.font='900 66px sans-serif'
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.fillStyle=fg
      ctx.fillText(text,canvas.width/2,51,canvas.width*.92)
      const map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      signs.set(key,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map})))
    }
    const plate=signs.get(key).clone()
    plate.position.set(x,y,z)
    plate.rotation.y=yaw
    group.add(plate)
  }
}

// Add lights separately and keep the camera far plane beyond the 470 m dome.
// The returned callback accepts elapsed seconds. A still frame needs no tick.
export function makeLandscape(T,scene){
  scene.fog=new T.FogExp2(0x6e5283,.0045)
  const valley=surroundings(scene)
  joinFirs(T,valley)
  plantFeet(T,valley)
  pack(T,valley)
  const court=new T.Group()
  court.name='Luna forecourt'
  scene.add(court)
  const parts=kit(court)
  windows(court,parts)
  backdrop(parts)
  arrival({...parts,solid(){},label:lettering(T,court)})
  parts.build()
  court.add(lunaCrest())
  pack(T,court)
  return lunaLine(scene)
}
