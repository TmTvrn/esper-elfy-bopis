// Read the private placement ledger from the same plan the shopper sees.
// No dependency on a sibling checkout or a public game endpoint.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { buildFloor } from '../floor/plan.js'
import { tour } from '../floor/tour.js'
import { inRoster, canInspect } from '../floor/pickable.js'
import { levels } from '../floor/levels.js'

const actors=new URL('../casting/roster.tsv',import.meta.url)
// Sites built before featureKit lack a display ID. Four permanent
// attractions have fixed approach views.
const attractions={orbitot:'plush',galaxy_stirrer:'starline',nebulurk:'starline',patchgrowl:'studio',scoreblaze:'synth'}

export function casting(){
  const roster=readFileSync(actors,'utf8').trimEnd().split('\n').slice(1).map(line=>{
    const [id,name,source,review,suggestion,reason]=line.split('\t')
    return {id,name,source,review,suggestion,reason,sites:[]}
  })
  const byId=new Map(roster.map(p=>[p.id,p]))
  const {accents,extras}=buildFloor()
  const fixtures=new Map(extras.map(p=>[p.level+'/'+p.x+'/'+p.z,p]))
  for(const item of accents){
    if(!inRoster(item.model))continue
    const row=byId.get(item.model==='shardling'?'amethyst_crawler':item.model)
    if(!row)throw Error('Unknown character '+item.model)
    const fixture=fixtures.get(item.display)
    // A wall and a freestanding island can share one line of toys.
    const distance=t=>Math.hypot(fixture.x-t.x,fixture.z-t.z)
    const assigned=item.reverse||item.stop||(!fixture&&attractions[item.model])
    const stop=assigned?tour.find(t=>t.key===assigned):fixture&&tour
      .filter(t=>t.name===fixture.title && t.level===fixture.level)
      .sort((a,b)=>distance(a)-distance(b))[0]
    const key=stop?.key
    if(!key)throw Error('No visit for '+item.model+' on '+fixture?.title)
    const {name,level}=stop
    let visit=row.sites.find(s=>s.key===key)
    if(!visit){
      visit={key,name,level,department:fixture?.id,count:0,pickable:0,max:0}
      row.sites.push(visit)
    }
    visit.count++
    if(canInspect(item))visit.pickable++
    visit.max=Math.max(visit.max,+item.size.toFixed(3))
  }
  return roster
}

export function totals(rows){
  const placed=rows.filter(r=>r.sites.length)
  return {reviewed:rows.length,placed:placed.length,open:rows.length-placed.length,
    parts:placed.filter(r=>r.review==='part').length,
    copies:placed.flatMap(r=>r.sites).reduce((n,s)=>n+s.count,0)}
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const rows=casting(), [arg]=process.argv.slice(2)
  if(arg==='--json')console.log(JSON.stringify(rows))
  else if(arg==='--all'||arg==='--unused'||arg==='--placed'){
    console.log('id\tname\tsource\tfirst review\tproposal\tobservation\tplaces')
    for(const r of rows){
      if(arg!=='--all' && (r.sites.length>0)!==(arg==='--placed'))continue
      const sites=r.sites.map(s=>levels[s.level].name+' / '+s.name+' × '+s.count+' (?shot='+s.key+')')
      console.log([r.id,r.name,r.source,r.review,r.suggestion,r.reason,sites.join(' | ')].join('\t'))
    }
  }else{
    console.table({all:totals(rows),gallery:totals(rows.slice(0,361)),bosses:totals(rows.slice(361))})
    console.log('Use --all, --placed or --unused for TSV. Use --json for display details.')
  }
}
