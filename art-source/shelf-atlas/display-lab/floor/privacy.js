import { BoxGeometry, CircleGeometry, Group, MeshBasicMaterial, Shape, ShapeGeometry } from 'three'
import { bake, part } from './wonder.js'
import { guestStop } from './guest.js'
import { staffStops } from './staff.js'

// Each pair meets at x=0 in its own door frame. The extra two centimetres
// tuck behind the jambs so the seam stays closed from oblique aisle views.
const crew=name=>staffStops.find(p=>p.name===name+' washroom').x
const doors=[
  {name:'Pond',x:guestStop.x,z:4.26,w:.92,h:2.29,paint:0x14677a,trim:0x51dcc3},
  {name:'Sun',x:crew('Sun'),z:4,w:.97,h:2.84,paint:0xb83952,trim:0xff9776},
  {name:'Moon',x:crew('Moon'),z:4,w:.97,h:2.84,paint:0x513389,trim:0xb595ef}
]
const ink=0x241b49, gold=0xffc456, cream=0xfff6ce
const box=new BoxGeometry(), disk=new CircleGeometry(1,32)

// A ribbon of brass ripples under the flowers, sunshine or night sky.
// The same enamel artwork faces the room and the hall.
function makeLeaf({name,w,h,paint,trim},material){
  const g=new Group()
  part(g,box,ink,w/2,h/2,0,w,h,.054)
  const art=new Group()
  g.add(art)
  const bar=(x,y,z,a,b,c)=>part(art,box,c,x,y,z,a,b,.004)
  const oval=(x,y,z,a,b,c,angle=0)=>{part(art,disk,c,x,y,z,a,b,1).rotation.z=angle}
  bar(w/2,h/2,.028,w-.045,h-.086,paint)
  for(const x of [.042,w-.042])bar(x,h/2,.032,.021,h-.135,gold)
  for(const y of [.111,h-.111])bar(w/2,y,.032,w-.079,.024,gold)
  const wave=u=>.71+.115*Math.cos(u*Math.PI*1.56)
  for(const [offset,thickness,color] of [[0,.046,gold],[-.145,.086,trim],[-.259,.018,cream]]){
    const ribbon=new Shape()
    for(let j=0;j<=32;j++){
      const u=j/32
      if(!j)ribbon.moveTo(0,wave(0)+offset)
      else ribbon.lineTo(u*w,wave(u)+offset)
    }
    for(let j=32;j>=0;j--)ribbon.lineTo(j*w/32,wave(j/32)+offset-thickness)
    part(art,new ShapeGeometry(ribbon),color,0,0,.036)
  }
  const x=w*.53,y=h*.585
  for(const [dx,dy,r] of [[-.264,.294,.065],[.24,.414,.044],[-.178,-.354,.051],[.255,-.295,.038]]){
    oval(x+dx,y+dy,.039,r*.29,r,cream)
    oval(x+dx,y+dy,.04,r,r*.23,cream)
  }
  if(name==='Pond'){
    oval(x,y-.147,.044,.258,.061,trim)
    for(const k of [-1,1]){
      oval(x+.131*k,y-.035,.046,.079,.178,0xff83b0,-k*.83)
      oval(x+.071*k,y+.045,.048,.073,.168,cream,-k*.36)
    }
    oval(x,y+.051,.05,.067,.189,0xffb1c6)
    oval(x,y-.102,.052,.131,.048,gold)
  }else if(name==='Sun'){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      oval(x+.24*Math.cos(a),y+.24*Math.sin(a),.044,.06,.023,gold,a)
    }
    oval(x,y,.046,.158,.158,gold)
    oval(x,y,.048,.111,.111,cream)
  }else{
    oval(x,y,.044,.232,.232,gold)
    oval(x+.084,y+.065,.046,.203,.203,paint)
    oval(x+.126,y+.09,.048,.019,.09,cream)
    oval(x+.126,y+.09,.05,.074,.015,cream)
  }
  for(let i=0;i<5;i++)oval(w*.5,h-.23-i*.081,.039,.017,.017,trim)
  const back=art.clone()
  // Three's clone omits the shop palette IDs consumed by bake().
  back.children.forEach((child,i)=>{child.tint=art.children[i].tint; child.geometry=art.children[i].geometry})
  back.rotation.y=Math.PI
  back.position.x=w
  g.add(back)
  return bake(g,material)
}

export function addPrivacy(scene){
  const material=new MeshBasicMaterial({vertexColors:true})
  const pairs=doors.map(door=>{
    const frame=new Group()
    frame.name=door.name+' privacy doors'
    frame.position.set(door.x,0,door.z)
    const right=makeLeaf(door,material),left=right.clone()
    left.scale.x=-1
    frame.add(left,right)
    scene.add(frame)
    return {door,left,right}
  })
  // No frame lag or collision solids. Even a jump directly to the threshold
  // opens the full passage before drawing. Keep the crew cross aisle private.
  return function update(p){
    for(const {door,left,right} of pairs){
      const reach=Math.max(Math.abs(p.z-door.z),Math.abs(p.x-door.x)-.31)
      const t=(p.y??0)>3.3 ? 0 : Math.max(0,Math.min(1,(1.1-reach)/.6))
      const shift=door.w*t*t*(3-2*t)
      left.position.x=-shift
      right.position.x=shift
    }
  }
}
