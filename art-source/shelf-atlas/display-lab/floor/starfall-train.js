// The viaduct is seen broadside from the terrace. As on a Pellune, the
// open resonator holds a soundstone. Spray rises through its two lips
// and leaves a chain of stars over the engine, clear of the falls.
const ink='#221943',teal='#125664',red='#c93450',brass='#c66c39'
const gold='#ffbe36',milk='#ffefab',white='#fffee6',mint='#76ffe1'
const blue='#2199b6',violet='#624395',half=Math.PI/2
const x=32.8,deck=8.7

export function starfallTrain({box,put,ball}){
  const hub=(u,y,z,r,w,c)=>put('rod',u,y,z,r,w,r,c,0,0,half)
  function bar(u,y,z,Y,Z,w,d,c){
    box(u,(y+Y)/2,(z+Z)/2,d,w,Math.hypot(Y-y,Z-z)+.054,c,-Math.atan2(Y-y,Z-z))
  }
  function star(y,z,r){
    put('gem',x,y,z,.77*r,1.824*r,.653*r,gold)
    put('gem',x-.094,y,z,.719*r,.56*r,1.65*r,milk)
    put('gem',x-.324*r,y,z,.37*r,.785*r,.61*r,white)
  }
  function axle(z,d){
    const y=deck+d/2
    // Both treads sit on the 2.05 m black deck. Only the near face
    // has visible hubcaps, on the terrace side of the track.
    for(const s of [-1,1])hub(x+s*.9,y,z,d,.2,ink)
    hub(x-1.035,y,z,d*.806,.123,red)
    hub(x-1.116,y,z,d*.505,.116,gold)
    hub(x-1.196,y,z,d*.236,.102,brass)
  }

  // The coaches keep the original four colours, pitch and order. Each
  // little lantern sits on a raised roof over three illuminated arches.
  for(const [i,c] of ['#ffbe48','#42dbae','#67abff','#ff77aa'].entries()){
    const z=-24.5+3.81*(i+1)
    box(x,9.134,z,1.747,.45,3.78,ink)
    box(x,10.146,z,1.751,1.691,3.426,c)
    box(x,9.588,z,1.835,.118,3.494,brass)
    for(const s of [-1,1])axle(z+1.003*s,.882)
    for(const off of [-1.026,0,1.026]){
      const Z=z+off
      for(const [u,r,t,col] of [[31.912,.858,.134,ink],[31.83,.656,.093,milk]]){
        hub(u,10.389,Z,r,t,col)
        box(u,10.151,Z,t,.485,r,col)
      }
      box(31.748,9.901,Z,.109,.112,.903,gold)
    }
    box(x,10.978,z,2.053,.19,3.637,teal)
    box(x,11.106,z,2.096,.104,3.708,gold)
    box(x,11.203,z,1.726,.141,3.208,ink)
    box(x,11.363,z,1.146,.252,1.73,teal)
    for(const s of [-1,1])box(32.207,11.363,z+s*.462,.126,.139,.623,mint)
    box(x,11.507,z,1.372,.128,1.979,ink)
    put('gem',x,11.697,z,.889,.661,1.109,i%2?gold:mint)
  }

  // Three coupled drivers, a flared prow, a translucent blue boiler
  // banded in brass and an observation window beneath the beaded roof.
  box(x,9.307,-24.954,1.796,.48,4.587,ink)
  box(x,9.583,-24.954,1.919,.13,4.713,red)
  for(const z of [-26.21,-24.784,-23.358])axle(z,1.215)
  bar(31.536,9.408,-26.21,9.408,-23.358,.126,.117,milk)
  for(const z of [-26.21,-24.784,-23.358])hub(31.481,9.408,z,.224,.159,red)
  for(let j=0;j<3;j++)box(x,9.061+j*.208,-27.437+j*.203,1.754,.173,.691,j%2?red:gold)
  const band=(z,r,t,c)=>put('rod',x,10.268,z,r,t,r,c,-half)
  band(-25.511,1.612,3.071,blue)
  for(const z of [-26.957,-26.631,-25.136,-24.721])band(z,1.751,.147,gold)
  band(-27.108,1.48,.279,red)
  band(-27.273,1.155,.154,ink)
  band(-27.41,.681,.346,milk)
  ball(x,10.268,-27.61,.514,white)
  box(x,10.448,-23.639,1.879,1.95,1.823,red)
  hub(31.852,10.587,-23.639,1.43,.219,ink)
  hub(31.725,10.587,-23.639,1.206,.147,gold)
  hub(31.626,10.587,-23.639,.962,.123,teal)
  hub(31.537,10.587,-23.639,.68,.104,mint)
  box(x,11.429,-23.639,2.177,.214,2.175,ink)
  box(x,11.574,-23.639,2.246,.117,2.223,gold)
  put('bead',x,11.622,-23.639,1.811,1.096,1.787,red)
  ball(x,12.232,-23.639,.424,milk)

  const throat=-25.857
  for(const [y,d,h,c] of [[11.049,1.273,.517,teal],[11.28,1.397,.191,gold],[11.518,.972,.306,red]])
    put('rod',x,y,throat,d,h,d,c)
  for(const s of [-1,1]){
    const lip=[[11.42,.23],[12.071,.943],[12.769,1.012],[13.181,.717],[13.318,.48]]
    for(let j=1;j<lip.length;j++){
      const [y,z]=lip[j-1],[Y,Z]=lip[j]
      bar(x,y,throat+z*s,Y,throat+Z*s,.47,.745,ink)
      bar(x-.415,y,throat+z*s,Y,throat+Z*s,.287,.247,j===3?milk:gold)
    }
    ball(x-.441,13.318,throat+.48*s,.348,mint)
  }
  star(12.507,throat,.847)
  // Traces of the mist separate into points as they rise. The open
  // gaps are important against the indigo cliff from the crossing.
  for(const [y,z,r] of [[13.818,-25.904,.32],[14.366,-25.935,.61],[14.91,-25.449,.766],
    [15.25,-24.717,.611],[15.373,-24.205,.232],[16.216,-22.665,.291],[16.442,-22.117,.436]]){
    ball(x,y,z,r,blue)
    ball(x-r*.239,y+r*.079,z,r*.796,mint)
  }
  star(15.689,-23.514,.803)
  star(16.718,-21.235,.71)
  star(16.298,-20.008,.396)
}
