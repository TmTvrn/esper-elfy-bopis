// Rebuild the private shelf atlas without Blender or a local texture cache.
// Extract the delivered print layers by name, keeping the seal alpha intact.
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {atlas} from '../floor/goowells-feature.js'

const lab=fileURLToPath(new URL('../',import.meta.url))
const model=join(lab,'studies/neon/vendor-art/structural/goo-wells-kit/goo-wells-kit.glb')
const bytes=readFileSync(model)
if(bytes.toString('ascii',0,4)!=='glTF')throw Error('Missing Goo Wells GLB. Check Git LFS.')
const size=bytes.readUInt32LE(12)
const {images,bufferViews}=JSON.parse(bytes.toString('utf8',20,20+size))
const scratch=mkdtempSync(join(tmpdir(),'goowells-'))
try{
  const args=['-size',atlas.width+'x'+atlas.height,'xc:none']
  for(const [name,[x,y,w,h]] of Object.entries(atlas.tiles)){
    let src=join(lab,'studies/astra/finishing/wink/wink.webp')
    if(name!=='wink'){
      const image=images.find(entry=>entry.name===name)
      if(image?.mimeType!=='image/png')throw Error('Missing PNG '+name)
      const {byteOffset=0,byteLength}=bufferViews[image.bufferView]
      const offset=28+size+byteOffset
      src=join(scratch,name+'.png')
      writeFileSync(src,bytes.subarray(offset,offset+byteLength))
    }
    // A three-pixel bleed keeps the upper mip levels free of dark edges.
    args.push('(',src,'-resize',w+'x'+h,'-virtual-pixel','edge',
      '-set','option:distort:viewport',(w+6)+'x'+(h+6)+'-3-3','-distort','SRT','0','+repage',')',
      '-geometry','+'+(x-3)+'+'+(y-3),'-composite')
  }
  execFileSync('magick',[...args,'-strip','-define','webp:lossless=true',
    join(lab,'prints/vendors/goowells-kit.webp')])
}finally{
  rmSync(scratch,{recursive:true,force:true})
}
