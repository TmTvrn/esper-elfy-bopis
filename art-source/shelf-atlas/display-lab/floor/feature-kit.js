// Local +Z points out of the counter. The same transform places printed
// fronts, stock, scenery and the footprint.
import { STEP } from './levels.js'

export function featureKit({fixture,source,solid,details,accents},{x,z,level,ry,dept,name,width=3.8,baseY=0,reverse}){
  const parts=[],y=level*STEP+baseY
  const c=Math.cos(ry),s=Math.sin(ry)
  const stock=fixture(dept,x,z,level,ry,name)
  const point=(u,h,v,a=0)=>({x:x+u*c+v*s,y:y+h,z:z-u*s+v*c,ry:ry+a})
  const display=level+'/'+x+'/'+z
  const logo=(key,u,h,v,w,H,a=0)=>accents.push({logo:key,display,...point(u,h,v,a),w,h:H})
  const figure=(model,u,h,v,size,a=0,motion)=>accents.push({
    model,motion,display,...point(u,h,v,a),size,reverse:reverse&&Math.cos(a)<0?reverse:undefined
  })
  const marbles=(path,diameter,colors)=>accents.push({marbles:path.map(p=>point(...p)),diameter,colors,ry})
  const rotor=(type,u,h,v,radius,speed)=>accents.push({rotor:type,display,...point(u,h,v),radius,speed})
  const put=(type,u,h,v,w,H,d,tint,rx=0,a=0,rz=0)=>{
    const p=point(u,h,v,a)
    parts.push([type,p.x,p.y,p.z,w,H,d,tint,rx,p.ry,rz])
  }
  const box=(...p)=>put('box',...p)
  const ball=(u,h,v,d,tint)=>put('bulb',u,h,v,d,d,d,tint)
  const label=(text,u,h,v,a,w,H,bg,fg)=>stock.label(text,u,baseY+h-H/2,v,w,H,bg,fg,a)
  function art(id,u,h,v,a,w,H){
    const p=source(id)
    if(!p) throw new Error('Missing '+name+' print '+id)
    stock.face(u,baseY+h-H/2-.012,v,w,H,.009,a,'kit',{...p,w,h:H})
  }
  function foot(u,v,w,d,height=3){
    const p=point(u,0,v)
    const W=(w*Math.abs(c)+d*Math.abs(s))/2,D=(d*Math.abs(c)+w*Math.abs(s))/2
    solid(name,p.x-W,p.x+W,p.z-D,p.z+D,y,y+height)
  }
  details.push(({put})=>{for(const p of parts)put(...p)})
  stock.fixture.radius=width/2+1.5
  return {point,put,box,ball,label,art,foot,logo,figure,rotor,marbles}
}
