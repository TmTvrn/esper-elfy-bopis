// Offline toy casts from Esper Elfy Save Sparky (sibling checkout 1dd77aad).
// Sparky renders posed triangle meshes to sprites. Intercept the two renderers
// just before projection to keep the vertices, paint functions and light ramps.
import { registerHooks } from 'node:module'
import { LIVE_MODELS } from '../../../../../esper-elfy-save-sparky/web/src/render/live/models.js'

const base = new URL('../../../../../esper-elfy-save-sparky/', import.meta.url)
const scene = new URL('tools/art/kit3d/scene.mjs', base).href
const tubes = new URL('tools/art/kit3d/band_glow.mjs', base).href
const hook = registerHooks({
  load(url, ctx, next) {
    const result = next(url, ctx)
    if (url !== scene && url !== tubes) return result
    const [needle, insert] = url === scene
      ? ['const normalAt =', 'pieces.push({...ctx, RAMPS, RANGE, level, gloss, paintNormal, fixedTone, GL});']
      : ['return S.mesh({', 'pieces.push({R:pos.map(place), rest, M:{faces}, flip, face, pixel, RAMPS:ramps});']
    const source = Buffer.from(result.source).toString()
    if (!source.includes(needle)) throw Error('Sparky renderer changed: ' + url)
    return {...result, source: 'export const pieces=[];\n' + source.replace(needle, insert + needle)}
  }
})
const [kit, neon] = await Promise.all([import(scene), import(tubes)]).finally(() => hook.deregister())

// Undo the Gallery camera offsets in each model's own angle units.
const front = {jellykeep:-.3, orbitot:-32, windup_envoy:-35, twitchbit:-.42, twinsprout:15, chalkfiend:-22,
  scoreblaze:-25, globbo_prime:-22, voltkin:-28}
const diff = (a,b) => a.map((x,i) => x-b[i])
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x]
const unit = a => {const length=Math.hypot(...a)||1;return a.map(x=>x/length)}
const centre = (a,b,c) => a.map((x,i)=>(x+b[i]+c[i])/3)
const linear = v => v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4
const half = (a,b) => a.map((x,i)=>(x+b[i])*.5)
const distance = (a,b) => Math.hypot(...diff(a,b))

// The original artists painted features (even whole faces) in rest space.
// Split just the printed faces along their longest edge, joining neighbours
// back into the original triangle whenever both return the same ink.
const printSizes={
  jellykeep:{0:1.5,1:1.5,25:1.6}, twinsprout:{85:1,110:1}, boggleflop:{3:3,5:2,6:2},
  gloaming_daub:{0:1}, rollergeist:{0:1.5,2:1.2,5:1.2}, globbo_prime:{0:1.5,23:1.5,26:1.5},
  voltkin:{0:.9,10:2,19:2},
  twitchbit:{0:1.5,18:3,19:3}, patchgrowl:{0:2,1:1.3},
  springjeer:{3:2,5:1.4}, chalkfiend:{0:1.45}, thumbsquish:{0:1.6},
}
function artwork(p,q,r,a,b,c,size,paint,emit){
  const length=[distance(p,q),distance(q,r),distance(r,p)]
  const edge=Math.max(...length)
  if(edge<=size)return paint(centre(a,b,c))
  if(length.indexOf(edge)===1)return artwork(q,r,p,b,c,a,size,paint,emit)
  if(length.indexOf(edge)===2)return artwork(r,p,q,c,a,b,size,paint,emit)
  const x=half(p,q),y=half(a,b)
  const left=artwork(p,x,r,a,y,c,size,paint,emit)
  const right=artwork(x,q,r,y,b,c,size,paint,emit)
  if(left!==false&&right!==false&&left?.[0]===right?.[0]&&left?.[3]===right?.[3])return left
  if(left)emit(p,x,r,left)
  if(right)emit(x,q,r,right)
  return false
}

// Round parts share kit3d's ring layout. Collapse alternate spokes on dense
// lathes and tubing. The same reindex reaches end caps and leaves poles alone.
function spokes({M,R,pixel}, size) {
  const ring=M.faces[0]?.v??M.faces[0]
  if(!ring || ring.length!==4 || ring[0]!==0 || ring[1]!==1 || ring[2]!==ring[3]+1)return
  const n=ring[3], end=R.length-R.length%n
  if(n%2 || (size && M.faces.length<700) || (n<14 && !(n>=6 && (pixel || M.faces.length>300))))return
  return i=>i<end?i-i%2:i
}

// kit3d hulls enumerate every triple on each coplanar facet. Draw a
// single ordered fan per facet to avoid overlapping, flickering triangles.
function hulls({M:{faces}, R, mid}){
  if(!mid || faces.length<=2*R.length-4 || !faces.every(f=>(f.v??f).length===3))return faces
  const groups=new Map()
  for(const f of faces){
    const [a,b,c]=(f.v??f).map(i=>R[i])
    const n=unit(cross(diff(b,a), diff(c,a)))
    const sign=dot(n,diff(a,mid))<0 ? -1 : 1
    const key=[...n,dot(n,a)].map(x=>Math.round(x*sign*1e5)).join()
    if(!groups.has(key))groups.set(key,{f,n,points:new Set()})
    for(const i of f.v??f)groups.get(key).points.add(i)
  }
  return [...groups.values()].map(({f,n,points})=>{
    if(points.size===3)return f
    const v=[...points]
    const origin=[0,1,2].map(j=>v.reduce((s,i)=>s+R[i][j],0)/v.length)
    const x=diff(R[v[0]],origin), y=cross(n,x)
    function angle(i){
      const d=diff(R[i],origin)
      return Math.atan2(dot(d,y),dot(d,x))
    }
    v.sort((a,b)=>angle(a)-angle(b))
    return f.v?{...f,v}:v
  })
}

