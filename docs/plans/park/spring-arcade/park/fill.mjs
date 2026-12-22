// Shelves full of products. fittings.shelve() hands each run its frame: every face is drawn as a printed pack, and runs named
// in fill.json get boards, a price rail and display duplicates. The packs are batched at ctx.finish(), after every room module
// has drawn and moved to its place in the present plan. A duplicate that would poke into another module's display is left
// out: fill-skip.json lists them, and `node park/fill-skip.mjs` measures them again after a display changes. One BatchedMesh
// per level: each pack is an instance, its print is chosen by the atlas cell carried in the alpha of the instance colour.
import * as T from 'three'
import {ctx,V} from '../model.mjs'
import DATA from './fill.json'
import atlasUrl from './fill-atlas.webp?inline'
import SKIP from './fill-skip.json'
import {packGeometry,SHAPES,ROUND,STACKS,HANGS} from './packs.mjs'
import {assign} from './relocate.mjs'

const P=DATA.products
/** Empty facings the player restocks: {level,run,deck,x,y,z,ang,product,need,ids}. x,y,z are park metres, ang turns the front (three.js y). */
export const gaps=[]
/** Packs left turned or pushed back, for facing up: {level,run,deck,x,y,z,ang,product,id}. */
export const untidy=[]
export const fillStats={packs:0,clipped:0,byRun:{},levels:{}}
const meshes={}, queue=[], home=new Map(), deptSpots={}
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const roll=s=>(hash(s)%100003)/100003
const pools={}
for(const [k,p] of Object.entries(P))if(p.shape!=='card')(pools[p.dept]??=[]).push(k)

