// The Tirri learn the three pitches of Chimepuff's organ. Only the
// shortest pipe is high enough for the child's first string to answer.
import {
  Bone, Box3, BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute,
  Matrix3, MeshBasicMaterial, MeshLambertMaterial, Object3D, OctahedronGeometry, Skeleton,
  SkinnedMesh, Sphere, SphereGeometry, Uint16BufferAttribute, Vector3
} from 'three'
import { duet } from './picnic-family.js'
import { terraceStop } from './terrace.js'

const {sin,cos,PI}=Math
const cycle=8, taps=[.72,1.16,1.6,2.96], pitches=[7,3,10,10]
const strings=['string1','string0','string2'] // The middle pipe and left string are longest.
const seatX=terraceStop.x-2.61

// A sugar note in flight, lit like the eyes. The plum shadow and little
// brass flag keep the note readable from both sides of the window.
function whistle(joint){
  const put=joint('note',[0,0,0])
  put('bulb',0,0,0,.138,.101,.082,'#3b1559',0,0,.39)
  put('rod',.046,.079,0,.042,.176,.043,'#3b1559')
  put('bulb',.085,.147,0,.123,.069,.068,'#3b1559',0,0,-.545)
  for(const s of [-1,1]){
    put('bulb',0,.002,s*.027,.109,.075,.065,'#72ffe9',0,0,.39)
    put('rod',.046,.082,s*.018,.024,.159,.022,'#fff9c9')
    put('bulb',.085,.147,s*.024,.094,.043,.048,'#ffce4a',0,0,-.545)
    put('bulb',-.019,.011,s*.057,.033,.027,.019,'#ffffef')
  }
  for(let i=1;i<=2;i++){
    const spark=joint('spark'+i,[0,0,0])
    spark('gem',0,0,0,.044,.092,.036,'#ffea92')
    spark('gem',0,0,0,.086,.031,.033,'#ffffeb')
  }
}

