// Offline route study. Read the actual terrain function without touching Explore.
import {readFileSync, writeFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const root = new URL('../../../../', import.meta.url)
const three = new URL('archive/gray-store/node_modules/three/', root)
const file = new URL('art-source/shelf-atlas/display-lab/floor/surroundings.js',root)
const hook = registerHooks({
  load(url,ctx,next) {
    if(url.endsWith('/floor/arrival.js?rocks')) return {format:'module',source:readFileSync(new URL(url),'utf8')+'\nexport {starfall}',shortCircuit:true}
    return next(url,ctx)
  },
  resolve(id,ctx,next) {
  if(id==='three') return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
  if(id.startsWith('three/addons/')) return {url:new URL(id.replace('three/addons/','examples/jsm/'),three).href,shortCircuit:true}
  return next(id,ctx)
}})
const src = readFileSync(file,'utf8')+'\nexport {ground,course,orbit}'
const {ground,course,orbit}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
const {starfall}=await import(new URL('./arrival.js?rocks',file))
const {Vector3,Box3,Matrix4,Euler}=await import('three')
hook.deregister()
// Enclose the actual rotated kit parts with world boxes, including both portals.
const rocks=[]
function put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
  const hi=new Vector3(w,h,d).multiplyScalar(.5)
  const transform=new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz)).setPosition(x,y,z)
  rocks.push({type,x,z,box:new Box3(hi.clone().negate(),hi).applyMatrix4(transform)})
}
starfall({put,box:(...args)=>put('box',...args),ball:(x,y,z,r)=>put('bulb',x,y,z,r,r,r)})
assert(rocks.length>100)
const conflicts=new Set()
let rockRun=0
const risk=[]

// Horizontal arc length. Starting east, make one continuous lap without crossing.
const pieces=[], stops=[]
let x=-24,z=-46,bearing=0,s=0
function add(len,k=0) {
  assert(len>0)
  const a=x,b=z,t=bearing
  const pos=d=>k===0 ? [a+d*Math.cos(t),b+d*Math.sin(t)] :
    [a+(Math.sin(t+k*d)-Math.sin(t))/k,b+(Math.cos(t)-Math.cos(t+k*d))/k]
  pieces.push({s,len,k,pos})
  ;[x,z]=pos(len)
  s+=len
  bearing+=k*len
}
function bend(dir) {add(9*Math.PI,dir/18)}
function stop(name,y) {stops.push({name,x,z,y,s})}

stop('Luna Garden',7)
add(71); bend(1); add(59); bend(1); add(47)
stop('Sky Hall',10.8)
add(50); bend(-1); add(11); bend(-1); add(41)
stop('Crown Fern',18)
add(88); bend(-1); add(105)
stop('Glass River',11)
add(53); bend(-1); add(79)
stop('Night Meadow',16)
add(84); bend(-1); add(16); bend(-1); add(60)
stop('Luna Garden',7)
assert(Math.hypot(x+24,z+46)<1e-7 && Math.abs(Math.sin(bearing))<1e-7)
const total=s
const getPiece=d=>pieces.find(p=>d<=p.s+p.len+1e-7)
function position(d) {
  const i=stops.findIndex(t=>t.s>d)
  const b=stops[i===-1?stops.length-1:i],a=stops[i===-1?stops.length-2:i-1]
  const start=a.s+(a.name==='Sky Hall'?31:12)
  const end=b.s-(b.name==='Sky Hall'?31:12)
  const u=Math.min(1,Math.max(0,(d-start)/(end-start)))
  const p=getPiece(d)
  return [...p.pos(d-p.s),a.y+(b.y-a.y)*u*u*(3-2*u)]
}
let grade=0, gap=Infinity,cut=0,maxDepth=0,sky=0,lowest=Infinity,top=0
const route=[],profile=[],platforms=[]
const accel=1.6, dwell=6
let clock=0
for(let i=1;i<stops.length;i++) {
  const a=stops[i-1],b=stops[i]
  const count=Math.ceil((b.s-a.s)*5)
  const ds=(b.s-a.s)/count
  const samples=Array.from({length:count+1},(_,j)=>{
    const d=a.s+j*ds
    const [x,z,y]=position(d), h=ground(x,z)
    return {x,z,y,h,d,v:j===0||j===count?0:(getPiece(d).k?5.6:11)}
  })
  for(const order of [samples,[...samples].reverse()]){
    for(let j=1;j<order.length;j++)
      order[j].v=Math.min(order[j].v,Math.sqrt(order[j-1].v**2+2*accel*ds))
  }
  platforms.push({...a,t:clock})
  route.push([a.x,a.z,a.y,clock])
  clock+=dwell
  route.push([a.x,a.z,a.y,clock])
  assert(!getPiece(a.s+11).k && !getPiece((a.s+total-11)%total).k)
  for(let j=1;j<=count;j++){
    const {x,z,y,h,d,v}=samples[j],prev=samples[j-1]
    grade=Math.max(grade,Math.abs(y-prev.y)/ds)
    gap=Math.min(gap,Math.hypot(x-orbit.x,z-orbit.z)-orbit.r-2.1)
    if(h>y-1) cut+=ds
    if(x>25 && x<67 && z>-52 && z<60){
      // Include horizontal bend overhang and a half step of sample allowance.
      const sweep=new Box3(new Vector3(x-2.1,y-1.1,z-2.1),new Vector3(x+2.1,y+3.7,z+2.1))
      const hits=rocks.filter(r=>r.box.intersectsBox(sweep))
      if(hits.length) {
        hits.forEach(r=>conflicts.add(r))
        rockRun+=ds
        risk.push([x,z])
      }
    }
    maxDepth=Math.max(maxDepth,h-y)
    if(Math.abs(x)<=30 && z>0 && z<70) {
      assert(Math.abs(z-49)<1e-6)
      assert(z-2.1>46.5, "Sky Hall clips the Attic rear wall")
      sky+=ds;lowest=Math.min(lowest,y);top=Math.max(top,y)
    }
    clock+=2*ds/(v+prev.v)
    if(j%5===0 || j===count) {
      route.push([x,z,y,clock])
      profile.push([d,h,y])
    }
  }
}
console.log('Starfall envelopes',rocks.length,'possible overlaps along',rockRun.toFixed(1),'m',
  [...conflicts].map(r=>[r.type,r.x,r.z]))
console.table(platforms.map(({name,x,z,y,t})=>({name,x:Math.round(x),z:+z.toFixed(1),y,arrive:+t.toFixed(1)})))
console.log({total,clock,grade,gap,cut,maxDepth,sky,lowest,top})
assert(gap>0 && grade<.12 && sky>59 && sky<61)
assert(Math.abs(lowest-10.8)<.001 && Math.abs(top-10.8)<.001)
// Sample height bands in the visible frame. The stream uses the game's smoothed course.
const heights=[]
for(let z=116;z>=-116;z-=2){
  const row=[]
  for(let x=-118;x<=118;x+=2)row.push(Math.round(ground(x,z)*10)/10)
  heights.push(row)
}
if(process.argv[2]) writeFileSync(process.argv[2],JSON.stringify({route,profile,heights,stream:course().map(p=>[p.x,p.z]),platforms,clock,total,grade,gap,cut,rockRun,risk},(_,v)=>typeof v==='number'?+v.toFixed(3):v))
