import { createApi } from '../lab/api.js'
import { levels, STEP, ramps } from './levels.js'
import { ollo } from './plan.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Box3, Vector3 } from 'three'

const ink='#261e4b', paper='#fff3d4', gold='#ffcb56'
function routeSigns() {
  const {api,prims}=createApi('01')
  function marquee(x,y,z,ry,w,h,text,color,fg=paper) {
    api.at({x,y,z,ry},()=>{
      api.box({x:0,y:0,z:0,w:w+.17,h:h+.17,d:.14,color:gold})
      api.label({text,x:0,y:.085,z:.076,w,h,bg:color,fg})
      for(const s of [-1,1]) api.box({x:s*w*.39,y:h+.15,z:0,w:.032,h:.91,d:.032,color:gold})
    })
  }
  for(const r of ramps) {
    const face=r.sign>0?180:0
    marquee(r.x,r.i*STEP+3.23,r.start-r.sign*.09,face,3.3,.69,'↑  0'+(r.i+2)+'  '+levels[r.i+1].name.toUpperCase(),levels[r.i+1].dark)
    marquee(r.x,(r.i+1)*STEP+3.14,r.end+r.sign*.1,180-face,3.25,.7,'↓  0'+(r.i+1)+'  '+levels[r.i].name.toUpperCase(),levels[r.i].dark)
  }
  marquee(0,3.47,.41,0,6,.92,'B O P I S    ✦    THE STATION',ink,gold)
  marquee(-15.5,2.97,2.82,0,3.6,.79,'STAGING   03',ink)
  marquee(-8.86,3.58,1.09,0,6.3,.66,'✦    DRIVE UP    ✦',ink,gold)
  marquee(13,STEP*2+2.68,30.54,180,3,.71,'RESERVE   R1',ink,gold)
  marquee(0,STEP+3.29,29,180,6,.91,'THE LOOP   •   02',levels[1].dark)
  marquee(0,STEP*2+3.43,4.8,0,7.86,1.01,'◆   THE ATTIC   ◆',levels[2].dark)
  return prims
}

export function furnish(lab,bays,signs,tiles) {
  bays.forEach((b,i)=>lab.addBay({...b,id:'stock-'+i}))
  lab.addBay({id:'signs',x:0,z:0,ry:0,prims:[...routeSigns(),...signs]})
  lab.build(tiles)
}

// The sculptures stand on their own wraparound product displays.
export async function mascots(scene,animate,poses) {
  const loader=new GLTFLoader()
  async function load(name,x,y,z,ry,size,motion) {
    const {scene: obj}=await loader.loadAsync(new URL('../scenery/'+name+'.glb',import.meta.url).href)
    const bounds=new Box3().setFromObject(obj), span=bounds.getSize(new Vector3())
    const scale=size/Math.max(span.x,span.y,span.z)
    obj.scale.setScalar(scale)
    obj.position.set(x,y-bounds.min.y*scale,z)
    obj.rotation.y=ry
    obj.traverse(m=>{
      if(!m.isMesh) return
      m.material.map.anisotropy=4
      m.material.emissive.setScalar(.07)
      m.material.emissiveMap=m.material.map
    })
    scene.add(obj)
    animate(name,obj,motion)
  }
  const objects = [
    ['ollo',ollo.x,0,ollo.z,Math.PI-.39,2.13],
    ...poses.map(({name,x,y,z,ry,size,motion})=>[name,x,y,z,ry,size,motion]),
  ]
  for(let i=0;i<objects.length;i+=3) await Promise.all(objects.slice(i,i+3).map(args=>load(...args)))
}