// Rigid joints let the crystals swing separately from their strings
// without giving each part its own draw. Match hall.js' two finishes,
// including the cool shadow on the underside of every lacquered part.
function players(){
  const shapes={
    box:new BoxGeometry(),gem:new OctahedronGeometry(.5),rod:new CylinderGeometry(.5,.5,1,12),
    bulb:new SphereGeometry(.5,8,5),bead:new SphereGeometry(.5,12,8)
  }
  const pos=[],normals=[],colors=[],weights=[],joints=[],lit=[],unlit=[]
  const o=new Object3D(),normal=new Matrix3(),v=new Vector3(),tint=new Color(),bones={}
  const mesh=new SkinnedMesh(new BufferGeometry(),[
    new MeshLambertMaterial({vertexColors:true}),new MeshBasicMaterial({vertexColors:true})
  ])
  function joint(name,pivot,parent){
    const id=Object.keys(bones).length,bone=bones[name]=new Bone()
    bone.name=name
    bone.position.set(...pivot)
    const mount=bones[parent]??mesh
    bone.position.sub(mount.position)
    mount.add(bone)
    return (type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>{
      o.position.set(x,y,z)
      o.rotation.set(rx,ry,rz,'YXZ')
      o.scale.set(w,h,d)
      o.updateMatrix()
      normal.getNormalMatrix(o.matrix)
      tint.set(c)
      const g=shapes[type],p=g.attributes.position,start=pos.length/3
      const bulb=type==='bulb',indices=bulb?unlit:lit
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(o.matrix).toArray(pos,pos.length)
        v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(normal).toArray(normals,normals.length)
        const t=p.getY(i)+.5
        if(bulb)colors.push(tint.r,tint.g,tint.b)
        else colors.push(tint.r*(.54+.46*t),tint.g*(.50+.49*t),tint.b*(.73+.21*t))
        joints.push(id,0,0,0)
        weights.push(1,0,0,0)
      }
      if(g.index)for(const index of g.index.array)indices.push(index+start)
      else for(let i=0;i<p.count;i++)indices.push(i+start)
    }
  }
  duet(joint)
  whistle(joint)
  const g=mesh.geometry
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new Float32BufferAttribute(normals,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setAttribute('skinIndex',new Uint16BufferAttribute(joints,4))
  g.setAttribute('skinWeight',new Float32BufferAttribute(weights,4))
  g.setIndex(lit.concat(unlit))
  g.addGroup(0,lit.length,0)
  g.addGroup(lit.length,unlit.length,1)
  mesh.name='Tirri duet'
  mesh.bind(new Skeleton(Object.values(bones)))
  mesh.position.set(seatX,terraceStop.y,0)
  // Include the full pitch and roll in the bounds even on a still frame.
  mesh.boundingBox=new Box3(new Vector3(-.91,.89,.31),new Vector3(.86,2.35,1.84))
  mesh.boundingSphere=mesh.boundingBox.getBoundingSphere(new Sphere())
  return {mesh,bones}
}

const clamp=x=>Math.max(0,Math.min(1,x))
const pulse=(t,beat,width)=>Math.abs(t-beat)<width?.5+.5*cos(PI*(t-beat)/width):0

function pose(b,t){
  const strike=pulse(t,taps[0],.164),lift=pulse(t,.387,.293),release=pulse(t,1.029,.277)
  b.mallet.rotation.x=.090*strike-.214*lift-.19*release
  b.mallet.rotation.y=.014*strike
  for(let i=0;i<3;i++){
    const hit=taps[i],bounce=pulse(t,hit+(i?.165:.235),.165)
    b['pipe'+i].scale.y=1-.13*pulse(t,hit,.126)+(i===2?.48:.18)*bounce
    const stone=b[strings[i]]
    stone.scale.setScalar(1+.35*pulse(t,hit+.136,.208))
    stone.rotation.z=.31*sin((t-hit)*31)*pulse(t,hit+.226,.235)
  }
  // Follow the arc, flick the stone forward at the catch and settle back
  // into the same pose. All joint motion uses the pausable store clock.
  const listen=pulse(t,2.48,.68),catchNote=pulse(t,3.194,.332),nod=pulse(t,3.65,.278)
  b.child.rotation.set(-.104*listen-.112*catchNote+.046*nod,
    -.057*listen+.131*catchNote,.065*listen-.226*catchNote-.092*nod,'YXZ')
  b.answer.scale.setScalar(1+.46*pulse(t,3.122,.245))
  b.answer.rotation.z=.48*sin((t-2.96)*23)*pulse(t,3.249,.35)
  b.parent.rotation.set(.041*strike+.066*pulse(t,3.757,.333),
    .071*pulse(t,2.994,1.306),-.052*pulse(t,3.337,1.111),'YXZ')
  for(let i=0;i<3;i++){
    const item=i?b['spark'+i]:b.note
    const f=clamp((t-taps[2]-.083*i)/(taps[3]-taps[2]))
    const rise=sin(PI*f)
    // Drift sideways first so the note rises between their faces.
    const x=-.016-.307*(1-f)**15+.388*f**3
    const y=1.09+.476*f+.495*rise**1.65-.115*pulse(f,.125,.125)
    item.position.set(x,y,1.61-.862*f)
    item.rotation.z=i?f*4:.27*sin(f*PI*2)-.1
    item.scale.setScalar(f===0||f===1?0:Math.min(1,rise*1.68)*(1-i*.197))
  }
}

// One beat at a time through the existing mute-aware scanner sound bus.
// Never schedule the next beat across a pause or play catch-up after a jump.
function listener({bus,player,controls,cameras}){
  let exploring=false,previous=-1,x,z
  bus.on('start',({mode})=>{exploring=mode==='browse';previous=-1})
  bus.on('control:active',()=>{previous=-1})
  return time=>{
    if(!exploring||!controls.active||cameras.active!==cameras.eyes||globalThis.document?.hidden||
       Math.abs(player.y-terraceStop.y)>.16){previous=-1;return}
    const dt=time-previous
    if(previous>=0&&dt>0&&dt<.16&&Math.hypot(x-player.x,z-player.z)<.7){
      const start=time-time%cycle,beat=taps.findIndex(hit=>time>=start+hit&&previous<start+hit)
      if(beat>=0){
        const dx=player.x-seatX,dz=player.z-1.42,d=Math.hypot(dx,dz)
        const facing=dx*sin(player.yaw)+dz*cos(player.yaw)
        if(d<5.75&&facing>.56*d){
          bus.emit('sound',[[pitches[beat],0,beat===3?.58:.34,.21*(1-d/5.75),2300]])
        }
      }
    }
    previous=time
    x=player.x
    z=player.z
  }
}

export function picnicSong(context){
  const {mesh,bones}=players()
  pose(bones,0)
  context.scene.add(mesh)
  context.track(mesh)
  const listen=listener(context)
  let previous=0
  return time=>{
    const beat=time%cycle,t=beat<4.45?beat:0
    if(t!==previous)pose(bones,t)
    previous=t
    listen(time)
  }
}
