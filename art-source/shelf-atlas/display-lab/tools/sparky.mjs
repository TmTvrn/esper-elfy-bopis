// Offline toy casts from Esper Elfy Save Sparky (sibling checkout 1dd77aad).
// Sparky renders posed triangle meshes to sprites. Intercept the two renderers
// just before projection to keep the vertices, paint functions and light ramps.
import { legacyProbes, legacyCast } from './legacy-casts.mjs'
import { registerHooks } from 'node:module'
import { LIVE_MODELS } from '../../../../../esper-elfy-save-sparky/web/src/render/live/models.js'
import { tube, ball } from '../../../../../esper-elfy-save-sparky/tools/art/kit3d/mesh.mjs'

const base = new URL('../../../../../esper-elfy-save-sparky/', import.meta.url)
const scene = new URL('tools/art/kit3d/scene.mjs', base).href
const tubes = new URL('tools/art/kit3d/band_glow.mjs', base).href
const gallery=name=>new URL('tools/art/gallery/'+name+'_draw.mjs', base).href
const probes=new Map([
  ...legacyProbes(base,gallery),
  [scene,source=>{
    const mesh='const normalAt =',wire='for (let k = 0; k < S2.length - 1; k++)'
    if(!source.includes(mesh)||!source.includes(wire))throw Error('Sparky scene hooks changed')
    return source.replace(mesh,'pieces.push({...ctx,RAMPS,RANGE,level,gloss,paintNormal,paintGn,fixedTone,GL,ghosts});'+mesh)
      .replace(wire,'pieces.push({wire:pts.map(to),rmp,tn,RAMPS});'+wire)
  }],
  [tubes,['return S.mesh({','pieces.push({R:pos.map(place), rest, M:{faces}, flip, face, pixel, RAMPS:ramps});']],
  [gallery('maw_chest'),['return S.mesh({','pieces.push({R:pos.map(p=>after(rotY(p,yaw))),rest,M:{faces},paint,toneOf,RAMPS});']],
  [gallery('gem_grinner'),['return { mesh: S.mesh, frame };',
    'const mesh=S.mesh;S.mesh=m=>{pieces.push({...m,R:m.pos.map(place),M:{faces:m.faces},RAMPS,LIGHT,HALF});return mesh(m)};']],
  [gallery('drip_harpist'),['const A = scr(a), E = scr(end);','pieces.push({a,end,r:END_R[k]});']],
  [gallery('orbit_raver'),['for (let k = 0; k < 3; k++) laser(img, S, rings','pieces.push(rings,D.inner);']],
  [gallery('galaxy_stirrer'),['for (let i = 0; i < DUST.length; i++)','pieces.push({C,u,w,rad,spin});']],
])
const hook = registerHooks({
  load(url, ctx, next) {
    const result = next(url, ctx)
    if(!probes.has(url))return result
    const source = Buffer.from(result.source).toString()
    const probe=probes.get(url)
    if(typeof probe==='function')return {...result,source:'export const pieces=[];\n'+probe(source)}
    const [needle,insert]=probe
    if (!source.includes(needle)) throw Error('Sparky renderer changed: ' + url)
    return {...result, source: 'export const pieces=[];\n' + source.replace(needle, insert + needle)}
  }
})
const feeds=await Promise.all([...probes.keys()].map(url=>import(url))).finally(()=>hook.deregister())
const bySource=new Map([...probes.keys()].map((url,i)=>[url,feeds[i]]))
const kit=bySource.get(scene),neon=bySource.get(tubes)
const [seam,doors,maw,gem,harp,raver,galaxy]=[
  'seam_stalker','flesh_cabinet','maw_chest','gem_grinner','drip_harpist','orbit_raver','galaxy_stirrer'
].map(name=>bySource.get(gallery(name)))
const bands=bySource.get(new URL('tools/art/kit3d/band.mjs',base).href)

// Undo the Gallery camera offsets in each model's own angle units.
const front = {brazier_knight_3d:1.14,icebox_cubey_3d:.21,icebox_papa_3d:.235,
  icebox_gran_3d:.15,snowglobe_oracle_3d:.42,flesh_cabinet:-.45379,jellykeep:-.3, orbitot:-32, windup_envoy:-35, twitchbit:-.42, twinsprout:15, chalkfiend:-22,
  scoreblaze:-25, globbo_prime:-22, voltkin:-28, patinaut:-28, keybrat:-24, lanterngrin:-.55,
  pipkin_wisp:-.32, goggle_strider:-.57, porthole_golem:-.52, sporelight_drifter:-.34,
  stumbleshanks:-26, snickerling:-.26, potbloom:-26, garden_sentry:28, thunderbud:-29,
  kettle_sen:-.54, seedsage:-.36, crinkleton:-25}
