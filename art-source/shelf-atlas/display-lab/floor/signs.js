import { createApi } from '../lab/api.js'
import { levels, STEP, ramps } from './levels.js'
import { exhibits, ollo } from './plan.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Box3, Vector3 } from 'three'

const ink='#261e4b', paper='#fff3d4', gold='#ffcb56'
function storefront(b) {
  const {api,prims} = createApi(b.id), t=levels[b.level]
  const board = (text,x,y,w,h,bg,fg=paper) => api.label({text,x,y,z:0.72,w,h,bg,fg})
  const color = +b.id%2===0?t.dark:ink
  api.box({x:0,y:0,z:-2.7,w:6.44,d:.18,h:4.97,color:t.dark})
  api.box({x:0,y:2.97,z:.28,w:6.24,h:1.06,d:.78,color})
  api.box({x:0,y:4,z:.28,w:6.33,h:.095,d:.94,color:t.trim})
  api.box({x:0,y:2.94,z:.36,w:6.33,h:.08,d:1.04,color:t.light})
  for(const x of [-3.06,3.06]) {
    api.box({x,y:0,z:-.88,w:.12,d:3.14,h:3.9,color:t.dark})
    api.box({x,y:0,z:.695,w:.125,d:.064,h:3.94,color:t.trim})
    api.box({x,y:.07,z:.7,w:.21,d:.18,h:.45,color:t.main})
  }
  board(b.id,-2.49,3.10,.8,.8,t.light,ink)
  board(b.title.toUpperCase(),.41,3.12,4.8,.77,color)
  for (let i=0;i<19;i++) {
    const x=(i-9)*.318
    api.box({x,y:4.09,z:-.01,w:.318,h:.081,d:1.69,rx:9,color:i%2?t.main:paper})
  }
  api.shadow({x:0,y:.006,z:.45,w:7.1,d:3.6,strength:.45})
  return prims
}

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

export function furnish(lab,bays) {
  for (const b of bays) lab.addBay({...b,prims:b.prims.concat(storefront(b))})
  lab.addBay({id:'signs',x:0,z:0,ry:0,prims:routeSigns()})
  lab.build()
}

// Hang the lightweight display sculptures above their own awnings.
export async function mascots(scene,bays,animate) {
  const loader=new GLTFLoader()
  const placements={rail:25, hatch:23, crayons:15, compact:6}
  async function load(name,x,y,z,ry,size) {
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
    animate(name,obj)
  }
  const objects = [
    ['ollo',ollo.x,0,ollo.z,Math.PI-.39,2.13],
    ...exhibits.map(({name,x,y,z})=>[name,x,y+.993,z,Math.sign(x)*Math.PI/2,1.78]),
    ...Object.entries(placements).map(([name,id])=>{
      const b=bays.find(b=>+b.id===id)
      const big=b.level===2
      return [name,b.x-Math.sin(b.ry)*.35,b.y+4.18,b.z-Math.cos(b.ry)*.35,b.ry,big?2.67:.67]
    })
  ]
  for(let i=0;i<objects.length;i+=3) await Promise.all(objects.slice(i,i+3).map(args=>load(...args)))
}
