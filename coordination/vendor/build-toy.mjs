// Embed only the private art named by a turntable. No checkout paths,
// network imports or runtime server are needed by the generated page.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {dirname,extname,resolve} from 'node:path'
import {isLfsPointer} from '../../tools/lfs-pointer.mjs'

const game=new URL('../../archive/gray-store/',import.meta.url)
const lab=new URL('../art-source/shelf-atlas/display-lab/',game)
const three=new URL('node_modules/three/',game)
const require=createRequire(new URL('package.json',game))
const {rolldown}=await import(pathToFileURL(require.resolve('rolldown')))
const types={
  '.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml',
  '.jpg':'image/jpeg','.jpeg':'image/jpeg','.webm':'video/webm','.glb':'model/gltf-binary'
}
function source(path){
  const url=new URL(path,lab)
  if(!url.href.startsWith(lab.href))throw Error('Expected a Display Lab asset: '+path)
  return fileURLToPath(url)
}
function data(path){
  const type=types[extname(path).toLowerCase()]
  if(!type)throw Error('Unknown toy asset type: '+path)
  const bytes=readFileSync(source(path))
  if(isLfsPointer(bytes))
    throw Error('Missing toy art. Fetch this Git LFS file before building: '+path)
  return 'data:'+type+';base64,'+bytes.toString('base64')
}

// `base` is the calling build script's import.meta.url. The template marks
// the Three license with <!--LICENSE--> and the script body with /*TOY*/.
// Assets are literal new URL(...,import.meta.url).href references in JS.
// Token values are art paths to embed where their key occurs in the HTML.
export async function buildToy({base,entry='viewer.js',template='scene.html',assets=[],tokens={},plugins=[]}){
  const page=readFileSync(new URL(template,base),'utf8')
  for(const tag of ['<!--LICENSE-->','/*TOY*/',...Object.keys(tokens)]){
    if(!tag||!page.includes(tag))throw Error('Template missing '+tag)
  }
  const inline=new Map(assets.map(path=>[source(path),data(path)]))
  const bundle=await rolldown({
    input:fileURLToPath(new URL(entry,base)),platform:'browser',
    resolve:{alias:{
      three:fileURLToPath(new URL('build/three.module.js',three)),
      floor:fileURLToPath(new URL('floor',lab)),
      audio:fileURLToPath(new URL('src/ui/scan-audio.js',game))
    }},
    plugins:[...plugins,{name:'inline-toy-art',transform(code,id){
      if(!inline.size||!code.includes('import.meta.url'))return
      return code.replace(/new\s+URL\(\s*(['"])([^'"]+)\1\s*,\s*import\.meta\.url\s*\)/g,(text,_,path)=>{
        const uri=inline.get(resolve(dirname(id),path))
        return uri?"({href:'"+uri+"'})":text
      })
    }}]
  })
  try{
    const {output}=await bundle.generate({format:'iife',minify:true})
    if(output.length!==1||output[0].type!=='chunk'||output[0].imports.length||output[0].dynamicImports.length)
      throw Error('Expected one offline script')
    const {code}=output[0]
    for(const [path,uri] of inline)if(!code.includes(uri))throw Error('Unused or missing toy art: '+path)
    // Replace only in the original template. A later token may also be a
    // valid substring of a long data URI inserted for a different token.
    const replacements=new Map(Object.entries(tokens).map(([tag,path])=>[tag,data(path)]))
    replacements.set('<!--LICENSE-->','<!-- Three.js\n'+readFileSync(new URL('LICENSE',three),'utf8')+'-->')
    replacements.set('/*TOY*/',code.replace(/<\/script/gi,'<\\/script'))
    const tags=[...replacements.keys()].sort((a,b)=>b.length-a.length)
    const escapeRegex=RegExp.escape??(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))
    return page.replace(new RegExp(tags.map(escapeRegex).join('|'),'g'),tag=>replacements.get(tag))
  }finally{
    await bundle.close()
  }
}

export async function writeToy(base,page){
  if(!process.argv[1]||base!==pathToFileURL(process.argv[1]).href)return
  const file=process.argv[2]
  if(!/\.html$/i.test(file))throw Error('Usage: node build.mjs output.html')
  const html=await page()
  writeFileSync(file,html)
  console.log(file+' · '+Buffer.byteLength(html)+' bytes')
}
