// The crew kitchen on the west Loop, one file per part; this file builds them in drawing order.
// Heights are relative to the finished floor. A folded leaf recurs at three scales, from the split seed
// to the soup garnish.
import * as T from 'three'
import {ctx, tau, sin, cos} from '../core/scene-context.mjs'
import {seats} from '../building/fittings.mjs'
import {addScaled,mixPoints} from '../core/points.mjs'
import {createKitchenPainter} from './kitchen-paint.mjs'
import {buildLanternWall} from './kitchen-lantern-wall.mjs'
import {buildKitchenFloor,buildKitchenWindows} from './kitchen-floor-and-windows.mjs'
import {buildKitchenCeiling} from './kitchen-ceiling.mjs'
import {buildBoothDivider} from './kitchen-booth.mjs'
import {buildKitchenTables} from './kitchen-tables.mjs'
import {buildServingLine,buildSeedChandelier} from './kitchen-serving-line.mjs'
import {buildKitchenDiners} from './kitchen-diners.mjs'

export function crewFeast(){
 const {sides,ink,navy,teal,sea,aqua,brass,gold,silk,cream,plum,ember,coral,berry,bark,jade,lime,periwinkle,hall,people,room,staff,shade,paintInto,painting,tri,quad,box,rod,line,turn,gem,disc,shadow,blade,lantern}=createKitchenPainter()
 buildLanternWall({quad,box,ink,brass,bark,paintInto,shade,tri,room,turn,ember,gold,silk,gem,cream,sides,line,blade,teal,aqua,rod,lantern})
 buildKitchenFloor({quad,tri,box,teal,gold,paintInto,shade,plum,room})
 buildKitchenWindows({quad,box,tri,rod,line,silk,gem,sea,aqua,cream,blade,teal,jade,lime,berry,coral,brass,gold,ember,bark})
 buildKitchenCeiling({sides,box,gold,rod,brass,bark,silk,line,blade,teal,aqua,lime,tri,jade,lantern,turn,ink,sea,cream,paintInto,shade,quad,room})
 const {emblem}=buildBoothDivider({tri,brass,gold,cream,sides,blade,line,box,quad,plum,bark,ink,teal,turn,gem,paintInto,shade,room,silk,coral,ember})
 const {steam,soup}=buildKitchenTables({shadow,box,brass,gold,teal,rod,sides,gem,ember,quad,bark,painting,paintInto,shade,cream,turn,plum,silk,berry,line,sea,lime,jade,aqua,tri,periwinkle,ink,blade,lantern,disc})
 buildServingLine({box,teal,gold,navy,brass,emblem,silk,rod,gem,sides,tri,ember,coral,bark,line,cream,blade,jade,lime,sea,disc,plum,turn,paintInto,shade,quad,aqua,room,steam})
 buildKitchenDiners({paintInto,staff,sides,gem,ink,gold,silk,cream,line,bark,sea,aqua,teal,turn,brass,ember,tri,blade,lime,plum,rod,coral,soup,steam})
 buildSeedChandelier({line,brass,gold,rod,gem,bark,silk,lantern,blade,teal,jade,lime,berry,shadow})

 // One opaque draw each for fittings and workers. Only glass, steam and
 // soft pools of shade need blending. No point lights or additional textures.
 function flush(data,group,name,fade=false){
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
    geom.setAttribute('color',new T.Float32BufferAttribute(data.c,fade?4:3))
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:fade,depthWrite:!fade})
    mat.forceSinglePass=true
    const mesh=new T.Mesh(geom,mat)
    mesh.name=name
    group.add(mesh)
 }
 flush(room,hall,'Crew Kitchen · lantern orchard')
 flush(shade,hall,'Crew Kitchen · glass and dappled light',true)
 flush(staff,people,'Crew Kitchen · midday break')
}
