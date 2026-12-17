// A Liloon shifts a little moon along the inside of its cradle to steer in
// low gravity. Selene (Gallery 739) carries a moon in a crescent. Nebula
// (779) has the dark, star-lit face. The upright curl is on one side only.
// p draws in toy space. The windows squash depth but keep the same outline.
const ink='#201640', gold='#ffb236', shell='#fff3cc', blush='#ff5475', glow='#b0ffed'

export function liloon(p,c,phase,giant=false){
  const bead=(...args)=>p('bead',...args)
  const tuft=(...args)=>p('bulb',...args)
  const gem=(u,v,z,w,h,d,t,a=0)=>p('gem',u,v,z,w,h,d,t,0,a)
  // One padded cradle. The tilted back folds into a short hook overhead,
  // with just a shallow raised lip on the open side.
  bead(0,.238,0,.856,.476,.664,c)
  tuft(-.274,.557,-.014,.378,.756,.492,c,0,.104)
  tuft(-.159,.856,-.01,.25,.523,.334,c,0,-1.006)
  tuft(.309,.367,0,.238,.441,.482,c,0,-.5)
  // The same luminous seed rides higher as the cradle turns. The contrast
  // lining keeps both surfaces legible on the palest of the four colours.
  const u=[.174,.085,.131][phase],v=[.653,.714,.678][phase]
  const light=[shell,glow,'#ffed89'][phase]
  tuft(u,v,0,.394,.394,.394,ink)
  tuft(u,v,.031,.352,.352,.352,light)
  gem(u-.046,v+.042,.209,.096,.192,.023,gold,-.276)
  // The mask follows the curve. A pair of luminous four-point pupils
  // gaze up at the seed through the dark velvet.
  tuft(-.031,.353,.249,.751,.433,.259,shell,0,-.112)
  bead(-.028,.361,.269,.685,.359,.262,ink,0,-.112)
  for(const k of [-1,1]){
    const x=-.017+.146*k,y=.382-.013*k
    gem(x,y,.386,.096,.202,.049,light)
    gem(x,y,.395,.171,.071,.036,gold)
  }
  if(!giant)return

  // On the big samples, piping follows the hook over the back,
  // and the quilted base carries the little phase marks.
  for(const [x,y,z,a] of [[-.361,.51,.205,-.43],[-.349,.629,.193,-.21],
    [-.308,.747,.164,.226],[-.213,.843,.161,.527],[-.101,.893,.154,.997]]){
    p('box',x,y,z,.089,.032,.028,shell,0,a)
  }
  for(const k of [-1,1]){
    tuft(-.033+.228*k,.305-.022*k,.351,.084,.049,.024,blush)
    gem(-.02+.036*k,.312,.402,.018,.104,.011,shell,-k*1.091)
  }
  for(let i=-2;i<=2;i++){
    const x=i*.104
    tuft(x,.101+i*i*.01,.278-i*i*.012,.067,.072,.035,i?ink:gold)
  }
  gem(u-.046,v+.042,.217,.173,.056,.022,shell,-.276)
  tuft(u+.075,v+.077,.177,.059,.062,.023,shell)
}
