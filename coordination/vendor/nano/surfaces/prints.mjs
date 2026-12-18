// A product can have an additional print on the inside or underneath it.
// Keep these separate from the original briefs and their placement count.
import {briefs,sourceHash} from './briefs.mjs'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {dirname,resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const here=dirname(fileURLToPath(import.meta.url))
const path=file=>resolve(here,'../../../..',file)
const read=file=>readFileSync(path(file),'utf8')
const names=['Night Market','First Play','Colour and Motion','Last Light','Nine Worlds','Pocket Keepsakes','Luna Line','Finders','Keepers','The locksmith','Woven rooms','Little windows']

export function prints(){
  const out=[]
  for(const b of briefs()){
    const {wave,lane,slug,destination:folder}=b
    if(!existsSync(path(folder)))continue
    const meta=folder+'metadata.json',prompt=folder+'prompt.txt'
    const r=JSON.parse(read(meta))
    const image=folder+r.native_master_file
    const text=read(prompt).trimEnd()
    assert.equal(r.wave,wave,slug)
    assert.equal(r.lane,Number(lane),slug)
    assert.equal(r.slug,slug,slug)
    assert.equal(r.parent,b.parent,slug)
    assert.equal(r.application,b.application,slug)
    assert.equal(r.requested_aspect,b.aspect,slug)
    assert.equal(r.input_path,b.image,slug)
    assert.equal(r.input_sha256,sourceHash(b.image),slug)
    assert.equal(r.input_bytes,statSync(path(b.image)).size,slug)
    assert.equal(r.source_branch,'codex/vendor-production')
    assert.match(r.source_revision,/^[0-9a-f]{40}$/)
    assert.equal(r.prompt,text,slug)
    // Wide sheets include an extra direction about the live 2:1 strip.
    assert.ok(text.startsWith(b.prompt),'Verify the creative brief for '+slug)
    assert.equal(r.native_master_file,slug+'.jpg',slug)
    assert.equal(r.repo_path,image,slug)
    assert.equal(r.output_sha256,sourceHash(image),slug)
    assert.equal(r.file_bytes,statSync(path(image)).size,slug)
    // Read the file header. Host settings are not the delivered resolution.
    const size=execFileSync('magick',['identify','-ping','-format','%m %w %h',path(image)],{encoding:'utf8'})
    assert.equal(size,['JPEG',r.pixel_width,r.pixel_height].join(' '),slug)
    const ratio=r.pixel_width/r.pixel_height
    if(b.aspect==='1:1')assert.equal(ratio,1,slug)
    else assert.ok(ratio>=1.77&&ratio<=2,'Check center band on '+slug)
    const board=names[Number(wave.slice(0,2))-1]
    assert(board,wave)
    out.push({wave,board,lane:Number(lane),slug,parent:b.parent,application:b.application,caption:b.illustration,
      image,meta,prompt,text,refs:[b.image],width:r.pixel_width,height:r.pixel_height})
  }
  return out
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const rows=prints()
  if(process.argv.includes('--complete'))assert.equal(rows.length,briefs().length)
  console.log(rows.length+' of '+briefs().length+' parent images, prompts and native masters verified')
  for(const p of rows)console.log([p.wave,p.lane,p.slug,p.width+'×'+p.height,p.application].join('\t'))
}
