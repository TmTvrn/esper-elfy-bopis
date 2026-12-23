// Dump each Split Grins figure's mesh in shelf scale/yaw (mm, x right, y up from base datum, z as measure.mjs) plus triangle indices.
import {readFileSync, writeFileSync} from 'node:fs'
import {GLTFLoader} from '/home/user/esper-elfy-bopis/archive/gray-store/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
const meas = JSON.parse(readFileSync('${VP_SCRATCH}/fits/measure.json')).filter(r => r.edition === 'original')
const loop = readFileSync('${VP_MASTERS}/art-source/shelf-atlas/display-lab/scenery/loop.glb')
const {scene} = await new GLTFLoader().parseAsync(loop.buffer.slice(loop.byteOffset, loop.byteOffset + loop.length), '')
const out = {}
for (const r of meas) {
  const mesh = scene.children.find(m => m.userData.model === r.id)
  const p = mesh.geometry.attributes.position, s = r.size / 1000, c = Math.cos(r.yaw), sn = Math.sin(r.yaw)
  const v = []
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); v.push([s * (x * c + z * sn) * 1000, r.base + s * y * 1000, s * (z * c - x * sn) * 1000]) }
  const idx = mesh.geometry.index ? Array.from(mesh.geometry.index.array) : [...Array(p.count).keys()]
  out[r.id] = {v: v.map(q => q.map(n => Math.round(n * 100) / 100)), idx, min: r.min, max: r.max, base: r.base}
}
writeFileSync('${VP_SCRATCH}/fits/v2/verts.json', JSON.stringify(out))
console.log(Object.keys(out).map(k => k + ':' + out[k].v.length + '/' + out[k].idx.length / 3).join(' '))
