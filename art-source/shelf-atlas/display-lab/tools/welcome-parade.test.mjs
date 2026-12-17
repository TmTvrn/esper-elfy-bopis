import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Euler,Matrix4,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {welcomeParade} from '../floor/welcome-parade.js'
import {arrival} from '../floor/arrival.js'

const sign=new Box3(),parade=new Box3(),parts=[]
function put(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
  assert.ok([x,y,z,w,h,d,rx,ry,rz].every(Number.isFinite))
  const bounds=new Box3(new Vector3(-w/2,-h/2,-d/2),new Vector3(w/2,h/2,d/2))
  bounds.applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ')))
  bounds.translate(new Vector3(x,y,z))
  ;(y>5?parade:sign).union(bounds)
  parts.push({kind,x,y,z})
}
welcomeParade({put,box:(...p)=>put('box',...p),label:(text,x,y,z,ry,w,h)=>put(text,x,y,z,w,h,.001,0,0,ry)})

test('the three enamel carts stay on the blind Loop panel, below the upper windows and away from the canopy',()=>{
  assert.ok(parade.min.x>2.26 && parade.max.x<17.6)
  assert.ok(parade.min.y>5.6 && parade.max.y<10.49)
  assert.ok(parade.min.z> -1.7 && parade.max.z<= -.49)
  assert.ok(parade.max.x-parade.min.x>14)
  assert.ok(parts.length<240)
})

test('the directional sign sits between the two ACCESS markers above the transfer path',()=>{
  const signs=[]
  const noop=()=>{}
  arrival({box:noop,ball:noop,put:noop,solid:noop,label:(text,x,y,z,ry,w)=>signs.push({text,x,y,z,ry,w})})
  const [left,right]=signs.filter(s=>s.text==='ACCESS').sort((a,b)=>a.x-b.x)
  const arrow=signs.filter(s=>s.text==='ENTRANCE')
  assert.equal(arrow.length,1)
  assert.equal(arrow[0].ry,Math.PI)
  assert.ok(sign.min.x>left.x+left.w/2 && sign.max.x<right.x-right.w/2)
  assert.ok(sign.min.y>2 && sign.max.y<4 && sign.min.z>-.69)
  const shaft=parts.filter(p=>p.y<5 && p.z<arrow[0].z)
  assert.ok(shaft.length>=3 && shaft.every(p=>p.x<arrow[0].x-arrow[0].w/2))
})
