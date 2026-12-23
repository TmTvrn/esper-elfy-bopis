// Build a private HTML file containing only the chosen toys, their original
// 1:1 portraits and display marks. Textured replacements are opt-in.
import {readFileSync, writeFileSync, existsSync} from 'node:fs'
import {registerHooks,createRequire} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {casting} from '../../../art-source/shelf-atlas/display-lab/tools/casting.mjs'
import {batchMesh} from '../../../art-source/shelf-atlas/display-lab/tools/batch-mesh.mjs'
import {packs} from '../../../art-source/shelf-atlas/display-lab/floor/cast-packs.js'
import {approved,studyPath} from '../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js'

const here=new URL('.',import.meta.url)
const lab=new URL('../../../art-source/shelf-atlas/display-lab/',here)
const game=new URL('../../../archive/gray-store/',here)
const three=new URL('node_modules/three/',game)
const library=new URL('build/three.module.js',three)
const hooks=registerHooks({resolve:(name,ctx,next)=>name==='three'?
  {url:library.href,shortCircuit:true}:next(name,ctx)})
const {castGeometry,hasSculpt}=await import(new URL('floor/drippet.js',lab))
const {finishCast}=await import(new URL('floor/cast-finish.js',lab))
const {BufferGeometry,Float32BufferAttribute,MeshStandardMaterial}=await import(library)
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

// Check the single-mesh contract and all embedded images without fetching
// anything. Apply the same finish as the floor to count additional geometry
// such as Mercurial's five droplets. Keep the source GLB intact for playback.
function study(id,glbs){
  const data=readFileSync(new URL(studyPath(approved[id]),lab))
  if(data.toString('ascii',0,4)!=='glTF')throw Error('Missing '+id+'.glb. Check Git LFS.')
  const doc=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
  const [m]=doc.materials
  const {indices,pos,normals,uv}=batchMesh(data,id,{
    emissive:!!m.emissiveTexture,unlitEmission:id==='patchgrowl'
  })
  const g=new BufferGeometry().setIndex(indices)
  g.setAttribute('position',new Float32BufferAttribute(pos.flat(),3))
  g.setAttribute('normal',new Float32BufferAttribute(normals.flat(),3))
  g.setAttribute('uv',new Float32BufferAttribute(uv.flat(),2))
  finishCast(id,approved[id],g,new MeshStandardMaterial())
  glbs[id]=data.toString('base64')
  return {triangles:g.index.count/3,vertices:g.attributes.position.count}
}

export function collection(rows=defaults(),all=false){
  return assemble(rows,all,false)
}

export function neonCollection(rows){
  return assemble(rows??[],rows===undefined,true)
}

async function assemble(rows,all,neon){
  const roster=casting()
  const selection=new Map()
  function add(row){
    const item=typeof row==='string'?{id:row}:row
    const {id,yaw=16,pitch=13,color='#b0adff'}={...poses[item.id],...item}
    if(!/^[a-z0-9_-]+$/.test(id)||!roster.some(r=>r.id===id))throw Error('Unknown Gallery ID '+id)
    if(selection.has(id))throw Error('Repeated Gallery ID '+id)
    if(neon&&!Object.hasOwn(approved,id))throw Error('No approved Neon cast for '+id)
    if(!/^#[0-9a-f]{6}$/i.test(color)||!Number.isFinite(yaw)||!Number.isFinite(pitch)||pitch<0||pitch>80)
      throw Error('Invalid color or viewing angle for '+id)
    selection.set(id,{id,yaw,pitch,color})
  }
  rows.forEach(add)
  // Additional registered models come after the curated first tray.
  if(all)for(const {id} of roster){
    if(!selection.has(id)&&(neon?Object.hasOwn(approved,id):hasSculpt(id)))add(id)
  }
  if(!selection.size)throw Error('Select at least one figure')
  const loader=new GLTFLoader(),logos={},glbs={},shells=new Map()
  for(const pack of packs){
    const bytes=readFileSync(new URL('scenery/'+pack+'.glb',lab))
    if(bytes.toString('ascii',0,4)!=='glTF')throw Error('Missing '+pack+'.glb. Check Git LFS.')
    const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
    for(const toy of scene.children){
      const {model:id,glass,baked}=toy.userData
      const row=selection.get(id)
      if(!row)continue
      if(glass&&baked&&!shells.has(id)){
        shells.set(id,packMesh(toy.geometry))
        continue
      }
      if(row.original||glass||!baked)throw Error('Expected a single opaque painted mesh for '+id)
      const original=castGeometry(toy,true),recast=neon?null:castGeometry(toy)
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
        original:packMesh(original),recast:neon?study(id,glbs):packMesh(recast)})
    }
  }
  for(const row of selection.values())if(!row.original)throw Error('Missing floor mesh for '+row.id)
  for(const [id,shell] of shells){
    const {original}=selection.get(id)
    original.shell=shell
    original.vertices+=shell.vertices
    original.triangles+=shell.triangles
  }
  const result={figures:[...selection.values()],logos}
  if(neon){
    result.glbs=glbs
    result.environment=JSON.parse(read(new URL('data/layout/settings.json',game))).environment
  }
  return result
}

export async function page(data){
  // Use the same Three.js as the game, bundled once by Vite's Rolldown.
  const require=createRequire(new URL('package.json',game))
  const {rolldown}=await import(pathToFileURL(require.resolve('rolldown')))
  const bundle=await rolldown({input:fileURLToPath(new URL('viewer.js',here)),
    resolve:{alias:{'three/addons':fileURLToPath(new URL('examples/jsm/',three)),three:fileURLToPath(library)}},
    platform:'browser'})
  const {output}=await bundle.generate({format:'iife',minify:true})
  await bundle.close()
  if(output.length!==1||output[0].imports.length)throw Error('Expected one self-contained script')
  // Avoid a second copy of every texture in JSON.parse. Each inert script
  // is decoded only when the corresponding tray item is selected.
  const {glbs={},...catalog}=data
  const payloads=Object.entries(glbs).map(([id,bytes])=>
    '<script type="application/octet-stream" id="model-'+id+'">'+bytes+'</script>').join('\n')
  return read(new URL('layout.html',here))
    .replace('/*STYLE*/',()=>read(new URL('turntable.css',here)))
    .replace('<!--LICENSE-->',()=>'<!-- Three.js\n'+read(new URL('LICENSE',three))+'-->')
    .replace('/*DATA*/',()=>JSON.stringify(catalog).replaceAll('<','\\u003c'))
    .replace('/*VIEWER*/',()=>output[0].code.replace(/<\/script/gi,'<\\/script'))
    .replace('<!--GLBS-->',()=>payloads)
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output,selection,...args]=process.argv.slice(2)
  const neon=selection==='--neon'
  const all=selection==='--all'
  if(!/\.html$/i.test(output)||args.length>(neon?1:0)||
    (selection?.startsWith('--')&&!all&&!neon)||args[0]?.startsWith('--')){
    throw Error('Usage: node build.mjs output.html [--all | selection.json | --neon [selection.json]]')
  }
  const data=neon?await neonCollection(args.length?JSON.parse(read(args[0])):undefined):
    await collection(selection&&!all?JSON.parse(read(selection)):defaults(),all)
  const html=await page(data)
  writeFileSync(output,html)
  console.log(output+' · '+data.figures.length+' figures · '+Buffer.byteLength(html)+' bytes')
}
