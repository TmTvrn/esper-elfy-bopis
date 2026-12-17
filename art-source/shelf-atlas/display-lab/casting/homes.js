import {batch2,batch3,gallery} from '../floor/cabinet-casts.js'
const el=id=>document.getElementById(id)
const list=el('list'),detail=el('detail'),query=el('query')
function make(tag,text,style){
  const node=document.createElement(tag)
  if(text!=null)node.textContent=text
  if(style)node.className=style
  return node
}
const floors=['The Station','The Loop','The Attic']
const source=r=>r.source==='companion'?'Boss or companion':'Gallery '+r.source
function link(label,url){
  const a=make('a',label)
  a.href=url
  return a
}
function site(row,id){
  const group=make('div',null,'place')
  const badge=make('span','0'+(row.level+1),'number')
  badge.dataset.level=row.level
  const text=make('div')
  const count=row.count===1?'1 copy':row.count+' copies'
  const title=id==='mab_milktooth'&&row.key==='cabinet'?'Split Grins':row.name
  text.append(make('strong',title),make('small',[floors[row.level],count,row.role].filter(Boolean).join(' · ')))
  const walk=new URLSearchParams({visit:row.key,toy:id})
  group.append(badge,text)
  if(row.pickable>0)group.append(link('Inspect','../floor/?'+walk))
  group.append(link('Cart view','../floor/?shot='+encodeURIComponent(row.key)+'&eye=cart'))
  return group
}
function portrait(row){
  const companion=row.source==='companion'
  const frame=make(companion?'div':'a',null,'portrait')
  if(companion){
    frame.textContent='No Gallery photo'
  }else{
    const img=new Image()
    img.alt=row.name+' · original Gallery reference'
    frame.href=img.src='refs/'+encodeURIComponent(row.id)+'.jpg'
    img.onerror=()=>{
      frame.removeAttribute('href')
      frame.textContent='Gallery photo unavailable. Check Git LFS.'
    }
    frame.append(img)
  }
  return frame
}
function show(row,changes){
  const {name,id,entry}=row,top=make('div',null,'profile')
  const bio=make('div')
  bio.append(make('div',source(row),'eyebrow'),make('h2',name),make('small',id),make('p',row.reason))
  top.append(portrait(row),bio)
  detail.replaceChildren(top)
  if(!entry){
    detail.append(make('h3','In reserve'),make('p','No current placement. The first review suggested '+row.suggestion+'.','reason'))
    return
  }
  detail.append(make('h3','Proposed home'),site(entry.home,id))
  if(entry.secondary.length){
    detail.append(make('h3','Other appearances'))
    for(const s of entry.secondary)detail.append(site(s,id))
  }
  if(entry.review==='cross-line review')detail.append(make('h3','Review across toy lines'))
  detail.append(make('p',entry.reason,'reason'))
  const replaced=changes.find(c=>c.id===id && c.removed)
  if(replaced)detail.append(make('p','Replaced at '+replaced.stop+' with a '+replaced.prop.toLowerCase()+'.','note'))
  if(id==='mab_milktooth'||id==='seam_stalker'){
    const compare=make('p',null,'note')
    compare.append(link('Inspect the finished pair','../floor/?visit=cabinet&toy='+id+'&cast=neon3'),
      '  ·  ',link('Before the shading fix','../floor/?visit=cabinet&toy='+id+'&cast=neon2'),
      '  ·  ',link('First Neon study','../floor/?visit=cabinet&toy='+id+'&cast=neon'),
      '  ·  ',link('Compare at cart height','../floor/?shot=cabinet&eye=cart&cast=neon3'))
    detail.append(compare)
  }
  if(Object.hasOwn(batch2,id)){
    const study=new URLSearchParams({visit:entry.home.key,toy:id,cast:'batch2'})
    const links=make('p',null,'note')
    links.append(link('First Neon study','../floor/?'+study))
    if(id!=='sporelight_drifter'){
      study.set('cast','polish')
      links.append('  ·  ',link('Revised study','../floor/?'+study))
    }
    detail.append(links)
  }
  if(Object.hasOwn(batch3,id)){
    const third=new URLSearchParams({visit:entry.home.key,toy:id,cast:'batch3'})
    detail.append(link('Try the third group study','../floor/?'+third))
  }
  if(Object.hasOwn(gallery,id)){
    const latest=new URLSearchParams({visit:entry.home.key,toy:id,cast:'gallery'})
    detail.append(link('Inspect the latest Gallery study','../floor/?'+latest))
  }
  if(Object.hasOwn(gallery,id)||Object.hasOwn(batch2,id)||Object.hasOwn(batch3,id)||['patinaut','globbo_prime','galaxy_stirrer','thumbsquish','voltkin','settee_snarl','wave_sprite','gauge_boiler','magma_ladler','wax_wailer','bell_crawler','peony','brack','mab_milktooth','seam_stalker'].includes(id)){
    const original=new URLSearchParams({visit:entry.home.key,toy:id,cast:'original'})
    detail.append(link('Compare with the original cast','../floor/?'+original))
  }
}
function start({ledger,roster,substitutions,summary}){
  const byId=new Map(ledger.map(r=>[r.id,r]))
  const rows=roster.map(r=>{
    const entry=byId.get(r.id)
    const text=[r.id,r.name,source(r),...r.sites.flatMap(s=>[s.key,s.name,floors[s.level]])].join(' ').toLowerCase()
    return {...r,entry,text}
  }).sort((a,b)=>a.name.localeCompare(b.name,'en'))
  const filters={
    'All toys':()=>true,
    'Review':r=>r.entry?.review==='cross-line review',
    'Several stops':r=>r.sites.length>1,
    'In reserve':r=>!r.entry
  }
  let current='All toys',selected=new URLSearchParams(location.search).get('toy')||'mab_milktooth'
  el('summary').textContent=summary.placed+' models on display · '+summary.copies+' placements across three floors. Compare the proposed shelf with every other stop.'
  const tabs=[]
  for(const [name,test] of Object.entries(filters)){
    const tab=make('button',name+' ')
    tab.append(make('b',rows.filter(test).length))
    tab.onclick=()=>{current=name;render()}
    tabs.push([tab,name])
    el('filters').append(tab)
  }
  function select(row,button){
    selected=row.id
    list.querySelector('[aria-current]')?.removeAttribute('aria-current')
    button.setAttribute('aria-current','true')
    show(row,substitutions)
    const params=new URLSearchParams({toy:selected})
    history.replaceState(null,'','?'+params)
  }
  function render(){
    for(const [button,name] of tabs)button.setAttribute('aria-pressed',current===name)
    const term=query.value.trim().toLowerCase()
    const number=term.match(/^#?(\d+)$/)?.[1]
    const words=term.split(/\s+/)
    const matches=rows.filter(r=>filters[current](r)&&(number?r.source===number:words.every(w=>r.text.includes(w))))
    list.replaceChildren()
    list.scrollTop=0
    el('count').textContent=matches.length===1?'1 result':matches.length+' results'
    if(!matches.length){
      const reset=make('button','Clear search and filters')
      reset.onclick=()=>{query.value='';current='All toys';render();query.focus()}
      detail.replaceChildren(make('h2','No matches'),make('p','Try a toy name or choose a different group.','note'))
      list.append(reset)
      return
    }
    const chosen=matches.find(r=>r.id===selected)??matches[0]
    for(const r of matches){
      const button=make('button'),label=make('span')
      label.append(make('strong',r.name),make('small',r.entry?.home.name??'In reserve'))
      button.append(label,make('i',r.source==='companion'?'◆':'#'+r.source))
      button.onclick=()=>select(r,button)
      list.append(button)
      if(r===chosen)select(r,button)
    }
    const active=list.querySelector('[aria-current]')
    const start=active.previousElementSibling?.previousElementSibling??list.firstElementChild
    const upper=list.clientHeight>250?start:active
    list.scrollTop=Math.max(0,upper.getBoundingClientRect().top-list.getBoundingClientRect().top)
  }
  query.oninput=render
  render()
}
try{
  const res=await fetch('homes.json')
  if(!res.ok)throw Error(res.status)
  start(await res.json())
}catch(e){
  el('summary').textContent='The casting guide could not load. Run the Display Lab server and check its log.'
  console.error(e)
}
