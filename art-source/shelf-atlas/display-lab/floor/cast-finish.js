import {batch5,gallery,vendorSculpts,vendorSculpts2,vendorSculpts3,vendorSculpts4} from './cabinet-casts.js'
import {finishSculpt} from './batch-five.js'
import {finishGallery} from './gallery-finish.js'
import {finishVendorSculpt} from './vendor-sculpt-finish.js'
import {finishVendorSculpt2} from './vendor-sculpt-2-finish.js'
import {finishVendorSculpt3} from './vendor-sculpt-3-finish.js'
import {finishVendorSculpt4} from './vendor-sculpt-4-finish.js'

// Apply once to a freshly loaded figure before mounting or previewing it.
// Earlier and replacement GLBs can have the same ID and a different unwrap.
const finishes=[
  ['batch5',batch5,finishSculpt],
  ['gallery',gallery,finishGallery],
  ['vendor',vendorSculpts,finishVendorSculpt],
  ['vendor2',vendorSculpts2,finishVendorSculpt2],
  ['vendor3',vendorSculpts3,finishVendorSculpt3],
  ['vendor4',vendorSculpts4,finishVendorSculpt4]
]

export function finishCast(id,file,geometry,material,cast=null){
  for(const [query,files,finish] of finishes){
    if(!Object.hasOwn(files,id)||files[id]!==file)continue
    if(cast!==query)finish(id,geometry,material)
    return
  }
}
