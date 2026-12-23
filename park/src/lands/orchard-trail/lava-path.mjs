// The lava-rock walkway from the Lava Cube to the foot of Ember Peak, with its mist puffs, vents and name plate.
import * as T from 'three'
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {FY,ROCK,ROCKHI,LAVA,HOT,CORE,SEAM,MISTC,stone,pick,VX,VZ} from './lava-kit.mjs'
import {CX,CZ} from './lava-cube.mjs'

// Draws the path and returns where its puffs sit, for the night pools.
export function buildLavaPath(){
 const {put,sign}=ctx
 // ================= WALKING PATH =================
 // A flush lava-rock walkway: dark crust border, a glowing crack layer, basalt column tops set over it with gaps.
 const pts=[[25.6,33.0],[23.4,32.9],[21.2,32.55],[19.5,31.6],[17.9,30.2],[16.9,28.7],[16.85,27.1],[17.4,25.75],[17.2,24.7]]
 const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)))
 const len=curve.getLength(), N=Math.round(len/.42), P=curve.getSpacedPoints(N)
 const clear=(x,z)=>Math.hypot(x-CX,z-CZ)>1.35&&Math.hypot(x-VX,z-VZ)>2.55
 // PL-E lift landing (fixpass): the PL-E0/E1 lift doors face west at x 20.6, z 24.6..31.4, the Attic's step-free arrival point. Inside LIFTZ metres of the
 // lift block the path is a flush inlay: no edging rocks, vents, steam puffs or column-top bumps (Opus walkthrough 2, issue 4).
 const LIFTZ=3.2
 const liftD=(x,z)=>Math.hypot(Math.max(20.6-x,0,x-24.2),Math.max(24.6-z,0,z-31.4))
 const flush=(x,z)=>liftD(x,z)<LIFTZ
 for(let i=0;i<N;i++){
  const a=P[i],b=P[i+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),th=Math.atan2(dz,dx),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2
  const taper=i<2?.5+i*.25:1
  put('box',mx,FY+.006,mz,l+.04,.012,1.95,'#241e2a',0,th,0)
  put('box',mx,FY+.014,mz,l+.04,.012,1.4,i%2?SEAM:LAVA,0,th,0,true)
  const nx=-dz/l,nz=dx/l
  for(let k=-1;k<=1;k++){                                     // three lanes of column tops
   if(i<2&&k)continue
   const j=i*3+k+1,off=k*.52+(randomAt(j)-.5)*.07,sz=(.43+.1*randomAt(j+50))*taper,h=flush(mx,mz)?.008:.05+.05*randomAt(j+9),fy=flush(mx,mz)?FY+.02:FY    // flat inlay tile near the lift
   put('flute',mx+nx*off+(randomAt(j+3)-.5)*.06,fy+h/2,mz+nz*off+(randomAt(j+4)-.5)*.06,sz*.5,h,sz*.5,pick(randomAt(j+1)>.8?ROCKHI:ROCK,j),0,randomAt(j+8)*3,0)
  }
  if(i%3===1)put('seed',mx+nx*(randomAt(i)-.5)*.9,FY+.02,mz+nz*(randomAt(i)-.5)*.9,.035,.02,.035,CORE,0,0,0,true)   // cinders in the gaps
  for(const s of [-1,1]){                                      // edging rocks + volcanic curb trim & contact shadows
   const j=i*2+(s>0?1:0)
   const cx=mx+nx*s*.96,cz=mz+nz*s*.96
   if(clear(cx,cz)&&!flush(cx,cz)){
    put('box',mx+nx*s*1.04,FY+.005,mz+nz*s*1.04,l+.06,.009,.24,'#180d1f',0,th,0)                // dark floor contact shadow apron
    if(i%2===0){
     put('box',cx,FY+.038,cz,l*.86,.072,.14,i%4?'#311d38':'#422546',0,th,0)                    // faceted obsidian curb trim block
     put('box',cx,FY+.016,cz,l*.74,.018,.155,i%4?SEAM:LAVA,0,th,0,true)                        // warm ember seam beneath curb
    }
   }
   if(i%1===0&&randomAt(j+70)>.28){
    const ex=mx+nx*s*(.98+.1*randomAt(j)),ez=mz+nz*s*(.98+.1*randomAt(j))
    if(!clear(ex,ez)||flush(ex,ez))continue
    const w=.26+.24*randomAt(j+11),h=.16+.24*randomAt(j+12)
    stone(ex,ez,w,h,w*(.7+.4*randomAt(j+13)),pick(randomAt(j+14)>.75?ROCKHI:ROCK,j),th+randomAt(j)*2)
    if(randomAt(j+15)>.72)put('box',ex,FY+h*.78,ez,w*.5,.025,.035,HOT,0,th+randomAt(j),0,true)    // a glowing seam on the top
   }
  }
 }
 // Glowing mist puffs low at the path edges, in small clusters.
 const puffs=[]
 for(let i=2;i<N-1;i+=4){
  const a=P[i],b=P[i+1],l=Math.hypot(b.x-a.x,b.z-a.z),nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,s=(i/4)%2?1:-1
  const ex=a.x+nx*s*1.12,ez=a.z+nz*s*1.12
  if(!clear(ex,ez)||flush(ex,ez))continue
  puffs.push([ex,ez])
  for(let c=0;c<3;c++){
   const r=.13+.1*randomAt(i*3+c)
   put('round',ex+(randomAt(i+c)-.5)*.4,FY+.14+c*.1+randomAt(i+c+7)*.1,ez+(randomAt(i+c+20)-.5)*.4,r,r*.62,r,pick(MISTC,i+c),0,0,0,true)
  }
 }
 // Vent chimneys: three low stone cones with a puff of steam and a lit mouth.
 for(const [i,s] of [[6,1],[20,-1],[34,1]]){
  if(i>=N)continue
  const a=P[i],b=P[i+1],l=Math.hypot(b.x-a.x,b.z-a.z),nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,x=a.x+nx*s*1.25,z=a.z+nz*s*1.25
  if(!clear(x,z)||flush(x,z))continue
  put('flute',x,FY+.17,z,.2,.34,.2,'#2f2935')
  put('post',x,FY+.345,z,.1,.02,.1,LAVA,0,0,0,true)
  for(let c=0;c<3;c++)put('round',x+sin(c*2)*.05,FY+.5+c*.16,z+cos(c*2)*.05,.1+c*.045,.08+c*.03,.1+c*.045,MISTC[c%3],0,0,0,true)
  puffs.push([x,z])
 }
 // Landing and the wayfinding plate at the foot of the volcano.
 // The plate stands on the path's west edge, clear of the lift landing strip.
 const PX=15.7
 sign('Ember Peak',PX,FY+.74,25.4,1.0,.23,'#241a2b',Math.PI,HOT)
 put('box',PX,FY+.01,25.4,1.26,.016,.34,'#1a0f22')
 put('box',PX,FY+.06,25.4,1.14,.09,.24,'#261830');put('box',PX,FY+.11,25.4,1.08,.02,.20,LAVA,0,0,0,true)
 put('box',PX,FY+.34,25.4,1.04,.52,.16,'#34203b');put('box',PX,FY+.61,25.4,1.12,.045,.23,'#a45127')
 for(const sx of [-1,1])put('box',PX+sx*.54,FY+.36,25.4,.045,.56,.19,'#f4a64c')
 return puffs
}
