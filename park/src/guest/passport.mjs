// The park passport: a stamp for each land, the friends greeted, the prizes found and the buttons pressed. No score, only a reason to walk.
//   study.passport.add(kind,key)  kind 'stamp' (land key), 'friend' (figure slug), 'prize' (number) or 'button' (a repair in mended.mjs). True when new.
//   study.passport.has(kind,key), .count(kind), .open()
// Kept in the browser when it allows; otherwise for this visit only. The page draws everything here.
import {mix} from './map/map-drawings.mjs'
import {voice} from '../style/land-letters.mjs'

const KEY='wonder-wheel-passport',KINDS=['stamp','friend','prize','button'],GOLD='#e2ac4f',INK='#241242'
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)

export function passport({lands,friends=[],prizes=[],buttons=[],painter,dialog,show,finale,faces}){
  const all={stamp:Object.keys(lands),friend:friends.map(f=>f.slug),prize:prizes.map((_,i)=>String(i)),button:buttons.map(q=>q.key)}
  const got={stamp:new Set(),friend:new Set(),prize:new Set(),button:new Set()}
  let celebrated=false
  try{const was=JSON.parse(localStorage.getItem(KEY));for(const k of KINDS)for(const v of was?.[k]||[])if(all[k].includes(v))got[k].add(v);celebrated=!!was?.done}catch{}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({...Object.fromEntries(KINDS.map(k=>[k,[...got[k]]])),done:celebrated}))}catch{};dispatchEvent(new Event('passport'))}
  const complete=()=>got.stamp.size===all.stamp.length
  // the two buttons behind the crew doors are extra: guests need the twelve on their own side
  const ours=buttons.filter(q=>!q.crew),sewn=()=>ours.filter(q=>got.button.has(q.key)).length
  const tab=k=>k==='button'?`${sewn()} of ${ours.length}`:`${got[k].size} of ${all[k].length}`
  const own=k=>{const v=voice(k,lands[k].name);return v?` style="${v.css};font-size:${Math.round(13.5*.74/v.cap+1)}px"`:''} // each land's name in its own letters

  // ---- the toast, up top where it never covers the E prompt ----
  const toast=document.createElement('div');toast.id='stamped';toast.className='glass';toast.setAttribute('role','status');toast.hidden=true;document.body.append(toast)
  let fade=0
  const say=text=>{toast.textContent=text;toast.hidden=false;clearTimeout(fade);fade=setTimeout(()=>{toast.hidden=true},3200)}
  const words=(kind,key)=>{
    const n=`${got[kind].size} of ${all[kind].length}`
    if(kind==='stamp')return `Stamp ${n}: ${lands[key].name}`
    if(kind==='friend')return `Friend greeted, ${n}: ${friends.find(f=>f.slug===key).name}`
    if(kind==='button'){const q=buttons.find(q=>q.key===key);return q.crew?`A crew button: ${q.name}`:`Button ${sewn()} of ${ours.length}: ${q.name}`}
    return `Prize found, ${n}: ${prizes[+key]}`
  }

  // ---- stamps: the land's crest pressed in its own colours, a little crooked, the ink not quite even ----
  const pressed=new Map()
  function press(land){
    if(pressed.has(land))return pressed.get(land)
    const c=lands[land],S=240,cv=document.createElement('canvas');cv.width=cv.height=S
    const g=cv.getContext('2d'),dark=mix(c.wall[1],INK,.3),second=mix(c.floor[1],INK,.15)
    g.translate(S/2,S/2);g.rotate((hash(land)%17-8)*Math.PI/180)
    g.strokeStyle=dark
    for(const [r,w] of [[108,7],[99,2],[70,3]]){g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
    g.fillStyle=dark;const v=voice(land,c.name);g.font=v?`${Math.round(16/v.cap)}px '${v.family}',Fredoka,sans-serif`:'800 21px Fredoka,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle'
    const text=v?v.say(c.name):c.name.toUpperCase(),widths=[...text].map(ch=>g.measureText(ch).width+2),turn=widths.reduce((a,w)=>a+w,0)/84
    let a=-turn/2
    ;[...text].forEach((ch,i)=>{const half=widths[i]/168;a+=half;g.save();g.rotate(a);g.fillText(ch,0,-85);g.restore();a+=half})
    for(const s of [-1,0,1]){g.save();g.rotate(Math.PI+s*.34);g.translate(0,-85);g.rotate(Math.PI/4);g.fillRect(-5,-5,10,10);g.restore()}
    g.save()
    if(painter?.emblem)painter.emblem(g,land,-54,-54,108,dark,second);else{g.beginPath();g.arc(0,0,36,0,Math.PI*2);g.fill()}
    g.restore()
    g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out'
    let seed=hash(land);const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647
    for(let i=0;i<900;i++){g.globalAlpha=.25+rnd()*.6;g.beginPath();g.arc(rnd()*S,rnd()*S,.5+rnd()*1.7,0,Math.PI*2);g.fill()}
    const url=cv.toDataURL();pressed.set(land,url);return url
  }

  // ---- the book ----
  const book=dialog('passport','Park passport')
  const wheel=`<svg viewBox="-20 -20 40 40" aria-hidden="true" fill="none" stroke="${GOLD}" stroke-width="2"><circle r="15"/><circle r="4"/>${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return `<path d="M0 0L${15*Math.cos(a)} ${15*Math.sin(a)}"/><circle cx="${15*Math.cos(a)}" cy="${15*Math.sin(a)}" r="2.6" fill="#39d8e6"/>`}).join('')}</svg>`
  const star=(n,R,r)=>Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n,q=i&1?r:R;return `${(q*Math.cos(a)).toFixed(1)},${(q*Math.sin(a)).toFixed(1)}`}).join(' ')
  const seal=()=>complete()
    ?`<svg class="seal" viewBox="-30 -30 60 60" role="img" aria-label="Gold seal: every land stamped"><polygon points="${star(18,29,24)}" fill="${GOLD}"/><circle r="21" fill="#ffd98a" stroke="#8d5a2b" stroke-width="1.5"/><polygon points="${star(8,15,6)}" fill="#8d5a2b"/></svg>`
    :`<svg class="seal" viewBox="-30 -30 60 60" role="img" aria-label="The seal comes with the last stamp"><circle r="24" fill="none" stroke="${GOLD}" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="3 4"/></svg>`
  book.innerHTML=`<div class="cover">${wheel}<div><h2>Park Passport</h2><small>Wonder Wheel · The Sixth Berth</small></div><span class="sealed"></span><button class="x" data-close aria-label="Close passport">×</button></div>
  <div role="tablist" aria-label="Pages">${[['stamp','Stamps'],['friend','Friends'],['prize','Prizes'],['button','Buttons']].map(([k,n])=>`<button role="tab" data-page="${k}">${n} <span></span></button>`).join('')}</div>
  <div class="leaf" tabindex="0"></div>`
  // a strip of cloth with a hole for every button; a found one is sewn on in its own colors
  const hole=q=>{const on=got.button.has(q.key),land=lands[q.land]?.name||''
    return `<li class="${on?'got':''}"><svg viewBox="-30 -30 60 60" aria-hidden="true">${on?`<circle r="24" fill="${q.c}" stroke="#241242" stroke-opacity=".35" stroke-width="1.5"/><circle r="18.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3"/><path d="M-9-9L9 9M9-9L-9 9" stroke="${q.thread}" stroke-width="4.5" stroke-linecap="round"/>`:'<path d="M0-15V15" stroke="#241242" stroke-width="3.5" stroke-linecap="round"/><path d="M-6-19H6M-6-13H6M-6-7H6M-6-1H6M-6 5H6M-6 11H6M-6 17H6" stroke="#9a86a8" stroke-width="2.5" stroke-linecap="round"/>'}</svg><b${q.crew?'':own(q.land)}>${esc(q.crew?'Crew side':land)}</b><small>${on?esc(q.name):'<span aria-hidden="true">?</span>'}</small><em>${on?', found':', not yet found'}</em></li>`}
  const mending=()=>{const done=sewn()===ours.length
    return `<h3>Mended with love</h3><p class="${done?'done':''}">${done?'All twelve. The last patch of the star quilt in Tumble Grove is sewn on with them.':'Nobody here throws a thing away. Find the repair in each land and press its button.'}</p><ul class="buttons">${ours.map(hole).join('')}</ul><p class="extra">Two more hold things together on the crew side. They are a bonus.</p><ul class="buttons crew">${buttons.filter(q=>q.crew).map(hole).join('')}</ul>`}
  const leaf=book.querySelector('.leaf')
  let page='stamp',asking=false
  function draw(){
    book.querySelector('.sealed').innerHTML=seal();book.classList.toggle('complete',complete())
    for(const t of book.querySelectorAll('[role=tab]')){const k=t.dataset.page;t.setAttribute('aria-selected',String(k===page));t.querySelector('span').textContent=tab(k)}
    const has=(k,key)=>got[k].has(key)
    if(page==='stamp')leaf.innerHTML=`<p>Find the stamp post in each land.</p><ul class="stamps">${all.stamp.map(k=>`<li class="${has('stamp',k)?'got':''}">${has('stamp',k)?`<img src="${press(k)}" alt="Stamped:">`:'<i aria-hidden="true"></i>'}<b${own(k)}>${esc(lands[k].name)}</b></li>`).join('')}</ul>`
    else if(page==='button')leaf.innerHTML=mending()
    else{
      const rows=page==='friend'?friends.map(f=>[f.slug,f.name]):prizes.map((n,i)=>[String(i),n])
      if(page==='friend'&&faces){ // an album: everyone's portrait, in color once you have met
        leaf.innerHTML=`<p>Say hello to the characters round the park. Thirty-five of them hang in the Hall of Friends by the Sky Gate, each with a line that leads the way.</p><ul class="album">${rows.map(([key,name])=>{const on=has(page,key)
          return `<li class="${on?'got':''}"><canvas width="192" height="192" data-face="${key}" aria-hidden="true"></canvas><span>${esc(name)}</span><em>${on?', met':', not yet met'}</em></li>`}).join('')}</ul>`
        faces().then(paint=>{for(const c of leaf.querySelectorAll('[data-face]'))paint(c,c.dataset.face)}).catch(()=>{})
        return
      }
      leaf.innerHTML=`<p>${page==='friend'?'Say hello to the characters round the park.':'The small things the park gives away.'}</p><ul class="names ${page}">${rows.map(([key,name])=>{const on=has(page,key)
        return `<li class="${on?'got':''}"><i aria-hidden="true" style="${on?`--hue:${hash(key)%360}`:''}">${on?esc(name[0]):''}</i><span>${esc(name)}</span><em>${on?', found':', not yet'}</em></li>`}).join('')}</ul>`
    }
    if(page==='prize')leaf.innerHTML+=asking?`<div class="again"><span>Clear every stamp, friend, prize and button?</span><button data-yes>Yes, clear them</button><button data-no>Keep them</button></div>`:`<div class="again"><button data-again>Start again</button></div>`
  }
  book.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return
    if(b.dataset.page){page=b.dataset.page;asking=false;leaf.scrollTop=0}
    else if('again' in b.dataset)asking=true
    else if('no' in b.dataset)asking=false
    else if('yes' in b.dataset){for(const k of KINDS)got[k].clear();celebrated=false;asking=false;keep()}
    else return
    draw()
    if(b.hasAttribute('data-again'))leaf.querySelector('[data-no]').focus()
    else if(!b.isConnected)leaf.focus()
  })
  book.addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat)book.close()})

  const api={
    add(kind,key){
      key=String(key)
      if(!all[kind]?.includes(key)||got[kind].has(key))return false
      got[kind].add(key);say(words(kind,key))
      if(kind==='stamp'&&complete()&&!celebrated){celebrated=true;finale?.()}
      keep();if(book.open)draw()
      return true
    },
    has:(kind,key)=>!!got[kind]?.has(String(key)),
    count:kind=>got[kind]?.size||0,
    open(){if(book.open)return;if(document.pointerLockElement)document.exitPointerLock();asking=false;draw();show(book)}
  }
  // a walk's mouse capture can land just after the book has opened
  document.addEventListener('pointerlockchange',()=>{if(book.open&&document.pointerLockElement)document.exitPointerLock()})
  return api
}
