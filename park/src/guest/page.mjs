// The page round the park: the opening card, the control bar's panels, the map, the Places list and the name of each
// land as you cross into it. It reads the plan for every place and name; it draws nothing in the park itself.
// viewer.mjs calls page({ctx,cam,views,levels,choose,state}) once.
import * as T from 'three'
import {LANDS,SECTORS} from '../style/lands.mjs'
import {finds,placeName,WING,KINDS} from '../style/place-names.mjs'
import {picture as painting} from '../style/painted-surfaces.mjs'
import {FACE} from '../people/friend-portraits.mjs'
import {voice} from '../style/land-letters.mjs' // each land's name in its own letters
import {passport} from './passport.mjs'
import {BUTTONS} from '../props/mended-places.mjs'
import {emblems,mix,outsideBounds,outsideSheet} from './map/map-drawings.mjs'

// One line for each land, shown as you cross into it. Edit here.
export const STORIES={
 tide:'Where the spring’s water goes to rest, among petals and curled bronze.',
 star:'Tickets, parcels and lucky stars.',
 pipe:'Something green is dripping. The pipes say it is normal.',
 dig:'Old bones, new lamps, and a very long neck.',
 yard:'Wheels, canyon arches and the smell of fresh paint.',
 market:'Warm plates under striped awnings.',
 clock:'Wind a key and see what wakes.',
 collect:'Every shelf keeps one secret back.',
 midway:'Lights, games and an organ with its own ideas.',
 paper:'Fold it, stamp it, send it home.',
 cloud:'Softer steps. The bells are slow up here.',
 orchard:'Lanterns ripen on the high branches.',
 crew:'Crew only. The kettle is always on.',
 under:'Below the park, where everything is carried.'
}
const WELCOME='A mountain with a spring in its heart, and a village of small shops turning round it.'
const KEY='wonder-wheel-welcomed',ORDER=['0','1','2','B','G']

const $=id=>document.getElementById(id)
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const title=s=>s[0]+s.slice(1).toLowerCase()
const el=(tag,attrs={},html='')=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);e.innerHTML=html;return e}
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,az]=P[i],[bx,bz]=P[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)c=!c}return c}
const edgeDist=(P,x,z)=>{let d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,az]=P[i],[bx,bz]=P[j],dx=bx-ax,dz=bz-az,u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));d=Math.min(d,Math.hypot(x-ax-u*dx,z-az-u*dz))}return d}
const area=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2
const inBox=([x,z,w,d],u,v,pad=0)=>u>=x-pad&&u<=x+w+pad&&v>=z-pad&&v<=z+d+pad
const lum=h=>{const n=parseInt(h.slice(1),16);return (.2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255))/255}
// A point well inside a shape, for a label or somewhere to stand.
function heart(P){
 const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),step=Math.max(.5,Math.max(x1-x0,z1-z0)/40)
 let best=[(x0+x1)/2,(z0+z1)/2],d=0
 for(let x=x0+step/2;x<x1;x+=step)for(let z=z0+step/2;z<z1;z+=step)if(inside(P,x,z)){const e=edgeDist(P,x,z);if(e>d){d=e;best=[x,z]}}
 return {x:best[0],z:best[1],r:d}
}

