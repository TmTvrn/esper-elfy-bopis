import {batch5,gallery,vendors} from './cabinet-casts.js'
import {finishSculpt} from './batch-five.js'
import {finishGallery} from './gallery-finish.js'
import {finishLocalSculpt} from './local-sculpt-finish.js'
import {finishVendorSculpt} from './vendor-sculpt-finish.js'
import {finishVendorSculpt2} from './vendor-sculpt-2-finish.js'
import {finishVendorSculpt3} from './vendor-sculpt-3-finish.js'
import {finishVendorSculpt4} from './vendor-sculpt-4-finish.js'
import {finishVendorSculpt5} from './vendor-sculpt-5-finish.js'
import {finishVendorSculpt6} from './vendor-sculpt-6-finish.js'
import {finishVendorSculpt7} from './vendor-sculpt-7-finish.js'
import {finishVendorSculpt8} from './vendor-sculpt-8-finish.js'
import {finishVendorSculpt9} from './vendor-sculpt-9-finish.js'
import {finishVendorSculpt10} from './vendor-sculpt-10-finish.js'
import {finishVendorSculpt11} from './vendor-sculpt-11-finish.js'
import {finishVendorSculpt12} from './vendor-sculpt-12-finish.js'
import {finishVendorSculpt13} from './vendor-sculpt-13-finish.js'
import {finishVendorSculpt14} from './vendor-sculpt-14-finish.js'
import {finishVendorSculpt15} from './vendor-sculpt-15-finish.js'
import {finishVendorSculpt16} from './vendor-sculpt-16-finish.js'
import {finishVendorSculpt17} from './vendor-sculpt-17-finish.js'
import {finishVendorSculpt18} from './vendor-sculpt-18-finish.js'
import {finishVendorSculpt19} from './vendor-sculpt-19-finish.js'
import {finishVendorSculpt20} from './vendor-sculpt-20-finish.js'
import {finishVendorSculpt21} from './vendor-sculpt-21-finish.js'

// Apply once to a freshly loaded figure before mounting or previewing it.
// Earlier and replacement GLBs can have the same ID and a different unwrap.
const handlers={
  batch5:finishSculpt,
  gallery:finishGallery,
  local:finishLocalSculpt,
  vendor:finishVendorSculpt,
  vendor2:finishVendorSculpt2,
  vendor3:finishVendorSculpt3,
  vendor4:finishVendorSculpt4,
  vendor5:finishVendorSculpt5,
  vendor6:finishVendorSculpt6,
  vendor7:finishVendorSculpt7,
  vendor8:finishVendorSculpt8,
  vendor9:finishVendorSculpt9,
  vendor10:finishVendorSculpt10,
  vendor11:finishVendorSculpt11,
  vendor12:finishVendorSculpt12,
  vendor13:finishVendorSculpt13,
  vendor14:finishVendorSculpt14,
  vendor15:finishVendorSculpt15,
  vendor16:finishVendorSculpt16,
  vendor17:finishVendorSculpt17,
  vendor18:finishVendorSculpt18,
  vendor19:finishVendorSculpt19,
  vendor20:finishVendorSculpt20,
  vendor21:finishVendorSculpt21
}
const finishes=Object.entries({batch5,gallery,...vendors})

export function finishCast(id,file,geometry,material,cast=null){
  for(const [query,files] of finishes){
    if(!Object.hasOwn(files,id)||files[id]!==file)continue
    if(cast!==query)handlers[query](id,geometry,material)
    return
  }
}
