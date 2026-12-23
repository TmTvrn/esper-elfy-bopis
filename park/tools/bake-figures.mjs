// Bakes modelled characters into park/figures.bin.mjs: a few thousand flat one-colour triangles each.
//   node park/figures-bake.mjs              all of LIST
//   FIG_SRC=<folder>  where the LFS files have been fetched, laid out like the repository (default: the repository)
// To add a figure, add a row to LIST, fetch its file (git lfs pull --include=<path>) and run this again.
// Left out on looking: patchgrowl (reads as a cat), globule (reads as a person), scenery/fort (studded bricks, another maker's),
// hatch (a dragon), spume (reads as a bear), groundkeep (chest marks read as letters).
// A row: slug, name, source (.glb or a cast module#export), height in metres, triangles, and extras
// { w: widest it may be, turn: quarter turns to bring its front to the south }.

const LAB='art-source/shelf-atlas/display-lab/',N=LAB+'studies/neon/'
const vendor=n=>N+`vendor-art/sculpts/${n}/${n}.glb`,cast=(f,e)=>LAB+`floor/${f}.js#${e}`
const G=2000,C=1600,H=4000
export const LIST=[
 // gallery characters, street size
 ['nova_twinkle','Nova Twinkle',vendor('nova_twinkle'),1.45,G],['pluvia_grey','Pluvia Grey',vendor('rain_belle'),1.6,G],
 ['vitreel','Vitreel',N+'batch-4/vitreel/vitreel_b4.glb',1.6,G],['puffpet','Puffpet',vendor('gem_grinner'),1.2,G],
 ['trunkle','Trunkle',vendor('maw_chest'),1.25,G],['bow_spectra','Bow Spectra',vendor('prism_titan'),1.8,G],
 ['lullabane','Lullabane',N+'batch-2/polish/moon-harlequin/moon_harlequin_b2_refmatch.glb',1.75,G],
 ['lanterngrin','Lanterngrin',vendor('lanterngrin'),1.6,G],['orbitot','Orbitot',vendor('orbitot'),1.2,G],
 ['periscout','Periscout',vendor('goggle_strider'),1.4,G],['buzzglow','Buzzglow',vendor('neon_box'),1.3,G],
 ['crinkleton','Crinkleton',N+'batch-4/crinkleton/crinkleton_b4.glb',1.4,G],['scoreblaze','Scoreblaze',N+'batch-5/scoreblaze/scoreblaze_b5.glb',1.5,G],
 ['tidebauble','Tidebauble',vendor('tidebauble'),1.3,G],
 ['isolde_coldfire','Isolde Coldfire',vendor('frost_puff'),1.55,G],['countess_driftbell','Countess Driftbell',vendor('jelly_ballerina'),1.65,G],
 ['snorkmaw','Snorkmaw',vendor('hazard_ogre'),1.7,G],['drizzle_bead','Drizzle Bead',vendor('drip_harpist'),1.5,G],['dahl_ironbloom','Dahl Ironbloom',vendor('jet_knuckle'),1.7,G],
 ['hush_behind','Hush-Behind',N+'batch-2/polish/hush-behind-hem-fix/hush_behind_b2_hemfix.glb',1.8,2400],
 ['sporelight_drifter','Sporelight Drifter',N+'batch-2/sporelight-drifter/sporelight_drifter_b2.glb',1.6,G],['thornwail','Thornwail',N+'batch-4/thornwail/thornwail_b4.glb',1.7,G],
 ['boggleflop','Boggleflop',vendor('boggleflop'),1.2,G],['chalkfiend','Chalkfiend',vendor('chalkfiend'),1.35,G],['quillbreach','Quillbreach',vendor('quillbreach'),1.45,G],
 // water, goo and stone casts built in code
 ['drainspout','Drainspout',cast('wave-cast','waveCast'),1.5,C],['brine','Brine',cast('brine-cast','brineCast'),1.5,C],['polyp','Polyp',cast('polyp-cast','polypCast'),1.25,C],
 ['lagoon','Lagoon',cast('lagoon-cast','lagoonCast'),1.3,C],['geyser','Geyser',cast('geyser-cast','geyserCast'),1.5,C],
 ['puddle','Puddle',cast('puddle-cast','puddleCast'),1.2,C],['wrack','Wrack',cast('wrack-cast','wrackCast'),1.4,C],
 ['plasmo','Plasmo',cast('plasmo-cast','plasmoCast'),1.3,C],
 ['shardling','Shardling',cast('shardling','shardling'),1.2,C],['vug','Vug',cast('vug-cast','vugCast'),1.3,C],
 // oversized department pieces
 ...[['compact','Giant Mirror Box',2.2],['windup','Giant Wind-up',2.4],['crayons','Giant Crayons',2.4],['rail','Giant Toy Engine',2.0],
   ['harp','Giant Locket',2.7],['gloop','Giant Star Press',2.2],['drums','Giant Block Castle',2.2]].map(([s,n,h])=>['big_'+s,n,LAB+`scenery/${s}.glb`,h,H,{w:2.3}]),
 ...[['tread','Giant Tread',2.3],['skate','Giant Skate',2.0],['oven','Giant Oven',2.4]].map(([s,n,h])=>['big_'+s,n,`art-source/departments/${s}.glb`,h,H,{w:2.3}]),
 // walk-up landmarks and the greeter
 ['wander_stage','Wander Stage','art-source/landmarks/wander-stage.glb',3,5000,{w:3.6}],['sighing_arch','Sighing Arch','art-source/landmarks/sighing-arch.glb',3,5000,{w:3.6}],
 ['the_forgotten','The Forgotten','art-source/landmarks/the-forgotten.glb',2.8,5000,{w:3.6}],['hushery','Hushery','art-source/landmarks/hushery.glb',3,5000,{w:3.6}],
 ['ollo','Ollo','art-source/ollo/ollo.glb',1.5,G]
]

