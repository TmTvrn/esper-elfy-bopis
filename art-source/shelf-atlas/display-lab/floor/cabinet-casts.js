// The lab server and the renderer use the same literal asset paths.
// These are studies of existing shelf figures, never new roster IDs.
export const cabinetCasts={
  neon:{
    mab_milktooth:'mab-milktooth/mab_milktooth_study.glb',
    seam_stalker:'hushlurk/hushlurk_study.glb'
  },
  neon2:{
    mab_milktooth:'round-2/mab-milktooth/mab_milktooth_r2.glb',
    seam_stalker:'round-2/hushlurk/hushlurk_r2.glb'
  },
  neon3:{
    mab_milktooth:'round-3/normal-recess-check/mab_milktooth_r2_normals_fixed.glb',
    seam_stalker:'round-3/normal-recess-check/hushlurk_r2_normals_fixed.glb'
  },
  zero:{
    mab_milktooth:'round-3/hero-zero-crossing-fix/mab-milktooth/mab_milktooth_r3_zerocross.glb',
    seam_stalker:'round-3/hero-zero-crossing-fix/hushlurk/hushlurk_r3_zerocross.glb'
  }
}

// Keep the next review separate. A comparison should change only the
// four subjects of that review and keep the current Cabinet 13 in place.
export const batch2={
  moon_harlequin:'batch-2/moon-harlequin/moon_harlequin_b2.glb',
  bin_brawler:'batch-2/bin-brawler/bin_brawler_b2.glb',
  sporelight_drifter:'batch-2/sporelight-drifter/sporelight_drifter_b2.glb',
  hush_behind:'batch-2/hush-behind/hush_behind_b2.glb'
}

// Keep the early editions available separately from their later studies.
export const batch3={
  cone_tusker:'batch-3/cone-tusker/cone_tusker_b3.glb',
  ranger_gecko:'batch-3/ranger-gecko/ranger_gecko_b3.glb',
  spout_tortoise:'batch-3/spout-tortoise/spout_tortoise_b3.glb'
}

export const polished={
  moon_harlequin:'batch-2/polish/moon-harlequin/moon_harlequin_b2_refmatch.glb',
  bin_brawler:'batch-2/polish/bin-brawler/bin_brawler_b2_refmatch.glb',
  sporelight_drifter:batch2.sporelight_drifter,
  hush_behind:'batch-2/polish/hush-behind/hush_behind_b2_refmatch.glb'
}

// Latest portrait studies across batches 2–4. Leave older editions
// addressable for side-by-side comparisons at the same stop.
export const gallery={
  hush_behind:'batch-2/polish/hush-behind-hem-fix/hush_behind_b2_hemfix.glb',
  cone_tusker:'batch-3/cone-tusker-v2/cone_tusker_b3_v2.glb',
  ranger_gecko:'batch-3/polish/ranger-gecko-v3/ranger_gecko_b3_v3.glb',
  spout_tortoise:'batch-3/polish/spout-tortoise/spout_tortoise_b3_v2.glb',
  stripe_grinner:'batch-3/stripe-grinner/stripe_grinner_b3.glb',
  crinkleton:'batch-4/crinkleton/crinkleton_b4.glb',
  thornwail:'batch-4/thornwail/thornwail_b4.glb',
  vitreel:'batch-4/vitreel/vitreel_b4.glb'
}

// Each fifth-group file includes all of its own surfaces. In particular,
// Lather's bubbles and Lux's jacket replace the packed transparent shells.
export const batch5={
  lather:'batch-5/lather/lather_b5.glb',
  orbit_raver:'batch-5/orbit-raver/orbit_raver_b5.glb',
  scoreblaze:'batch-5/scoreblaze/scoreblaze_b5.glb',
  roe:'batch-5/roe/roe_b5.glb',
  tundra_belle:'batch-5/tundra-belle/tundra_belle_b5.glb'
}

