// Offline toy casts from Esper Elfy Save Sparky (sibling checkout 1dd77aad).
// Sparky renders posed triangle meshes to sprites. Intercept the two renderers
// just before projection to keep the vertices, paint functions and light ramps.
import { legacyProbes, legacyCast } from './legacy-casts.mjs'
import { registerHooks } from 'node:module'
import { LIVE_MODELS } from '../../../../../esper-elfy-save-sparky/web/src/render/live/models.js'
import { tube, ball, lathe } from '../../../../../esper-elfy-save-sparky/tools/art/kit3d/mesh.mjs'

const base = new URL('../../../../../esper-elfy-save-sparky/', import.meta.url)
const scene = new URL('tools/art/kit3d/scene.mjs', base).href
const tubes = new URL('tools/art/kit3d/band_glow.mjs', base).href
const glass=new URL('tools/art/legacy/pilot_quib_3d_kit.mjs',base).href
const gallery=name=>new URL('tools/art/gallery/'+name+'_draw.mjs', base).href
const oldDrawers=galleryProbes()
const probes=new Map([
  ...legacyProbes(base,gallery),
  ...oldDrawers,
  [glass,['const { w, h, rgba, depth, part } = fr, r = g.r,','pieces.push(g);']],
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
for(const id of ['wax_wailer','bell_crawler'])pointGrids(bySource.get(gallery(id)).pieces)

// Undo the Gallery camera offsets in each model's own angle units.
const front = {dispensary_kiosk:-22,brazier_knight_3d:1.14,icebox_cubey_3d:.21,icebox_papa_3d:.235,
  grinning_pyrocumulus_3d:-26,drowned_bather_3d:.17,
  copycat_marcel_3d:20,midas_jinn_3d:-16,ronin_rewind_3d:32,harvester_3d:33,
  wax_wailer:Math.PI/2,bell_crawler:66*Math.PI/180,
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
  drowned_bather_3d:{2:1,3:1,10:1,11:1,17:1.55,34:1.3,49:.21,50:.19,51:.19,55:.49},
  copycat_marcel_3d:{1:.66,31:.16},midas_jinn_3d:{24:1.18,30:.27},
  ronin_rewind_3d:{18:.72,19:.72,32:.25},harvester_3d:{25:1.58,26:1,48:.22},
  dispensary_kiosk:{0:1.8,1:1.1,2:1.1,3:1.1,4:1.8,6:.85,14:1.5},
  hush_behind:{31:.3,55:1.38},
  four_phases_3d:{9:.65,19:.17,24:1.4},
  redline_lurker:{0:1.08,1:1.21},pledge_link:{4:.82},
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
function hulls({M:{faces}, R, mid, preserveFace}){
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
    // Redline Lurker's crease table is keyed by the original face object.
    return f.v?(preserveFace?{...f,v,sourceFace:f}:{...f,v}):v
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
      const sample=part.pixel ? x=>part.pixel(x,face,part.face(a,b,c,R)) : x=>paint(x,face.sourceFace??face,part.paintNormal?normal:nl,part.paintGn?normal:undefined)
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
        // Pledge Link's cloth and iron have fractional tone offsets. The
        // source stores its clamped tones in an Int8Array before lookup.
        t=Math.trunc(t)
        const color=RAMPS[m][t].map(x=>linear(x/255))
        out.position.push(...u,...(flip?w:v),...(flip?v:w))
        out.color.push(...color,...color,...color)
        out.alpha.push(opacity,opacity,opacity)
        if(part.cowl&&!part.lined){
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

// Sample a flat print at the same coordinates in rest space and in the pose.
// Keep the original vertex order so the caster still knows which side faces out.
function printGrid(rest,pos,[o,x,y],U,V){
  const faces=[]
  const at=(p,u,v)=>p[o].map((a,i)=>a+u*(p[x][i]-a)+v*(p[y][i]-a))
  for(const [j,v] of V.entries())for(const [i,u] of U.entries()){
    const k=pos.length
    pos.push(at(pos,u,v))
    rest.push(at(rest,u,v))
    if(i&&j)faces.push([k-U.length-1,k-U.length,k,k-1])
  }
  return faces
}

// The original six rows of eleven LEDs have a 3.4 unit pitch, a thin
// unlit gutter and a dimmer lower corner. Sample each region separately.
function kioskScreen(part){
  const stops=n=>[0,...Array.from({length:n},(_,i)=>[.15,2.5,3.25].map(d=>(i+d/3.4)/n)).flat(),1]
  const faces=hulls(part).filter(f=>(f.v??f).some(i=>i>3))
  part.R=part.R.slice()
  part.rest=part.rest.slice()
  faces.push(...printGrid(part.rest,part.R,[2,3,0],stops(11),stops(6)))
  part.M={...part.M,faces}
}

// The Clerk draws directly into both sides of a pane of frosted glass.
function frostPane(piece){
  const {m}=piece,faces=m.faces.slice(0,4)
  piece.pos=piece.pos.slice()
  piece.rest=piece.rest.slice()
  const grid=Array.from({length:37},(_,i)=>i/36)
  for(const [a,b,,d] of m.faces.slice(4)){
    faces.push(...printGrid(piece.rest,piece.pos,[a,b,d],grid,grid))
  }
  piece.m={...m,faces}
}

// The sprite draws the Bather's face ahead of the water. Leave it inside
// the sphere, thin the water to the membrane's alpha and transfer the two
// painted arcs and glint from the final pass to the sphere itself.
function waterBulb(part){
  const paint=part.paint
  part.ghosts={...part.ghosts,13:part.ghosts[12]}
  part.paint=q=>{
    const [x,y,z]=part.T.dir(q)
    const r=Math.hypot(x,y),a=Math.atan2(y,x)
    if(z>0&&((a>1.75&&a<2.75&&Math.abs(r-.8)<.056)
      ||Math.hypot(x+.32,y-.62)<.07))return [11,0,0,3]
    if(z>0&&a>-.9&&a<-.5&&Math.abs(r-.83)<.044)return [16,0,0,1]
    return paint(q)
  }
}

// Quib, Cerebrax and Pyrocumulus paint directly on the posed vertices.
// Split their faces and let the original band renderer shade the pieces.
function facePrint(piece,size,cloud=false){
  const {m}=piece, pts=[],faces=[]
  function emit(a,b,c){
    const i=pts.length
    pts.push(a,b,c)
    faces.push([i,i+1,i+2])
  }
  for(const f of m.faces)for(let k=1;k<f.length-1;k++){
    const [a,b,c]=[f[0],f[k],f[k+1]].map(i=>m.pts[i])
    // The cloud uses room normals for its fire. Preserve fixed facial
    // tones but let varying smoke shade merge within a single patch.
    let n
    if(cloud){
      const [u,v,w]=(piece.flip?[a,c,b]:[a,b,c]).map(piece.o.place)
      n=unit(cross(diff(v,u),diff(w,u)))
    }
    function sample(q){
      const [ramp,shift,fixed]=m.paint(q,n)
      return [ramp,0,0,fixed??(cloud?0:shift)]
    }
    if(artwork(a,b,c,a,b,c,size,sample,emit))emit(a,b,c)
  }
  piece.rest=piece.pos=pts
  piece.m={...m,pts,faces}
}

// Quib and Cerebrax trace their glass in a final pass. Revolve the
// original cut sphere and carry the waterline and curved glints onto it.
function glassDome({r,c,cut,water,tint,rim,dark,wetOver,dryOver},out){
  const bottom=Math.asin(cut)
  const profile=Array.from({length:15},(_,i)=>{
    const a=bottom+(Math.PI/2-bottom)*i/14
    return [Math.sin(a)*r,Math.cos(a)*r]
  })
  const {P,faces}=lathe(profile,32,1,1,0)
  function sample(p){
    const [x,y,z]=unit(p)
    const radius=Math.hypot(x,y),angle=Math.atan2(y,x)
    if(z>0&&((radius>.72&&radius<.88&&angle>1.75&&angle<2.85)
      ||(radius>.42&&radius<.58&&angle>2.05&&angle<2.45)))return ['#ffffff',244]
    if(radius*r>r-1.1)return [y-x>0?rim:dark,184]
    if(water!=null&&Math.abs(y*r-water)<.55)return ['#c8e8ff',220]
    return water!=null&&y*r<water?['#5a8ad0',wetOver]:[tint,dryOver]
  }
  function emit(a,b,d,[color,opacity]){
    if(!opacity)return
    const rgb=color.slice(1).match(/../g).map(v=>linear(parseInt(v,16)/255))
    for(const p of [a,b,d]){
      out.position.push(...p.map((v,i)=>v+c[i]))
      out.color.push(...rgb)
      out.alpha.push(opacity/255)
    }
  }
  function panel(...tri){
    const ink=artwork(...tri,...tri,r*.042,sample,emit)
    if(ink)emit(...tri,ink)
  }
  for(const {v:[a,b,d,e],ring} of faces){
    panel(P[a],P[d],P[b])
    if(ring<profile.length-2)panel(P[a],P[e],P[d])
  }
}

// Barnacle's coil has 230 rings. Keep every third one at full width,
// preserving both ends. Thin the mantle and pool, and halve the spokes
// on small round parts except the eyes. Keep each painted pipe band.
function barnacleRings(part){
  const {m,pos}=part
  const n=m.faces[0][3],rows=pos.length/n
  const round=n===10&&m.group!==8&&m.group!==38
  const step=({1:3,2:2,90:4})[m.group]??(round&&rows===6?2:1)
  if(step===1&&!round)return part
  function vertex(i){
    const row=Math.floor(i/n),col=i%n
    return (row===rows-1?row:row-row%step)*n+(round?col-col%2:col)
  }
  const faces=m.faces.map(f=>[...new Set(f.map(vertex))]).filter(f=>f.length>=3)
  return {...part,m:{...m,faces}}
}

export async function sparky(name){
  const {LIVE}=await import(new URL(LIVE_MODELS[name],base))
  const poses=typeof LIVE.poses==='function'?LIVE.poses():LIVE.poses
  const sequence=poses.idle??poses.stand??poses.turn??Object.values(poses).find(p=>p.frames?.length)
  if(!sequence)throw Error('No reference pose for '+name)
  const pose={...sequence.frames[0], yaw:front[name]??0}
  // The shared sheet's turntable depicts Crescent. New Moon's idle
  // pose carries the dark cloak and the offset eyes of the box art.
  if(name==='four_phases_3d'){
    const {who,c}=poses.new_idle.frames[0]
    Object.assign(pose,{who,c:{...c,yaw:-26,eyes:1.5}})
  }
  if(name==='clerk_of_rime_3d')Object.assign(pose,{face:'grin',headYaw:57})
  if(name==='icebox_gran_3d')Object.assign(pose,{flare:.85,spin:0,shine:.58})
  if(name==='flesh_cabinet')Object.assign(pose,{open:.16,wide:.4})
  if(name==='seam_stalker')Object.assign(pose,{lit:5})
  if(name==='globbo_prime')Object.assign(pose,{lidR:.37,lidL:.27,look:[5,3]})
  const out={position:[],color:[],alpha:[]}
  try{
    // Some pose modules measure animation landmarks while initializing.
    // Discard those transient meshes before capturing the display pose.
    for(const feed of feeds)feed.pieces.length=0
    LIVE.frame(pose)
    const wires=kit.pieces.filter(p=>p.wire)
    for(const [i,part] of [...kit.pieces.filter(p=>!p.wire),...neon.pieces,...maw.pieces,...gem.pieces].entries()){
      part.boiler=name==='gauge_boiler'
      part.diver=name==='patinaut'
      part.cowl=(name==='sporelight_drifter'&&i<9)||(name==='brazier_knight_3d'&&i===0)
      if((name==='four_phases_3d'&&i===24)||(name==='dispensary_kiosk'&&i===14))part.cowl=true
      if((name==='ronin_rewind_3d'||name==='harvester_3d')&&part.two)part.cowl=true
      if(name==='drowned_bather_3d'){
        if(part.two)part.cowl=true
        if(part.mo.ghost)waterBulb(part)
      }
      part.duo=name==='clown_stack'
      part.compact=dense.has(name)
      part.preserveFace=name==='redline_lurker'
      const mesh=name==='prism_titan'&&part.M.faces[0]?.side===1 ? stripeRibbon(part) : part
      const detail=printSizes[name]?.[i]??(part.preserveFace&&i>2?1.38:0)
      if(name==='dispensary_kiosk'&&i===5)kioskScreen(mesh)
      if(name==='hush_behind'&&i===55){
        // A two-sided sheet, with charcoal outside and the eyes on the lining.
        // Preserve the grid and the hem cut-outs on both sides.
        mesh.M={...mesh.M,faces:mesh.M.faces.map(v=>({v}))}
        mesh.cowl=true
        mesh.lined=true
        cast({...mesh,N:mesh.N.map(n=>n.map(v=>-v)),paint:(q,f,n)=>mesh.paint(q,f,n,true)},out,detail)
      }
      cast(mesh,out,detail,name==='scoreblaze'?i:null)
      if(part.boiler&&i===2)gauge(part,pose.needle,out)
    }
    if(name==='clerk_of_rime_3d')frostPane(bands.pieces.find(({m})=>m.group===30))
    const dome=name==='pilot_quib_3d'||name==='cerebrax_3d'
    if(name==='pilot_quib_3d')facePrint(bands.pieces[0],.105)
    if(name==='cerebrax_3d'){
      facePrint(bands.pieces.find(({m})=>m.group===30),.17)
      facePrint(bands.pieces.find(({m})=>m.group===45),.92)
    }
    if(name==='grinning_pyrocumulus_3d'){
      facePrint(bands.pieces.find(({m})=>m.group===1),.55,true)
      for(const p of bands.pieces)p.pos=p.pos.map(p.o.place)
    }
    const bandCast=name==='abbot_barnacle_3d'?{pieces:bands.pieces.map(barnacleRings)}:bands
    legacyCast([seam,doors,bandCast],out,linear)
    if(dome)glassDome(bySource.get(glass).pieces[0],out)
    if(oldDrawers.has(gallery(name)))galleryCast(bySource.get(gallery(name)).pieces,out)
    const wireToys=['ronin_rewind_3d','icebox_gran_3d','snowglobe_oracle_3d','zip_zephyr_3d','ouroboros_engine_rail_3d']
    ornaments(out,wireToys.includes(name)?wires:[])
  } finally {
    for(const feed of feeds)feed.pieces.length=0
  }
  if(!out.position.length) throw Error('Missing Sparky mesh: '+name)
  if(out.alpha.every(a=>a===1)) delete out.alpha
  return out
}

// First-generation Gallery artists each embedded their own renderer.
// Capture whole posed facets after their original light and paint lookup,
// before the screen-space fragment pass. No sprites or depth extrusion.
function galleryProbes(){
  const probes=new Map()
  for(const name of ['wax_wailer','bell_crawler'])probes.set(gallery(name),source=>gridProbe(source,name))
  const before=(source,where,insert)=>{
    if(!source.includes(where))throw Error('Missing original renderer hook '+where)
    return source.replace(where,()=>insert+'\n'+where)
  }
  function shader(source,start,stop){
    const a=source.indexOf(start),b=source.indexOf(stop,a)
    if(a<0||b<0)throw Error('Missing original shader '+start)
    return source.slice(a,b)
  }
  const shadeAt='const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])))'
  for(const name of ['amethyst_crawler','ice_maw','magma_boulder','cone_tusker','spout_tortoise']){
    const points=name==='ice_maw'?'t.p.map(p=>pose(p,t.part))':'t.p'
    const shade=name==='ice_maw'||name==='magma_boulder'?'rp':'t.ramp'
    const ink=name==='cone_tusker'||name==='spout_tortoise'?'t.paint?.(q,tn,back)??':''
    probes.set(gallery(name),source=>before(source,shadeAt,`
      pieces.push({p:${points}.map(([x,y,z])=>[-z,y,x]),uv:t.q,
        size:t.paint?2.52:0,
        sample(q){
          const [m,k]=${ink}[${shade},tn]
          return RAMPS[m][k]
        }})`))
  }
  probes.set(gallery('stripe_grinner'),source=>{
    const paint=shader(source,'if (t.kind === "skin")','// ink where a nearer')
    return before(source,shadeAt,`
      pieces.push({p:t.p,uv:t.uv,size:t.kind==='face' ? .68 : t.kind==='eye' ? .49 : 1.74,
        sample([u,v],tone=tn){
          const grin=M.segs.grin
          {let tn=tone
            ${paint}
            return PAL[tn]
          }
        }})`)
  })
  probes.set(gallery('ranger_gecko'),source=>{
    const paint=shader(source,'let col;\n\t\tif (mat === "skin")','// ink where a nearer')
    return before(source,shadeAt,`
      pieces.push({p:t.p,uv:q,size:t.mat==='head' ? .74 : 2.46,
        sample(q){
          const mat=t.mat,c=tt
          ${paint}
          return COL[col]
        }})`)
  })
  probes.set(gallery('chrome_splat'),source=>before(source,'const [a, b, c] = tri.map((q)',`
      pieces.push({p:tri,uv:meta.uv,size:meta.hole?1.17:0,
        sample(q){
          if(meta.hole&&holes.some(h=>inside(q,h.ring)))return null
          return COLS[meta.col]
        }})`))
  // Three characters mix polygon armour with ray-cast ellipsoids. The
  // original shader sees a unit sphere coordinate and the posed normal.
  for(const name of ['rivet_brute','hazard_ogre','star_gloom']){
    probes.set(gallery(name),source=>{
      const brute=name==='rivet_brute',star=name==='star_gloom'
      const facet=shader(source,'const nrm = unit(cross(sub(R',shadeAt)
      const skin=shader(source,'nrm = unit(add(mul(A[0], L[0] / r[0])','const c4 = paint ? paint(L,')
      const fallback=brute?'[FLESH,spec>1-.018*gloss?7:spec>1-.045*gloss?6:t0]':star?'[BODY,t0]':'[GREEN,t0]'
      source=before(source,'for (const v of faces) {',`
        pieces.push({R:${brute?'R':'Rm'},rest,M:{faces},paint,shade(i0,i1,i2){
          ${facet}
          return q=>{
            const [m,k]=paint?.(q,${star?'':'nRest,'}nrm,t0)??[${brute?'IRON':'base'},t0]
            return RAMPS[m][k]
          }
        }})`)
      return before(source,'const ld = A.map((v, k)',`
        pieces.push({C,A,r,detail:${star?'Math.max(...r)>14':'false'},skin(L){
          const ${skin}
          const ink=paint?.(L,nrm,t0,spec${brute?'':',q'})
          if(ink===false||ink==='hole')return null
          const [m,k]=ink??${fallback}
          return RAMPS[m][k]
        }})`)
    })
  }
  probes.set(gallery('wave_sprite'),source=>{
    // The front pose skips the turntable path. Request its own closed
    // surfaces even at zero turn, then undo the fixed view pitch.
    source=source.replace('if (turn !== 0) for (const [index, part]','for (const [index, part]')
    source=before(source,'if (Math.abs(det) < 1e-6) return;',`
      const mat=wall?M.WATER:a.material,lv=(a.level+b.level+c.level)/3
      const p=[a,b,c].map(v=>[v.x-ORIGIN[0],ORIGIN[1]-v.y,v.z])
      if(!wall&&i<w*h)p.reverse()
      pieces.push({p,one:true,tilt:PITCH,sample:()=>tone(MATS[mat],wall?lv*.8:lv)})`)
    return before(source,'for (let sy = Math.floor(ORIGIN[1] - y - r - 1)',`
      pieces.push({C:[x,y,z],r:[r,r,r],A:[[1,0,0],[0,1,0],[0,0,1]],tilt:PITCH,skin(n){
        const [m,lv]=shade(n,mat),iris=optic?clamp((dot(n,optic)-.86)/.14,0,1):0
        return tone(MATS[m],lv+add-.31*iris)
      }})`)
  })
  return probes
}

function galleryCast(pieces,out){
  function emit(a,b,c,[paint,one]){
    const rgb=paint.slice(0,3).map(v=>linear(v/255))
    out.position.push(...a,...b,...c)
    if(!one)out.position.push(...a,...c,...b)
    for(let i=0;i<(one?3:6);i++){
      out.color.push(...rgb)
      out.alpha.push(1)
    }
  }
  function facet({p,uv=p,sample,size,one=false,tilt}){
    if(tilt){
      const c=Math.cos(tilt),s=Math.sin(tilt)
      p=p.map(([x,y,z])=>[x,y*c+z*s,z*c-y*s])
    }
    const n=cross(diff(p[1],p[0]),diff(p[2],p[0]))
    if(dot(n,n)<1e-12)return
    const color=q=>{
      const c=sample(q)
      if(c===undefined)throw Error('Missing original facet colour')
      return c&&[c,one]
    }
    const ink=size?artwork(...p,...uv,size,color,emit):color(centre(...uv))
    if(ink)emit(...p,ink)
  }
  for(const part of pieces){
    if(part.p){facet(part);continue}
    if(part.skin){
      // Sample the exact analytical primitive with Sparky's own lathe.
      const {C,A,r,tilt,skin}=part,m=Math.max(...r)
      const sides=m<1.6?5:m<4?7:m<9?10:m<17?14:18
      const M=ball(1,1,sides,1,Math.ceil(sides*.61))
      const xyz=M.P.map(u=>C.map((v,j)=>v+u.reduce((s,l,k)=>s+l*r[k]*A[k][j],0)))
      for(const {v} of M.faces)for(let k=1;k<v.length-1;k++){
        const ids=[v[0],v[k],v[k+1]],p=ids.map(i=>xyz[i]),uv=ids.map(i=>M.P[i])
        if(dot(cross(diff(p[1],p[0]),diff(p[2],p[0])),diff(p[0],C))<0){p.reverse();uv.reverse()}
        facet({p,uv,tilt,sample:q=>skin(unit(q)),one:true,size:part.detail?1.29:0})
      }
    }else{
      const {R,rest,shade,paint}=part
      const mid=[0,1,2].map(j=>R.reduce((s,p)=>s+p[j],0)/R.length)
      for(const v of hulls({...part,mid}))for(let k=1;k<v.length-1;k++){
        const ids=[v[0],v[k],v[k+1]]
        facet({p:ids.map(i=>R[i]),uv:ids.map(i=>rest[i]),sample:shade(...ids),one:true,size:paint?2.2:0})
      }
    }
  }
}

// The original point renderer samples named surfaces in grid order. Keep
// their own parameter domains, materials, holes, normals and deformation.
// Only sample spacing changes here. Adjacent samples of the same patch
// supply corners. A missing eye or mouth sample remains an opening.
function gridProbe(source,name){
  const bell=name==='bell_crawler'
  const replace=(key,text)=>{
    if(!source.includes(key))throw Error('Missing '+name+' point patch '+key)
    source=source.replace(key,()=>text)
  }
  replace('return R.frame(', 'return pieces.frame(R.LOOK,')
  replace('const STEP = 0.32;',bell?'const STEP = 1.74;':'const STEP = 1.64;')
  const grid='for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {'
  replace(grid,'const grid=pieces.grid();'+grid+'pieces.slot(grid,i,j);')
  replace('const dl = STEP / r','const globe=pieces.grid(),dl=Math.PI/5')
  replace('dt = dl / Math.max(0.05, cl);','dt=TAU/8;')
  const sphere='V.pt([c[0] + cl * Math.cos(th) * r,'
  replace('for (let th = 0; th < TAU; th += dt)', 'for(let th=0;th<=TAU+.0001;th+=dt)')
  replace(sphere,'pieces.slot(globe,th/dt,(lat+Math.PI/2)/dl),'+sphere)
  if(bell){
    // Each of the four short grid edges already has its own posed corner.
    replace('const nu = Math.max(1, Math.ceil(lu / STEP)), nv = Math.max(1, Math.ceil(lv / STEP));',
      'const nu=Math.ceil(lu/14)||1,nv=Math.ceil(lv/14)||1;')
    replace('dA = STEP / Math.max(1.5, r)','dA=TAU/98')
    replace('az += STEP / 40','az += TAU/98')
    replace('for (const row of T.rows) {',`
      const outer=pieces.grid(98),inner=pieces.grid(98),lip=pieces.grid(98)
      let v=-1
      for (const row of T.rows) {v++;`)
    replace('V.pt(loc(R * c, R * s, h)',`
      const u=98*(.5+Math.atan2(s,c)/TAU)%98
      pieces.slot(outer,u,v);V.pt(loc(R * c, R * s, h)`)
    replace('V.pt(loc(Ri * c, Ri * s, h)','pieces.slot(inner,u,v);V.pt(loc(Ri * c, Ri * s, h)')
    replace('V.pt(loc(R * L.cos, R * L.sin, L.h)',`
      pieces.slot(lip,98*(.5+Math.atan2(L.sin,L.cos)/TAU)%98,q/STEP);
      V.pt(loc(R * L.cos, R * L.sin, L.h)`)
    replace('const P = curve(pts, STEP), n = P.length','const tongueGrid=pieces.grid(),P=curve(pts,STEP),n=P.length')
    replace('for (let th = 0; th < TAU; th += STEP / a) {',
      'for(let th=0;th<=TAU+.0001;th+=TAU/16){pieces.slot(tongueGrid,th*16/TAU,i);')
  }else{
    replace('const P = curve(pts, STEP * 0.8),','const tubeGrid=pieces.grid(),P=curve(pts,STEP*.8),')
    replace('for (let th = 0; th < TAU; th += STEP / Math.max(r, 0.8)) {',
      'for(let th=0;th<=TAU+.0001;th+=TAU/9){pieces.slot(tubeGrid,th*9/TAU,i);')
    replace('for (let s = 0; s <= 1; s += STEP / tall) {',
      'const flameGrid=pieces.grid();for(let s=0;s<=1.0001;s+=1/16){')
    replace('for (let th = 0; th < TAU; th += STEP / Math.max(r, 0.6)) {',
      'for(let th=0;th<=TAU+.0001;th+=TAU/12){pieces.slot(flameGrid,th*12/TAU,s*16);')
    replace('for (const [x, y, z, nx, nz, mat] of puddle) {',
      'const poolGrid=pieces.grid();for(const [x,y,z,nx,nz,mat] of puddle){pieces.slot(poolGrid,x/STEP,z/STEP);')
  }
  return source
}

function pointGrids(pieces){
  pieces.frame=(look,build,{cam})=>{
    const grids=[]
    let row,index
    pieces.grid=(wrap=0)=>{
      const grid={rows:new Map(),wrap}
      grids.push(grid)
      return grid
    }
    pieces.slot=({rows,wrap},u,v)=>{
      const j=Math.round(v)
      if(!rows.has(j))rows.set(j,new Map())
      row=rows.get(j)
      index=wrap?Math.round(u)%wrap:Math.round(u)
    }
    const [cr,cu,ct]=cam,cz=[-cr[2],0,cr[0]]
    const light=cr.map((_,i)=>dot([cr[i],cu[i],ct[i]],look.light))
    const half=unit(light.map((x,i)=>x+ct[i]))
    const rotate=p=>[dot(p,cr),p[1],dot(p,cz)]
    build({ct,light,faces:()=>true,pt(p,n,m,b=0,id,haze,hl){
      if(!row)return
      const l=dot(n,light),r=look.mats[m],gloss=look.gloss
      if(!Number.isFinite(l+b))throw Error('Invalid normal '+JSON.stringify({n,p,m,b,id}))
      const lv=b+(look.emit.includes(m)?0:look.amb+(look.gain??1-look.amb)*Math.max(0,(l+look.wrap)/(1+look.wrap)))
      const shine=gloss?.mats.includes(m)&&(hl&&l>.05||dot(n,half)>gloss.at)
      row.set(index,{p:rotate(p),n:rotate(n),c:shine?gloss.color:r[Math.max(0,Math.min(r.length-1,Math.floor(lv*r.length)))]})
      row=null
    }})
    for(const {rows,wrap} of grids)for(const [j,lane] of rows){
      const next=rows.get(j+1)
      if(!next)continue
      for(const [k,a] of lane){
        const u=wrap?(k+1)%wrap:k+1
        const corners=[a,lane.get(u),next.get(u),next.get(k)].filter(Boolean)
        for(let i=2;i<corners.length;i++){
          const [b,c]=[corners[i-1],corners[i]],p=[a.p,b.p,c.p]
          const n=cross(diff(b.p,a.p),diff(c.p,a.p))
          if(dot(n,centre(a.n,b.n,c.n))<0)p.reverse()
          const paint=b.c===c.c?b.c:a.c
          pieces.push({p,one:true,sample:()=>paint})
        }
      }
    }
    grids.length=0
    row=null
  }
}