// ---------------------------------------------------------------- in the browser
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),srgb=v=>v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055

// Triangles of a source as {p:[3 points], col(u,v,w) -> [r,g,b,glow] linear}
async function source(path,T){
 const [file,fn]=path.split('#'),tris=[]
 const pixels=new Map()
 const read=tex=>{if(!tex?.image)return null;if(!pixels.has(tex)){const i=tex.image,c=new OffscreenCanvas(i.width,i.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,i.width,i.height)
     pixels.set(tex,(u,v)=>{const x=Math.min(d.width-1,(u-Math.floor(u))*d.width|0),y=Math.min(d.height-1,(v-Math.floor(v))*d.height|0),o=(y*d.width+x)*4;return [lin(d.data[o]/255),lin(d.data[o+1]/255),lin(d.data[o+2]/255)]})}
   return pixels.get(tex)}
 const addGeo=(geo,mat,matrix)=>{
   const P=geo.attributes.position,I=geo.index,U=geo.attributes.uv,K=geo.attributes.color,v=new T.Vector3()
   const map=read(mat?.map),em=read(mat?.emissiveMap),base=mat?.color?mat.color.toArray():[1,1,1]
   const glow=mat?.emissive?mat.emissive.toArray().map(c=>c*(mat.emissiveIntensity??1)):[0,0,0],n=I?I.count:P.count
   for(let i=0;i<n;i+=3){
     const id=[0,1,2].map(k=>I?I.getX(i+k):i+k),p=id.map(j=>{v.fromBufferAttribute(P,j);if(matrix)v.applyMatrix4(matrix);return v.toArray()})
     const uv=U&&id.map(j=>[U.getX(j),U.getY(j)]),vc=K&&id.map(j=>[K.getX(j),K.getY(j),K.getZ(j)])
     tris.push({p,col:w=>{
       let c=[...base],g=[...glow]
       if(uv){const u=w[0]*uv[0][0]+w[1]*uv[1][0]+w[2]*uv[2][0],t=w[0]*uv[0][1]+w[1]*uv[1][1]+w[2]*uv[2][1]
         if(map){const s=map(u,t);c=c.map((x,k)=>x*s[k])}
         if(em){const s=em(u,t);g=g.map((x,k)=>x*s[k])}}
       if(vc)c=c.map((x,k)=>x*(w[0]*vc[0][k]+w[1]*vc[1][k]+w[2]*vc[2][k]))
       const lit=Math.max(...g)>.3
       return [...c.map((x,k)=>Math.min(1,lit?Math.max(x,g[k]):x)),lit?1:0]}})
   }
 }
 if(fn){
   const made=(await import(/* @vite-ignore */'/@fs'+file))[fn]()
   if(made.isBufferGeometry)addGeo(made,null)
   else{made.updateMatrixWorld(true);made.traverse(o=>o.isMesh&&addGeo(o.geometry,{color:o.material.color},o.matrixWorld))}
 }else{
   const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
   const g=await new GLTFLoader().loadAsync('/@fs'+file);g.scene.updateMatrixWorld(true)
   g.scene.traverse(o=>o.isMesh&&o.visible&&addGeo(o.geometry,Array.isArray(o.material)?o.material[0]:o.material,o.matrixWorld))
 }
 return tris
}

