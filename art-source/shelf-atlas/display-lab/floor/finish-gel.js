import {SRGBColorSpace,TextureLoader} from 'three'

// Both transparent studies use the exported material cuts at their
// supplier aspect ratios. No full photographs enter the floor.
export const cuts={
  violet:'double-slime/face',
  amber:'bloblight/face',
  inlay:'bloblight/mark'
}
export function swatch(name){
  return '../studies/claude/vendor-production/derivatives/game/faces/studies__finish-'+cuts[name]+'-512.webp'
}
export function coating(name){
  if(typeof document==='undefined')return null
  const map=new TextureLoader().load(new URL(swatch(name),import.meta.url).href)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  return map
}
