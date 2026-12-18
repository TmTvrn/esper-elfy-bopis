// Keep the full four-to-one arch. It sits between the two projections
// of the counter painting on one small sheet shared by all five brands.
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {tiles} from '../floor/moonmilk-feature.js'
const lab=new URL('../',import.meta.url)
const args=['-size','2048x1024','xc:none']
for(const [name,plate,x,y,w,h] of Object.values(tiles)){
  // The shop's 4:1 WebP has black corners. Preserve the alpha on
  // Claude's original traced arch so the sky shows around the top.
  const asset=w===1024?'studies/claude/vendor-production/derivatives/faces/retail__'+name+'/face.png':plate?'studies/claude/vendor-production/derivatives/game/faces/retail__'+name+
    '/'+plate+(w===512?'-512':'')+'.webp':'prints/vendors/'+name+'.webp'
  const source=fileURLToPath(new URL(asset,lab))
  args.push('(',source,'-resize',w+'x'+h,'-background','none','-gravity','center','-extent',w+'x'+h,')','-gravity','northwest','-geometry','+'+x+'+'+y,'-composite')
}
args.push('-strip','-quality','93','-define','webp:method=5',
  fileURLToPath(new URL('prints/vendors/moonmilk.webp',lab)))
execFileSync('magick',args)
