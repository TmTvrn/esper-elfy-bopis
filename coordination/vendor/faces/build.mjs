// Run after merging a product-face delivery. Compare actual LFS bytes to
// the approved illustration, then give the gallery a verified lookup by ID.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,dirname,relative} from 'node:path'
import assert from 'node:assert/strict'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../..')
const base='art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/'
const path=file=>resolve(root,base,file)
const queue=JSON.parse(readFileSync(resolve(here,'../queue/queue.json'),'utf8'))
const jobs=new Map(queue.tasks.map(t=>[t.id,t])), verified=new Map()
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
// The name was changed after the draft IDs were issued.
const queueId=id=>id==='retail/solweft'?'retail/solbird-sun':id
let media=0
function check(relativeFile,id,primary){
  const file=path(relativeFile)
  const record=JSON.parse(readFileSync(file.replace(/\.[^.]+$/,'.json'),'utf8'))
  const bytes=readFileSync(file)
  assert(!bytes.subarray(0,40).toString().includes('git-lfs.github.com'), 'Pull LFS for '+relativeFile)
  assert.equal(record.job_id,id,relativeFile)
  // Header, pollinator and textile emblem share the same basename
  // for vector and raster. One metadata file identifies the pair.
  const same=record.output===base+relativeFile
  if(!same){
    assert.match(relativeFile,/\/(?:header|pollinator|textile-emblem)\.(png|svg)$/)
    const sibling=relativeFile.replace(/\.(png|svg)$/,(all,ext)=>ext==='png'?'.svg':'.png')
    assert.equal(record.output,base+sibling,relativeFile)
    assert(readFileSync(path(sibling)).length)
  }
  if(same&&record.output_sha256)assert.equal(digest(bytes),record.output_sha256,relativeFile)
  if(primary||record.master_sha256){
    const master=record.master_path??record.master
    assert(jobs.get(queueId(id)).masters.some(m=>m.image===master),'Unexpected master for '+relativeFile)
    if(!verified.has(master))verified.set(master,digest(readFileSync(resolve(root,master))))
    assert.equal(record.master_sha256,verified.get(master),relativeFile)
  }
  if(file.endsWith('.png')){
    assert.equal(bytes.readUInt32BE(0),0x89504e47)
    const size=[bytes.readUInt32BE(16),bytes.readUInt32BE(20)]
    const declared=record.output_size??record.output_px
    if(same&&declared)assert.deepEqual(size,declared,relativeFile)
  }else if(file.endsWith('.jpg'))assert.equal(bytes.readUInt16BE(),0xffd8)
  else if(file.endsWith('.svg')){
    const svg=bytes.toString()
    assert.match(svg,/<svg[\s>]/)
    assert.doesNotMatch(svg,/<script|onload=/i,relativeFile)
    for(const [,url] of svg.matchAll(/(?:href|src)\s*=\s*["']([^"']*)["']/gi)){
      if(url.startsWith('#'))continue
      // A die-cut vector may preview the isolated image next to it.
      assert.match(url,/^[a-z0-9-]+\.png$/,relativeFile)
      assert(readFileSync(resolve(dirname(file),url)).readUInt32BE(0)===0x89504e47)
    }
  }
  media++
}
const byId=new Map(),skipped=[],masks=new Map()
// The first twelve tables report product art. Later workers can share
// those same IDs for exports, masks, dielines, lettering and shelf tests.
const maskFile=path('_status/W14.tsv')
for(const row of readFileSync(maskFile,'utf8').split(/\r?\n/)){
  const [id,file,result,note]=row.split('\t')
  if(result==='fixed'&&file==='mark.png')masks.set(id,note)
}
for(const file of readdirSync(path('_status')).filter(f=>f.endsWith('.tsv')).sort()){
  if(!/^W(?:[1-9]|1[0-2])\.tsv$/.test(file))continue
  const lines=readFileSync(path('_status/'+file),'utf8').trimEnd().split(/\r?\n/).slice(1)
  for(const line of lines){
    const [id,status,,,...note]=line.split('\t')
    if(status==='skipped'){skipped.push(id);continue}
    assert(jobs.has(queueId(id)),'Unrecognized job '+id)
    assert(status==='ready'||status==='partial','Check delivery '+id)
    assert(!byId.has(queueId(id)),'Duplicate job '+id)
    const dir=id.replace('/','__')+'/'
    const face=JSON.parse(readFileSync(path(dir+'proof.json'),'utf8'))
    const master=face.master_path??face.master
    assert(jobs.get(queueId(id)).masters.some(m=>m.image===master),'Wrong master '+id)
    if(!verified.has(master))verified.set(master,digest(readFileSync(resolve(root,master))))
    const files=readdirSync(path(dir)).filter(f=>/\.(png|jpg|svg)$/.test(f)).sort()
    assert(files.includes('proof.jpg')&&files.some(f=>f.endsWith('.png')),dir)
    if(!files.includes('face.png'))assert(files.some(f=>/^(pin|hoop|textile-emblem)\.png$/.test(f)),dir)
    for(const file of files)check(dir+file,id,/^(face|proof|mark)\./.test(file))
    const fixed=masks.has(id)
    const primary=files.includes('face.png')?'face.png':files.find(f=>f.endsWith('.png'))
    const image=readFileSync(path(dir+primary))
    const pixels=image.readUInt32BE(16)+'×'+image.readUInt32BE(20)
    byId.set(queueId(id),{id:queueId(id),folder:dir.slice(0,-1),status:fixed?'ready':status,master,size:pixels,files,
      note:fixed?masks.get(id):note.join(' ').trim()})
  }
}
const rows=[...byId.values()].sort((a,b)=>a.id.localeCompare(b.id,'en'))
const tsv='job\tfolder\tstatus\tsize\tfiles\tnote\n'+rows.map(r=>[r.id,r.folder,r.status,r.size,r.files.join(','),r.note].join('\t')).join('\n')+'\n'
const out=resolve(here,'index.tsv')
if(process.argv.includes('--check'))assert.equal(readFileSync(out,'utf8'),tsv,'Refresh '+relative(root,out))
else writeFileSync(out,tsv)
console.log(rows.length+' jobs, '+rows.filter(r=>r.status==='ready').length+' ready, '+rows.filter(r=>r.status==='partial').length+' partial, '+skipped.length+' skips. '+media+' assets matched to '+verified.size+' source images.')
