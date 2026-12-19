import {SRGBColorSpace,TextureLoader} from 'three'

// Keep a print material hidden until its sheet decodes, so a missing or
// slow print never shows as a blank surface. No-op outside the browser.
export function loadInk(material,href,anisotropy=8){
  if(typeof document==='undefined')return material
  material.visible=false
  new TextureLoader().load(href,map=>{
    map.colorSpace=SRGBColorSpace
    map.anisotropy=anisotropy
    material.map=map
    material.visible=material.needsUpdate=true
  })
  return material
}
