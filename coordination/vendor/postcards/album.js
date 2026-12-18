const $=id=>document.getElementById(id)
const cards=JSON.parse($('deck').textContent)
const last=cards.length-1
let current=0,side='front',travelling=true
const logbook=new Set(),notes=new Map()
const picture=()=>travelling?cards[current]:cards[last]
const number=n=>String(n+1).padStart(2,'0')
const amount=()=>logbook.size+' / '+last
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const svgNS='http://www.w3.org/2000/svg'
function draw(tag,attributes){
 const node=document.createElementNS(svgNS,tag)
 for(const [k,v] of Object.entries(attributes))node.setAttribute(k,v)
 return node
}
function renderNote(){
 $('writing')?.remove()
 const q=picture(),s=notes.get(q.slug)
 if(!s||side!=='back')return
 const area=draw('g',{id:'writing',fill:'#17446d','font-style':'italic','font-size':25,'font-family':'Georgia, serif'})
 $('face').firstElementChild.append(area)
 const left=travelling?38:48,top=travelling?270:221
 const width=travelling?414:792,dy=travelling?36:64,limit=travelling?7:5
 let row=0,pen
 function newline(){
   if(row>=limit)return false
   pen=draw('text',{x:left,y:top+row*dy})
   area.append(pen)
   row++
   return true
 }
 let full=false
 outer:for(const block of s.split('\n')){
   if(!newline()){full=true;break}
   for(const word of block.trim().split(/\s+/)){
     const old=pen.textContent
     pen.textContent+=(old?' ':'')+word
     if(pen.getComputedTextLength()>width){
       pen.textContent=old
       if(old&&!newline()){full=true;break outer}
       for(const ch of word){
         pen.textContent+=ch
         if(pen.getComputedTextLength()>width){
           pen.textContent=pen.textContent.slice(0,-ch.length)
           if(!newline()){full=true;break outer}
           pen.textContent=ch
         }
       }
     }
   }
 }
 $('message').setCustomValidity(full?'Shorten your note to fit the card.':'')
 $('print').disabled=full
 $('status').textContent=full?'The note is too long. Shorten it to print the whole message.':'Your note stays on this device.'
}
function punches(){
 $('count').textContent=amount()
 for(const [n,b] of [...$('rail').children].entries()){
   b.classList.toggle('on',logbook.has(n))
   b.setAttribute('aria-current',String(travelling&&current===n))
   b.setAttribute('aria-label',cards[n].place+(logbook.has(n)?' • punched':''))
 }
 $('punch').classList.toggle('punched',logbook.has(current))
 $('punch').textContent=logbook.has(current)?'✓   Ticket punched':'Punch my ticket'
 $('punch').setAttribute('aria-pressed',String(logbook.has(current)))
 if(!travelling&&side==='front'){
   const svg=$('face').firstElementChild
   for(const n of logbook){
     const x=78+(n%3)*282,y=238+Math.floor(n/3)*106
     svg.append(draw('circle',{cx:x,cy:y,r:15,fill:'#182338',stroke:'#d3b587','stroke-width':3}))
     svg.append(draw('path',{d:'M'+(x-7)+' '+y+'l5 5 10-11',fill:'none',stroke:'#f6d699','stroke-width':4}))
   }
 }
}
function render(turn=false){
 const q=picture(),split=side==='store',writing=side==='back'
 $('face').hidden=split
 $('compare').hidden=!split
 $('face').innerHTML=split?'':q[side]
 $('name').textContent=q.place
 $('number').textContent=travelling?'Stop '+number(current)+'   /   '+last:'Excursion office'
 $('story').textContent=split?q.mount+'. Drag across the view to see how the picture found its home.':travelling?q.note:
   logbook.size===last?'All nine stops punched! Turn the ticket over to plan your next trip.':'Punch the ticket at each stop. Turn it over and write where you would like to go next.'
 $('ticket').setAttribute('aria-pressed',String(!travelling))
 $('flip').textContent=writing||split?'Picture side':'Turn over'
 $('show').hidden=!travelling
 $('show').textContent=split?'Write a note':'In the store'
 $('punch').hidden=!travelling
 $('write').hidden=!writing
 $('print').hidden=split
 $('print').disabled=false
 $('message').setCustomValidity('')
 $('message').value=notes.get(q.slug)||''
 $('status').textContent=travelling?'Every stop has its own stamp.':'Round trip  •  '+amount()+' stops'
 if(split){
   $('then').src=q.scout
   $('now').src=q.store
   $('scrub').value=50
   slide()
 }
 punches()
 renderNote()
 if(turn&&!reduced.matches)$('paper').animate([{transform:'rotateY(-69deg)',opacity:.55},{transform:'rotateY(0)',opacity:1}],{duration:280,easing:'ease-out'})
}
function visit(n){
 current=(n+last)%last
 travelling=true
 if(side!=='store')side='front'
 render(true)
}
function slide(){$('compare').style.setProperty('--left',$('scrub').value+'%')}
$('scrub').oninput=slide
$('flip').onclick=()=>{side=side==='front'?'back':'front';render(true)}
$('show').onclick=()=>{side=side==='store'?'back':'store';render(true)}
$('ticket').onclick=()=>{travelling=!travelling;side='front';render(true)}
$('message').oninput=e=>{
 notes.set(picture().slug,e.target.value)
 $('status').textContent='Your note stays on this device.'
 $('print').disabled=false
 e.target.setCustomValidity('')
 renderNote()
}
$('punch').onclick=()=>{
 if(logbook.has(current)){
   logbook.delete(current)
   $('status').textContent=cards[current].place+' punch removed.'
 }else{
   logbook.add(current)
   $('status').textContent=logbook.size===last?'All nine! Open My ticket to see your round trip.':cards[current].place+' punched. '+(last-logbook.size)+' to go.'
 }
 punches()
}
function output(){
 $('output').replaceChildren()
 if(!canPrint())return
 const svg=$('face').firstElementChild.cloneNode(true)
 svg.querySelector('#writing')?.removeAttribute('id')
 $('output').append(svg)
}
const canPrint=()=>!$('print').disabled&&side!=='store'
$('print').onclick=()=>{if(canPrint()){output();window.print()}}
window.addEventListener('beforeprint',output)
window.addEventListener('afterprint',()=>$('output').replaceChildren())
$('prev').onclick=()=>visit(current-1)
$('next').onclick=()=>visit(current+1)
for(const q of cards.slice(0,-1)){
 const b=document.createElement('button')
 const n=document.createElement('span')
 n.textContent=number(q.i)
 b.append(n)
 b.title=q.place
 b.onclick=()=>visit(q.i)
 $('rail').append(b)
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||/^(INPUT|TEXTAREA)$/.test(e.target.nodeName))return
 if(e.key==='ArrowLeft')visit(current-1)
 else if(e.key==='ArrowRight')visit(current+1)
 else if(e.key==='Home')visit(0)
 else if(e.key==='End')visit(last-1)
 else if(e.key.toLowerCase()==='f')$('flip').click()
 else if(e.key==='Escape'){travelling=true;side='front';render()}
 else return
 e.preventDefault()
})
render()
