// Package a complete chapter five plate, with no guides or lockup.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'

const lab=new URL('../',import.meta.url)
const read=url=>JSON.parse(readFileSync(url))
export function worldPanel(slug,parent,name,w){
  const source=new URL('studies/neon/vendor-art/surfaces/05-worlds/'+slug+'/',lab)
  const plate=new URL('studies/claude/vendor-production/derivatives/surfaces/'+slug+'/',lab)
  const meta=read(new URL('metadata.json',source)),cut=read(new URL('plate.json',plate))
  const hash=createHash('sha256').update(readFileSync(new URL(meta.native_master_file,source))).digest('hex')
  if(meta.slug!==slug||meta.parent!==parent||meta.output_sha256!==hash||
    cut.status!=='ready'||cut.parent_job!==parent||cut.master.sha256!==hash||cut.slug!==slug||
    cut.plate_crop_px.join()!=='0,42,1344,672')
    throw Error('Unverified source for '+slug)
  const file=fileURLToPath(new URL('plate-textfree.png',plate))
  const size=execFileSync('magick',['identify','-format','%wx%h',file],{encoding:'utf8'})
  if(size!==cut.plate_px.join('x')||cut.plate_px[0]!==2*cut.plate_px[1])throw Error('Recheck aspect for '+slug)
  const out=fileURLToPath(new URL('prints/vendors/'+name+'.webp',lab))
  execFileSync('magick',[file,'-resize',w+'x','-strip','-quality','92',out])
}
