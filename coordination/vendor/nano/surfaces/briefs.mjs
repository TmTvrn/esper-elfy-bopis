// These are second uses for existing artwork. They never enter the original queue.
import {readFileSync, existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {resolve,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../..')
const jobs=JSON.parse(readFileSync(resolve(here,'../../queue/queue.json'))).tasks
const folder='art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/'
const style='Make a single edge-to-edge print illustration for a physical product in the Wonder Wheel store. Use the attached image as the style and color reference. Preserve the identity of this brand. Draw the artwork itself, with no perspective or staged product photo. Leave out typography, logos, borders, crop marks and watermarks. Do not add Earth animals. Favor striking silhouettes, a distinct foreground and a legible motif at small size.'
// For the excursion postcards the studio gets a still rendered by the
// game. Keep the stills that the artist saw even after a remodel.
const postcard='Paint one rich full-bleed, large-format travel poster for the Wonder Wheel. The supplied image is a location scout from our 3D toy store. Draw the fictional world that inspired the place, matching its telltale shapes, materials and colors. Stage it like a treasured lithograph with subtle ink grain, crisp shapes, luminous atmospheric depth, one dominant focal point and adventurous silhouettes. Exclude words, marks, lettering, maps, borders, mockups, humans and familiar Earth creatures. Keep important details clear of the edges of the central 2:1 cut.'
const textile='Design a single square of premium woven fabric for a miniature room in the Wonder Wheel. This is the actual printed surface, edge to edge, seen absolutely head on. Interpret the attached brand through a few large, distinctive pictorial forms, with the main motif within the central three quarters and a few hints of a larger repeat at the edges. A flat, saturated palette with convincing printed wool and tiny contrasting stitches. No perspective, crease, shadow, frame, mockup, lettering, logo, Earth animals or staged product.'
const windowArt='Paint a full-bleed view from a tiny room in the Wonder Wheel. Use the attached product only for its design language. The illustration is the fantastic world beyond the window. Show no glass, frame, room interior, typography, letters, logos, or familiar animals. Make a striking, handmade miniature gouache panorama with fine atmospheric detail, foreground silhouettes at the very edges, a clear middle-distance focal point, and a distant vista. Keep the subject inside the middle 2:1 strip and away from the central vertical seam.'
export function briefs(){
  const [header,...rows]=readFileSync(resolve(here,'briefs.tsv'),'utf8').trimEnd().split(/\r?\n/)
  const names=header.split('\t'),slots=new Set(),used=new Set()
  const list=rows.map(line=>{
    const fields=line.split('\t')
    assert.equal(fields.length,names.length,line)
    const job=Object.fromEntries(names.map((n,i)=>[n,fields[i]]))
    const {wave,lane,slug,parent,aspect,illustration}=job
    const slot=wave+'/'+lane
    assert.match(wave,/^\d\d-[a-z-]+$/)
    assert.match(lane,/^[1-9]$/)
    assert.match(slug,/^[a-z0-9-]+$/)
    assert.ok(!slots.has(slot)&&!used.has(slug),slug)
    slots.add(slot)
    used.add(slug)
    const base=jobs.find(t=>t.id===parent)
    const location=parent.match(/^visit\/([A-Za-z]+)$/)
    const locksmith=parent==='original/riftwick'
    assert.ok(base?.masters?.length||location||locksmith,parent)
    const image=locksmith?'art-source/shelf-atlas/display-lab/studies/astra/production/workshop/riftwick.png':
      location?'art-source/shelf-atlas/display-lab/studies/astra/production/scouting/'+location[1]+'.webp':base.masters[0].image
    assert.match(image,/^art-source\/shelf-atlas\/display-lab\/studies\/(neon\/vendor-art|astra\/production)\//)
    assert.ok(['2:1','1:1'].includes(aspect))
    return {...job,image,destination:folder+wave+'/'+slug+'/',prompt:[location?postcard:wave==='11-woven-rooms'?textile:wave==='12-little-windows'?windowArt:style,illustration,'Aspect '+aspect+'.'].join('\n\n')}
  })
  for(const wave of new Set(list.map(b=>b.wave)))
    assert.equal(list.filter(b=>b.wave===wave).length,9,wave)
  return list
}

export function sourceHash(image){
  const input=readFileSync(resolve(root,image))
  assert.ok(input.length>1024&&!input.subarray(0,43).toString().startsWith('version https://git-lfs'), 'Hydrate source with Git LFS first '+image)
  return createHash('sha256').update(input).digest('hex')
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const all=briefs(),key=process.argv[2]
  if(!key||key==='--check'){
    for(const b of all){
      if(key==='--check')sourceHash(b.image)
      console.log([b.wave,b.lane,b.slug,b.aspect,b.application,b.image].join('\t'))
    }
  }else{
    const job=all.find(b=>b.slug===key)
    assert.ok(job,'Unknown surface '+key)
    const sha256=existsSync(resolve(root,job.image))?sourceHash(job.image):null
    console.log(JSON.stringify({...job,sha256},null,2))
  }
}
