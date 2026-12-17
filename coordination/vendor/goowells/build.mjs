import {buildToy,writeToy} from '../build-toy.mjs'

export const page=()=>buildToy({
  base:import.meta.url,
  assets:['prints/vendors/goowells-kit.webp'],
  tokens:{LOGO:'studies/astra/finishing/wink/wink.svg'}
})

await writeToy(import.meta.url,page)
