// Repack only embedded 8-bit PNGs from the store's single-buffer GLBs.
// No image URLs, material remapping, vertex arithmetic or index rewrites.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {crc32} from 'node:zlib'

const webp='EXT_texture_webp'
const align=n=>Math.ceil(n/4)*4

export function unpack(bytes){
  assert.equal(bytes.toString('ascii',0,4),'glTF')
  assert.equal(bytes.readUInt32LE(4),2)
  assert.equal(bytes.readUInt32LE(8),bytes.length)
  assert.equal(bytes.toString('ascii',16,20),'JSON')
  const end=20+bytes.readUInt32LE(12)
  assert.equal(end%4,0)
  const doc=JSON.parse(bytes.toString('utf8',20,end))
  assert.equal(doc.asset.version,'2.0')
  assert.equal(doc.buffers.length,1)
  assert.equal(doc.buffers[0].uri,undefined)
  assert.equal(bytes.toString('ascii',end+4,end+8),'BIN\0')
  const bin=bytes.subarray(end+8)
  assert.equal(bin.length,bytes.readUInt32LE(end))
  assert.equal(bin.length,align(doc.buffers[0].byteLength))
  let offset=0
  const views=doc.bufferViews.map(v=>{
    assert.equal(v.buffer,0)
    assert.equal(v.byteOffset??0,offset,'Expected consecutive aligned views')
    assert(Number.isSafeInteger(v.byteLength)&&v.byteLength>0)
    const next=offset+v.byteLength
    assert(next<=doc.buffers[0].byteLength)
    const data=bin.subarray(offset,next)
    offset=align(next)
    return data
  })
  assert.equal(offset,bin.length)
  return {doc,views}
}

function pack(doc,views){
  let n=0
  views.forEach((data,i)=>{
    const v=doc.bufferViews[i]
    v.byteOffset=n
    v.byteLength=data.length
    n+=align(data.length)
  })
  doc.buffers[0].byteLength=n
  const json=Buffer.from(JSON.stringify(doc))
  const end=20+align(json.length)
  const out=Buffer.alloc(end+8+n)
  out.write('glTF')
  out.writeUInt32LE(2,4)
  out.writeUInt32LE(out.length,8)
  out.writeUInt32LE(end-20,12)
  out.write('JSON',16)
  json.copy(out,20)
  out.fill(32,20+json.length,end)
  out.writeUInt32LE(n,end)
  out.write('BIN\0',end+4)
  views.forEach((data,i)=>data.copy(out,end+8+doc.bufferViews[i].byteOffset))
  return out
}

// Do not discard a color profile, gamma chunk, palette or animation.
function plainPNG(data){
  if(data.toString('hex',0,8)!=='89504e470d0a1a0a'||data[24]!==8||![2,6].includes(data[25]))return false
  const w=data.readUInt32BE(16),h=data.readUInt32BE(20)
  if(!w||!h||w>1024||h>1024)return false
  for(let pos=8;pos<data.length;){
    const end=pos+8+data.readUInt32BE(pos)
    const chunk=data.toString('ascii',pos+4,pos+8)
    if(!['IHDR','IDAT','IEND'].includes(chunk))return false
    assert.equal(data.readUInt32BE(end),crc32(data.subarray(pos+4,end)))
    pos=end+4
    if(chunk==='IEND')return pos===data.length
  }
  return false
}

function magick(input,...args){
  return execFileSync('magick',args,{input,maxBuffer:8*1024*1024,
    env:{...process.env,MAGICK_THREAD_LIMIT:'1'}})
}

