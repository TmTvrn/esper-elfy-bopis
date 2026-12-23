// Finds the display duplicates that would poke into another module's work and writes them to data/shelf-fill-skip.json, so the
// page does not have to measure four million triangles on every visit.
//   node tools/bakes/shelf-fill-skip.mjs        after a shelf, a display or data/shelf-fill.json has changed
import {createRequire} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {execSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'../..'),nm=fs.realpathSync(path.join(root,'../game/node_modules'))
const require=createRequire(import.meta.url)
let chromium;try{({chromium}=require('playwright'))}catch{({chromium}=require(path.join(execSync('npm root -g').toString().trim(),'playwright')))}
const {createServer}=await import(pathToFileURL(path.join(nm,'vite/dist/node/index.js'))),cacheDir=path.join(os.tmpdir(),'vite-fill-'+process.pid)
const page=()=>fs.readFileSync(path.join(root,'index.html'),'utf8').replace('<script>/*viewer*/</script>','<script type="module" src="/src/main.mjs"></script>')
const srv=await createServer({root,configFile:false,publicDir:false,logLevel:'error',cacheDir,
 resolve:{alias:[{find:/^three$/,replacement:path.join(nm,'three/build/three.module.js')},{find:/^three\/addons\//,replacement:path.join(nm,'three/examples/jsm/')}]},
 optimizeDeps:{noDiscovery:true,include:[]},server:{port:0,host:'127.0.0.1',hmr:false,watch:null,fs:{strict:false}},
 plugins:[{name:'shell',configureServer(s){s.middlewares.use((q,r,n)=>{if(q.url.split('?')[0]!=='/__park')return n();r.setHeader('content-type','text/html');r.end(page())})}}]})
await srv.listen();const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({viewport:{width:320,height:180}});p.setDefaultTimeout(300000);p.on('pageerror',e=>console.error(e.message))
 await p.goto(`http://127.0.0.1:${srv.httpServer.address().port}/__park?still&fill=clip`,{waitUntil:'commit'})
 await p.waitForFunction(()=>window.study?.ctx.stock?.hits);const hits=await p.evaluate(()=>study.ctx.stock.hits),stats=await p.evaluate(()=>study.ctx.stock.stats)
 if(process.env.WHY){const why=await p.evaluate(()=>study.ctx.stock.why);for(const id of hits)if(id.startsWith(process.env.WHY))console.log(id,why[id])}
 fs.writeFileSync(path.join(root,'data/shelf-fill-skip.json'),JSON.stringify(hits.sort())+'\n');console.log(hits.length,'left out,',stats.packs,'packs drawn',JSON.stringify(stats.levels))
}finally{await browser.close();await srv.close();fs.rmSync(cacheDir,{recursive:true,force:true})}
process.exit(0)
