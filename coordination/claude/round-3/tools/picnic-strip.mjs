// node coordination/claude/round-3/tools/picnic-strip.mjs <worktree-root>: Chimepuff Picnic (02) queue inlays, spots, strip to the rail and a stopped family (Luna cart 0.809 + adult 0.50)
const R=process.argv[2], L=R+'/art-source/shelf-atlas/display-lab/floor/'
const {terrace}=await import(L+'terrace.js'), {buildFloor}=await import(L+'plan.js'), {STEP}=await import(L+'levels.js')
const lanes=[],spots=[]
terrace({solid:()=>{},label:()=>{},prop:()=>{},box:(x,y,z,w,h,d)=>{if(h<.01&&d>1.5&&w>.84)lanes.push({x,z,d})},
  put:(t,x,y,z,w)=>{if(t==='rod'&&Math.abs(w-.638)<1e-6)spots.push([x,z])}})
const {world}=buildFloor()
const rail=Math.min(...world.solids.filter(s=>s.area==='Rail'&&s.minY===STEP&&s.minZ>5&&s.maxZ<6.2&&s.minX<0&&s.maxX>-1).map(s=>s.minZ))
const queueEnd=Math.max(...lanes.map(l=>l.z+l.d/2)), counter=1.18
const parkedEnd=3.26
const r=v=>Math.round(v*1000)/1000
const stripQueue=rail-queueEnd, stripParked=rail-parkedEnd
// Stopped family at the Tirri table: family cart (Luna basket 0.809 wide) parked along the strip plus one adult (0.50).
const stopped=.809+.5, cartW=.809, lugW=.5, turn=1.44
const left=stripQueue-stopped
console.log(JSON.stringify({rail:r(rail),lanes:lanes.map(l=>[r(l.x),r(l.z-l.d/2),r(l.z+l.d/2)]),spots:spots.length,spotZ:[...new Set(spots.map(s=>r(s[1])))],
  frontGapToCounter:r(Math.min(...spots.map(s=>s[1]))-.25-counter),queueEnd:r(queueEnd),
  strip:{atQueue:r(stripQueue),atParkedCarts:r(stripParked),min:r(Math.min(stripQueue,stripParked)),promise239:Math.min(stripQueue,stripParked)>=2.39},
  stoppedFamily:{depth:stopped,left:r(left),familyCartPasses:r(left-cartW),luggagePasses:r(left-lugW),cartCanTurn144:left>=turn,bothPassSideBySide:r(left-cartW-lugW)}}))