const diff = (a,b) => a.map((x,i) => x-b[i])
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x]
const unit = a => {const length=Math.hypot(...a)||1;return a.map(x=>x/length)}
const centre = (a,b,c) => a.map((x,i)=>(x+b[i]+c[i])/3)
const linear = v => v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4
const half = (a,b) => a.map((x,i)=>(x+b[i])*.5)
const distance = (a,b) => Math.hypot(...diff(a,b))
const dense=new Set(['mitt_bolide','orbit_raver','frost_puff','thunderbud','kettle_sen','seedsage',
  'dewdrop_minnow','drip_harpist','prism_titan','galaxy_stirrer'])

// The original artists painted features (even whole faces) in rest space.
// Split just the printed faces along their longest edge, joining neighbours
// back into the original triangle whenever both return the same ink.
const printSizes={
  icebox_gran_3d:{17:.4},icebox_papa_3d:{27:.44,29:.44},
  brazier_knight_3d:{0:3,12:1.6,22:1.7,30:.85},
  jellykeep:{0:1.5,1:1.5,25:1.6}, twinsprout:{85:1,110:1}, boggleflop:{3:3,5:2,6:2},
  gloaming_daub:{0:1}, rollergeist:{0:1.5,2:1.2,5:1.2}, globbo_prime:{0:1.5,23:1.5,26:1.5},
  voltkin:{0:.9,10:2,19:2},
  patinaut:{63:1,65:1}, porthole_golem:{11:.8,16:1,20:1}, keybrat:{37:1.2},
  maw_chest:{0:3,42:1.45,43:1.45},
  lanterngrin:{0:1.5}, pipkin_wisp:{0:1}, goggle_strider:{29:.6,31:.6},
  gauge_boiler:{2:1}, chromadrift:{0:1.4,1:1.4,2:2},
  mendmoss:{0:2,2:2,3:2,4:2,7:1.5}, lustre_wane:{0:1.8,12:2},
  sporelight_drifter:{5:2.5,6:2,8:2,9:1.6,10:1.5,11:1.5,12:1.5,13:1.5},
  stumbleshanks:{0:1.6,1:.85,2:.85,3:1.2,18:2,20:2},
  snickerling:{0:1,1:1.55,2:1.55,3:2,4:1.7}, clown_stack:{50:1,56:1},
  twitchbit:{0:1.5,18:3,19:3}, patchgrowl:{0:2,1:1.3},
  springjeer:{3:2,5:1.4}, chalkfiend:{0:1.45}, thumbsquish:{0:1.6},
  mitt_bolide:{6:1}, orbit_raver:{67:1}, frost_puff:{1:1}, thunderbud:{16:1.2},
  garden_sentry:{0:2.1,5:1.2}, potbloom:{0:2,58:2}, kettle_sen:{15:1.3}, seedsage:{40:1.7},
  dewdrop_minnow:{1:1.5,2:1.5}, gem_grinner:{0:1.8,2:1,3:1}, crinkleton:{1:2},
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
function spokes({M,R,pixel,boiler,diver,cowl,duo,compact}, size) {
  const ring=M.faces[0]?.v??M.faces[0]
  if(!ring || ring.length!==4 || ring[0]!==0 || ring[1]!==1 || ring[2]!==ring[3]+1)return
  const n=ring[3], end=R.length-R.length%n
  if(cowl)return
  if(compact && end===R.length && !size){
    const rows=end/n
    const columns=n>=8 ? Math.floor(n/2) : n
    const stride=rows>=30||n<=8&&rows===7 ? 3 : rows>=9||n<=8&&rows>=4 ? 2 : 1
    return i=>{
      const row=Math.floor(i/n), col=i%n
      return (row===rows-1 ? row : row-row%stride)*n+Math.floor(Math.floor(col*columns/n)*n/columns)
    }
  }
  if(diver && n===6 && R.length===30)return i=>(i>=6&&i<12 || i>=18&&i<24)?i-6:i
  if(duo && !size && !(n%2) && n>=8)return i=>i-i%2
  if(boiler && R.length%n===0 && (n<=8&&M.faces.length>100 || n===40&&M.faces.length>800)){
    const rows=R.length/n
    return i=>i-i%2-(Math.floor(i/n)%2 && Math.floor(i/n)<rows-1?n:0)
  }
  if(n%2 || (size && M.faces.length<700) || (n<(boiler||diver?10:14) && !(n>=6 && (pixel || M.faces.length>300))))return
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

// Prism Titan's ribbon has one quad across all six painted stripes.
// Split at the exact stripe edges so the rainbow stays sharp at any angle.
function stripeRibbon(part){
  const R=part.R.slice(), rest=part.rest.slice(), faces=[]
  for(const face of part.M.faces){
    if(Math.abs(face.side)!==1){
      faces.push({...face,flip:face.side===-2})
      continue
    }
    const [a,b,c,d]=face.v
    const edge=(i,j,k)=>{
      for(const points of [R,rest])points.push(points[i].map((x,m)=>x+(points[j][m]-x)*k/6))
      return R.length-1
    }
    let p=a,q=d
    for(let k=1;k<=6;k++){
      const u=edge(a,b,k),v=edge(d,c,k)
      faces.push({...face,v:[p,u,v,q],flip:face.side===1})
      p=u;q=v
    }
  }
  return {...part,R,rest,M:{faces}}
}

function cast(part, out, size, panel) {
  const {R,rest,mid,M,N,T,RAMPS,GL,mo,paint,level,gloss} = part
  if(part.toneOf){
    part.mid=[0,1,2].map(j=>R.reduce((s,p)=>s+p[j],0)/R.length)
    part.face=(a,b,c,pts)=>unit(cross(diff(pts[b],pts[a]),diff(pts[c],pts[a])))
    part.pixel=(x,f,n)=>{
      const [m,shift=0,fixed]=paint(x,part.face(f[0],f[1],f[2],rest))
      const tone=fixed??Math.max(1,Math.min(5,part.toneOf(n)+shift))
      return [m,tone,0,tone]
    }
  }
  if(part.HALF){
    part.flip=kit.inward(rest,M.faces)
    part.face=(a,b,c,pts)=>unit(cross(diff(pts[b],pts[a]),diff(pts[c],pts[a])))
    part.pixel=(x,f,n)=>{
      const ink=paint(x,f,n)
      if(!ink)return null
      const [m,shift=0,fixed,spec]=ink, d=dot(n,part.LIGHT)
      const tone=fixed??(spec&&dot(n,part.HALF)>spec?6:Math.max(1,Math.min(6,shift+(d>.82?5:d>.55?4:d>.22?3:d>-.15?2:1))))
      return [m,tone,0,tone]
    }
  }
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
      const flip=face.flip??(part.pixel ? part.flip : part.two && paint.name==='conePaint' ? normal[2]<0 : dot(normal,nl?T.dir(nl):diff(centre(p,q,r),mid))<0)
      normal=unit(flip?normal.map(x=>-x):normal)
      const at=centre(rest[a],rest[b],rest[c])
      const sample=part.pixel ? x=>part.pixel(x,face,part.face(a,b,c,R)) : x=>paint(x,face,part.paintNormal?normal:nl,part.paintGn?normal:undefined)
      function emit(u,v,w,ink){
        const m=ink[0]
        let t=ink[1],opacity=1
        if(!part.pixel){
          const [lo,hi]=part.RANGE[m]
          const light=.2+.8*level(normal,m,ink)
          t=(part.fixedTone?ink[3]:null)??lo+Math.floor(light*(hi-lo+1))+(ink[1]??0)
          if(gloss)t=gloss(t,m,normal,ink,at,hi)
          t=Math.max(0,Math.min(RAMPS[m].length-1,t))
          if(mo.ghost) opacity=GL?Math.max(m===0 ? .52 : 0, GL.look(m,t,Math.abs(normal[2])<.33?2:4).a):part.ghosts[m]??1
        }
        const color=RAMPS[m][t].map(x=>linear(x/255))
        out.position.push(...u,...(flip?w:v),...(flip?v:w))
        out.color.push(...color,...color,...color)
        out.alpha.push(opacity,opacity,opacity)
        if(part.cowl){
          out.position.push(...u,...(flip?v:w),...(flip?w:v))
          out.color.push(...color,...color,...color)
          out.alpha.push(1,1,1)
        }
      }
      const ink=panel!=null ? [0,0] : size&&(normal[2]>.3||part.cowl) ? artwork(p,q,r,rest[a],rest[b],rest[c],size,sample,emit) : sample(at)
      if(ink)emit(p,q,r,ink)
    }
  }
}