// Quadric error edge collapse on a welded mesh. V: points, F: index triples. Stops at `want` triangles.
function collapse(V,F,want){
 let alive=F.length
 if(alive<=want)return F
 const Q=V.map(()=>new Float64Array(10)),VF=V.map(()=>new Set())
 const plane=(n,d,w,q)=>{const [a,b,c]=n;[a*a,a*b,a*c,a*d,b*b,b*c,b*d,c*c,c*d,d*d].forEach((x,i)=>q[i]+=x*w)}
 const normal=(a,b,c)=>cross(sub(b,a),sub(c,a))
 const edges=new Map()
 F.forEach((f,i)=>{const n=normal(V[f[0]],V[f[1]],V[f[2]]),l=Math.hypot(...n)||1,u=n.map(x=>x/l),d=-dot(u,V[f[0]])
   for(const j of f){VF[j].add(i);plane(u,d,l,Q[j])}
   for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3],key=a<b?a+'_'+b:b+'_'+a;const e=edges.get(key);if(e)e.n++;else edges.set(key,{a,b,n:1,u})}})
 // open rims are held by a wall across them
 for(const e of edges.values())if(e.n===1){const n=cross(sub(V[e.b],V[e.a]),e.u),l=Math.hypot(...n)||1,u=n.map(x=>x/l),d=-dot(u,V[e.a]),w=dot(sub(V[e.b],V[e.a]),sub(V[e.b],V[e.a]))*4;plane(u,d,w,Q[e.a]);plane(u,d,w,Q[e.b])}
 const err=(q,[x,y,z])=>q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9]
 const heap=[],push=x=>{heap.push(x);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].c<=heap[i].c)break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}}
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let l=2*i+1,r=l+1,m=i;if(l<heap.length&&heap[l].c<heap[m].c)m=l;if(r<heap.length&&heap[r].c<heap[m].c)m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top}
 const stamp=new Int32Array(V.length)
 const offer=(a,b)=>{const q=Q[a].map((x,i)=>x+Q[b][i]),mid=V[a].map((x,i)=>(x+V[b][i])/2);let best=null,c=Infinity
   for(const p of [V[a],V[b],mid]){const e=err(q,p);if(e<c){c=e;best=p}}
   const d=sub(V[a],V[b]);push({c:c+dot(d,d)*1e-7,a,b,p:best,sa:stamp[a],sb:stamp[b]})}
 for(const e of edges.values())offer(e.a,e.b)
 const dead=new Uint8Array(F.length)
 while(alive>want&&heap.length){
   const {a,b,p,sa,sb}=pop();if(stamp[a]!==sa||stamp[b]!==sb)continue
   // refuse a move that would turn a face over
   let flip=false
   for(const v of [a,b])for(const i of VF[v]){const f=F[i];if(f.includes(a)&&f.includes(b))continue
     const pts=f.map(j=>V[j]),moved=f.map(j=>j===v?p:V[j]),n0=normal(...pts),n1=normal(...moved)
     if(dot(n0,n1)<.2*Math.hypot(...n0)*Math.hypot(...n1)){flip=true;break}}
   if(flip)continue
   V[a]=p;Q[a]=Q[a].map((x,i)=>x+Q[b][i]);stamp[a]++;stamp[b]++
   for(const i of VF[b]){const f=F[i]
     if(f.includes(a)){dead[i]=1;alive--;for(const j of f)if(j!==b)VF[j].delete(i)}
     else{f[f.indexOf(b)]=a;VF[a].add(i)}}
   VF[b].clear()
   const near=new Set();for(const i of VF[a])for(const j of F[i])if(j!==a)near.add(j)
   for(const j of near)offer(a,j)
 }
 return F.filter((f,i)=>!dead[i])
}

