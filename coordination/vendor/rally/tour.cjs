const {execFileSync}=require('child_process'),{chromium}=require('playwright')
const photos=__dirname+'/../../../art-source/shelf-atlas/display-lab/studies/astra/production/store/'
const domain='http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/'
const tour=[
 ['pitlane','Veyr Twin Circuit','Motor Pool','Two eyes, two racetracks. Take a step left to give Turbo Puff a burst of speed. Step right to send RADBUG after it. Which way is the Veyr looking now?'],
 ['salvage','Bolt Crew','Salvage Yard','Pick a scrap in the digging tray. Follow it past the gripper, under the press and onto the little lift. Keep watching the truck. That scrap has a return ticket.'],
 ['patchbay','Patchbay','Noise Parade','Face the purple synth and press <b>E</b> to play a chord. Now take one step to the side and play it again. Listen to the top note bend as the silver puck moves.'],
 ['listening','The listening table','Aster Duet','Six ivory petals make a tiny orchestra. Face the flower and watch the wand. Its violet tip adds a note to the tune. The pearl tip lifts one away.'],
 ['goo','Goo Crew','Bubbleworks','Look up for the great green splash, then follow the glowing drops between the three counters. Can you pick out the shallow black tins under the Black Lagoon sign?','mix'],
 ['solweft','Solweft','Glowcurl','Find the sunrise split between two cushions. Sidestep until three rings line up in a spiral and the center opens. Walk around the back to see the weave.'],
 ['tasting','The tasting counter','Thrum','A visitor with three looped wings has found the nectar jars. Look one plate to the left. How many different colors of crisp made it into the tasting dish?'],
 ['pour','The Daily Pour','The Loop','A little brass bell has its eye on your order. Face the counter and press <b>E</b>. Watch the cream draw rings in the blue coffee. Can you see right through the foot of the cup?'],
 ['garden','Stillgrove','Little Wild','Find the smallest pod on the counter. Keep the tips of the tall branches in sight. The whole grove opens with the little pod, all on the same beat.','canopy'],
 ['terrain','Archways','The field club','There’s an orange scout among the peaks. Move left to guide it to camp or right to lead it to the grove. Look for a flag at each end of the trail.'],
 ['orbitloom','Orbit Loom','The weaving room','Follow a bead down its thread. Press <b>E</b> to change the pattern, then slip around the back of the loom. The finished clasp is waiting on the other side.'],
 ['zipper','Soft Apocalypse','Four little squeezes','Start with the orange S. Press <b>E</b> for a squeeze, then keep going. Each letter has a voice of its own. Which one would you recognize with your eyes closed?'],
 ['milktooth','Mab Milktooth','Cabinet 13','Two red shoes, one on each foot. So far, so ordinary. Take a slow step sideways past Mab’s window and see whether you can account for a third.'],
 ['chill','Star Post','Cold Snap','One last puzzle before checkout. Find the floating coil in the little cooler. Match each sculpture to the ingredient on a can, then pick a flavor for the ride home.'],
]
const spreads=[
 ['The Wonder Wheel','Fourteen stops for Steven, starting with a race inside a pair of eyes.','#a23821','#feb858'],
 ['Play it by ear','First a chord you can bend, then a flower that remembers a tune.','#5c378d','#cabbfe'],
 ['Look twice','Follow a drop of glowing goo, then find a whole sunrise in a seam.','#006552','#88deba'],
 ['A seat at the counter','There’s room for one more under the wings of the nectar collector.','#984129','#ffc077'],
 ['Into the little wild','The best way through the mountains might be one small step to the left.','#085c65','#6ed7d8'],
 ['A change of pattern','Try your hand at the loom. Save a squeeze for the alphabet next door.','#953365','#ffabcf'],
 ['One for the road','Two small mysteries stand between you and the ride home.','#234783','#a3c9ff'],
]
const pad=n=>String(n).padStart(2,'0')
const source=file=>'data:image/jpeg;base64,'+execFileSync('magick',[photos+file+'.webp','-sampling-factor','4:4:4','-quality','93','jpeg:-'],{maxBuffer:4000000}).toString('base64')
const visit=i=>domain+'floor/?visit='+tour[i][0]+'&amp;rally=1'
const wheel=()=>`<svg width="100%" height="100%" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<g transform="translate(50,44)" stroke="#1d1a39" fill="none" stroke-width="2.3">
<circle r="35"/><circle r="29.5" stroke-width="1.2"/>
${Array.from({length:10},(_,n)=>`<g transform="rotate(${n*36})"><path d="M0 0V-35" stroke-width="1.35"/><rect x="-6.5" y="-41" width="13" height="11" rx="4.4" fill="${['#ff7354','#ffca51','#74cfbe','#e188ad','#aea1ec'][n%5]}"/><path d="M-2 -37h4" stroke="#fff" stroke-width="1.8"/></g>`).join('')}
<path d="M-19 49L0 -2L19 49H12L0 15L-12 49Z" fill="#ffbf33" stroke-linejoin="round"/><path d="M-26 50H26" stroke-width="4.2" stroke-linecap="round"/>
<circle r="10" fill="#fcefd9"/><path d="M0 -7Q1 -1 7 0Q1 1 0 7Q-1 1 -7 0Q-1 -1 0 -7" stroke="none" fill="#b53321"/></g></svg>`
const arrow='<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 11L10 2M2 2H10V10"/></svg>'
const frame=(i,img)=>`<a class="frame" href="${visit(i)}"><img src="${source(img||tour[i][4]||tour[i][0])}" alt="${tour[i][1]}${img?' from behind':''}"></a>`
function caption(i){
 const [id,name,aisle,desc]=tour[i]
 return `<div class="copy"><div class="tag"><span>${pad(i+1)}</span>${aisle}</div><h2><a href="${visit(i)}">${name}</a></h2><p>${desc}</p><div class="follow"><a href="${visit(i)}">Visit in 3D ${arrow}</a></div></div>`
}
function spread([title,sub,spot,tint],j){
 const i=j*2
 const third=j===2
 return `<section style="--spot:${spot};--tint:${tint}" class="${third?'double':''}">
 <header><div class="brand">${wheel()}</div><div>
 <div class="top"><a href="${domain}rally/">${j?'The Wonder Wheel':'Esper Elfy'} &nbsp; / &nbsp; New arrivals</a><span>${pad(j+1)} &nbsp; / &nbsp; 07</span></div>
 <h1>${title}</h1><div class="sub">${sub}</div></div></header>
 <div class="row">${frame(i)}${caption(i)}</div>
 ${third?`<div class="pair">${frame(i+1)}${frame(i+1,'solweftReturn')}</div><div class="wide">${caption(i+1)}</div>`:`<div class="row alt">${caption(i+1)}${frame(i+1)}</div>`}
 <footer><nav>${tour.map(([id,n],idx)=>`<a class="${idx===i||idx===i+1?'here':''}" href="${visit(idx)}" title="${n}">${pad(idx+1)}</a>`).join('')}</nav>
 <div class="tips"><a href="${domain}rally/">Stamp Rally ${arrow}</a><div>${j===0?'With the local display lab running on port 5199, select a stop and choose <b>Explore store</b>.':j===6?'Play the picture hunt to earn your stamps, then print your sheet from <b>My stamps</b>.':'Choose <b>Explore store</b> at any stop. Press <b>G</b> to go forward or <b>Shift G</b> to go back.'}</div></div></footer>
 </section>`
}
const css=`
@page{size:Letter;margin:0}*{box-sizing:border-box}html,body,h1,h2,p{margin:0}body{font:11.5pt/1.38 "Open Sans",sans-serif;color:#1c1936;-webkit-print-color-adjust:exact;print-color-adjust:exact}
section{position:relative;width:612pt;height:792pt;background:#fffaf0;break-after:page;overflow:hidden}
section:last-child{break-after:auto}
a{color:inherit;text-decoration:none}
header,.row,.pair,.wide,footer{position:absolute;left:28pt;right:28pt}
header{top:21pt;display:grid;grid-template-columns:77pt 1fr;gap:13pt;align-items:center}
.brand{height:76pt}.top,.tag,.follow,.tips a{font-size:8.4pt;letter-spacing:1.25pt;line-height:1.2;font-weight:700;text-transform:uppercase;color:var(--spot)}
.top{display:flex;justify-content:space-between}
h1,h2{font-family:"URW Bookman","Bookman",serif;font-weight:600}
h1{font-size:34pt;line-height:1.1;margin:6pt 0 2pt;letter-spacing:-1.55pt}
.sub{font-size:10.35pt;font-weight:500}
.row{top:116pt;display:flex;align-items:center;justify-content:space-between;height:257pt}
.row.alt{top:408pt}
.row:after{content:"";position:absolute;bottom:-18pt;left:0;right:0;height:.75pt;background:var(--spot);opacity:.55}
.alt:after,.double .row:after{display:none}
.frame{width:395pt;display:block;position:relative;line-height:0}
.frame img{display:block;width:100%;height:auto;outline:.38pt solid #1d1a39;outline-offset:-.3pt}
.frame:before,.frame:after{position:absolute;content:"";width:21pt;height:21pt}
.frame:before{border-left:3pt solid var(--spot);border-top:3pt solid var(--spot);top:-4pt;left:-4pt}
.frame:after{border-right:3pt solid var(--spot);border-bottom:3pt solid var(--spot);bottom:-4pt;right:-4pt}
.copy{width:141pt}.tag{display:flex;gap:7pt;align-items:center;font-size:7.9pt;letter-spacing:.85pt;text-wrap:balance}
.tag span,.here{background:var(--tint);color:#161232;display:grid;place-items:center;flex-shrink:0;width:26pt;height:26pt;border-radius:50%;font-size:11.2pt;line-height:1;letter-spacing:0;font-weight:750}
h2{font-size:20pt;line-height:1.02;letter-spacing:-.75pt;margin:11pt 0 8pt;text-wrap:balance}
p{font-size:11pt;line-height:1.39;text-wrap:pretty}
.follow{margin-top:12pt;font-size:8pt;letter-spacing:1pt}
.follow a{display:inline-block;border-bottom:.8pt solid;line-height:1.5}
a svg{vertical-align:-1.4pt;margin-left:2pt}
.pair{top:399pt;display:flex;justify-content:space-between;align-items:center}
.pair .frame{width:269pt;height:192.4pt;display:flex;align-items:center}
.pair .frame:last-child{height:175.13pt}
.wide{top:603pt}.wide .copy{width:auto;display:grid;grid-template-columns:165pt auto;grid-template-rows:auto auto;column-gap:21pt}.wide h2{margin:6pt 0 0}.wide p{grid-column:2;grid-row:1/3}
.wide .follow{margin:0;position:absolute;top:60pt;left:0}
footer{bottom:23pt}
nav{display:flex;align-items:center;justify-content:space-between;position:relative;margin:0 0 13pt}
nav:before{position:absolute;left:10pt;right:10pt;top:50%;border-top:.75pt solid #a19887;content:""}
nav a{width:24pt;height:24pt;font:700 8.5pt/24pt "Open Sans",sans-serif;text-align:center;z-index:1;background:#fffaf0;color:#575369}
nav a.here{border:1pt solid var(--spot);box-shadow:0 0 0 3pt #fffaf0}
.tips{display:flex;align-items:center;justify-content:space-between;font-size:9.3pt;line-height:1.4}
.tips a{letter-spacing:.9pt}
`
;(async()=>{
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Wonder Wheel</title><style>'+css+'</style></head><body>'+spreads.map(spread).join('')+'</body></html>'
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true})
 const p=await b.newPage()
 await p.setContent(html)
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
 const status=await p.evaluate(()=>[document.images.length,...[...document.querySelectorAll('section')].map(s=>{const top=s.getBoundingClientRect().top;return [...s.querySelectorAll('h1,.copy,.tips')].map(c=>[c.scrollWidth-c.clientWidth,Math.round((c.getBoundingClientRect().bottom-top)*.75)])})])
 console.log(JSON.stringify(status))
 await p.pdf({path:process.argv[2]||'BOPIS-new-arrivals.pdf',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true})
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
