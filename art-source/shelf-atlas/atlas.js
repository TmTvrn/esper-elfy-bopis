const $ = id => document.getElementById(id)
const allScenes = window.ATLAS
const all = allScenes.flatMap(s=>s.items.map(it=>({s,it,id:it.crop.split('/').pop().slice(0,6)})))
const labels = {fictional:'Fictional',real:'Real brand',generic:'Generic',display:'Display',uncertain:'Uncertain'}
const help = {
  fictional:'An invented line, concept or distinctive unnamed design. Some names describe what is visible.',
  real:'The art shows a recognizable brand, title or character. Check the package separately before assigning a retail edition.',
  generic:'A recognizable product type without a reliable line or character name.',
  display:'Fixtures, demonstrations, scenery and interface references. These are separate from the boxed stock.',
  uncertain:'The detail is ambiguous, obscured or has incomplete lettering. Open the scene to check the evidence.'
}
const esc = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num = s => String(s.id).padStart(3,'0')
const searchText = s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ')
const trials = [47,46,118,121,35]
const limit = 30
const filters = ['query','kind','category','pack']
let matches, page, mode, active, selected
for(const [k,v] of Object.entries(labels)) $('kind').add(new Option(v,k))
for(const key of ['category','pack']){
  for(const value of [...new Set(all.map(r=>r.it[key]))].sort()) $(key).add(new Option(value,value))
}
function setup(){
  const p = new URLSearchParams(location.search)
  active = allScenes.find(s=>s.id===Number(p.get('scene')))
  mode = !active && p.get('view')==='scenes'?'scenes':'items'
  page = Math.max(1,parseInt(p.get('page'))||1)
  for(const key of filters) $(key).value=p.get(key)||''
  render()
}
function update(push=false){
  const p = new URLSearchParams()
  if(active) p.set('scene',active.id)
  if(mode==='scenes') p.set('view',mode)
  if(page>1) p.set('page',page)
  for(const key of filters) if($(key).value) p.set(key,$(key).value)
  try {
    history[push?'pushState':'replaceState']({},'',location.pathname+(p.size?'?'+p:''))
  } catch(error) {
    // Some local-file viewers restrict history changes. Filtering still works in memory.
    if(error.name!=='SecurityError') throw error
  }
}
const shot = (s,it) => {
  const [x,y,w,h] = it?.box||[]
  const [width,height] = s.size
  return '<a class="shot" href="'+s.file+'" target="_blank" style="width:'+Math.min(1100,Math.round(600*width/height))+'px" title="Open full source"><img src="'+s.file+'" alt="'+esc(s.title)+'">'+(it?'<span style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></span>':'')+'</a>'
}
function panel(s,it) {
  const index=allScenes.indexOf(s)
  const neighbor = (label,i) => allScenes[i]?'<a href="?scene='+allScenes[i].id+'">'+label+'</a>':''
  return '<div class="panel">'+shot(s,it)+'<div class="info">'+
    '<div class="kicker">Scene '+num(s)+' · '+esc(it?labels[it.kind]:s.items.length+' sightings')+'</div>'+
    '<h2'+(it?' id="detailName"':'')+'>'+esc(it?.name||s.title)+'</h2>'+
    (it?'<a target="_blank" href="'+it.crop+'"><img src="'+it.crop+'" alt="Open isolated crop"></a><small>'+esc(it.category+' / '+it.pack)+'</small><p>'+esc(it.note)+'</p>':s.context?'<p>'+esc(s.context)+'</p>':'')+
    '<p><b>'+ (s.id<135?'Shelf notes':'Placement')+'</b> &nbsp;'+esc(s.fit)+'</p>'+
    (it?'<a href="'+it.crop+'" download>Save crop ↓</a>':'<nav>'+neighbor('← Previous',index-1)+neighbor('Next →',index+1)+'</nav><a href="?view=scenes">View every scene</a>')+
    (s.items.length?'<a href="'+(s.id===47?'board-games.html':'gallery.html?scene='+s.id)+'">All '+s.items.length+' extractions in this scene →</a>':'')+
    (trials.includes(s.id)?'<a href="shelves.html#'+s.id+'">Try removing one item ↗</a>':'')+
    '<small>'+esc(s.original)+'</small></div></div>'
}
function card({s,it,id},i){
  const src=it?.box[2]===100 && it.box[3]===100?s.file:it?.crop||s.file
  const descriptor=it?labels[it.kind]:s.id<41?'Department':s.id<49?'Branded aisle':s.id<135?'Archive':s.id<192?'Studio study':'Toy test'
  return '<button class="card" data-i="'+i+'" data-kind="'+(it?.kind||'')+'"><span class="photo"><img loading="lazy" decoding="async" src="'+src+'" alt=""><span class="id">'+(id||num(s))+'</span></span>'+
    '<span class="desc"><em>'+descriptor+'</em>'+esc(it?.name||s.title)+'<small>'+esc(it?it.category+' / '+it.pack:s.items.length+' sightings')+'</small></span></button>'
}
function render(){
  const sceneMode=mode==='scenes'
  $('scenes').setAttribute('aria-pressed',sceneMode)
  $('items').setAttribute('aria-pressed',!sceneMode)
  const q=$('query').value.trim()
  const queryParts=searchText(q).split(' ').filter(Boolean)
  const sceneNo=q.match(/^#(\d+)$/)
  const filterIt = ({s,it,id})=>{
    if(active && s!==active) return false
    if(['kind','category','pack'].some(k=>$(k).value && it?.[k]!==$(k).value)) return false
    if(!q) return true
    if(sceneNo) return Number(sceneNo[1])===s.id
    const fields=[num(s),s.title,id,it?.name,it?.note,it?.category,it?.pack]
    if(sceneMode) fields.push(s.fit,s.context,s.original)
    const txt=searchText(fields.join(' ')).replaceAll('teenage mutant ninja turtles','teenage mutant ninja turtles tmnt')
    return queryParts.every(w=>txt.includes(w))
  }
  matches=all.filter(filterIt)
  if(sceneMode){
    const visible = new Set(matches.map(r=>r.s))
    matches=allScenes.filter(s=>visible.has(s)||(!s.items.length && filterIt({s}))).map(s=>({s}))
  }
  $('explain').textContent=help[$('kind').value] || 'A brand may appear only on a sign. Use Format to separate shelf stock, displays and signs.'
  const pages=Math.max(1,Math.ceil(matches.length/limit))
  page=Math.min(page,pages)
  const start=(page-1)*limit
  $('scene').innerHTML = active?panel(active):''
  $('count').textContent = matches.length.toLocaleString('en-US')+(sceneMode?' scenes':' sightings')+(active?' in scene '+num(active):'')
  const controls=pages<=1?'':'<button data-dir="-1" '+(page===1?'disabled':'')+'>← Prev</button><small>'+page+' / '+pages+'</small><button data-dir="1" '+(page===pages?'disabled':'')+'>Next →</button>'
  $('pages').innerHTML=$('more').innerHTML=controls
  $('grid').className=mode
  $('grid').innerHTML=matches.slice(start,start+limit).map((r,i)=>card(r,start+i)).join('')||'<p>'+(active&&!active.items.length?'This view is recorded for coverage.':'No matches. Clear the filters or try another spelling.')+'</p>'
}
function openAt(i){
  selected=i
  const {s,it,id}=matches[i]
  if(!it){ location.href='?scene='+s.id; return }
  $('inside').innerHTML=panel(s,it)
  $('position').textContent=id+' · '+(i+1)+' / '+matches.length
  $('prev').disabled=i===0
  $('next').disabled=i===matches.length-1
  if(!$('detail').open) $('detail').showModal()
  $('detail').scrollTop=0
}
$('prev').onclick=()=>openAt(selected-1)
$('next').onclick=()=>openAt(selected+1)
$('close').onclick=()=>$('detail').close()
$('detail').onkeydown=e=>{
  if(e.key==='ArrowRight') $('next').click()
  if(e.key==='ArrowLeft') $('prev').click()
}
$('detail').onclick=e=>{if(e.target===$('detail') && !e.target.matches(':hover')) e.target.close()}
$('grid').onclick=e=>{
  const button=e.target.closest('.card')
  if(button) openAt(Number(button.dataset.i))
}
for(const id of ['more','pages']) $(id).onclick=e=>{
  const dir=Number(e.target.dataset.dir)
  if(!dir) return
  page+=dir
  render()
  update(true)
  $('filters').scrollIntoView()
}
for(const id of ['items','scenes']) $(id).onclick=()=>{
  active=null
  page=1
  mode=id
  render()
  update(true)
}
$('filters').onsubmit=e=>e.preventDefault()
$('filters').oninput=()=>{page=1;render();update()}
$('filters').onreset=()=>{setTimeout(()=>{page=1;render();update()},0)}
$('export').onclick=()=>{
  const rows = [mode==='items'?['ID','Scene','Subject','Class','Department','Format','Evidence','Placement','Original','Crop','X %','Y %','Width %','Height %']:['Scene','Title','Original','Sightings','Placement','Context']]
  for(const {s,it,id} of matches)rows.push(it?[id,s.id,it.name,it.kind,it.category,it.pack,it.note,s.fit,s.original,it.crop,...it.box]:[s.id,s.title,s.original,s.items.length,s.fit,s.context||''])
  const csv = rows.map(row=>row.map(t=>'"'+String(t).replaceAll('"','""')+'"').join(',')).join('\r\n')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
  link.download='BOPIS-'+mode+'.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
document.addEventListener('error',e=>{
  if(e.target.tagName==='IMG') {e.target.style.display='none';$('notice').hidden=false}
},true)
onpopstate=setup
setup()
