// Embed only the four portraits and the two product marks. The isolated
// wordmark is the same crop that the floor takes from the larger sheet.
import {readFileSync} from 'node:fs'
import {buildToy,writeToy} from '../build-toy.mjs'
import {minerals} from '../../../art-source/shelf-atlas/display-lab/floor/deep-glow-feature.js'

const tokens={
  GLOW_MARK:'prints/logos/deep-glow.webp',
  PIN_MARK:'studies/claude/vendor-production/derivatives/game/faces/retail__plume-shard-makers/face-512.webp'
}
for(const {model} of minerals)tokens['CARD_'+model]='casting/refs/'+model+'.jpg'

// The standalone sheet has no URL base. Eliminate the floor's dynamic
// network fallback at bundle time and require all six embedded assets.
const offline={name:'deep-glow-prints',transform(source,id){
  if(!id.endsWith('/deep-glow-art.js'))return
  const text='embedded??new URL(path,import.meta.url).href'
  if(!source.includes(text))throw Error('Expected the floor print resolver')
  return source.replace(text,'embedded')
}}
export async function page(){
  const html=await buildToy({base:import.meta.url,tokens,plugins:[offline]})
  const embedded=JSON.parse(html.match(/id="art">([^<]+)</)[1])
  for(const [key,uri] of Object.entries(embedded)){
    const bytes=Buffer.from(uri.split(',')[1],'base64')
    const valid=uri.startsWith('data:image/jpeg')?bytes.readUInt16BE(0)===0xffd8:
      bytes.toString('ascii',8,12)==='WEBP'
    if(!valid)throw Error('Missing print '+key+'. Check Git LFS.')
  }
  return html.replace('/*CSS*/',()=>readFileSync(new URL('exhibit.css',import.meta.url),'utf8'))
}
await writeToy(import.meta.url,page)
