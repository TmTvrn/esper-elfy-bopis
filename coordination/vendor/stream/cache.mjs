// A private, optional cache for already-authorized local model paths.
// The display server retains its own allowlist and master-file fallback.
import {createHash} from 'node:crypto'
import {createReadStream,lstatSync,readFileSync,realpathSync} from 'node:fs'
import {join,relative,resolve,sep} from 'node:path'

const lab=resolve(import.meta.dirname,'../../../art-source/shelf-atlas/display-lab')

function acceptsZstd(header=''){
  return header.split(',').some(item=>{
    const match=/^\s*zstd\s*(?:;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?\s*$/i.exec(item)
    return match&&Number(match[1]??1)>0
  })
}

export function openModelCache(directory){
  const miss=()=>false
  if(!directory)return miss
  let root,index
  try{
    root=realpathSync(directory)
    index=JSON.parse(readFileSync(join(root,'index.json'),'utf8'))
    if(index?.version!==1||!index.entries)throw Error('Missing model index')
  }catch(e){
    console.warn('Using original models:',e.message)
    return miss
  }

  // Hash both sides on first use. Recheck replacements even when they
  // have the same length or the old modification time was restored.
  const verified=new Map()
  function current(file,record){
    if(!/^[0-9a-f]{64}$/.test(record?.sha256))return false
    try{
      const s=lstatSync(file,{bigint:true})
      if(!s.isFile()||Number(s.size)!==record.size)return false
      const stamp=[s.dev,s.ino,s.ctimeNs,s.mtimeNs,record.sha256].join('/')
      if(verified.get(file)===stamp)return true
      if(createHash('sha256').update(readFileSync(file)).digest('hex')!==record.sha256)return false
      verified.set(file,stamp)
      return true
    }catch{return false}
  }

  return function serveCachedModel(req,res,file){
    const key=relative(lab,file).split(sep).join('/')
    const entry=index.entries[key]
    if(!entry)return false
    if(entry.zstd)res.setHeader('Vary','Accept-Encoding')
    const encoded=acceptsZstd(req.headers['accept-encoding'])&&entry.zstd
    if((!encoded&&!entry.webp)||!current(file,entry.source))return false
    for(const item of [encoded,entry.webp]){
      if(!item||!/^[0-9a-f]{64}$/.test(item.sha256))continue
      const path=join(root,item.sha256+(item===encoded?'.glb.zst':'.glb'))
      if(!current(path,item))continue
      const etag='"'+item.sha256+'"'
      res.setHeader('cache-control','private, no-cache')
      res.setHeader('etag',etag)
      if(item===encoded)res.setHeader('content-encoding','zstd')
      if(req.headers['if-none-match']===etag){
        res.writeHead(304)
        res.end()
        return true
      }
      res.writeHead(200,{'content-type':'model/gltf-binary','content-length':item.size})
      if(req.method==='HEAD')res.end()
      else{
        const stream=createReadStream(path)
        stream.on('error',()=>res.destroy())
        res.on('close',()=>stream.destroy())
        stream.pipe(res)
      }
      return true
    }
    return false
  }
}
