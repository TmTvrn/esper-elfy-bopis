// Run after merging a product-face delivery. Compare actual LFS bytes to
// the approved illustration, then give the gallery a verified lookup by ID.
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,writeFileSync,readdirSync} from 'node:fs'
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
// Some illustrators attach the complete revision and hash to the master.
// Older sheets describe it as a path or as branch@revision:path.
function sourceFile(record){
  const revision=record.master_ref?.match(/^codex\/vendor-production@[0-9a-f]{7,40}:(.+)$/)?.[1]
  const master=record.master_path??record.master?.path??record.master??revision
  const sha=record.master_sha256??record.master?.sha256
  if(revision)assert.equal(revision,master)
  return {master,sha}
}
const current=new Map([
  ['studies/static-bloom-ear-cuffs','Comet badge and paired ear cuffs with three lime traces. Four-petal study archived.'],
  ['studies/red-mill-counter-tin','Cinderpip House Spice with split seed emblem. Older lettering archived.']
])
let media=0
function check(relativeFile,id,primary){
  const file=path(relativeFile)
  const record=JSON.parse(readFileSync(file.replace(/\.[^.]+$/,'.json'),'utf8'))
  const bytes=readFileSync(file)
  assert(!bytes.subarray(0,40).toString().includes('git-lfs.github.com'), 'Pull LFS for '+relativeFile)
  const namedMark=relativeFile.endsWith('/mark-small.png')
  // The food studio writes an editable SVG and the raster under one
  // stem. Both inherit the source illustration and the palette record.
  const lockup=typeof record.spec==='string'&&record.spec.endsWith('/mark-small.spec.json')
  if(lockup){
    const folder=base+id.replace('/','__')+'/'
    assert.equal(record.job_id,id,relativeFile)
    assert.equal(record.spec,folder+'mark-small.spec.json',relativeFile)
    const spec=JSON.parse(readFileSync(resolve(root,record.spec),'utf8'))
    assert(spec.lines?.length&&record.master_sha256&&record.sha256,relativeFile)
    assert(record.colour_sources?.length,relativeFile)
    for(const {path:file,sha256} of record.colour_sources){
      assert(file.startsWith(base)&&relative(resolve(root,base),resolve(root,file)).split('/')[0]!=='..',file)
      assert.equal(digest(readFileSync(resolve(root,file))),sha256,file)
    }
    if(relativeFile.endsWith('/mark-small.svg')){
      assert.equal(record.output,folder+'mark-small.png',relativeFile)
      assert.match(bytes.toString(),/<text[\s>]/,relativeFile)
    }else assert.equal(digest(bytes),record.sha256,relativeFile)
  }else if(/\/mark-small-(?:live|outlined)\.svg$/.test(relativeFile)||(namedMark&&record.spec)){
    // The live and outlined variants inherit the job from the matching
    // raster record. Verify both references instead of trusting a folder.
    const folder=id.replace('/','__')+'/'
    const stamp=JSON.parse(readFileSync(path(folder+'mark-small.json'),'utf8'))
    assert.equal(stamp.job_id,id,relativeFile)
    if(!relativeFile.endsWith('.png'))assert(stamp.svg.includes(base+relativeFile))
    assert.equal(record.spec,base+folder+'mark-small-spec.json',relativeFile)
    assert.equal(record.spec_sha256,digest(readFileSync(resolve(root,record.spec))),relativeFile)
    if(record.sources){
      assert.deepEqual(record.sources.map(s=>s.path).sort(),['face.png','mark.png'].map(f=>base+folder+f))
      for(const s of record.sources)assert.equal(s.sha256,digest(readFileSync(resolve(root,s.path))),s.path)
    }
    if(relativeFile.endsWith('.png')||record.job_id!=null)assert.equal(record.job_id,id,relativeFile)
  }else{
    assert.equal(record.job_id,id,relativeFile)
    // A hand-drawn miniature can also come directly from the master.
    if(namedMark)assert(record.master_sha256,relativeFile)
  }
  // Header, pollinator and textile emblem share the same basename
  // for vector and raster. One metadata file identifies the pair.
  const same=record.output===base+relativeFile
  if(!same){
    if(id==='studies/red-mill-counter-tin')assert.match(relativeFile,/\/(?:face|mark|mark-small)\.svg$/)
    else if(id==='retail/zoomchews-nectar')assert.match(relativeFile,/\/mark(?:-small)?\.svg$/)
    else if(!lockup&&id==='retail/solbird-grove')assert.match(relativeFile,/\/(?:textile-emblem|trim(?:-strip)?)\.(?:svg|png)$/)
    else if(!lockup)assert.match(relativeFile,/\/(?:header|pollinator|textile-emblem)\.(png|svg)$/)
    const sibling=relativeFile.replace(/\.(png|svg)$/,(all,ext)=>ext==='png'?'.svg':'.png')
    assert.equal(record.output,base+sibling,relativeFile)
    assert(readFileSync(path(sibling)).length)
  }
  if(same&&record.output_sha256)assert.equal(digest(bytes),record.output_sha256,relativeFile)
  if(primary||record.master_sha256||record.master?.sha256){
    const {master,sha}=sourceFile(record)
    assert(jobs.get(queueId(id)).masters.some(m=>m.image===master),'Unexpected master for '+relativeFile)
    if(!verified.has(master))verified.set(master,digest(readFileSync(resolve(root,master))))
    assert.equal(sha,verified.get(master),relativeFile)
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
function* deliveries(){
  const reported=new Set()
  for(const file of readdirSync(path('_status')).sort()){
    if(!/^(?:W(?:[1-9]|1[0-2])|N7-[A-Z])\.tsv$/.test(file))continue
    const lines=readFileSync(path('_status/'+file),'utf8').trimEnd().split(/\r?\n/).slice(1)
    for(const line of lines){
      reported.add(line.split('\t')[0])
      yield line
    }
  }
  // Individual market print workers may ship a finished proof before
  // the department table. Restrict this path to the N7 job and worker.
  for(const task of jobs.values()){
    if(task.owner!=='N7'||reported.has(task.id))continue
    const file=path(task.id.replace('/','__')+'/proof.json')
    if(!existsSync(file))continue
    const proof=JSON.parse(readFileSync(file,'utf8'))
    assert.equal(proof.job_id,task.id)
    assert.match(proof.worker,/^N7-[A-Z]$/)
    yield [task.id,proof.status,'','',proof.worker+' · '+task.title].join('\t')
  }
}
for(const line of deliveries()){
  const [id,status,,,...note]=line.split('\t')
  if(status==='skipped'){skipped.push(id);continue}
  assert(jobs.has(queueId(id)),'Unrecognized job '+id)
  assert(status==='ready'||status==='partial','Check delivery '+id)
  assert(!byId.has(queueId(id)),'Duplicate job '+id)
  const dir=id.replace('/','__')+'/'
  const face=JSON.parse(readFileSync(path(dir+'proof.json'),'utf8'))
  const {master}=sourceFile(face)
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
  const layer=JSON.parse(readFileSync(path(dir+primary.replace('.png','.json')),'utf8'))
  const hold=layer.runtime==='hold'
  if(current.has(id))assert.equal(layer.status,'ready',id)
  const detail=hold?'Runtime hold on '+primary+'. '+layer.runtime_note:fixed?masks.get(id):current.get(id)??note.join(' ').trim()
  byId.set(queueId(id),{id:queueId(id),folder:dir.slice(0,-1),status:hold?'partial':fixed?'ready':status,
    master,size:pixels,files,note:detail})
}
const rows=[...byId.values()].sort((a,b)=>a.id.localeCompare(b.id,'en'))
const tsv='job\tfolder\tstatus\tsize\tfiles\tnote\n'+rows.map(r=>[r.id,r.folder,r.status,r.size,r.files.join(','),r.note].join('\t')).join('\n')+'\n'
const out=resolve(here,'index.tsv')
if(process.argv.includes('--check'))assert.equal(readFileSync(out,'utf8'),tsv,'Refresh '+relative(root,out))
else writeFileSync(out,tsv)
console.log(rows.length+' jobs, '+rows.filter(r=>r.status==='ready').length+' ready, '+rows.filter(r=>r.status==='partial').length+' partial, '+skipped.length+' skips. '+media+' assets matched to '+verified.size+' source images.')
