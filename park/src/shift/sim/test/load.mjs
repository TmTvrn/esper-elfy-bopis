import {readFileSync} from 'node:fs'
import {buildWorld} from '../work-floor.mjs'
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'))
export const data=()=>({layout:read('../../../../data/layout.json'),stock:read('../../../../data/stock.json'),products:read('../../../../data/shift-products.json'),spots:read('../../../../data/fallback-job-spots.json')})
// Footprints of the small things live in plan/layout_kit.py; the browser reads them off the drawn scene instead.
const src=readFileSync(new URL('../../../../plan/layout_kit.py',import.meta.url),'utf8').match(/\nSIZE=dict\(([\s\S]*?)\)\n/)?.[1]||''
export const sizes=Object.fromEntries([...src.matchAll(/(\w+)=\(([\d.]+),([\d.]+)\)/g)].map(m=>[m[1],[+m[2],+m[3]]]))
export const world=o=>buildWorld({...data(),sizes,...o})
