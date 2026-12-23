// Shelf-size copies of the Pond Pals sculpts for the Cast Parade gondola, a few hundred triangles each.
//   node tools/bake-shelf-figures.mjs        writes assets/shelf-figures.bin.mjs
const MINIS=[
 ['dewdrop_minnow','Dewdrop Minnow','art-source/shelf-atlas/display-lab/floor/dewdrop-minnow-cast.js#dewdropMinnowCast',.25,420],
 ['drizzle_bead','Drizzle Bead','park/tools/shelf-figure-source.mjs#drizzle',.25,420]
]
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
  for(const row of MINIS){
   const [slug,name,file,...rest]=row,[f,fn]=file.split('#')
   // casts are code and live in the repository; models may live in FIG_SRC
   const full=fn?path.join(repo,f)+'#'+fn:path.join(src,f)
   if(!fs.existsSync(full.split('#')[0])||fs.statSync(full.split('#')[0]).size<300){console.error('missing',slug,f);continue}
   const r=await page.evaluate(async([row])=>(await import('/tools/bake-figures.mjs')).bake(row,''),[[slug,name,fs.realpathSync(full.split('#')[0])+(fn?'#'+fn:''),...rest]])
   out.push(r);console.log(slug,r.was,'->',r.nt,'glow',r.ng,`${r.w}x${r.h}x${r.d}`,Math.round(r.data.length/1024)+'k')
  }
  fs.writeFileSync(path.join(root,'assets/shelf-figures.bin.mjs'),'// Written by tools/bake-shelf-figures.mjs. Do not edit.\nexport const MINIS=[\n'+out.map(({was,...r})=>JSON.stringify(r)).join(',\n')+'\n]\n')
 }finally{await browser.close();await srv.close();fs.rmSync(cacheDir,{recursive:true,force:true})}
}
