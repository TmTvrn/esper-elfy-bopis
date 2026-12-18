// Six fitted package panels. Cut the printed face itself where specified,
// so the sample in its tray remains visible from above or beside the box.
import {Mesh,Path,PlaneGeometry,Shape,ShapeGeometry} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {die} from './peg-display.js'

const {PI}=Math
export function carton(p,{paint,uv},moved={}){
  const {w,h,d,ox,oy=0}=p
  const skins=[]
  for(const [side,width,height,z,rx,ry] of [
    ['front',w,h,d/2,0,0],['back',w,h,d/2,0,PI],
    ['right',d,h,w/2,0,PI/2],['left',d,h,w/2,0,-PI/2],
    ['top',w,d,h/2,-PI/2,0],['bottom',w,d,h/2,PI/2,0]
  ]){
    const [x,y,a,b]=p[side],rect=moved[side]??[ox+x/2,oy+y/2,a/2,b/2]
    let g
    if(side==='front'&&p.window){
      const s=new Shape()
      s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath()
      s.holes.push(die(new Path(),p,p.window,8))
      g=new ShapeGeometry(s,4).translate(0,-h/2,0)
    }else g=new PlaneGeometry(width,height)
    const t=g.attributes.uv,v=g.attributes.position
    for(let i=0;i<v.count;i++)t.setXY(i,...uv(rect,.5+v.getX(i)/width,.5+v.getY(i)/height))
    skins.push(g.translate(0,0,z).rotateX(rx).rotateY(ry).translate(0,h/2,0))
  }
  return new Mesh(mergeGeometries(skins),paint)
}
