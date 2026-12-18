// Keep these optional companion repairs separate from numbered Gallery
// editions. A shelf and its hand-held tier share one installation key.
const companions=[
  'pilot_quib_3d','snowglobe_oracle_3d','the_soak_3d','saint_rime_3d','eclipse_heart_3d',
  'mother_drain_3d','bishop_bubblegulp_3d','quakewright_3d',
  'gale_warden_3d','drain_wyrm_3d','lady_gloss_3d','lady_gloss_glass_3d',
  'bastion_wall_3d','ser_aurelian_3d',
  'anchor_annie_3d','anchor_annie_ball_3d','captain_sump_3d',
  'sever_3d','proprietress_3d','bulwark_3d',
  'tide_contessa_3d',
  'abbot_barnacle_3d','acolyte_nil_3d','ash_cartographer_3d',
  'attendant_3d','brazier_knight_3d','brood_heart_3d',
  'brunhilde_3d','chochin_3d','copycat_marcel_3d',
  'cutter_kites_3d','cutter_kites_twin_3d','el_dorado_3d',
  'frostbyte_3d','grinning_pyrocumulus_3d','harvester_3d',
  'hollow_courier_3d','icebox_gran_3d','idol_hand_3d',
  'idol_head_3d','ion_gremlin_3d','kiln_cantor_3d',
  'lady_nimbus_3d','little_tubbs_3d','lucky_bull_3d',
  'madame_perigee_3d','ouroboros_engine_3d','ouroboros_engine_rail_3d',
  'ozeki_kappa_3d','pallbearers_3d','plague_cherubs_3d',
  'pompom_pyra_3d','ronin_rewind_3d','sclera_magus_3d',
  'scrivener_3d','sommelier_3d','sphinxrechaun_3d',
  'spore_abbot_3d','stitched_seraph_3d','the_ladder_3d',
  'thornwire_3d','thunderbell_3d','tolling_hollow_3d',
  'unborn_sun_3d','vesper_maw_3d','weeping_palm_3d',
  'widow_cake_3d','zip_zephyr_3d'
]
export const companionCasts=Object.fromEntries(companions.map(model=>{
  const edition=model==='the_soak_3d'?'the_soak_3d_trill':model
  const dir='studies/astra/local-sculpts/companions/'+edition+'/'
  return [model,{shelf:dir+'shelf.glb',full:dir+model+'.glb'}]
}))

// The illustrated glass studies retain both passes in one file. The
// in-hand view uses the same geometry without any extra request.
export const galleryGlass=Object.fromEntries([
  'stock_still','forecaster','mira_shoal',
  'lumen_dabb','hatchlantern','proctor_ashlar'
].map(model=>[model,{shelf:'studies/astra/local-sculpts/gallery/'+model+'/'+model+'.glb'}]))
export const layeredCasts={...companionCasts,...galleryGlass}
