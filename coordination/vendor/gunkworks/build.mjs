import {buildToy,writeToy} from '../build-toy.mjs'

export const page=()=>buildToy({
  base:import.meta.url,
  assets:['prints/vendors/gunkworks-kit.webp'],
  tokens:{GUNKWORKS_MARK:'studies/claude/vendor-production/derivatives/faces/toys__gunkworks-mixing-kit/mark.png'}
})

await writeToy(import.meta.url,page)
