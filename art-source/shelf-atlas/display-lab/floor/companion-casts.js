// Keep these optional companion repairs separate from numbered Gallery
// editions. A shelf and its hand-held tier share one installation key.
const companions=[
  'pilot_quib_3d','snowglobe_oracle_3d','the_soak_3d','saint_rime_3d','eclipse_heart_3d'
]
export const companionCasts=Object.fromEntries(companions.map(model=>{
  const edition=model==='the_soak_3d'?'the_soak_3d_trill':model
  const dir='studies/astra/local-sculpts/companions/'+edition+'/'
  return [model,{shelf:dir+'shelf.glb',full:dir+model+'.glb'}]
}))