export async function bake([slug,name,path,height,budget,opt={}],root){
 const T=await import('three'),tris=await source(path.startsWith('/')?path:root+'/'+path,T)
 // stand it: feet at 0, centred, scaled to its height (and no wider than allowed), front to the south
 const turn=(opt.turn||0)*Math.PI/2,ct=Math.round(Math.cos(turn)),st=Math.round(Math.sin(turn))
 for(const t of tris)t.p=t.p.map(([x,y,z])=>[x*ct+z*st,y,z*ct-x*st])
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const t of tris)for(const p of t.p)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}
 const size=sub(hi,lo),s=Math.min(height/size[1],(opt.w||Math.max(2,height*1.3))/Math.max(size[0],size[2]))
 for(const t of tris)t.p=t.p.map(p=>[(p[0]-(lo[0]+hi[0])/2)*s,(p[1]-lo[1])*s,(p[2]-(lo[2]+hi[2])/2)*s])
 const W=size[0]*s,Hh=size[1]*s,D=size[2]*s

 // coloured points all over the original surface
 const area=t=>Math.hypot(...cross(sub(t.p[1],t.p[0]),sub(t.p[2],t.p[0])))/2,total=tris.reduce((a,t)=>a+area(t),0)
 const cell=Math.max(W,Hh,D)/60,grid=new Map(),key=(i,j,k)=>(i+512)*1048576+(j+512)*1024+(k+512)
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 for(const t of tris){
   const n=cross(sub(t.p[1],t.p[0]),sub(t.p[2],t.p[0])),l=Math.hypot(...n)||1,u=n.map(x=>x/l),many=Math.max(3,Math.round(area(t)/total*160000))
   for(let i=0;i<many;i++){let a=rnd(),b=rnd();if(a+b>1){a=1-a;b=1-b}
     const w=[1-a-b,a,b],p=[0,1,2].map(k=>w[0]*t.p[0][k]+w[1]*t.p[1][k]+w[2]*t.p[2][k]),id=key(...p.map(x=>Math.floor(x/cell)))
     let c=grid.get(id);if(!c)grid.set(id,c=[]);c.push({p,u,c:t.col(w)})}
 }
 const nearest=(p,u)=>{const [i,j,k]=p.map(x=>Math.floor(x/cell));let best=null,d=Infinity
   for(let r=1;r<8&&!best;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++)for(const q of grid.get(key(i+a,j+b,k+c))||[]){
     const e=sub(q.p,p),v=dot(e,e)*(dot(q.u,u)>.2?1:6);if(v<d){d=v;best=q}}
   return best?.c||[.5,.5,.5,0]}

 // weld, thin, then split where one colour is not enough to tell the story
 const V=[],ids=new Map(),weld=p=>{const k=p.map(x=>Math.round(x/Hh*4000)).join();if(!ids.has(k)){ids.set(k,V.length);V.push(p)}return ids.get(k)}
 let F=tris.map(t=>t.p.map(weld)).filter(f=>f[0]!==f[1]&&f[1]!==f[2]&&f[0]!==f[2])
 F=collapse(V,F,Math.round(budget*.62))
 const PTS=[[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45],[.8,.1,.1],[.1,.8,.1],[.1,.1,.8]]
 const paint=f=>{
   const [a,b,c]=f.map(j=>V[j]),n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n)||1,u=n.map(x=>x/l)
   const got=PTS.map(w=>nearest([0,1,2].map(k=>w[0]*a[k]+w[1]*b[k]+w[2]*c[k]),u)),see=x=>[srgb(x[0]),srgb(x[1]),srgb(x[2])]
   const S=got.map(see),mean=[0,1,2].map(k=>S.reduce((t,x)=>t+x[k],0)/S.length)
   const dist=x=>(x[0]-mean[0])**2+(x[1]-mean[1])**2+(x[2]-mean[2])**2
   let best=0;S.forEach((x,i)=>{if(dist(x)<dist(S[best]))best=i})
   const spread=S.reduce((t,x)=>t+dist(x),0)/S.length
   return {f,col:S[best],glow:got.filter(x=>x[3]).length>5,err:spread*Math.sqrt(l/2)}
 }
 const ek=(a,b)=>a<b?a*1e6+b:b*1e6+a
 let faces=new Set(F.map(paint));const at=new Map()
 const link=x=>{for(let i=0;i<3;i++){const k=ek(x.f[i],x.f[(i+1)%3]);if(!at.has(k))at.set(k,new Set());at.get(k).add(x)}}
 const unlink=x=>{for(let i=0;i<3;i++)at.get(ek(x.f[i],x.f[(i+1)%3]))?.delete(x);faces.delete(x)}
 faces.forEach(link)
 while(faces.size<budget-1){
   const want=[...faces].sort((a,b)=>b.err-a.err).slice(0,Math.max(1,Math.min(80,(budget-faces.size)>>2)));let did=0
   for(const x of want){
     if(!faces.has(x)||faces.size>=budget-1||x.err<2e-6)continue
     let e=0,len=0;for(let i=0;i<3;i++){const d=sub(V[x.f[i]],V[x.f[(i+1)%3]]),l=dot(d,d);if(l>len){len=l;e=i}}
     if(len<(Hh/220)**2){x.err=0;continue}
     const a=x.f[e],b=x.f[(e+1)%3],m=V.length;V.push(V[a].map((v,k)=>(v+V[b][k])/2));did++
     for(const y of [...at.get(ek(a,b))]){
       unlink(y)
       for(const g of [y.f.map(j=>j===a?m:j),y.f.map(j=>j===b?m:j)]){const z=paint(g);faces.add(z);link(z)}
     }
   }
   if(!did)break
 }

 // pack: 16 bit points, 16 bit indices, one 8 bit colour a triangle; glowing triangles last
 const list=[...faces].sort((a,b)=>a.glow-b.glow),used=new Map(),pts=[]
 const idx=list.flatMap(x=>x.f.map(j=>{if(!used.has(j)){used.set(j,pts.length);pts.push(V[j])}return used.get(j)}))
 const span=Math.max(W/2,Hh,D/2),q=span/32767
 const P=new Int16Array(pts.flatMap(p=>p.map(v=>Math.round(v/q)))),I=new Uint16Array(idx),C=new Uint8Array(list.length*3)
 const contact=Math.min(.3,Hh*.22)
 list.forEach((x,i)=>{const y=x.f.reduce((t,j)=>t+V[j][1],0)/3,dark=x.glow?1:.74+.26*Math.min(1,y/contact);x.col.forEach((v,k)=>C[i*3+k]=Math.round(Math.max(0,Math.min(1,v*dark))*255))})
 const bytes=new Uint8Array(P.byteLength+I.byteLength+C.byteLength);bytes.set(new Uint8Array(P.buffer));bytes.set(new Uint8Array(I.buffer),P.byteLength);bytes.set(C,P.byteLength+I.byteLength)
 let bin='';for(let i=0;i<bytes.length;i+=32768)bin+=String.fromCharCode(...bytes.subarray(i,i+32768))
 const cm=v=>Math.round(v*100)/100
 return {slug,name,w:cm(W),h:cm(Hh),d:cm(D),q,nv:pts.length,nt:list.length,ng:list.filter(x=>x.glow).length,was:tris.length,data:btoa(bin)}
}

