// Reuse the shelf's kit meshes, sample controls and synthesized sound offline.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const dir=new URL('.',import.meta.url),game=new URL('../../../game/',dir)
const lab=new URL('../art-source/shelf-atlas/display-lab/',game)
const three=new URL('node_modules/three/',game)
const require=createRequire(new URL('package.json',game))
const {rolldown}=await import(pathToFileURL(require.resolve('rolldown')))
const uri=(p,type)=>'data:image/'+type+';base64,'+readFileSync(new URL(p,lab)).toString('base64')
const model=fileURLToPath(new URL('floor/goowells-kit.js',lab))

export async function page(){
  const atlas=uri('prints/vendors/goowells-kit.webp','webp')
  const logo=uri('studies/astra/finishing/wink/wink.svg','svg+xml')
  const bundle=await rolldown({
    input:fileURLToPath(new URL('viewer.js',dir)),platform:'browser',
    resolve:{alias:{
      three:fileURLToPath(new URL('build/three.module.js',three)),
      floor:fileURLToPath(new URL('floor',lab)),
      audio:fileURLToPath(new URL('src/ui/scan-audio.js',game))
    }},
    plugins:[{name:'inline-atlas',transform(src,id){
      if(resolve(id)===model)return src.replace(
        "new URL('../prints/vendors/goowells-kit.webp',import.meta.url)","({href:'"+atlas+"'})")
    }}]
  })
  try{
    const {output}=await bundle.generate({format:'iife',minify:true})
    if(output.length!==1||output[0].type!=='chunk'||output[0].imports.length||output[0].dynamicImports.length||!output[0].code.includes(atlas))
      throw Error('Expected one offline script with an embedded Sludge Wink atlas')
    return readFileSync(new URL('scene.html',dir),'utf8')
      .replace('<!--LICENSE-->',()=>'<!-- Three.js\n'+readFileSync(new URL('LICENSE',three),'utf8')+'-->')
      .replace('LOGO',()=>logo)
      .replace('/*TOY*/',()=>output[0].code.replace(/<\/script/gi,'<\\/script'))
  }finally{
    await bundle.close()
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const file=process.argv[2]
  if(!/\.html$/i.test(file))throw Error('Usage: node build.mjs output.html')
  const html=await page()
  writeFileSync(file,html)
  console.log(file+' · '+Buffer.byteLength(html)+' bytes')
}
