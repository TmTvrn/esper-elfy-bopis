// Places several files must agree on. Metres: x east, y up, z north. The freight basin lies north-west of the apron, the hover berth over it.
export const ANCHOR={
 basin:[-150,80,36,32],          // [x,z,w,d] freight basin water surface, y -0.6
 basinQuay:[-114,80,2,4],        // quay link from the basin to the apron at x -112
 hover:[-91,23,70],              // Tanglefin hover-unload pose, hull center (x,y,z)
 water:[-132,-0.6,96],           // Tanglefin water-landed pose, waterline center (x,y,z)
 hull:[26,11,13]                 // Tanglefin hull length (x), height, width
}
