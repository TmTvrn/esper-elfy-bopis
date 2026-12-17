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

// Existing checkouts may have fetched the GLB packs but no optional
// studies. Keep both figures from the same edition in that case.
export function cabinetPair(cast,available){
  if(cast==='batch2')return available?{...cabinetCasts.neon3,...batch2}:batch2
  if(Object.hasOwn(cabinetCasts,cast))return cabinetCasts[cast]
  return !cast&&available?cabinetCasts.neon3:null
}
