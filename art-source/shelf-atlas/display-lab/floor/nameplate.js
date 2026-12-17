// The Gallery names on the toy boxes can differ from the mesh IDs.
const titles={
  seam_stalker:'Hushlurk',
  apron_ghoul:'Tallowgob',
  flesh_cabinet:'Dreadhinge',
  frill_gulper:'Mirebelly',
  maw_maiden:'Madame Devoura',
  ribcage_brute:'Gorehusk',
  moon_harlequin:'Lullabane',
  jelly_ballerina:'Countess Driftbell',
  porthole_golem:'Groundkeep',
  horned_hulk:'Brood and Bairn',
  storm_imp:'Galeherd Oss',
  jet_knuckle:'Dahl Ironbloom',
  rift_brute:'Brand Harrow',
  scythe_dancer:'Hairsbreadth',
  jelly_diva:'Madame Aspic',
  viper_diva:'Miss Venin',
  ring_matron:'Contessa Ballast',
}
export const nameplate=id=>(titles[id]??id.replaceAll('_',' ')).toUpperCase()