export const dressed=tag=>DATA.blocks[tag]?DATA.depts[tag.split('/')[0]]:null
/** Product shown on a face whose key is not a product id: a cast, study or trial face takes one of the room's lines. */
function productFor(f,dept){
  const [cat,id]=[f.key.split('/')[0],f.key.slice(f.key.indexOf('/')+1)]
  if(cat==='stock'&&P[id])return id
  const own=(DATA.blocks[dept+'/W']||[]).map(b=>b[2])
  const pool=own.length?[...new Set(own)]:pools[dept]||pools.A4
  return pool[hash(f.key)%pool.length]
}
function add(run,key,shape,w,h,d,u,y,v,o={}){
  const [x,yy,z]=run.where(u,y,v)
  queue.push({level:run.l,run:run.tag,product:key,shape,w,h,d,x,y:yy,z,ang:run.ang+(o.turn||0),own:ctx.own,...o})
  return queue[queue.length-1]
}
/** Draw one sellable or reserved face (same envelope as before) as printed packs. */
export function facePacks(run,f){
  const {tag,p,fam,T:depth}=run
  const key=productFor(f,p), W=f.w/f.cols, J=f.h/f.rows, d=f.d??.04
  const flat=d<=.035
  let shape=flat?'card':P[key].shape
  if(shape==='card'&&!flat)shape='carton'
  for(let m=0;m<Math.max(1,f.n);m++){
    const u=f.x-f.w/2+(m%f.cols+.5)*W, v0=f.y+(Math.floor(m/f.cols)+.02)*J
    const w=W*.956, h=J*.96, dz=flat?.014:ROUND.has(shape)?Math.min(d*.965,w):d*.965
    const vf=flat?.014:.51*d
    add(run,key,shape,w,h,dz,u,v0,vf,{sale:true})
    if(fam==='peg'||fam==='rail')run.part(u,v0+h+.012,(vf+dz/2+depth-.03)/2,.01,.01,depth-.03-vf-dz/2,'#231d40')
  }
}
/** Boards, lips, price rail, tickets and the duplicate packs of one run. */
export function dress(run){
  const {tag,p,T:depth,L,faces,fam,wall,high,part}=run
  const blocks=DATA.blocks[tag], C=DATA.depts[p]
  const island=tag.endsWith('/I')&&depth>=.85
  const decks=[...new Set(blocks.map(b=>b[0]))].sort((a,b)=>a-b).map(v=>v/1000)
  const dark='#1f1834'
  // planks stop short of any face that stands through them
  const spans=y=>{const cut=faces.filter(f=>!/^(atlas|brief)\//.test(f.key)&&f.y<y-.025&&f.y+f.h>y+.02).map(f=>[f.x-f.w/2-.01,f.x+f.w/2+.01]).sort((a,b)=>a[0]-b[0])
    const out=[];let x=.04;for(const [a,b] of cut){if(a-x>.06)out.push([x,a]);x=Math.max(x,b)}if(L-.04-x>.06)out.push([x,L-.04]);return out}
  const vmax=island?depth/2-.015:depth-(wall?.085:.05)
  const plank=(y,a,b,mirror)=>{
    const u=(a+b)/2,len=b-a, V_=v=>mirror?depth-v:v
    const dp=island?depth/2-.01:depth-.05
    part(u,y-.012,V_(.004+dp/2),len,.022,dp,C.board)
    part(u,y-.004,V_(-.004),len,.02,.012,C.lip)
    part(u,y-.033,V_(-.001),len,.034,.008,C.rail)
    // dark under the board: the depth behind the front pack
    if(y>.3)part(u,y-.058,V_(Math.min(vmax+.01,depth-.06)),len,.07,.008,dark)
  }
  const ticket=(u,y,mirror,h)=>{const v=mirror?depth+.008:-.008
    part(u,y-.033,v,.082,.03,.004,'#fffaf0');part(u-.014,y-.033,v+(mirror?.003:-.003),.036,.012,.002,'#2a2346');part(u+.026,y-.033,v+(mirror?.003:-.003),.014,.014,.002,['#e3394f','#2c9c8c','#e8892b'][h%3])}
  decks.forEach(y=>{for(const [a,b] of spans(y)){plank(y,a,b);if(island)plank(y,a,b,true)}})
  // faces that do not sit on a deck get their own short shelf
  for(const f of faces){
    if(/^(atlas|brief)\//.test(f.key)||fam==='peg'||fam==='rail')continue
    if(!decks.some(y=>Math.abs(y-f.y)<.03))part(f.x,f.y-.012,depth/2-(island?depth/4:0),f.w+.03,.022,island?depth/2-.02:depth-.06,C.board)
    if(f.n>0)ticket(f.x,Math.max(.06,f.y),false,hash(f.key))
  }
  const pick=(deptSpots[p]??=[])
  const top=y=>{const i=decks.indexOf(y);return i<decks.length-1?decks[i+1]-.034:Math.max(y+.3,high-.135)}
  blocks.forEach((bk,bi)=>{
    const [dm,xm,key,n,deepest,wm,hm,dmm]=bk
    const y=dm/1000,prod=P[key],shape=prod.shape
    const w=wm/1000,h=Math.min(hm/1000,top(y)-y),room=vmax-.022
    let d=Math.min(dmm/1000,room)
    if(ROUND.has(shape))d=Math.min(d,w)
    if(shape==='card'||shape==='garment')d=Math.min(d,.05)
    const span=n*w+(n-1)*.015,left=xm/1000-span/2
    const behind=deepest>1&&2*d+.035<=room&&shape!=='card'&&shape!=='garment'
    const stack=STACKS.has(shape)&&2*h+.008<=top(y)-y?2:1
    const hangs=(fam==='peg'||fam==='rail')&&HANGS.has(shape)&&d<.12
    if(n>=3)pick.push({tag,bi,score:roll(tag+':'+bi+':spot')})
    for(let i=0;i<n;i++){
      const u=left+i*(w+.015)+w/2
      for(const mirror of island?[false,true]:[false]){
        const vf=v=>mirror?depth-v:v, o={block:bi,slot:i,mirror,deck:y,turn:mirror?Math.PI:0}
        for(let s=0;s<stack;s++){
          const id=tag+':'+bi+':'+i+':'+s+(mirror?'m':''), r=roll(id)
          const front={...o,stack:s,id}
          let v=.022+d/2
          if(r<.036&&s===stack-1)front.gap=true
          else if(r<.066){front.turn+=(roll(id+'t')-.5)*.7;front.messy=true;v+=.012}
          else if(r<.096&&vmax-v-d/2>.07){v+=.045;front.messy=true}
          add(run,key,shape,w*(shape==='wheel'?.96:1),h,d,u,y+s*(h+.004),vf(v),front)
          if(behind&&!mirror&&s===0)add(run,key,'back',w*.93,h*.95,d*.9,u,y,vf(.022+d*1.5+.012),{...o,ghost:true,id:id+'b'})
        }
        if(hangs)part(u,y+h*.95,vf((.022+d+depth-.04)/2),.008,.008,Math.abs(depth-.062-d),'#231d40')
      }
      if(fam==='cubby'&&i===0)part(left-.012,(y+top(y))/2,depth/2,.014,top(y)-y,depth-.1,C.board)
    }
    ticket(xm/1000,y,false,hash(key));if(island)ticket(xm/1000,y,true,hash(key))
  })
}
// ---- batching, at ctx.finish() ----------------------------------------------------------------------------------------
function packBox(q){
  const c=Math.abs(Math.cos(q.ang)),s=Math.abs(Math.sin(q.ang)),ex=(c*q.w+s*q.d)/2-.009,ez=(s*q.w+c*q.d)/2-.009
  return new T.Box3(new T.Vector3(q.x-ex,q.y+.006,-q.z-ez),new T.Vector3(q.x+ex,q.y+q.h-.008,-q.z+ez))
}
// Every opaque triangle already in the scene is an obstacle. A duplicate that one passes through is left out.
function clip(world){
  const S=.6, cells=new Map(), K=(i,j,k)=>i+','+j+','+k
  const each=(b,fn)=>{for(let i=Math.floor(b.min.x/S);i<=Math.floor(b.max.x/S);i++)for(let j=Math.floor(b.min.y/S);j<=Math.floor(b.max.y/S);j++)for(let k=Math.floor(b.min.z/S);k<=Math.floor(b.max.z/S);k++)fn(K(i,j,k))}
  for(const q of queue)if(!q.sale){q.box=packBox(q);each(q.box,k=>{(cells.get(k)||cells.set(k,[]).get(k)).push(q)})}
  const bb=new T.Box3(),tb=new T.Box3(),tri=new T.Triangle(),M=new T.Matrix4(),W=new T.Matrix4(),found=new Set()
  const near=b=>{found.clear();if(b.max.x-b.min.x>30||b.max.z-b.min.z>30){for(const list of cells.values())for(const q of list)if(q.box.intersectsBox(b))found.add(q)}
    else each(b,k=>{for(const q of cells.get(k)||[])if(q.box.intersectsBox(b))found.add(q)});return found}
  world.updateMatrixWorld(true)
  world.traverse(o=>{
    if(!o.isMesh||o.isSkinnedMesh||o.material.transparent||o.userData.noClip)return
    for(let a=o;a;a=a.parent)if(!a.visible||/^(people|night|lid)/.test(a.name))return
    const g=o.geometry,pos=g.attributes.position,ix=g.index,n=(ix?ix.count:pos.count)/3
    g.boundingBox||g.computeBoundingBox()
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
      if(o.isInstancedMesh){o.getMatrixAt(i,M);W.multiplyMatrices(o.matrixWorld,M)}else W.copy(o.matrixWorld)
      bb.copy(g.boundingBox).applyMatrix4(W)
      if(!near(bb).size)continue
      const cand=[...found]
      for(let t=0;t<n;t++){
        const [a,b,c]=[0,1,2].map(k=>ix?ix.getX(3*t+k):3*t+k)
        tri.a.fromBufferAttribute(pos,a).applyMatrix4(W);tri.b.fromBufferAttribute(pos,b).applyMatrix4(W);tri.c.fromBufferAttribute(pos,c).applyMatrix4(W)
        tb.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c)
        for(const q of cand)if(!q.hit&&q.box.intersectsBox(tb)&&q.box.intersectsTriangle(tri))q.hit=o.parent.name+'/'+o.name
      }
    }
  })
}
function material(){
  const atlas=new T.TextureLoader().load(atlasUrl,()=>globalThis.study?.draw?.())
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=8
  const mat=new T.MeshStandardMaterial({roughness:.82,flatShading:true,side:T.DoubleSide})
  const cell=292/4096, n=DATA.grid
  mat.onBeforeCompile=s=>{
    s.uniforms.fillAtlas={value:atlas}
    s.vertexShader='attribute vec4 paint;\nattribute vec2 front;\nvarying vec4 vPaint;\nvarying vec2 vPack;\n'+s.vertexShader.replace('#include <color_vertex>',
      `#include <color_vertex>
      { float c=floor(vColor.a+.5); vec2 f=clamp(front,.012,.988); vPaint=paint;
        vPack=vec2((mod(c,${n}.)+f.x)*${cell}, 1.-(floor(c/${n}.)+1.-f.y)*${cell}); }`)
    s.fragmentShader='uniform sampler2D fillAtlas;\nvarying vec4 vPaint;\nvarying vec2 vPack;\n'+s.fragmentShader.replace('#include <color_fragment>',
      `if(vPaint.a<.5) diffuseColor.rgb=vColor.rgb*vPaint.r;
      else if(vPaint.a<1.5) diffuseColor.rgb=texture2D(fillAtlas,vPack).rgb;
      else if(vPaint.a<2.5) diffuseColor.rgb=vPaint.rgb;
      else diffuseColor.rgb=mix(vColor.rgb,vec3(1.),.5);`).replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*(vPaint.a>.5&&vPaint.a<1.5?.16:.04);`)
  }
  mat.customProgramCacheKey=()=>'park-fill'
  return mat
}
const matrixOf=(q,M=new T.Matrix4())=>M.compose(V(q.x,q.y,q.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),q.ang),new T.Vector3(q.w,q.h,q.d))
// The runs are drawn where the old plan had them. Every pack follows its room, as the shelf under it does.
function follow(){
  const p=new T.Vector3()
  for(const {q,r} of assign(queue.map((q,i)=>({q,l:q.level,x:q.x,y:q.y,z:q.z,sec:0,seq:i,fixed:q.own})))){
    if(!r||r.still)continue
    if(r.drop){q.hit='room';continue}
    const m=r.m.elements;p.set(q.x,q.y,-q.z).applyMatrix4(r.m)
    q.x=p.x;q.y=p.y;q.z=-p.z;q.ang+=Math.atan2(m[8],m[0]);q.level=r.to
  }
}
function build(){
  follow()
  if(/[?&]fill=clip\b/.test(globalThis.location?.search||'')){
    let world=Object.values(ctx.groups)[0];while(world.parent)world=world.parent
    clip(world);ctx.stock.hits=queue.filter(q=>q.hit&&q.hit!=='room').map(q=>q.id)
  }else{const skip=new Set(SKIP);for(const q of queue)if(q.id&&skip.has(q.id))q.hit='display'}
  // one or two nearly empty spots per department
  const empty=new Map()
  for(const [p,list] of Object.entries(deptSpots)){
    list.sort((a,b)=>a.score-b.score)
    for(const s of list.slice(0,list.length>6?2:1))empty.set(s.tag+':'+s.bi,roll(s.tag+':keep'+s.bi))
  }
  for(const q of queue){
    if(q.sale||q.mirror)continue
    const k=q.run+':'+q.block
    if(!empty.has(k))continue
    const n=DATA.blocks[q.run][q.block][3],keep=Math.floor(empty.get(k)*n)
    if(q.slot!==keep){if(q.ghost)q.hit='empty';else{q.gap=true;q.sparse=true}}
  }
  const live=queue.filter(q=>!q.hit)
  for(const q of queue)if(q.hit&&q.hit!=='empty'&&!q.ghost){fillStats.clipped++;const r=fillStats.byRun[q.run]??={};r[q.hit]=(r[q.hit]||0)+1}
  const mat=material(), geo=Object.fromEntries(SHAPES.map(s=>[s,packGeometry(s)]))
  const verts=Object.values(geo).reduce((a,g)=>a+g.attributes.position.count,0)
  const col=new T.Color(), c4=new T.Vector4(), spot=new Map()
  for(const l of [...new Set(live.map(q=>q.level))]){
    const list=live.filter(q=>q.level===l)
    const mesh=new T.BatchedMesh(list.length,verts,0,mat), ids={}
    for(const s of SHAPES)ids[s]=mesh.addGeometry(geo[s])
    mesh.name='packs';mesh.sortObjects=mesh.frustumCulled=mesh.perObjectFrustumCulled=false;mesh.userData.settled=true;mesh.userData.noClip=true
    let tris=0
    for(const q of list){
      const id=mesh.addInstance(ids[q.shape]),p=P[q.product]
      mesh.setMatrixAt(id,matrixOf(q))
      col.set(p.col[0]);mesh.setColorAt(id,c4.set(col.r,col.g,col.b,p.cell))
      const where={level:l,run:q.run,deck:q.deck,x:+q.x.toFixed(3),y:+q.y.toFixed(3),z:+q.z.toFixed(3),ang:+q.ang.toFixed(3),product:q.product}
      if(q.gap){
        mesh.setVisibleAt(id,false)
        const k=q.run+':'+q.block+(q.mirror?'m':'')
        let g=spot.get(k)
        if(!g){g={...where,need:0,ids:[]};spot.set(k,g);gaps.push(g)}
        g.need++;g.ids.push(id)
      }else{tris+=geo[q.shape].attributes.position.count/3;fillStats.packs++}
      if(q.messy){untidy.push({...where,id});home.set(l+':'+id,{...q,ang:q.ang-(q.turn-(q.mirror?Math.PI:0))})}
    }
    ctx.group('fit'+l).add(mesh);meshes[l]=mesh
    fillStats.levels[l]={instances:list.length,triangles:tris}
  }
  queue.length=0
}
/** Put n packs back into a gap (default: all it needs). Returns how many are still missing. */
export function restock(gap,n=gap.need){
  for(const id of gap.ids.splice(0,n))meshes[gap.level].setVisibleAt(id,true)
  gap.need=gap.ids.length;return gap.need
}
/** Turn an untidy pack back square. */
export function faceUp(item){
  const q=home.get(item.level+':'+item.id)
  if(q){meshes[item.level].setMatrixAt(item.id,matrixOf(q));home.delete(item.level+':'+item.id);untidy.splice(untidy.indexOf(item),1)}
}
/** Called at the end of fit(): batch the packs once every other module has drawn. */
export function stockShelves(){
  const finish=ctx.finish
  ctx.finish=()=>{ctx.finish=finish;finish();build()}
  ctx.stock={gaps,untidy,restock,faceUp,stats:fillStats,meshes}
}
