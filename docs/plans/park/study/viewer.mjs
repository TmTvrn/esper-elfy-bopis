import {T} from './facets.mjs'
import {lights} from './lights.mjs'
import {present} from './controls.mjs'
import {keeper} from './keeper.mjs'
import {village} from './village.mjs'
import {gallery} from './gallery.mjs'
import {rampPoint} from '../../../../art-source/shelf-atlas/display-lab/floor/curve.js'
const ramp=rampPoint(0,6.6)
const scenes=[
  ['Threshold','Station · P0','Watch the drop rise before you step out from the overhang.',[0,0,1.6],[0,3.9,19],53,37],
  ['Spring','Station · The reveal','Look up from the river. The village rides on a crown of broken stone.',[0,0,4.2],[0,7.27,19.7],58,43],
  ['Ramp','On the ramp','Three folds of blue glass carry the boat. Look for the opal through the twist.',[ramp.x,ramp.y,ramp.z],[-.55,8.8,20],65,46],
  ['Loop','Loop · The dock','Line up the brass marks on the glass and watch the little seed wake up.',[0,5.4,24.2],[-.355,7.43,21.1],84,49],
  ['Attic','Attic · The orchard','Follow the carriage from the orchard. Which window lights up first?',[0,10.8,27.2],[0,12.37,20],44,57],
  ['Balcony','Loop · Looking across','Across the atrium the lenses look toward the lower gallery. Watch which way the eyes move.',[0,5.4,3.48],[-.5,8.22,19.5],48,62],
  ['Terrace','Station · Falls Terrace','Look under each arch of the little bridge. Which boat has slipped into the drop? Tilt up to follow it.',[6.65,0,20],[4.08,.691,20],65,33,33]
]
const beats=[['Sleep',0,22],['Upstream',36,41],['First blink',44,49],['Home lights',55,63],['Curl up',70,78]]

present({scenes,beats,
  tourAt:time=>time<7?0:time<24?1:time<34?2:time<44?5:time<55?3:time<70?4:time<80?3:1,
  stage(scene){
    scene.background=new T.Color('#281a4d')
    const hall=new T.Group(),spring=new T.Group()
    scene.add(hall,spring)
    const tick=keeper(spring),ride=village(spring)
    gallery(hall)
    const illuminate=lights(scene,hall,spring)
    scene.fog=new T.FogExp2('#25163d',.020)
    return time=>{tick(time);ride(time);illuminate(time)}
  }
})
