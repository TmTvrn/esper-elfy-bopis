// Each lane stores sixteen signed pitch numbers. Zero is a rest, a
// negative number is an accented step. Pitches stay put when rewiring.
export const steps=16
export const pitch=['C','D','E','G','A','C⁵','D⁵','E⁵']
export const keys=[0,2,4,7,9,12,14,16]
export const lanes=['A','B','C','D']
export const colors=['#b6ff45','#c198ff','#55edeb','#ffad58']
export const voices=['Prism','Alien','Bass','Kick','Clap','Tick']
export const ranges={tempo:[64,164],swing:[0,48]}
export const cap=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
export const demos=[
  {name:'Moon bounce',tempo:108,swing:18,route:[0,1,2,3],rows:[
    '6..4..5...3.4..5','..3.2..1.3...5..','1..1..4.5..5..2.','1...1...1..1..1.'
  ]},
  {name:'Comet club',tempo:132,swing:8,route:[1,2,4,3],rows:[
    '.6.7.8..5..4.32.','1.3.5.4..1.3.4.2','....4.......4.6.','1...1.1.1...1...'
  ]},
  {name:'Glass garden',tempo:82,swing:34,route:[0,2,5,4],rows:[
    '3.6..57.4..86..5','1.....4.2.....5.','..5...3...5..33.','....2.......3...'
  ]},
  {name:'Blank loop',tempo:108,swing:0,route:[0,1,2,3],rows:Array(4).fill('................')}
]
export function phrase(id=0){
  const d=demos[id]
  return {tempo:d.tempo,swing:d.swing,route:[...d.route],mute:Array(4).fill(false),
    rows:d.rows.map(pattern=>Array.from(pattern,(n,k)=>n==='.'?0:+n*(k%4?1:-1)))}
}
export function rewire(song,lane,voice){
  if(!lanes[lane]||!voices[voice])return song
  const route=[...song.route],other=route.indexOf(voice)
  if(other===lane)return song
  if(other!==-1)route[other]=route[lane]
  route[lane]=voice
  return {...song,route}
}
export function editLane(song,lane,fn){
  const rows=song.rows.slice()
  rows[lane]=fn(rows[lane].slice())
  return {...song,rows}
}
export function hit(song,lane,step,value){
  return editLane(song,lane,row=>{row[step]=value;return row})
}
export function rotate(song,lane,direction){
  return editLane(song,lane,row=>row.map((_,i)=>row[(i+steps-direction)%steps]))
}
export function duplicate(song,lane,first){
  return editLane(song,lane,row=>row.copyWithin(first?0:8,first,first+8))
}
export function toggle(song,lane){
  const mute=song.mute.slice()
  mute[lane]=!mute[lane]
  return {...song,mute}
}
export function timing(song,key,value){
  if(!Object.hasOwn(ranges,key)||!Number.isFinite(value))return song
  return {...song,[key]:cap(Math.round(value),...ranges[key])}
}
export const phaseAt=(song,step)=>(step+(step%2)*song.swing/100)/steps
export function stepAt(song,phase){
  const n=Math.floor(steps*phase)
  return n%2===1&&phase<phaseAt(song,n)?n-1:n%steps
}