// Sparky draws the dial as a sprite overlay. Carry its ticks and needle
// into model space just above the brass face, using that part's pose.
function gauge({T,RAMPS},needle,out){
  const color=RAMPS[5][0].map(c=>linear(c/255))
  function stripe(x,y,angle,len,r){
    const a=angle*Math.PI/180, c=Math.cos(a), s=Math.sin(a)
    const row=[[0,-r],[len,-r],[len,r],[0,r]].map(([u,v])=>T.point([x+u*c-v*s,y+u*s+v*c,.16]))
    for(const k of [0,1,2,0,2,3]){
      out.position.push(...row[k])
      out.color.push(...color)
      out.alpha.push(1)
    }
  }
  for(let i=0;i<=8;i++){
    const a=160-i*17.5
    stripe(9.6*Math.cos(a*Math.PI/180),9.6*Math.sin(a*Math.PI/180),a,2.6,.46)
  }
  stripe(0,-6.96,160-140*(needle??.8),10.8,.65)
}

// The source composites these effects onto its sprites. Follow the same
// attachment points with thin moulded rods and translucent-looking beads.
function ornaments(out,wires){
  const ice=[142,226,255], white=[255,249,227], pink=[255,62,211]
  function add(M,c,at=[0,0,0]){
    const R=M.P.map(p=>p.map((v,i)=>v+at[i]))
    const mid=[0,1,2].map(i=>R.reduce((s,p)=>s+p[i],0)/R.length)
    cast({M,R,rest:M.P,N:M.N,T:{dir:v=>v},mid,mo:{},paint:()=>[0],
      RANGE:[[0,1]],RAMPS:[[c.map(x=>.73*x),c]],level:n=>n[1]-.5*n[0]+n[2]>0 ? .95 : .1},out)
  }
  for(const {wire,rmp,tn,RAMPS} of wires){
    const color=RAMPS[rmp][typeof tn==='function'?tn(.5):tn]
    if(wire.length>=2)add(tube(wire,()=>.27,5),color)
  }
  for(const [i,points] of raver.pieces.entries()){
    for(let k=0;k<3;k++)add(tube([points[k],points[(k+1)%3]],()=>i ? .78 : 1.28,4),i?[255,158,243]:pink)
  }
  for(const {a,end,r} of harp.pieces){
    add(tube([a,end],()=>.59,4),[159,156,243])
    for(const t of [.48,.74,1]){
      const p=a.map((v,i)=>v+t*(end[i]-v)),s=r*t*t
      add(ball(s,s*1.32,5,s,3),t===1?ice:white,p)
    }
  }
  for(const {C,u,w,rad,spin} of galaxy.pieces){
    add(ball(rad*.31,rad*.145,9,rad*.31,5),white,C)
    for(const arm of [0,Math.PI]){
      const path=Array.from({length:25},(_,i)=>{
        const t=i/24, a=-(arm+t*1.75*Math.PI+spin)
        return C.map((c,j)=>c+rad*(.1+.9*t)*(u[j]*Math.cos(a)+w[j]*Math.sin(a)))
      })
      add(tube(path,t=>rad*(.174-.128*t),5),pink)
      add(tube(path.map(p=>[p[0],p[1]+1.9,p[2]+1.1]),t=>rad*(.1-.069*t),4),white)
      for(const i of [9,16,23])add(ball(1,1.8,4,1,3),[255,211,126],path[i])
    }
  }
}

