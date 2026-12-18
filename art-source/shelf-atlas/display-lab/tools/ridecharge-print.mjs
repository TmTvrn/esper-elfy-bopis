// Original Neon identity plates plus Astra’s Zoomkin signature. There is
// no carton art for these two trials. Keep the transparent die cuts.
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {marks} from '../floor/ridecharge-feature.js'

const base=new URL('../studies/claude/vendor-production/derivatives/faces/',import.meta.url)
const output=new URL('../prints/vendors/ridecharge.webp',import.meta.url)
const sheet=['-size','768x384','xc:none']
for(const [key,dir,checksum] of [
  ['turbo','gear__turbo-fern-identity','5dbd84da982955d3a76008d22345e0a85187736c6dcb0818c0c3ad666b557048'],
  ['power','retail__power-pros-dock','bff5adf1f9e78c5c57cd084f43fb2ad438be3be8179bb65a1968361d35551b5b'],
  ['zoom','gear__zoomkin-hover-scooter','dcc7180ca1967fed7c25bde6f25bab12c3daad72ff44e526343692ecc3e570a7']
]){
  const file=fileURLToPath(new URL(dir+'/mark.png',base))
  if(createHash('sha256').update(readFileSync(file)).digest('hex')!==checksum)
    throw Error('Recheck mark for '+dir)
  const [x,y,w,h]=marks[key]
  sheet.push('(',file,'-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-composite')
}
execFileSync('magick',[...sheet,'-strip','-define','webp:lossless=true',fileURLToPath(output)])