function verifyImage(png,data){
  assert(plainPNG(png))
  assert.equal(data.toString('ascii',0,4),'RIFF')
  assert.equal(data.readUInt32LE(4)+8,data.length)
  assert.equal(data.toString('ascii',8,16),'WEBPVP8L')
  const size=data.readUInt32LE(16)
  assert.equal(20+size+size%2,data.length,'Unexpected WebP metadata')
  assert.equal(data[20],0x2f)
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20)
  const dimensions=data.readUInt32LE(21)
  assert.equal((dimensions&0x3fff)+1,width)
  assert.equal(((dimensions>>>14)&0x3fff)+1,height)
  const original=magick(png,'png:-','-depth','8','rgba:-')
  const decoded=magick(data,'webp:-','-depth','8','rgba:-')
  assert.equal(original.length,width*height*4)
  assert(decoded.equals(original),'Lossless map changed one or more RGBA samples')
}

// Re-read the actual delivery bytes. Reverse the WebP declarations, then
// compare the complete document and each buffer view in its original order.
export function verify(master,delivery){
  const {doc:source,views:before}=unpack(master)
  const {doc,views}=unpack(delivery)
  assert.equal(views.length,before.length)
  const changed=new Set()
  for(const [i,image] of (doc.images??[]).entries()){
    if(image.mimeType!=='image/webp')continue
    assert.equal(source.images[i].mimeType,'image/png')
    const v=image.bufferView
    assert.equal(v,source.images[i].bufferView)
    assert(!source.accessors.some(a=>a.bufferView===v))
    changed.add(v)
    image.mimeType='image/png'
  }
  if(changed.size){
    for(const texture of doc.textures){
      const index=texture.extensions?.[webp]?.source
      if(index===undefined){
        assert(!changed.has(doc.images[texture.source].bufferView))
        continue
      }
      assert(changed.has(doc.images[index].bufferView))
      assert.equal(texture.source,undefined)
      texture.source=index
      delete texture.extensions[webp]
      if(!Object.keys(texture.extensions).length)delete texture.extensions
    }
    for(const key of ['extensionsUsed','extensionsRequired']){
      assert.equal(doc[key].pop(),webp)
      if(!doc[key].length)delete doc[key]
    }
  }
  views.forEach((view,i)=>{
    if(!changed.has(i))assert(view.equals(before[i]),'Changed binary view '+i)
    const v=doc.bufferViews[i],old=source.bufferViews[i]
    v.byteLength=old.byteLength
    if(old.byteOffset===undefined)delete v.byteOffset
    else v.byteOffset=old.byteOffset
  })
  doc.buffers[0].byteLength=source.buffers[0].byteLength
  assert.deepEqual(doc,source)
  for(const index of changed)verifyImage(before[index],views[index])
  return changed.size
}

export function optimize(master){
  const {doc,views}=unpack(master)
  const images=doc.images??[]
  const pngs=images.filter(i=>i.mimeType==='image/png'&&i.bufferView!==undefined)
  const report={pngs:pngs.length,pngBytes:pngs.reduce((s,i)=>s+views[i.bufferView].length,0)}
  const original={...report,bytes:master,converted:0}
  if(!pngs.length||doc.extensionsUsed?.includes(webp))return original
  const changed=new Set()
  for(const [i,image] of images.entries()){
    if(!pngs.includes(image))continue
    const data=views[image.bufferView]
    if(!plainPNG(data))continue
    const compact=magick(data,'png:-','-strip','-define','webp:lossless=true',
      '-define','webp:exact=true','-define','webp:method=4','webp:-')
    if(compact.length>=data.length)continue
    views[image.bufferView]=compact
    image.mimeType='image/webp'
    changed.add(i)
  }
  if(!changed.size)return original
  for(const texture of doc.textures){
    if(!changed.has(texture.source))continue
    const extensions=texture.extensions??={}
    extensions[webp]={source:texture.source}
    delete texture.source
  }
  for(const key of ['extensionsUsed','extensionsRequired'])(doc[key]??=[]).push(webp)
  const bytes=pack(doc,views)
  if(bytes.length>=master.length)return original
  const converted=verify(master,bytes)
  assert.equal(converted,changed.size)
  return {...report,bytes,converted}
}
