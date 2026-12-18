// Build from the approved game faces, four strip-labels and five
// illustrated surfaces. Do not put the prototype measurements printed
// on the N7 packaging layouts onto the customers' tins.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {width,height,labels} from '../floor/night-labels.js'
import {sku} from '../floor/moonmilk-feature.js'
const lab=new URL('../',import.meta.url)
const source=name=>fileURLToPath(new URL('studies/claude/vendor-production/derivatives/'+name,lab))
const read=name=>JSON.parse(readFileSync(source(name)))
function checked(name,digest){
  const file=source(name)
  if(createHash('sha256').update(readFileSync(file)).digest('hex')!==digest)throw Error(name+' digest mismatch')
  return file
}
function game(dir,key){
  const {outputs,status}=read(dir+key+'.json')
  const file=key+'-512.webp'
  const data=outputs.find(o=>o.file===file)
  if(status!=='ready'||!data)throw Error('Missing '+key)
  return [checked(dir+file,data.sha256),data.content_px]
}
const sheet=['-size',width+'x'+height,'xc:none']
const printed=new Set()
function fit(key,[file,rect],back='none'){
  if(printed.has(key))throw Error('Duplicate '+key)
  printed.add(key)
  const [x,y,w,h]=labels[key]
  sheet.push('(',file)
  if(rect)sheet.push('-crop',rect[2]+'x'+rect[3]+'+'+rect[0]+'+'+rect[1],'+repage')
  const size=w+'x'+h
  sheet.push('-background',back,'-gravity','center','-resize',size,'-extent',size)
  if(back!=='none')sheet.push('-alpha','remove')
  sheet.push(')','-gravity','northwest','-geometry','+'+x+'+'+y,'-compose','Copy','-composite')
}
const rail='shelf/n7/strip-labels/game/'
const strips=['game-sheet-2k','sheet-2-2k'].flatMap(id=>read(rail+id+'.json').cells)
for(const [i,key] of ['cocoa','seed',null,'ice','whip'].entries()){
  if(!key)continue
  const job=sku[i].job.replace('/','__')
  fit(key,game('game/faces/'+job+'/',i===4?'mark':'face'),['#57182b','#fff1cf',null,'#181342','#bf235f'][i])
  const card=strips.find(c=>c.job_id===sku[i].job)
  if(!card||card.size_mm.join(',')!=='630,100'||card.price_zone_mm.join(',')!=='524,4,102,92')
    throw Error(job+' price zone changed')
  checked('faces/'+job+'/'+card.mark.path.split('/').at(-1),card.mark.sha256)
  fit(key+'Tag',[source(rail+job+'.png')])
}
for(const [i,[slug,key]] of [
  ['embercup','lid'],['brightseed','drop'],['moonmilk','sky'],['icespore','tap'],['petalwhip','pot']
].entries()){
  const dir='surfaces/'+slug+'/'
  const plate=read(dir+'plate.json')
  if(plate.status!=='ready'||plate.parent_job!==sku[i].job)throw Error('Wrong plate '+slug)
  const master=checked(dir+'master-uncut.jpg',plate.master.sha256)
  // The finished plates reserve half the sheet for the playable stars.
  // Use the complete 1344 by 672 crop on the reverse and the cups so
  // that the pitcher on the left and its milk trail remain together.
  if(slug==='moonmilk'){
    if(plate.plate_crop_px.join(',')!=='0,42,1344,672')throw Error('Moonmilk crop changed')
    fit(key,[master,plate.plate_crop_px])
  }else fit(key,game(dir,'plate-game'))
}
if(printed.size!==Object.keys(labels).length)throw Error('Missing a print')
sheet.push('-strip','-quality','92','-define','webp:method=5',
  fileURLToPath(new URL('prints/vendors/night-labels.webp',lab)))
execFileSync('magick',sheet)
