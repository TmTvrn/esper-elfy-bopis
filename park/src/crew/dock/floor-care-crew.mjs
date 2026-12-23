// The two crew at the floor-care bay, painted into the people batch so Hide guests removes them.
import {aroundCircle} from '../../core/lists.mjs'
import {cos,sin} from '../../core/scene-context.mjs'

export function buildFloorCareCrew({orb,obsidian,aqua,silver,ice,ink,navy,milk,paintOn,people,face,S,block,brass,bar,steel,disk,gold,lemon,spin,teal,plum,lilac,violet,mint,glint,crimson,crimsonL,line,hard}){
  // ---- CREW CHARACTERS (ALL INSIDE group('peopleSweep0') — HIDE CLEANLY WITH PEOPLE TOGGLE!) ------------
  function eye(x,y,z,r){
   orb(x,y,z,r*1.2,r*1.2,r*.85,obsidian,aqua,8)
   orb(x+.012,y,z-r*.42,r,r,r*.78,silver,ice,8)
   orb(x+.022,y-.01,z-r*1.02,r*.58,r*.68,r*.34,ink,navy,7)
   orb(x+.028,y+r*.24,z-r*1.32,r*.21,r*.21,r*.11,ice,milk,5)
  }
  paintOn(people)
  // (1) Standing lavender alien crew technician at the left edge of the stainless sink (-3.54, -0.14),
  //     inspecting a glowing amethyst filter jar — clear of both the far scrubber nose and the sink!
  {const x=-3.54,z=-.14,y=1.275,w=.165,X=x+.052,Z=z-.038
   face(aroundCircle(10,t=>[x+.23*cos(t),-.031,z+.15*sin(t)]),[ink])
   for(const s of S){
    const u=x+s*.102
    block(u+.024,.032,z-.016,.172,.135,.268,obsidian,brass,.032)
    bar([u,.064,z],[u,.548,z],.068,navy,steel,.085)
    disk(u,.149,z,.09,.082,gold,lemon)
   }
   spin(x,0,z,[[.306,w*1.22,navy],[.36,w*1.22,gold],[.385,w*1.22,teal],[.705,w*.74,navy],[.96,w,teal],[1.05,w*.64,aqua]],10)
   disk(x,.745,z,w*.90,.048,brass,lemon,1,10)
   block(x+.035,.64,z-.12,.14,.16,.04,teal,gold,.018) // front apron tool pocket
   bar([x,.995,z],[X,y-.13,Z],.082,plum,lilac)
   orb(X,y,Z,w*1.32,.195,w*1.12,plum,lilac,10)
   // Dramatic swept-back 3-fin lavender crest + aqua splash goggles
   for(let i=0;i<3;i++){
    const p=[X-.04,y+.118-.072*i,Z-.065]
    bar(p,[X-.235,y+.175-.118*i,Z-.058],.088,lilac,'#f0c4ff',.076,6)
    bar([X-.235,y+.175-.118*i,Z-.058],[X-.46+i*.06,y+.082-.118*i,Z-.058],.076,lilac,plum,.003,6)
   }
   eye(X+.112,y+.01,Z-.128,.082)
   block(X+.09,y+.012,Z-.148,.16,.095,.055,violet,aqua,.028) // sleek splash goggles bridge
   for(const s of S){
    const hand=[x+.365,1.045+s*.05,z-.082+s*.03],elbow=[x+s*.175,.818,z-.13]
    bar([x+s*.115,.93,z],elbow,.07,lilac,plum,.052,6)
    bar(elbow,hand,.048,lilac,teal,.058,6)
    orb(...hand,.076,.078,.086,teal,aqua,7)
    for(let j=0;j<3;j++)orb(hand[0]-.046+.042*j,hand[1]-.012,hand[2]-.06,.022,.045,.032,teal,mint,5)
   }
   // Glowing translucent amethyst filter canister raised up to the light
   spin(x+.382,1.238,z-.088,[[-.18,.09,steel],[-.14,.095,milk],[-.12,.08,plum],[.045,.08,'#e57bff'],[.06,.08,ice],[.145,.08,teal],[.15,.10,milk],[.182,.10,brass]],10)
   glint(x+.418,1.295,z-.18,.06)
  }
  // (2) Expressive crimson-shell 3-eyed alien mechanic leaning right over the SV-42 hood!
  //     Stands cleanly on the wall side (lx=-0.34, lz=+0.40), torso pitched forward over the machine spine,
  //     head peering eagerly down at the spinning brushes, teal-gloved hands gripping the throttle & hood.
  {const fx=-.34,fz=.40,hx=.02,hy=1.245,hz=-.07
   face(aroundCircle(10,t=>[fx+.24*cos(t),.004,fz+.15*sin(t)]),[ink])
   for(const s of S){
    const u=fx+s*.115
    block(u+.03,.058,fz-.02,.18,.13,.27,obsidian,brass,.032)
    bar([u,.09,fz],[u+.06,.56,fz-.04],.074,navy,steel,.09,6)
    disk(u,.16,fz,.094,.082,gold,lemon,1,8)
   }
   // Pitched torso + indigo/gold harness + faceted teal-and-brass back shell leaning over SV-42 hood
   bar([fx+.06,.54,fz-.04],[-.08,1.11,.08],.195,navy,teal,.215,8)
   bar([-.22,.82,.24],[-.06,1.14,.08],.225,teal,aqua,.195,8)       // curved back shell
   bar([-.24,.88,.28],[-.04,1.18,.12],.07,gold,lemon,.06,6)        // shell gold ridge trim
   for(const s of S)bar([-.22,.78,.24+s*.12],[-.02,1.08,.04+s*.12],.038,gold,lemon,.035,5) // harness straps
   // Broad expressive crimson alien head angled forward & slightly down
   bar([-.06,1.12,.06],[hx,hy-.05,hz+.04],.095,crimson,crimsonL,.095,6)
   orb(hx,hy,hz,.275,.198,.235,crimson,crimsonL,12)
   // Pointed swept crimson side ear-fins
   for(const s of S){
    bar([hx+s*.23,hy+.01,hz+.02],[hx+s*.36,hy+.07,hz+.09],.055,crimsonL,crimson,.012,5)
    bar([hx+s*.20,hy-.04,hz+.02],[hx+s*.30,hy-.02,hz+.07],.042,crimson,plum,.008,5)
   }
   // Three big wide-set glossy eyes with sculpted brow ridges & catchlights
   for(const i of [-1,0,1]){
    const ex=hx+.132*i,ey=hy+.014+.022*(1-Math.abs(i)),ez=hz-.195+.042*i*i
    eye(ex,ey,ez,i===0?.074:.066)
    bar([ex-.05,ey+.068,ez-.02],[ex+.05,ey+.056+.018*Math.abs(i),ez-.02],.024,crimson,crimsonL,.022,5)
   }
   // Pale butter-cream bumpy crown spots + focused determined grin
   for(let i=0;i<7;i++){
    const a=i*2.35,r=.05+.13*(i%3)/2
    orb(hx+r*cos(a),hy+.155-.025*r,hz-.03+r*.7*sin(a),.028,.022,.026,lemon,milk,5)
   }
   line([[hx-.07,hy-.085,hz-.205],[hx+.005,hy-.108,hz-.215],[hx+.082,hy-.082,hz-.202]],.011,obsidian,ink)
   // Expressive crimson arms & chunky teal grip-gloves: right hand on rear yoke, left propped on front hood
   const arms=[
    [[-.18,1.08,.05],[-.34,1.15,-.06],[-.42,1.06,-.12]],
    [[.16,1.09,.06],[.31,1.14,-.04],[.25,1.03,-.14]]
   ]
   for(const [sh,el,ha] of arms){
    bar(sh,el,.086,crimson,crimsonL,.072,7)
    bar(el,ha,.068,crimsonL,teal,.064,7)
    orb(...ha,.084,.076,.092,teal,aqua,8)
    for(let j=0;j<3;j++)orb(ha[0]-.042+.042*j,ha[1]-.022,ha[2]-.058,.024,.038,.034,teal,mint,5)
   }
  }
  paintOn(hard)
}
