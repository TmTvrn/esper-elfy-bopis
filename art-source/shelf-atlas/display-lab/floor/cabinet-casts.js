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

// The next four trials each occupy one shelf. The samples stay opt-in
// until art, pickup and surface checks pass for that exact file.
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

// Existing checkouts may have fetched the GLB packs but no optional
// studies. Keep both figures from the same edition in that case.
export const approved={
  moon_harlequin:polished.moon_harlequin,
  bin_brawler:polished.bin_brawler,
  sporelight_drifter:polished.sporelight_drifter
}

export function cabinetPair(cast,available,installed=[]){
  if(!cast&&installed.length){
    const selected=Object.entries(approved).filter(([id])=>installed.includes(id))
    if(selected.length)return {...(available?cabinetCasts.neon3:{}),...Object.fromEntries(selected)}
  }
  if(cast==='polish')return available?{...cabinetCasts.neon3,...polished}:polished
  if(cast==='gallery')return {...cabinetPair(null,available,installed),...gallery}
  if(cast==='batch3')return {...cabinetPair(null,available,installed),...batch3}
  if(cast==='batch2')return available?{...cabinetCasts.neon3,...batch2}:batch2
  if(Object.hasOwn(cabinetCasts,cast))return cabinetCasts[cast]
  return !cast&&available?cabinetCasts.neon3:null
}
