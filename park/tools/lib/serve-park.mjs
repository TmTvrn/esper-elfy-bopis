// A Vite server for the park, shared by the dev page and the bakes that need a browser.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createServer} from '../../../game/node_modules/vite/dist/node/index.js'
export const PARK=fileURLToPath(new URL('../..',import.meta.url)),MODULES=resolve(PARK,'../game/node_modules')
export const threeAlias=[{find:/^three$/,replacement:resolve(MODULES,'three/build/three.module.js')},{find:/^three\/addons\//,replacement:resolve(MODULES,'three/examples/jsm/')}]
export const page=()=>readFileSync(resolve(PARK,'index.html'),'utf8').replace('<script>/*viewer*/</script>','<script type="module" src="/src/main.mjs"></script>')
export async function servePark({port=0,watch=false,cacheDir}={}){
 const server=await createServer({root:PARK,configFile:false,publicDir:false,logLevel:'error',appType:'custom',...cacheDir&&{cacheDir},
  resolve:{alias:threeAlias},optimizeDeps:{noDiscovery:true,include:[]},
  server:{port,host:'127.0.0.1',fs:{strict:false},...watch?{}:{hmr:false,watch:null}},
  plugins:[{name:'park-page',configureServer(s){s.middlewares.use(async(q,r,next)=>{const path=q.url.split('?')[0];if(path!=='/'&&path!=='/index.html')return next()
   r.setHeader('content-type','text/html');r.end(await s.transformIndexHtml(q.url,page()))})}}]})
 return server.listen()
}
