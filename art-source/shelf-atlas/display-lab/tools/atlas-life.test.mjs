import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3, Euler, Matrix4, Quaternion, Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {STEP} from '../floor/levels.js'
import {shaft} from '../floor/lift-shaft.js'
import {liftLandings} from '../floor/lift.js'
import {expeditionEnd} from '../floor/expedition-end.js'
import {paperWorks} from '../floor/paper-shelf.js'
import {skyWalls} from '../floor/sky-walls.js'

// Use the support radius of a rotated ellipsoid on each axis. A tilted
// cushion touches the fleece, but its bounding cube would bury it in it.
function sample(draw){
  const labels=[],parts=[],stock=[],figures=[]
  const put=(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>{
    const rotation=new Quaternion().setFromEuler(new Euler(rx,ry,rz,'YXZ'))
    const matrix=new Matrix4().compose(new Vector3(x,y,z),rotation,new Vector3(w,h,d))
    const bounds=new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5)).applyMatrix4(matrix)
    if(type==='bead'||type==='bulb'){
      const m=matrix.elements
      const span=i=>Math.hypot(m[i],m[i+4],m[i+8])
      bounds.setFromCenterAndSize(new Vector3(x,y,z),new Vector3(span(0),span(1),span(2)))
    }
    parts.push({type,x,y,z,w,h,d,c,bounds})
  }
  draw({put,box:(...p)=>put('box',...p),ball:(x,y,z,d,c)=>put('bulb',x,y,z,d,d,d,c),
    label:(text,x,y,z,a,w,h)=>labels.push({text,x,y,z,w,h}),
    art:id=>stock.push(id),figure:id=>figures.push(id),logo(){}})
  return {labels,parts,stock,figures}
}

const landing=sample(liftLandings)
test('lift directions fit above both aisles with space for the mint chevrons',()=>{
  const {labels,parts}=landing
  const destinations=labels.filter(l=>!l.text.includes('THE LOOP'))
  assert.deepEqual(destinations.map(l=>l.text),[
    'CHIMEPUFF PICNIC','46   DRESS CIRCLE','35   HERO HALL','40   CUDDLE CORNER'])
  for(const {text,x,y,z,w,h} of destinations){
    const board=parts.find(p=>p.type==='box'&&p.y===y&&p.w>=w&&Math.abs(p.x-x)<.25)
    const {min,max}=board.bounds
    assert.ok(x-w/2>min.x+.1&&x+w/2<max.x-.1,text+' exceeds backplate')
    assert.ok(y-h/2>min.y+.08&&y+h/2<max.y-.08&&z>max.z,text+' under border')
    const dir=Math.sign(x-shaft.x)
    const arrows=parts.filter(p=>p.type==='box'&&p.w<.3&&Math.abs(y-p.y)<.1&&Math.sign(p.x-shaft.x)===dir)
    assert.equal(arrows.length,2,text)
    for(const {bounds:b} of arrows)
      assert.ok(dir<0?b.max.x+.08<x-w/2:b.min.x-.08>x+w/2,text+' over arrow')
  }
})

test('the three lenses and light trail stay above the Loop number and below the ceiling',()=>{
  const {parts,labels}=landing
  const floor=labels.find(l=>l.text.includes('THE LOOP'))
  const life=parts.filter(p=>p.y>floor.y+.35&&p.y<2*STEP)
  assert.ok(life.length)
  assert.equal(life.filter(p=>p.type==='gem'&&p.y>STEP+4&&Math.abs(p.x-shaft.x)<1).length,3)
  for(const {bounds:{min,max}} of life){
    assert.ok(min.y>floor.y+floor.h/2+.075 && max.y<STEP+4.72,'y limits '+[min.y-STEP,max.y-STEP,min.x-shaft.x])
    assert.ok(min.z>=0&&max.z<=.345,'outside wall relief')
    assert.ok(min.x>shaft.x-3&&max.x<shaft.x+3,'outside landing')
  }
})

// Windows for the young colony, both paper folds and the spinning
// pincushion. Sample above the stocks and below the existing wordmarks.
for(const [display,draw,count,cast,region,limits] of [
  ['Expedition',expeditionEnd,4,['ranger_gecko','longsight'],
    p=>p.x>.11&&p.x<.481&&p.y>1.34&&p.y<1.672&&p.z>.26,[.088,.493,1.317,1.689,.55]],
  ['Paper Works',paperWorks,7,['cone_tusker','scrivener_3d','spore_abbot_3d','wickerwight','weeping_palm_3d'],
    p=>p.x>1.07&&p.x<2.85&&p.y>2.125&&p.z>.1,[1.053,2.86,2.103,2.71,.65]],
  ['Soft Studio',skyWalls.find(s=>s.key==='patchwork').build,48,['dozer','lumi_velvet','patchgrowl'],
    p=>p.x> -6&&p.x< -3.79&&p.y>3.58&&p.y<4.405&&p.z>.63,[-5.882,-3.775,3.55,4.414,1.65]]
]){
  test(display+' keeps the shelf, stock and full cast clear of its new relief',()=>{
    const {parts,stock,figures}=sample(draw)
    assert.equal(stock.length,count)
    assert.deepEqual(figures,cast)
    const relief=parts.filter(region)
    assert.ok(new Set(relief.map(p=>p.c)).size>=4,'missing relief')
    const [left,right,low,high,depth]=limits
    for(const {type,bounds:{min,max},x,y,z} of relief){
      assert.ok(min.x>left&&max.x<right&&min.y>low&&max.y<high&&max.z<depth,
        type+' outside case '+[x,y,z])
    }
  })
}
