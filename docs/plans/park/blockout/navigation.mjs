import {rooms,byID,levels,floors,service,platforms,lifted} from './plan.mjs'
import {solids} from './kit.mjs'
export const spot=r=>{
  const [x,z,p]=({
    S9:[0,7.65,.32],S6:[35,12.8,.17],DIN:[35,80,.08],S1:[-30,-1,.12],S3:[-35,35,.17],DOCK:[-81,77,.2],
    TUBE:[-71,57,.04],RAIL:[0,-11,.1],SKY:[0,96,.12],TREE:[0,58,.12],
    LOCK:[-95,15,.09],DUG:[-70,7,.12],WC:[35,-4,.1],HELP:[14,1,.1]
  })[r.id]||[r.x,r.z-10.3,.145]
  return {x,z,l:r.level,p,yaw:r.id==='TUBE'?Math.PI/2:r.id==='RAIL'?Math.PI:0}
}
export function canWalk(l,x,z,r=.39){
  if(l===3)return (x>=-74+r&&x<=27-r&&Math.abs(z-57)<3.88-r)||(Math.abs(x+71)<3.9-r&&z>=26+r&&z<=57)
  if(l===0){
    if(x< -108+r||x>48-r||z< -15.8+r||z>107-r)return false
    if(x< -48&&z<0&&x< -92)return false
  }else{
    if(x< -48+r||x>48-r||z<r||z>(l===1?100.8:62.8)-r)return false
    if(Math.abs(x)<13+r&&z>13-r&&z<42+r)return false
  }
  return !solids.some(([deck,a,b,c,d])=>deck===l&&x>a-r&&x<b+r&&z>c-r&&z<d+r)
}
export function near(pos){
  const {x,z,l}=pos
  const close=(a,b,d=2.52)=>Math.hypot(a-x,b-z)<d
  if(l!==3&&lifted.some(([a,b])=>close(a,b)))return 'lift'
  if(service.some(([a,b],i)=>(i>1||l===0||l===3)&&close(a,b)))return 'freight'
  if(l!==3&&close(0,byID[platforms[l]].z,9.5))return 'train'
  if(l===0&&(close(-12,89,9.27)||close(-71,36,9)))return 'play'
  return ''
}
export function nearest(pos){
  const dist=r=>Math.hypot(r.z-pos.z,r.x-pos.x)
  return rooms.filter(r=>r.level===pos.l).sort((a,b)=>dist(a)-dist(b))[0]
}
export function svg(l,pos){
  // World x increases east. North appears at the top of the plan.
  const left=l===0?-110:l===3?-80:-51,right=l===3?34:51
  const hi=l===2?68:l===3?67:111,lo=l===0?-18:l===3?20:-2
  const X=x=>(x-left)*7,Y=z=>(hi-z)*7
  const rect=(x,z,w,d,fill,stroke='#7e78aa')=>'<rect x="'+X(x-w/2)+'" y="'+Y(z+d/2)+'" width="'+w*7+'" height="'+d*7+'" rx="5" fill="'+fill+'" stroke="'+stroke+'"/>'
  const text=(x,z,s,c='#fff6de',size=13)=>'<text text-anchor="middle" font-size="'+size+'" fill="'+c+'" font-weight="700" x="'+X(x)+'" y="'+Y(z)+'">'+s.replaceAll('&','&amp;')+'</text>'
  let html='<svg id="map" viewBox="0 0 '+(right-left)*7+' '+(hi-lo)*7+'">'
  if(l!==3){
    const end=l===2?63:l===1?101:108
    html+=rect(0,end/2,96,end,'#25283f')
    if(l===0)html+=rect(-79,54,62,108,'#193647')+rect(-48,-8,123,16,'#333653')
    else html+=rect(0,27.5,26,29,'#13152b')+text(0,27,'Spring void')
    for(const [x,z] of lifted)html+=rect(x,z,5,4,'#894d96')+text(x,z-.7,'Lift')
  }else html+=rect(-24,57,104,8,'#284956')+rect(-71,41,8,31,'#284956')
  for(const r of rooms.filter(d=>d.level===l&&d.id!=='TUBE')){
    const width=r.id==='DOCK'?44:r.id==='S1'?29:18.5
    const d=r.id==='WC'||r.id==='HELP'?10:13
    html+='<g data-go="'+r.id+'">'+rect(r.x,r.z,width,d,r.base,r.accent)+text(r.x,r.z+1.25,r.id,r.accent,14)+text(r.x,r.z-2,r.name,undefined,12)+'</g>'
  }
  for(const [i,[x,z,id]] of service.entries()){
    if(l===1||l===2){if(i<2)continue}
    html+=rect(x,z,l===3?8:4,3.4,'#1b826c')+text(x,z-.6,l===3?id:'E')
  }
  if(pos.l===l)html+='<circle cx="'+X(pos.x)+'" cy="'+Y(pos.z)+'" r="6" stroke="#111" stroke-width="2" fill="#fff"/>'
  return html+'</svg>'
}
