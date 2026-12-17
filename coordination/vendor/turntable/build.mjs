// Build a single private HTML file from the floor's cast registry. Only the
// selected 1:1 portraits, logo marks, and indexed vertex paint travel with it.
import {readFileSync, writeFileSync, existsSync} from 'node:fs'
import {registerHooks,createRequire} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {casting} from '../../../art-source/shelf-atlas/display-lab/tools/casting.mjs'
import {packs} from '../../../art-source/shelf-atlas/display-lab/floor/cast-packs.js'

const here=new URL('.',import.meta.url)
const lab=new URL('../../../art-source/shelf-atlas/display-lab/',here)
const game=new URL('../../../game/',here)
const three=new URL('node_modules/three/',game)
const library=new URL('build/three.module.js',three)
const hooks=registerHooks({resolve:(name,ctx,next)=>name==='three'?
  {url:library.href,shortCircuit:true}:next(name,ctx)})
const {castGeometry}=await import(new URL('floor/drippet.js',lab))
const {GLTFLoader}=await import(new URL('examples/jsm/loaders/GLTFLoader.js',three))
hooks.deregister()

const read=file=>readFileSync(file,'utf8')
const defaults=()=>JSON.parse(read(new URL('selection.json',here)))
const poses=JSON.parse(read(new URL('poses.json',here)))
const asset=(path,mime)=>{
  const bytes=readFileSync(new URL(path,lab))
  const valid=mime==='jpeg'?bytes.readUInt16BE()===0xffd8:bytes.toString('ascii',8,12)==='WEBP'
  if(!valid)throw Error('Missing image data in '+path+'. Check Git LFS.')
  return 'data:image/'+mime+';base64,'+bytes.toString('base64')
}

// Preserve the original typed arrays and normalized flags. Re-encoding the
// colors to 8 bits erases some of the darkest eye and mouth details.
function packMesh(geometry){
  function pack(attr){
    const {itemSize,normalized,count}=attr
    let {array}=attr
    if(attr.isInterleavedBufferAttribute){
      const packed=new array.constructor(count*itemSize)
      for(let i=0;i<count;i++){
        const start=i*attr.data.stride+attr.offset
        packed.set(array.subarray(start,start+itemSize),i*itemSize)
      }
      array=packed
    }
    const bytes=Buffer.from(array.buffer,array.byteOffset,array.byteLength)
    return [array.constructor.name,itemSize,normalized,bytes.toString('base64')]
  }
  const {position,color}=geometry.attributes
  if(!geometry.index||position.count!==color.count)throw Error('Missing index or vertex colors')
  return {triangles:geometry.index.count/3,vertices:position.count,
    position:pack(position),color:pack(color),index:pack(geometry.index)}
}

export async function collection(rows=defaults(),all=false){
  const roster=casting()
  const selection=new Map()
  function add(row){
    const item=typeof row==='string'?{id:row}:row
    const {id,yaw=16,pitch=13,color='#b0adff'}={...poses[item.id],...item}
    if(!/^[a-z0-9_-]+$/.test(id)||!roster.some(r=>r.id===id))throw Error('Unknown Gallery ID '+id)
    if(selection.has(id))throw Error('Repeated Gallery ID '+id)
    if(!/^#[0-9a-f]{6}$/i.test(color)||!Number.isFinite(yaw)||!Number.isFinite(pitch)||pitch<0||pitch>80)
      throw Error('Invalid color or viewing angle for '+id)
    selection.set(id,{id,yaw,pitch,color})
  }
  rows.forEach(add)
  // Additional registered models come after the curated first tray.
  if(all)for(const {id} of roster){
    if(!selection.has(id)&&castGeometry({userData:{model:id}}))add(id)
  }
  if(!selection.size)throw Error('Select at least one figure')
  const loader=new GLTFLoader(),logos={}
  for(const pack of packs){
    const bytes=readFileSync(new URL('scenery/'+pack+'.glb',lab))
    if(bytes.toString('ascii',0,4)!=='glTF')throw Error('Missing '+pack+'.glb. Check Git LFS.')
    const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
    for(const toy of scene.children){
      const {model:id,glass,baked}=toy.userData
      const row=selection.get(id)
      if(!row)continue
      if(row.original||glass||!baked)throw Error('Expected a single opaque painted mesh for '+id)
      const original=castGeometry(toy,true),recast=castGeometry(toy)
      if(original===recast)throw Error('No custom cast registered for '+id)
      const {name,source,sites,reason}=roster.find(r=>r.id===id)
      // Prefer the most stocked display over a single guest appearance.
      const home=sites.toSorted((a,b)=>b.count-a.count)[0]
      const brand=home?.name.split(/ [•·] /)[0]??'Save Sparky'
      const logo=brand==='Otherself Manor'?'otherself':
        brand.toLowerCase().replaceAll('&','and').replace(/[^a-z0-9]+/g,'-')
      const file='prints/logos/'+logo+'.webp'
      if(existsSync(new URL(file,lab)))logos[logo]??=asset(file,'webp')
      Object.assign(row,{name,source,brand,logo,reason,
        image:asset('casting/refs/'+id+'.jpg','jpeg'),
        original:packMesh(original),recast:packMesh(recast)})
    }
  }
  for(const row of selection.values())if(!row.original)throw Error('Missing floor mesh for '+row.id)
  return {figures:[...selection.values()],logos}
}

export async function page(data){
  // Use the same Three.js as the game, bundled once by Vite's Rolldown.
  const require=createRequire(new URL('package.json',game))
  const {rolldown}=await import(pathToFileURL(require.resolve('rolldown')))
  const bundle=await rolldown({input:fileURLToPath(new URL('viewer.js',here)),
    resolve:{alias:{three:fileURLToPath(library)}},platform:'browser'})
  const {output}=await bundle.generate({format:'iife',minify:true})
  await bundle.close()
  if(output.length!==1||output[0].imports.length)throw Error('Expected one self-contained script')
  return read(new URL('layout.html',here))
    .replace('/*STYLE*/',()=>read(new URL('turntable.css',here)))
    .replace('<!--LICENSE-->',()=>'<!-- Three.js\n'+read(new URL('LICENSE',three))+'-->')
    .replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
    .replace('/*VIEWER*/',()=>output[0].code.replace(/<\/script/gi,'<\\/script'))
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output,selection]=process.argv.slice(2)
  if(!/\.html$/i.test(output))throw Error('Usage: node build.mjs output.html [--all | selection.json]')
  const all=selection==='--all'
  const data=await collection(selection&&!all?JSON.parse(read(selection)):defaults(),all)
  const html=await page(data)
  writeFileSync(output,html)
  console.log(output+' · '+data.figures.length+' figures · '+Buffer.byteLength(html)+' bytes')
}
