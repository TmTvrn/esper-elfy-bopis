// The stops are printed circuit blocks. A turn carries the bead to the
// next block, the edge seal or the magnetic eye, whichever comes first.
export const board=[
  '.....##..',
  '.#.#.....',
  '...##....',
  '.....##..',
  '...#.....',
  '#......##',
  '....#..#.'
]
export const start=0,eye=31
export const directions=[[-1,0],[0,-1],[0,1],[1,0]]
export function slide(cell,direction){
  const [du,dv]=directions[direction]
  let x=cell%9,y=Math.floor(cell/9)
  while(cell!==eye&&board[y+dv]?.[x+du]==='.'){
    x+=du
    y+=dv
    cell=y*9+x
  }
  return cell
}
export function route(cell){
  const queue=[{cell,moves:[]}],seen=new Set([cell])
  for(const {cell:here,moves} of queue){
    if(here===eye)return moves
    for(let i=0;i<4;i++){
      const next=slide(here,i)
      if(seen.has(next))continue
      seen.add(next)
      queue.push({cell:next,moves:[...moves,i]})
    }
  }
  throw Error('No ink route from '+cell)
}