export function page({ctx,cam,views,levels,choose,state,shore,painter,friends,prizes}){
 const signs=emblems(painter,LANDS) // the park's own pictograms and crests, for the map
 const P=ctx.P?.rooms?ctx.P:ctx.D,D=ctx.D,query=new URLSearchParams(location.search)
 // ?guest shows the page as a visitor would have it. Jumps, cutaways and studio looks are for design review (the guide's “Guest trip”).
 const GUEST=query.has('guest');document.body.classList.toggle('guest',GUEST)
 const lands=(P.lands||[]).filter(l=>LANDS[l.land]&&l.outline?.length>2)
 const rooms=Object.entries(P.rooms||D.rooms).map(([id,r])=>({id,...r,level:String(r.level)}))
 const Y=P.levels||D.levels
 const landAt=(level,x,z)=>lands.filter(l=>String(l.level)===level&&inside(l.outline,x,z)).sort((a,b)=>area(a.outline)-area(b.outline))[0]?.land
 const roomAt=(level,x,z)=>rooms.find(r=>r.level===level&&inBox(r.b,x,z))
 const spring=(()=>{const g=ctx.groups.spring;if(!g)return {x:0,z:28,r:9};const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3());return {x:c.x,z:-c.z,r:Math.min(11,Math.min(s.x,s.z)*.36)}})()

 // ---- where the visitor is ----
 // study.work gives real walking when it is there; without it, or with nobody walking, the camera is the visitor.
 const walker=()=>window.study.work?.player?.()||null
 const look=new T.Vector3()
 function where(){
   const p=walker()
   if(p)return {level:String(p.l),x:p.x,y:p.y,z:p.z,cut:false,whole:false,heading:p.yaw}
   const {deck,cut}=state(),x=cam.position.x,y=cam.position.y,z=-cam.position.z
   let level=String(deck)
   if(!(level in Y)||(!cut&&Math.abs(y-Y[level]-1.6)>4))level=['2','1','G','0','B'].filter(l=>l in Y&&y>=Y[l]-.5).find(l=>l!=='G'||roomAt('G',x,z))||'0'
   cam.getWorldDirection(look)
   return {level,x,z,y,cut,whole:deck==='all',heading:Math.atan2(look.x,-look.z)}
 }

 // ---- going somewhere ----
 let aim=null // while set, going somewhere only says where that would be
 function go(name,level,x,z,tx,tz,note=''){
   if(aim)return aim({name,l:level,x,z})
   // real walking, where there is some: this puts the visitor there, on foot
   const put=window.study.work?.go
   if(put){if(put.call(window.study.work,level,x,z,Math.atan2(tx-x,tz-z))!==false)return;window.study.work.stroll?.(false)} // no floor there: show it instead
   const h=Y[level]
   views.here=[name,level,[x,h+1.62,z],[tx,h+1.7,tz],68,note]
   choose('here');$('tag').textContent=`${levels[level]}    /    Standing`
 }
 // A view by name: walkers are put where it stands, unless it looks down on the whole park or a floor.
 function visit(id,onFoot=!!walker()){
   const [label,level,at,to]=views[id]
   if(aim)return level in Y&&!id.startsWith('deck')?aim({name:label.split(' · ').at(-1),l:level,x:at[0],z:at[2]}):null
   if(onFoot&&window.study.work?.go&&level in Y&&!id.startsWith('deck')&&window.study.work.go(level,at[0],at[2],Math.atan2(to[0]-at[0],to[2]-at[2]))!==false)return
   if(walker())window.study.work?.stroll?.(false) // a walker's camera would hide the view
   choose(id)
 }
 const floorAt=(level,x,z)=>(D.floors?.[level]||[]).some(b=>inBox(b,x,z,-.4))&&!(D.holes?.[level]||[]).some(b=>inBox(b,x,z,.3))
 const clearAt=(level,x,z,own)=>floorAt(level,x,z)&&!rooms.some(r=>r.id!==own&&r.level===level&&inBox(r.b,x,z,.2))&&!(P.cores||[]).some(c=>String(c.level)===level&&inBox(c.box,x,z,.4))
 // Stand just outside the open side of a room, looking in. An authored view named for the room wins.
 function goRoom(r){
   const [x,z,w,d]=r.b,cx=x+w/2,cz=z+d/2
   const match=Object.entries(views).find(([k,v])=>!k.startsWith('deck')&&k!=='here'&&v[1]===r.level&&v[0].toLowerCase().startsWith(r.name.toLowerCase())&&inBox(r.b,v[3][0],v[3][2],1)&&Math.hypot(v[2][0]-cx,v[2][2]-cz)<Math.max(w,d)+5)
   if(match)return visit(match[0],true)
   const turn=((P.moves||[]).find(m=>m.id===r.id)?.to?.[3]||0)%4
   const sides=[[cx,z,0,-1],[x+w,cz,1,0],[cx,z+d,0,1],[x,cz,-1,0]]
   for(const [ex,ez,nx,nz] of [sides[turn],...sides.filter((_,i)=>i!==turn)])for(const out of [2.6,1.6]){
     const px=ex+nx*out,pz=ez+nz*out
     if(clearAt(r.level,px,pz,r.id))return go(r.name,r.level,px,pz,cx,cz)
   }
   const [ex,ez,nx,nz]=sides[turn]
   go(r.name,r.level,ex-nx*.8,ez-nz*.8,cx,cz)
 }
 function goLand(land,level){
   const q=lands.filter(l=>l.land===land&&String(l.level)===level).sort((a,b)=>area(b.outline)-area(a.outline))[0];if(!q)return
   const h=heart(q.outline),dx=spring.x-h.x,dz=spring.z-h.z,l=Math.hypot(dx,dz)||1
   go(placeName(land,level),level,h.x,h.z,h.x+dx/l*8,h.z+dz/l*8,STORIES[land])
 }
 const stopLevel=y=>ORDER.slice(0,3).reduce((a,l)=>Math.abs(Y[l]-y)<Math.abs(Y[a]-y)?l:a,'0')
 function goStop(name){
   const [sx,sz,sy]=P.stops[name],level=stopLevel(sy),[x0,x1,z0,z1]=P.platforms?.[name]||[sx-3,sx+3,sz-3,sz+3]
   go(title(name)+' stop',level,(x0+x1)/2,(z0+z1)/2,sx,sz)
 }

 // ---- dialogs ----
 function dialog(id,label){
   const d=el('dialog',{id,'aria-label':label,class:'glass'});document.body.append(d)
   d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()})
   // keys pressed in a dialog stay there, so WASD does not walk the park behind it
   d.addEventListener('keydown',e=>{e.stopPropagation();if(id==='map'&&e.code==='KeyM'&&!e.repeat)d.close()})
   return d
 }
 const shut=()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();more(false)}
 const busy=()=>!!document.querySelector('dialog[open]')
 const show=d=>{shut();d.showModal()}

 // ---- the opening card ----
 const W='M0 0 9 40 18 12 27 40 36 0',glyph={W:[W,36],O:['M14 0a14 20 0 1 0 .1 0Z',28],N:['M0 40V0L24 40V0',24],D:['M0 0H8C32 0 32 40 8 40H0Z',26],E:['M22 0H0V40H22M0 19H17',22],R:['M0 40V0H11C28 0 28 21 11 21H0M11 21L24 40',24],H:['M0 0V40M24 0V40M0 20H24',24],L:['M0 0V40H21',21]}
 function lettering(word){
   let x=0;const paths=[...word].map(c=>{const [d,w]=glyph[c];const p=`<path transform="translate(${x} 0)" d="${d}"/>`;x+=w+11;return p}).join('')
   return {paths,w:x-11}
 }
 function wordmark(){
   const a=lettering('WONDER'),b=lettering('WHEEL'),W2=Math.max(a.w,b.w)+52
   const line=(l,y)=>`<g transform="translate(${(W2-l.w)/2} ${y})"><g stroke="#8d5a2b" stroke-width="11">${l.paths}</g><g stroke="#e2ac4f" stroke-width="7.5">${l.paths}</g><g stroke="#fff4da" stroke-width="3.6">${l.paths}</g></g>`
   const gem=(x,y)=>`<path d="M${x} ${y-9}l8 9-8 9-8-9Z" fill="#39d8e6" stroke="#e2ac4f" stroke-width="2"/>`
   return `<svg class="mark" viewBox="0 0 ${W2} 126" role="img" aria-label="Wonder Wheel" fill="none" stroke-linecap="round" stroke-linejoin="round">${line(a,13)}${line(b,73)}${gem(14,93)}${gem(W2-14,93)}</svg>`
 }
 const touch=matchMedia('(pointer:coarse)').matches
 const card=dialog('welcome','Welcome to Wonder Wheel')
 card.innerHTML=`<button class="x" data-close aria-label="Close">×</button>${wordmark()}<p class="kicker">The Sixth Berth</p><p>${WELCOME}</p>
 <div class="choices"><button id="walk" class="primary"${window===top?' autofocus':''}>Walk the park</button><button id="go-shift">Work a shift</button><button id="go-tour">Watch the tour</button><button id="go-map">Open the map</button></div>
 <p class="controls">${touch?'Drag to look &nbsp;·&nbsp; Map and Places to move about':'Drag to look &nbsp;·&nbsp; WASD to walk, Shift to hurry &nbsp;·&nbsp; M for the map &nbsp;·&nbsp; Esc closes'}</p>`
 const remember=()=>{try{localStorage.setItem(KEY,'1')}catch{}}
 const seen=()=>{try{return localStorage.getItem(KEY)==='1'}catch{return false}}
 card.addEventListener('close',remember)
 // Behind the card: the golden hour view of the bay, moved aside so the card covers none of it.
 // Leaving the card puts the visitor at the front at dusk; "Walk the park" flies there first.
 const DUSK=20.4,GLIDE=5000,calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
 const point=([x,y,z])=>new T.Vector3(x,y,-z),ease=k=>k*k*(3-2*k)
 let titled=false,turning=0,gliding=null,titleAim=null
 function aside(k){
   if(!k)return cam.clearViewOffset()
   const r=card.getBoundingClientRect(),W=innerWidth,H=innerHeight,left=r.right<W*.7
   cam.setViewOffset(W,H,left?-r.right/2*k:0,left?0:(H-r.top)/2*k,W,H)
 }
 function showCard(){
   show(card)
   const v=views.bayGolden;if(!v||query.has('still'))return
   titled=true;choose('bayGolden')
   // a tall screen is too narrow for the whole bay: it takes a wider lens, turned to the store
   const tall=innerWidth<innerHeight;titleAim=point(tall?[24,6,-20]:v[3])
   if(tall){cam.fov=84;cam.lookAt(titleAim)}
   aside(1);window.study.reset?.()
   if(calm())return
   const to=titleAim,from=cam.position.clone().sub(to),up=new T.Vector3(0,1,0),t0=performance.now()
   const turn=t=>{cam.position.copy(from).applyAxisAngle(up,.06*Math.sin((t-t0)/14000)).add(to);cam.lookAt(to);window.study.draw?.();turning=requestAnimationFrame(turn)}
   turning=requestAnimationFrame(turn)
 }
 const stopTurn=()=>{cancelAnimationFrame(turning);turning=0}
 function arrive(){
   if(!titled)return
   titled=false;gliding=null;document.body.classList.remove('gliding');stopTurn();aside(0);choose('Arrival');window.study.hour?.(DUSK);marked(null)
 }
 const shutCard=card.close.bind(card)
 card.close=()=>{shutCard();if(!gliding)arrive()}
 card.addEventListener('cancel',()=>setTimeout(()=>{if(!gliding)arrive()},0))
 function walkOn(){
   const s=window.study.work;if(!s?.stroll)return
   const [,level,at,to,fov]=views.Arrival,dx=to[0]-at[0],dz=to[2]-at[2]
   const up=Math.atan2(to[1]-at[1],Math.hypot(dx,dz))
   $('view').focus();s.stroll(true);s.go?.(level,at[0],at[2],Math.atan2(dx,dz),up)
   // ease from the picture's lens to the walking one
   const wide=cam.fov,t0=performance.now()
   const widen=t=>{const k=Math.min(1,(t-t0)/900);cam.fov=fov+(wide-fov)*ease(Math.max(0,k));cam.updateProjectionMatrix();if(k<1)requestAnimationFrame(widen)}
   if(!calm())widen(t0)
 }
 function glide(){
   if(!titled||calm()){card.close();if(state().cut)choose('Arrival');return walkOn()}
   const [,,at,to,fov]=views.Arrival,p0=cam.position.clone(),a0=titleAim.clone(),p1=point(at),a1=point(to),f0=cam.fov,h0=window.study.hour?.()??DUSK,off=cam.view?{...cam.view}:null
   const aim=new T.Vector3(),t0=performance.now();let hour=h0,raf=0
   const done=()=>{if(!gliding)return;cancelAnimationFrame(raf);removeEventListener('keydown',skip,true);removeEventListener('pointerdown',skip,true);arrive();walkOn()}
   const skip=e=>{e.preventDefault();e.stopPropagation();done()}
   gliding=done;stopTurn();card.close();document.body.classList.add('gliding')
   addEventListener('keydown',skip,true);addEventListener('pointerdown',skip,true)
   const step=t=>{
     const u=Math.max(0,Math.min(1,(t-t0)/GLIDE)),k=ease(u)
     cam.position.lerpVectors(p0,p1,k);aim.lerpVectors(a0,a1,ease(Math.min(1,u*1.25)));cam.fov=f0+(fov-f0)*k
     if(off)cam.setViewOffset(off.fullWidth,off.fullHeight,off.offsetX*(1-k),off.offsetY*(1-k),off.width,off.height)
     cam.lookAt(aim);cam.updateProjectionMatrix()
     const h=h0+(DUSK-h0)*k;if(Math.abs(h-hour)>.12){hour=h;window.study.hour?.(h)}
     window.study.draw?.()
     if(u<1)raf=requestAnimationFrame(step);else done()
   }
   raf=requestAnimationFrame(step)
 }
 addEventListener('resize',()=>{if(titled&&card.open)aside(1)})
 // while the card is up, its own buttons and key line are enough
 new MutationObserver(()=>document.body.classList.toggle('carded',card.open)).observe(card,{attributes:true,attributeFilter:['open']})
 $('walk').onclick=glide
 $('go-shift').onclick=()=>{card.close();$('work-start')?.click()}
 $('go-map').onclick=()=>openMap()
 // The park as a film (park/film.mjs), from the card or from More.
 const watch=()=>{run(false);timesOpen(false);shut();window.study.work?.stroll?.(false);window.study.film?.play()}
 $('go-tour').onclick=$('tourbtn').onclick=watch

 // ---- the map ----
 const map=dialog('map','Park map')
 map.innerHTML=`<div class="head"><h2>Park map</h2><div role="tablist" aria-label="Floors">${ORDER.filter(l=>l in Y).map(l=>`<button role="tab" data-level="${l}">${esc(levels[l])}</button>`).join('')}<button role="tab" data-level="out">Outside</button></div>
 <div class="zoom"><button data-zoom="-1" aria-label="Zoom out">−</button><button data-zoom="1" aria-label="Zoom in">+</button></div><button class="x" data-close aria-label="Close map">×</button></div>
 <div class="jobs" hidden></div><div class="sheet" tabindex="0" aria-label="Map. Choose a room, land or stop to go there."></div><div class="legend"></div>`
 const sheet=map.querySelector('.sheet'),jobs=map.querySelector('.jobs')
 const SHAPE={lift:['Lift','<path d="M-3-1 0-5 3-1ZM-3 1 0 5 3 1Z"/>'],stair:['Stairs','<path d="M-5 5V2H-2V-1H1V-4H5V5Z"/>'],care:['Bathrooms and care','<text y="2.6" font-size="7.4" font-weight="800" text-anchor="middle">WC</text>'],
   water:['Water','<path d="M0-5C3-1 4 1 4 2a4 4 0 0 1-8 0C-4 1-3-1 0-5Z"/>'],aid:['First aid','<path d="M-1.6-5H1.6V-1.6H5V1.6H1.6V5H-1.6V1.6H-5V-1.6H-1.6Z"/>'],till:['Checkout','<path d="M-5-1H5L3.6 5H-3.6ZM-2.4-1 0-5 2.4-1 1.2-1 0-3-1.2-1Z"/>'],
   maps:['Maps','<path d="M-5-4-1.7-5 1.7-3.6 5-4.6V4L1.7 5-1.7 3.6-5 4.6Z"/>'],stop:['Train stop','<path d="M-3.5-5H3.5V3H-3.5ZM-2.3-3.6V-1H2.3V-3.6ZM-3 3.6-4.4 5.4H-2.6L-1.4 3.6ZM3 3.6 4.4 5.4H2.6L1.4 3.6Z" fill-rule="evenodd"/>']}
 const ICON=Object.fromEntries(Object.entries(KINDS).map(([k,n])=>[k,[n,SHAPE[k]?.[1]||'']]))
 const badge=(kind,x,y,s,label)=>`<g transform="translate(${x} ${y}) scale(${s})" class="badge"><title>${esc(label||ICON[kind][0])}</title>${signs?signs.badge(kind):`<circle r="8.5"/>${ICON[kind][1]}`}</g>`
 let tab='0',zoom=0,drawn=null,crew=null // crew: the shift's own pins while somebody works
 function marks(level){
   const out=[],add=(kind,x,z,label)=>{if(!out.some(m=>m.kind===kind&&Math.hypot(m.x-x,m.z-z)<(kind==='till'?14:3.5)))out.push({kind,x,z,label})}
   for(const c of P.cores||[])if(String(c.level)===level&&ICON[c.kind==='freight'?'lift':c.kind])add(c.kind==='freight'?'lift':c.kind,c.box[0]+c.box[2]/2,c.box[1]+c.box[3]/2,c.tag)
   for(const r of rooms)if(r.level===level&&/pond|reed|washroom|toilet/i.test(r.name))add('care',r.b[0]+r.b[2]-1.6,r.b[1]+r.b[3]-1.6,r.name)
   for(const m of finds(P,D,level))if(!out.some(o=>o.kind===m.kind&&Math.hypot(o.x-m.x,o.z-m.z)<3.5))out.push(m)
   for(const [n,l,x,z] of P.props||[])if(String(l)===level){const k=n.split('_')[0];if(k==='water')add('water',x,z);else if(k==='map')add('maps',x,z)}
   // lifts and stairs drawn as items too: the Underway has no towers
   for(const i of P.items||D.items||[])if(String(i.l)===level){const k=i.k==='counter'?'till':i.k==='stairs'?'stair':i.k==='stair'||i.k==='lift'?i.k:null;if(k)add(k,i.b[0]+i.b[2]/2,i.b[1]+i.b[3]/2,k==='till'?undefined:i.tag)}
   return out
 }
 // Streets and open places named in the plan.
 function names(level){
   const out=(P.clearings||[]).filter(c=>String(c[0])===level).map(([,x,z,name])=>({name,x,z}))
   for(const s of [...(P.signs||[]).filter(s=>s.kind==='street'),...(Array.isArray(P.streets)?P.streets:[])]){
     const name=s.name||s.text,[x,z]=s.at||[s.x,s.z]
     if(name&&String(s.level)===level&&x!=null)out.push({name,x,z,along:s.along})
   }
   return out
 }
  const wingHere=()=>{const w=where();return !w.cut&&!w.whole&&w.x<WING}
 const onSheet=(level,x)=>level==='B'||x>=WING||wingHere()
 function bounds(level){
   const b=(D.floors?.[level]||[[-40,0,80,80]]).filter(([x,,w])=>onSheet(level,x+w/2)).map(([x,z,w,d])=>[x,z,x+w,z+d])
   for(const r of rooms)if(r.level===level&&onSheet(level,r.b[0]+r.b[2]/2))b.push([r.b[0],r.b[1],r.b[0]+r.b[2],r.b[1]+r.b[3]])
   for(const [x,z,y] of Object.values(P.stops||{}))if(stopLevel(y)===level&&onSheet(level,x))b.push([x-3,z-3,x+3,z+3])
   const x0=Math.min(...b.map(q=>q[0]))-3,z0=Math.min(...b.map(q=>q[1]))-3,x1=Math.max(...b.map(q=>q[2]))+3,z1=Math.max(...b.map(q=>q[3]))+3
   return {x0,z0,x1,z1,w:x1-x0,h:z1-z0}
 }
 // Pixels a metre: enough for names, and the whole floor where there is room for it.
 const scale=B=>Math.max(innerWidth<700?7.5:6,Math.min(sheet.clientWidth/B.w,sheet.clientHeight/B.h))*Math.pow(1.35,zoom)
 const overlap=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]))
 function sectors(){
   const floors=D.floors?.B||[],stripe=tag=>(P.items||D.items||[]).find(i=>i.l==='B'&&i.k==='stripe'&&i.tag===tag)?.b
   const south=stripe('South sector'),north=stripe('North sector');if(!south||!north)return []
   const band=s=>floors.filter(([,z,w,d])=>w>40&&z<=s[1]&&z+d>=s[1])
   const narrow=floors.filter(([,z,w])=>w<=8&&z>=north[1]),long=narrow.filter(b=>b[3]>20),meets=(a,b)=>a[0]<=b[0]+b[2]+.5&&b[0]<=a[0]+a[2]+.5&&a[1]<=b[1]+b[3]+.5&&b[1]<=a[1]+a[3]+.5
   const spur=[...long];for(const b of narrow)if(!spur.includes(b)&&spur.some(a=>meets(a,b)))spur.push(b)
   return [{key:'south',name:'South sector',rects:band(south)},{key:'north',name:'North sector',rects:band(north)},
     {key:'spine',name:'Spine Street',rects:floors.filter(([x,,w,d])=>d>30&&d>w*2&&x<south[0])},{key:'spur',name:'Seed Spur',rects:spur}].filter(s=>s.rects.length)
 }
 function drawMap(){
   if(tab==='out')return drawOutside()
   const level=tab,B=bounds(level),drawn0=B,ppm=scale(B),X=x=>+(x-B.x0).toFixed(2),Z=z=>+(B.z1-z).toFixed(2),px=n=>n/ppm
   const rect=([x,z,w,d],cls,extra='')=>`<rect class="${cls}" x="${X(x)}" y="${Z(z+d)}" width="${w}" height="${d}" ${extra}/>`
   const path=pts=>'M'+pts.map(([x,z])=>X(x)+' '+Z(z)).join('L')
   const button=(act,label)=>crew?`aria-label="${esc(label)}"`:`role="button" tabindex="0" data-go="${act}" aria-label="${esc(label)}"`
   const wrap=(str,per)=>{const lines=[];for(const word of str.split(' '))if(lines.length&&(lines.at(-1)+' '+word).length<=per)lines[lines.length-1]+=' '+word;else lines.push(word);return lines}
   const text=(str,x,z,w,h,cls,size=12,wide=.62)=>{ // wide: how wide a letter of the face is, in ems
     for(let s=size;s>=9.5;s-=.5){
       const em=px(s),per=Math.max(1,Math.floor(w/(em*wide))),lines=wrap(str,per)
       if(lines.every(l=>l.length<=per)&&lines.length*em*1.1<=h)
         return `<text class="${cls}" font-size="${em}" x="${X(x)}" y="${Z(z)-(lines.length-1)*em*.55+em*.34}">${lines.map((l,i)=>`<tspan x="${X(x)}" ${i?`dy="${em*1.1}"`:''}>${esc(l)}</tspan>`).join('')}</text>`
     }
     return ''
   }
   const fitted=(str,x,z,w,h,cls)=>{const size=Math.max(10,Math.min(15,Math.round(Math.min(w,h)*ppm/7)));w-=px(8);h-=px(6)
     const flat=text(str,x,z,w,h,cls,size);if(flat||h<=w)return flat;const up=text(str,x,z,h,w,cls,size);return up&&`<g transform="rotate(-90 ${X(x)} ${Z(z)})">${up}</g>`}
   let base='',ground='',named='',labels=''
   const icons=marks(level).filter(m=>onSheet(level,m.x-2)),taken=icons.map(m=>[m.x-px(11),m.z-px(11),px(22),px(22)])
   for(const b of D.floors?.[level]||[])if(onSheet(level,b[0]+b[2]/2))base+=rect(b,'slab')
   for(const b of D.holes?.[level]||[])base+=rect(b,'hole')
   const zones=level==='B'?sectors():[]
   for(const s of zones)for(const b of s.rects)base+=rect(b,'sector',`fill="${SECTORS[s.key]}"`)
   const built=(x,z)=>(D.floors?.[level]||[]).some(b=>inBox(b,x,z))||rooms.some(r=>r.level===level&&inBox(r.b,x,z))
   for(const m of icons)if(!built(m.x,m.z))base+=`<circle class="garden" cx="${X(m.x)}" cy="${Z(m.z)}" r="${Math.max(4,px(20))}"/>`
   for(const [name,[x,z,y]] of Object.entries(P.stops||{}))if(stopLevel(y)===level&&!built(x,z)){const [x0,x1,z0,z1]=P.platforms?.[name]||[x-3,x+3,z-3,z+3];base+=rect([x0-4,z0-4,x1-x0+8,z1-z0+8],'garden','rx="4"')}
   for(const i of P.items||D.items||[])if(String(i.l)===level&&i.k==='lane')base+=rect(i.b,/walk/i.test(i.tag)?'lane walk':'lane')
   const here=lands.filter(l=>String(l.level)===level&&onSheet(level,l.outline.reduce((s,p)=>s+p[0],0)/l.outline.length)).sort((a,b)=>area(b.outline)-area(a.outline))
   for(const l of here){const c=LANDS[l.land];ground+=`<path class="land" d="${[l.outline,...(l.holes||[])].map(r=>path(r)+'Z').join('')}" fill="${mix(c.floor[1],'#f6ecd4',.62)}" stroke="${c.wall[1]}" fill-rule="evenodd" ${button('land:'+l.land,placeName(l.land,level))}><title>${esc(placeName(l.land,level))}</title></path>`}
   // a room's name moves up or down where pictures stand in its middle
   const clearBand=(x,z,w,d)=>{const hits=v=>icons.filter(m=>m.x>x&&m.x<x+w&&Math.abs(m.z-v)<px(14)).length;return d*ppm<24||!hits(z+d/2)?z+d/2:[.5,.8,.2,.74,.26].map(f=>z+d*f).sort((a,b)=>hits(a)-hits(b))[0]}
   const shown=rooms.filter(r=>r.level===level&&onSheet(level,r.b[0]+r.b[2]/2))
   for(const r of shown){
     const [x,z,w,d]=r.b,land=landAt(level,x+w/2,z+d/2),c=land&&LANDS[land],[field,edge]=c?[c.wall[1],c.metal[0]]:D.palette?.[r.p]||['#5a4a80','#8d7ab8'],ink=lum(field)>.55?'#1d1230':'#fff4da'
     named+=`<g class="room" ${button('room:'+r.id,r.name)}><title>${esc(r.name)}</title>${rect([x+.15,z+.15,w-.3,d-.3],'',`rx="1.2" fill="${field}" stroke="${edge}"`)}<g fill="${ink}">${fitted(r.name,x+w/2,clearBand(x,z,w,d),w-.6,Math.max(d-.4-Math.abs(clearBand(x,z,w,d)-z-d/2)*2,Math.min(d-.4,px(28))),'rname')}</g></g>`
   }
   // the spring: a round eye with its spiral
   if(['0','1','2'].includes(level)){
     const {x,z,r}=spring,spiral=Array.from({length:90},(_,i)=>{const a=i/89*Math.PI*6,q=r*.58*i/89;return [x+q*Math.cos(a),z+q*Math.sin(a)]})
     named+=`<g class="spring"><title>${esc(views.Spring?.[0]||'Spring')}</title><circle class="halo" cx="${X(x)}" cy="${Z(z)}" r="${r*1.18}"/><circle class="eye" cx="${X(x)}" cy="${Z(z)}" r="${r}"/><path d="${path(spiral)}"/></g>`
     if(views.Spring)labels+=settle(views.Spring[0],[[x,z-r*.8,4],[x,z+r*.8,3],[x,z-r*1.35,2],[x,z+r*1.35,1]],[12,11,10],'lname')
     taken.push([x-r,z-r,2*r,2*r])
   }
   // the line: solid where it runs on this floor, faint elsewhere
   let line='',run=[],on=null
   const flush=()=>{if(run.length>1)line+=`<path class="track${on?'':' far'}" d="${path(run)}"/>`;run=run.slice(-1)}
   const track=(P.track||[]).filter((_,i)=>i%6===0)
   for(const [x,z,y] of track){const now=stopLevel(y)===level;if(now!==on){flush();on=now}run.push([x,z])}
   flush()
   let stops=''
   for(const [name,[x,z,y]] of Object.entries(P.stops||{}))if(stopLevel(y)===level)stops+=`<g class="stop" ${button('stop:'+name,title(name)+' stop')}>${badge('stop',X(x),Z(z),px(1.35),title(name)+' stop')}<g class="lname">${text(title(name),x,z-px(20),px(80),px(24),'',12)}</g></g>`
   // A name goes where it covers no room, icon or other name: across its land first, smaller if it must.
   for(const r of shown)taken.push(r.b)
   function settle(str,spots,sizes,cls,v){
     const wide=v?v.wide*1.1:.6;let best=null;if(v)sizes=sizes.map(n=>n*.74/v.cap+1)
     for(const size of sizes)for(const per of [99,11]){
       const lines=wrap(str,per),w=px(size)*wide*Math.max(...lines.map(l=>l.length)),h=px(size)*1.15*lines.length
       for(const [x,z,room] of spots){
         if(x-w/2<drawn0.x0||x+w/2>drawn0.x1)continue // the sheet's own edge would cut it
         const q=[x-w/2,z-h/2,w,h],hit=taken.reduce((s,b)=>s+overlap(q,b),0)/(w*h),score=hit*100-Math.min(room,6)/20-size/40-(per>11?.05:0)
         if(!best||score<best.score)best={score,hit,q,x,z,w,h,size}
       }
     }
     if(!best||best.hit>.2)return ''
     taken.push(best.q)
     return `<g class="${cls}${v?' own':''}"${v?` style="${v.css}"`:''}>${text(v?.up?str.toUpperCase():str,best.x,best.z,best.w*1.02,best.h*1.02,'',best.size,v?wide:.62)}</g>`
   }
   for(const s of zones){
     const [x,z,w,d]=[...s.rects].sort((a,b)=>b[2]*b[3]-a[2]*a[3])[0],tall=d>w,spots=[]
     for(let i=1;i<8;i++)for(const off of [0,-2.5,2.5])spots.push(tall?[x+w/2+off,z+d*i/8,8-Math.abs(4-i)]:[x+w*i/8,z+d/2+off,8-Math.abs(4-i)])
     labels+=settle(s.name,spots,[13,12,11],'lname sector')
   }
   for(const n of names(level)){
     const spots=[];for(let d=0;d<=8;d+=1)for(const k of d?[-d,d]:[0])spots.push(n.along==='z'?[n.x,n.z+k,8-d]:[n.x+k,n.z,8-d])
     labels+=settle(n.name,spots,[11,10],'lname street')
   }
   for(const key of new Set(here.map(l=>l.land))){
     const o=here.find(l=>l.land===key).outline,xs=o.map(p=>p[0]),zs=o.map(p=>p[1]),spots=[]
     for(let x=Math.min(...xs)+1;x<Math.max(...xs);x+=1)for(let z=Math.min(...zs)+1;z<Math.max(...zs);z+=1)if(inside(o,x,z))spots.push([x,z,edgeDist(o,x,z)])
     const before=taken.length,name=settle(placeName(key,level),spots,[13,12,11,10],'lname',voice(key,placeName(key,level)))
     labels+=name
     if(name&&signs){ // above the name, or below, wherever it touches nothing
       const [bx,bz,bw,bh]=taken[before],s=px(22),mx=bx+bw/2
       for(const mz of [bz+bh+s*.62,bz-s*.62]){const q=[mx-s*.6,mz-s*.6,s*1.2,s*1.2];if(!taken.some(t=>overlap(q,t)>0)){taken.push(q);labels+=signs.crest(key,X(mx),Z(mz),s);break}}
     }
   }
   const small=Math.min(px(1.05),.2)
   const you=`<g class="you" data-you><title>You are here</title><circle r="${px(13)}"/><path d="M0 ${-px(12)}L${px(8)} ${px(8)}L0 ${px(4)}L${-px(8)} ${px(8)}Z"/></g>`
   let pins=''
   if(crew){
     const way=crew.way();if(way?.l===level&&way.path.length>1)pins+=`<path class="way" d="${path(way.path)}" stroke-width="${px(4)}"/>`
     for(const p of crew.pins())if(p.l===level)pins+=`<g class="pin ${p.kind}${p.now?' now':''}" ${p.id?`role="button" tabindex="0" data-job="${p.id}" aria-label="${esc(p.label)}"`:''} transform="translate(${X(p.x)} ${Z(p.z)}) scale(${px(1)})"><title>${esc(p.label)}</title>${p.kind==='cart'?'<rect x="-10" y="-8" width="20" height="16" rx="3"/><path d="M-10 0H10M0-8V8"/>':p.kind==='shelf'?'<circle r="5"/>':`<circle r="12"/><text y="5">${p.mark}</text>`}</g>`
   }
   sheet.innerHTML=`<svg width="${Math.round(B.w*ppm)}" height="${Math.round(B.h*ppm)}" viewBox="0 0 ${B.w} ${B.h}" role="group" aria-label="${esc(levels[level])} floor">${base}${ground}${line}${named}<g class="marks">${icons.map(m=>badge(m.kind,X(m.x),Z(m.z),Math.max(small,px(1)),m.label)).join('')}</g>${stops}<g class="names">${labels}</g>${pins}${you}</svg>`
   const kinds=[...new Set([...icons.map(m=>m.kind),...(stops?['stop']:[])])]
   map.querySelector('.legend').innerHTML=kinds.map(k=>`<span><svg viewBox="-9 -9 18 18" aria-hidden="true">${badge(k,0,0,1)}</svg>${ICON[k][0]}</span>`).join('')+`<span><svg viewBox="-9 -9 18 18" aria-hidden="true"><g class="you"><path d="M0-8 6 6 0 3-6 6Z"/></g></svg>You</span>`
   drawn={level,B,ppm}
   map.classList.toggle('crew',!!crew);jobs.hidden=!crew
   if(crew){const at=new Set(crew.pins().filter(p=>p.kind!=='cart').map(p=>p.l));for(const b of map.querySelectorAll('[role=tab]'))b.classList.toggle('has',at.has(b.dataset.level));jobs.innerHTML=crew.jobs().map((j,i)=>`<button data-job="${j.id}" aria-pressed="${!!j.now}"><kbd>${i+1}</kbd>${esc(j.title)}</button>`).join('')}
   for(const b of map.querySelectorAll('[role=tab]'))b.setAttribute('aria-selected',String(b.dataset.level===level))
   place()
 }
 // ---- outside: the grounds round the store, from the site plan and the shore ----
 const outdoors=w=>w.level==='0'&&!w.cut&&!w.whole&&!(D.floors?.['0']||[]).some(b=>inBox(b,w.x,w.z))
 const named=name=>{for(const g of Object.values(ctx.groups))for(const o of g.children)if(o.name===name)return [o.position.x,-o.position.z]}
 let spots=[]
 function grounds(){
   const S=D.site||{},mid=([x0,x1,z0,z1])=>[(x0+x1)/2,(z0+z1)/2],out=[]
   const add=(name,x,z,tx,tz,view)=>out.push({name,x,z,tx,tz,view})
   if(S.Walk)add('Covered walk',...mid(S.Walk),0,10)
   add('Front plaza',-17,-25,-8,-10);add('Front garden',13,-23,13,-14)
   if(S.Motor)add('Parking',...mid(S.Motor),(S.Motor[0]+S.Motor[1])/2,0)
   if(S.Dock)add('Arrival dock',...mid(S.Dock),30,0)
   if(S.Road)add('Crew road',-86,(S.Road[2]+S.Road[3])/2,-150,(S.Road[2]+S.Road[3])/2)
   const rail=P.platforms?.RAIL;if(rail)add('Rail garden',(rail[0]+rail[1])/2-5,(rail[2]+rail[3])/2,rail[1],(rail[2]+rail[3])/2)
   if(shore){
     const [bx,bz]=shore.beach,p=shore.pier,l=shore.lookout.at,w=shore.walk[Math.floor(shore.walk.length*.45)]
     add('Beach',bx-3,bz+1,bx+6,bz-6);add('Pier',(p.from[0]+p.to[0])/2,(p.from[1]+p.to[1])/2,...p.to);add('Ferry landing',p.head[0]-4,p.head[1]-3,...p.head)
     add('Lake shore walk',w[0],w[1],w[0]+4,w[1]-12);add('Lake lookout',l[0],l[1],l[0],l[1]+20)
   }
   for(const [key,name] of [['Great Wheel','Great Wheel'],['Tide Ring · boats','Tide Ring']]){const at=named(key);if(at)add(name,...at,...at,'bayWhole')}
   return out
 }
 function drawOutside(){
   spots=grounds()
   const B=outsideBounds(spots),ppm=Math.max(innerWidth<700?5:4,Math.min(sheet.clientWidth/B.w,sheet.clientHeight/B.h))*Math.pow(1.35,zoom),px=n=>n/ppm
   const you=`<g class="you" data-you><title>You are here</title><circle r="${px(13)}"/><path d="M0 ${-px(12)}L${px(8)} ${px(8)}L0 ${px(4)}L${-px(8)} ${px(8)}Z"/></g>`
   sheet.innerHTML=`<svg width="${Math.round(B.w*ppm)}" height="${Math.round(B.h*ppm)}" viewBox="0 0 ${B.w} ${B.h}" role="group" aria-label="The grounds outside">${outsideSheet({B,ppm,D,P,shore,spots,named,esc})}${you}</svg>`
   map.querySelector('.legend').innerHTML=`<span><svg viewBox="-9 -9 18 18" aria-hidden="true"><g class="you"><path d="M0-8 6 6 0 3-6 6Z"/></g></svg>You, and the way you face</span><span>Choose a name to go there</span>`
   drawn={level:'out',B,ppm}
   for(const b of map.querySelectorAll('[role=tab]'))b.setAttribute('aria-selected',String(b.dataset.level==='out'))
   place()
 }
 function lit(){
   const w=where(),mine=w.level==='G'?'G':w.level
   for(const b of map.querySelectorAll('[role=tab]')){const me=!w.cut&&!w.whole&&(outdoors(w)?b.dataset.level==='out':b.dataset.level===mine);b.classList.toggle('me',me);b.setAttribute('aria-description',me?'You are here':'')}
 }
 function place(){
   lit()
   const g=sheet.querySelector('[data-you]');if(!g||!drawn)return
   const w=where(),on=drawn.level==='out'?w.level==='0'&&!w.cut&&!w.whole:w.level===drawn.level&&!w.cut&&!w.whole
   g.style.display=on?'':'none'
   if(on)g.setAttribute('transform',`translate(${(w.x-drawn.B.x0).toFixed(2)} ${(drawn.B.z1-w.z).toFixed(2)}) rotate(${(w.heading*180/Math.PI).toFixed(1)})`)
 }
 function centre(){
   const w=where(),{B,ppm,level}=drawn,[x,z]=(level==='out'?w.level==='0':w.level===level)&&!w.cut&&!w.whole?[w.x,w.z]:[(B.x0+B.x1)/2,(B.z0+B.z1)/2]
   sheet.scrollLeft=(x-B.x0)*ppm-sheet.clientWidth/2;sheet.scrollTop=(B.z1-z)*ppm-sheet.clientHeight/2
 }
 let ticking=0
 function openMap(work){
   if(map.open)return
   crew=work?.pins?work:null
   if(document.pointerLockElement)document.exitPointerLock()
   const w=where();tab=outdoors(w)?'out':ORDER.includes(w.level)?w.level:'0';zoom=0
   show(map);drawMap();centre()
   clearInterval(ticking);ticking=setInterval(place,100)
 }
 // a walk's mouse capture can land just after the map has opened
 document.addEventListener('pointerlockchange',()=>{if(map.open&&document.pointerLockElement)document.exitPointerLock()})
 map.addEventListener('close',()=>{clearInterval(ticking);const c=crew;crew=null;c?.closed()})
 window.study.map=openMap // M in a walk and the map boards in the park call this
 function jump(act){
   const [kind,id]=act.split(':')
   if(kind==='spot'){const s=spots[id];return s.view?visit(s.view):go(s.name,'0',s.x,s.z,s.tx,s.tz)}
   if(kind==='room')goRoom(rooms.find(r=>r.id===id));else if(kind==='land')goLand(id,tab);else goStop(id)
 }
 // A name on the map offers the way there first, and the jump second.
 const choice=el('div',{class:'choice',hidden:''},'<b></b><button data-way class="first">Show the way</button>'+(GUEST?'':'<button data-jump>Jump there</button>'))
 sheet.after(choice)
 let chosen=null
 function travel(act){
   if(!window.study.work?.guide){map.close();return jump(act)}
   let found=null;aim=g=>{found=g};jump(act);aim=null
   chosen={act,goal:found};choice.hidden=false
   const name=sheet.querySelector(`[data-go="${act}"]`)?.getAttribute('aria-label')||found?.name||''
   choice.firstChild.textContent=name;if(found)found.name=name.replace(/^./,c=>c.toUpperCase())
   choice.querySelector('[data-way]').hidden=!found;choice.querySelector(found?'[data-way]':'[data-jump]')?.focus()
 }
 choice.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return
   const {act,goal}=chosen;map.close()
   if(b.hasAttribute('data-way')&&window.study.work.guide(goal))return
   jump(act)
 })
 map.addEventListener('close',()=>{choice.hidden=true})
 map.addEventListener('click',e=>{
   const t=e.target.closest('[data-level],[data-zoom],[data-go],[data-job]');if(!t)return
   if(t.dataset.job){crew?.pick(t.dataset.job);map.close();return}
   if(t.dataset.level){choice.hidden=true;tab=t.dataset.level;drawMap();centre()}
   else if(t.dataset.zoom){zoom=Math.max(-2,Math.min(4,zoom+ +t.dataset.zoom));drawMap();centre()}
   else travel(t.dataset.go)
 })
 map.addEventListener('keydown',e=>{
   if(!crew)return
   const n=/^Digit([1-9])$/.exec(e.code),t=e.target.closest?.('g[data-job]'),j=n?crew.jobs()[n[1]-1]?.id:t&&/^(Enter|Space)$/.test(e.code)?t.dataset.job:null
   if(j){e.preventDefault();crew.pick(j);map.close()}else if(e.code==='Tab'&&!e.shiftKey&&!e.repeat){e.preventDefault();map.close()}
 })
 map.addEventListener('keydown',e=>{const t=e.target.closest?.('[data-go]');if(t&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();travel(t.dataset.go)}})

 // ---- Places: every view, grouped by floor and land ----
 const places=dialog('places','Places')
 places.innerHTML=`<div class="head"><h2>Places</h2><button class="x" data-close aria-label="Close places">×</button></div><label class="find">Search places<input type="search" id="find" autocomplete="off" autofocus></label><div class="list"></div>`
 function group(id,[,level,at,tgt]){
   if(id.startsWith('deck'))return ['Cutaways',9]
   if(level==='all')return ['Whole site',8]
   const spot=[tgt,at].map(([x,,z])=>({x,z}))
   const land=spot.map(p=>landAt(level,p.x,p.z)).find(Boolean)
   const room=spot.map(p=>roomAt(level,p.x,p.z)).find(Boolean)
   const name=land?placeName(land,level):room&&['CREW','WORK','BRIEF','HUSH','CAFE','PLAY','PERF'].includes(room.p)&&level!=='B'?LANDS.crew.name:null
   return [levels[level]+(name&&name!==levels[level]?' · '+name:''),ORDER.indexOf(level)]
 }
 const list=places.querySelector('.list'),find=places.querySelector('input')
 function retag(){
   const found=Object.entries(views).find(([k,v])=>k!=='here'&&v[0]===$('title').textContent)
   if(!found||state().cut)return
   const text=group(...found)[0];if($('tag').textContent!==text)$('tag').textContent=text
 }
 new MutationObserver(retag).observe($('title'),{childList:true});retag()
 {
   const groups=new Map()
   for(const [id,v] of Object.entries(views))if(id!=='here'){const [g,rank]=group(id,v);if(!groups.has(g))groups.set(g,{rank,items:[]});groups.get(g).items.push([id,v[0]])}
   for(const [g,{items}] of [...groups].sort((a,b)=>a[1].rank-b[1].rank||a[0].localeCompare(b[0]))){
     const s=el('section',{},`<h3>${esc(g)}</h3>`)
     for(const [id,name] of items.sort((a,b)=>a[1].localeCompare(b[1])))s.append(el('button',{'data-view':id},esc(name)))
     list.append(s)
   }
   list.append(el('p',{class:'none',hidden:''},'No place by that name.'))
 }
 find.addEventListener('input',()=>{
   const q=find.value.trim().toLowerCase();let any=false
   for(const s of list.querySelectorAll('section')){let n=0;const head=s.querySelector('h3').textContent.toLowerCase().includes(q)
     for(const b of s.querySelectorAll('button')){b.hidden=!(head||b.textContent.toLowerCase().includes(q));n+=!b.hidden}
     s.hidden=!n;any||=!!n}
   list.querySelector('.none').hidden=any
 })
 list.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b){places.close();visit(b.dataset.view)}})

 // ---- the passport ----
 const book=passport({lands:LANDS,friends,prizes,buttons:BUTTONS,painter,dialog,show,finale:()=>window.study.finale?.(),
  faces:()=>painting('friends').then(im=>(c,slug)=>{const f=FACE[slug];if(f)c.getContext('2d').drawImage(im,f[0]+3,f[1]+3,f[2]-6,f[2]-6,0,0,c.width,c.height)})})
 window.study.passport=book;dispatchEvent(new Event('passport'))
 $('passbtn').onclick=()=>book.open()
 addEventListener('keydown',e=>{ // P is also the walk's mouse capture, which a click does; in a shift it stays the shift's
   if(e.code!=='KeyP'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||busy()||e.target.matches?.('input,select,textarea'))return
   if(document.body.classList.contains('working')&&!document.body.classList.contains('strolling'))return
   e.stopImmediatePropagation();e.preventDefault();book.open()
 })

 // ---- the bar and More ----
 const panel=$('more'),moreButton=$('morebtn')
 function more(open=panel.hidden){if(open)$('times').hidden=true;panel.hidden=!open;moreButton.setAttribute('aria-expanded',String(open))}
 moreButton.onclick=()=>more()
 panel.addEventListener('click',e=>{if(e.target.closest('#tours button,#decks button'))more(false)})
 $('view').addEventListener('pointerdown',()=>more(false))
 $('mapbtn').onclick=()=>openMap()
 $('placesbtn').onclick=()=>{show(places);find.value='';find.dispatchEvent(new Event('input'));if(!touch)find.focus()}
 $('home').onclick=()=>{window.study.work?.stroll?.(false);choose('Arrival');showCard();$('walk').focus()}
 $('view').tabIndex=0
 addEventListener('keydown',e=>{
   if(document.body.classList.contains('working')||e.ctrlKey||e.metaKey||e.altKey)return
   if(e.code==='KeyM'&&!e.repeat&&!busy()&&!e.target.matches?.('input,select,textarea'))openMap()
   if(e.code==='Escape'&&!busy()){if(!panel.hidden){more(false);moreButton.focus()}if(!times.hidden){timesOpen(false);sky.focus()}}
 })
 // picture quality: left to the machine, or fixed by hand
 const PICTURE='wonder-wheel-picture'
 function picture(value){
   window.study.tune?.set(value===''?undefined:+value)
   for(const o of $('picture').children)o.setAttribute('aria-pressed',String(o.dataset.tune===value))
 }
 $('picture').addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return
   picture(b.dataset.tune)
   try{localStorage.setItem(PICTURE,b.dataset.tune)}catch{}
 })
 if(!query.has('still'))try{const v=localStorage.getItem(PICTURE);if(v)picture(v)}catch{}
 if(window.parkLight)picture('4') // opened on a small device
 const fast=$('fast'),note=$('fastnote')
 const fastShows=()=>{const f=window.study.fast;fast.hidden=!f;if(f)fast.setAttribute('aria-pressed',String(!!f()))}
 fast.onclick=()=>{window.study.fast?.(!window.study.fast());fastShows();note.hidden=true}
 moreButton.addEventListener('click',fastShows);fastShows()
 let noteTime=0
 addEventListener('park-fast',()=>{fastShows();note.hidden=false;clearTimeout(noteTime);noteTime=setTimeout(()=>{note.hidden=true},12000)})
 $('fullpicture').onclick=()=>{window.study.fast?.(false);fastShows();note.hidden=true}
 // Time of day, once the sky can be set: the Night button becomes Time.
 const times=$('times'),sky=$('night'),flip=sky.onclick
 let running=0
 const marked=name=>{for(const o of times.querySelectorAll('[data-hour]'))o.setAttribute('aria-pressed',String(o.dataset.hour===name))}
 function timesOpen(open=times.hidden){if(open)more(false);times.hidden=!open;sky.setAttribute('aria-expanded',String(open))}
 const CLOSING=22 // the night's last guests get fireworks
 function tickDay(){
   if(window.study.finaleOn?.())return // the clock waits for the show to finish
   const was=window.study.hour(),now=was+24/960 // a day in eight minutes
   window.study.hour(now%24)
   if(was<CLOSING&&now>=CLOSING)window.study.finale?.()
 }
 function run(on){
   clearInterval(running);running=0;$('dayrun').setAttribute('aria-pressed',String(on))
   if(on){marked();running=setInterval(tickDay,500)}
 }
 // Asked for by hand: stand where the whole sky shows, at night.
 function closingShow(){
   run(false);timesOpen(false);window.study.work?.stroll?.(false)
   if(views.Ridge)choose('Ridge')
   window.study.hour?.('night');marked('night');window.study.finale?.()
 }
 // The park opens, and resets, at golden hour: its best first picture.
 const golden=()=>{if(window.study.hour){run(false);window.study.hour('golden');marked('golden')}}
 function skyName(){
   const set=!!window.study.hour,word=set?'Time':sky.classList.contains('active')?'Day':'Night',span=sky.querySelector('span')
   if(span.textContent!==word)span.textContent=word
   if(set&&sky.hasAttribute('aria-pressed')){sky.removeAttribute('aria-pressed');sky.setAttribute('aria-controls','times');sky.setAttribute('aria-expanded','false')}
 }
 sky.onclick=e=>window.study.hour?timesOpen():flip.call(sky,e)
 times.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return
   if(b.id==='dayrun')return run(!running)
   if(b.id==='closing')return closingShow()
   if(b.id==='turntide'){timesOpen(false);return window.study.turn?.()}
   run(false);window.study.hour(b.dataset.hour);marked(b.dataset.hour)
 })
 $('view').addEventListener('pointerdown',()=>timesOpen(false))
 // toggles say what they are to a screen reader, and Night offers the way back
 for(const id of ['night','motion','eye','gray','shafts','plain','doors','people']){
   const b=$(id),sync=()=>{if(id==='night'&&window.study.hour)return skyName();b.setAttribute('aria-pressed',String(b.classList.contains('active')));if(id==='night')skyName()}
   sync();new MutationObserver(sync).observe(b,{attributes:true,attributeFilter:['class']})
 }

 // ---- the name of a land as you cross into it ----
 const banner=el('div',{id:'placename','aria-live':'polite'});document.body.append(banner)
 let last,fade=0
 setInterval(()=>{
   skyName()
   const w=where(),land=w.cut||w.whole?null:landAt(w.level,w.x,w.z)||null
   if(busy()||(document.body.classList.contains('working')&&!document.body.classList.contains('strolling'))){last=undefined;banner.classList.remove('on');return}
   if(last!==undefined&&land&&land!==last){
     const c=LANDS[land]
     const name=placeName(land,w.level),v=voice(land,name)
     banner.style.setProperty('--accent',c.glow);banner.innerHTML=`<b${v?` style="${v.css};font-size:${Math.round(24*.7/v.cap+4)}px"`:''}>${esc(name)}</b><span>${esc(STORIES[land]||'')}</span>`
     banner.classList.add('on');clearTimeout(fade);fade=setTimeout(()=>banner.classList.remove('on'),2000)
   }
   if(land||last===undefined)last=land
 },200)

 // ---- first visit ----
 $('reset').addEventListener('click',golden) // after the viewer has reset everything else
 if(!query.has('still'))golden()
 const first=!query.has('still')&&!query.has('shift')&&!location.hash
 if(first)choose('Arrival')
 $('view').addEventListener('webglcontextlost',()=>window.parkFailed?.('The graphics card stopped drawing the park. Reload the page to carry on.'))
 // The park is built by now; the loading screen stays until the characters are in and the first frame is drawn.
 const veil=$('loading')
 function open(){
   if(!veil||veil.classList.contains('done'))return
   veil.classList.add('done');setTimeout(()=>{veil.hidden=true},1200)
   if(first&&!seen()&&!busy()){showCard();if(window===top)$('walk').focus()}
 }
 Promise.all([window.study.ready,window.study.opened]).then(open,e=>window.parkFailed?.('Some of the park did not arrive. Reload the page to try again.',e?.message||''))
}
