import fs from 'node:fs'
const E=JSON.parse(fs.readFileSync('edges.json'))
const lab='art-source/shelf-atlas/display-lab/'
function reach(s,skip=()=>false){const seen=new Set(),q=[...s];while(q.length){const f=q.pop();if(seen.has(f)||!E[f])continue;seen.add(f);for(const d of E[f].deps)if(!skip(d,f))q.push(d.to)}return seen}
const G=reach(['game/src/main.js']),F=reach([lab+'floor/play.js'])
const gameFiles=Object.keys(E).filter(f=>f.startsWith('game/src/')||f.startsWith('game/data/'))
console.log('game files',gameFiles.length,'reached by game main',[...G].length)
console.log('game src/data NOT reached from game main:',gameFiles.filter(f=>!G.has(f)).map(f=>f+(F.has(f)?' [floor uses]':'')))
const floorFiles=Object.keys(E).filter(f=>f.startsWith(lab+'floor/'))
console.log('floor js',floorFiles.length,'reached',floorFiles.filter(f=>F.has(f)).length)
console.log('floor reaches non-floor:',[...F].filter(f=>!f.startsWith(lab+'floor/')&&!f.startsWith('game/')))
// game modules floor imports
const gameByFloor=new Set();for(const f of F)if(f.startsWith(lab))for(const d of E[f].deps)if(d.to.startsWith('game/'))gameByFloor.add(d.to)
console.log('game modules floor imports directly:',[...gameByFloor].length)
// game modules reachable by floor via game main? does floor import game/src/run.js?
console.log('floor reaches game run.js?',F.has('game/src/run.js'),'main.js?',F.has('game/src/main.js'))
// files reachable only through one edge? compute dominator-lite: for each floor file, how many importers
