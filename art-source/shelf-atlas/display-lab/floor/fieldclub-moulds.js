import {Group} from 'three'
import {merge} from './gearbench-parts.js'
export {chime} from './gardenbench-parts.js'
export {wire} from './sproutlab-parts.js'
export {bead,beam,box,disc,hoop,panel,post,rounded,step} from './gearbench-parts.js'

export const midnight=0x131636,cream=0xffe5ae,amber=0xffb138,orange=0xff6518
export const rust=0xad361d,lime=0xc4fa2f,sky=0x14cbfc,teal=0x008c83
export function mould(parent,name,draw){
  const parts=new Group()
  draw(parts)
  const mesh=merge(name,parts,23)
  parent.add(mesh)
  return mesh
}
