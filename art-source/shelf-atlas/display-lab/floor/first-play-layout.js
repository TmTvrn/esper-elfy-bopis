// Sheet coordinates run from the upper left. Each plate has an 8 × 4
// pixel bleed so a mip of the adjoining field never crosses a cut line.
export const W=1024,H=768
export const products={
  'rootlight-underground':'toys/earth-love-rootlight',
  'pocket-twins':'toys/fuzzy-theory-plush-and-clip',
  'flock-seasons':'gear/neat-and-green-flock-roller',
  'nibbin-burrow':'toys/nibbin-letter-board',
  'bloom-finish':'retail/tulip-turbo-seed-race',
  'nesting-sky':'gear/campoodle-nesting-flask'
}
export function cut(slug){
  const i=Object.keys(products).indexOf(slug)
  if(i<0)throw Error('Unknown First Play print '+slug)
  return [8+i%2*512,4+Math.floor(i/2)*256,496,248]
}
// Left and right die bounds in the full 1344 × 672 band. The first
// patch includes the last eight pixels of its sea-green running stitch.
export const patches=[[80,34,600,610],[877,292,363,348]]
