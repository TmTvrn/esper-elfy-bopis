// One 2048² sheet keeps every distant package readable without streaming
// 1,600 source files. Full-size shelf textures replace these cells up close.
export function miniatures(bays) {
  const files = new Set()
  for (const bay of bays) for (const p of bay.prims) if (p.img) files.add(p.img)
  let large=0, small=0
  const result=new Map()
  for(const key of [...files].sort()) {
    const sheet=key.startsWith('display-lab/prints/')
    const index=sheet?large++:small++, columns=sheet?8:25, side=sheet?256:80
    const x=index%columns*side, y=(sheet?0:768)+Math.floor(index/columns)*side
    if (sheet && y>=768 || y>=2048) throw Error('Miniature sheet is full')
    result.set(key,[x,y,side])
  }
  return result
}

// Live-only art fills gaps after the archive has assigned its fixed cells.
export function addPreview(tiles,key,x,y,w,preview=key) {
  if(x<0||y<0||x+w>2048||y+w>2048)throw Error('Miniature out of bounds '+key)
  for(const [img,[u,v,d]] of tiles)
    if(img!==key&&u<x+w&&u+d>x&&v<y+w&&v+d>y)throw Error('Miniature collides with '+img)
  tiles.set(key,[x,y,w,preview])
}
