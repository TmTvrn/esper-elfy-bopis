import {voiceBoxes} from './voice-boxes.js'
// Neon's freestanding miniature stage (68ede90). The two shutters and
// puppet rotate or slide in their own local coordinates. Consolidate
// their trim inside those pivots so the case takes six draws before the puppet.
import {AnimationMixer,Mesh} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {thirdVoice} from './third-voice.js'
import {jawbox,hasStage,stageFile} from './jawbox-site.js'

export function installStage({scene:stage,animations},hall,track){
  const clip=animations.find(a=>a.name==='JawShutters_Cycle')
  if(!clip)throw Error('Missing JawShutters_Cycle animation in '+stageFile)
  const root=stage.getObjectByName('JawboxTheater_R2_Root')
  if(!root)throw Error('Missing JawboxTheater_R2_Root node in '+stageFile)
  const mixer=new AnimationMixer(stage)
  const pivot=stage.getObjectByName('Stage_Turntable')
  if(!pivot)throw Error('Missing Stage_Turntable node in '+stageFile)
  for(const part of [...pivot.children])if(part.name.startsWith('HeroStandin_')){
    pivot.remove(part)
    part.geometry.dispose()
  }
  voiceBoxes(root)
  for(const pivot of [root,...root.children.filter(n=>!n.isMesh)]){
    const parts=pivot.children.filter(n=>n.isMesh)
    for(const [material,group] of Map.groupBy(parts,n=>n.material)){
      if(group.length<2)continue
      // The handoff stores each piece relative to the same parent.
      const geometry=mergeGeometries(group.map(n=>n.geometry))
      const mesh=new Mesh(geometry,material)
      mesh.name=pivot.name+' '+material.name
      pivot.remove(...group)
      for(const n of group)n.geometry.dispose()
      pivot.add(mesh)
    }
  }
  const sing=thirdVoice(pivot)
  stage.name=jawbox.name
  stage.position.set(jawbox.x,jawbox.y,jawbox.z)
  stage.rotation.y=jawbox.ry
  stage.scale.setScalar(jawbox.scale)
  hall.add(stage)
  mixer.clipAction(clip).play()
  // Start open. Sampling against absolute time avoids a jump or a backlog
  // of elapsed frames after walking round the far side of the building.
  function pose(time){
    if(!stage.visible)return
    mixer.setTime((time+65/24)%clip.duration)
    sing(time/clip.duration)
  }
  pose(0)
  track(stage)
  return pose
}

export async function addJawbox(scene,track,moving,reduced){
  if(!hasStage)return
  const file=new URL('../studies/neon/'+stageFile,import.meta.url)
  const pose=installStage(await new GLTFLoader().loadAsync(file.href),scene,track)
  if(!reduced)moving.push(pose)
}
