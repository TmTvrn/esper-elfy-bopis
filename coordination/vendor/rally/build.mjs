// Only these selected commercial cards may travel with the visitor edition.
// Full studio records and source photos belong in the private production tree.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const here=dirname(fileURLToPath(import.meta.url))
const root=resolve(here,'../../..')
const folder=resolve(root,'art-source/shelf-atlas/display-lab/rally')
const get=path=>readFileSync(path,'utf8')
const write=(path,text)=>writeFileSync(resolve(folder,path),text)
const stops=JSON.parse(get(resolve(here,'stops.json')))
const tasks=JSON.parse(get(resolve(here,'../queue/queue.json'))).tasks
const index=new Map(tasks.map(t=>[t.id,t]))
assert.equal(stops.length,new Set(stops.map(s=>s.key)).size)
mkdirSync(resolve(folder,'cards'),{recursive:true})
const map=[]
for(const item of stops){
  assert(/^[a-z]+$/.test(item.key)&&item.cards.length===3 && item.cards[item.right])
  for(const [i,card] of item.cards.entries()){
    const src=index.get(card.job)?.masters?.at(-1)?.image
    assert(/^art-source\/shelf-atlas\/display-lab\/studies\/(?:neon\/vendor-art|astra\/production)\/[\w./-]+\.(?:png|jpe?g)$/.test(src),card.job)
    const file='cards/'+item.key+'-'+(i+1)+'.webp'
    execFileSync('magick',[resolve(root,src),'-colorspace','sRGB','-resize','880x790>','-strip','-quality','84',resolve(folder,file)])
    map.push([card.job,file,src].join('\t'))
    card.src=file
    delete card.job
  }
}
writeFileSync(resolve(here,'credits.tsv'),'job\tfile\tmaster\n'+map.join('\n')+'\n')
const data=items=>'const rounds='+JSON.stringify(items,null,2).replaceAll('<','\\u003c')+'\n'
write('cards.js',data(stops))
write('../floor/rally-route.js','// Generated from coordination/vendor/rally/stops.json\nexport const rally='+JSON.stringify(stops.map(({key,stop,hint})=>({key,stop,hint})),null,2)+'\n')
console.log(stops.length+' stops and '+map.length+' visitor cards')
if(process.argv[2]){
  assert(process.argv[2].endsWith('.html'))
  for(const item of stops)for(const card of item.cards)
    card.src='data:image/webp;base64,'+readFileSync(resolve(folder,card.src)).toString('base64')
  const read=file=>get(resolve(folder,file))
  const page=read('index.html').replace('<html lang="en">','<html lang="en" data-portable>')
    .replace('<link rel="stylesheet" href="rally.css">',()=>'<style>'+read('rally.css')+'</style>')
    .replace('<script src="cards.js"></script>',()=>'<script>'+data(stops)+'</script>')
    .replace('<script src="rally.js"></script>',()=>'<script>'+read('rally.js')+'</script>')
  writeFileSync(process.argv[2],page)
}
