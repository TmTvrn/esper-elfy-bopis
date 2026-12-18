import assert from "node:assert/strict";
import { splice, mask } from "../tools/geometry.mjs";

export function repair(t,shelf=false){
 const changes=[];
 for(const [i,{m}] of t.bands.entries()){
  // The lamps share group IDs 20 and 21 with two of the masks.
  if(m.group>=20&&m.group<=23&&m.faces.length===130)
   changes.push([t.spans[i],mask(t,i,shelf ? .49 : .27)]);
 }
 assert.equal(changes.length,4);
 return splice(t,changes);
}
