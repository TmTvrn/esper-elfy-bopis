// All fields are cut from Claude’s text-free trims. Check each trim
// against the matching Neon parent and the untouched source image.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {rectangles,sheet} from '../floor/rideprints-layout.js'

const lab=new URL('../',import.meta.url)
const plates=new URL('studies/claude/vendor-production/derivatives/surfaces/',lab)
const sources=[
  ['02-first-play','dirt-angel-track','toys/dirt-angel-trail-racer'],
  ['03-colour-and-motion','fuzion-phase','toys/fuzion-phase-core'],
  ['03-colour-and-motion','rift-echo','studies/jireh-rift-echo-drums'],
  ['04-last-light','pocket-volts','gear/chargepoint-mini-packs'],
  ['04-last-light','dock-run','retail/power-pros-dock']
]
const read=path=>JSON.parse(readFileSync(path))
const args=['-size',sheet.join('x'),'xc:none']
for(const [chapter,slug,parent] of sources){
  const master=new URL('studies/neon/vendor-art/surfaces/'+chapter+'/'+slug+'/',lab)
  const metadata=read(new URL('metadata.json',master))
  const original=new URL(metadata.native_master_file,master)
  const sourceHash=createHash('sha256').update(readFileSync(original)).digest('hex')
  if(metadata.parent!==parent||metadata.slug!==slug||sourceHash!==metadata.output_sha256)
    throw Error('Unverified master '+slug)
  const plate=new URL(slug+'/plate.json',plates)
  const cut=read(plate),file=new URL('plate-textfree.png',plate)
  if(cut.parent_job!==parent||cut.slug!==slug||cut.status!=='ready'||cut.master.sha256!==sourceHash||
     !cut.neon.sha256_match||!cut.outputs['plate-textfree.png'])throw Error('Unverified plate '+slug)
  const size=execFileSync('magick',['identify','-format','%wx%h',fileURLToPath(file)],{encoding:'utf8'})
  if(size!==cut.plate_px.join('x'))throw Error('Check dimensions of '+slug)
  let [width,height]=cut.plate_px,left=0
  if(slug==='dock-run'){
    // Claude’s band repeats at 172 mm with 3 mm bleed on the left.
    // Cut the first complete 2:1 centre around the socket at 83 mm.
    if(cut.template!=='band'||size!=='2813x625')throw Error('Recheck dock repeat')
    width=2*height
    left=Math.round(83*cut.px_per_mm[0]-height)
  }
  const fields=slug==='pocket-volts'?2:1
  for(let i=0;i<fields;i++){
    const key=fields===1?slug:slug+'/field-'+(i+1)
    const [x,y,w,h]=rectangles[key],a=width/fields,b=height
    if(w*b!==h*a)throw Error('Recheck aspect of '+key)
    args.push('(',fileURLToPath(file),'-crop',a+'x'+b+'+'+(left+i*a)+'+0','+repage',
      '-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-composite')
  }
}
const output=fileURLToPath(new URL('prints/vendors/rideprints.webp',lab))
execFileSync('magick',[...args,'-strip','-quality','93',output])
