// Lane order is shared by the two commissioned editions. A cabinet can
// open as soon as its first row of three pairs is ready.
export const cards=[
  ['sun-loop','solar-tailor','Solbird','Sun canopy','Sail garden',
    'Look for the split in the sun.','A little weaver has caught a sunbeam.',0xffad3f,0x921f35,0x1ebb97,0],
  ['tuning-fork','echo-inlet','Core Pulse','Music cushion','Echo inlet',
    'Listen for forks with two copper tines.','The conductor is ready for the evening recital.',0x51d7fa,0x1d387f,0xd4782e,4],
  ['moon-brooch','garden-transit','Calyx','Petal seat','Flower ferry',
    'Count the pale petals around the blue center.','A six-petal pilot has come to collect a passenger.',0xffbea8,0x873863,0x6bf0cb,7],
  ['hanging-rain','rain-station','Cloudberry','Rain hammock','Rain station',
    'Follow the drops that fall upward.','A courier has arrived with a drop of rain.',0xe3fb5d,0x137c90,0xf56575,9],
  ['kiln-heart','ember-marsh','Ember Glass','Fireside rug','Floating kiln',
    'Look for a golden trail through dark glass.','The glassmaker has brought the last spark home.',0xffac37,0x232753,0xf47a53,12],
  ['night-pips','hush-lift','Snugbug','Sleeping pocket','Last lift',
    'Find three sleepy eyes peeking from a fold.','One last sleeper floats up to its nest.',0xbca6fb,0x45295c,0xf6c97e,16],
  ['tidal-steps','tide-stair','Tom Neff','Mineral mat','Mineral baths',
    'Trace the orange spring across the spiral steps.','A spring keeper is testing the water.',0x9eeedc,0x23618b,0xf65e31,14],
  ['silk-delta','thread-river','Ceremonia','Silk screen','Silk bridge',
    'Find the strands that run through a white bead.','A bridge builder is threading its first span.',0xfac265,0x0a5d4f,0xcb367b,17],
  ['glass-fern','prism-yard','Glass Grove','Window cushion','Crystal orchard',
    'Find the four seeds suspended in a glass leaf.','The prism gardener is checking the ripest leaf.',0xacfc67,0x30624b,0xf34a8a,19]
].map(([cloth,scene,brand,name,view,hint,story,light,body,accent,tone],i)=>
  ({cloth,scene,brand,name,view,hint,story,light,body,accent,tone,i}))

// The full-resolution sheets stay out of the store until the visitor
// opens the room. The shelf uses a single smaller sheet for both rolls.
export function sheetSize(key,n){
  const rows=Math.ceil(n/3)
  return key==='shelf'?[1024,336*rows]:key==='windows'?[3072,520*rows]:[1536,512*rows]
}
export function cut(key,i,world=false){
  const c=i%3,row=Math.floor(i/3)
  if(key==='shelf')return [16+c*336,4+row*336+(world?0:168),world?320:160,160]
  if(key==='windows')return [8+c*1024,8+row*520,1008,504]
  if(key==='textiles')return [8+c*512,8+row*512,496,496]
  throw Error('Unknown print '+key)
}
