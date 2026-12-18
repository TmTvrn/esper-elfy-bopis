// Eight pixels of edge bleed separate the art on all four sides.
// Square metal inlays and the field map share a sheet. The two water
// charts stay together, so the boatyard needs only one texture.
export const folds={
  name:'hidden-folds',width:1024,height:1040,
  cuts:{
    'vault-iris':['retail/sector-13-puzzle-vault',8,8,496,496],
    'lagoon-depths':['toys/black-lagoon-ooze-tin',520,8,496,496],
    'vitreel-trail':['studies/field-office-press-pocket-guide',8,520,1008,504]
  }
}

export const currents={
  name:'boatyard-currents',width:1024,height:1040,
  cuts:{
    'blueberry-channel':['gear/blueberry-current-sail-racer',8,8,1008,504],
    wavecourse:['retail/tumbletub-floating-rings',8,528,1008,504]
  }
}
