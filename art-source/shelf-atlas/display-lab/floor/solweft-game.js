// Solweft's sunrise is stitched across two separate covers. Walk in front
// of the Glowcurl wheel to line up its three gilt inlays and light the seed.
import {
  BoxGeometry,CylinderGeometry,ExtrudeGeometry,Group,MeshPhongMaterial,
  Shape,SphereGeometry,TorusGeometry
} from 'three'
import {part,strut,bake} from './wonder.js'
import {nook} from './solweft.js'

const {PI,sin,cos,abs}=Math
const cedar=0x99422e,copper=0xe47745,brass=0xffb759
const clay=0xc94626,cream=0xffedc7,sun=0xffa125,lemon=0xffe579
const pine=0x0c3d44,teal=0x127274,mint=0x94ebbb,jade=0x19ae85
const slab=new BoxGeometry(),berry=new SphereGeometry(1,8,5)
const round=new CylinderGeometry(1,1,1,32).rotateX(PI/2)
const wire=new TorusGeometry(1,.027,6,32)
const ball=(g,c,u,y,v,r,h=r,d=r)=>part(g,berry,c,u,y,v,r,h,d)
const block=(g,c,u,y,v,w,h,d)=>part(g,slab,c,u,y,v,w,h,d)
function outline(shape,depth=.005,bevel=.002){
  return new ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,
    bevelSegments:2,curveSegments:6})
}
function soft(w,h,d,r){
  const shape=new Shape()
  shape.moveTo(-w/2+r,-h/2+r)
  shape.lineTo(w/2-r,-h/2+r)
  shape.lineTo(w/2-r,h/2-r)
  shape.lineTo(-w/2+r,h/2-r)
  shape.closePath()
  return outline(shape,d-2*r,r).translate(0,0,r-d/2)
}

function sunrise(g){
  const center=-.56,y=1.353
  const pillow=soft(.516,.519,.214,.049)
  for(const s of [-1,1]){
    const u=center+.269*s
    part(g,pillow,cream,u,y,.051)
    for(let k=0;k<11;k++)for(const side of [-1,1]){
      block(g,brass,u+(k-5)*.039,y+side*.202,.159,.023,.006,.007)
    }
  }
  const disc=new Shape()
  disc.absarc(0,0,.158,PI/2,PI*1.5)
  disc.closePath()
  part(g,outline(disc),sun,center-.061,y+.018,.162)
  for(let k=-3;k<=3;k++){
    const a=k*.381
    ball(g,brass,center-.061-.194*cos(a),y+.018+.194*sin(a),.163,.017,.009,.005).rotation.z=-a
  }
  const left=new Shape()
  left.moveTo(-.45,-.026)
  left.quadraticCurveTo(-.252,-.167,-.061,-.135)
  left.lineTo(-.061,-.19)
  left.quadraticCurveTo(-.251,-.215,-.45,-.026)
  part(g,outline(left),clay,center,y,.172)
  // Six raised strokes sweep up out of the seam, leaving linen between
  // the outer tips. Repeat the same six ribs down the throw.
  for(let k=0;k<6;k++){
    const plume=new Shape()
    plume.moveTo(.062,-.183)
    plume.quadraticCurveTo(.133+.031*k,-.099-.022*k,.45-.011*k,.177-.063*k)
    plume.quadraticCurveTo(.152+.03*k,-.051-.021*k,.062,-.132)
    part(g,outline(plume),k%2?clay:copper,center,y,.173+.003*k)
  }
}

