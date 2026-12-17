// All Noise Parade packs reuse the fitted masters and their own marks.
// Both the master hash and its panel map must match before we print.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'

export function sheet(name,size,packs,marks){
  const lab=new URL('../',import.meta.url),root=new URL('studies/claude/vendor-production/derivatives/',lab)
  const args=['-size',size,'xc:none']
  function stamp(path,[x,y,w,h],crop){
    args.push('(',fileURLToPath(new URL(path,root)))
    if(crop)args.push('-crop',crop,'+repage')
    args.push('-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-composite')
  }
  for(const p of packs){
    const folder='flats/jobs/'+p.source+'/',image=folder+'atlas.png'
    const atlas=JSON.parse(readFileSync(new URL(folder+'atlas.json',root)))
    const flat=JSON.parse(readFileSync(new URL(folder+'flat.json',root)))
    if(createHash('sha256').update(readFileSync(new URL(image,root))).digest('hex')!==atlas.output.sha256)
      throw Error('Stale artwork for '+p.source)
    if(flat.package_mm.join()!==[p.w,p.h,p.d].join())throw Error('Recheck size of '+p.source)
    for(const [side,print] of Object.entries(atlas.faces))
      if(print.rect_px.join()!==p[side].join())throw Error('Recheck '+side+' on '+p.source)
    stamp(image,[p.ox,p.oy,p.slot?512:1024,1024],p.slot?'1024x2048+0+0':undefined)
  }
  for(const [index,rect,crop] of marks)stamp('faces/'+packs[index].source+'/mark.png',rect,crop)
  args.push('-strip','-define','webp:lossless=true',fileURLToPath(new URL('prints/vendors/'+name+'.webp',lab)))
  execFileSync('magick',args)
}
