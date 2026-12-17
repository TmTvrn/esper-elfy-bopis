// Reserve actual shelf space for the demonstrators. The crop index stays
// tied to the original catalogue order, even when a row splits in two.
// Bay, horizontal centre (L/R sit flush), width, first row, row count.
const slots=[
  [25,'R',1.72,1,3], [26,-.77,1.91,3,3], [27,'L',1.48,1,5],
  [28,'R',1.66,1,6], [29,1.02,1.613,1,4], [30,'L',1.69,1,3],
  [31,.46,2.14,2,2], [32,'R',1.55,1,5],
  [33,'L',1.51,2,4], [34,.76,1.97,1,4], [35,'R',1.52,1,3],
  [36,-1.146,1.63,1,3], [37,'L',1.77,1,3], [38,.34,2.16,2,2], [39,'R',1.58,0,5],
  [40,'L',1.59,1,5], [41,.78,1.88,2,4], [42,'R',1.71,1,4], [43,-1.09,1.81,2,4],
  [44,.18,1.96,2,4], [45,'R',1.53,1,5], [46,-.922,1.74,1,3], [47,'L',1.87,1,3],
]
export const rim=2.895
export function shopWindow(id,rows){
  const [,at,w,start,n]=slots.find(([key])=>key===+id)
  const step=2.49/rows
  const x=at==='L'?w/2-rim:at==='R'?rim-w/2:at
  return {x,y:.21+start*step,w,h:n*step,start,end:start+n}
}

// Apportion stock by the usable width, with at least one carton per span.
export function shelfRuns(count,rows,win){
  const bands=[]
  let length=0
  function add(row,lo,hi){
    if(hi-lo<.01)return
    length+=hi-lo
    bands.push({row,lo,hi,upto:length})
  }
  for(let row=0;row<rows;row++){
    if(row>=win.start&&row<win.end){
      add(row,-rim,win.x-win.w/2)
      add(row,win.x+win.w/2,rim)
    }else add(row,-rim,rim)
  }
  let index=0
  for(const [i,b] of bands.entries()){
    b.start=index
    b.end=index=Math.min(count-bands.length+i+1,Math.max(index+1,Math.round(count*b.upto/length)))
  }
  return bands
}
