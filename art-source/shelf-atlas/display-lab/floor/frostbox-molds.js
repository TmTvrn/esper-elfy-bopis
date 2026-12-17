import {
  BoxGeometry,BufferGeometry,CylinderGeometry,ExtrudeGeometry,Float32BufferAttribute,
  Group,Shape,SphereGeometry,Vector3
} from 'three'
import {part} from './wonder.js'
import {deck,popLanes,pops} from './frostbox-feature.js'

const {cos,sin,PI}=Math
const bar=new CylinderGeometry(1,1,1,16),cube=new BoxGeometry()
const paper=0xfff5ed,cream=0xffbadc,night=0x171224

export function paintFrozen(c,p){
  c.textAlign='center'
  if(p===pops){
    c.fillStyle='#14101d'
    c.fillRect(0,0,384,300)
    c.fillStyle='#ffeccc'
    c.font='bold 66px sans-serif'
    c.fillText('PRISMELT',192,142,343)
    c.font='52px serif'
    c.fillText('Twin ice',192,228,323)
    for(const y of [18,282])c.fillRect(0,y,384,6)
    return
  }
  c.fillStyle='#fff5ed'
  c.fillRect(0,0,384,300)
  const outline=new Path2D('M121 -12 Q127 25 102 97 C80 156 127 157 145 144 Q159 134 175 151 Q194 171 216 148 C233 130 257 165 277 145 Q295 130 282 97 Q259 37 265 -12')
  c.fillStyle='#fffefe'
  c.fill(outline)
  c.lineWidth=7
  c.strokeStyle='#311231'
  c.stroke(outline)
  c.fillStyle='#1c0924'
  for(const [x,y] of [[167,34],[217,34],[192,59]]){
    c.beginPath()
    c.arc(x,y,8.6,0,Math.PI*2)
    c.fill()
  }
  c.font='900 58px sans-serif'
  c.fillText('Ghost',192,215,281)
  c.fillText('Cream',192,270,273)
}

// A twisted, fluted cone. Each ring narrows independently and the center
// bends back into the last turn. Close both ends with fans, no seam.
function confection(){
  const points=[],indices=[],steps=67,sides=26
  for(let j=0;j<=steps;j++){
    const t=j/steps,a=t*t*PI*2.17
    const r=.0695*(1-t*.989)**.59
    for(let k=0;k<sides;k++){
      const phi=k*2*PI/sides,rib=3*phi-2*PI*(5.34*t+.13*t*t)
      const w=r*(1+.082*cos(rib)-.031*cos(2*rib))
      points.push(w*sin(phi)+.012*t**3*sin(a),t*.139,w*cos(phi)+.012*t**3*cos(a))
      if(!j)continue
      const b=j*sides+k,c=j*sides+(k+1)%sides
      indices.push(b-sides,c-sides,b,b,c-sides,c)
    }
  }
  for(let k=1;k<sides-1;k++){
    const end=steps*sides
    indices.push(0,k+1,k,end,end+k,end+k+1)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
const frosting=confection()
function candyStar(){
  const star=new Shape()
  for(let k=0;k<10;k++){
    const r=k%2?.009:.018,a=k*PI/5
    star[k?'lineTo':'moveTo'](r*sin(a),r*cos(a))
  }
  star.closePath()
  return new ExtrudeGeometry(star,{depth:.006,bevelEnabled:true,bevelThickness:.0015,
    bevelSize:.001,bevelSegments:1}).translate(0,0,-.003)
}
const sparkle=candyStar()
export function swirl(body,color=cream){
  part(body,frosting,color,0,0,0)
  part(body,sparkle,0xffedbc,.006,.139,.01)
  part(body,sparkle,0xf057b7,.006,.139,.013,.7)
}
export function cup(body){
  part(body,new CylinderGeometry(.07,.053,.128,24),paper,0,.064,0)
  const label=new CylinderGeometry(.0708,.0538,.128,24,1,true,-1.34,2.68)
  part(body,label,0xffffff,0,.064,0).panel=1
  part(body,bar,0xb56891,0,.003,0,.054,.006,.054)
  part(body,bar,paper,0,.129,0,.075,.009,.075)
  part(body,bar,0xffdae8,0,.133,0,.073,.004,.073)
}

// Prismelt has a blue foot and a rose tip with a scalloped bite.
// Match the faceted ice against the cut glass marker above the rail.
function prismelt(){
  const body=new Group()
  const wood=0xffcb86
  part(body,cube,wood,0,.053,0,.034,.095,.019)
  part(body,new SphereGeometry(1,12,6),wood,0,.011,0,.017,.011,.0095)
  const mold=new Shape()
  mold.moveTo(-.065,.086)
  mold.lineTo(-.065,.24)
  mold.lineTo(0,.301)
  for(const [x,y] of [[.019,.281],[.032,.263],[.049,.244],[.065,.236]]){
    mold.quadraticCurveTo(x-.018,y+.001,x,y)
  }
  mold.lineTo(.065,.086)
  mold.closePath()
  const crystal=new ExtrudeGeometry(mold,{depth:.055,curveSegments:5,
    bevelThickness:.005,bevelSize:.004,bevelSegments:1}).translate(0,0,-.0275)
  const v=crystal.attributes.position,colors=[]
  const pink=new Vector3(.99,.19,.43),blue=new Vector3(.1,.648,1),color=new Vector3()
  for(let k=0;k<v.count;k++){
    const f=Math.min(1,Math.max(0,(v.getY(k)-.142)/.083))
    color.copy(blue).lerp(pink,f)
    if(Math.abs(v.getZ(k))<.032)color.lerp(new Vector3(1,1,1),.43)
    colors.push(...color.toArray())
  }
  crystal.setAttribute('color',new Float32BufferAttribute(colors,3))
  part(body,crystal,null,0,0,0)
  for(const x of [-.042,.042])part(body,cube,0xffede6,x,.167,.0328,.004,.152,.0015)
  part(body,cube,night,0,.157,0,.143,.07,.071)
  part(body,new BoxGeometry(.14,.069,.002),0xffffff,0,.157,.0361).panel=0
  return body
}
export function sellFrozen(p){
  if(p===pops)return {body:prismelt(),positions:popLanes.map(z=>[p.u,deck,z])}
  const body=new Group()
  cup(body)
  const top=new Group()
  swirl(top)
  top.position.y=.135
  body.add(top)
  return {body,positions:[.831,.669].map(z=>[p.u,deck,z])}
}
