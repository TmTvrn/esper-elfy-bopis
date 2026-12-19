// One project with two outputs. Export a cut sheet to a browser using
// "letter" or "a4", or use the default for the portable collection.
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {readMap} from '../jpegmini/map.mjs'
import {verifyMaster} from '../jpegmini/verify.mjs'
import assert from 'node:assert/strict'
import {places} from './places.mjs'
import {front,back,ticket} from './artwork.mjs'

const root=new URL('../../../',import.meta.url)
const lab='art-source/shelf-atlas/display-lab/studies/'
const read=(s,encoding)=>readFileSync(new URL(s,root),encoding)
const asset=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const uri=(type,bytes)=>'data:image/'+type+';base64,'+bytes.toString('base64')
export function cards(view=false){
 const editions=readMap()
 const jobs=places.map(q=>{
   const folder=lab+'claude/vendor-production/derivatives/surfaces/'+q.slug+'/'
   const r=JSON.parse(read(folder+'plate.json','utf8'))
   assert.equal(r.status,'ready')
   assert.equal(r.brief.wave,'07-luna-line')
   assert.equal(Number(r.brief.lane),q.i+1)
   assert.equal(r.slug,q.slug)
   assert.deepEqual(r.plate_crop_px,[0,42,1344,672])
   assert.deepEqual(r.master.pixels,[1344,756])
   assert.equal(r.master.path,lab+'neon/vendor-art/surfaces/07-luna-line/'+q.slug+'/'+q.slug+'.jpg')
   assert.equal(r.master.sha256,editions.get(r.master.path)?.[0].original,'Preserve the original Luna Line plate hash for '+q.slug)
   const bytes=read(r.master.path)
   verifyMaster(r.master,bytes,editions)
   const image=uri('jpeg',bytes)
   const record={...q,front:front(q,image),back:back(q)}
   if(view){
     const id=r.brief.parent.split('/')[1]
     for(const [key,part] of [['scout','scouting'],['store','store']]){
       record[key]=uri('webp',read(lab+'astra/production/'+part+'/'+id+'.webp'))
     }
   }
   return record
 })
 return [...jobs,{place:'Excursion ticket',i:9,slug:'ticket',title:'Nine stops',front:ticket(),back:ticket(true)}]
}
const marks=['tl','tr','bl','br'].map(pos=>'<i class="'+pos+'"></i>').join('')
export function press(stock){
 const size={a4:'A4',letter:'letter',single:'6in 4in'}[stock]
 assert(size,'Choose a4, letter or single')
 const deck=cards(),step=stock==='single'?1:2
 let sheets=''
 for(let i=0;i<deck.length;i+=step){
   for(const side of ['front','back']){
     const pair=deck.slice(i,i+step)
     const key=i/step+1
     sheets+='<section>'+pair.map(p=>'<figure>'+p[side]+marks+'</figure>').join('')+
       '<footer>WONDER WHEEL &nbsp; / &nbsp; LUNA LINE &nbsp; • &nbsp; '+key+' &nbsp; / &nbsp; '+side.toUpperCase()+
       ' &nbsp; • &nbsp; 100% &nbsp; / &nbsp; FLIP ON LONG EDGE &nbsp; / &nbsp; CUT ON MARKS</footer></section>'
   }
 }
 const dims={a4:'width:210mm;height:296.9mm',letter:'width:8.5in;height:10.99in',single:'width:6in;height:3.99in'}
 return `<!doctype html><html lang=en><meta charset=utf-8><title>The Luna Line • Wonder Wheel travel cards</title><style>
 @page{size:${size};margin:0}
 *{padding:0;margin:0;box-sizing:border-box;print-color-adjust:exact;-webkit-print-color-adjust:exact}
 section{${dims[stock]};break-after:page;display:flex;position:relative;flex-direction:column;gap:.45in;align-items:center;justify-content:center}
 section:last-of-type{break-after:auto}
 figure{width:6in;height:4in;flex:none;position:relative}
 svg{width:100%;height:100%;display:block}
 i{position:absolute;height:16px;width:16px;border-width:0;border-color:#6d6d6d;border-style:solid}
 .tl,.tr{top:-16px;border-bottom-width:.5pt}.bl,.br{bottom:-16px;border-top-width:.5pt}
 .tl,.bl{left:-16px;border-right-width:.5pt}.tr,.br{right:-16px;border-left-width:.5pt}
 footer{position:absolute;bottom:.47in;left:0;width:100%;font:7pt Arial,sans-serif;letter-spacing:.9px;text-align:center;color:#4f5061}
 ${step===1?'footer,i{display:none}figure{position:absolute;top:0;left:0}section{overflow:hidden}':''}
 </style>${sheets}</html>`.replace('svg{width:','figure>svg{width:')
}
export function album(){
 const deck=JSON.stringify(cards(true)).replaceAll('<','\\u003c')
 return asset('album.html').replace('/*STYLE*/',()=>asset('album.css'))
   .replace('/*CARDS*/',()=>deck).replace('/*PLAY*/',()=>asset('album.js'))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [, ,file,mode]=process.argv
 assert(file?.endsWith('.html')&&pathToFileURL(file).href!==new URL('album.html',import.meta.url).href,'Use a separate HTML output')
 writeFileSync(file,mode?press(mode):album())
}
