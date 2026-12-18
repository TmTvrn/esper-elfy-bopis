import {Color,InstancedMesh,MeshBasicMaterial,Object3D,SphereGeometry} from 'three'
import {box,disc,post,rounded} from './gearbench-parts.js'
import {PI,cos,sin,group,label,line,turn,finish} from './treats-parts.js'
import {waveBeat,waveColors} from './echo-pulse.js'
import {night,aqua,coral,ink} from './lampstudio-art.js'

const x=448,white=0xffebdc
const capHeight=1028
export const pulseDuration=waveBeat*2+1.041
function keyboard(g){
  label(g,4,x,2249,73,377,426)
  label(g,15,x,1859,81,416,46)
  for(let j=-3;j<=3;j++){
    box(g,white,x+j*44,1956,78,41,111,13)
    if(j!==-1&&j!==3)box(g,ink,x+j*44+22,1980,88,23,67,13)
  }
  for(const [j,tint] of waveColors.entries()){
    const u=x+(j-1)*112
    disc(g,tint,u,2563,85,27,12)
    disc(g,white,u,2563,92,8,4)
  }
}

export function rhythm(root,press,g){
  keyboard(g)
  const pad=group()
  const base=group(g,x,836,388)
  turn(base,ink,[[173,0],[173,16],[166,31],[164,70],[145,85],[0,85]])
  turn(base,aqua,[[162,54],[167,57],[167,62],[162,63]])
  rounded(g,night,x,917,611,397,108,134,22)
  label(g,5,x,917,680,366,71)
  post(g,ink,x,979,612,66,47)
  post(pad,coral,0,-10,0,64,35)
  post(pad,white,0,11,0,61,14)
  post(pad,aqua,0,19,0,45,5)
  const cap=finish(press,pad,'Pulse key')
  cap.position.set(x,capHeight,612)
  root.add(cap)
  const spine=group(g,x,920,364)
  turn(spine,0x108b98,[[47,0],[37,44],[24,276],[15,666],[3,721],[0,722]]).glass=true
  const points=[]
  for(let i=0;i<16;i++)points.push([0,53+41*i,44-i*1.28,i*.022,0xdfebff,12-i*.29])
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const y=127+i*53
      const arc=t=>{
        const bow=72+t*(i*9-66)
        return [s*(16+(170-i*10)*t),y+bow*t+183*t*t,24*cos(t*PI*.7)+i*3]
      }
      const color=i%2?white:coral
      line(spine,i%2?0xb3e0df:0xb5654c,3,[arc(0),arc(.38),arc(.773),arc(1)],10)
      for(let k=1;k<=8;k++)points.push([...arc(k/8),i*.036+k*.033+.09,color,k===8?10:6])
    }
  }
  const lamps=new InstancedMesh(new SphereGeometry(1,6,4),new MeshBasicMaterial(),points.length)
  lamps.name='Climbing lights'
  lamps.frustumCulled=false
  root.add(lamps)
  const swatches=waveColors.map(c=>new Color(c)),shade=new Color(),pivot=new Object3D()
  // A hit runs up the spine first. The same three pitches then reach
  // the tips on both sides. Keep a quiet coral and ivory pattern at rest.
  return time=>{
    const idle=time===null,still=time===Infinity
    const down=idle||still?0:Math.min(...waveColors.map((_,i)=>Math.abs(i*waveBeat+.047-time)))
    cap.position.y=capHeight-(idle||still?0:22*Math.max(0,1-down/.058))
    for(const [i,[u,h,z,delay,tint,r]] of points.entries()){
      let level=0,zone=0
      if(still){level=.76;zone=i%3}
      else if(!idle)for(let j=0;j<3;j++){
        const age=time-j*waveBeat-delay
        if(age>=0&&age<.207){level=1-age/.207;zone=j}
      }
      pivot.position.set(x+u,920+h,364+z)
      pivot.scale.setScalar(r*(.764+.788*level))
      pivot.updateMatrix()
      lamps.setMatrixAt(i,pivot.matrix)
      shade.set(tint)
      if(!u)shade.lerp(swatches[zone],level)
      lamps.setColorAt(i,shade.multiplyScalar(.51+level*1.23))
    }
    lamps.instanceMatrix.needsUpdate=true
    lamps.instanceColor.needsUpdate=true
  }
}