// Only the reviewed vendor sculpts enter the store. Other exports in the
// same folder can stay under review without being requested by the client.
const sculpts=ids=>Object.fromEntries(ids.map(id=>[id,'vendor-art/sculpts/'+id+'/'+id+'.glb']))

export const vendorSculpts=sculpts([
  'chrome_splat','ice_maw','magma_boulder','thermal_brute',
  'flask_imp','hazard_ogre','chalkfiend'
])

export const vendorSculpts2=sculpts([
  'goggle_strider','maw_chest','patchgrowl','drip_harpist',
  'prism_titan','lanterngrin','orbitot'
])

export const vendorSculpts3=sculpts([
  'porthole_golem','neon_box','jelly_ballerina','rollergeist','jet_knuckle',
  'pipkin_wisp','clown_stack','frost_puff','rain_belle'
])

export const vendorSculpts4=sculpts([
  'maestro','storm_imp','dome_mech','gem_grinner','petal_piper',
  'chromadrift','rift_brute','jellykeep','tail_twins'
])

export const vendorSculpts5=sculpts([
  'ring_matron','redline_lurker','viper_diva','jelly_gardener','wickerwight',
  'jelly_diva','palm_sentinel','apron_ghoul','grin_wraith'
])

export const vendorSculpts6=sculpts([
  'mercury_juggler','zippermaw','gullet_chemist','keg_bruiser',
  'rivet_brute','tide_reeler','bubble_wisp'
])

export const vendorSculpts7=sculpts([
  'bell_jester','cinder_imp','spiral_stitcher','gear_widow','tracewalker',
  'shadow_twin','scythe_dancer','lantern_jackal','spore_piper'
])

export const vendorSculpts8=sculpts([
  'horned_hulk','tar_glutton','scrollforge','star_gloom','maw_maiden',
  'barbel_sage','grin_sack','nightgrin','shalegrin'
])

export const vendorSculpts9=sculpts([
  'frill_gulper','chitinarch','arc_welder','cube_savant','strawhollow',
  'scrapjaw','shield_hulk','flesh_cabinet','rope_pudding'
])

export const vendorSculpts10=sculpts([
  'plank_surveyor','slate_porter','hexblight_totem','cap_ronin','kintsuga',
  'rivet_warden','ribcage_brute','hivelancer','vertex_bruiser'
])

export const vendorSculpts11=sculpts([
  'tidebauble','nacrelle','dreamdoor',
  'wardenmoss','snickerling','boggleflop'
])

export const vendorSculpts12=sculpts([
  'slyburrow','nebulurk','gutterwick','ricketback','palmseer',
  'voidwell','hornwhisper','quillbreach','smoulderjaw'
])

export const vendorSculpts13=sculpts([
  'keening_slab','kilnmouth','polewrack','leechbloom','stitchmirth',
  'strutcrest','lurkgrin','smogtusk','rimebellow'
])

export const vendorSculpts14=sculpts([
  'dispensary_kiosk','hark_ninefold','trice_fulgur','bijou_elytra','dame_thornveil',
  'frizz_carder','plumb_deepwell','wickwarden_tallow','yolk'
])

export const vendorSculpts15=sculpts([
  'clover_dell','mimeograph','prism_heddle','kindlejaw','knotwright_belay',
  'pledge_link','dune_riddle','lord_gullet','murk_peddle'
])

export const vendorSculpts16=sculpts([
  'tendril_plait','gloamstitch','thunder_yob','nova_twinkle','senna_prick',
  'cram_yearn','tollmaster','gorm_the_guzzler','lumi_velvet'
])

export const vendorSculpts17=sculpts([
  'tollmother_gong','whorl_soot','deepvein_kol','captain_brine_maw','festival_herald',
  'knuckle_vesper','wheelward','lantern_vow','swarmhusk'
])

export const vendorSculpts18=sculpts([
  'lintel_ajar','tithe_magnate','encore','ossuary_vane','hushblade',
  'pell_gutterlight','kiki_voltage','tessel_morrow','hollow_dray'
])

