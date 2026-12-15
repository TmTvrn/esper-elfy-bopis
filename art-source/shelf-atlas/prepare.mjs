// Derive local reference extracts and portable tables. Never changes the source files.
import {execFileSync as run} from 'node:child_process'
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
globalThis.window = {}
await import('./data.js')
const scenes = window.ATLAS
const check = process.argv.includes('--check')
const table = [['ID','Scene','Subject','Class','Category','Packaging','Evidence','Shelf / placement idea','Original','Crop','Left %','Top %','Width %','Height %']]
const sourceTable = [['Scene','Title','Original','Local reference','Sightings','Shelf / placement idea','Excluded view']]
const counts = {}
const csv = rows => '\ufeff'+rows.map(row=>row.map(t=>'"'+String(t).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
const local = scenes.every(s=>existsSync(s.file))
const size = path => {
  const b = readFileSync(path)
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16),b.readUInt32BE(20)]
  assert.equal(b.readUInt16BE(0),0xffd8,'Missing JPEG or LFS object at '+path)
  for(let p=2;p+9<b.length;p+=2+b.readUInt16BE(p+2)){
    if([0xc0,0xc1,0xc2].includes(b[p+1])) return [b.readUInt16BE(p+7),b.readUInt16BE(p+5)]
  }
  throw new Error('Unsupported image '+path)
}
if(!check) {
  assert(local,'Supply the reference library first. See README.md.')
  mkdirSync('media/isolated',{recursive:true})
}
for (const [index,s] of scenes.entries()) {
  assert.equal(s.id,index+1)
  assert(s.fit && s.original && (s.items.length || s.context))
  if(!check) s.size = size(s.file)
  if(local) assert.deepEqual(size(s.file),s.size)
  const [width,height]=s.size
  sourceTable.push([s.id,s.title,s.original,s.file,s.items.length,s.fit,s.context||''])
  for (const [j,it] of s.items.entries()){
    const key = String(s.id).padStart(3,'0')+'-'+String(j+1).padStart(2,'0')
    assert(it.name && it.category && it.pack && it.note && ['fictional','real','generic','uncertain','display'].includes(it.kind),key)
    counts[it.kind]=(counts[it.kind]||0)+1
    const [x,y,w,h] = it.box
    assert(x>=0 && y>=0 && w>0 && h>0 && x+w<100.001 && y+h<100.001,key)
    const png=s.file.endsWith('.png')
    const unit=png?1:16
    const left=Math.floor(x*width/100/unit)*unit
    const top=Math.floor(y*height/100/unit)*unit
    const cw=Math.min(width,Math.ceil((x+w)*width/100))-left
    const ch=Math.min(height,Math.ceil((y+h)*height/100))-top
    const extent=[left/width,top/height,cw/width,ch/height].map(n=>Number((100*n).toFixed(5)))
    const slug=it.name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,70).replace(/-$/,'')
    const crop='media/isolated/'+key+'-'+slug+(png?'.png':'.jpg')
    if(!check){
      const same = crop===it.crop && String(extent)===String(it.extent) && existsSync(crop)
      Object.assign(it,{crop,extent})
      if(!same || process.argv.includes('--force')){
        if(cw===width && ch===height) copyFileSync(s.file,crop)
        else if(png) run('sips',['-c',String(ch),String(cw),'--cropOffset',String(top),String(left),s.file,'--out',crop])
        else run('jpegtran',['-copy','none','-crop',cw+'x'+ch+'+'+left+'+'+top,'-outfile',crop,s.file])
      }
    }
    assert.equal(it.crop,crop)
    assert.deepEqual(it.extent,extent)
    if(local) assert.deepEqual(size(crop),[cw,ch],key)
    table.push([key,s.id,it.name,it.kind,it.category,it.pack,it.note,s.fit,s.original,crop,...it.box])
  }
}
if(!check){
  const lines=scenes.map(({items,...s})=>JSON.stringify(s).slice(0,-1)+',"items":[\n'+items.map(it=>'  '+JSON.stringify(it)).join(',\n')+'\n]}')
  writeFileSync('data.js','// Percent bounds measured from top left. See README.md for evidence classes.\nwindow.ATLAS = [\n'+lines.join(',\n')+'\n]\n')
  writeFileSync('sightings.csv',csv(table))
  for (const kind of ['fictional','real']) {
    writeFileSync(kind+'.csv',csv(table.filter((row,i)=>i===0||row[3]===kind)))
  }
  writeFileSync('scenes.csv',csv(sourceTable))
}
console.log({scenes:scenes.length,excluded:scenes.filter(s=>!s.items.length).length,sightings:table.length-1,counts,local})
