import {buildToy,writeToy} from '../build-toy.mjs'
export async function page(){
  return buildToy({base:import.meta.url,tokens:{'@@ART@@':'prints/vendors/six-spoons.webp',
    '@@SIGN@@':'studies/claude/vendor-production/derivatives/signs/six-spoons/sign-1440x460.png'}})
}
await writeToy(import.meta.url,page)
