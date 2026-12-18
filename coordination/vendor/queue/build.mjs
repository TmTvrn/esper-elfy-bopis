// Run with Node from any working directory. Inputs are the checked-in tables and draft texts.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname, relative, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../..')
const pack = 'art-source/shelf-atlas/display-lab/studies/astra/packaging'
const refs = pack + '/references/', drafts = pack + '/prompts/'
const read = name => readFileSync(resolve(root, name), 'utf8').replaceAll('\r\n', '\n')
const table = name => {
  const [header, ...lines] = read(name).trimEnd().split('\n')
  return lines.filter(Boolean).map(line => {
    const cells = line.split('\t')
    return Object.fromEntries(header.split('\t').map((key, i) => [key, cells[i] || '']))
  })
}
const readArray = (name, key) => {
  const embedded = read(refs + name).split('const ' + key + ' = ')[1]
  return JSON.parse(embedded.slice(0, embedded.indexOf('\n];') + 2))
}
const boards = readArray('boards.html', 'boards')
const groups = readArray('index.html', 'brands')
const sources = table(refs + 'sources.tsv')
const aliases = table(refs + 'aliases.tsv')
const notes = read('docs/bopis-brand-notes.md').split('\n').filter(s => s.startsWith('| ['))
const reject = new Set([refs + 'sunpogo/sunpogo-logo.png'])
const stages = ['queued', 'claimed', 'master', 'processed', 'placed', 'hold']
// The print desk verifies reported layers against their original masters.
// A partial cutout can help a designer without advancing the whole job.
const faces = new Map(table(resolve(here,'../faces/index.tsv')).map(({job,folder,status,size,files,note})=>{
  assert(/^[a-z0-9-]+__[a-z0-9-]+$/.test(folder),job)
  const outputs=files.split(',')
  assert(outputs.every(name=>/^[a-z0-9-]+\.(png|jpg|svg)$/.test(name)),job)
  const path='art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/'+folder+'/'
  assert(outputs.every(file=>existsSync(resolve(root,path+file))),'Refresh print desk for '+job)
  return [job,{path,status,size,outputs,note}]
}))
const updates = new Map()
for (const {job,stage,evidence,note} of table(resolve(here, 'progress.tsv'))) {
  assert(stages.includes(stage) && evidence && !updates.has(job), 'Check progress row ' + job)
  updates.set(job,{stage,evidence,note})
}

// A Neon delivery only proves a master exists. Subsequent stages come from
// progress.tsv. Match the exact draft path so a reassigned lane still lands
// on the right job. Keep multiple deliveries available for comparison.
const neon = 'art-source/shelf-atlas/display-lab/studies/neon/vendor-art/'
const delivered = new Map()
if (!process.argv.includes('--no-neon') && existsSync(resolve(root,neon))) {
  for (const file of readdirSync(resolve(root,neon), {recursive:true}).sort()) {
    if (!file.endsWith('_meta.json')) continue
    const meta = neon+file
    const {source_prompt_relpath:draft,master_relpath:image,prompt_txt_relpath:prompt,
      lane,width,height,qa_status:qa} = JSON.parse(read(meta))
    const sibling = path => typeof path==='string' && dirname(path)===dirname(meta) && existsSync(resolve(root,path))
    if (!sibling(image) || !sibling(prompt) || !/\.(png|jpe?g|webp)$/i.test(image) || !prompt.endsWith('.txt')) {
      console.warn('Incomplete delivery, skipped',meta)
      continue
    }
    if (!delivered.has(draft)) delivered.set(draft,[])
    delivered.get(draft).push({studio:'Neon',lane,image,prompt,meta,width,height,qa})
  }
}

