// Run from the pinned BOPIS root or set BOPIS_REPO. No game files are written.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {recast} from './export.mjs';
const [id,tier='full',target]=process.argv.slice(2);
assert(/^[a-z0-9_]+_3d$/.test(id) && ['full','shelf'].includes(tier),'Use model_id_3d full|shelf [destination.glb]');
const info=JSON.parse(fs.readFileSync(new URL('../../'+id+'/metrics.json',import.meta.url)));
assert.equal(id,info.id);
assert(info[tier]?.sha256);
const {[tier]:{metrics,bytes}}=await recast(info,[tier]);
if(target)fs.writeFileSync(target,bytes,{flag:'wx'});
console.log(id,tier,metrics.triangles,'triangles',metrics.bytes,'bytes',metrics.sha256);