// ---------------------------------------------------------------- in node
if(typeof window==='undefined'){
 const {createRequire}=await import('node:module'),{fileURLToPath,pathToFileURL}=await import('node:url'),fs=await import('node:fs'),path=await import('node:path'),os=await import('node:os'),{execSync}=await import('node:child_process')
 const here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'..'),repo=path.resolve(here,'../..'),src=path.resolve(process.env.FIG_SRC||repo)
 const require=createRequire(import.meta.url)
 let chromium;try{({chromium}=require('playwright'))}catch{({chromium}=require(path.join(execSync('npm root -g').toString().trim(),'playwright')))}
 const nm=fs.realpathSync(path.join(repo,'game/node_modules')),vite=await import(pathToFileURL(path.join(nm,'vite/dist/node/index.js')))
 const cacheDir=path.join(os.tmpdir(),'vite-figures-'+process.pid)
 const srv=await vite.createServer({root,configFile:false,publicDir:false,logLevel:'error',cacheDir,
  resolve:{alias:[{find:/^three$/,replacement:path.join(nm,'three/build/three.module.js')},{find:/^three\/addons\//,replacement:path.join(nm,'three/examples/jsm/')}]},
  optimizeDeps:{noDiscovery:true,include:[]},server:{port:0,host:'127.0.0.1',hmr:false,watch:null,fs:{strict:false}},
  plugins:[{name:'bake',configureServer(s){s.middlewares.use((q,r,n)=>{if(q.url!=='/__bake')return n();r.setHeader('content-type','text/html');r.end('<!doctype html><title>bake</title>')})}}]})
 await srv.listen();const browser=await chromium.launch()
 try{
  const page=await browser.newPage();page.setDefaultTimeout(0);page.on('pageerror',e=>console.error(e.message))
  await page.goto(`http://127.0.0.1:${srv.httpServer.address().port}/__bake`)
  const out=[]
  for(const row of LIST){
   const [slug,name,file,...rest]=row,[f,fn]=file.split('#')
   // casts are code and live in the repository; models may live in FIG_SRC
   const full=fn?path.join(repo,f)+'#'+fn:path.join(src,f)
   if(!fs.existsSync(full.split('#')[0])||fs.statSync(full.split('#')[0]).size<300){console.error('missing',slug,f);continue}
   const r=await page.evaluate(async([row])=>(await import('/tools/bake-figures.mjs')).bake(row,''),[[slug,name,fs.realpathSync(full.split('#')[0])+(fn?'#'+fn:''),...rest]])
   out.push(r);console.log(slug,r.was,'->',r.nt,'glow',r.ng,`${r.w}x${r.h}x${r.d}`,Math.round(r.data.length/1024)+'k')
  }
  fs.writeFileSync(path.join(root,'assets/figures.bin.mjs'),'// Written by tools/bake-figures.mjs. Do not edit.\nexport const FIGURES=[\n'+out.map(({was,...r})=>JSON.stringify(r)).join(',\n')+'\n]\n')
  // floor sizes for the walking check in plan/layout_kit.py
  fs.writeFileSync(path.join(root,'data/figure-sizes.json'),JSON.stringify(Object.fromEntries(out.map(r=>['fig_'+r.slug,[r.w,r.d]])))+'\n')
  console.log(out.length,'figures',Math.round(fs.statSync(path.join(root,'assets/figures.bin.mjs')).size/1024),'kB',out.reduce((a,r)=>a+r.nt,0),'triangles')
 }finally{await browser.close();await srv.close();fs.rmSync(cacheDir,{recursive:true,force:true})}
}
