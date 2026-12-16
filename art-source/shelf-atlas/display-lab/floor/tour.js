// A camera stop also has to be a walkable place. The same views power the
// screenshot links, Explore's G shortcut and the collision test.
import { STEP } from './levels.js'

export const tour=[
  ['wheel','Bolt Crew • Wheel bar',23,0,-1.46,2.4,-4.58,5.88,2.38],
  ['crane','Bolt Crew • Crane kits',23,0,1.46,2.4,4.58,5.88,2.38],
  ['speedway','Motor Pool',46,0,14,2.1,20,5,2.75],
  ['marbles','Loopworks',7,0,20.62,20.79,25.74,20.15,2.15],
  ['bubbles','Bubbleform',35,0,-20.2,20.48,-25.65,20.15,2.32],
  ['synth','Noise Parade • Mini synths',3,0,3.42,27.42,5.3,32.29,2.1],
  ['orchestra','Noise Parade • Mechanical orchestra',3,0,-3.42,27.42,-5.3,32.29,2.1],
  ['kiosk','Pixel Play',45,1,3.85,26.66,4.75,30.2,1.77],
  ['handheld','Pocket arcade',30,1,-3.85,26.66,-4.75,30.12,1.98],
  ['plush','Moon Buddies',124,2,-2.53,26.57,-4.88,31.45,2.3],
  ['starline','Starline',134,2,2.53,26.57,4.88,31.45,2.3],
  ['games','Game Night',47,2,9.47,28.57,9.26,32.66,1.81],
  ['studio','Soft Studio',25,2,19.35,20.79,25.1,20.97,2.73],
].map(([key,name,ref,level,x,z,X,Z,h])=>({
  key,name,ref,level,x,z,y:level*STEP,yaw:Math.atan2(x-X,z-Z),
  pitch:Math.atan2(h-1.62,Math.hypot(x-X,z-Z))
}))
