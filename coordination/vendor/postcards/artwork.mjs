import {flash,medallion,mark} from './engraving.mjs'
import {places} from './places.mjs'

export const index=i=>String(i+1).padStart(2,'0')
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const silk='#fff5da',ribbon='#df9b3d',brass='#b57c35',oat='#efdfbf'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function text(x,y,s,size,opts={}){
 const {align='start',font='sans',spacing=0,weight=700,italic=false}=opts
 const family=font==='serif'?'Georgia, Times New Roman, serif':'Arial, sans-serif'
 return `<text x="${x}" y="${y}" text-anchor="${align}" font-family="${family}" font-size="${size}" font-weight="${weight}" font-style="${italic?'italic':'normal'}" letter-spacing="${spacing}" fill="currentColor">${esc(s)}</text>`
}
const centered=(x,y,s,size,extra)=>text(x,y,s,size,{align:'middle',...extra})
const color=(c,svg)=>'<g color="'+c+'">'+svg+'</g>'
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const line=(d,w=1,stroke='currentColor')=>`<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="none"/>`
const box=(x,y,w,h,c)=>line('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',1.2,c)
const card=(name,c,art)=>`<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg" color="${c}" role="img" aria-label="${esc(name)}"><title>${esc(name)}</title>${rect(0,0,900,600,silk)}${art}</svg>`
const serif={font:'serif'},italic={...serif,italic:true,weight:400}
export function front(q,jpg){
 let {ink,spot,i,title,place}=q
 // 1344 x 756. Restrict the view to y=42…714, retaining 100% of the width.
 const picture=`<svg x="28" y="26" width="844" height="422" viewBox="0 42 1344 672" overflow="hidden"><image x="0" y="0" width="1344" height="756" href="${jpg}"/></svg>`
 return card(place+' • '+title,ink,box(19,17,862,440,brass)+picture+
   rect(28,448,844,4,brass)+color(spot,text(37,493,'THE LUNA LINE',16,{spacing:4.1})+
   flash(251,487,8)+text(275,493,i?place.toUpperCase():'WEST PLATFORM',16,{spacing:3.1}))+
   text(33,557,title,62,{...serif,italic:true})+
   line('M648 481v88',1.3,brass)+centered(704,501,'STOP',14,{spacing:3})+
   centered(704,553,index(i),53,serif)+color(spot,medallion(i,815,524,52)))
}
function stamp(q){
 let {i,spot,ink}=q
 // Scallops in paper color cut into the edge of an engraved vignette.
 const edge=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.5" fill="${silk}"/>`
 const perf=repeat(11,k=>edge(769+k*10,33)+edge(769+k*10,165))+
   repeat(13,k=>edge(764,39+k*10)+edge(874,39+k*10))
 return color(silk,rect(764,33,110,132,spot)+perf+box(773,42,92,114,silk)+
   centered(819,59,'L U N A',13)+mark(i,819,96,33)+
   centered(819,148,'W W  ·  '+index(i),14))+
   `<g transform="rotate(-12 732 129)" opacity=".88" color="${ink}">`+
   '<circle cx="718" cy="129" r="50" stroke="currentColor" stroke-width="3" fill="none"/>'+
   '<circle cx="718" cy="129" r="43" stroke="currentColor" stroke-width="1.4" fill="none"/>'+
   centered(718,112,'STAR',13,{spacing:2})+flash(718,129,10)+centered(718,155,'POST',13,{spacing:2})+
   repeat(3,k=>line('M765 '+(119+k*11)+'q18 -9 36 0t36 0',2.5))+'</g>'
}
function verse(s,x,y){
 const words=s.split(' '), a=[]
 let score=Infinity
 for(let i=2;i<words.length;i++)for(let j=i+2;j<=words.length;j++){
   const lines=[words.slice(0,i),words.slice(i,j),words.slice(j)].filter(g=>g.length).map(g=>g.join(' '))
   const widths=lines.map(line=>line.length)
   const cost=Math.max(...widths)-Math.min(...widths)+lines.length*10
   if(Math.max(...widths)<=38&&cost<score){
     score=cost
     a.splice(0,a.length,...lines)
   }
 }
 if(!a.length||a.length>3)throw Error('Long note '+s)
 return a.map((str,i)=>text(x,y+25*i,str,21,italic)).join('')
}
export function back(q){
 const {ink,spot,place,i,title,note}=q
 return card(place+' • postcard back',ink,box(16,16,868,568,oat)+color(spot,
   text(36,57,'WONDER WHEEL',18,{spacing:4.8})+flash(278,50,9)+text(300,57,'LUNA LINE',18,{spacing:4.8}))+
   text(35,115,place,49,{...serif,italic:true})+verse(note,38,156)+
   line('M493 49V550',1.4,brass)+color(spot,flash(493,44,8)+flash(493,555,8))+stamp(q)+
   color(spot,text(532,244,'DELIVER TO',16,{spacing:4.5}))+
   repeat(4,n=>line('M531 '+(297+n*59)+'H851',1.4,brass))+
   line('M38 518H448',1,brass)+color(spot,mark(i,58,549,20))+
   text(94,553,index(i)+'    /    '+title.toUpperCase(),14,{spacing:2})+
   centered(693,550,'SOUVENIR   •   IN-STORE POST',13,{spacing:2.2}))
}
export function ticket(reverse=false){
 const ink='#17354b',spot='#982e28'
 if(reverse)return card('The Luna Line • travel log',ink,box(17,17,866,566,brass)+
   color(spot,text(42,60,'THE LUNA LINE     /     TRAVEL LOG',18,{spacing:4}))+
   text(39,123,'One more stop',62,{...serif,italic:true})+
   text(42,166,'Where would you take the line next?',25,italic)+medallion(0,800,103,54)+
   repeat(5,i=>line('M42 '+(230+64*i)+'H854',.9,brass))+
   centered(448,553,'THE WONDER WHEEL     /     EXCURSION OFFICE',15,{spacing:4}))
 const row=(q,x,y)=>color(q.spot,medallion(q.i,x,y,35))+
   text(x+50,y-7,q.place,23,serif)+text(x+51,y+17,index(q.i)+'  /  '+q.mount,15,{weight:400})
 return card('The Luna Line • nine-stop excursion ticket',ink,box(17,17,866,566,brass)+rect(26,26,848,143,ink)+
   color(silk,text(48,66,'THE WONDER WHEEL    /    EXCURSION OFFICE',17,{spacing:4})+
   text(43,141,'The Luna Line',76,{...serif,italic:true})+
   centered(776,84,'ROUND',18,{spacing:3.8})+centered(776,115,'TRIP',23,{spacing:5}))+
   color(ribbon,flash(625,98,36)+flash(570,80,13)+flash(658,132,10)+line('M695 41V154',2))+
   places.map((q,i)=>row(q,78+i%3*282,238+Math.floor(i/3)*106)).join('')+
   line('M35 510H865',1.2,brass)+centered(450,553,'Find the nine pictures. Punch a mark at each stop.',27,italic))
}
