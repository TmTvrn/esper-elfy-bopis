// Run offline from a workspace with the two sibling game checkouts.
// Store one unit-height or unit-width cast per toy. Its local origin sits
// on the shelf and +Z faces the customer. No game rig ships with the store.
import { writeFileSync } from 'node:fs'
import { makeStandby } from '../../../../../blockhead-bullies/game/cast.js'
import { sparky } from './sparky.mjs'

const bullies=['pincer','rotor','wizard','stepper','poles','mimic','die','bonk']
const creatures=['jellykeep','windup_envoy','gloaming_daub','orbitot','patchgrowl','tidebauble',
  'neon_box','twitchbit','thumbsquish','springjeer','boggleflop','chalkfiend','twinsprout',
  'busling','rollergeist','globbo_prime','voltkin','scoreblaze',
  'patinaut','porthole_golem','keybrat','maw_chest','lanterngrin','pipkin_wisp',
  'goggle_strider','gauge_boiler','chromadrift','mendmoss','lustre_wane','sporelight_drifter',
  'stumbleshanks','snickerling','clown_stack','mitt_bolide','orbit_raver','frost_puff','thunderbud',
  'garden_sentry','potbloom','kettle_sen','seedsage','dewdrop_minnow','drip_harpist',
  'prism_titan','gem_grinner','galaxy_stirrer','crinkleton']
const chunks=[],accessors=[],bufferViews=[],nodes=[],meshes=[]
let length=0
function attribute(typed,componentType,type,meta={}){
  const bytes=Buffer.from(typed.buffer)
  bufferViews.push({buffer:0,byteOffset:length,byteLength:bytes.length})
  chunks.push(bytes)
  const pad=(4-bytes.length%4)%4
  if(pad)chunks.push(Buffer.alloc(pad))
  length+=bytes.length+pad
  return accessors.push({bufferView:bufferViews.length-1,componentType,type,
    count:typed.length/(type==='SCALAR'?1:+type.at(-1)),...meta})-1
}

function add(name,{position,color,alpha},baked){
  if(position.length%9 || position.length!==color.length)throw Error('Invalid triangles '+name)
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v)
  position.forEach((x,i)=>{const j=i%3;lo[j]=Math.min(lo[j],x);hi[j]=Math.max(hi[j],x)})
  const width=Math.max(...hi.map((x,i)=>x-lo[i]))
  const origin=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]
  // Split the clear jelly and space helmet from their opaque interiors.
  for(const glass of alpha?[false,true]:[false]){
    const vertices=[],colors=[],indices=[],lookup=new Map()
    const min=[Infinity,Infinity,Infinity],max=min.map(v=>-v)
    for(let i=0;i<position.length;i+=3){
      const opacity=alpha?.[i/3]??1
      if((opacity<1)!==glass)continue
      const xyz=origin.map((n,j)=>Math.fround((position[i+j]-n)/width))
      const rgba=[color[i],color[i+1],color[i+2],opacity].map(c=>Math.round(c*65535))
      const key=[...xyz,...rgba].join()
      if(!lookup.has(key)){
        lookup.set(key,vertices.length/3)
        vertices.push(...xyz)
        colors.push(...rgba)
        xyz.forEach((v,j)=>{min[j]=Math.min(min[j],v);max[j]=Math.max(max[j],v)})
      }
      indices.push(lookup.get(key))
    }
    if(lookup.size>65535 || !indices.length || indices.length%3)throw Error('Invalid cast '+name)
    nodes.push({name:glass?name+'_shell':name,mesh:meshes.length,extras:{model:name,baked,glass}})
    meshes.push({primitives:[{
      attributes:{
        POSITION:attribute(new Float32Array(vertices),5126,'VEC3',{min,max}),
        COLOR_0:attribute(new Uint16Array(colors),5123,'VEC4',{normalized:true}),
      },
      indices:attribute(new Uint16Array(indices),5123,'SCALAR'),material:glass?1:0,
    }]})
  }
}
for(const name of bullies){
  const {position,color}=makeStandby(name).root.geometry.attributes
  add(name,{position:position.array,color:color.array},false)
}
for(const name of creatures)add(name,await sparky(name),true)
const doc={asset:{version:'2.0',generator:'BOPIS · Blockhead Bullies cc7c4ff + Save Sparky 1dd77aad'},
  scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes,
  materials:['OPAQUE','BLEND'].map(alphaMode=>({alphaMode,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.7}})),
  accessors,bufferViews,buffers:[{byteLength:length}]}
const meta=Buffer.from(JSON.stringify(doc))
const json=Buffer.concat([meta,Buffer.alloc((4-meta.length%4)%4,32)])
const words=(...nums)=>Buffer.from(new Uint32Array(nums).buffer)
const file=Buffer.concat([words(0x46546c67,2,28+json.length+length,json.length,0x4e4f534a),
  json,words(length,0x004e4942),...chunks])
writeFileSync(new URL('../scenery/collectibles.glb',import.meta.url),file)
console.log(bullies.length+creatures.length,'figures',file.length,'bytes')
