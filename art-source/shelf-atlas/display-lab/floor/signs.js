import { createApi } from '../lab/api.js'
import { levels, STEP, ramps } from './levels.js'
import { ollo } from './plan.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Box3, Vector3 } from 'three'
import { settle } from './collectibles.js'

const ink='#261e4b', paper='#fff3d4', gold='#ffcb56'
function routeSigns() {
  const {api,prims}=createApi('01')
  function marquee(x,y,z,ry,w,h,text,color,fg=paper,back) {
    api.at({x,y,z,ry},()=>{
      api.box({x:0,y:0,z:0,w:w+.17,h:h+.17,d:.14,color:gold})
      api.label({text,x:0,y:.085,z:.076,w,h,bg:color,fg})
      if(back)api.label({text:back.text,x:0,y:.085,z:-.076,ry:180,w,h,bg:back.color,fg})
      for(const s of [-1,1]) api.box({x:s*w*.39,y:h+.15,z:0,w:.032,h:.91,d:.032,color:gold})
    })
  }
  for(const r of ramps) {
    const front=r.i?2:0, exit=levels[r.i?2:0]
    const loop={text:(r.i?'↓':'↑')+'  02  THE LOOP',color:levels[1].dark}
    const end={text:(r.i?'↑  03':'↓  01')+'  '+exit.name.toUpperCase(),color:exit.dark}
    marquee(r.x,front*STEP+3.21,5.9,180,2.88,.65,loop.text,loop.color,paper,end)
    marquee(r.i?-2.48:2.48,STEP+3.05,24.5,r.i?90:-90,2.54,.64,
      end.text,end.color,paper,loop)
  }
  marquee(0,3.47,.41,0,6,.92,'EXIT    ✦    LUNA LINE','#087b81',paper)
  marquee(-15.5,2.97,2.82,0,3.6,.79,'STAGING   03',ink)
  marquee(-8.86,3.58,1.09,0,6.3,.66,'PICKUP   ✦   DRIVE UP',ink,gold)
  marquee(13,STEP*2+2.68,30.54,180,3,.71,'RESERVE   R1',ink,gold)
  marquee(0,STEP+3.29,29,180,6,.91,'THE LOOP   •   02',levels[1].dark,paper,
    {text:'‹   03  ATTIC     •     01  STATION   ›',color:ink})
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
    const maxSpan=Math.max(span.x,span.y,span.z)
    const scale=maxSpan>0 ? size/maxSpan : 1
    obj.scale.setScalar(scale)
    obj.position.set(x,y-bounds.min.y*scale,z)
    obj.rotation.y=ry
    obj.traverse(m=>{
      if(!m.isMesh || !m.material) return
      if(m.material.map){
        m.material.map.anisotropy=4
        m.material.emissiveMap=m.material.map
      }
      m.material.emissive?.setScalar(.07)
    })
    scene.add(obj)
    animate(name,obj,motion)
  }
  const objects = [
    ['ollo',ollo.x,0,ollo.z,Math.PI-.39,2.13],
    ...poses.map(({name,x,y,z,ry,size,motion})=>[name,x,y,z,ry,size,motion]),
  ]
  const loaded=[]
  for(let i=0;i<objects.length;i+=3) loaded.push(...await Promise.allSettled(objects.slice(i,i+3).map(args=>load(...args))))
  settle('Mascot',loaded)
}
