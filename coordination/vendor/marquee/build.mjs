// A private, self-contained WebGL collectible. No runtime server or CDN.
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const here=new URL('.',import.meta.url)
const game=new URL('../../../archive/gray-store/',here)
const art=new URL('../../../art-source/shelf-atlas/display-lab/studies/astra/production/series/retail/',here)
const three=new URL('node_modules/three/',game)
function illustration(id){
  const bytes=readFileSync(new URL(id+'.png',art))
  assert.equal(bytes.readUInt32BE(0),0x89504e47,'Check the Git LFS download for '+id)
  return 'data:image/png;base64,'+bytes.toString('base64')
}

export async function page(){
  const require=createRequire(new URL('package.json',game))
  const {rolldown}=await import(pathToFileURL(require.resolve('rolldown')))
  const bundle=await rolldown({input:fileURLToPath(new URL('viewer.js',here)),
    resolve:{alias:{three:fileURLToPath(new URL('build/three.module.js',three))}},platform:'browser'})
  const {output}=await bundle.generate({format:'iife',minify:true})
  await bundle.close()
  assert.equal(output.length,1)
  assert.equal(output[0].imports.length,0)
  const license=readFileSync(new URL('LICENSE',three),'utf8')
  return readFileSync(new URL('layout.html',here),'utf8')
    .replace('JAVASCRIPT',()=>'/* Three.js\n'+license+'*/\n'+output[0].code.replace(/<\/script/gi,'<\\/script'))
    .replace('src="ORIGINAL"',()=>'src="'+illustration('sipzip-in-use')+'"')
    .replace('src="BOTTLES"',()=>'src="'+illustration('sipzip-bottle-lineup')+'"')
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [file]=process.argv.slice(2)
  assert.ok(/\.html$/i.test(file),'Usage: node build.mjs output.html')
  const html=await page()
  writeFileSync(file,html)
  console.log(file+' · '+Buffer.byteLength(html)+' bytes')
}
