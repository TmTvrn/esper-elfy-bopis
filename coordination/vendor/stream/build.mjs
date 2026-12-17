// node coordination/vendor/stream/build.mjs /tmp/wheel-cache [--http]
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,readdirSync,realpathSync,writeFileSync} from 'node:fs'
import {basename,dirname,join,resolve,sep} from 'node:path'
import {constants,zstdCompressSync,zstdDecompressSync} from 'node:zlib'
import {approved} from '../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js'
import {stageFile} from '../../../art-source/shelf-atlas/display-lab/floor/jawbox-site.js'
import {optimize} from './model.mjs'

const repo=resolve(import.meta.dirname,'../../..')
const lab=join(repo,'art-source/shelf-atlas/display-lab')
const digest=b=>createHash('sha256').update(b).digest('hex')
const stat=b=>({sha256:digest(b),size:b.length})

export function installedFiles(){
  const scenery=readdirSync(join(lab,'scenery')).filter(n=>/^[a-z]+\.glb$/.test(n)).sort()
  return [...scenery.map(n=>'scenery/'+n),
    ...new Set([stageFile,...Object.values(approved)].map(n=>'studies/neon/'+n))]
}

export function build(destination,files,{http=false}={}){
  // A fresh private directory prevents both accidental master overwrites
  // and an interrupted build being mistaken for a finished cache.
  const dir=join(realpathSync(dirname(resolve(destination))),basename(resolve(destination)))
  assert(dir!==repo&&!dir.startsWith(repo+sep),'Choose a new directory outside the checkout')
  mkdirSync(dir,{mode:0o700})
  const save=(b,suffix)=>{
    const info=stat(b)
    const path=join(dir,info.sha256+suffix)
    writeFileSync(path,b,{flag:'wx',mode:0o600})
    assert.equal(digest(readFileSync(path)),info.sha256)
    return info
  }
  const entries={},skipped=[]
  const summary={models:0,pngs:0,pngBytes:0,converted:0,original:0,identity:0,wire:0}
  for(const rel of files){
    const file=join(lab,rel)
    assert(file.startsWith(lab+sep)&&rel.endsWith('.glb'))
    let master
    try{
      assert.equal(realpathSync(file),file)
      master=readFileSync(file)
    }catch(e){
      if(e.code!=='ENOENT')throw e
    }
    if(!master||master.toString('ascii',0,42).startsWith('version https://git-lfs.github.com/spec/')){
      skipped.push(rel)
      continue
    }
    const {bytes,pngs,pngBytes,converted}=optimize(master)
    const entry={source:stat(master),pngs,pngBytes,converted}
    if(converted)entry.webp=save(bytes,'.glb')
    if(http){
      const compressed=zstdCompressSync(bytes,{params:{[constants.ZSTD_c_compressionLevel]:5}})
      if(compressed.length<bytes.length){
        assert(zstdDecompressSync(compressed).equals(bytes))
        entry.zstd=save(compressed,'.glb.zst')
      }
    }
    entries[rel]=entry
    summary.models++
    summary.pngs+=pngs
    summary.pngBytes+=pngBytes
    summary.converted+=converted
    summary.original+=master.length
    summary.identity+=bytes.length
    summary.wire+=entry.zstd?.size??bytes.length
    console.log(summary.models+'/'+files.length,rel,master.length,bytes.length,entry.zstd?.size??'-')
  }
  assert(summary.models,'No installed models found')
  const index={version:1,summary,skipped,entries}
  writeFileSync(join(dir,'index.json'),JSON.stringify(index,null,2)+'\n',{flag:'wx',mode:0o600})
  return index
}

if(import.meta.main){
  const [dir,option,...extra]=process.argv.slice(2)
  assert(dir&&(!option||option==='--http')&&!extra.length,'Usage: node build.mjs NEW_DIRECTORY [--http]')
  const {summary,skipped}=build(dir,installedFiles(),{http:option==='--http'})
  console.log({...summary,missing:skipped.length})
}
