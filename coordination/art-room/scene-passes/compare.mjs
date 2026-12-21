// Build a standalone review with just the contact sheets. No browser,
// dependencies, source photography or network connection needed to view it.
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

const root=fileURLToPath(new URL('.',import.meta.url)),only=process.argv.slice(2)
const sources=readdirSync(root).filter(k=>/^\d\d$/.test(k)&&(!only.length||only.includes(k))).sort()
const pages=[]
for(const id of sources){
 const folder=join(root,id),first=id==='01',earlier=join(root,'../applied/nine-scenes')
 const labels=first?['Tidekeeper','Goo Sluice','Grin Theatre','Agate Lagoon','Crystal Choir','High Orchard','Pond','Sky Canteen','Skyway']:
    [...readFileSync(join(folder,'README.md'),'utf8').matchAll(/^\| \[\d+\]\(\d+.png\) \| ([^|]+) \|/gm)].map(m=>m[1])
 if(labels.length!==9)throw Error('Expected nine titles for '+id)
 const layers=[]
 function layer(name,source){
   if(!existsSync(source))return
   const b=readFileSync(source)
   if(b[0]!==255||b[1]!==216)throw Error('Download the Git LFS file for '+source)
   layers.push({name,src:'data:image/jpeg;base64,'+b.toString('base64')})
 }
 layer('Before',first?join(earlier,'before.jpg'):join(folder,'screenshots.jpg'))
 layer('GPT Image',join(folder,'concepts.jpg'))
 layer('Astra',join(first?earlier:folder,'built.jpg'))
 layer('Neon',join(root,'../applied/scenes-'+id+'-neon/neon-set'+id+'-3x3-after.jpg'))
 layer('Claude',join(folder,'claude.jpg'))
 if(layers.length>=2)pages.push({id,labels,layers})
}
if(!pages.length)throw Error('Supply a two-digit set number, or no argument for all sets')
const data=JSON.stringify(pages).replaceAll('<','\\u003c')
process.stdout.write(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Wonder Wheel • Scene review</title>
<style>
:root{color-scheme:dark;font:16px system-ui,sans-serif;background:#100e1d;color:#fff4e0}
*{box-sizing:border-box}body{max-width:1520px;padding:clamp(8px,2vw,28px);margin:auto}h1{font-size:clamp(1.2rem,2.7vw,2rem);line-height:1.1;margin:0 auto 0 0;letter-spacing:-.04em}
h1 span{color:#f5be73}header,nav,#tabs,footer,aside{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}nav,header,footer{margin:.6rem 0}nav{justify-content:space-between}button,select{background:#272138;border:1px solid #6b5b7b;color:inherit;font:inherit;font-weight:550;cursor:pointer;padding:.52em .8em;border-radius:.55rem}
button:focus-visible,select:focus-visible,button:hover{outline:2px solid #a180e5}
button[aria-pressed=true]{background:#ffd286;color:#21132e;border-color:#ffd286}
#grid{width:100%;display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(5px,1vw,14px)}
#grid button{overflow:hidden;padding:0;text-align:left;background:#211b31;border:0}
#grid span{display:block;font-weight:650;font-size:clamp(.72rem,1.45vw,1.1rem);padding:.48em .63em}
b{color:#ffc072;margin-right:.42em;font-size:.84em;letter-spacing:.035em}
canvas{display:block;width:100%;aspect-ratio:16/9;object-fit:contain}
#pair{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}
article{min-width:0}article select{margin-bottom:.45rem}article canvas{background:#050318;border-radius:.5rem}
#focus{font-size:1rem;font-weight:bold;color:#83e1d3;flex:1}footer{font-size:.9rem;color:#d7cbe5}
[hidden]{display:none!important}#hint{margin:.5rem 0 .8rem;color:#d7cbe5;font-size:.94rem}#kind{color:#8ce4cf}
@media(max-width:740px){#pair{grid-template-columns:1fr}header select{max-width:100%}button,select{font-size:.84rem}footer{font-size:.8rem}#grid span{line-height:1.2}#grid b{display:block}header h1{flex-basis:100%}}
</style></head>
<body>
<header><h1>Wonder Wheel <span>·</span> Scene review</h1><select id="set" aria-label="Set"></select><button id="all">All nine</button></header>
<nav><div id="tabs"></div><span id="focus" aria-live="polite"></span><aside><button id="prev" aria-label="Previous scene">←</button><button id="next" aria-label="Next scene">→</button></aside></nav>
<p id="hint"></p>
<main><section id="grid" aria-label="Select a scene"></section>
<section id="pair" hidden>
<article><select id="left" aria-label="Left version"></select><canvas id="a"></canvas></article>
<article><select id="right" aria-label="Right version"></select><canvas id="b"></canvas></article>
</section></main>
<footer><strong id="kind"></strong> <span>Use ← and → to browse. Space cycles the right image or grid. Escape returns to all nine.</span></footer>
<script>
const pages=${data}
const byId=id=>document.getElementById(id)
let page,index=-1,left=1,right,photos=[],epoch=0
const panes=['left','right']
function selectPage(i){
 page=pages[i];index=-1;left=1;right=page.layers.length-1
 if(page.layers.length===2)left=0
 const token=++epoch
 byId('set').value=i
 byId('tabs').replaceChildren()
 for(const id of panes)byId(id).replaceChildren()
 photos=page.layers.map(({name,src},n)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>{right=n;render()};byId('tabs').append(b)
  for(const id of panes)byId(id).add(new Option(name,n))
  const im=new Image();im.onload=()=>{if(epoch===token)render()};im.src=src;return im
 })
 render()
}
function paint(cv,k,n){
 const im=photos[k]
 cv.setAttribute('aria-label',page.labels[n]+' • '+page.layers[k].name)
 const w=im.naturalWidth,h=im.naturalHeight
 if(!w){cv.width=16;cv.height=9;return}
 const neon=w===1480
 const sx=neon?10+490*(n%3):8+417.5*(n%3)
 const sy=neon?10+320*Math.floor(n/3):8+(h===811?268:271)*Math.floor(n/3)
 cv.width=neon?480:409;cv.height=neon?270:230
 cv.getContext('2d').drawImage(im,sx,sy,cv.width,cv.height,0,0,cv.width,cv.height)
}
function number(n){return String(n+1).padStart(2,'0')}
function render(){
 const grid=index<0
 byId('grid').hidden=!grid;byId('pair').hidden=grid
 byId('tabs').hidden=!grid;byId('all').setAttribute('aria-pressed',grid)
 byId('focus').textContent=grid?'':number(index)+' · '+page.labels[index]
 byId('hint').textContent=grid?'Pick any scene to compare versions side by side.':'Choose the versions above each picture. The original scouting camera can have a shorter view distance.'
 byId('kind').textContent=grid?(right===1?'GPT Image concept targets':'Rendered 3D views'):'GPT Image is concept art. The other views are WebGL captures.'
 if(grid){
  Array.from(byId('tabs').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===right))
  for(let i=0;i<9;i++){
   const tile=byId('grid').children[i]
   tile.lastChild.lastChild.textContent=page.labels[i]
   paint(tile.firstChild,right,i)
  }
 }else{
  byId('left').value=left;byId('right').value=right
  paint(byId('a'),left,index);paint(byId('b'),right,index)
 }
}
for(let n=0;n<9;n++){
 const tile=document.createElement('button'),title=document.createElement('span'),num=document.createElement('b')
 num.textContent=number(n)
 title.append(num,document.createTextNode(''));tile.append(document.createElement('canvas'),title)
 tile.onclick=()=>{index=n;left=right===1?0:1;render()}
 byId('grid').append(tile)
}
pages.forEach((p,i)=>byId('set').add(new Option('Set '+p.id+' · '+p.labels[0],i)))
byId('set').onchange=e=>selectPage(+e.target.value)
byId('left').onchange=e=>{left=+e.target.value;render()}
byId('right').onchange=e=>{right=+e.target.value;render()}
byId('all').onclick=()=>{index=-1;render()}
byId('prev').onclick=()=>{index=index<1?8:index-1;render()}
byId('next').onclick=()=>{index=(index+1)%9;render()}
addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='ArrowRight')byId('next').click()
 else if(e.key==='ArrowLeft')byId('prev').click()
 else if(e.key==='Escape')byId('all').click()
 else if(e.key===' '){e.preventDefault();right=(right+1)%page.layers.length;render()}
})
selectPage(pages.length-1)
</script></body></html>`)
