import { Box3, Color, InstancedMesh, MeshPhongMaterial, Object3D, Sphere, SphereGeometry } from 'three'

// Rolling on twin rails. The inclines add speed according to the height
// lost, the end stops dissipate it, and the motor brings each ball back
// at a constant speed. Integrate once so reduced motion and fixed shots
// use exactly the same phase even after a pause.
export function conveyor(path){
  const sections=[]
  let length=0,period=0,speed=.64,last
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
    const span=Math.hypot(dx,dy,dz),lift=dy>.05
    if(!span)throw Error('Empty marble track segment')
    const turn=last?(last.dx*dx+last.dy*dy+last.dz*dz)/(last.span*span):1
    const initial=lift?.6:Math.max(.6,speed*(.59+.41*turn))
    speed=lift?initial:Math.min(1.54,Math.sqrt(Math.max(.36,initial**2-2*7*dy)))
    const duration=2*span/(speed+initial)
    last={a,span,dx,dy,dz,initial,length,start:period,duration,change:speed-initial}
    sections.push(last)
    period+=duration
    length+=span
  }
  function at(t,target){
    let phase=t%period
    if(phase<0)phase+=period
    const r=sections.find(s=>phase<s.start+s.duration)??sections.at(-1)
    const dt=phase-r.start
    const offset=dt*(r.initial+.5*r.change*dt/r.duration)
    const f=offset/r.span
    target.set(r.a.x+r.dx*f,r.a.y+r.dy*f,r.a.z+r.dz*f)
    return r.length+offset
  }
  return {period,at}
}

// One draw for the whole set. Track the entire circuit for culling, so
// the last marble on a curve never disappears behind another fixture.
export function addMarbles(scene,accents,track,moving){
  for(const {marbles:path,colors,diameter,ry} of accents.filter(a=>a.marbles)){
    const {at,period}=conveyor(path)
    const stone=new SphereGeometry(diameter*.5,14,10)
    const material=new MeshPhongMaterial({shininess:48,specular:0xffffff,emissive:0x251923})
    const mesh=new InstancedMesh(stone,material,colors.length),stamp=new Object3D()
    mesh.name='Marble Guild'
    colors.forEach((color,i)=>mesh.setColorAt(i,new Color(color)))
    mesh.boundingBox=new Box3().setFromPoints(path).expandByScalar(diameter/2)
    mesh.boundingSphere=mesh.boundingBox.getBoundingSphere(new Sphere())
    function roll(time){
      for(let i=0;i<colors.length;i++){
        const d=at(time+period*(i+.37)/colors.length,stamp.position)
        stamp.rotation.set(0,ry,-2*d/diameter,'YXZ')
        stamp.updateMatrix()
        mesh.setMatrixAt(i,stamp.matrix)
      }
      mesh.instanceMatrix.needsUpdate=true
    }
    roll(0)
    scene.add(mesh)
    track(mesh)
    moving.push(roll)
  }
}
