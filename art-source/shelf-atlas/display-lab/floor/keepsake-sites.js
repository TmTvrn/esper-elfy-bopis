// Same local axes as the existing shelves. Measure u along the counter,
// h up from this storey, and v out toward the aisle. The die and the
// album catch are both in front of the mounting plate.
import {keepsakes} from './keepsake-items.js'
import {visitRooms} from './site.js'
import {bank as garden} from './sproutlab-feature.js'
import trailmap from './trailmap-feature.js'
import {grinsBank} from './grins-feature.js'
import {gunkSite} from './gunkworks-feature.js'
import {listeningSite} from './listening-table.js'
import {rainSite} from './sipzip-feature.js'
import {bank as stadium} from './glidebay-feature.js'
import {mat} from './pogoform-feature.js'
import {tastingStop} from './vendor-counter.js'

const locations={
  //                              u      h      v     scale   reach
  'spring-seed':  [garden,      2.404, 1.827, 1.543,   .98,   2.92],
  'high-camp':    [trailmap.bank,.421, 1.751, 1.116,   .65,   2.62],
  'night-pearl':  [grinsBank,   2.866, 1.232, 1.397,   .97,   2.18],
  'copper-scoop': [gunkSite,   -2.731, 1.374,  .459,   .96,   2.49],
  aftertone:      [{...listeningSite,yaw:Math.PI},1.158,1.392,.414,.88,2.68],
  updrop:         [rainSite,    1.871,  .839, 1.543,   .69,   2.67],
  'track-flare':  [stadium,     -.479, 1.662, 1.538,   .93,   2.51],
  'soft-portal':  [mat,          .937, 1.062,  .535,   .98,   2.70],
  'nectar-keeper':[{x:tastingStop.x,z:0,yaw:0},-.619,1.961,.477,.84,3.72]
}

export const sites=keepsakes.map(item=>{
  const [{x,z,y=0,yaw},u,h,v,scale,reach]=locations[item.slug]
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const place=item.visit==='canopy'?visitRooms.keepsake:visitRooms[item.visit]
  const stop=place.y==null?{...place,y}:place
  return {item,stop,h,y,yaw,scale,reach,x:x+c*u+s*v,z:z+c*v-s*u,front:.103*scale}
})

// The book has a separate catch at the lower left. The crest itself and
// the handle both operate the same press, with no stock or paid item.
export function pressBank(site,pull,open){
  const {x,y,z,yaw,scale,h,front,reach,item}=site
  function hit(u,v,w,height,label,demo){
    return {u:u*scale,h:h+v*scale,w:w*scale,height:height*scale,label,demo}
  }
  const label='Stamp '+item.name
  return {x,y,z,yaw,front,reach,venue:item.visit==='canopy'?'keepsake':item.visit,slots:[
    {...hit(-.107,-.114,.132,.158,'Open keepsake book',open),hideInGuide:true},
    hit(.078,.009,.223,.381,label,pull),
    {...hit(-.106,.088,.14,.173,label,pull),hideInGuide:true}
  ]}
}