function chair(g){
  const u=-.56
  for(const s of [-1,1]){
    for(const v of [-.192,.44]){
      strut(g,[u+s*.643,.56,v],[u+s*.518,.913,v],.049,cedar)
      ball(g,brass,u+s*.643,.588,v,.056,.039,.056)
    }
    part(g,soft(.214,.397,.902,.073),teal,u+s*.682,1.014,.085)
    part(g,soft(.23,.134,.886,.055),pine,u+s*.682,1.195,.095)
  }
  part(g,soft(1.37,.236,.93,.076),pine,u,.854,.081)
  part(g,soft(1.208,.195,.855,.067),jade,u,.999,.128)
  part(g,soft(1.43,.752,.262,.09),pine,u,1.259,-.203)
  for(let i=-4;i<=4;i++){
    const a=i*.26
    ball(g,i%2?teal:pine,u+.516*sin(a),1.245+.316*cos(a),-.286,.176,.363,.141).rotation.z=-a
    ball(g,i%2?brass:cream,u+.69*sin(a),1.225+.73*cos(a),-.424,.019)
  }
  sunrise(g)
  // Blanket folds over the roll. Each cord continues below the hem.
  const side=u-.697
  block(g,clay,side,1.271,.379,.372,.042,.382)
  block(g,clay,side,.996,.548,.372,.559,.043)
  block(g,copper,side,.761,.571,.369,.055,.008)
  for(let k=0;k<6;k++){
    const dx=k-2.5
    const a=[side+dx*.042,1.294,.191],b=[side+dx*.028,1.294,.572]
    const c=[side+dx*.028,1.159,.575],d=[side+dx*.055,.697,.575]
    for(const [start,end] of [[a,b],[b,c],[c,d]])strut(g,start,end,.009,cream)
    ball(g,cream,d[0],.68,.575,.017,.038,.018)
    ball(g,sun,d[0],.718,.578,.012)
  }
  // Nested amber shell lantern suspended from a bent copper reading arm.
  const lamp=-1.444
  strut(g,[lamp,.552,-.18],[lamp,1.993,-.18],.019,brass)
  strut(g,[lamp,1.993,-.18],[lamp,1.993,.112],.019,brass)
  strut(g,[lamp,1.993,.112],[lamp,1.893,.112],.009,brass)
  for(const [r,h,c] of [[.153,.194,copper],[.113,.156,sun]]){
    part(g,wire,c,lamp,1.713,.112,r,h,.23)
  }
  ball(g,lemon,lamp,1.683,.112,.063,.115,.073)
  ball(g,cream,lamp,1.692,.165,.037,.065,.039)
  for(const s of [-1,1])ball(g,brass,lamp,1.713+s*.19,.112,.055,.026,.055)
}

// A spiral ridge runs across the concentric wooden tracks. Each end is
// cut at the same radius and angle as the start of the following ring.
function dial(g,k){
  const r=.133+.119*k
  part(g,round,[0x145664,0x154f48,pine][k],0,0,-.024*k,r+.119,r+.119,.048)
  part(g,wire,brass,0,0,.025-.024*k,r+.113,r+.113,.237)
  const n=7+4*k
  for(let i=0;i<n;i++){
    const angle=2*PI*i/n+k*.62
    ball(g,i%2?jade:mint,(r+.056)*sin(angle),(r+.056)*cos(angle),
      .031-.024*k,.031,.057,.016).rotation.z=.62-angle
  }
  let prev
  for(let j=0;j<=11;j++){
    const t=k+j/11,a=t*2.52,r=.133+.119*t
    const point=[r*sin(a),r*cos(a),.067-.024*k]
    if(prev)strut(g,prev,point,.012,lemon)
    prev=point
  }
  const t=2.52*(k+.5)
  ball(g,sun,(r+.059)*sin(t),(r+.059)*cos(t),.069-.024*k,.031,.031,.034)
}

export function solweftGame({scene,track,player,reduced}){
  const material=new MeshPhongMaterial({vertexColors:true,shininess:8,specular:0x282037})
  const group=new Group()
  group.name='Solweft • Glowcurl'
  group.position.set(nook.x,0,nook.z)
  group.rotation.y=PI
  const mount=(draw,u=0,y=0,v=0)=>{
    const g=new Group()
    draw(g)
    const o=bake(g,material)
    o.position.set(u,y,v)
    group.add(o)
    return o
  }
  mount(g=>{
    chair(g)
    for(const s of [-1,1]){
      strut(g,[1+s*.22,.983,-.197],[1+s*.236,1.173,-.204],.034,brass)
    }
    strut(g,[1,1.57,-.49],[1,1.57,-.154],.066,cedar)
    part(g,round,copper,1,1.57,-.196,.548,.548,.108)
    part(g,round,brass,1,1.57,-.134,.53,.53,.029)
  })
  const rings=[0,1,2].map(k=>mount(g=>dial(g,k),1,1.57,-.063))
  const seed=mount(g=>{
    ball(g,sun,0,0,0,.124,.124,.061)
    ball(g,lemon,0,0,.033,.086,.086,.042)
    ball(g,cream,-.023,.026,.064,.034,.034,.021)
  },1,1.57,-.011)
  scene.add(group)
  track(group,16,.1)
  return ()=>{
    if(reduced||!group.visible)return
    const dz=nook.z-player.z,dx=nook.x-1-player.x
    const reach=Math.max(0,Math.min(1,3.74-dz,(dz-.24)*2,3-abs(dx),1-player.y))
    const offset=Math.sign(dx)*Math.min(1,Math.max(0,abs(dx)-.18))*reach
    rings[0].rotation.z=offset*1.71
    rings[1].rotation.z=-offset*1.16
    rings[2].rotation.z=offset*.61
    seed.scale.setScalar(1-abs(offset)*.63)
  }
}