export async function sparky(name){
  const {LIVE}=await import(new URL(LIVE_MODELS[name],base))
  const poses=typeof LIVE.poses==='function'?LIVE.poses():LIVE.poses
  const sequence=poses.idle??poses.stand??poses.turn??Object.values(poses).find(p=>p.frames?.length)
  if(!sequence)throw Error('No reference pose for '+name)
  const pose={...sequence.frames[0], yaw:front[name]??0}
  if(name==='icebox_gran_3d')Object.assign(pose,{flare:.85,spin:0,shine:.58})
  if(name==='flesh_cabinet')Object.assign(pose,{open:.16,wide:.4})
  if(name==='seam_stalker')Object.assign(pose,{lit:5})
  if(name==='globbo_prime')Object.assign(pose,{lidR:.37,lidL:.27,look:[5,3]})
  const out={position:[],color:[],alpha:[]}
  try{
    LIVE.frame(pose)
    const wires=kit.pieces.filter(p=>p.wire)
    for(const [i,part] of [...kit.pieces.filter(p=>!p.wire),...neon.pieces,...maw.pieces,...gem.pieces].entries()){
      part.boiler=name==='gauge_boiler'
      part.diver=name==='patinaut'
      part.cowl=(name==='sporelight_drifter'&&i<9)||(name==='brazier_knight_3d'&&i===0)
      part.duo=name==='clown_stack'
      part.compact=dense.has(name)
      const mesh=name==='prism_titan'&&part.M.faces[0]?.side===1 ? stripeRibbon(part) : part
      cast(mesh,out,printSizes[name]?.[i],name==='scoreblaze'?i:null)
      if(part.boiler&&i===2)gauge(part,pose.needle,out)
    }
    legacyCast([seam,doors,bands],out,linear)
    const wireToys=['icebox_gran_3d','snowglobe_oracle_3d','zip_zephyr_3d','ouroboros_engine_rail_3d']
    ornaments(out,wireToys.includes(name)?wires:[])
  } finally {
    for(const feed of feeds)feed.pieces.length=0
  }
  if(!out.position.length) throw Error('Missing Sparky mesh: '+name)
  if(out.alpha.every(a=>a===1)) delete out.alpha
  return out
}
