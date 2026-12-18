import assert from "node:assert/strict";
import { empty, count, splice } from "../tools/geometry.mjs";

export function repair(t,shelf=false){
 // The clear air above the waterline vanished when the adapter applied
 // dryOver=0 across even the empty crown. In the idle pose, all of this
 // area is above his fins. The source uses alpha 55 for empty dry glass.
 const dome=empty();
 assert.equal(t.glass.dryOver,0);
 t.glassDome({...t.glass,dryOver:55,shelf},dome);
 // Ease the sprite's edge tint toward the water alpha. The full rim
 // color belongs at the tangent, not across the pilot's side view.
 const r=t.glass.r,depth=Math.sqrt(r*r-(r-1.1)**2);
 for(let i=0;i<dome.alpha.length;i++)if(dome.alpha[i]===184/255){
  const [x,y,z]=dome.position.slice(i*3,i*3+3).map((v,k)=>v-t.glass.c[k]);
  const weight=Math.max(0,1-Math.abs(z)/depth)**1.6;
  const base=y<t.glass.water?t.glass.wetOver:55;
  dome.alpha[i]=(base+(184-base)*weight)/255;
 }
 return splice(t,[[[t.startGlass,count(t.original)],dome]]);
}
