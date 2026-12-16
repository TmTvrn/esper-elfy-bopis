// Three of the first gallery figures predate the shared scene renderer.
// Read the original unprojected facets and sample their original paint.
// These adapters are used only by the offline GLB builder.
import {ball} from '../../../../../esper-elfy-save-sparky/tools/art/kit3d/mesh.mjs'

export function legacyProbes(base,gallery){
  return new Map([
    // This legacy helper re-exports TAU but also needs it in its own scope.
    [new URL('tools/art/legacy/acolyte_nil_3d_kit.mjs',base).href,
      source=>'import {TAU} from "../kit3d/vec.mjs";\n'+source],
    // Thermal Brute quantizes its emissive bands in a final screen pass.
    // Retain that heat at each sample before the renderer zeroes the tone.
    [gallery('thermal_brute'),source=>{
      const hook='return [0, 0, 0]; // to the kit a fixed tone'
      if(!source.includes(hook))throw Error('Thermal paint changed')
      return source.replace(hook,'return [0, 0, clamp(Math.round(heat[i]),0,TOP)]; // baked heat')
    }],
    [gallery('seam_stalker'),source=>{
      // Lift the game's UV-aware pixel shader into a per-facet sampler.
      const start=source.indexOf('const blood = noise(px / 6')
      const end=source.indexOf('// ink where a nearer',start)
      if(start<0||end<0)throw Error('Missing Hushlurk paint')
      const shader=source.slice(start,end).replaceAll('V[i]','v').replaceAll('U[i]','u').replaceAll('LD[i]','light')
      return before(source,'const project = p =>',`
        pieces.push({tris:M.tris, sample(t,light,[px,py,pz],[u,v]){
          const lv=level(light);
          ${shader}
          return PAL[tn];
        },LIGHT});`)
    }],
    [gallery('flesh_cabinet'),source=>before(before(source.replace('(q[1] / TOP) ** 1.3','Math.max(0,q[1] / TOP) ** 1.3'),
      'const A = view(a.p)', 'pieces.push({pts:[a,b,c],paint,inner,view,LIGHT});'),
      'const C = view(c), cx', 'pieces.push({c,r,paint,q,view,LIGHT,id});')],
    [new URL('tools/art/kit3d/band.mjs',base).href,source=>before(source,
      'const g = group < 0 ?', 'pieces.push({m,o,id,rest,pos,flip,both,toneOf,slots});')]
  ])
}
function before(source,marker,insertion){
  if(!source.includes(marker))throw Error('Sparky renderer changed at '+marker)
  return source.replace(marker,()=>insertion+marker)
}
const diff=(a,b)=>a.map((x,i)=>x-b[i])
const mid=(a,b,c)=>a.map((v,i)=>(v+b[i]+c[i])/3)
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=p=>p.map(x=>x/(Math.hypot(...p)||1))
const normal=(a,b,c)=>unit(cross(diff(b,a),diff(c,a)))
const neg=p=>p.map(x=>-x)
function facets(mesh,flip,draw){
  for(const face of mesh.faces){
    const v=face.v??face
    for(let k=1;k<v.length-1;k++)draw(flip?[v[0],v[k+1],v[k]]:[v[0],v[k],v[k+1]],face)
  }
}
function band({m,o,id,rest,pos,flip,both,toneOf,slots},emit){
  facets(m,flip,(ids,f)=>{
    const p=ids.map(i=>pos[i])
    const n=normal(...p)
    const weights=[1/3,1/3,1/3,...ids]
    if(o.skip?.(m,...weights,pos))return
    const q=mid(...ids.map(i=>rest[i]))
    const ink=o.paintFace?m.paint(q,f,n):m.paint(q,n,n)
    if(!ink)return
    let tone=ink[slots.fixed]
    if(tone==null){
      const level=o.toneOf?o.toneOf(n,ink,m,f,id,...weights):toneOf(o.lightOf?o.lightOf(n,m,f,id):dot(n,o.light))
      tone=Math.min(o.top,Math.max(1,level+(ink[1]??0)))
      if(ink[slots.gloss]&&dot(n,o.half)>ink[slots.gloss])tone=o.top
    }
    emit(p,o.ramps[ink[0]][tone],both)
  })
}
function cabinet({pts,c,r,q,paint,inner,view,LIGHT,id},emit){
  function color(q,nm){
    const nv=view(nm),lit=Math.max(0,dot(nv,LIGHT))
    const ink=paint({q,nm,nv,lit,px:Math.round(q[0]),py:Math.round(q[1])})
    if(!ink)throw Error('Missing cabinet color')
    return ink.c??ink
  }
  if(pts){
    const p=pts.map(v=>v.p)
    if(dot(normal(...p),diff(mid(...p),inner))<0)p.reverse()
    emit(p,color(mid(...pts.map(v=>v.q??v.p)),normal(...p)))
  }else{
    // The source traces analytic spheres for its teeth, socket and eye.
    const sphere=ball(r,r,id===3?24:8,r,id===3?16:5)
    facets(sphere,false,indices=>{
      const points=indices.map(i=>sphere.P[i])
      if(dot(normal(...points),mid(...points))<0)points.reverse()
      emit(points.map(p=>p.map((x,i)=>x+c[i])),color(q,unit(mid(...points))))
    })
  }
}
export function legacyCast([seam,doors,bands],out,linear){
  function emit([a,b,c],ink,both=false){
    if(!Math.hypot(...normal(a,b,c)))return
    const rgb=ink.slice(0,3).map(x=>linear(x/255))
    out.position.push(...a,...b,...c)
    out.color.push(...rgb,...rgb,...rgb)
    out.alpha.push(1,1,1)
    if(both)emit([a,c,b],ink)
  }
  for(const {tris,sample,LIGHT} of seam.pieces){
    for(const t of tris){
      const lit=dot(t.n[2]<0?neg(t.n):t.n,LIGHT)
      emit(t.p,sample(t,lit,mid(...t.q),mid(...t.uv)),true)
    }
  }
  for(const entry of doors.pieces)cabinet(entry,emit)
  if(!out.position.length)for(const entry of bands.pieces)band(entry,emit)
}
