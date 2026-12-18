// Rebuild the physical carton and the live texture from the same two
// vector panels. Requires Inkscape and ImageMagick 7. Never edit F1.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
import {tiles,opening} from '../floor/gunkworks-feature.js'
import {panels} from './gunkworks-art.mjs'

const lab=fileURLToPath(new URL('../',import.meta.url))
const dir=join(lab,'studies/claude/vendor-production/derivatives')
const source=join(dir,'flats/jobs/toys__gunkworks-mixing-kit')
const face=join(dir,'faces/toys__gunkworks-mixing-kit')
const out=join(lab,'studies/astra/production/gunkworks/v3')
const dst=join(lab,'prints/vendors/gunkworks-kit.webp')
const read=file=>readFileSync(file,'utf8')
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const src=join(source,'atlas.png'),atlas=JSON.parse(read(join(source,'atlas.json')))
if(sha(src)!==atlas.output.sha256)throw Error('Gunkworks atlas does not match its manifest. Check the LFS checkout.')
for(const [name,tile] of Object.entries(tiles)){
  if(atlas.faces[name].rect_px.join()!==tile.join())throw Error('Recheck Gunkworks '+name+' UVs before replacing the print.')
}
const mark=join(face,'mark.png')
const vector=join(face,'type-outlined.svg')
const {definitions,front,top,faceFile,lidFile}=panels(read(vector),relative(out,mark))
mkdirSync(out,{recursive:true})
writeFileSync(join(out,'front.svg'),faceFile)
writeFileSync(join(out,'lid.svg'),lidFile)
const tmp=mkdtempSync(join(tmpdir(),'gunkworks-'))
try{
  // Copy the new faces including alpha and extend the outside 8 pixels.
  // The left, right, back and bottom stay byte-identical after decoding.
  const layers=[src]
  for(const [name,file] of [['front','front.svg'],['top','lid.svg']]){
    const [x,y,w,h]=tiles[name],tile=join(tmp,name+'.png')
    execFileSync('inkscape',[join(out,file),'--export-filename='+tile,
      '--export-width='+w,'--export-height='+h,'--export-area-page'],
      {env:{...process.env,XDG_CONFIG_HOME:tmp,XDG_CACHE_HOME:tmp}})
    const padding=atlas.gutter_px
    const size=(w+2*padding)+'x'+(h+2*padding)
    layers.push('(',tile,'-virtual-pixel','edge','-set','option:distort:viewport',
      size+'-'+padding+'-'+padding,'-filter','point','-distort','SRT','0','+repage',')',
      '-geometry','+'+(x-padding)+'+'+(y-padding),'-compose','Copy',
      '-define','compose:outside-overlay=false','-composite')
  }
  execFileSync('magick',[...layers,'-strip','-define','webp:lossless=true',dst])
}finally{rmSync(tmp,{recursive:true,force:true})}

// Keep the original reverse tuck, glue, trim, copy and study mark. The
// new die has actual circular arcs, with a separate 3 mm underprint line.
const {x,y,w,h,r}=opening
const spec=JSON.parse(read(join(source,'flat-dieline.json')))
const [left,topEdge]=spec.panels.find(p=>p.name==='front').rect
const bx=left+x,by=topEdge+y
const rect=(inset,style)=>`<rect x="${bx+inset}" y="${by+inset}" width="${w-2*inset}" height="${h-2*inset}" rx="${r-inset}" style="${style}"/>`
const knife=rect(0,'fill:#fff;fill-opacity:.85;stroke:#f7941d;stroke-width:1.542')
const bleed=rect(spec.bleed,'fill:none;stroke:#f7941d;stroke-width:.6425;stroke-dasharray:2.57 2.57')
const transform=doc=>doc.replace(/(<g [^>]*id="layer-window">)[\s\S]*?<\/g>/,
  '$1\n  '+knife+'\n  '+bleed+'\n</g>').replace(spec.params.window,[x,y,w,h].join(',')).replace(/[ \t]+$/gm,'')
const flat=transform(read(join(source,'flat.svg')))
  .replace('<g id="art-front-1"',definitions+'<g id="art-front-1"')
  .replace(/<g id="art-front-1"[^\n]+/, `<g id="art-front-1" transform="translate(${left} ${topEdge})">${front}</g>`)
  .replace(/<g id="copy-top"[\s\S]*?(?=<g id="copy-bottom")/,
    `<g id="copy-top" transform="translate(1255 240) rotate(180)">${top}</g>`)
  .replaceAll('../../../faces/',relative(out,join(dir,'faces'))+'/')
if(flat.includes('/face.png"')||!flat.includes('id="copy-bottom"'))throw Error('Unexpected source flat')
writeFileSync(join(out,'carton.svg'),flat)
writeFileSync(join(out,'dieline.svg'),transform(read(join(source,'flat-dieline.svg'))))
const aperture={panel:'front',shape:'rrect',kind:'die-cut',bbox:[bx,by,w,h],radius_mm:r}
// The source's total includes the polygonal window. Subtract its
// chord lengths before adding the four true arcs of this revision.
const original=spec.windows[0].points
const oldPerimeter=original.reduce((sum,[x,y],i)=>{
  const [a,b]=original.at(i-1)
  return sum+Math.hypot(x-a,y-b)
},0)
spec.windows=[aperture]
spec.params.window=[x,y,w,h].join(',')
spec.window_cut_length_mm=+(2*(w+h-4*r+Math.PI*r)).toFixed(3)
spec.cut_length_mm=+(spec.cut_length_mm-oldPerimeter+spec.window_cut_length_mm).toFixed(2)
spec.tool={script:'tools/gunkworks-print.mjs',source:relative(lab,source)}
spec.atlas={file:relative(lab,dst),sha256:sha(dst),tiles,gutter_px:atlas.gutter_px}
spec.sources=Object.fromEntries([src,mark,vector,join(source,'flat.svg'),join(source,'flat-dieline.svg')]
  .map(file=>[relative(lab,file),sha(file)]))
writeFileSync(join(out,'dieline.json'),JSON.stringify(spec,null,2)+'\n')
