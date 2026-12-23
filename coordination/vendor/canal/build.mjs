// Bundle the actual toy and the game's synthesized sound into one private file.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const here=new URL('.',import.meta.url)
const game=new URL('../../../archive/gray-store/',here)
const three=new URL('node_modules/three/',game)
const require=createRequire(new URL('package.json',game))
const {rolldown}=await import(pathToFileURL(require.resolve('rolldown')))
const table=fileURLToPath(new URL('../../../art-source/shelf-atlas/display-lab/floor/play-tables.js',here))
const read=source=>readFileSync(source,'utf8')

export async function page(){
  const bundle=await rolldown({
    input:fileURLToPath(new URL('toy.js',here)),
    resolve:{alias:{three:fileURLToPath(new URL('build/three.module.js',three))}},
    platform:'browser',
    // Keep the floor's builder private. Expose only the Canal table in the
    // in-memory build, so the turntable always follows shelf changes.
    plugins:[{name:'canal-table',transform(code,id){
      if(resolve(id)===table)return code+'\nexport {canal}\n'
    }}]
  })
  try{
    const {output}=await bundle.generate({format:'iife',minify:true})
    if(output.length!==1||output[0].type!=='chunk'||output[0].imports.length||output[0].dynamicImports.length)
      throw Error('Expected one offline script')
    const license=read(new URL('LICENSE',three))
    return read(new URL('toy.html',here))
      .replace('<!--LICENSE-->',()=>'<!-- Three.js\n'+license+'-->')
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
