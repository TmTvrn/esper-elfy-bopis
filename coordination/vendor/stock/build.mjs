// Read the same shop registrations as Explore, without starting a browser.
import {readFileSync,statSync,writeFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {basename} from 'node:path'
import {pathToFileURL} from 'node:url'
import {featureStops} from '../../../art-source/shelf-atlas/display-lab/floor/features.js'
import {starPost,assortment} from '../../../art-source/shelf-atlas/display-lab/floor/post-stock.js'
import {lanes} from '../../../art-source/shelf-atlas/display-lab/floor/checkout.js'
import {levels,levelOf} from '../../../art-source/shelf-atlas/display-lab/floor/levels.js'
import {basket} from '../../../art-source/shelf-atlas/display-lab/floor/shop.js'
import {guideIndex} from '../../../art-source/shelf-atlas/display-lab/floor/product-guide.js'

const lab='../../../art-source/shelf-atlas/display-lab/'
const file=path=>new URL(path,import.meta.url)
const registry=file(lab+'floor/features-live.js')
const three=file('../../../archive/gray-store/node_modules/three/')
const jobs=lab+'studies/claude/vendor-production/DELIVERABLES.tsv'
const read=path=>readFileSync(file(path),'utf8').replaceAll('\r\n','\n')
const jobIds=new Set(read(jobs).trim().split(/\r?\n/).slice(1).map(row=>row.split('\t')[0]))

// Observe the registry's own imports so the linked sources follow new
// displays. Do not derive filenames from stop IDs such as "boatyard".
async function loadModules(){
  const urls=new Set()
  const hooks=registerHooks({resolve(id,context,next){
    if(id==='three')return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
    if(id.startsWith('three/addons/'))return {url:new URL(id.replace('three/addons/','examples/jsm/'),three).href,shortCircuit:true}
    const result=next(id,context)
    if(context.parentURL===registry.href&&id.endsWith('-live.js'))urls.add(result.url)
    return result
  }})
  try{
    const {Group}=await import('three')
    const {performances}=await import(registry)
    const {shelfGoods}=await import(file(lab+'floor/post-packs.js'))
    const names=new Map()
    for(const url of urls)names.set((await import(url)).default,basename(url))
    const modules=performances.map(run=>{
      const live=names.get(run)
      if(!live)throw Error('Missing display source for '+run.name)
      const data=live==='chill-live.js'?'post-stock.js':live.replace('-live.js','-feature.js')
      return {run,live,data}
    })
    // Explore starts this mixer before performances. The hinged tin on
    // its cradle registers a free demo, separate from the stocked tins.
    const {gooMix}=await import(file(lab+'floor/goo-mix.js'))
    modules.unshift({run:gooMix,live:'goo-mix.js',data:'lagoon-chart.js'})
    return {Group,modules,shelfGoods}
  }finally{hooks.deregister()}
}
const {Group,modules,shelfGoods}=await loadModules()

export function vendorJob(product){
  if(product.job){
    if(!jobIds.has(product.job))throw Error('Unknown job '+product.job)
    return {job:product.job,basis:'job'}
  }
  // A few cartons use the entire vendor slug as their product ID.
  // A shared word, similar title or partial match is insufficient.
  const matches=[...jobIds].filter(id=>id.split('/').at(-1)===product.id)
  return matches.length===1?{job:matches[0],basis:'id'}:{job:'',basis:''}
}

export function inventory(){
  const banks=[],stops=new Map(),catalog=new Map(),cart=basket(),sources=new Map()
  for(const source of modules){
    const {live,run}=source
    function register(bank,items,show,stop){
      banks.push(bank)
      sources.set(bank,source)
      if(stop)stops.set(bank,stop)
      for(const item of items){
        catalog.set(item.id,item)
        cart.stock(item.id,item,n=>show(item.id,n))
      }
    }
    // Cold Snap draws its ticket on a canvas. Use the same printable
    // stock, geometry and count callback, with the server's LFS guard.
    if(live==='chill-live.js'){
      if(statSync(file(lab+'prints/vendors/post-stock.webp')).size<=1024)throw Error('Restore the complete prints/vendors/post-stock.webp')
      register(starPost,assortment,shelfGoods().show)
    }else run({scene:new Group(),track(){},shop:{register},reduced:true,
      bus:{emit(){},on(){}},controls:{},cameras:{},player:{x:0,y:0,z:0}})
  }
  const state={banks,stops,catalog,cart}
  const {groups}=guideIndex(state)
  const rows=[],sites=[]
  for(const {stop,rows:offers} of groups){
    const key=Object.keys(featureStops).find(k=>featureStops[k]===stop)??offers.find(o=>o.bank.venue)?.bank.venue
    if(!key)throw Error('Missing visit for '+stop.name)
    const floor=levels[levelOf(stop)].name
    const stock=[],demos=[],tills=[],files=new Set()
    for(const bank of new Set(offers.map(o=>o.bank))){
      const {live,data}=sources.get(bank)
      files.add(data)
      files.add(live)
      for(const slot of bank.slots)if(slot.till)tills.push(slot.till)
    }
    for(const offer of offers){
      const {bank,demo,id,name}=offer
      if(demo){demos.push(name);continue}
      const {data,live}=sources.get(bank),item=catalog.get(id)
      const {price,capacity}=item
      if(!Number.isInteger(price)||price<=0||!Number.isInteger(capacity)||capacity<=0)throw Error('Invalid stock for '+id)
      const points=bank.slots.filter(slot=>slot.id===id).length
      const row={stop:key,location:stop.name,floor,id,name,price,capacity,points,value:price*capacity,
        ...vendorJob(item),model:item.model??'',source:'floor/'+data,live:'floor/'+live}
      stock.push(row)
      rows.push(row)
    }
    sites.push({key,name:stop.name,floor,stock,demos,tills,files:[...files]})
  }
  if(rows.length!==catalog.size||sites.flatMap(s=>s.demos).length!==banks.flatMap(b=>b.slots).filter(s=>s.demo&&!s.hideInGuide).length)
    throw Error('Unlisted product or demo. Check its shop registration and tour stop.')
  return {state,groups,sites,rows}
}

const sum=(rows,key)=>rows.reduce((n,row)=>n+row[key],0)
const visit=key=>'http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit='+key
const source=name=>'['+name+']('+lab+'floor/'+name+')'
const cell=s=>String(s).replaceAll('|','\\|').replace(/[\t\r\n]+/g,' ')
export function reports({sites,rows}){
  const columns=['stop','location','floor','id','name','price','capacity','points','value','job','basis','model','source','live']
  const tsv=[columns.join('\t'),...rows.map(row=>columns.map(field=>cell(row[field])).join('\t'))]
  const demos=sites.flatMap(s=>s.demos)
  const tills=sites.flatMap(s=>s.tills.map(name=>'['+name+']('+visit(s.key)+')'))
  const linked=rows.filter(r=>r.job),shared=rows.filter(r=>r.points>1)
  const lines=[
    '# Wonder Wheel · physical stock','',
    '[All products](inventory.tsv) · [Private lab]('+lab+'README.md) · [Vendor jobs]('+jobs+')','',
    '**'+rows.length+' products · '+sum(rows,'capacity')+' units · $'+sum(rows,'value').toLocaleString('en-US')+' in play money.** '+
      'The guide covers '+sites.length+' stops and '+demos.length+' free interactions. Counts describe a fresh Explore visit with all shelf prints installed.','',
    'Choose **Explore store**, then tap **Guide** or press **Shift + Q** to find a product. '+
      'Each visit link opens the local lab at that stop.',''
  ]
  for(const {name:floor} of levels){
    const here=sites.filter(site=>site.floor===floor)
    if(!here.length)continue
    const products=here.flatMap(site=>site.stock)
    lines.push('## '+floor+' · '+products.length+' products · '+sum(products,'capacity')+' units','',
      '| Visit | Products | Units | Value | Free controls | Source |',
      '| --- | ---: | ---: | ---: | ---: | --- |')
    for(const {name,key,stock,demos,files} of here)lines.push('| ['+cell(name)+']('+visit(key)+') | '+stock.length+' | '+
      sum(stock,'capacity')+' | $'+sum(stock,'value')+' | '+demos.length+' | '+files.map(source).join(' · ')+' |')
    lines.push('')
  }
  if(shared.length){
    lines.push('## Shared stock','',
      'Several shelf positions can draw from one supply. These '+sum(shared,'points')+' pickup points share '+
        sum(shared,'capacity')+' units across '+shared.length+' products. Each unit counts once in the totals above.','',
      '| Product | Pickup points | Units |','| --- | ---: | ---: |')
    for(const row of shared)lines.push('| ['+cell(row.name)+']('+visit(row.stop)+') | '+row.points+' | '+row.capacity+' |')
    lines.push('')
  }
  lines.push('## Try it first','')
  for(const {key,name,demos} of sites)if(demos.length)lines.push('- ['+cell(name)+']('+visit(key)+') · '+demos.map(cell).join(' / '))
  lines.push('','## Payment and source records','',
    '[Star Post]('+visit('checkout')+') has '+lanes.length+' lanes ('+lanes.map(l=>l.number+' '+l.name).join(', ')+'). '+
      'You can also pay for the whole basket at '+tills.join(', ')+'. The [registers]('+lab+'floor/checkout.js) and free samples add no stock.','',
    'In the TSV, `capacity` is the full quantity, `points` counts pickup targets and `value` is price times capacity. '+
      'Source paths start at the Display Lab. The optional `model` is the figure ID supplied by the product record. '+
      linked.length+' products link to '+new Set(linked.map(r=>r.job)).size+
      ' vendor jobs. The `basis` field records a declared `job` or an exact, unique match between the product `id` and the vendor slug. '+
      'Blank cells have no such link. Several flavors can share artwork.','',
    '## Refresh','',
    'Use Node 24 with the game dependencies installed. From the repository root run `node coordination/vendor/stock/build.mjs`. '+
      'Append `--check` to compare without writing. Run `node --test coordination/vendor/stock/stock.test.mjs` for the physical stock and guide checks.','',
    'The builder loads the floor registrations in Node. The Star Post ticket normally needs a canvas, so it reads the installed print and uses the same shelf stock callback directly. '+
      'The shop guide supplies the visit and deduplicated offers. Demo labels show the initial prompt.','')
  return {'inventory.tsv':tsv.join('\n')+'\n','README.md':lines.join('\n')}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const check=process.argv.includes('--check')
  for(const [name,text] of Object.entries(reports(inventory()))){
    if(check){
      if(read(name)!==text)throw Error('Outdated '+name+'. Run node coordination/vendor/stock/build.mjs')
    }else writeFileSync(file(name),text)
    console.log(check?'Current':'Updated',name)
  }
}