// The scoreboard needs flat square bulbs. Sample the original cabinet paint
// at each LED centre rather than subdividing each triangle to subpixel scale.
function scorePanel({T,rest,paint,RAMPS}, face, i, out){
  const n=face.fn
  if(Math.abs(n[1])>.7)return
  const axis=Math.abs(n[2])>.7?2:0, u=2-axis
  const points=face.v.map(k=>rest[k])
  const min=Math.min(...points.map(p=>p[1])), max=Math.max(...points.map(p=>p[1]))
  const width=Math.max(...points.map(p=>Math.abs(p[u])))
  const [pitch,mid]=[[3.2,5.5],[3.35,11.5],[axis===2?2.45:3.3,17.5],[2.95,13],[2.95,9],[2.95,9]][i]
    ?? ([10,17].includes(i)?[2.9,6.1]:[20,23].includes(i)?[2.85,6.3]:[3.25,max/2])
  const at=(x,y,offset=0)=>{
    const p=[0,y,0]
    p[u]=x
    p[axis]=(dot(n,points[0])-n[1]*y+offset)/n[axis]
    return p
  }
  function bulb(x,y,half){
    const [m,,,tone]=paint(at(x,y),face)
    if(!m)return
    const rgb=RAMPS[m][tone??3].map(c=>linear(c/255))
    const dx=(axis===2?1:-1)*Math.sign(n[axis])*half
    const row=[[-dx,-half],[dx,-half],[dx,half],[-dx,half]].map(([a,b])=>T.point(at(x+a,y+b,.14)))
    for(const k of [0,1,2,0,2,3]){
      out.position.push(...row[k])
      out.color.push(...rgb)
      out.alpha.push(1)
    }
  }
  const marquee=i===2&&n[2]>.7
  for(let y=mid+Math.ceil((min-mid)/pitch)*pitch;y<max;y+=pitch){
    for(let x=-Math.floor(width/pitch)*pitch;x<=width;x+=pitch){
      if(marquee && (Math.abs(x)>24.7-4.5*y/35 || Math.abs(y-mid)>13.2))continue
      bulb(x,y,pitch*.37)
    }
  }
  if(marquee){
    for(let x=-24;x<=24;x+=3){bulb(x,2.9,1);bulb(x,32.1,1)}
    for(let y=3;y<=33;y+=3)for(const side of [-1,1])bulb(side*(26.1-4.5*y/35),y,1)
  }
}

function cast(part, out, size, panel) {
  const {R,rest,mid,M,N,T,RAMPS,GL,mo,paint,level,gloss} = part
  const collapse=spokes(part,size)
  for (const face of hulls(part)) {
    if(panel!=null)scorePanel(part,face,panel,out)
    const loop=face.v??face
    const v=collapse ? [...new Set(loop.map(collapse))] : loop
    for(let k=1;k<v.length-1;k++){
      const a=v[0], b=v[k], c=v[k+1]
      const p=R[a], q=R[b], r=R[c]
      let normal=cross(diff(q,p),diff(r,p))
      if(dot(normal,normal)<1e-12) continue
      const nl=N && !face.flat ? unit(centre(N[a],N[b],N[c])) : null
      const flip=part.pixel ? part.flip : part.two && paint.name==='conePaint' ? normal[2]<0 : dot(normal,nl?T.dir(nl):diff(centre(p,q,r),mid))<0
      normal=unit(flip?normal.map(x=>-x):normal)
      const at=centre(rest[a],rest[b],rest[c])
      const sample=part.pixel ? x=>part.pixel(x,face,part.face(a,b,c,R)) : x=>paint(x,face,part.paintNormal?normal:nl)
      function emit(u,v,w,ink){
        const m=ink[0]
        let t=ink[1],opacity=1
        if(!part.pixel){
          const [lo,hi]=part.RANGE[m]
          const light=.2+.8*level(normal,m,ink)
          t=(part.fixedTone?ink[3]:null)??lo+Math.floor(light*(hi-lo+1))+(ink[1]??0)
          if(gloss)t=gloss(t,m,normal,ink,at,hi)
          t=Math.max(0,Math.min(RAMPS[m].length-1,t))
          if(mo.ghost) opacity=Math.max(m===0 ? .52 : 0, GL.look(m,t,Math.abs(normal[2])<.33?2:4).a)
        }
        const color=RAMPS[m][t].map(x=>linear(x/255))
        out.position.push(...u,...(flip?w:v),...(flip?v:w))
        out.color.push(...color,...color,...color)
        out.alpha.push(opacity,opacity,opacity)
      }
      const ink=panel!=null ? [0,0] : size&&normal[2]>.3 ? artwork(p,q,r,rest[a],rest[b],rest[c],size,sample,emit) : sample(at)
      if(ink)emit(p,q,r,ink)
    }
  }
}

export async function sparky(name){
  const {LIVE}=await import(new URL(LIVE_MODELS[name],base))
  const poses=typeof LIVE.poses==='function'?LIVE.poses():LIVE.poses
  const pose={...poses.idle.frames[0], yaw:front[name]??0}
  if(name==='globbo_prime')Object.assign(pose,{lidR:.37,lidL:.27,look:[5,3]})
  const out={position:[],color:[],alpha:[]}
  try{
    LIVE.frame(pose)
    for(const [i,part] of [...kit.pieces,...neon.pieces].entries())cast(part,out,printSizes[name]?.[i],name==='scoreblaze'?i:null)
  } finally {
    kit.pieces.length=neon.pieces.length=0
  }
  if(!out.position.length) throw Error('Missing Sparky mesh: '+name)
  if(out.alpha.every(a=>a===1)) delete out.alpha
  return out
}
