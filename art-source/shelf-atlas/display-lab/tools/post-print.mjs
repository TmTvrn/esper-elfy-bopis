// Compile the in-world checkout texture from the private masters and
// existing shelf prints. No archive photos, font files or runtime requests.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {assortment} from '../floor/post-stock.js'

const dir=fileURLToPath(new URL('../',import.meta.url))
const src='studies/astra/production/series/retail/'
const prints='prints/vendors/'
const art={
  cookies:[prints+'quantum-cookies.webp'],
  ribbons:[src+'licoria-kiosk.png','572x1022+269+146'],
  solar:[src+'solarchew-kiosk.png','493x763+63+267'],
  mints:[src+'mintkind-kiosk.png','1130x503+130+225'],
  crisps:[prints+'chromabyte.webp']
}
for(const [i,id] of ['rings','wedges','moons'].entries()){
  art[id]=[src+'void-snacks-puff-pouches.png','449x660+'+(138+524*i)+'+44']
}
for(const [i,id] of ['petals','coil','stars'].entries()){
  art[id]=[src+'sunpogo-cooler-cans.png',['354x604+297+127','404x674+682+83','354x604+1125+127'][i]]
}
const args=['-size','1024x960','xc:white']
for(const {id,tile} of assortment){
  const [file,crop]=art[id]
  args.push('(',file)
  if(crop)args.push('-crop',crop,'+repage')
  // The runtime restores aspect on the actual package. Extrude the edge
  // pixels through the gutter so lower mip levels don't bleed at the joins.
  args.push('-resize','248x312!','-virtual-pixel','edge','-set','option:distort:viewport','256x320-4-4',
    '-distort','SRT','0','+repage',')','-geometry','+'+(tile%4*256)+'+'+(Math.floor(tile/4)*320),'-composite')
}
execFileSync('magick',[...args,'-strip','-quality','93',prints+'post-stock.webp'],{cwd:dir})
