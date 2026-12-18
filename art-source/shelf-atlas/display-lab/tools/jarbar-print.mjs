// Assemble the native brand artwork and the cut sheet. Keep the illustration,
// transparent header and printed tickets on separate areas of the same sheet.
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {panels,faces,width,height} from '../floor/jarbar-layout.js'
import {jars} from '../floor/jarbar-feature.js'
const lab=new URL('../',import.meta.url)
const base=new URL('studies/claude/vendor-production/derivatives/',lab)
const asset=p=>fileURLToPath(new URL(p,base))
const casts='surfaces/_night-market-spoons/'
const {cuts}=JSON.parse(readFileSync(asset(casts+'spoons.json')))
const out=['-size',width+'x'+height,'xc:white','-alpha','set']
const used=new Set()
function place(key,path,bg='none',cut){
  const [x,y,w,h]=panels[key]
  if(used.has(key))throw Error('Duplicate print '+key)
  used.add(key)
  out.push('(',path)
  if(cut)out.push('-crop',cut.w+'x'+cut.h+'+'+cut.x+'+'+cut.y,'+repage')
  out.push('-background',bg,'-gravity','center','-resize',w+'x'+h,'-extent',w+'x'+h,')',
    '-gravity','northwest','-geometry','+'+x+'+'+y,'-compose','Copy','-composite')
}
const dir=i=>'faces/retail__'+jars[i].job.split('/')[1]+'/'
for(const [i,key] of faces.entries())place(key,asset(dir(i)+(i===0?'face-2':'face')+'.png'),'#fff2ca')
for(const [key,i] of Object.entries({spoon:0,root:2,flame:3,clasp:4,wood:5}))
  place(key,asset(dir(i)+'mark.png'))
for(const [key,i] of [['rootTag',2],['peelTag',4]])
  place(key,asset('shelf/n7/strip-labels/game/retail__'+jars[i].job.split('/')[1]+'.png'),'#fff2ca')
for(const [key,slug,face] of [
  ['violet','bluebellion','seal-2'],['yellow','bluebellion','seal-1'],
  ['chip','rootkind','field-1'],['dipped','rootkind','field-2'],
  ['heat','fireroot','front'],['sun','citralore','top']
]){
  const cut=cuts.find(c=>c.slug===slug&&c.face===face)
  if(!cut)throw Error('Missing cut '+slug+' '+face)
  place(key,asset(casts+'spoons.png'),'#fff2ca',cut.bounds_px)
}
place('coaster',asset('surfaces/sapstone-rings/plate-textfree.png'))
place('poster',fileURLToPath(new URL('prints/vendors/six-spoons.webp',lab)))
place('header',asset('signs/six-spoons/sign-1440x460.png'))
if(used.size!==Object.keys(panels).length)throw Error('Missing a printed part')
out.push('-strip','-quality','93','-define','webp:method=5',
  fileURLToPath(new URL('prints/vendors/jarbar.webp',lab)))
execFileSync('magick',out)
