// Use the reviewed square prints directly. No crops or retouched logos.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {stamps} from '../floor/foodline-feature.js'
const lab=new URL('../',import.meta.url)
const args=['-size','2048x1024','xc:none']
for(const [name,plate,x,y,w] of Object.values(stamps)){
  const file=new URL('studies/claude/vendor-production/derivatives/game/faces/retail__'+name+
    '/'+plate+(w===512?'-512':'')+'.webp',lab)
  const src=fileURLToPath(file)
  if(execFileSync('magick',['identify','-format','%wx%h',src],{encoding:'utf8'})!==w+'x'+w)
    throw Error('Check the square derivative of '+name)
  args.push(src,'-geometry','+'+x+'+'+y,'-composite')
}
args.push('-strip','-define','webp:lossless=true',fileURLToPath(new URL('prints/vendors/foodline.webp',lab)))
execFileSync('magick',args)