// Each extra master retains its original job. A second treatment does not
// count as another finished job or displace the first studio's source art.
const production='art-source/shelf-atlas/display-lab/studies/astra/production/'
const variants={
  'retail/bluebellion-kiosk':['six-spoons/sipfruit','Six Spoons · Sipfruit'],
  'studies/static-bloom-ear-cuffs':['static-bloom/comet','Static Bloom · Comet'],
  'retail/moonmilk-night-shakes':['moonmilk/little-dipper','Moonmilk · Little Dipper'],
  'retail/chromabyte-kiosk':['chromabyte/chromabyte-pouch','Pouch and sliced tuber'],
  'retail/quantum-cookies-pack':['quantum-cookies/quantum-cookies-portal','Cookie portal puzzle'],
  'retail/thrum-nectar':['thrum/thrum-pantry','Stillgrove gift flight'],
  'toys/recycling-ron-scrap-snap':['bolt-crew/bolt-crew-scrap','Scrap Snap carton']
}
function companion([file,edition]) {
  const path=production+file
  if(['.png','.txt'].every(ext=>existsSync(resolve(root,path+ext))))
    return {studio:'Astra',image:path+'.png',prompt:path+'.txt',edition,
      ...(edition&&existsSync(resolve(root,path+'.json'))?{meta:path+'.json'}:{})}
}
function astraPair(id) {
  const names = {'chromabyte-kiosk':'chromabyte-face', 'quantum-cookies-pack':'quantum-cookies-face',
    'thrum-nectar':'thrum-face', 'solbird-grove':'solweft-grove', 'solbird-sun':'solweft-sun'}
  const stem = names[basename(id)] || basename(id)
  const dir = stem.slice(0,stem.lastIndexOf('-'))
  const path = production+dir+'/'+stem
  if (['.png','.txt'].every(ext=>existsSync(resolve(root,path+ext)))) {
    return {studio:'Astra',image:path+'.png',prompt:path+'.txt'}
  }
}

// One first assignment per image studio. Later jobs follow their board unless reassigned below.
const studios = [
  ['Astra', 'Hero products', 'retail/chromabyte-kiosk retail/thrum-nectar retail/quantum-cookies-pack retail/core-pulse-duet retail/calyx-orbit-flower retail/solbird-sun', 'duet orbit'],
  ['N1', 'Split Grins & collectibles', 'split-grins/01-mab-construction-comparison split-grins/02-mab-coral-enamel split-grins/03-mab-lumina-orbit split-grins/04-mab-flat-wrap split-grins/05-cabinet-family', 'cabinet portal'],
  ['N2', 'Goo, habitats & sensory play', 'toys/black-lagoon-ooze-tin toys/gunkworks-mixing-kit toys/slime-division-tubs toys/sludge-bunny-local-creature', 'hideout water'],
  ['N3', 'Vehicles & construction', 'toys/c-and-b-bolt-crew-claws toys/bedrock-structural-bridge toys/romeos-cut-grade', 'construction salvage veyr ride track'],
  ['N4', 'Alien botany', 'retail/stem-soil-canopy gear/yard-solutions-turning-tree', 'plants nursery garden'],
  ['N5', 'Adventure, tools & music', 'gear/patchbay-mini-synth retail/echo-pulse-makers', 'trail workshop music makers'],
  ['N6', 'Plush, early play & fashion', 'toys/baby-muscles-grip-rattle toys/fuzzy-theory-plush-and-clip', 'soft early apparel charms'],
  ['N7', 'Snacks & drinks', 'retail/solghee-sunspill retail/solthread-sunbraid retail/forest-curlcrop retail/flowstate-tideglass', 'market tasting treats nectar food'],
  ['N8', 'Premium gifts & furnishings', 'retail/root-rising-grove retail/ember-glass-grove', 'grove scent vendors'],
  ['N9', 'Wayfinding, finishes & signs', 'studies/mikes-hidden-workshop gear/turbo-fern-identity', 'facilities materials']
].map(([id,name,first,areas]) => ({id,name,first:first.split(' '),boards:areas.split(' ')}))
const overrides = {
  Astra: 'retail/solbird-grove',
  N1: 'studies/matts-latch-hideout',
  N2: 'toys/mondomold-spiral-mold toys/mutation-station-letter-kit toys/swamp-club-local-life',
  N7: 'retail/nutricoven-embercup retail/wildcell-brightseed',
  N8: 'retail/windveil-makers retail/plume-shard-makers',
  N9: 'retail/rh-hvac-access-panel retail/power-pros-dock retail/jelly-milk-queue-board retail/jelly-milk-side-menu retail/sprout-riot-menu retail/melt-house-counter retail/vitra-floor-track-tiles'
}
const priorities = new Map(studios.flatMap(l => l.first.map(id => [id,l.id])))
const owners = new Map(Object.entries(overrides).flatMap(([owner,ids]) => ids.split(' ').map(id => [id,owner])))
const extra = {
  'split-grins/01-mab-construction-comparison': ['cabinet','Mab · blister versus folding carton'],
  'split-grins/04-mab-flat-wrap': ['cabinet','Mab · flat packaging layer'],
  'split-grins/05-cabinet-family': ['cabinet','Split Grins · shelf lineup'],
  'retail/sipzip-in-use': ['food','SipZip · in-use campaign']
}
const conditions = {
  'split-grins/01-mab-construction-comparison': 'Supply matched front and side guides from the fit tool.',
  'split-grins/03-mab-lumina-orbit': 'Use the outline mask from the Coral enamel study.',
  'split-grins/04-mab-flat-wrap': 'Wait for the selected header, tested fit, measured template and window mask.',
  'split-grins/05-cabinet-family': 'Use fitted packs and the same Cabinet 13 cart camera.',
  'studies/mikes-hidden-workshop': 'Lead with toy wayfinding. Follow the amber rail from the case into the passage.',
  'studies/static-bloom-ear-cuffs': 'Use the Comet edition on the floor. The four-petal original is archived for reference.',
  'retail/sunpogo-cooler-cans': 'Use the two scenes only. Draw fresh lettering. The archived mark is rejected.'
}

