import {readFileSync} from 'node:fs'
import {buildWorld} from '../sim/world.mjs'
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'))
export const data=()=>({layout:read('../../layout.json'),stock:read('../../stock.json'),products:read('../products.json'),spots:read('../spots.json')})
// Footprints of the small things live in plankit.py; the browser reads them off the drawn scene instead.
const src=readFileSync(new URL('../../plankit.py',import.meta.url),'utf8').match(/\nSIZE=dict\(([\s\S]*?)\)\n/)?.[1]||''
export const sizes=Object.fromEntries([...src.matchAll(/(\w+)=\(([\d.]+),([\d.]+)\)/g)].map(m=>[m[1],[+m[2],+m[3]]]))
export const world=o=>buildWorld({...data(),sizes,...o})