export const vendorSculpts19=sculpts([
  'gildgrin','boss_glower','quillon_hush','truffle_dot','nod_corker',
  'cinder_voe','brother_null','polisher','silt_mender'
])

export const vendorSculpts20=sculpts([
  'kaiser_unbroken','mudmaw','maul_granite','old_fathom','proof',
  'perfumoan','tonguesling','antennarch','hoarfrost_pane'
])

export const vendorSculpts21=sculpts([
  'dame_clast','hexbloom','longsight','kuro_one_stroke','dinner_server',
  'abbess_sere','prisma_donna','collarvent','triplicant'
])

// The eleven amber windows are part of the opaque figure. Its packed
// glass node stays with the original body in the fallback edition.
export const localSculpts={
  matron_clutch:'astra/local-sculpts/matron_clutch/matron_clutch.glb',
  dame_pitch:'astra/local-sculpts/dame_pitch/dame_pitch.glb',
  granny_tatter:'astra/local-sculpts/granny_tatter/granny_tatter.glb',
  lank:'astra/local-sculpts/lank/lank.glb',
  madam_lining:'astra/local-sculpts/madam_lining/madam_lining.glb',
  murmur:'astra/local-sculpts/murmur/murmur.glb',
  calla_stare:'astra/local-sculpts/calla_stare/calla_stare.glb'
}

export const vendors={
  local:localSculpts,
  vendor:vendorSculpts,
  vendor2:vendorSculpts2,
  vendor3:vendorSculpts3,
  vendor4:vendorSculpts4,
  vendor5:vendorSculpts5,
  vendor6:vendorSculpts6,
  vendor7:vendorSculpts7,
  vendor8:vendorSculpts8,
  vendor9:vendorSculpts9,
  vendor10:vendorSculpts10,
  vendor11:vendorSculpts11,
  vendor12:vendorSculpts12,
  vendor13:vendorSculpts13,
  vendor14:vendorSculpts14,
  vendor15:vendorSculpts15,
  vendor16:vendorSculpts16,
  vendor17:vendorSculpts17,
  vendor18:vendorSculpts18,
  vendor19:vendorSculpts19,
  vendor20:vendorSculpts20,
  vendor21:vendorSculpts21
}

// Preserve the unmodified inputs for opt-in comparisons.
const singles={
  moon_harlequin:polished.moon_harlequin,
  bin_brawler:polished.bin_brawler,
  sporelight_drifter:polished.sporelight_drifter,
  ...gallery,
  ...batch5,
  ...Object.assign({},...Object.values(vendors))
}
export const approved={...singles,...cabinetCasts.zero}

export function cabinetPair(cast,available,installed=[]){
  if(!cast){
    // Both Cabinet figures appear in matched cartons and again on stage.
    // A partial LFS pull must never mix the two editions of that pair.
    const complete=Object.keys(cabinetCasts.zero).every(id=>installed.includes(id))
    const pair=complete?cabinetCasts.zero:available?cabinetCasts.neon3:null
    const selected=Object.entries(singles).filter(([id])=>installed.includes(id))
    return selected.length?{...pair,...Object.fromEntries(selected)}:pair
  }
  if(cast==='polish')return available?{...cabinetCasts.neon3,...polished}:polished
  if(cast==='gallery')return {...cabinetPair(null,available,installed),...gallery}
  if(cast==='batch3')return {...cabinetPair(null,available,installed),...batch3}
  if(cast==='batch5')return {...cabinetPair(null,available,installed),...batch5}
  if(Object.hasOwn(vendors,cast))return {...cabinetPair(null,available,installed),...vendors[cast]}
  if(cast==='batch2')return available?{...cabinetCasts.neon3,...batch2}:batch2
  if(Object.hasOwn(cabinetCasts,cast))return cabinetCasts[cast]
  return null
}

// Older studies in the selector use paths relative to the Neon archive.
// Keep the original filenames stable across offline builds and live picks.
export function studyPath(file){
  return (file.startsWith('astra/local-sculpts/')?'studies/':'studies/neon/')+file
}
