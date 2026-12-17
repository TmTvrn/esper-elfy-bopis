// Folded cards, shared artwork and individual stock layers. Local
// millimetres for each product, world metres for its place on the peg.
import {
  CylinderGeometry,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,MeshPhongMaterial,
  Path,PlaneGeometry,Shape,ShapeGeometry,SRGBColorSpace,TextureLoader
} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {box,disc,merge,steel} from './gearbench-parts.js'

const {PI}=Math
export function artLayer(group,url,stamps,[width,height]){
  const paint=new MeshBasicMaterial({alphaTest:.37}),inventory=new Map()
  if(typeof document!=='undefined'){
    paint.visible=false
    new TextureLoader().load(url.href,t=>{
      t.colorSpace=SRGBColorSpace
      t.anisotropy=8
      paint.map=t
      paint.visible=paint.needsUpdate=true
    })
  }
  function uv([x,y,w,h],u,v){
    return [(x+w*u)/width,1-(y+(1-v)*h)/height]
  }
  function badge(key,w,h){
    const g=new PlaneGeometry(w,h),t=g.attributes.uv
    for(let i=0;i<t.count;i++)t.setXY(i,...uv(stamps[key],t.getX(i),t.getY(i)))
    const layer=new Mesh(g,paint)
    layer.name=key+' badge'
    return layer
  }
  function card(pack,ox,oy){
    const {w,h,d,slot,window}=pack
    const plate=mergeGeometries(['front','back'].map(side=>{
      const [x,y,a,b]=pack[side],face=[ox+x/2,oy+y/2,a/2,b/2]
      const s=die(new Shape(),pack,[0,0,w,h],9)
      s.holes.push(die(new Path(),pack,slot,5))
      if(window&&side==='front')s.holes.push(die(new Path(),pack,window,8))
      const g=new ShapeGeometry(s,4),p=g.attributes.position,t=g.attributes.uv
      for(let j=0;j<t.count;j++)
        t.setXY(j,...uv(face,.5+p.getX(j)/w,p.getY(j)/h))
      g.translate(0,0,d/2)
      if(side==='back')g.rotateY(PI)
      return g
    }))
    return new Mesh(plate,paint)
  }
  const light=new CylinderGeometry(.0065,.0065,.003,9).rotateX(PI/2)
  function stock({id,copies,color,name},parts,u,y,z){
    const meshes=[],pose=new Matrix4().makeScale(.001,.001,.001)
    function layer(source,key){
      const mesh=new InstancedMesh(source.geometry,source.material,copies.length)
      mesh.name=name+' '+key
      group.add(mesh)
      meshes.push(mesh)
      return mesh
    }
    for(const [key,source] of Object.entries(parts)){
      const mesh=layer(source,key)
      for(const [i,p] of copies.entries())mesh.setMatrixAt(i,pose.setPosition(...p))
    }
    const dots=layer(new Mesh(light,new MeshBasicMaterial({color})),'count')
    for(let i=0;i<copies.length;i++)
      dots.setMatrixAt(i,pose.makeTranslation(u+(i-(copies.length-1)/2)*.023,y,z))
    inventory.set(id,n=>{for(const mesh of meshes)mesh.count=n})
  }
  return {badge,card,uv,paint,stock,show:(id,n)=>inventory.get(id)(n)}
}
export function die(s,pack,[x,y,w,h],r){
  const l=x-pack.w/2,b=pack.h-y-h,t=b+h,a=l+w
  s.moveTo(l+r,b)
  s.lineTo(a-r,b);s.absarc(a-r,b+r,r,-PI/2,0)
  s.lineTo(a,t-r);s.absarc(a-r,t-r,r,0,PI/2)
  s.lineTo(l+r,t);s.absarc(l+r,t-r,r,PI/2,PI)
  s.lineTo(l,b+r);s.absarc(l+r,b+r,r,PI,PI*1.5)
  s.closePath()
  return s
}
export function film(pack){
  const g=new ShapeGeometry(die(new Shape(),pack,pack.window,8),4)
  g.translate(0,0,pack.d/2-.12)
  return new Mesh(g,new MeshPhongMaterial({transparent:true,depthWrite:false,
    color:0xb1e8ff,opacity:.071,shininess:89,specular:0xf2ffff}))
}
export function rim({w,h,d},c){
  const g=new Group()
  for(const k of [-1,1]){
    box(g,c,k*(w/2-1.6),h/2,0,3,h-10,d-.2)
    box(g,c,0,h/2+k*(h/2-1.6),0,w-10,3,d-.2)
  }
  return g
}
export function hooks(pack,back,tip){
  const g=new Group()
  for(const [u] of pack.copies.slice(0,pack.cols)){
    disc(g,steel,u,pack.peg,(tip+back)/2,.0048,tip-back)
    disc(g,steel,u,pack.peg,tip,.007,.006)
  }
  return merge(pack.name+' pegs',g)
}
