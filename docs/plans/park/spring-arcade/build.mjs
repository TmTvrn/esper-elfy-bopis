// Embed the private study for a reviewer who has no development server.
import {build} from '../../../../game/node_modules/vite/dist/node/index.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const root=fileURLToPath(new URL('.',import.meta.url))
const read=p=>readFileSync(resolve(root,p),'utf8')
const three=resolve(root,'../../../../game/node_modules/three')
const result=await build({root,configFile:false,publicDir:false,logLevel:'warn',
 resolve:{alias:[{find:/^three$/,replacement:resolve(three,'build/three.module.js')}]},
 build:{write:false,lib:{entry:resolve(root,'viewer.mjs'),formats:['iife'],name:'SixthBerth'}}})
const [{code},...rest]=[result].flat().flatMap(b=>b.output)
if(rest.length)throw Error('Expected a single offline bundle')
writeFileSync(resolve(root,'Sixth-Berth.html'),read('shell.html.in')
 .replace('/*license*/',()=>read(resolve(three,'LICENSE')))
 .replace('/*viewer*/',()=>code.replace(/[ \t]+$/gm,'').replace(/^[ \t]+/gm,v=>v.replace(/\t/g,'  ')).replace(/<\/script/gi,'<\\/script')))
