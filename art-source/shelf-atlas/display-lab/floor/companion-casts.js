// Keep these optional companion repairs separate from numbered Gallery
// editions. A shelf and its hand-held tier share one installation key.
const companions=[
  'pilot_quib_3d','snowglobe_oracle_3d','the_soak_3d','saint_rime_3d','eclipse_heart_3d',
  'mother_drain_3d','bishop_bubblegulp_3d','quakewright_3d',
  'gale_warden_3d','drain_wyrm_3d','lady_gloss_3d','lady_gloss_glass_3d',
  'bastion_wall_3d','ser_aurelian_3d',
  'anchor_annie_3d','anchor_annie_ball_3d','captain_sump_3d',
  'sever_3d','proprietress_3d','bulwark_3d',
  'tide_contessa_3d'
]
export const companionCasts=Object.fromEntries(companions.map(model=>{
  const edition=model==='the_soak_3d'?'the_soak_3d_trill':model
  const dir='studies/astra/local-sculpts/companions/'+edition+'/'
  return [model,{shelf:dir+'shelf.glb',full:dir+model+'.glb'}]
}))
