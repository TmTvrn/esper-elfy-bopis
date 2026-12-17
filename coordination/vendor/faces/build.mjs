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
let media=0
function check(relativeFile,master,id,primary){
  const file=path(relativeFile)
  const record=JSON.parse(readFileSync(file.replace(/\.[^.]+$/,'.json'),'utf8'))
  const bytes=readFileSync(file)
  assert(!bytes.subarray(0,40).toString().includes('git-lfs.github.com'), 'Pull LFS for '+relativeFile)
  assert.equal(record.job_id,id,relativeFile)
  assert.equal(record.output,base+relativeFile,relativeFile)
  if(record.output_sha256)assert.equal(digest(bytes),record.output_sha256,relativeFile)
  if(primary||record.master_sha256){
    assert.equal(record.master_path??record.master,master,relativeFile)
    assert.equal(record.master_sha256,verified.get(master),relativeFile)
  }
  if(file.endsWith('.png')){
    assert.equal(bytes.readUInt32BE(0),0x89504e47)
    const size=[bytes.readUInt32BE(16),bytes.readUInt32BE(20)]
    const declared=record.output_size??record.output_px
    if(declared)assert.deepEqual(size,declared,relativeFile)
  }else if(file.endsWith('.jpg'))assert.equal(bytes.readUInt16BE(),0xffd8)
  else if(file.endsWith('.svg')){
    assert.match(bytes.toString(),/<svg[\s>]/)
    assert.doesNotMatch(bytes.toString(),/<script|onload=|(?:href|src)\s*=\s*["'][^#"']/i,relativeFile)
  }
  media++
}
const byId=new Map(),skipped=[]
for(const file of readdirSync(path('_status')).filter(f=>f.endsWith('.tsv')).sort()){
  const lines=readFileSync(path('_status/'+file),'utf8').trimEnd().split(/\r?\n/).slice(1)
  for(const line of lines){
    const [id,status,,size,...note]=line.split('\t')
    if(status==='skipped'){skipped.push(id);continue}
    assert(jobs.has(id),'Unrecognized job '+id)
    assert(status==='ready'||status==='partial','Check delivery '+id)
    assert(!byId.has(id),'Duplicate job '+id)
    const dir=id.replace('/','__')+'/'
    const face=JSON.parse(readFileSync(path(dir+'face.json'),'utf8'))
    const master=face.master_path??face.master
    assert(jobs.get(id).masters.some(m=>m.image===master),'Wrong master '+id)
    if(!verified.has(master))verified.set(master,digest(readFileSync(resolve(root,master))))
    const files=readdirSync(path(dir)).filter(f=>/\.(png|jpg|svg)$/.test(f)).sort()
    for(const required of ['face.png','proof.jpg','mark.png'])assert(files.includes(required),dir+required)
    for(const file of files)check(dir+file,master,id,/^(face|proof|mark)\./.test(file))
    byId.set(id,{id,status,master,size,files,note:note.join(' ').trim()})
  }
}
const rows=[...byId.values()].sort((a,b)=>a.id.localeCompare(b.id,'en'))
const tsv='job\tstatus\tsize\tfiles\tnote\n'+rows.map(r=>[r.id,r.status,r.size,r.files.join(','),r.note].join('\t')).join('\n')+'\n'
const out=resolve(here,'index.tsv')
if(process.argv.includes('--check'))assert.equal(readFileSync(out,'utf8'),tsv,'Refresh '+relative(root,out))
else writeFileSync(out,tsv)
console.log(rows.length+' jobs, '+rows.filter(r=>r.status==='ready').length+' ready, '+rows.filter(r=>r.status==='partial').length+' partial, '+skipped.length+' skips. '+media+' assets matched to '+verified.size+' source images.')
