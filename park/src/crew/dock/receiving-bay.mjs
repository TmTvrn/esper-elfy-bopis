import * as T from 'three'
import {addScaled,cross} from '../../core/points.mjs'
import {cos,tau,sin,ctx} from '../../core/scene-context.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import quantumCarton from '../../../assets/logos/quantum-carton.png?inline'
import {createReceivingPaint} from './receiving-paint.mjs'
import {buildGantryCrane} from './receiving-crane.mjs'
import {buildReceivingPallets} from './receiving-pallets.mjs'
import {buildDockHandlers} from './receiving-handlers.mjs'
import {buildReceivingStations} from './receiving-stations.mjs'
import {buildReceivingDoors} from './receiving-doors.mjs'

// The receiving crew and crane share a baked mesh. Coordinates stay in plan metres until upload.
// Dark lower rings give the small objects reflected violet from the floor, even at night.
export function buildReceivingBay(e,G){
 const {sign,I1,ink,navy,plum,rose,gold,sun,orange,cream,mint,aqua,ocean,steel,paper,cobalt,sky,lime,both,tone,mix,tri,quad,ring,cap,join,drum,orb,bar,pipe,chain,block,badge,badgeZ,overlay,shade,glowDisc,lightCone,flush}=createReceivingPaint({e,G})
 const {X,Q}=buildGantryCrane({block,ink,plum,steel,ocean,aqua,both,orange,drum,navy,sun,gold,cream,glowDisc,bar,rose,overlay,pipe,lightCone,orb,chain,mint,sign,badge,cap,join,tri,quad,badgeZ})

 const {ticket}=buildReceivingPallets({e,sun,quad,paper,ink,block,navy,tri,shade,both,ocean,aqua,steel,gold,bar,mix,badgeZ,drum,rose,glowDisc,tone,plum,badge,orange,mint,orb,cream,pipe,I1,sky,lime,G})

 buildDockHandlers({mint,cobalt,orange,shade,both,block,ink,navy,steel,bar,drum,gold,ring,join,cap,sun,mix,orb,cream,glowDisc,plum,lime,tri,rose,paper})

 buildReceivingStations({block,ink,navy,orange,gold,cream,both,bar,rose,glowDisc,sky,steel,drum,cobalt,paper,sun,ocean,aqua,mint,orb,plum,shade,ticket,pipe,ring,overlay,lime,quad,tone,tri,sign})

 buildReceivingDoors({block,navy,steel,ink,ocean,glowDisc,orb,rose,cream,lime,both,bar,gold,drum,orange,overlay,sun,shade,X,Q})
 shade(-57,72.44,1.03,.48,.148)
 flush()
}