const cards = boards.flatMap(b => b.items.map(i => ({
  id:b.id+'/'+i.id+'-'+i.key+'/'+i.draft.slice(0,-4), board:b.id, group:i.id,
  name:i.name, hook:i.hook, source:refs+i.id+'/'+i.id+'-'+i.key, job:i.draft.slice(0,-4)
})))
const promptFiles = readdirSync(resolve(root,drafts),{recursive:true}).filter(s=>s.endsWith('.txt')).sort()
const tasks = promptFiles.map(file => {
  const id=file.slice(0,-4), linked=cards.filter(c=>c.job===id)
  const board=linked[0]?.board || extra[id]?.[0]
  assert(board,'Assign the new prompt to a board or add an extra entry for '+id)
  const owner=priorities.get(id) || owners.get(id) || studios.find(l=>l.boards.includes(board))?.id
  assert(owner,'Assign a studio to '+id)
  const prompt=drafts+file
  const lines=read(prompt).split(/^References$/m)[1].split(/^Prompt$/m)[0]
  const inputs=lines.split('\n').filter(s=>s.startsWith('../'))
    .map(s=>relative(root,resolve(root,dirname(prompt),s))).filter(s=>!reject.has(s))
  assert(inputs.length && inputs.every(p=>p.startsWith('art-source/') && existsSync(resolve(root,p))), 'Check inputs for '+id)
  const neonFiles=delivered.get(prompt) || []
  const hero=owner==='Astra' && astraPair(id)
  const variant=variants[id]
  const previous=id==='studies/static-bloom-ear-cuffs'?'Static Bloom · original, on hold':undefined
  const series=companion(['series/'+id,previous])
  const masters=[hero,...neonFiles,variant&&companion(variant),series].filter(Boolean)
  const approved=masters.some(m=>m.studio==='Astra'||/^approved(?:_with_\w+)?$/i.test(m.qa))
  const face=masters.length?faces.get(id):undefined
  const stage=masters.length ? (approved?(face?.status==='ready'?'processed':'master'):'hold') : 'queued'
  return {id,owner,processor:'Claude',board,title:linked[0]?.name || extra[id][1],
    cards:linked.map(c=>c.id), prompt, inputs, ...(conditions[id] ? {condition:conditions[id]} : {}),
    ...(masters.length ? {masters} : {}), ...(face ? {face} : {}), ...(updates.get(id) || {stage})}
})
for(const draft of delivered.keys()) {
  if (!tasks.some(t=>t.prompt===draft)) console.warn('No queue job for Neon draft',draft)
}
const jobIds=new Set(tasks.map(t=>t.id))
for(const id of [...priorities.keys(),...owners.keys(),...updates.keys(),...faces.keys(),...cards.map(c=>c.job)]) assert(jobIds.has(id),'Unknown job '+id)
const ordered=studios.flatMap(studio=>{
  const rank=task=>studio.first.includes(task.id)?studio.first.indexOf(task.id):studio.first.length+boards.findIndex(b=>b.id===task.board)
  return tasks.filter(t=>t.owner===studio.id).sort((a,b)=>rank(a)-rank(b)).map((t,i)=>({...t,position:i+1}))
})
const groupIndex=groups.map(g=>{
  const line=notes.find(s=>s.includes('/references/'+g.id+'/)'))
  assert(line,'Missing brand note for '+g.id)
  return {id:g.id,name:g.name,area:line.split('|')[2].trim()}
})
const images=sources.map(({file,pixels,sha256})=>({id:file,group:file.split('/')[0],pixels,sha256,excluded:reject.has(refs+file)}))
const used=new Set(ordered.flatMap(t=>t.inputs))
for (const image of images) assert(used.has(refs+image.id)!==image.excluded, 'Unassigned or rejected reference '+image.id)
const out={studios:studios.map(({id,name})=>({id,name})),boards:boards.map(({id,title})=>({id,title})),groups:groupIndex,images,cards,tasks:ordered}
for(const [key,rows] of Object.entries(out)) assert.equal(new Set(rows.map(r=>r.id)).size,rows.length,'Duplicate '+key+' ID')
const known=new Set(images.map(i=>refs+i.id))
for (const file of [...used,...cards.map(c=>c.source)]) if(file.startsWith(refs)) assert(known.has(file) && !reject.has(file),'Check image '+file)
assert.equal(ordered.length,promptFiles.length)
assert.equal(new Set(images.map(i=>i.sha256)).size,images.length)
const totals=Object.fromEntries(Object.entries(out).map(([key,rows])=>[key,rows.length]))
const json=JSON.stringify
const lines=rows=>rows.map(r=>json(r)).join(',\n')
const result='{\n"totals":'+json(totals)+',\n"references":'+json(refs)+',\n'+
  Object.entries(out).map(([key,rows])=>json(key)+':[\n'+lines(rows)+'\n]').join(',\n')+'\n}\n'
writeFileSync(resolve(here,'queue.json'),result)
// A compact embedded copy lets a local file:// page work offline without fetching JSON.
const compact={studios:out.studios, boards:out.boards, groups:out.groups, totals, refs, stages, tasks:ordered,
  cards:cards.map(({id,board,group,name,hook})=>({id,board,group,name,hook}))}
const page=resolve(here,'index.html')
const html=read(page)
const marker=/(<script type="application\/json" id="snapshot">)[\s\S]*?(<\/script>)/
assert(marker.test(html))
const snapshot=Object.entries(compact).filter(([,value])=>value!==undefined)
  .map(([k,v])=>json(k)+':'+(Array.isArray(v)?'[\n'+lines(v)+'\n]':json(v))).join(',\n')
writeFileSync(page,html.replace(marker,(_,start,end)=>start+'\n{'+snapshot.replaceAll('<','\\u003c')+'}\n'+end))
console.log(totals, aliases.length+' aliases omitted. '+reject.size+' rejected mark excluded from inputs.')
for (const {id} of studios) console.log(id, ordered.filter(t=>t.owner===id).length,ordered.find(t=>t.owner===id)?.id)
